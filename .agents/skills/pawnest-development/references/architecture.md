# Kiến trúc Backend PawNest

Giữ bố cục PHP MVC đã chọn tại `main@839d2ca`. Bảng dưới đây mô tả source sau merge fullstack và refactor tên Backend. [Bằng chứng đổi tên](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md)

| Đường dẫn | Vai trò |
| --- | --- |
| `Config/database.php`, `Config/database.example.php` | PDO và cấu hình mẫu. `database(): PDO` cấp một instance trong mỗi request. |
| `app/Core/XacThuc.php` | Session, danh tính, vai trò, phạm vi và CSRF. |
| `app/Core/DieuHuongVanHanh.php` | Cấu hình route và menu đọc dữ liệu vận hành. |
| `app/Controllers/XacThucController.php`, `app/Controllers/` | Validate, kiểm quyền và điều phối nghiệp vụ bằng hàm PHP. |
| `app/Models/TaiKhoan.php`, `app/Models/` | Prepared SQL, lookup, transaction hiện có và dữ liệu nghiệp vụ. `DanhMucCongKhai.php` và `DocVanHanh.php` cấp dữ liệu dựng trang. |
| `app/Services/GuiMailDatLaiMatKhau.php` | Hàm gửi mail qua PHPMailer. Các class nghiệp vụ trong Service Contract vẫn là đề xuất. |
| `app/Views/layouts/`, `app/Views/Components/`, `app/Views/{CuaHang,TaiKhoan,VanHanh,XacThuc,Errors}/` | Layout, component và View PHP. Giữ casing thực tế khi require. |
| `public/index.php` | Điểm vào HTML và allowlist theo query `trang`. Kiểm phiên/quyền trước khi dựng View cần bảo vệ. |
| `public/api/` | Một file xử lý cho mỗi endpoint. Chỉ dùng endpoint và action tiếng Việt trong danh mục API. |
| `public/js/`, `public/tainguyen/` | JS, CSS, ảnh và các fixture trình duyệt. |
| `routes/web.php` | Bảng route tham chiếu. Allowlist chạy thực tế nằm trong `public/index.php`. |
| `composer.json`, `composer.lock` | Dependency PHPMailer. Service mail nạp `vendor/autoload.php` khi cần. |
| `database/` | Schema, routine, view, event và dữ liệu mẫu. |

```text
HTML: Trình duyệt → public/index.php → Core xác thực khi cần → Model đọc → layout/View
JSON: P.api → public/api/<endpoint>.php → Controller/Core → Model → database() → MySQL
Reset: xac-thuc.php → XacThucController.php → GuiMailDatLaiMatKhau.php → PHPMailer/SMTP
```

Dùng `require_once` để nạp PHP nội bộ. Bố cục hiện hành dùng hàm toàn cục, prepared SQL trong Model và điều phối ở Controller. Kiểm source trước khi dùng một Service được đề xuất. [Chữ ký hiện hành](integration-contract.md) · [Service Contract](service-contract.md) · [Danh mục API](../../../../docs/API.md)
