# Bàn giao API xác thực PawNest

Base URL khi phát triển là `http://localhost:8000`. Hiện tại có một endpoint PHP với sáu action. Trang HTML đi qua router riêng ở `public/index.php`.

| Method | Endpoint | Request | Quyền | Thành công |
|---|---|---|---|---|
| GET | /api/auth.php?action=me | Không có body | Mọi vai trò đã đăng nhập | 200, thông tin tài khoản hiện tại |
| POST | /api/auth.php?action=register | name, email, phone, password, password_confirmation | Cho phép phiên khách, cần CSRF | 201, Ma_TK, Ma_KH, Ma_VT |
| POST | /api/auth.php?action=login | identifier, password (vẫn nhận email thay identifier) | Cho phép phiên khách, cần CSRF | 200, cùng dạng data với me |
| POST | /api/auth.php?action=logout | Có thể bỏ body | Đã đăng nhập, cần CSRF | 200, data và csrf_token bằng null |
| POST | /api/auth.php?action=forgot-password | email | Cho phép phiên khách, cần CSRF | 200, thông báo chung, data null |
| POST | /api/auth.php?action=reset-password | token, password, password_confirmation | Cho phép phiên khách, cần CSRF | 200, yêu cầu đăng nhập lại, data null |

Body của login/register/forgot-password/reset-password là JSON object, tất cả trường yêu cầu có kiểu string. Khi đăng ký, họ tên sau khi trim dài 1–100 ký tự; email hợp lệ tối đa 254 byte; số điện thoại gồm 10 chữ số bắt đầu bằng 0; mật khẩu từ 6 ký tự, tối đa 72 byte và không chứa byte NUL. Email và SĐT phải duy nhất. Backend luôn cấp VT01 khi tự đăng ký. Sau khi đăng ký, client thực hiện login.

Ví dụ request đăng ký và response thành công, với token và giá trị mật khẩu được minh họa bằng chỗ giữ chỗ.

```http
POST /api/auth.php?action=register HTTP/1.1
Content-Type: application/json
X-CSRF-Token: <token của phiên>
Cookie: pawnest_session=<cookie của phiên>

{"name":"Nguyễn An","email":"an@example.test","phone":"0901234567","password":"<mật khẩu thử>","password_confirmation":"<mật khẩu thử>"}
```

```json
{"success":true,"message":"Đăng ký thành công. Vui lòng đăng nhập.","data":{"Ma_TK":"TK01","Ma_KH":"KH01","Ma_VT":"VT01"},"csrf_token":"<token>"}
```

Ví dụ data của login và me. Các mã hồ sơ hoặc chi nhánh không áp dụng có giá trị null.

```json
{"Ma_TK":"TK01","Email":"an@example.test","Ho_Ten":"Nguyễn An","SDT":"0901234567","Ma_VT":"VT01","Ten_VT":"Khách hàng","Ma_KH":"KH01","Ma_NV":null,"Ma_CN":null}
```

### Session, CSRF và lỗi

PHP quản lý phiên bằng cookie HttpOnly `pawnest_session`. Trang PHP cấp token cho JavaScript qua `pawnest-data`. Client API độc lập bắt đầu bằng GET me, giữ cookie cùng `csrf_token` kể cả khi nhận 401. Mọi POST dùng header `X-CSRF-Token`. Login thành công đổi mã phiên và token. Logout hủy phiên. Để bắt đầu lại, tải lại trang hoặc dùng GET me lấy cookie và token mới.

```json
{"success":false,"message":"Vui lòng đăng nhập.","data":null,"csrf_token":"<token phiên khách>"}
```

| Status | Ý nghĩa |
|---|---|
| 200 / 201 | Đọc dữ liệu hoặc thao tác thành công / tạo tài khoản thành công |
| 400 | Body hoặc trường không hợp lệ |
| 401 | Thiếu đăng nhập hoặc sai thông tin đăng nhập |
| 403 | CSRF sai, tài khoản khóa khi login hoặc quyền bị từ chối |
| 404 / 405 | Action không tồn tại / method sai (xem header Allow) |
| 409 | Email hoặc số điện thoại đã dùng |
| 500 | Lỗi nội bộ, ví dụ lỗi DB hoặc nơi lưu bộ đếm |
| 503 | Thiếu khóa ký reset hoặc cấu hình gửi email |

## Chạy và tự kiểm thử

1. Bật PHP với `pdo_mysql`, `session`, `mbstring`. Dùng MySQL tại `127.0.0.1:3306`, schema `paw_nest` đã import. Nếu máy chưa có `Config/database.local.php`, sao chép `database.example.php` trong cùng thư mục thành tên này rồi điền tài khoản MySQL riêng. Kiểm tra bằng `git check-ignore Config/database.local.php`.
2. Từ thư mục gốc chạy `php -S localhost:8000 -t public`, mở `http://localhost:8000/index.php?trang=dang-ky`. Form hiện tại chưa gửi password_confirmation; dùng Postman để thử hợp đồng đăng ký mới. Login từ form hiện tại vẫn dùng email.
3. Để thử API độc lập bằng Postman, bật cookie jar, giữ cùng hostname, gọi GET me trước. Lấy csrf_token từ response 401, đặt vào header X-CSRF-Token cho POST. Đặt Body ở chế độ raw JSON khi có dữ liệu. Thử tuần tự các yêu cầu dưới đây. Sau login dùng token mới.

