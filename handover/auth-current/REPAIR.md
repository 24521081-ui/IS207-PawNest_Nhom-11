# Sửa PDOException 2002 trên localhost:8012

22/12/2026 · PawNest-Integration `fe/my@acc3085` + local changes có trước.

## Nguyên nhân và thay đổi

Dịch vụ MySQL84 đang Running, listener TCP3307 (MySQL X protocol33060); localhost:8012 là PHP PID29928. Không có listener MySQL3306. Config/database.php mặc định127.0.0.1:3306, và Integration thiếu Config/database.local.php, dẫn tới PDOException2002 trước khi truy vấn tài khoản.

Đã dùng thông tin đăng nhập máy local có sẵn tại PawNest-New/Config/database.local.php để kiểm SELECT trên127.0.0.1:3307/paw_nest, thành công rồi tạo Config/database.local.php của Integration. Không ghi đè cấu hình cũ vì file chưa tồn tại. Metadata thực: MySQL8.4.13, database paw_nest, port3307, charsetutf8mb4. File local được .gitignore hiện hữu loại trừ; không in hoặc ghi credential DB vào báo cáo.

Không sửa Config/database.php, Auth, giao diện, schema, seed hoặc dữ liệu tài khoản. Không restart dịch vụ, reset DB, tạo account, đổi mật khẩu hoặc import lại. Script repair-connection.php chỉ SELECT và tạo file local khi có --apply; từ chối overwrite file đã có.

## Tài khoản thực trong database

SELECT Tai_Khoan LEFT JOIN Nhan_Vien qua Ma_TK (không lấy hash) trả đúng6 staff accounts, tất cả Hoạt Động:

| Role | Email | Branch | Mật khẩu và tình trạng kiểm thử |
|---|---|---|---|
| VT02 | letan.demo@pawnest.local | CN01 | [REDACTED — cấp riêng ngoài Git] — login thật HTTP200 và me200, roleVT02 |
| VT02 | test.vt02@pawnest.local | CN01 | Chưa có mật khẩu do người dùng cung cấp, chưa thử |
| VT03 | test.vt03@pawnest.local | CN01 | Chưa có mật khẩu do người dùng cung cấp, chưa thử |
| VT04 | test.vt04@pawnest.local | CN01 | Chưa có mật khẩu do người dùng cung cấp, chưa thử |
| VT05 | test.vt05@pawnest.local | CN01 | Chưa có mật khẩu do người dùng cung cấp, chưa thử |
| VT06 | test.vt06@pawnest.local | NULL | Chưa có mật khẩu do người dùng cung cấp, chưa thử |

Mật khẩu lễ tân lấy từ test cũ pawnest-vt02-login-e2e.cjs trong TEMP, không suy từ hash. Nhóm test.vt02–06 được ghi trong PawNest-New/docs/frontend/customer-registration-log.md ngày11/12: “Không lưu mật khẩu hoặc hash vào báo cáo/source.” Không thể xác nhận plaintext của nhóm này bằng SELECT. Đã hỏi người dùng mật khẩu đã dùng; giữ pending để thử đúng credential, không đặt mật khẩu mới hoặc thử đoán. Các email @pawnest.test của sample SQL không có trong danh sách live6 tài khoản này, không sử dụng seed làm bằng chứng hiện trạng.

## Kiểm thử localhost thật

Edge headless, http://localhost:8012/index.php?trang=dang-nhap, modal đăng nhập thật, không admin-preview hoặc intercept API. Đã nhập letan.demo@pawnest.local / mật khẩu documented, nhận POST auth.php?action=login200, redirect le-tan-tong-quan, GET me200 với Ma_VT VT02/Ma_CN CN01. Kết quả riêng tại login-results.json và ảnh VT02-authenticated.png. Runner tiếp tục kiểm refresh, logout và me sau logout, không đổi account/password.

CLI read-accounts.php PASS sau sửa cấu hình. Config local PHP lint và git check-ignore thực thi riêng. Các report HTTP500 ở REPORT.md là lịch sử trước sửa; REPAIR.md và login-results.json là kết quả mới. Chưa báo PASS VT03–VT06 vì chưa có mật khẩu hợp lệ để kiểm thử.

Chỉ file cấu hình ignored mới và công cụ/evidence trong handover/auth-current được thêm/sửa ở task sửa kết nối. Không commit/push.
