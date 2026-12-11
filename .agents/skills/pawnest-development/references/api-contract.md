# Hợp đồng HTTP Auth và Frontend

API Auth hiện cùng origin, một file định tuyến action. Bằng chứng tại `public/api/auth.php:13–59`, `app/Controllers/AuthController.php`, `public/js/Chung.js:67–89` và `public/js/XacThuc.js:5–55`. Hồ sơ riêng của Backend nằm trong [danh tính và guard](authentication.md).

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

Envelope hiện có `success:boolean`, `message:string`, `data: object|null`, `csrf_token:string|null`. Login/me trả Ma_TK, Email, Ho_Ten, Ma_VT, Ten_VT dạng string, SDT/Ma_KH/Ma_NV/Ma_CN có thể null. Mật khẩu, hash và stamp không có trong JSON. Đăng ký trim tên/email/phone. SĐT 10 chữ số bắt đầu 0. Mật khẩu confirm giữ nguyên khoảng trắng, tối thiểu 6 ký tự, tối đa 72 byte và cấm NUL. Backend kiểm UNIQUE bằng DB. Hợp đồng lỗi đang dùng message và HTTP status, không có field errors.

## Session, CSRF, AJAX

- `P.api(path, { method = 'GET', body } = {})` Fetch cùng origin. Khi có body, gửi JSON. POST dùng token layout cấp từ `pawnest-data`. Helper cập nhật CSRF trên response thành công; JSON lỗi ném Error có status. Network và JSON parse lỗi cần nhánh xử lý riêng. Helper hiện không serialize FormData trực tiếp. Form Auth chuyển FormData thành object rồi mới truyền.
- Client độc lập giữ cookie jar, lấy CSRF từ GET me cả khi 401. Helper hiện tại ném trước khi cập nhật token từ 401, vì vậy bootstrap khách độc lập cần flow được thống nhất. Sau login dùng token mới, sau logout cần phiên khách mới. FE không dùng localStorage để xác thực quyền.
- Với forgot/reset, trang nhập email hiển thị thông báo chung. Trang nhận link đọc **toàn bộ** fragment `#token=…` ở bộ nhớ, dọn fragment khỏi thanh địa chỉ rồi gửi POST với cookie và CSRF. Token reset dùng một lần theo hash mật khẩu, hết hạn 15 phút. Không đưa vào query string, analytics, log, storage hoặc widget bên thứ ba.
- FE giữ form khi lỗi, khóa submit lúc chờ, xử lý 401 bằng luồng login phù hợp, 403 kiểm quyền/CSRF, 409 báo trùng dữ liệu, 503 báo dịch vụ tạm chưa cấu hình. Kết quả forgot 200 xác nhận tiếp nhận yêu cầu, không xác nhận email đã tới hộp thư.

## API mới và phần chưa chốt

Tồn kho online tuân theo **BE-STOCK-BRANCH — CONFIRMED bởi Minh ngày 11/12/2026**, Lương chấp thuận trong bản nghiệm thu: không kho tổng/điều chuyển, mỗi chi nhánh một kho; tra tồn theo SKU và chi nhánh khách chọn, không cộng gộp. Backend cung cấp số lượng khả dụng cụ thể cho FE hiển thị và kiểm lại khi đặt hàng; kết quả cuối do Backend quyết định. Đây là yêu cầu nghiệp vụ, chưa phải endpoint/DTO tồn đã triển khai. Tên trường/kiểu/null/lỗi/guard cần chốt khi thiết kế API; không xuất giá vốn nội bộ. Giỏ nhiều chi nhánh và chính sách giữ/hủy vẫn [PENDING](pending-decisions.md). Biên FE–BE ở [Integration Skill](../../pawnest-integration/SKILL.md).

Chốt endpoint/method, path/query/body, nullable/DTO/ENUM, owner/consumer, role/scope, handler, lỗi và test trước nối màn hình. Không tạo Request/Response helper mới chỉ vì ví dụ. Auth giữ validation 400 và envelope hiện hành; errors/422/FormData/abort là PROPOSED (BE-API-AJAX). Tiền DECIMAL-string và datetime ISO 8601 có offset là đề xuất cho API mới; rounding/timezone chốt theo use case, không tự chuyển ENUM/kiểu payload đang chạy.

Đăng ký/login/logout có consumer XacThuc.js; me phục vụ client độc lập vì layout nhúng danh tính. Hai action reset thiếu UI/relay thật. FE editor và bootstrap CSRF từ response lỗi còn cần phân công: [quyết định](pending-decisions.md). Cấu hình reset ở [auth-operations](auth-operations.md), chữ ký PHP ở [integration-contract](integration-contract.md), kết quả thử ở [checklist](handover-checklist.md).
