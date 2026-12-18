# Hợp đồng HTTP Auth và Frontend

API Auth dùng cùng origin và định tuyến theo `action` tại `public/api/xac-thuc.php`. Controller nằm ở `app/Controllers/XacThucController.php`. Frontend dùng `P.api` ở `public/js/Chung.js`. Quyền và thông tin công khai của phiên được mô tả trong [danh tính và guard](../.agents/skills/pawnest-development/references/authentication.md).

## API hiện có

Dùng `/api/xac-thuc.php` với các action trong bảng. Các lời gọi Auth từ `XacThuc.js`, `DatLich.js`, `LeTan.js` và `AdminConsole.js` đã dùng URL này. Method, body, cookie và CSRF giữ nguyên. [Bàn giao chuẩn hóa](integration/luong-review/backend-vietnamese-naming-post-merge.md).

Base path `/api/xac-thuc.php?action=...`. Request dùng JSON object. Mọi trường body dưới đây là string, trừ trường không gửi. Cookie phiên tự gửi cùng origin.

| Action và method | Request bắt buộc | Kết quả thành công | Lỗi đặc thù và liên kết UI |
|---|---|---|---|
| POST dang-ky | name, email, phone, password, password_confirmation | 201 với Ma_TK, Ma_KH, Ma_VT khi tạo mới. 202 với data null khi cần xác minh. | 400 sai kiểu/format/confirm, 409 trùng email hoặc SĐT. Form JS gửi `password_confirmation` và kiểm khớp trước khi submit. |
| POST dang-nhap | identifier + password, hoặc email + password để tương thích. identifier ưu tiên nếu có cả hai. | 200. data là hồ sơ. Cookie và CSRF đổi khi login. | 400 dữ liệu không hợp lệ, 401 sai thông tin, 403 tài khoản không đủ trạng thái. UI đăng nhập gửi `identifier` và nhận email hoặc SĐT. |
| POST dang-xuat | Có thể bỏ body. Cần đã đăng nhập. | 200. data null và csrf_token null. | 401 nếu session không hợp lệ sau kiểm CSRF. UI gọi từ menu tài khoản. |
| GET thong-tin-ca-nhan | Cookie phiên nếu có. | 200. Hồ sơ hiện tại. | 401 cho khách, envelope vẫn có csrf_token dùng bootstrap. Layout hiện nhúng trạng thái, chưa cần API mỗi lần mở trang. |
| POST quen-mat-khau | email | 200. data null, thông báo tiếp nhận chung. Khi dịch vụ sẵn sàng, email lạ, tài khoản khóa hoặc vượt quota nhận cùng thông báo. | 400 email lỗi. 503 khi thiếu khóa, thiết lập mail không hợp lệ, kết nối/STARTTLS/xác thực SMTP lỗi hoặc SMTP từ chối thư. Trang `quen-mat-khau` gọi API này. |
| POST dat-lai-mat-khau | token, password, password_confirmation | 200. data null. Yêu cầu đăng nhập bằng mật khẩu mới. | 400 confirm sai hoặc token hỏng/hết hạn/đã mất hiệu lực, 503 thiếu khóa với token đúng cấu trúc. Trang `dat-lai-mat-khau` đọc token từ fragment rồi xóa fragment khỏi URL. |
| POST cap-nhat-ho-so | name, email, phone | 200. `data` là hồ sơ đã lưu, cùng kiểu với `thong-tin-ca-nhan`. | 400 dữ liệu sai hoặc trường ngoài hợp đồng, 401 phiên không hợp lệ, 403 sai CSRF/quyền hoặc thiếu hồ sơ liên kết, 409 trùng email/SĐT. |
| POST doi-mat-khau | current_password, password, password_confirmation | 200. `data` và `csrf_token` là `null`. Đăng nhập lại bằng mật khẩu mới. | 400 mật khẩu hiện tại sai, dữ liệu sai hoặc trường ngoài hợp đồng, 401 phiên không hợp lệ, 403 sai CSRF. |

Mọi POST kiểm tra `X-CSRF-Token` trước khi xử lý action. Sai hoặc thiếu CSRF trả 403. Action lạ trả 404. Sai phương thức trả 405 kèm `Allow`. Lỗi ngoài dự kiến trả 500. `dat-lai-mat-khau` xác thực bằng token email và CSRF của phiên khách hoặc người dùng.

## Đọc tài khoản vận hành

Hai GET dưới đây yêu cầu phiên nhân viên `VT06`. Gửi cookie cùng origin. Error envelope dùng chung với Auth. Phiên thiếu hoặc hết hiệu lực trả `401`, vai trò khác trả `403`.

