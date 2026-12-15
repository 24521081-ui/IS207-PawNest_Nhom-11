# Môi trường local

Bản refactor được thử với PHP 8.2.12 và MySQL 8.4.11 biệt lập. Kiểm `php -v`, `php --ini` và `php -m` trên máy đang chạy. Dùng PHP 8.2 trở lên trong dòng 8.x với PDO/pdo_mysql, session, mbstring và openssl cho mail. `composer install` lấy dependency từ lockfile, `composer check-platform-reqs` kiểm yêu cầu runtime. [Cấu hình SMTP](../../../../docs/Auth_Operations.md) · [Môi trường kiểm thử refactor](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md#hồi-quy)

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

Có thể dùng `run.bat` hoặc lệnh trên. Giữ cùng hostname cho cookie và document root `public`. Kiểm trang chủ, tài nguyên tĩnh và GET `/api/xac-thuc.php?action=thong-tin-ca-nhan` với phiên khách trả JSON 401. Giữ base URL theo môi trường, tránh hardcode host/cổng trong JS.

Timezone nghiệp vụ còn BE-TIMEZONE: quan sát cũ PHP Europe/Berlin, DB SYSTEM, FE Asia/Ho_Chi_Minh chưa phải quy ước chung. Không tự sửa php.ini/giờ nghiệp vụ. Reset dùng Unix timestamp; [cấu hình reset](auth-operations.md).
