# Kiến trúc chuẩn source Lương

Nền main@839d2ca, được Minh chọn ngày 11/12/2026. Không áp relocation từ source Minh cũ.

| Đường dẫn hiện có | Vai trò |
| --- | --- |
| Config/database.php, database.example.php | PDO và mẫu local; giữ Config chữ C hoa |
| app/Core/Auth.php | Session/danh tính/role/scope/CSRF dưới dạng hàm |
| app/Controllers/AuthController.php | Hàm validate/điều phối Auth |
| app/Models/TaiKhoan.php | Prepared SQL và transaction đăng ký |
| app/Views/{layouts,Components,CuaHang,TaiKhoan,VanHanh,XacThuc,Errors} | Render giao diện, giữ casing/bố cục |
| public/index.php | HTML entry, allowlist nội bộ, demo và helper HTML |
| public/api/auth.php | JSON Auth riêng, không qua routes/web.php |
| public/js, public/tainguyen | JS/CSS/ảnh và dữ liệu demo trình duyệt |
| routes/web.php | Trả bảng route; chưa được index nạp |
| database | SQL hiện có; không đổi tên hoặc import lại |

Luồng HTML: trình duyệt → index → guard khi cần → layout/view. Auth: Fetch → endpoint → Controller/Core → TaiKhoan → database() → MySQL → JSON. Nhiều màn nghiệp vụ còn demo; View tồn tại không chứng minh Backend đã có.

Chưa có app/Services/, app/Middleware/, bộ Helpers, tests/, Composer manifest hoặc autoload ứng dụng. Controller điều phối, Model giữ SQL; nghiệp vụ nhiều Model cần chốt Service Contract trước tạo. Không tạo thư mục/lớp rỗng để khớp sơ đồ. Không SQL trong View hay tính giá/tồn chính thức bằng JS.

Giữ `Config/database.php` và router hiện tại theo baseline. Ba Skill chia phạm vi tài liệu theo [AGENTS.md](../../../../AGENTS.md); cấu trúc runtime tiếp tục theo bảng trên.
