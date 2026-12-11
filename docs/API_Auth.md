# Hợp đồng HTTP Auth và Frontend

API Auth hiện cùng origin, một file định tuyến action. Bằng chứng tại `public/api/auth.php:13–59`, `app/Controllers/AuthController.php`, `public/js/Chung.js:67–89` và `public/js/XacThuc.js:5–55`. Hồ sơ riêng của Backend nằm trong [danh tính và guard](../.agents/skills/pawnest-development/references/authentication.md).

## API hiện có

Base path `/api/auth.php?action=...`. Request dùng JSON object. Mọi trường body dưới đây là string, trừ trường không gửi. Cookie phiên tự gửi cùng origin.

| Action và method | Request bắt buộc | Kết quả thành công | Lỗi đặc thù và liên kết UI |
|---|---|---|---|
| POST register | name, email, phone, password, password_confirmation | 201. data là Ma_TK, Ma_KH, Ma_VT (VT01). | 400 sai kiểu/format/confirm, 409 trùng email hoặc SĐT. Form JS hiện thiếu password_confirmation. |
| POST login | identifier + password, hoặc email + password để tương thích. identifier ưu tiên nếu có cả hai. | 200. data là hồ sơ. Cookie và CSRF đổi khi login. | 400 dữ liệu không hợp lệ, 401 sai thông tin, 403 tài khoản không đủ trạng thái. UI hiện có input type=email, muốn dùng SĐT cần FE nối identifier. |
| POST logout | Có thể bỏ body. Cần đã đăng nhập. | 200. data null và csrf_token null. | 401 nếu session không hợp lệ sau kiểm CSRF. UI gọi từ menu tài khoản. |
| GET me | Cookie phiên nếu có. | 200. Hồ sơ hiện tại. | 401 cho khách, envelope vẫn có csrf_token dùng bootstrap. Layout hiện nhúng trạng thái, chưa cần API mỗi lần mở trang. |
| POST forgot-password | email | 200. data null, thông báo tiếp nhận chung. | 400 email lỗi, 503 khi thiếu khóa/thiết lập mail. Email lạ, khóa, bị quota đều nhận cùng 200. UI hiện chưa có form gửi thật. |
| POST reset-password | token, password, password_confirmation | 200. data null. Yêu cầu đăng nhập bằng mật khẩu mới. | 400 confirm sai hoặc token hỏng/hết hạn/đã mất hiệu lực, 503 thiếu khóa với token đúng cấu trúc. UI nhận fragment còn thiếu. |

Mọi POST kiểm tra X-CSRF-Token, sai/thiếu trả 403. 404 action lạ. 405 sai HTTP method và có Allow. 500 cho lỗi ngoài dự kiến. Không thấy endpoint đổi mật khẩu từ phiên đang đăng nhập hoặc endpoint refresh token riêng. `reset-password` xác thực bằng token email và CSRF của session khách hoặc người dùng.

## JSON thực tế và ví dụ đã ẩn giá trị riêng

Request hợp lệ gửi tới POST register. Hai giá trị mật khẩu dưới đây là giá trị minh họa đã che, lúc chạy phải thay cùng mật khẩu thử.

```json
{
  "name": "Khách thử nghiệm",
  "email": "user@example.test",
  "phone": "0900000000",
  "password": "<mật khẩu thử>",
  "password_confirmation": "<mật khẩu thử>"
}
```

Response HTTP 201 đúng schema và message từ endpoint. Mã và CSRF trong ví dụ được thay bằng ký hiệu giữ chỗ.

```json
{
  "success": true,
  "message": "Đăng ký thành công. Vui lòng đăng nhập.",
  "data": { "Ma_TK": "<mã tài khoản>", "Ma_KH": "<mã khách>", "Ma_VT": "VT01" },
  "csrf_token": "<CSRF của phiên>"
}
```

Response HTTP 400 khi form hiện gửi thiếu confirm.

```json
{
  "success": false,
  "message": "Thiếu hoặc sai kiểu trường password_confirmation.",
  "data": null,
  "csrf_token": "<CSRF của phiên>"
}
```

