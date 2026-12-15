# Vận hành đặt lại mật khẩu

Nguồn đang chạy gồm `app/Controllers/XacThucController.php`, `app/Models/TaiKhoan.php` và `app/Services/GuiMailDatLaiMatKhau.php`. Dùng POST `/api/xac-thuc.php?action=quen-mat-khau` để yêu cầu và POST `/api/xac-thuc.php?action=dat-lai-mat-khau` để đặt lại. [Hợp đồng Auth](api-contract.md)

## HMAC, quota và SMTP

- Token HMAC-SHA256 có hạn 900 giây. Chữ ký ràng buộc email và hash mật khẩu hiện tại, thêm credential stamp với mọi tài khoản. Dữ liệu phiên và token gắn hash cũ hết hiệu lực sau khi đổi mật khẩu. Schema hiện hành dùng các cột tài khoản sẵn có.
- `PAWNEST_RESET_SECRET` là 64 ký tự hex biểu diễn 32 byte. Các worker chia sẻ khóa và thư mục quota. `PAWNEST_RESET_RATE_DIR` có thể trỏ tới thư mục ghi được ngoài document root. `quota.json` dùng `flock()`, giới hạn 5 yêu cầu/IP và 1 lần gửi/tài khoản trong 15 phút. IP lấy từ `REMOTE_ADDR`.
- PHP nạp PHPMailer qua Composer và xác thực SMTP qua STARTTLS. `Config/mail.php` đọc biến môi trường trước theo từng khóa rồi lấy phần thiếu từ `Config/mail.local.php`. Tạo file local từ `Config/mail.example.php`. Giữ App Password và khóa HMAC trong file local đã được Git bỏ qua hoặc cấu hình bí mật của môi trường triển khai. [Cấu hình và kiểm thử Gmail SMTP](../../../../docs/Auth_Operations.md#cấu-hình-gmail-smtp-và-chạy-php).
- Lỗi cấu hình, kết nối, TLS, xác thực hoặc lỗi gửi trả 503 chung. Khi SMTP sẵn sàng, email lạ, tài khoản khóa và yêu cầu vượt quota nhận thông báo tiếp nhận chung theo API. HTTP 200 xác nhận đã xử lý yêu cầu, không chứng nhận thư tới inbox.

## UI và kiểm thử

Trang nhận token từ fragment `#token=…`, dọn fragment rồi gửi token trong JSON body với cookie/CSRF. Giữ token/mật khẩu ngoài query string, Web Storage, analytics và log. Landing UI dùng route `index.php?trang=dat-lai-mat-khau`. Dùng URL HTTPS có đường dẫn ứng dụng ở môi trường triển khai. Cấu hình mẫu dùng HTTP loopback.

[Postman](../../../../docs/Auth_Operations.md#kiểm-thử-với-postman) mô tả thứ tự lấy cookie/CSRF, yêu cầu gửi, đặt lại và kiểm replay. Dùng DB thử và SMTP loopback có STARTTLS/xác thực cho hồi quy tự động. Các kết quả gửi thật ở tài liệu vận hành thuộc mốc lịch sử ghi trong đó.
