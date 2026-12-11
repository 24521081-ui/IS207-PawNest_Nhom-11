# Môi trường

| Hạng mục | Quan sát và cấu hình |
|---|---|
| PHP CLI | `php -v` trả 8.2.12 trên máy khảo sát. README ghi tối thiểu 8.0. Hai máy kiểm tra cùng tính năng trước khi dùng cú pháp mới. |
| Extensions cần | `PDO`, `pdo_mysql`, `session`, `mbstring`, `json`, `filter` và hỗ trợ password/hash chuẩn của PHP. `php -m` cũng có curl, openssl, mysqli, pdo_sqlite và các module khác. Kết nối ứng dụng dùng pdo_mysql. |
| MySQL | Server 8.4.11, schema `paw_nest`, port 3306 qua PDO. `Config/database.php` dùng DSN utf8mb4, mặc định host 127.0.0.1. |
| Cấu hình | Working tree đọc `Config/database.local.php` hoặc các biến `PAWNEST_DB_HOST/PORT/USER/PASSWORD`. HEAD còn dùng `app/Config/`. Dùng mẫu cạnh file kết nối của checkout. |
| Website | Chạy tại gốc repo với `php -S localhost:8000 -t public`. Document root `public/`, base URL kiểm thử `http://localhost:8000`. Dùng cùng hostname trong suốt phiên. |
| Múi giờ | PHP CLI quan sát `Europe/Berlin`. MySQL session `SYSTEM` tại lần đọc. Frontend dùng `Asia/Ho_Chi_Minh` ở `public/js/Chung.js` và `DatLich.js`. Token reset dùng Unix timestamp. Cần thống nhất múi giờ và format cho từng hợp đồng nghiệp vụ trước khi tích hợp. |
| Dependency | Chưa thấy Composer manifest, package.json, autoload hay namespace ứng dụng. CLI không tìm thấy Node.js/Composer. JS ứng dụng dùng Fetch và API chuẩn trình duyệt. |

So sánh `php -v`, `php -m`, `php --ini`, `php -r "echo date_default_timezone_get();"` và `mysql --version` trên hai máy. Dùng kết nối hiện có chạy SELECT VERSION(), DATABASE(), @@session.time_zone, @@character_set_connection. Không in credential. Dùng `__DIR__`, URL tương đối cùng origin, tên file đúng chữ hoa/thường và UTF-8 không BOM cho PHP. Máy cá nhân có thể cài ở đường dẫn khác nhau.

**Chặn đồng bộ secret.** `.gitignore` hiện có lỗi chính tả `/Cdonfig/database.local.php`. Kiểm tra `git check-ignore -v Config/database.local.php` trước khi stage. Chỉ stage đường dẫn đã rà soát và yêu cầu owner sửa rule ở công việc riêng.
