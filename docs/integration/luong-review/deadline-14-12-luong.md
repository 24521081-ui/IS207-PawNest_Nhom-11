# Nghiệm thu giỏ, Mua ngay, checkout và đặt COD ngày 14/12

> Tài liệu bàn giao lịch sử. Hợp đồng hiện hành theo [API PawNest](../../API.md). Các trạng thái và kết quả kiểm thử bên dưới phản ánh mốc đã ghi.

Thực hiện ngày 17/12/2026 trên BE/luong, HEAD 910f7dd và working tree kế thừa deadline 13/12. Excel BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx, hàng 21–24 giao Lương điều phối và Mỹ giao diện, Minh tồn/voucher/giữ tồn. Use Case và Activity đã đối chiếu qua các tab tài liệu nhóm trong lượt triển khai. Các quyết định ở yêu cầu ngày 14/12 ưu tiên khi có khác biệt với tài liệu lịch sử.

| Chức năng | Triển khai |
|---|---|
| Giỏ | MySQL theo Ma_KH/SKU/CN, cộng dồn cùng CN, dòng riêng khác CN, kiểm tồn/trạng thái, phiên chống ghi cũ, hạn 48 giờ, loại hết hạn trước event. Giữ dòng ngừng bán và chặn chọn. Backend tính subtotal và tiền các dòng được chọn. |
| Mua ngay | Dùng đúng CN đã chọn. Thiếu CN thì chọn đủ hàng gần nhất khi biết đầy đủ khoảng cách, sau đó tồn cao nhất và mã CN. Dữ liệu chuyển sang checkout giữ SKU/CN/số lượng. |
| Checkout | Địa chỉ chính chủ và gợi ý hiện hành, phương thức từ DB, voucher mỗi CN qua procedure chính thức. Báo giá Session, thời hạn 10 phút và tối đa 8 báo giá. Giá/tiền/phí/giảm đều do BE tính. |
| Đặt COD | Mỗi CN một transaction, đơn và dòng snapshot, procedure giữ tồn, xóa đúng phiên giỏ, rollback riêng khi lỗi. Request_Key chống lặp và chống thay nội dung. FE hiển thị mã đơn và lỗi từng CN. |

## Cấu hình Goong

Sao chép Config/goong.example.php thành Config/goong.local.php và điền REST API Key vào api_key. Máy hiện tại có bản local rỗng để thành viên điền. PAWNEST_GOONG_API_KEY ưu tiên hơn file local, giá trị rỗng tắt adapter. Hai cách viết hoa/thường của đường dẫn local đều có gitignore.

