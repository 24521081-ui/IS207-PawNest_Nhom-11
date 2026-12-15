# Vận hành email đặt lại mật khẩu PawNest

Service [GuiMailDatLaiMatKhau.php](../app/Services/GuiMailDatLaiMatKhau.php) nạp PHPMailer từ Composer và gửi thư tiếng Việt qua SMTP xác thực, STARTTLS và UTF-8. Thư chứa liên kết `#token=…` có hạn 900 giây. HMAC-SHA256 ràng buộc tài khoản, email, hash mật khẩu và credential stamp. Trang đặt lại đọc token từ fragment rồi xóa fragment khỏi URL. Đặt lại thành công làm mất hiệu lực các liên kết và phiên đăng nhập gắn với hash cũ.

Backend kiểm cấu hình trước khi gọi SMTP. Với yêu cầu trong quota IP, ứng dụng xác thực SMTP trước khi tra tài khoản. Lỗi kết nối, TLS hoặc xác thực trả 503 chung. Khi gửi thư, lỗi SMTP cũng trả 503 chung và chỉ ghi nhóm lỗi vào log. Nếu máy chủ SMTP từ chối ở lệnh gửi dành riêng cho người nhận, mã 503 của lần gửi đó vẫn có thể khác mã 200 của một yêu cầu không cần gửi thư. Giới hạn vẫn là 5 yêu cầu/IP và 1 lần gửi/tài khoản trong 15 phút. Lần gửi bị từ chối vẫn tính lượt tài khoản. Các PHP worker cùng ứng dụng dùng chung khóa HMAC và thư mục quota. Nếu cần ghi đè thư mục mặc định dưới thư mục tạm của hệ điều hành, dùng `reset_rate_dir` hoặc `PAWNEST_RESET_RATE_DIR` với đường dẫn ghi được nằm ngoài `public/`.

## Cài phụ thuộc trên Windows