| Endpoint | Query | `data` |
|---|---|---|
| `GET /api/xac-thuc.php?action=danh-sach-tai-khoan` | `q` tìm theo mã, tên, email hoặc SĐT, tối đa 254 ký tự. `role` bằng `VT01`–`VT06`. `status` bằng `Hoạt Động` hoặc `Khóa`. `page` 1–10000 mặc định 1, `page_size` 1–100 mặc định 20. Các bộ lọc là tùy chọn. | `{items, pagination}`, với `pagination` gồm `page`, `page_size`, `total_items`, `total_pages`. |
| `GET /api/xac-thuc.php?action=chi-tiet-tai-khoan&id=<Ma_TK>` | `id` là mã tài khoản 1–20 ký tự, không có khoảng trắng. | Hồ sơ một tài khoản. Mã không tồn tại trả `404`. |

Cả hai trả `Ma_TK`, `Ho_Ten`, `Email`, `SDT`, `Ma_VT`, `Ten_VT`, `Trang_Thai`, `Ma_NV`, `Ma_CN`, `Ma_KH`. Các mã liên kết có thể là `null`. Query sai hoặc chứa tham số ngoài hợp đồng trả `400`. Trên FE dùng `P.api('api/xac-thuc.php?' + new URLSearchParams({action: 'danh-sach-tai-khoan', page: '1'}))`. Với Postman, đăng nhập `VT06` trên cùng origin rồi gửi GET bằng cookie jar.

