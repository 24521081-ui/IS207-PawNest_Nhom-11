# PawNest · Triển khai quyết định nghiệp vụ ngày 15/12/2026

Các quyết định A1–E3 trong yêu cầu triển khai được ưu tiên khi cùng chủ đề. [Quyết định và nghiệm thu 11–12/12](decisions-11-12.md) ghi kết quả lịch sử. Lượt tiếp tục đối chiếu trên `merge/test@484a858`. [Excel](../../BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx) · [Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m) · [Activity](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.r7h4d0uqpk3b) · [API](../API.md) · [Phân quyền](../PhanQuyen.md)

| Quyết định | Đã triển khai | Còn chờ |
|---|---|---|
| A1 | Khách đặt hoặc bỏ mặc định. Khi thiếu mặc định, checkout đối chiếu địa chỉ đơn online gần nhất với sổ địa chỉ chính chủ. Chỉ gợi ý khi có đúng một bản ghi khớp. | Nếu không khớp hoặc khớp nhiều, khách tự chọn. |
| A2–A3, giỏ | Có interface định vị và Haversine. Khi thiếu khoảng cách, Mua ngay chọn CN có tồn khả dụng cao nhất và đủ hàng, hòa theo mã CN. Giỏ DB đa CN, hết hạn sau 48 giờ, loại dòng hết hạn không phụ thuộc event chạy xong. | Adapter định vị và nguồn dữ liệu đã duyệt. |
| B1–B4 | Điều phối đặt COD, cùng transaction cho đơn và giữ tồn ở mỗi CN. Thành công một phần, kiểm giá, replay và voucher riêng theo đơn bằng procedure Minh. | HTTP tạo đơn trả 503 khi chưa có định vị và phương thức giao đã duyệt. Cần phí cơ bản, đơn giá/km, giới hạn và quy tắc làm tròn. |
| B5–B6 | COD xóa dòng đúng phiên bản trong transaction. | Thanh toán từng đơn, giữ trước 15 phút, đối soát/xử lý hết hạn, snapshot giỏ, xử lý thanh toán muộn qua hoàn và chống hoàn lặp. |
| B7 | Khách có thể hủy COD ở ba trạng thái đã chốt nếu chưa xuất và đủ điều kiện về tiền. SP chính thức nhả giữ tồn. | Hủy đơn online hoặc đã thu tiền chờ xác minh và hoàn. |
| B8 | Gửi yêu cầu trả toàn đơn. VT05 đúng CN và VT06 được duyệt. | Minh triển khai phân loại khi kho nhận thực tế, gọi SP nhận hàng một lần và điều phối hoàn tiền. |
| C1–C4 | Khóa/mở khách theo scope, chặn giao dịch mở và thu hồi phiên/link cũ. VT06 thay VT05 cùng giao dịch, tiếp nhận lại hồ sơ cũ, có thể cấp lại mật khẩu một lần và chỉnh lương. | Audit và thao tác ghi nghỉ việc. Phiên/link reset VT01 phát hành trước lần triển khai cần lấy lại. |
| C5–C6 | Áp dụng scope theo giao dịch của CN và quyền VT06 toàn hệ thống. | C5 cần lưu nguồn CN tạo hồ sơ đáng tin cậy. Có thể đề xuất cột nullable cho hồ sơ cũ, chờ Minh duyệt. C6 cần xác minh email/SĐT và quyền nhận hồ sơ offline. |
| D1–D3 | Khởi tạo tồn khi tạo SKU theo hợp đồng hiện hành. Đổi loại kiểm toàn bộ SKU, tồn, tham chiếu và lịch sử. Upload dùng handler chung, lưu ngoài document root. | Minh chịu trách nhiệm khởi tạo tồn cho kho mới. Máy chủ ảnh cần GD, fileinfo và thư mục lưu bền vững. |
| E1–E3 | Nối Auth, hồ sơ, địa chỉ, thú cưng, Catalog, giỏ, checkout đọc và các bảng quản trị Lương. SSR tồn dùng helper Minh. SSR nhân viên/khách dùng điều kiện phạm vi của API. | FS-07, FS-08, FS-10 thuộc các màn chi nhánh, Grooming hoặc lưu trú của Minh và FE. |

