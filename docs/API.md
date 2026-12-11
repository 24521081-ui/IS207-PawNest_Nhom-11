# API PawNest

| Phân hệ | API đã triển khai | Hợp đồng và kiểm thử |
|---|---|---|
| Xác thực | POST register, login, logout, forgot-password, reset-password và GET me tại `/api/auth.php?action=…` | [API xác thực](API_Auth.md) |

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
