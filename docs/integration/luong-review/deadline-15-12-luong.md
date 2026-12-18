# Nghiệm thu deadline 15/12 của Lương

> Tài liệu bàn giao lịch sử. Hợp đồng hiện hành theo [API PawNest](../../API.md). Các trạng thái và kết quả kiểm thử bên dưới phản ánh mốc đã ghi.

Nhánh BE/luong, HEAD 910f7dd, working tree kế thừa bản ngày 13–14/12. Phạm vi theo yêu cầu ngày 15/12 và Excel hàng 29, 30, 31, 35. Mỹ tích hợp giao diện, Lương điều phối và Minh phụ trách dependency tài chính/kho. Use Case hủy đơn cho lễ tân và quản lý chi nhánh, còn Activity cũ giao bước tiếp nhận cho kho. Đợt này áp dụng yêu cầu mới nhất cho VT02 và VT05. [Bàn giao 14/12](deadline-14-12-luong.md) · [Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m) · [Activity](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.r7h4d0uqpk3b)

| Chức năng | Kết quả triển khai |
|---|---|
| Thanh toán mua hàng | COD hồi quy. Thu payOS theo từng CN, tạo yêu cầu ổn định trong DB, giữ tồn 15 phút, QR từ SDK và link chính chủ. Khi mất phản hồi dùng lại cùng orderCode để đối soát. |
| Theo dõi | Danh sách, chi tiết, tìm mã đơn, lọc trạng thái và phân trang. Trả giao dịch và mốc kho có dữ liệu. Quan sát tiến trình vận chuyển theo trạng thái V3. |
| Hủy | VT01 chính chủ, VT02 và VT05 cùng CN theo phạm vi API. Đã xuất hoặc hoàn thành bị chặn. Đối soát và đóng link trước nhả tồn. Khi đã nhận tiền, tạo yêu cầu hoàn liên kết giao dịch gốc. |
| Tiếp nhận | VT02 và VT05 cùng CN. Chờ Xử Lý, có giữ tồn đúng đơn, COD hoặc payOS đã thu đúng. Ghi Ma_NV_Ho_Tro rồi chuyển Đang Chuẩn Bị. Khóa đơn ngăn ghi đè và giữ nguyên số giữ kho. |

## Hồ sơ và cấu hình

Config/payos.local.php hiện có đủ ba trường có định dạng hợp lệ. Chỉ xuất kết quả kiểm tra kiểu/độ dài. File local được ignore và vắng trong index. Config/payos.example.php có sẵn được cập nhật trường return_url và mẫu giá trị trống cho ba khóa. Chạy composer install. Đặt client_id, api_key, checksum_key và return_url cổng truy cập app, ví dụ http://localhost:8000/index.php cho máy cá nhân. Dùng HTTPS khi vận hành. Biến PAWNEST_PAYOS_CLIENT_ID, PAWNEST_PAYOS_API_KEY, PAWNEST_PAYOS_CHECKSUM_KEY, PAWNEST_PAYOS_RETURN_URL ưu tiên hơn file local, giá trị rỗng có thể tắt kênh. Kiểm khả dụng từ VT01 bằng GET thanh-toan.php?action=cau-hinh. PHP SDK 2.0.1 với PSR-18 qua Guzzle và thư viện tạo QR cục bộ. [API payOS](https://payos.vn/docs/api/) · [SDK PHP](https://payos.vn/docs/sdks/back-end/php/)