Envelope hiện có `success:boolean`, `message:string`, `data: object|null`, `csrf_token:string|null`. Login/me trả Ma_TK, Email, Ho_Ten, Ma_VT, Ten_VT dạng string, SDT/Ma_KH/Ma_NV/Ma_CN có thể null. Mật khẩu, hash và stamp không có trong JSON. Đăng ký trim tên/email/phone. Tên có 1–100 ký tự, email tối đa 254 byte. SĐT 10 chữ số bắt đầu 0. Mật khẩu confirm giữ nguyên khoảng trắng, tối thiểu 6 ký tự, tối đa 72 byte và cấm NUL. Backend kiểm UNIQUE bằng DB. Hợp đồng lỗi đang dùng message và HTTP status, không có field errors.


### Ví dụ login HTTP 200

```json
{"success":true,"message":"Đăng nhập thành công.","data":{"Ma_TK":"TK01","Email":"an@example.test","Ho_Ten":"Nguyễn An","SDT":"0901234567","Ma_VT":"VT01","Ten_VT":"Khách hàng","Ma_KH":"KH01","Ma_NV":null,"Ma_CN":null},"csrf_token":"<token>"}
```

## Tích hợp và vận hành Auth

Layout nhúng danh tính; khi client cần GET me độc lập, xem [bootstrap khi 401 và xử lý lỗi](../.agents/skills/pawnest-integration/references/transport-auth.md#papi-session-và-csrf). Register hiện thiếu trường xác nhận phía UI, input đăng nhập vẫn là email; FE cần thống nhất thay input/payload trước khi bật SĐT. UI reset và relay thật còn chờ. Forgot HTTP 200 xác nhận đã tiếp nhận yêu cầu, việc giao thư cần kiểm riêng.

Xem [cấu hình HMAC, hạn token, quota và mail](../.agents/skills/pawnest-development/references/auth-operations.md), [chữ ký PHP](../.agents/skills/pawnest-development/references/integration-contract.md) và [quyết định BE-REGISTER/BE-RESET](integration/pending-decisions.md).

## Chạy thử trên môi trường riêng

Dùng [môi trường PHP/PDO](../.agents/skills/pawnest-development/references/environment.md) với MySQL thử đã được chuẩn bị. Chạy `php -S localhost:8000 -t public` từ gốc repo. Giữ cookie jar và cùng hostname khi gọi API độc lập, lấy CSRF theo [quy tắc bootstrap](../.agents/skills/pawnest-integration/references/transport-auth.md#papi-session-và-csrf) và gửi body JSON khi cần. Với reset, dùng [ca test và mail giả lập](../.agents/skills/pawnest-development/references/testing.md).

| Lượt gọi | Request | Response mong đợi |
|---|---|---|
| POST register | JSON đăng ký ở trên | 201 và hai mã Ma_TK, Ma_KH |
| POST register lại | Giữ email, đổi phone; sau đó đổi email, giữ phone | 409 cho từng trường hợp |
| POST login | `{"email":"user@example.test","password":"<mật khẩu vừa đăng ký>"}` | 200 và thông tin tài khoản |
| GET me | Cookie sau login | 200, cùng data với login |
| POST logout | Cookie và token sau login, body có thể bỏ trống | `{"success":true,"message":"Đã đăng xuất.","data":null,"csrf_token":null}` |
| GET me | Sau logout | 401, data null, có token cho phiên khách |

Trong Workbench của DB thử, thay địa chỉ minh họa bằng email vừa dùng. Một lần đăng ký thành công trả đúng một hàng có Ma_KH, Ma_TK và VT01.

```sql
SELECT t.Ma_TK, t.Email, v.Ma_VT, v.Ten_VT, t.Trang_Thai, k.Ma_KH
FROM paw_nest.Tai_Khoan t
JOIN paw_nest.Vai_Tro v ON v.Ma_VT = t.Ma_VT
JOIN paw_nest.Khach_Hang k ON k.Ma_TK = t.Ma_TK
WHERE t.Email = 'user@example.test';
```

## Lịch sử kiểm thử Auth phía Lương

Trích từ docs/API_Auth.md tại nền main@839d2ca, ngày tài liệu 11/12/2026. Chỉ là bằng chứng tác giả báo cáo ở môi trường cũ, **không chạy lại trong task Skill**. Không dùng PASS bên dưới để kết luận máy Minh hoặc toàn nghiệp vụ đã nghiệm thu. Các ca bên dưới thuộc môi trường đã ghi; hợp đồng hiện hành ở đầu trang.

### Trước bổ sung confirm/reset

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

### Bổ sung reset HMAC trên DB tạm/SMTP mock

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