Tạo/cập nhật/khóa/mở nhân viên dùng `nhan-vien.php`. Khóa/mở khách online dùng `khach-hang.php?action=cap-nhat-trang-thai`. Khách online tự đăng ký và tự sửa thông tin đăng nhập. [API nhân viên và khách hàng](API.md#bổ-sung-quản-lý-khách-hàng-và-nhân-viên)

## Hợp đồng PHP của Core xác thực

Nạp [app/Core/XacThuc.php](../app/Core/XacThuc.php) trong consumer PHP. `LoiXacThuc` kế thừa `RuntimeException` và giữ ngữ nghĩa HTTP 401/403 của guard.

| Chữ ký | Hành vi |
|---|---|
| `batDauPhienXacThuc(): void` và `ketThucPhienXacThuc(): void` | Mở phiên cookie-only hoặc hủy phiên và cookie hiện tại. Giữ tên cookie `pawnest_session`. |
| `layCsrfToken(): string` và `kiemTraCsrf(): void` | Lấy hoặc sinh token phiên và xác minh header `X-CSRF-Token`. Token lệch trả 403. |
| `nguoiDungHienTai(): ?array` | Gọi trực tiếp `timTaiKhoanTheoMa(string $id, string $credentialStamp, bool $lock = false): ?array`. Đọc lại trạng thái và credential stamp, trả DTO hoặc null. |
| `yeuCauDangNhap(): array` | Trả danh tính phiên hợp lệ hoặc ném `LoiXacThuc` 401. |
| `yeuCauVaiTro(array $roles): array` | Kiểm danh sách vai trò của action và ném 403 khi role không được cấp. |
| `yeuCauVaiTroNhanVien(array $roles): array` | Dùng guard vai trò và kiểm hồ sơ `Ma_NV`. Phạm vi chi nhánh tiếp tục được kiểm ở luồng gọi. |
| `kiemTraPhamViDuLieu(?string $customerId, ?string $branchId): void` | So chủ của VT01 hoặc chi nhánh của VT02–VT05 với bản ghi đã đọc. VT06 qua bước scope sau khi đã kiểm quyền action. |

Các lookup đã triển khai tiếp tục dùng một PDO. `timHoSoKhachHang(PDO $pdo, string $maKH, ?string $maCN = null, bool $lock = false): ?array`, `timThuCungCuaKhachHang(string $maKH, string $maTC, bool $lock = false): ?array`, `timHoSoNhanVien(string $maNV, bool $lock = false, bool $sensitive = false): ?array`, `timSanPhamTheoMa(PDO $pdo, string $id, bool $lock = false): ?array` và `timSkuSanPham(PDO $pdo, string $id, bool $lock = false): ?array` thay các wrapper tên tiếng Anh. Caller giữ điều kiện scope và transaction theo use case. Các class Service đề xuất chờ nhóm xác nhận như trước.

## Tài khoản cá nhân và đổi mật khẩu

Backend Lương, consumer FE Mỹ theo Excel hàng 6. Phạm vi tự phục vụ theo Session. API đã triển khai trên nhánh `BE/luong` với schema V3. Hợp đồng dưới đây mô tả source hiện hành và là đầu vào để FE đối chiếu khi tích hợp.

- **Xem hồ sơ.** Dùng `GET /api/xac-thuc.php?action=thong-tin-ca-nhan`. `Ma_TK` lấy từ Session. Phản hồi 200 chứa DTO như login. `SDT`, `Ma_KH`, `Ma_NV`, `Ma_CN` có thể là `null`.
- **Cập nhật hồ sơ.** Dành cho cả sáu vai trò có hồ sơ liên kết với tài khoản trong Session. Gửi đủ `name`, `email`, `phone` dạng string. Backend trim, kiểm họ tên 1–100 ký tự, email hợp lệ tối đa 254 byte và SĐT gồm 10 chữ số bắt đầu bằng `0`. Các trường ngoài hợp đồng trả `400`. Với `VT01`, Backend đồng bộ `Tai_Khoan` và `Khach_Hang` trong một giao dịch. Với nhân viên, ba trường liên hệ nằm tại `Tai_Khoan`. Sửa dữ liệu liên hệ làm mới stamp của phiên đang dùng và thu hồi các phiên khác cùng token reset nội bộ đã cấp. Trùng email hoặc SĐT trả `409`. Email/SĐT mới có hiệu lực ngay cho login. Với khách hàng, HMAC token reset vẫn dùng email hiện tại.
- **Đổi mật khẩu.** Dành cho tài khoản có phiên hợp lệ qua guard Auth, gồm khách hàng và nhân viên đủ điều kiện. Gửi `current_password`, `password` (mật khẩu mới) và `password_confirmation` dạng string. Mật khẩu mới và xác nhận phải khớp, giữ nguyên khoảng trắng, có ít nhất 6 ký tự, tối đa 72 byte và cấm NUL. Backend xác minh mật khẩu hiện tại, băm mật khẩu mới và chỉ ghi khi hash cũ còn khớp. Sau 200, cookie phiên hiện tại hết hiệu lực. Các phiên còn lại bị từ chối khi xác thực lần tiếp theo. Token reset ký với hash trước đó mất hiệu lực.

### Bàn giao Frontend

- Đọc và lưu qua `P.api('api/xac-thuc.php?action=thong-tin-ca-nhan')` và `P.api('api/xac-thuc.php?action=cap-nhat-ho-so', {method: 'POST', body: {name, email, phone}})`. Map `Ho_Ten`, `Email`, `SDT` từ `result.data` về form sau khi lưu. Form gửi đúng ba trường này. Với 400/409, hiển thị `message` và giữ dữ liệu người dùng đang sửa.
- Gọi `P.api('api/xac-thuc.php?action=doi-mat-khau', {method: 'POST', body: {current_password, password, password_confirmation}})`. Khi thành công, xóa input mật khẩu và trạng thái đăng nhập phía UI, rồi chuyển đến màn đăng nhập. Khi 401, lấy phiên mới qua luồng đăng nhập. Khi 403 do CSRF, dùng bootstrap hợp lệ hoặc tải lại trang theo quy ước tích hợp.
- Các request, JSON mẫu và kết quả kiểm thử nằm trong [tài liệu vận hành Auth](Auth_Operations.md#thêm-request-tài-khoản-cá-nhân-vào-collection-postman).
- Quản lý cấp tài khoản nhân viên qua `nhan-vien.php?action=them`. Luồng email dùng lại reset HMAC, TTL và quota của Auth. [Hợp đồng cấp tài khoản](API.md#quản-lý-tài-khoản-và-hồ-sơ-nhân-viên)

## JSON thực tế và ví dụ đã ẩn giá trị riêng

Request hợp lệ gửi tới POST dang-ky. Hai giá trị mật khẩu dưới đây là giá trị minh họa đã che, lúc chạy phải thay cùng mật khẩu thử.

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

Response HTTP 400 khi request thiếu trường xác nhận.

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

Layout nhúng danh tính; khi client cần GET thong-tin-ca-nhan độc lập, xem [bootstrap khi 401 và xử lý lỗi](../.agents/skills/pawnest-integration/references/transport-auth.md#papi-session-và-csrf). Đăng ký từ UI gửi đủ trường xác nhận. Đăng nhập qua UI gửi `identifier`. Khi thử reset qua Postman, lấy token từ fragment `#token=…` trong thư. Giao diện đọc fragment và xóa khỏi URL trước khi gửi POST.

Forgot trả 200 với thông báo `Nếu tài khoản đủ điều kiện, bạn sẽ nhận được email hướng dẫn đặt lại mật khẩu.` Kết quả 200 biểu thị yêu cầu đã được xử lý theo điều kiện và quota. Việc thư vào inbox cần kiểm riêng. Request lỗi SMTP trả 503 với `success: false`, `data: null` và thông báo dịch vụ chung. Khách tiếp tục dùng cookie và CSRF theo envelope hiện có.

Xem [vận hành Gmail SMTP, HMAC và Postman](Auth_Operations.md), [chữ ký PHP](../.agents/skills/pawnest-development/references/integration-contract.md) và [quyết định BE-REGISTER/BE-RESET](integration/pending-decisions.md).

## Chạy thử trên môi trường riêng

Dùng [môi trường PHP/PDO](../.agents/skills/pawnest-development/references/environment.md) với MySQL thử đã được chuẩn bị. Chạy `php -S localhost:8000 -t public` từ gốc repo. Giữ cookie jar và cùng hostname khi gọi API độc lập, lấy CSRF theo [quy tắc bootstrap](../.agents/skills/pawnest-integration/references/transport-auth.md#papi-session-và-csrf) và gửi body JSON khi cần. Với reset, dùng [các bước kiểm thử Gmail SMTP bằng Postman](Auth_Operations.md#kiểm-thử-với-postman).

| Lượt gọi | Request | Response mong đợi |
|---|---|---|
| POST dang-ky | JSON đăng ký ở trên | 201 và hai mã Ma_TK, Ma_KH |
| POST dang-ky lại | Giữ email, đổi phone; sau đó đổi email, giữ phone | 409 cho từng trường hợp |
| POST dang-nhap | `{"email":"user@example.test","password":"<mật khẩu vừa đăng ký>"}` | 200 và thông tin tài khoản |
| GET thong-tin-ca-nhan | Cookie sau login | 200, cùng data với login |
| POST dang-xuat | Cookie và token sau login, body có thể bỏ trống | `{"success":true,"message":"Đã đăng xuất.","data":null,"csrf_token":null}` |
| GET thong-tin-ca-nhan | Sau logout | 401, data null, có token cho phiên khách |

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

## Thu hồi phiên khi khóa hoặc mở khóa khách

Stamp VT01 gồm hash mật khẩu và `Tai_Khoan.Ngay_Cap_Nhat`. Đổi trạng thái đẩy phiên bản tiến lên kể cả khi khóa rồi mở trong cùng giây. Token reset của cả sáu vai trò ký kèm stamp. Phiên và link reset VT01 phát hành trước lần triển khai cần lấy lại. Chỉnh thông tin liên hệ VT01 giữ phiên bản. Thay đổi email làm link reset cũ hết hiệu lực. [Phân quyền](PhanQuyen.md#api-đọc-khách-hàng-trong-vận-hành)

## Liên kết hồ sơ tại quầy

Nếu có liên hệ trùng với hồ sơ offline, `dang-ky` trả 202 cùng lời nhắc kiểm tra email hoặc đến quầy. Chỉ gửi thư đến email đã lưu khi duy nhất một hồ sơ khớp cả email và SĐT. Mỗi cửa sổ 15 phút cho phép 5 yêu cầu gửi theo IP và 2 theo hồ sơ. SMTP lỗi trả 503. Mật khẩu nhập lúc đăng ký chỉ áp dụng cho tài khoản tạo mới, khách liên kết tự đặt mật khẩu sau xác minh.

| POST tới `/api/xac-thuc.php` | JSON body | Kết quả |
|---|---|---|
| `?action=xac-minh-lien-ket` | `{"token":"<từ fragment lien-ket>"}` | 200, ghi quyền hoàn tất vào phiên của trình duyệt mở thư. Token HMAC 15 phút gắn với hồ sơ tại thời điểm gửi. |
| `?action=hoan-tat-lien-ket` | `{"password":"…","password_confirmation":"…"}` | 200, tạo VT01 và liên kết Ma_KH cũ trong một transaction. Trình duyệt giữ cookie và CSRF từ bước xác minh. |

Cả hai POST yêu cầu CSRF. Token sai, hết hạn, dùng lại hoặc hồ sơ đã đổi trả 400. Nếu phát sinh trùng liên hệ, hướng dẫn xác minh lại tại quầy. FE dùng trang đặt lại mật khẩu hiện hành, đọc rồi xóa fragment trước khi gửi `P.api`. Link reset và link liên kết dùng mục đích ký riêng.