| Lượt gọi | Request | Response mong đợi |
|---|---|---|
| POST register | JSON đăng ký ở trên | 201 và hai mã Ma_TK, Ma_KH |
| POST register lại | Giữ email, đổi phone; sau đó đổi email, giữ phone | 409 cho từng trường hợp |
| POST login | `{"email":"an@example.test","password":"<mật khẩu vừa đăng ký>"}` | 200 và thông tin tài khoản |
| GET me | Cookie sau login | 200, cùng data với login |
| POST logout | Cookie và token sau login, body có thể bỏ trống | `{"success":true,"message":"Đã đăng xuất.","data":null,"csrf_token":null}` |
| GET me | Sau logout | 401, data null, có token cho phiên khách |

4. Trong Workbench, thay email ở truy vấn sau bằng email vừa thử. Một lần đăng ký thành công trả đúng một hàng có Ma_KH, Ma_TK và VT01.

```sql
SELECT t.Ma_TK, t.Email, v.Ma_VT, v.Ten_VT, t.Trang_Thai, k.Ma_KH
FROM paw_nest.Tai_Khoan t
JOIN paw_nest.Vai_Tro v ON v.Ma_VT = t.Ma_VT
JOIN paw_nest.Khach_Hang k ON k.Ma_TK = t.Ma_TK
WHERE t.Email = 'an@example.test';
```

## Luồng xử lý

Biểu mẫu và menu trong `public/js/XacThuc.js` gọi `P.api()` của `public/js/Chung.js`. Điểm vào HTTP là `public/api/auth.php`, có trách nhiệm chọn action, kiểm tra method, CSRF và trả JSON.

| Action | Xử lý ở server |
|---|---|
| register | AuthController.php gọi registerAccount, kiểm tra dữ liệu, dùng password_hash rồi gọi createCustomerAccount trong Models/TaiKhoan.php. Hai INSERT vào Tai_Khoan (VT01) và Khach_Hang dùng cùng transaction. Hai khóa UNIQUE trên Email và SDT chặn trùng khi ghi. |
| login | loginAccount gọi credentialsByIdentifier và password_verify. accountById ghép Vai_Tro, Khach_Hang, Nhan_Vien và Chi_Nhanh, kiểm tra trạng thái. Khi thành công, PHP đổi ID phiên, lưu Ma_TK cùng dấu kiểm tra mật khẩu (credential_stamp) và cấp token mới. |
| me và kiểm tra quyền | requireLogin → currentUser → accountById đọc lại bản ghi theo Ma_TK của phiên. Trang tài khoản trong public/index.php gọi requireRole với VT01. Tài khoản bị khóa sẽ mất trạng thái đăng nhập khi kiểm tra lại. |
| logout | Sau checkCsrf và requireLogin, endAuthSession xóa dữ liệu phiên, làm cookie hết hạn và hủy session server. |

## Hàm bàn giao

| Hàm và file | Đầu vào → trả về | Cách dùng |
|---|---|---|
| database · Config/database.php | () → PDO | Kết nối chung cho prepared statements và transaction |
| registerAccount / loginAccount · app/Controllers/AuthController.php | array body → array | Gọi sau khi kiểm tra CSRF; kết quả là mã mới hoặc hồ sơ đăng nhập |
| credentialsByIdentifier / accountById · app/Models/TaiKhoan.php | (string identifier, bool isEmail) / (string Ma_TK, string credentialStamp) → array hoặc null | Hàm đầu dùng nội bộ để xác minh mật khẩu; hàm sau trả các trường công khai |
| createCustomerAccount · app/Models/TaiKhoan.php | string name, email, phone, hash → array mã | Tạo tài khoản và hồ sơ cùng lúc, rollback nếu lỗi |
| currentUser / requireLogin · app/Core/Auth.php | () → array hoặc null / array | Đọc người dùng, hoặc bắt buộc có phiên (401) |
| requireRole · app/Core/Auth.php | array roles → array người dùng | Từ chối vai trò ngoài danh sách (403) |
| requireDataScope · app/Core/Auth.php | ?string customerId, ?string branchId → void | Kiểm tra chủ sở hữu/chi nhánh từ bản ghi DB, sai phạm vi trả lỗi 403 |
| csrfToken / checkCsrf · app/Core/Auth.php | () → string / void | Lấy token hoặc đối chiếu header của thao tác ghi |
| endAuthSession · app/Core/Auth.php | () → void | Hủy phiên khi đăng xuất |

Ví dụ cho một handler đọc hồ sơ khách. Khi triển khai tác vụ ghi, gọi checkCsrf trước thay đổi và ràng buộc phạm vi ngay trong WHERE của câu lệnh ghi. Với danh sách theo chi nhánh, lấy Ma_CN từ tài khoản đã xác thực. Với chi tiết, truyền mã của bản ghi đọc từ DB vào requireDataScope. Handler bắt AuthError và trả HTTP theo getCode(), cùng cấu trúc JSON như auth.php.

