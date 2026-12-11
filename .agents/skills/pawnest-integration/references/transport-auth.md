# Giao tiếp FE–BE

## Nền tham chiếu đã khớp trong hai báo cáo

| Thành phần | Quy tắc |
|---|---|
| Điểm vào HTML | public/index.php?trang=...; whitelist nội bộ runtime. routes/web.php chưa được nạp ở baseline. |
| Cấu hình | Config/database.php; database(): PDO dùng chung một instance/request. SQL ở database/. |
| FE | app/Views, public/js, public/tainguyen; PHP/HTML/CSS/JS thuần. |
| Auth | app/Core/Auth.php, app/Controllers/AuthController.php, app/Models/TaiKhoan.php, public/api/auth.php. |
| Giao tiếp | Fetch cùng origin qua P.api(path, {method, body}) trong public/js/Chung.js. |
| Session | Cookie PHP pawnest_session, HttpOnly, SameSite Lax, Secure khi HTTPS; không để FE tự cấp actor/role. |
| CSRF | Token từ pawnest-data hoặc response đã xác minh, X-CSRF-Token cho POST và method ghi theo helper. Login rotate phiên/token, logout hủy phiên. |

Đọc source mới trước khi sửa. Dùng URL theo document root public; ví dụ /api/auth.php?action=me ở server PHP -t public, không mặc định thêm /public vào URL.

## Auth API có code tại baseline — không đại diện API các phân hệ khác

| HTTP | Action | Body (string) | Thành công |
|---|---|---|---|
| GET | me | Không body | 200 hồ sơ |
| POST | register | name, email, phone, password, password_confirmation | 201 Ma_TK, Ma_KH, Ma_VT |
| POST | login | identifier, password; tương thích email legacy | 200 hồ sơ |
| POST | logout | Có thể bỏ body | 200 data và csrf_token null |
| POST | forgot-password | email | 200 thông báo chung, data null |
| POST | reset-password | token, password, password_confirmation | 200 data null, đăng nhập lại |

Mọi action cùng endpoint /api/auth.php?action=...; POST cần CSRF, logout cần đăng nhập, me yêu cầu phiên. Nguồn chi tiết: docs/API_Auth.md và code trên checkout. Register tạo VT01; name sau trim 1–100 ký tự, email tối đa 254 byte, phone 10 số bắt đầu 0, password tối thiểu 6 ký tự/tối đa 72 byte, không NUL; FE hỗ trợ nhập, BE quyết định. Không áp quy tắc validation này máy móc cho phân hệ khác.

```json
{"success":true,"message":"Đăng nhập thành công.","data":{"Ma_TK":"TK01","Email":"an@example.test","Ho_Ten":"Nguyễn An","SDT":"0901234567","Ma_VT":"VT01","Ten_VT":"Khách hàng","Ma_KH":"KH01","Ma_NV":null,"Ma_CN":null},"csrf_token":"<token>"}
```
Ví dụ minh họa envelope; không phải credential thật. Giữ bốn key success/message/data/csrf_token. Error hiển thị message an toàn; không trả SQL/trace. Auth hiện dùng 400 validation/body, 401 thiếu phiên/sai login, 403 CSRF/quyền/tài khoản khóa, 404 action, 405 method, 409 email/SĐT trùng, 500 lỗi kỹ thuật, 503 thiếu cấu hình reset. 422/errors map hoặc mã lỗi nghiệp vụ mới phải được chốt; không retrofit Auth trong task khác.

## Quy ước dữ liệu mới cần giữ nhất quán

- Mã Ma_TK/Ma_KH/Ma_NV/Ma_CN/Ma_SKU... là string; không đổi mã sang số, không thay Ma_KH bằng Ma_TK.
- Số lượng mua là int dương; tồn/kho/vật tư có thể decimal string tối đa 3 chữ số lẻ theo schema. Tiền DECIMAL string tối đa 2 chữ số lẻ; không dùng float để quyết định giá, tồn, giảm giá hoặc tiền phải trả. FE định dạng để hiển thị VND, BE tính chính thức. Boolean JSON thật cho flag; null khác 0, [] khác null. ID BIGINT gửi string nếu cần giữ độ chính xác.
- Trạng thái lưu theo giá trị ENUM thực tế; map nhãn tiếng Việt ở FE. Không chuyển trạng thái bằng label demo. Múi giờ/định dạng ngày giờ phải ghi trong từng contract; đề xuất Asia/Ho_Chi_Minh chờ chốt chung, không tự chuyển UTC hoặc làm tròn.
- Giá, giảm, phí, chủ sở hữu, chi nhánh quyền hạn và tiền đã thanh toán phải lấy/kiểm server. Dùng DTO riêng, không serialize row tùy ý. Không trả hash, token nhạy cảm, CCCD, lương, giá vốn ra API khách.

## AJAX, session và UX

- P.api hiện Fetch same-origin, JSON.stringify body, Content-Type JSON khi có body, thêm CSRF với method khác GET/HEAD. Helper trả envelope khi HTTP OK và success=true, ném Error (status với lỗi HTTP JSON), chỉ cập nhật token ở nhánh thành công. Không tự coi FormData, abort hoặc 401/token refresh đã hỗ trợ.
- GET me trên phiên khách có thể 401 kèm token. Client kiểm thử độc lập giữ cookie và chủ động lấy token từ envelope; UI hiện dùng bootstrap, cần chốt cơ chế refresh lỗi. Trước khi có helper refresh chính thức, dùng reload/bootstrap hợp lệ; không retry ghi mù quáng sau hết phiên hoặc timeout. Logout/login đổi token; giữ draft an toàn nếu cần.
- FE loading/disable submit, finally phục hồi; giữ input hợp lệ khi lỗi; phân biệt empty, lỗi mạng/parse, 401/403, validation, conflict và success. Không hiển thị success từ localStorage. Đổi lựa chọn SKU/branch/slot thì hủy hoặc bỏ response không còn đúng lựa chọn.
- Register đang thiếu password_confirmation; login còn input email; quên/reset chưa nối. Đó là backlog thật, không được ghi PASS từ test lịch sử. Reset landing fragment, relay/HMAC và môi trường test cần Lương cùng FE xác nhận; không lưu token/mật khẩu vào localStorage/log.

## Phân quyền server

requireLogin() → requireRole([...]) → requireDataScope(customerId, branchId) theo bản ghi thật, cùng WHERE scope khi list/update. VT01 theo Ma_KH; VT02–VT05 theo Ma_CN; VT06 chỉ toàn hệ thống nếu role/action cho phép. FE menu là UX, không phải security. Không nhận mã nhân viên/chủ/role từ request để cấp quyền. Guest và POS không có Ma_KH cần hợp đồng riêng. Test truy cập ID khách/chi nhánh khác và role sai, không chỉ ẩn nút.
