# AJAX thực tế và quy tắc nối API

Nguồn: public/js/Chung.js P.api; public/js/XacThuc.js gọi api/auth.php. Không thấy XMLHttpRequest hoặc jQuery AJAX trong app/public. Không có Api.get/Api.post class. Tái sử dụng P.api, không tạo helper thứ hai.

```javascript
const result = await P.api('api/auth.php?action=login', {
    method: 'POST', body: {email, password}
});
```

Signature thực tế async P.api(path, {method='GET', body}={}): Promise<object>. Fetch same-origin/credentials same-origin; Accept JSON; header CSRF cho method khác GET/HEAD; JSON.stringify body và Content-Type JSON nếu có body. Kiểm tra response.ok và success===true. Lỗi HTTP/JSON có Error.status; network error hoặc JSON lỗi có thể không có status. Cập nhật token chỉ sau response thành công; token từ response 401/403 chưa được helper áp dụng.

| Khả năng | Hiện trạng | Việc đề xuất BE-API-AJAX |
| --- | --- | --- |
| GET/POST JSON | Có; auth FE sử dụng | Giữ API cũ |
| PUT/PATCH/DELETE | Có thể truyền method, chưa có endpoint/ca kiểm thử | Chốt server và test trước dùng |
| Query | Caller tự ghép path; P.url chỉ cho HTML | Thống nhất URLSearchParams, không nhầm P.url là API builder |
| FormData | Chưa hỗ trợ: hiện bị JSON.stringify | Chỉ owner sửa sau chốt; không đặt Content-Type multipart thủ công |
| CSRF | Token source.csrfToken từ layout; rotate sau login | Khi khách lấy token bằng me, caller độc lập giữ cookie+token kể cả 401; xử lý hết hiệu lực, không tự retry giao dịch ghi |
| Abort/debounce | P.api chưa nhận signal; module demo có xử lý khác | Thêm có duyệt, không giả helper hỗ trợ signal |

FE phải hiển thị loading, vô hiệu submit đang gửi và mở lại trong finally; không xóa form khi lỗi; chỉ thông báo thành công sau Backend. Debounce tìm kiếm và bỏ response cũ theo request ID hoặc AbortController sau khi helper hỗ trợ. Phân biệt 401 cần đăng nhập, 403 quyền/CSRF, 409 xung đột, 500/network/JSON lỗi. Không tự tải lại hay gửi lại thanh toán khi lỗi mạng; tra cứu request key trước.

Không hardcode host/cổng/root URL trong JS; giữ path tương đối document root/subdirectory thực tế. Không gửi password qua query/localStorage/log. Chống double click ở FE chỉ hỗ trợ UX; server vẫn cần idempotency và transaction.
