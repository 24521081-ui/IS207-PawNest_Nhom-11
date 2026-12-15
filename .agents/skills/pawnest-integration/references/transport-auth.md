# Quy tắc giao tiếp FE–BE

Dùng file endpoint và action tiếng Việt trong [danh mục API](../../../../docs/API.md), với bảng trường/HTTP status riêng tại [hợp đồng Auth](../../../../docs/API_Auth.md). Dùng [mẫu hợp đồng](contract-template.md) cho từng API mới. Đối chiếu source và phiên bản trước khi ghép; chốt method/URL, trường/nullable, scope, lỗi và UI states với owner/consumer. Dùng path theo document root, không hardcode host/cổng hay dùng `P.url()` để dựng API.

## HTTP JSON và lỗi

- Duy trì envelope Auth `success/message/data/csrf_token` và các status trong hợp đồng. Giữ validation Auth ở 400; 422, `errors` map và mã lỗi nghiệp vụ mới còn cần chốt theo [BE-API-AJAX](../../pawnest-development/references/pending-decisions.md).
- FE phân biệt validation, 401 phiên/quyền đăng nhập, 403 quyền/CSRF, 409 xung đột và lỗi kỹ thuật/mạng/parse. Backend trả message an toàn và giữ SQL/trace ở phía server. Tra hợp đồng để xử lý đúng nghĩa status của từng action.
- Nối từng luồng sau khi test API riêng. Map ID demo sang ID thật, không dùng index mảng làm PK. Chỉ thay mock của luồng được giao, bảo toàn bản nháp và storage phục vụ màn khác. Dữ liệu local chỉ dùng cho bản nháp hoặc demo, không xác nhận giao dịch thành công. Cập nhật UI theo BE; bỏ response cũ nếu đã đổi SKU, chi nhánh hoặc slot.

## P.api Session và CSRF

`P.api(path, {method = 'GET', body} = {})` ở `public/js/Chung.js` dùng Fetch và cookie cùng origin, Accept JSON, JSON.stringify và Content-Type JSON khi có body. Helper gửi `X-CSRF-Token` cho method khác GET/HEAD. Chỉ trả envelope và áp token mới khi HTTP OK và `success === true`. Lỗi HTTP JSON có `Error.status`; lỗi mạng/parse có thể thiếu status. Giữ helper này làm điểm gọi chung.

```javascript
const result = await P.api('api/xac-thuc.php?action=dang-nhap', {
    method: 'POST', body: {email, password}
});
```

| Chủ đề | Cách xử lý |
|---|---|
| Bootstrap và phiên | Layout cấp `pawnest-data.csrfToken` từ `layCsrfToken()`. Login đổi phiên/token, logout hủy phiên. Postman giữ cookie jar cùng hostname và đọc `csrf_token` ở JSON 401 của GET `/api/xac-thuc.php?action=thong-tin-ca-nhan`, gửi POST với `X-CSRF-Token`, rồi lấy token mới từ login. `P.api()` cập nhật token khi JSON trả token mới, kể cả trên phản hồi lỗi. Không tự gửi lại POST. Màn bảo vệ chuyển người dùng về đăng nhập khi 401. |
| Phương thức và query | Auth dùng GET/POST. PUT/PATCH/DELETE chỉ dùng khi contract và server có hỗ trợ; caller dựng query theo API, có thể dùng URLSearchParams. |
| FormData, abort | Helper hiện nhận JSON, chưa hỗ trợ FormData trực tiếp hoặc `signal`. Auth chuyển form thành object; chốt helper với editor nếu API mới cần upload hoặc hủy. |
| Retry | Với timeout hoặc hết phiên, xác minh trạng thái/request key trước khi gửi lại giao dịch ghi. Chống double submit chỉ hỗ trợ UX. |
| Quên/reset | API dùng POST `quen-mat-khau` và POST `dat-lai-mat-khau` tại `/api/xac-thuc.php`. Landing UI đã dùng hai action này. Hiển thị thông báo tiếp nhận chung; trang nhận link chỉ giữ fragment `#token=…` trong bộ nhớ, dọn khỏi thanh địa chỉ rồi gửi POST có cookie/CSRF. Giữ token/mật khẩu ngoài query, storage, log, analytics và widget bên thứ ba. Tra [vận hành reset](../../pawnest-development/references/auth-operations.md) cho hạn và cấu hình. |

## Quy ước dữ liệu mới cần giữ nhất quán

- Mã Ma_TK/Ma_KH/Ma_NV/Ma_CN/Ma_SKU... là string; không đổi mã sang số, không thay Ma_KH bằng Ma_TK.
- Số lượng mua là int dương; tồn/kho/vật tư có thể decimal string tối đa 3 chữ số lẻ theo schema. Tiền DECIMAL string tối đa 2 chữ số lẻ; không dùng float để quyết định giá, tồn, giảm giá hoặc tiền phải trả. FE định dạng để hiển thị VND, BE tính chính thức. Boolean JSON thật cho flag; null khác 0, [] khác null. ID BIGINT gửi string nếu cần giữ độ chính xác.
- Trạng thái lưu theo giá trị ENUM thực tế; map nhãn tiếng Việt ở FE. Không chuyển trạng thái bằng label demo. Múi giờ/định dạng ngày giờ phải ghi trong từng contract; đề xuất Asia/Ho_Chi_Minh chờ chốt chung, không tự chuyển UTC hoặc làm tròn.
- Giá, giảm, phí, chủ sở hữu, chi nhánh quyền hạn và tiền đã thanh toán phải lấy/kiểm server. Dùng DTO riêng, không serialize row tùy ý. Không trả hash, token nhạy cảm, CCCD, lương, giá vốn ra API khách.

## Phạm vi dữ liệu tại biên

Backend dùng [guard và scope](../../pawnest-development/references/authentication.md) trên danh tính và bản ghi thật; ghi quyền theo action/role/chi nhánh/chủ trong contract và test cả truy cập sai ID. FE map quyền từ kết quả server để điều khiển UI. DTO khách loại hash, token nhạy cảm, CCCD, lương và giá vốn. Guest/POS không có Ma_KH cần hợp đồng riêng.

Upload dùng `P.api(path, {method:'POST', body: formData})`. Trình duyệt tự tạo Content-Type và boundary. [Hợp đồng ảnh](../../../../docs/API.md#ảnh-thú-cưng-sản-phẩm-và-sku).