```php
require_once __DIR__ . '/../../app/Core/Auth.php';
$user = requireRole(['VT01']);
$stmt = database()->prepare('SELECT Ma_KH, Ho_Ten FROM Khach_Hang WHERE Ma_TK = ? AND Ma_KH = ?');
$stmt->execute([$user['Ma_TK'], $user['Ma_KH']]);
```

Frontend dùng hợp đồng ở trên và [hàm gọi API dùng chung](API.md). Backend dùng các hàm trong bảng, DDL tại `database/01_Tables.sql` và [quyền hiện hành](PhanQuyen.md). Dữ liệu mẫu có trong `database/08_Sample_Data_v3.sql`. Từng máy tự giữ cấu hình local. Nhóm cần chốt quyền từng thao tác khi xây dựng API nghiệp vụ.

## Kết quả trước lần bổ sung xác nhận mật khẩu và khôi phục qua email (11/12/2026)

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


## Hợp đồng đăng ký, đăng nhập và khôi phục mật khẩu

Tất cả trường bên dưới là chuỗi JSON. `password_confirmation` bắt buộc ở register và reset-password; backend so sánh chính xác với `password`, giữ nguyên khoảng trắng và chỉ băm mật khẩu khi hợp lệ. Thiếu, sai kiểu hoặc không khớp trả 400. Confirm chỉ dùng trong request. Login nhận `identifier` là email hoặc số điện thoại (10 chữ số bắt đầu bằng 0), trim hai đầu như register. Khi thiếu identifier, trường `email` cũ vẫn hoạt động. Nếu gửi cả hai, identifier được dùng. Tài khoản không tồn tại và mật khẩu sai nhận cùng thông báo 401.

| Action | Ví dụ body JSON |
|---|---|
| login bằng số điện thoại | `{"identifier":"0901234567","password":"<mật khẩu>"}` |
| forgot-password | `{"email":"an@example.test"}` |
| reset-password | `{"token":"<toàn bộ token lấy từ thư>","password":"<mật khẩu mới>","password_confirmation":"<mật khẩu mới>"}` |

- **Yêu cầu thư.** `requestPasswordReset()` kiểm tra email, lấy tài khoản hoạt động qua `activeResetAccount()` và dùng `takePasswordResetQuota()` để giới hạn 5 yêu cầu hợp lệ về định dạng trên mỗi IP và 1 lần gửi trên mỗi mã tài khoản trong 15 phút. Yêu cầu bị giới hạn, email vắng mặt, tài khoản khóa và yêu cầu đủ điều kiện đều trả cùng message, HTTP 200 và data null. Khi relay từ chối thư, log chỉ có thông báo kỹ thuật chung và bộ đếm vẫn tính lần gửi đó.
- **Ký token.** Payload base64url chứa mã tài khoản, mục đích `password-reset`, thời điểm phát hành/hết hạn Unix và nonce ngẫu nhiên. `passwordResetSignature()` ký HMAC-SHA256 trên payload cùng email và hash mật khẩu hiện hành. Email và hash chỉ tham gia phép ký ở server. Chuỗi token có dạng `payload.signature`, với chữ ký hex. Backend gửi token qua thư, không lưu token vào database hoặc bộ đếm.
- **Mở liên kết.** URL lấy từ cấu hình máy chủ. Token nằm sau `#token=` để trình duyệt không gửi vào URL của web server. Trang đích do Frontend tích hợp cần đọc fragment trong bộ nhớ, bỏ fragment khỏi thanh địa chỉ và gửi token trong JSON qua HTTPS. Trên trình duyệt mới, lấy cookie và CSRF qua GET me. `csrf_token` là token chống CSRF của phiên, độc lập với token đặt lại mật khẩu.
- **Đổi mật khẩu.** `confirmedPassword()` kiểm tra mật khẩu và xác nhận. `passwordResetClaims()` kiểm tra cấu trúc, mục đích và hạn 15 phút. `resetPassword()` đọc lại tài khoản và so sánh chữ ký qua `hash_equals()`. `updateResetPassword()` chỉ ghi hash mới nếu mã, trạng thái hoạt động, email, hash cũ và thời hạn vẫn khớp. Trong hai yêu cầu đồng thời, lần cập nhật đầu tiên đổi hash nên lần còn lại thất bại. Token sai, hết hạn hoặc đã mất hiệu lực trả cùng lỗi 400.
- **Phiên cũ.** Session mới lưu dấu SHA-256 của hash mật khẩu đã xác minh. Mỗi lần đọc người dùng từ DB, accountById đối chiếu dấu này. Sau reset, các phiên cũ mất quyền ngay ở yêu cầu bảo vệ tiếp theo, kể cả khi chọn lại cùng chuỗi mật khẩu. Phiên có trước lần nâng cấp thiếu dấu kiểm tra cũng cần đăng nhập lại một lần. Reset không tự đăng nhập.

### Cấu hình khóa, bộ đếm và gửi email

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

### Kết quả kiểm thử bổ sung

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
