# Vận hành đặt lại mật khẩu

Nguồn đang chạy gồm `app/Controllers/XacThucController.php`, `app/Models/TaiKhoan.php` và `app/Services/GuiMailDatLaiMatKhau.php`. Dùng POST `/api/xac-thuc.php?action=quen-mat-khau` để yêu cầu và POST `/api/xac-thuc.php?action=dat-lai-mat-khau` để đặt lại. [Hợp đồng Auth](api-contract.md)

## HMAC, quota và SMTP

- Token HMAC-SHA256 có hạn 900 giây. Chữ ký ràng buộc email và hash mật khẩu hiện tại, thêm credential stamp với tài khoản nội bộ. Dữ liệu phiên và token gắn hash cũ hết hiệu lực sau khi đổi mật khẩu. Schema hiện hành dùng các cột tài khoản sẵn có.
- `PAWNEST_RESET_SECRET` là 64 ký tự hex biểu diễn 32 byte. Các worker chia sẻ khóa và thư mục quota. `PAWNEST_RESET_RATE_DIR` có thể trỏ tới thư mục ghi được ngoài document root. `quota.json` dùng `flock()`, giới hạn 5 yêu cầu/IP và 1 lần gửi/tài khoản trong 15 phút. IP lấy từ `REMOTE_ADDR`.
- PHP nạp PHPMailer qua Composer và xác thực SMTP qua STARTTLS. Dùng `PAWNEST_SMTP_HOST`, `PAWNEST_SMTP_PORT`, `PAWNEST_SMTP_ENCRYPTION`, `PAWNEST_SMTP_USERNAME`, `PAWNEST_SMTP_PASSWORD`, `PAWNEST_MAIL_FROM` và `PAWNEST_RESET_URL`. Hướng dẫn cài Composer, biến Gmail SMTP, cổng 587 và chẩn đoán TLS có tại [hướng dẫn vận hành](../../../../docs/Auth_Operations.md#cấu-hình-gmail-smtp-và-chạy-php).
- Lỗi cấu hình, kết nối, TLS, xác thực hoặc lỗi gửi trả 503 chung. Khi SMTP sẵn sàng, email lạ, tài khoản khóa và yêu cầu vượt quota nhận thông báo tiếp nhận chung theo API. HTTP 200 xác nhận đã xử lý yêu cầu, không chứng nhận thư tới inbox.

## UI và kiểm thử

Trang nhận token từ fragment `#token=…`, dọn fragment rồi gửi token trong JSON body với cookie/CSRF. Giữ token/mật khẩu ngoài query string, Web Storage, analytics và log. Landing UI còn PENDING. Dùng URL HTTPS đã chốt cho triển khai thật. URL HTTP loopback dành cho fixture thử.

[Postman](../../../../docs/Auth_Operations.md#kiểm-thử-với-postman) mô tả thứ tự lấy cookie/CSRF, yêu cầu gửi, đặt lại và kiểm replay. Dùng DB thử và SMTP loopback có STARTTLS/xác thực cho hồi quy tự động. Các kết quả gửi thật ở tài liệu vận hành thuộc mốc lịch sử ghi trong đó.