Sau khi được phép, triển khai app trên HTTPS và đăng ký URL /api/thanh-toan.php?action=webhook-payos trong kênh thu. payOS gửi payload mẫu khi xác thực, mã mẫu nhận processed false sau khi kiểm chữ ký. Dùng một đơn kiểm thử đã được duyệt để đối chiếu amount, orderCode, paymentLinkId, thanh toán, lịch sử, tồn và giỏ. Browser quay lại URL chi tiết với ma_dh, các tham số do payOS thêm chỉ phục vụ điều hướng. [Webhook payOS](https://payos.vn/docs/du-lieu-tra-ve/webhook/) · [Return URL](https://payos.vn/docs/du-lieu-tra-ve/return-url/)

Lập lịch chạy php scripts/doi-soat-payos.php mỗi phút dưới môi trường app trước khi mở kênh cho khách. Lệnh chạy theo đợt tối đa 30 đơn hết hạn và có exit code khi cần thử lại. Đơn được xem là quá hạn vào mốc 15 phút, giải phóng tồn sau khi xác minh kết quả cổng. Đóng trang không đổi trạng thái. Nếu lần tạo link mất phản hồi và GET vẫn không xác định được link, giữ đơn và tồn để tiếp tục đối soát. Phục hồi bằng GET có thể chỉ trả link, QR hiển thị trên trang payOS khi lần tạo trước chưa kịp lưu dữ liệu QR.

## Dữ liệu và giao dịch

Thanh_Toan.Ma_Tham_Chieu_GD giữ orderCode payOS số nguyên ổn định. Cặp gateway/orderCode và Request_Key tận dụng unique index V3. Ghi_Chu giữ JSON phiên giỏ, link ID, QR khi có, số thực nhận và ý định hủy. Khóa theo mã đơn dùng để tuần tự hóa gọi cổng bên ngoài transaction. Sau đối soát, khóa khách/đơn/giao dịch trước khi ghi. Ghi giữ và nhả tồn gọi procedure Minh. Xóa đúng dòng giỏ qua Ma_Phien ban đầu sau khi xác nhận hợp lệ. Tiền VND của payOS là số nguyên dương và dùng ngưỡng INT32 ở app.

V3 bảo vệ giao dịch Thành Công bất biến. Yêu cầu hoàn tạo dòng Loai_GD bằng Hoàn Tiền, Trang_Thai bằng Cần Hoàn Tiền, Ma_TT_Goc trỏ giao dịch gốc và Request_Key riêng. Hủy đã thanh toán ghi toàn bộ thực thu cần đối soát. Đơn đã tiếp tục xử lý mà phát sinh thừa tiền ghi phần chênh. Thanh toán đến muộn giữ trạng thái Đã Hủy và không giữ tồn lại. Xử lý duyệt và chi hoàn thuộc owner tài chính.

## Hợp đồng và file

[HTTP Contract](../../API.md#thanh-toán-payos-và-xử-lý-đơn-ngày-1512) mô tả action/method/body/DTO. [Ma trận quyền](../../PhanQuyen.md#đơn-mua-hàng-ngày-1512) và [Service Contract](../../../.agents/skills/pawnest-development/references/service-contract.md#helper-php-đang-chạy) ghi trách nhiệm của caller, mã lỗi và phạm vi Minh.

| Nhóm | File |
|---|---|
| Backend | app/Services/ThanhToanPayOS.php, app/Controllers/ThanhToanDonHangController.php, DatDonHangController.php, DonHangController.php, app/Models/ThanhToanDonHang.php, DonHang.php |
| API và CLI | public/api/thanh-toan.php, public/api/don-hang.php, scripts/doi-soat-payos.php |
| Frontend | public/js/DatHang.js, DonHang.js, ThanhToanDon.js, DonHangVanHanh.js, app/Views/CuaHang/DatHang/Forms.php, app/Views/VanHanh/DonHang/DanhSach.php và ChiTiet.php |
| Route và layout | public/index.php, routes/web.php, app/Views/layouts/KhungVanHanh.php, app/Views/Components/MenuVanHanh.php |
| Cấu hình và tài liệu | Config/payos.example.php, composer.json, composer.lock, docs/API.md, docs/PhanQuyen.md, báo cáo này, reference service-contract.md, pending-decisions.md và feature-map.md |

## Nghiệm thu

| Ca | Trạng thái |
|---|---|
| COD tạo và hủy lặp | PASS HTTP |
| SDK tạo chữ ký request, webhook hợp lệ/sai chữ ký/sai tiền/sai link/mã mẫu, webhook lặp | PASS HTTP với cổng loopback |
| API mất phản hồi sau khi cổng đã tạo, lấy lại link, replay checkout và chặn mã request mới khi dòng giỏ đang có đơn chờ | PASS HTTP, một link và một đơn |
| Trả thiếu, trả thừa, đến muộn sau khi đơn hủy, nhận đúng hạn nhưng webhook trễ | PASS HTTP |
| Hết hạn, hủy link, nhả tồn, CLI expiry và giữ nguyên phiên giỏ đã sửa | PASS HTTP và DB |
| Quyền chính chủ, tracking/filter, quyền chi nhánh, tiếp nhận idempotent | PASS HTTP |
| Webhook và hủy đồng thời, hủy và tiếp nhận đồng thời | PASS HTTP từ hai PHP worker |
| Hoàn thủ công tạo một yêu cầu con, trigger bảo vệ giao dịch gốc | PASS HTTP và DB |
| Chrome checkout payOS, QR, kiểm tra thanh toán, URL quay lại có tham số cổng và tiếp nhận VT05 | PASS End-to-End với cổng loopback |
| payOS thật, chuyển tiền thật, đăng ký webhook công khai | NOT TESTED. Chờ xác nhận được phép. |
| Goong thật | NOT TESTED, tài khoản đang chờ kích hoạt. |
| Hủy toàn hệ thống VT06 | PENDING |
| Duyệt và thực hiện hoàn tiền | PENDING owner Minh |

PHP lint 198 file, JavaScript syntax 30 file và git diff --check đạt. MySQL và HTTP dùng loopback, payOS giả lập sử dụng SDK và dữ liệu thử riêng.

Thông tin còn thiếu cho vận hành gồm lịch chạy CLI, quyền hủy VT06, quy trình duyệt/chi hoàn của Minh và nguồn lịch sử trạng thái đầy đủ. V3 hiện có các mốc kho nên app hiển thị các mốc đó. Trường hợp đơn online có từ trước nhưng thiếu mapping payOS cần Minh/Lương đối soát theo kênh cũ trước khi hủy. Schema/Procedure V3 hiện hành đủ cho luồng COD, thu payOS và tạo phiếu yêu cầu hoàn.