## File và tiến độ Excel

Backend gồm Core điều hướng, Controller/Model địa chỉ, Auth/tài khoản, nhân viên, khách hàng, sản phẩm và tồn SSR. Các file mới nằm ở luồng giỏ, đặt/hủy/trả đơn và ảnh, cùng API `gio-hang.php`, `don-hang.php`, `anh.php`. Frontend gồm router/layout trong phạm vi, Auth, hồ sơ, địa chỉ, thú cưng, Catalog, giỏ/checkout, đơn và form quản trị Lương. Cấu hình PDO, SQL và migration không đổi.

Hàng 5–8, 10–12 và 14–16 có API và kết nối chính, còn C5/C6 và audit. Hàng 21–22 có giỏ và Mua ngay. Hàng 23–24 có giao diện checkout đọc và điều phối COD kiểm qua fixture, HTTP ghi chưa bật. Hàng 29, 31, 50–51 có hủy COD và gửi/duyệt trả hàng. Hàng 25–28, 32–36 và writer kho thuộc Minh.

### File chính

| Nhóm | File |
|---|---|
| Backend | `app/Core/DieuHuongVanHanh.php`. Controller `AnhHoSo`, `DatDonHang`, `DiaChiKhachHang`, `DonHang`, `GioHang`, `KhachHang`, `NhanVien`, `QuanTriSanPham`, `XacThuc`. Model `DanhMucCongKhai`, `DiaChiKhachHang`, `DocVanHanh`, `DonHang`, `GioHang`, `KhachHang`, `NhanVien`, `SanPham` và `TaiKhoan`. Service `KhoangCachGiaoHang.php`, `LuuAnh.php`. |
| HTTP | `public/api/` với `anh.php`, `gio-hang.php`, `don-hang.php`, `dia-chi.php`, `khach-hang.php` và `nhan-vien.php`. [Request và JSON](../API.md#giỏ-đa-chi-nhánh-và-mua-ngay) |
| Frontend | `public/index.php`, `routes/web.php`, các View Auth, giỏ, đặt hàng, tài khoản và vận hành. JS `Chung`, `DatHang`, `DiaChi`, `DonHang`, `GioHang`, `SanPham`, `TaiKhoan`, `VanHanh`, `VanHanhLuong`, `XacThuc`. |

## Kiểm thử thực tế

| Nhóm | Kết quả |
|---|---|
| Kiểm tra kỹ thuật | PHP lint 186 file. Node kiểm cú pháp 28 file. Validator của ba Skill đạt. Kiểm `git diff --check` đạt. |
| HTTP, quyền và SSR | Sáu vai trò, 42 ca guard HTML, 60 ca method/envelope theo bảng action, cookie cũ sau khóa/mở, CSRF sai, chính chủ và scope theo CN. Danh sách SSR/API nhân viên và khách có cùng tập ID trong các ca chạy. Bảy đường dẫn quản trị cũ chuyển đúng sang màn đã nối API. VT05 vẫn nhận 403 khi vào route sản phẩm VT06. |
| Địa chỉ và giỏ | Địa chỉ đầu giữ cờ false. Tìm đúng bản ghi theo đơn gần nhất, từ chối gợi ý khi trùng. Hai phiên chọn mặc định đồng thời vẫn chỉ có một mặc định. Hai phiên thêm cùng SKU/CN cộng đúng và API bỏ dòng hết hạn trước khi event chạy. |
| Checkout và tồn | Với adapter định vị thử, một CN tạo đơn, CN thiếu hàng thất bại và giữ nguyên dòng giỏ. Ca kho bị khóa sau khi đơn đã chèn chứng minh rollback. Hai lượt checkout đồng thời cùng key chỉ tạo một đơn và chỉ dùng voucher một lần. Hủy COD gửi lại không nhả tồn lần hai. HTTP đặt thật trả 503 như thiết kế hiện tại. |
| Nhân sự, Catalog và ảnh | Thay quản lý có bàn giao và thu hồi cả hai phiên cũ. Kiểm tiếp nhận lại, chặn VT05 chỉnh lương, đổi loại SKU khi đủ điều kiện và chặn khi còn tồn. Upload PNG, từ chối MIME sai/ảnh quá 5 MB, chặn ảnh thú ngoài quyền, đọc ảnh Catalog công khai. |
| Auth và giao diện | Chrome chạy đăng ký confirm lệch/đúng, login SĐT, tải lại, tạo và đặt địa chỉ mặc định, Catalog, giỏ, màn xem checkout, landing reset và form quản trị nhân viên VT06. HTTP thử reset HMAC hợp lệ, token cũ sau khóa/mở, replay và đổi mật khẩu. SMTP được kiểm ở ca thiếu cấu hình. |
| Trả hàng | Yêu cầu chứa đủ mọi dòng và số lượng của đơn. Chặn yêu cầu trùng và duyệt sai CN. VT05 đúng CN duyệt thành công, tồn không đổi. |

MySQL và PHP chạy ở cổng loopback riêng với dữ liệu fixture. Gmail thật, cổng thanh toán, nhận hàng trả, đặt hàng HTTP đầu-cuối, và ca booking của Minh chưa kiểm ở đợt này. Các portal kho/booking ngoài phạm vi vẫn dùng dữ liệu demo.


## Cập nhật phạm vi deadline 13/12, ngày 16/12

C1–C4 đã có thao tác nghỉ việc theo giao dịch nhân sự. Phạm vi VT06 là giới hạn triển khai đề xuất theo quyền thay quản lý và tiếp nhận lại hiện hành. VT05 nghỉ việc cần người thay cùng chi nhánh trong chính giao dịch. Phiên và token reset cũ bị thu hồi khi khóa. Nhật ký khóa/mở, lý do và người thao tác vẫn PENDING.

C5 giữ BLOCKED vì `Khach_Hang` chưa có nguồn chi nhánh tạo hồ sơ đáng tin cậy cho khách chưa có giao dịch. C6 giữ PENDING cho đến khi có xác minh danh tính và quyền nhận hồ sơ offline. [Bàn giao deadline 13/12](luong-review/deadline-13-12-luong.md)

## Quyết định thay thế ngày 17/12

FIX-01 cấp VT05 quyền cho cấp dưới VT02–VT04 cùng CN nghỉ việc. FIX-02 cấp quyền đọc theo đơn, phân công và giao dịch. C5 đã chốt hồ sơ khách dùng chung toàn hệ thống và tra cứu bằng SĐT đầy đủ. C6 đã chốt xác minh email trước khi liên kết duy nhất một hồ sơ offline khớp cả email và SĐT. Các trường hợp mâu thuẫn chuyển về quầy. Nhật ký khóa/mở vẫn PENDING. [Phạm vi và bàn giao](luong-review/deadline-13-12-luong.md)

## Hoàn thiện phạm vi ngày 14/12, cập nhật 17/12

Theo phân công mới hàng 21–24, giỏ và Mua ngay giữ quy tắc 48 giờ, đa chi nhánh và chi nhánh khách đã chọn. Goong REST V2 cấp tọa độ cho Haversine. Phí giao lấy DB, tính theo ceil(km), giới hạn kiểm trước làm tròn. PTG03 nhận tại cửa hàng miễn phí và lưu snapshot địa chỉ CN. Báo giá trong Session cho khách xác nhận trước khi ghi COD. Mỗi chi nhánh có transaction riêng, giữ tồn qua SP và xóa đúng phiên giỏ. Request lặp trả đơn đã commit. [Hợp đồng và nghiệm thu hiện tại](luong-review/deadline-14-12-luong.md)

Mốc này thay thế điểm chờ adapter định vị và chính sách phí giao trong A2–A3/B1–B4 phía trên. Thanh toán online và quy tắc đối soát B5–B6 giữ phạm vi triển khai tiếp theo.
