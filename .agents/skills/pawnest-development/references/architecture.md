# Kiến trúc thực tế

| Lớp | Evidence |
|---|---|
| Router HTML | `public/index.php` giữ whitelist `$danhSachTrang`, chọn `?trang=`, guard nhóm TaiKhoan, ghép layout và view. `routes/web.php` trong working tree trả mảng route nhưng index vẫn dùng whitelist nội bộ. |
| API | `public/api/auth.php` kiểm tra `action`, method, CSRF, parse JSON và ghi HTTP response. |
| Controller | `app/Controllers/AuthController.php` kiểm tra dữ liệu, điều phối xác thực, đăng ký và reset. |
| Core / guard | `app/Core/Auth.php` chứa session, AuthError, requireLogin, requireRole, requireDataScope và CSRF. |
| Model / Config | `app/Models/TaiKhoan.php` truy vấn PDO từ `Config/database.php` trong working tree. |
| View | `app/Views/layouts/`, `Components/`, `CuaHang/`, `TaiKhoan/`, `VanHanh/`, `XacThuc/`. Assets trong `public/js/` và `public/tainguyen/`. |
| SQL | `database/` chứa schema và nghiệp vụ SQL. |

Luồng HTML là trình duyệt → index → guard khi cần → layout/view. Luồng JSON là Fetch → endpoint → guard/Controller → Model → PDO → MySQL → JSON.

`Services/`, `Middleware/`, `Helpers/` và `tests/` là hướng tổ chức tương lai. Controller điều phối, Service chịu nghiệp vụ phức tạp, Model giữ SQL và View hiển thị. Guard hiện là hàm Core. Tiện ích HTML `h`, `url`, `thamSo` có sẵn trong index. Không đưa SQL vào View hoặc tính giá/tồn có hiệu lực trong JS. Chỉ tách lớp khi có consumer và owner xác nhận.
