# Lịch sử kiểm thử Auth phía Lương

Trích từ docs/API_Auth.md tại nền main@839d2ca, ngày tài liệu 11/12/2026. Chỉ là bằng chứng tác giả báo cáo ở môi trường cũ, **không chạy lại trong task Skill**. Không dùng PASS bên dưới để kết luận máy Minh hoặc toàn nghiệp vụ đã nghiệm thu. Contract hiện hành chỉ ở api-contract.md/integration-contract.md; cấu hình ở auth-operations.md.

## Trước bổ sung confirm/reset


PHP 8.2.12, MySQL 8.4.11, schema paw_nest ở cổng 3306. Đã đọc SHOW CREATE TABLE của cả năm bảng. Các ca HTTP dùng cookie jar, tài khoản thử riêng và hai chi nhánh có sẵn. Kiểm tra phạm vi chạy qua một handler HTTP tạm dùng trực tiếp các hàm của ứng dụng.

| Trường hợp | Mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|
| Khách gọi me hoặc helper yêu cầu vai trò | 401 | Cả hai trả 401, me có CSRF | Pass |
| Đăng ký kèm Ma_VT=VT06 | 201, VT01 và một hồ sơ | Kiểm tra bản ghi liên kết và định dạng bcrypt | Pass |
| Trùng email / trùng SĐT riêng lẻ | 409 | Cả hai trả 409 | Pass |
| Hai đăng ký đồng thời cùng thông tin | Một tài khoản và hồ sơ | Hai tiến trình PHP trả 201 và 409, đúng một cặp bản ghi | Pass |
| Họ tên trống, email/SĐT sai, mật khẩu ngắn | 400 | Cả bốn trả 400 | Pass |
| Login đúng / sai mật khẩu | 200 / 401 | Đúng status; data chứa Ma_KH, không chứa mật khẩu hoặc hash | Pass |
| Mật khẩu bcrypt đăng ký đúng 72 byte | Đúng mật khẩu được chấp nhận; thêm hậu tố bị từ chối | 200 / 401 | Pass |
| Đổi phiên và tải lại trang | ID và token mới; giữ đúng người dùng | Cookie trước login trả 401; me và hai lượt tải trang cho đúng người | Pass |
| Logout | 200, token null; phiên cũ hết hiệu lực | Cookie trước logout gọi me nhận 401 | Pass |
| Tài khoản bị khóa | Login 403; khóa sau login thu hồi quyền | 403 và 401 tương ứng | Pass |
| Vai trò không được phép | 403 | Handler thử trả 403; trang TaiKhoan cũng trả 403 cho nhân viên | Pass |
| Khách truy cập dữ liệu cá nhân | Qua với Ma_KH của mình, chặn mã khác | 200 / 403 | Pass |
| Phạm vi nhân viên và quản lý | VT02–VT05 cùng CN qua, khác CN bị chặn; VT06 qua cả hai | Đúng cho cả năm vai trò; login nhân viên trả đúng Ma_NV, Ma_CN | Pass |
| CSRF thiếu / sai | 403 | Đăng ký thiếu/sai token và logout sai token trả 403 | Pass |
| Action lạ / sai method | 404 / 405 | Đúng hai status | Pass |
| Bấm lại toàn bộ form bằng trình duyệt trong lượt này | Đi hết chu trình giao diện | Đợt trước đã chạy Edge; lượt này kiểm thử HTTP và tải trang | Not Tested |

Các bản ghi của lần thử đã được dọn. Bộ API xác thực chưa có endpoint nghiệp vụ theo chi nhánh; khi nhóm bổ sung endpoint, cần kiểm thử quyền trên truy vấn và dữ liệu của chính phân hệ đó. Các kết quả bổ sung cho luồng khôi phục qua email nằm ở mục dưới.



## Bổ sung reset HMAC trên DB tạm/SMTP mock


Chạy qua HTTP với các PHP worker và cookie jar độc lập, MySQL 8.4.11 tạm dùng năm bảng xác thực từ DDL V3 và SMTP giả lập trên loopback. Schema thử dùng đúng năm bảng gốc. MySQL local cổng 3306 được kiểm tra metadata, có 0 cột reset cũ.

| Tình huống | Kết quả thực tế | Trạng thái |
|---|---|---|
| Register đúng hoặc thiếu xác nhận | 201 và VT01 khi hợp lệ; thiếu xác nhận trả 400 | Pass |
| Login bằng trường email legacy và bằng SĐT | Cả hai trả 200; tài khoản khóa trả 403 | Pass |
| Forgot cho email tồn tại, không tồn tại, bị khóa | Cùng thông báo 200; SMTP giả lập nhận đúng thư đủ điều kiện | Pass |
| Gửi lặp theo tài khoản và IP | Bị giới hạn qua cookie và worker khác. Thay header X-Forwarded-For vẫn không cấp thêm lượt | Pass |
| Claims và cấu hình | Token đúng 5 trường và hạn 900 giây; thiếu khóa hợp lệ trả 503; token không xuất hiện trong JSON, log PHP thử hoặc bộ đếm | Pass |
| Token sai cấu trúc, sửa payload/chữ ký, hết hạn đã ký, sai mục đích đã ký, email thay đổi | Mỗi ca trả 400 | Pass |
| Thiếu/sai CSRF hoặc mật khẩu xác nhận không khớp | HTTP 403 cho CSRF ở cả hai action; xác nhận mật khẩu sai trả 400 | Pass |
| Tài khoản bị khóa sau khi cấp token | Reset trả 400, trạng thái DB vẫn là Khóa | Pass |
| Hai reset cùng token, dùng lại hoặc dùng token cũ khác | Hai PHP server trả 200 và 400; token đã dùng và token khác ký với hash cũ đều trả 400 | Pass |
| Sau reset | Hai phiên cũ gọi me trả 401; mật khẩu cũ trả 401; mật khẩu mới trả 200 | Pass |
| Hồi quy phân quyền và logout | VT01 mở trang tài khoản được 200, đổi sang VT02 nhận 403; logout trả 200 rồi me trả 401 | Pass |
| Gửi tới hộp thư thật và hoàn tất qua UI | Chờ cấu hình relay thật, trang nhận liên kết và trường confirm của Frontend | Not Tested |
