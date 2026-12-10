# API PawNest

Base URL khi phát triển là `http://localhost:8000`. Hiện tại có một endpoint PHP với bốn action. Trang HTML đi qua router riêng ở `public/index.php`.

| Method | Endpoint | Request | Quyền | Thành công |
|---|---|---|---|---|
| GET | /api/auth.php?action=me | Không có body | Mọi vai trò đã đăng nhập | 200, thông tin tài khoản hiện tại |
| POST | /api/auth.php?action=register | name, email, phone, password | Cho phép phiên khách, cần CSRF | 201, Ma_TK, Ma_KH, Ma_VT |
| POST | /api/auth.php?action=login | email, password | Cho phép phiên khách, cần CSRF | 200, cùng dạng data với me |
| POST | /api/auth.php?action=logout | Có thể bỏ body | Đã đăng nhập, cần CSRF | 200, data và csrf_token bằng null |

Body của login/register là JSON object, tất cả trường yêu cầu có kiểu string. Khi đăng ký, họ tên sau khi trim dài 1–100 ký tự; email hợp lệ tối đa 254 byte; số điện thoại gồm 10 chữ số bắt đầu bằng 0; mật khẩu từ 6 ký tự, tối đa 72 byte và không chứa byte NUL. Email và SĐT phải duy nhất. Backend luôn cấp VT01 khi tự đăng ký. Sau khi đăng ký, client thực hiện login.

Ví dụ request đăng ký và response thành công, với token và giá trị mật khẩu được minh họa bằng chỗ giữ chỗ.

```http
POST /api/auth.php?action=register HTTP/1.1
Content-Type: application/json
X-CSRF-Token: <token của phiên>
Cookie: pawnest_session=<cookie của phiên>

{"name":"Nguyễn An","email":"an@example.test","phone":"0901234567","password":"<mật khẩu thử>"}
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
| 500 | Lỗi nội bộ; client nhận thông báo chung |

### Gọi từ module JavaScript

```js
// Chung.js được layout nạp trước module của từng màn hình.
try {
    const result = await P.api('api/auth.php?action=login', {
        method: 'POST',
        body: { email, password }
    });
    console.log(result.data.Ma_VT);
} catch (error) {
    notify(error.message);
}
```

`P.api(path, options)` mặc định GET, nhận JSON và trả toàn bộ response thành công. Helper gửi cookie cùng origin, thêm CSRF cho yêu cầu ghi, cập nhật token sau thành công và ném Error khi lỗi. Với phản hồi lỗi HTTP có JSON, đọc `error.status` và `error.message`. Nếu server báo CSRF hết hiệu lực, tải lại trang trước thao tác tiếp theo.

### Bổ sung API

1. Chốt method, endpoint, trường bắt buộc, mã lỗi và vai trò được phép cùng Frontend trước khi nối màn hình.
2. Dùng endpoint trong public/api để điều phối HTTP, Controller để kiểm tra đầu vào và xử lý nghiệp vụ, Model để thao tác PDO. Tham chiếu public/api/auth.php cho JSON object, kiểm tra method và cách xử lý ngoại lệ.
3. Kiểm tra quyền trên server và lọc theo phạm vi trong truy vấn. Áp dụng checkCsrf cho thao tác ghi sử dụng session. Xem [quy ước phân quyền](PhanQuyen.md).
4. Giữ bốn trường success (boolean), message (string), data và csrf_token (string hoặc null); dùng Content-Type application/json và Cache-Control no-store cho dữ liệu phiên. Chỉ trả các trường cần thiết. Log lỗi kỹ thuật ở server, loại mật khẩu, token và cookie khỏi nội dung log.
5. Khi endpoint chạy được, thêm vào bảng trên, ghi ví dụ và kiểm thử cả đường thành công, lỗi dữ liệu và từ chối quyền.
