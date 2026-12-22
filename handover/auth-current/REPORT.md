# Tài khoản demo và thử đăng nhập localhost:8012

22/12/2026 · `fe/my@acc3085`. Không tạo tài khoản, đổi/reset mật khẩu, seed/import DB hay sửa source ứng dụng/config. Chỉ thêm công cụ kiểm tra và báo cáo trong thư mục này.

## Môi trường và kết quả

- Process PHP PID29928 chạy `C:/xampp/php/php.exe -S localhost:8012 -t public`, listener IPv6 loopback ::1. SHA256 file XacThuc.js phục vụ qua HTTP khớp file local PawNest-Integration, không khớp ba checkout lân cận đã so. Đây là bằng chứng asset mapping, không phải bằng chứng môi trường DB process giống CLI.
- Script `read-accounts.php` chỉ SELECT DATABASE/port và tài khoản role VT02–VT06 với role/email/name/status/branch, không SELECT hash. Kết nối lỗi PDOException code2002 trong sandbox và khi chạy lại ngoài sandbox. Không đọc được một bản ghi tài khoản nào; không thể xác nhận danh sách tài khoản **hiện có** hoặc database identity từ kết nối này.
- Edge headless dùng UI thật tại `http://localhost:8012/index.php?trang=dang-nhap`, modal tự mở; nhập email/password, nhấn submit, nhận response POST auth.php?action=login và GET auth.php?action=me cùng browser session. Không preview role, không mock/intercept Auth. Mỗi role thử đúng một cặp demo đã được ghi trong tài liệu/seed, không thử đoán hoặc khôi phục mật khẩu.

| Role | Email đã thử | Login HTTP | Kết quả session |
|---|---|---|---|
| VT02 | lt01@pawnest.test | 500 | me401, chưa xác thực |
| VT03 | cs01@pawnest.test | 500 | me401, chưa xác thực |
| VT04 | k01@pawnest.test | 500 | me401, chưa xác thực |
| VT05 | ql01@pawnest.test | 500 | me401, chưa xác thực |
| VT06 | admin@pawnest.test | 500 | me401, chưa xác thực |

Thông báo trên form cả năm lần: “Máy chủ không thể xử lý yêu cầu.” HTTP500 không chứng minh sai mật khẩu hoặc email không tồn tại. [Kết quả JSON](login-results.json), [runner](check-login.cjs).

## Danh sách tham chiếu, chưa được xác nhận trên DB hiện tại

`database/08_Sample_Data_v3.sql` khai báo 17 tài khoản staff: VT02 lt01–lt04@pawnest.test, VT03 cs01–cs04@pawnest.test, VT04 k01–k04@pawnest.test, VT05 ql01–ql04@pawnest.test, VT06 admin@pawnest.test. Đây là dữ liệu trong file seed, không phải kết quả SELECT DB đang chạy; không import lại.

Mật khẩu `[REDACTED — cấp riêng ngoài Git]` được tài liệu `handover/fullstack-demo/README.md` và `handover/backend-connected/REPORT.md` ghi cho **DB demo cô lập khác**. Đã dùng nó cho năm lần thử ở trên. Không có lần nào đăng nhập thành công tại8012 nên **không xác nhận đây là mật khẩu của DB hiện tại**. Không đọc hash, không kiểm thử candidate với hash hoặc tìm cách suy ra mật khẩu gốc.

Cần khôi phục/xác nhận kết nối đúng DB và cấu hình môi trường PHP process trước khi chạy SELECT và đăng nhập lại. Không tự khởi động/chuyển DB hoặc sửa config theo yêu cầu chỉ kiểm tra của người dùng. Không commit/push.
