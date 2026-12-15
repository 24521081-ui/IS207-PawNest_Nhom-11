# Quy ước code dựa trên repository

Quy ước tên dưới đây bám source sau refactor. Các điểm còn PENDING về DTO, timezone và ngoại lệ nghiệp vụ theo [sổ quyết định](pending-decisions.md).

| Mục | Quy tắc |
| --- | --- |
| PHP | declare(strict_types=1) cho PHP logic mới; baseline đề xuất PHP 8.2; file PHP thuần không đóng ?>; 4 spaces |
| Tên | File/class PHP nghiệp vụ PascalCase tiếng Việt không dấu, ví dụ `XacThucController.php` và `LoiXacThuc`. Hàm, method và biến cục bộ nghiệp vụ camelCase tiếng Việt không dấu, ví dụ `nguoiDungHienTai()`. File API và action kebab-case tiếng Việt không dấu, ví dụ `xac-thuc.php?action=dang-nhap`. |
| Require | require_once cho logic; __DIR__/dirname; View require theo allowlist. Giữ casing chính xác Views/layouts; không path máy cá nhân |
| Kiểu | Khai báo input/output/nullable; IDs string; array phải có shape trong contract; không so lỏng mã tài khoản/chi nhánh |
| SQL | Giữ nguyên tên bảng/cột/ENUM tiếng Việt và casing SQL. Prepared/bind; whitelist identifier/sort; không nội suy đầu vào |
| Tiền/số lượng | SQL DECIMAL(15,2), nhiều tồn DECIMAL(16,3), đơn hàng có INT; đề xuất decimal-string API, tránh float tiền. Không đổi hàm format tien()/money() thành logic tính giá chính thức |
| Ngày giờ | BE-TIMEZONE phải chốt timezone; đề xuất ISO 8601 +07:00 khi qua API, chuyển DATETIME tường minh; không phụ thuộc timezone OS |
| JSON | Auth hiện key success/message/data/csrf_token; payload User giữ tên SQL Ma_TK/Ma_VT. errors và quy ước key mới chưa được chốt |
| Validation | Validate type/length/range/ENUM ở server; `layTruongXacThuc()` là hàm hiện hữu, chưa có Validation class dùng chung |
| Exception | `LoiXacThuc` mang mã lỗi HTTP; PDOException/Throwable lên adapter; lỗi client không có SQL/stack/DSN. Exception nghiệp vụ mới phải có contract, không bắt mọi Throwable rồi báo thành công |
| Logging | Không password/token/cookie/DSN hoặc thông tin nhạy cảm; hiện auth endpoint chỉ log class/code. Nêu request ID nếu đã có, không giả đã hỗ trợ |
| FE | 'use strict', script thường defer; giữ globals đang có; dùng h()/esc() đúng ngữ cảnh; không tin HTML do người dùng nhập |
| UTF-8/Git | UTF-8 không BOM; giữ line ending hiện hữu, tránh đổi cả file để format. git diff --check trước bàn giao |

Giữ nguyên tên tham số PHP đang công bố, tên DTO/JSON, các thuật ngữ kỹ thuật như PDO, SQL, JSON, CSRF, HTTP, SMTP, SKU, Controller, Model và Service, PHP built-in và thư viện bên thứ ba. Dùng [danh mục API chính thức](../../../../docs/API.md) cho mọi ví dụ HTTP.

Trước thêm function/class: rg trong app/public để tránh trùng global name; đối chiếu case-sensitive, signature, import/require. Không thêm Composer/Node dependency chỉ vì thuận tiện format. Code ví dụ PROPOSED phải được ghi rõ, không gọi API chưa triển khai trong production.
