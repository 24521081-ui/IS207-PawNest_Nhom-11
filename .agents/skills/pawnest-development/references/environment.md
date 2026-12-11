# Môi trường local

Máy Minh kiểm trong phiên 11/12/2026: PHP C:\xampp\php\php.exe 8.2.12, php.ini C:\xampp\php\php.ini; có PDO/pdo_mysql/session/mbstring/json/filter. MySQL Server 8.4.11, 127.0.0.1:3306, paw_nest, utf8mb4. Máy Lương cần tự xác minh; MariaDB client không chứng minh server tương thích.

## Credential

Nếu chưa có, copy Config/database.example.php thành Config/database.local.php, không ghi đè bản có sẵn. Chủ máy tự điền host/port/user/password trong editor; không gửi mật khẩu vào chat/log. .gitignore hiện có /Config/database.local.php: kiểm git check-ignore -v và bảo đảm file chưa được track. Lỗi Cdonfig trong báo cáo cũ đã hết ở nền này.

PAWNEST_DB_HOST/PORT/USER/PASSWORD ghi đè local theo code; không in giá trị để chẩn đoán. Schema paw_nest cố định trong DSN; **không có PAWNEST_DB_NAME** ở bản Lương. Không di chuyển Config hay sửa PDO chỉ để chạy local.

Kiểm qua database() bằng SELECT VERSION(), DATABASE(), @@port, @@character_set_connection; chỉ báo metadata/mã lỗi đã lọc. Không import database đã tồn tại hoặc đặt script credential dưới public/.

## Chạy từ gốc repository

```powershell
& 'C:\xampp\php\php.exe' -S localhost:8000 -t public
```

Nếu session.save_path mặc định không ghi được, dùng runtime local thay cho sửa Auth hoặc ACL XAMPP:

```powershell
$sessions = Join-Path $env:TEMP 'PawNest-local-sessions'
New-Item -ItemType Directory -Force -Path $sessions | Out-Null
& 'C:\xampp\php\php.exe' -d "session.save_path=$sessions" -S localhost:8000 -t public
```

Mở http://localhost:8000, giữ cùng hostname cho cookie, document root public. Trong phiên này C:\xampp\tmp bị từ chối ghi; override đã cho trang chủ/CSS 200 và khách me 401. Không kết luận mọi máy XAMPP đều lỗi quyền. Dừng terminal thì cần khởi động lại; cổng có thể chọn theo máy, không hardcode JS.

Timezone nghiệp vụ còn BE-TIMEZONE: quan sát cũ PHP Europe/Berlin, DB SYSTEM, FE Asia/Ho_Chi_Minh chưa phải quy ước chung. Không tự sửa php.ini/giờ nghiệp vụ. Reset dùng Unix timestamp; [cấu hình reset](auth-operations.md).