Adapter cần PHP cURL và HTTPS tin cậy. Gọi GET Goong REST V2 chỉ gồm address và api_key. Tọa độ dùng trong request, khoảng cách tính Haversine. Kết quả không xác định, lỗi HTTP, hết quota, key sai hoặc timeout trả null. Cache trong request, timeout 1,8 giây/lượt và ngân sách 8 giây. Lỗi định vị cho phép Mua ngay fallback theo tồn. Giao tận nơi cần khoảng cách hợp lệ, nhận tại cửa hàng vẫn dùng được khi thiếu key. [Goong Geocode V2](https://help.goong.io/kb/rest-api-v2/geocode-rest-api-v2/geocode-v2/)

Phí giao lấy biểu phí hiện hành từ Phuong_Thuc_Giao. Truyền ceil(km) vào function chính thức, kiểm giới hạn trước làm tròn. Nhận tại cửa hàng được ánh xạ PTG03 theo V3 và kiểm biểu phí bằng 0. Snapshot dùng địa chỉ CN, tên/SĐT khách, Khoang_Cach_Giao null. Thành viên cần duy trì mã PTG03 cho phương thức này khi vận hành.

## File của phạm vi ngày 14/12

| Nhóm | File |
|---|---|
| Backend | app/Controllers/DatDonHangController.php, DonHangController.php, GioHangController.php. app/Models/DonHang.php, GioHang.php. app/Services/DinhViGoong.php, KhoangCachGiaoHang.php. public/api/don-hang.php, gio-hang.php. |
| Frontend | app/Views/CuaHang/DatHang/Forms.php. public/js/DatHang.js, GioHang.js, SanPham.js. |
| Cấu hình | Config/goong.example.php, Config/goong.local.php trên máy, .gitignore. |
| Tài liệu | docs/API.md, docs/backend/F21_F24_Shared_Contract_Luong.md, docs/integration/decisions-15-12-luong.md, báo cáo này và references service-contract.md, pending-decisions.md, frontend-conventions.md, feature-map.md chịu ảnh hưởng. |

## Endpoint và bàn giao

Mỹ dùng POST gio-hang.php?action=tam-tinh cho dòng chọn. Mua ngay nhận thêm branch_id tùy chọn. GET don-hang.php?action=phuong-thuc-giao tải cách nhận. POST bao-gia trả quote_id và tổng từng CN. POST dat-don gửi lại body, quote_id và giá đã xác nhận. FE giữ request_key và body khi mất phản hồi, gửi lại để lấy đơn cũ. [JSON Contract](../../API.md#báo-giá-và-đặt-cod-ngày-1412)

Minh duy trì helper tồn, sp_kiem_tra_voucher và sp_giu_cho_don_hang với cùng PDO/transaction caller. Báo giá gọi SP voucher rồi rollback transaction ngắn, ghi đơn gọi lại và kiểm mức giảm trước khi commit. [Service Contract](../../backend/F21_F24_Shared_Contract_Luong.md)

## Kết quả kiểm thử

MySQL 8.4.11 mới trong thư mục tạm, event scheduler OFF, hai PHP server cho tranh chấp. Adapter Goong kiểm qua máy chủ loopback bằng bản sao source chỉ thay URL nhà cung cấp. Các địa chỉ thử và khóa thử được tạo riêng. Ca gây lỗi sau giữ tồn chỉ chỉnh bản sao ứng dụng thử, xác nhận rollback sau procedure thật.

| Ca | Trạng thái |
|---|---|
| Thêm trùng SKU/CN, khác CN, cập nhật và phiên cũ, vượt tồn, 48 giờ, hết hạn, ngừng bán, giỏ không giữ tồn | PASS HTTP |
| Mua ngay đúng CN, fallback tồn và hòa theo mã, chọn theo định vị | PASS HTTP |
| Geocoding thành công, key bị từ chối, quota, timeout, không có kết quả, nhiều kết quả, tọa độ lỗi và JSON lỗi | PASS HTTP với Goong giả lập |
| Phí 3,2 km tính 4 km, hai phương thức, giới hạn trước làm tròn, nhận tại cửa hàng, địa chỉ người khác | PASS HTTP |
| Voucher hợp lệ, hết hạn, thiếu tối thiểu, bị tắt sau báo giá, giá SKU đổi trước đặt | PASS HTTP |
| COD một CN, ba CN thành công một phần, giữ giỏ CN thất bại, retry không tạo thêm đơn, payload khác bị chặn | PASS HTTP |
| Hai khách tranh tồn cuối, hai phiên cùng request_key, phiên giỏ đổi sau báo giá | PASS HTTP |
| Rollback sau giữ tồn thật, rollback khi voucher lỗi, giỏ giữ nguyên | PASS HTTP và đối chiếu DB |
| Gợi ý địa chỉ mặc định, đối chiếu đơn gần nhất, trùng địa chỉ phải tự chọn | PASS HTTP |
| Session thiếu, CSRF sai và vai trò vận hành bị chặn trên API khách hàng | PASS HTTP |
| Chrome từ sản phẩm → thêm giỏ → chọn dòng → báo giá → COD thật trong DB thử và luồng Mua ngay giữ CN | PASS End-to-End |
| Chrome mất phản hồi sau commit, tải lại trang và gửi lại cùng body/key | PASS End-to-End, số đơn giữ nguyên |
| Goong thật | NOT TESTED, chờ cấu hình key |
| Thanh toán online, quy trình xử lý đơn sau tạo | Ngoài phạm vi đợt này |

PHP lint 192 file, Node syntax 28 file và git diff --check đạt. Thư mục MySQL, PHP và Chrome của fixture đã được dọn sau mỗi lượt chạy. Goong thật đang chờ thành viên điền REST API Key trong cấu hình local. Các dependency tồn và voucher cần cho COD đã gọi thành công với routine V3 hiện hành.

Nhật ký khóa/mở tài khoản thuộc deadline 13/12 tiếp tục PENDING. Cấu hình SMTP local và thay đổi deadline 13/12 được kế thừa trong working tree.
