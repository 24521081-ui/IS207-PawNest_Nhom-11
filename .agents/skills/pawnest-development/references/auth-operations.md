# Vận hành khôi phục mật khẩu HMAC

Nguồn AuthController.php/TaiKhoan.php tại main@839d2ca. Contract HTTP ở [api-contract](api-contract.md), danh tính/phiên ở [authentication](authentication.md).

Token HMAC-SHA256 hạn 900 giây, payload gắn purpose password-reset, tài khoản, thời điểm và nonce; chữ ký ràng buộc email/hash mật khẩu. Conditional UPDATE so hash/email/trạng thái/hạn theo DB; hash mới thu hồi token cùng hash cũ và stamp phiên. Không tự login. Không yêu cầu Reset_Token_Hash/Reset_Expires_At/index từ proposal cũ.

Quota: 5 yêu cầu email hợp lệ định dạng/IP và 1 lần gửi/tài khoản/15 phút. Không có tài khoản, khóa hoặc vượt quota cùng thông báo 200; relay từ chối thư vẫn tính lượt và chỉ log chung. 200 không chứng minh thư đến inbox. CSRF phiên vẫn bắt buộc, tách token email.

## Khóa, quota và mail


Hai action reset chạy trên schema V3 hiện có. Đặt `PAWNEST_RESET_SECRET` thành 64 ký tự hex biểu diễn 32 byte do bộ sinh ngẫu nhiên mật mã tạo. Ví dụ PowerShell bên dưới tạo khóa cho phiên thử local và gán thẳng vào biến môi trường. Trên môi trường dùng chung, lưu khóa trong cấu hình triển khai riêng và cấp cùng một giá trị cho các PHP worker qua biến môi trường. Khi đổi khóa, các liên kết cũ mất hiệu lực. Các liên kết phát hành theo cơ chế cũ cần yêu cầu lại.

Bộ đếm dùng `flock()` với file `quota.json` và chỉ lưu khóa đã băm cùng số lần, thời điểm hết hạn. Mặc định file nằm trong thư mục riêng của ứng dụng dưới `sys_get_temp_dir()`. Có thể chỉ định `PAWNEST_RESET_RATE_DIR` là thư mục riêng có quyền ghi nằm ngoài web root. Các worker phục vụ cùng ứng dụng cần dùng chung thư mục và hệ thống file hỗ trợ khóa. Cơ chế này hỗ trợ một máy chủ hoặc các worker dùng chung kho file có khóa. Giới hạn IP đọc `REMOTE_ADDR`. Nếu dùng reverse proxy, cấu hình web server chuyển IP khách đã xác thực tới PHP.

PHP dùng `mail()` qua relay trên máy chạy ứng dụng. Thiết lập trước khi khởi động PHP, ví dụ PowerShell dùng cho môi trường local:

```powershell
$env:PAWNEST_RESET_SECRET = php -r 'echo bin2hex(random_bytes(32));'
$env:PAWNEST_MAIL_FROM = 'pawnest@example.test'
$env:PAWNEST_RESET_URL = 'http://localhost:8000/trang-dat-lai-do-frontend-cung-cap'
php -d SMTP=127.0.0.1 -d smtp_port=1025 -S localhost:8000 -t public
```

URL là chỗ giữ chỗ, cần thay bằng trang nhận fragment do Frontend cung cấp. Trên Windows có thể dùng Mailpit lắng nghe SMTP ở 127.0.0.1:1025. Với email thật, dùng URL HTTPS cố định và relay nội bộ cho phép ứng dụng gửi; cấu hình xác thực SMTP và TLS tới nhà cung cấp ở relay bằng bí mật riêng của máy. Trên Unix cấu hình MTA/sendmail của PHP để chuyển tiếp qua relay. Email 200 là kết quả tiếp nhận yêu cầu, không phải xác nhận thư đã vào inbox. Tránh bật ghi nội dung thư, request body hoặc token vào log.


## Consumer và kiểm thử

FE nhận toàn bộ fragment #token=…, giữ trong bộ nhớ, dọn fragment khỏi URL rồi POST có cookie/CSRF. Không log token, đưa vào query/storage/analytics. UI nhận fragment chưa có; URL minh họa không phải route đã triển khai.

SMTP mock, token giả/hết hạn/replay, hai reset đồng thời và thu hồi phiên đã có báo cáo lịch sử Lương. Không chạy lại ở task Skill, không gửi thư hay đổi mật khẩu trên paw_nest đang dùng. Ca ghi cần DB thử/SMTP giả lập được giao rõ; mailbox thật, proxy IP và UI E2E còn NOT_TESTED/BLOCKED.
