# AJAX

`public/js/Chung.js` có `P.api(path, { method = 'GET', body } = {})`. Fetch same-origin, nhận JSON và cookie phiên, thêm X-CSRF-Token cho method ghi, JSON.stringify body khi có, cập nhật token khi thành công. Lỗi HTTP JSON có `error.status` và message. Lỗi mạng hoặc phản hồi sai JSON đi qua catch. `public/js/XacThuc.js` là consumer trực tiếp. Chưa thấy XHR, jQuery AJAX hoặc class Api trong source chạy dưới public.

```js
const result = await P.api('api/auth.php?action=me');
```

Dùng URL tương đối từ document root, `URLSearchParams` cho query. GET/POST đã có consumer. PUT/PATCH/DELETE phụ thuộc route cho phép. Helper hiện chỉ serialize JSON. Nếu cần FormData, thống nhất thay đổi helper/consumer trước, để Fetch tự tạo Content-Type và boundary. Không đặt mật khẩu/token nhạy cảm trong query. Phân biệt lỗi mạng, 401, 403 và lỗi validation.

Hiển thị loading theo thao tác, khóa nút đang gửi, giữ dữ liệu nhập khi lỗi, debounce khi tìm kiếm và bỏ response cũ khi người dùng đổi bộ lọc. Chỉ báo thành công sau phản hồi server. Tránh tải lại toàn trang nếu không cần. Backend vẫn quyết định idempotency của giao dịch.