1. Mở PowerShell ở gốc PawNest. Kiểm tra `php -v`, `php --ini` và `php -m`. Dùng PHP 8.2 trở lên trong dòng 8.x với `openssl`, `pdo_mysql`, `mbstring` và `session`.
2. Nếu thiếu Composer, chạy bộ cài Windows và chọn đúng `php.exe` dùng cho PawNest. Mở lại PowerShell, chạy `composer --version`. [Hướng dẫn cài Composer trên Windows](https://getcomposer.org/doc/00-intro.md#installation-windows).
3. Chạy `composer install` rồi `composer check-platform-reqs`. Nếu Composer báo thiếu trình giải nén, bật `extension=zip` trong đúng `php.ini` hoặc dùng `php -d extension=zip <đường-dẫn-composer.phar> install` nếu PHP đã có `php_zip.dll`. Một máy có Git cũng có thể dùng `composer install --prefer-source`.

## Cấu hình Gmail SMTP và chạy PHP

1. Bật Xác minh 2 bước trên tài khoản Gmail gửi thư và tạo App Password cho PawNest nếu tài khoản hỗ trợ. Dùng Gmail SMTP qua STARTTLS trên cổng 587. [Google App Password](https://support.google.com/accounts/answer/185833) · [Gmail SMTP](https://developers.google.com/workspace/gmail/imap/imap-smtp).
2. Từ gốc repo, tạo file local một lần và kiểm tra Git bỏ qua file đó.

   ```powershell
   if (-not (Test-Path -LiteralPath 'Config/mail.local.php')) {
       Copy-Item -LiteralPath 'Config/mail.example.php' -Destination 'Config/mail.local.php'
   }
   git check-ignore -v -- Config/mail.local.php
   ```

3. Mở `Config/mail.local.php` trong editor. Điền Gmail vào `username` và `from`, điền App Password vào `password` sau khi bỏ khoảng trắng hiển thị. Có thể đặt `from` là alias đã được cấp quyền gửi. Giữ khóa HMAC đang dùng khi chuyển cấu hình để các link cũ tiếp tục hợp lệ. Nếu chưa có khóa, chạy lệnh sau một lần trên máy mình rồi lưu kết quả vào `reset_secret`.

   ```powershell
   php -r 'echo bin2hex(random_bytes(32)), PHP_EOL;'
   ```

   Giữ Gmail, App Password và khóa HMAC trong file local đã được Git bỏ qua hoặc hệ thống quản lý bí mật của môi trường triển khai. `mail.example.php` chỉ chứa giá trị mẫu. Các worker cùng môi trường phải dùng cùng khóa HMAC. Thay khóa làm link đã phát mất hiệu lực.
4. Đặt `reset_url` thành URL đầy đủ của route đặt lại mật khẩu. Ví dụ dùng `http://localhost:8000/index.php?trang=dat-lai-mat-khau` khi PHP chạy trên cổng 8000. Môi trường triển khai dùng URL HTTPS tương ứng, gồm thư mục gốc nếu triển khai trong thư mục con. Bỏ fragment khỏi cấu hình vì Backend nối `#token=…` khi tạo thư.

`Config/mail.php` ưu tiên biến môi trường **theo từng khóa** nếu biến đã được đặt, kể cả chuỗi rỗng. Khóa thiếu trong môi trường lấy từ `Config/mail.local.php`. Nếu PowerShell còn `PAWNEST_RESET_URL` từ hướng dẫn cũ, cập nhật hoặc gỡ biến đó để URL local có hiệu lực. Các biến đang dùng ở môi trường triển khai vẫn được hỗ trợ.

| Khóa file local | Biến môi trường |
|---|---|
| `host`, `port`, `encryption` | `PAWNEST_SMTP_HOST`, `PAWNEST_SMTP_PORT`, `PAWNEST_SMTP_ENCRYPTION` |
| `username`, `password`, `from` | `PAWNEST_SMTP_USERNAME`, `PAWNEST_SMTP_PASSWORD`, `PAWNEST_MAIL_FROM` |
| `reset_secret`, `reset_url`, `reset_rate_dir` | `PAWNEST_RESET_SECRET`, `PAWNEST_RESET_URL`, `PAWNEST_RESET_RATE_DIR` |

Khởi động bằng lệnh dưới từ bất kỳ cửa sổ PowerShell nào mở ở gốc repo. Giữ document root là `public`. Cấu hình lưu trên đĩa được đọc lại khi chạy server mới.

```powershell
php -d display_errors=0 -S localhost:8000 -t public
```

Nếu PHP thiếu quyền ghi phiên, chỉ định thư mục phiên thử.

```powershell
$sessions = Join-Path $env:TEMP 'PawNest-local-sessions'
New-Item -ItemType Directory -Force -Path $sessions | Out-Null
php -d display_errors=0 -d "session.save_path=$sessions" -S localhost:8000 -t public
```

Khi gặp lỗi kết nối, kiểm tra cổng bằng `Test-NetConnection smtp.gmail.com -Port 587`, thiết lập CA của OpenSSL và App Password trên máy. Giữ xác minh TLS và chế độ debug SMTP mặc định. Gọi route `dat-lai-mat-khau` trên cùng hostname với cấu hình để kiểm tra trang nhận token trước khi thử gửi thư.

## Kiểm thử với Postman

Dùng `/api/xac-thuc.php` và action tiếng Việt trong Collection. Giữ method, body, cookie jar và biến CSRF. [Ma trận endpoint hiện hành](integration/luong-review/backend-vietnamese-naming-post-merge.md#các-api-chính-thức).

Dùng Collection Auth hiện tại trong workspace Postman. Chỉnh base URL thành `http://localhost:8000` và giữ cookie jar cho hostname này. Repo không chứa bản export Collection. Nếu thiếu request ở workspace, tạo từ method, action và body trong [hợp đồng API Auth](API_Auth.md#api-hiện-có). Dùng một tài khoản trong MySQL thử có địa chỉ trùng với hộp thư đã xác nhận được phép nhận.

1. Gọi `GET /api/xac-thuc.php?action=thong-tin-ca-nhan` khi chưa đăng nhập. Dùng `csrf_token` từ phản hồi 401 làm header `X-CSRF-Token` cho các POST cùng cookie. Khi login đổi phiên, dùng CSRF mới. Các request có body dùng `Content-Type: application/json`.
2. Trên môi trường thử, đặt `PAWNEST_SMTP_PORT` thành `65536` để kiểm cấu hình môi trường ghi đè local. Khởi động PHP và gọi `POST /api/xac-thuc.php?action=quen-mat-khau` với email kiểm thử. Kỳ vọng HTTP 503, `success: false` và thông báo chung. Gỡ biến thử, khởi động lại PHP chỉ với file local và tiếp tục kiểm gửi thư. Dùng thư mục quota thử riêng nếu cần tránh số lượt cũ.
3. Đăng nhập bằng mật khẩu cũ và giữ một phiên riêng để kiểm thu hồi. Ở phiên khách, gọi `POST /api/xac-thuc.php?action=quen-mat-khau` với body `{"email":"<địa chỉ đã xác nhận>"}`. Kiểm 200 và email trong inbox hoặc Spam. Kiểm người gửi PawNest, nội dung tiếng Việt, hạn 15 phút và phần `#token=` của URL. Sao chép riêng giá trị sau `#token=` vào Postman Vault hoặc giữ cục bộ. [Postman Vault](https://learning.postman.com/docs/use/postman-vault/use-vault-secrets).
4. Với cookie và CSRF của phiên khách, gọi `POST /api/xac-thuc.php?action=dat-lai-mat-khau` với `token`, `password` mới và `password_confirmation` trùng nhau. Kiểm 200. Gửi lại body với cùng token và kiểm 400. Gọi GET `/api/xac-thuc.php?action=thong-tin-ca-nhan` bằng cookie đã đăng nhập trước lúc reset và kiểm 401. Gọi POST `/api/xac-thuc.php?action=dang-nhap` với mật khẩu cũ để kiểm 401, rồi dùng mật khẩu mới để kiểm 200.
5. Xin một liên kết mới sau khi qua giới hạn 1 lần gửi/tài khoản trong 15 phút. Để liên kết mới hết hạn ít nhất 15 phút mà chưa dùng rồi gửi reset. Kiểm 400. Kiểm thêm `dang-ky`, `dang-nhap` bằng email/SĐT, `thong-tin-ca-nhan`, `dang-xuat`, CSRF sai và email lạ. Với email lạ, chỉ dùng địa chỉ thử không thuộc khách hàng.

## Nghiệm thu cấu hình local ngày 15/12/2026

Kiểm thử với PHPMailer STARTTLS, SMTP giả lập và MySQL fixture trên loopback. Hai lần khởi động PHP đọc SMTP và HMAC từ `mail.local.php` mà không cần biến môi trường mail. Lần đầu gửi link có đúng route nhận token. Lần hai xác thực được link đã phát, chặn dùng lại và cho đăng nhập bằng mật khẩu mới. Cả hai lần gửi thư đều được SMTP giả lập nhận. Ca biến môi trường ghi đè, mật khẩu môi trường rỗng và cấu hình chỉ dùng biến môi trường đều đạt. File local trả 404 dưới document root `public`. Ca Gmail thật cần thông tin xác thực của môi trường đích.

## Nghiệm thu Backend ngày 11/12/2026

Nhánh `BE/luong`, nền `7b16000`. Owner Backend là Lương, consumer giao diện Auth là Mỹ theo Excel hàng 4–6. Các ca HTTP chạy bằng PHP 8.2.12, PHPMailer 7.5.0, MySQL tạm chỉ chứa fixture Auth và SMTP TLS giả lập trên loopback.

| Ca kiểm thử | Kết quả |
|---|---|
| Composer install, yêu cầu nền tảng, audit và lint PHP | PASS |
| Thiếu/sai cấu hình, lỗi kết nối, STARTTLS, chứng chỉ, xác thực và từ chối RCPT/DATA | PASS |
| Nội dung thư, URL có fragment, chữ ký HMAC, hạn 900 giây và quota | PASS |
| Reset qua HTTP, token dùng lại/hết hạn, mật khẩu cũ/mới, thu hồi hai phiên cũ và hồi quy Auth | PASS |
| Bắt tay STARTTLS thật tới Gmail, xác minh chứng chỉ bằng PHP | PASS |
| Gmail xác thực và gửi vào hộp thư thật, reset bằng token từ inbox qua Postman | Ngoài phạm vi ca tự động ngày 11/12. Kết quả thủ công được ghi bên dưới. |

## Nghiệm thu thủ công Auth qua Postman

Ghi nhận ngày 12/12/2026 theo xác nhận của Lương, phụ trách Backend trên nhánh `BE/luong`.

| Luồng | Kết quả thực tế do Lương xác nhận |
|---|---|
| Đăng ký, đăng nhập, đăng xuất | PASS |
| Session và phân quyền | PASS |
| Quên mật khẩu và đặt lại mật khẩu | PASS. Backend gửi email qua Gmail SMTP đến hộp thư thật. Token từ email được dùng để đặt lại mật khẩu thành công qua Postman. |
| Cập nhật thông tin cá nhân và đổi mật khẩu | PASS |

## Thêm request Tài khoản cá nhân vào Collection Postman

1. Trong Collection Auth hiện có, chọn **Add request** để thêm `Update profile` và `Change password`. Dùng lại request `Me` nếu đã có. Dùng `{{base_url}}` trỏ đến PHP server kết nối MySQL thử, ví dụ `http://localhost:8000`. Dùng cùng hostname cho mọi request và bật cookie jar để Postman tự gửi `pawnest_session`. [Thêm request vào Collection](https://learning.postman.com/docs/use/use-collections/add-requests-to-collections) · [Cookie manager](https://learning.postman.com/docs/use/send-requests/response-data/cookies)
2. Gọi `Me` khi chưa đăng nhập và lấy `csrf_token` từ phản hồi 401 lưu vào biến cục bộ `csrf_token`. Gửi `Login` với `X-CSRF-Token: {{csrf_token}}`, rồi thay biến bằng `csrf_token` mới từ phản hồi 200. Với hai POST mới, dùng **Body → raw → JSON**, `Content-Type: application/json` và `X-CSRF-Token: {{csrf_token}}`.

| Tên request | Method và URL | Kết quả mong đợi |
|---|---|---|
| Me | `GET {{base_url}}/api/xac-thuc.php?action=thong-tin-ca-nhan` | 200 và hồ sơ trong `data` khi có phiên hợp lệ. |
| Update profile | `POST {{base_url}}/api/xac-thuc.php?action=cap-nhat-ho-so` | 200 và hồ sơ đã lưu. |
| Change password | `POST {{base_url}}/api/xac-thuc.php?action=doi-mat-khau` | 200 với `data: null`, `csrf_token: null` và cookie phiên hết hiệu lực. |

Body cho `Update profile`, dùng tài khoản thử `VT01` và thông tin chưa thuộc tài khoản khác.

```json
{
  "name": "Nguyễn An",
  "email": "an@example.test",
  "phone": "0901234567"
}
```

Body cho `Change password`. Tạo các biến mật khẩu của tài khoản thử trong Postman Vault. [Postman Vault](https://learning.postman.com/docs/use/postman-vault/use-vault-secrets)

```json
{
  "current_password": "{{vault:pawnest-current-password}}",
  "password": "{{vault:pawnest-new-password}}",
  "password_confirmation": "{{vault:pawnest-new-password}}"
}
```

Sau khi sửa hồ sơ, gọi `Me` để đối chiếu dữ liệu. Thử email hoặc SĐT của tài khoản thử khác để kiểm 409. Sau khi đổi mật khẩu, gọi `Me` để kiểm 401 và lấy CSRF mới. Kiểm login với mật khẩu cũ trả 401, rồi login bằng mật khẩu mới trả 200. Xem chi tiết request và lỗi trong [hợp đồng API Auth](API_Auth.md#tài-khoản-cá-nhân-và-đổi-mật-khẩu).

## Kết quả kiểm thử Tài khoản cá nhân ngày 12/12/2026

Nhánh `BE/luong`, nền `7b16000` và thay đổi trong working tree. API chạy qua HTTP trên PHP 8.2.12 và MySQL 8.4.11 riêng trên loopback. Bản thử nạp `database/01_Tables.sql` V3, SHA-256 `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`. Dùng dữ liệu thử và khóa HMAC riêng. MySQL thử được dừng và dọn sau khi chạy.

| Ca | Kết quả thực tế |
|---|---|
| Session, CSRF, method, JSON và DTO | PASS. `Me` trả hồ sơ theo cookie. Phiên khách trả 401 với CSRF hợp lệ, POST thiếu CSRF trả 403, sai method trả 405 và body sai dạng trả 400. |
| Sửa hồ sơ và xung đột dữ liệu | PASS. Dữ liệu đã trim được ghi giống nhau trong cả hai bảng. Gửi lại cùng dữ liệu trả 200. Dữ liệu sai và trường ID/vai trò/trạng thái thừa trả 400. Trùng email hoặc SĐT trả 409. Hồ sơ tài khoản khác giữ nguyên. |
| Phân quyền | PASS. Nhân viên và khách thiếu hồ sơ liên kết nhận 403 khi sửa hồ sơ. Nhân viên đang làm việc đổi được mật khẩu. Phiên của nhân viên đã nghỉ việc bị từ chối. |
| Rollback | PASS. Buộc lỗi ở lệnh ghi `Khach_Hang` trên MySQL thử. API trả 500 và cả hai bảng giữ giá trị trước giao dịch. |
| Đổi mật khẩu | PASS. Sai mật khẩu hiện tại, sai xác nhận và mật khẩu mới ngoài giới hạn trả 400. Đổi thành công vô hiệu hóa cookie hiện tại, phiên thứ hai và token reset cũ. Login bằng mật khẩu cũ trả 401, mật khẩu mới trả 200. Ghi với hash cũ bị từ chối. |
| Hồi quy Auth | PASS. Đăng ký, login email/SĐT, logout, reset với token HMAC hợp lệ và từ chối dùng lại token. Token thử được tạo cho fixture. |

Các ca ở bảng này chạy bằng HTTP client cục bộ. Kết quả Postman được ghi trong [nghiệm thu thủ công](#nghiệm-thu-thủ-công-auth-qua-postman). Giao diện FE đang chờ tích hợp.

## Kiểm thử cấp tài khoản nhân viên ngày 13/12/2026

**PASS trên SMTP thử.** Backend đã lưu hồ sơ trước khi kết nối STARTTLS. PHPMailer gửi HTML và bản văn bản thuần có liên kết HMAC 15 phút. Dùng link qua API reset đặt được mật khẩu mới và lần dùng lại trả `400`. Với SMTP thiếu cấu hình, API tạo vẫn trả `201` và `delivery_status: "not_sent"`. Khi đó thông báo cho quản lý rằng hồ sơ đã tạo và dùng luồng Quên mật khẩu để gửi lại khi SMTP sẵn sàng. Gmail thật và Postman thủ công chưa chạy cho luồng cấp mới này. [API tạo nhân viên](API.md#quản-lý-tài-khoản-và-hồ-sơ-nhân-viên) · [Nghiệm thu bổ sung](integration/decisions-11-12.md#nghiệm-thu-ngày-13122026)
