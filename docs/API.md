# API PawNest

Đợt Service Lifecycle 18/12/2026 bổ sung [`api/dich-vu-dat-lich.php`](integration/service-lifecycle.md): lịch sử, scope các vai trò, tiếp nhận/phân công/chăm sóc, voucher, phụ thu, hóa đơn, thanh toán thử phần còn lại, bàn giao và vệ sinh phòng. Các action booking/cọc tại `api/dat-lich.php` được giữ lại.

- **15/12/2026.** Mốc refactor có 14 endpoint và 103 action tiếng Việt. Đợt triển khai quyết định sau đó bổ sung hợp đồng ghi trong tài liệu này. Tên endpoint và action đã loại bỏ tiếp tục trả lỗi. Chạy local bằng `php -S localhost:8000 -t public`. [Danh mục endpoint và đối chiếu tên cũ](integration/luong-review/backend-vietnamese-naming-post-merge.md).
- 49 operation của Minh theo [API Contract 2.0](backend/ActionNaming-v2.md). Bảng xuất phát của 54 action Lương nằm ở [bàn giao trước hợp nhất](integration/luong-naming-refactor.md).

- [Auth API](API_Auth.md) ghi hợp đồng HTTP hiện hành. Kết quả thực tế được ghi trong [nghiệm thu Auth qua Postman](Auth_Operations.md#nghiệm-thu-thủ-công-auth-qua-postman).
- [Quy tắc tích hợp](../.agents/skills/pawnest-integration/references/transport-auth.md) và [mẫu hợp đồng](../.agents/skills/pawnest-integration/references/contract-template.md) dùng khi cung cấp API mới. Đăng ký mỗi hợp đồng đã xác nhận tại đây hoặc dẫn đến đúng tài liệu chức năng.
- [Chữ ký Core đang chạy](API_Auth.md#hợp-đồng-php-của-core-xác-thực) và [Shared Service Contract đề xuất](../.agents/skills/pawnest-development/references/service-contract.md) phục vụ BE nội bộ. Theo dõi hợp đồng còn mở tại [quyết định](integration/pending-decisions.md).
- [Ma trận quyết định 11–12/12 và nghiệm thu bổ sung](integration/decisions-11-12.md) ghi các quyết định nghiệp vụ và kết quả kiểm thử trước đợt đổi tên. Kết quả hồi quy tên API nằm trong [bàn giao refactor](integration/luong-naming-refactor.md#kiểm-thử).

## Điểm đọc hợp đồng

| Provider | Endpoint | Chi tiết |
| --- | --- | --- |
| Lương | `xac-thuc.php` | [Session, CSRF, hồ sơ và đặt lại mật khẩu](API_Auth.md#api-hiện-có) |
| Lương | `dia-chi.php`, `thu-cung.php`, `san-pham.php`, `nhan-vien.php`, `khach-hang.php`, `quan-tri-san-pham.php` | Các mục phía dưới |
| Lương | `gio-hang.php`, `don-hang.php`, `anh.php` | [Giỏ](#giỏ-đa-chi-nhánh-và-mua-ngay), [đơn](#đơn-mua-hàng-và-trả-hàng), [ảnh](#ảnh-thú-cưng-sản-phẩm-và-sku), [trạng thái triển khai](integration/decisions-15-12-luong.md) |
| Minh | `chi-nhanh.php` | [F12](backend/F12.01.01.md) |
| Minh | `ton-kho.php` | [F14](backend/F14.md) |
| Minh | `danh-muc-dich-vu.php`, `dich-vu.php` | [F16/F18](backend/F16_F18.md) |
| Minh | `loai-phong.php`, `phong.php`, `bang-gia-luu-tru.php` | [F17/F19](backend/F17_F19_Backend.md) |

Các file trên nằm dưới `/api/` và dùng query `action`. Tra [transport](../.agents/skills/pawnest-integration/references/transport-auth.md) cho `P.api()` và [hướng dẫn Postman](Auth_Operations.md#kiểm-thử-với-postman) cho cookie/CSRF.

## Địa chỉ nhận hàng

Backend Lương, consumer FE Mỹ theo Excel hàng 7. API đã triển khai trên `BE/luong`, nền `7b16000`, schema V3. Hợp đồng dưới đây mô tả source hiện hành để FE đối chiếu khi tích hợp.

### Endpoint, phương thức và quyền

Base path `/api/dia-chi.php`. Tám action yêu cầu cookie `pawnest_session` của khách hàng `VT01` có hồ sơ `Khach_Hang` liên kết. Backend xác định `Ma_KH` từ danh tính đã xác thực trên Session và lọc mọi địa chỉ theo chủ sở hữu. POST dùng `X-CSRF-Token` của cùng phiên. Khi có body, gửi `Content-Type: application/json`.

| Method và query | Body | Thành công |
|---|---|---|
| `GET ?action=danh-sach` | — | `200`, `data` là mảng địa chỉ. Mảng rỗng là `[]`. Địa chỉ mặc định đứng đầu, sau đó sắp theo `Ma_DC` giảm dần. |
| `GET ?action=chi-tiet&id=<Ma_DC>` | — | `200`, `data` là địa chỉ được chọn. |
| `POST ?action=them` | Dữ liệu địa chỉ | `201`, `data` là địa chỉ vừa lưu. |
| `POST ?action=cap-nhat&id=<Ma_DC>` | Dữ liệu địa chỉ | `200`, `data` là địa chỉ đã lưu. |
| `POST ?action=xoa&id=<Ma_DC>` | Bỏ trống hoặc `{}` | `200`, `data: null`. |
| `POST ?action=dat-mac-dinh&id=<Ma_DC>` | Bỏ trống hoặc `{}` | `200`, `data` là địa chỉ vừa được chọn, `Mac_Dinh: true`. |
| `POST ?action=bo-mac-dinh` | Bỏ trống hoặc `{}` | `200`, `data: null`. |
| `GET ?action=goi-y-thanh-toan` | — | `200`, DTO địa chỉ gợi ý hoặc `null`. |

`id` lấy từ `data.Ma_DC`, là chuỗi thập phân dương trong miền `BIGINT UNSIGNED`, dạng chuẩn không có số 0 ở đầu. FE giữ nguyên kiểu chuỗi khi truyền ID.

### Body và validation

`them` và `cap-nhat` cùng dùng năm trường bắt buộc dạng string. Backend trim các trường bắt buộc và kiểm giới hạn theo ký tự UTF-8.

| Trường request | Trường trong `data` | Điều kiện |
|---|---|---|
| `recipient_name` | `Ten_Nguoi_Nhan` | 1–100 ký tự. |
| `phone` | `SDT` | 10 chữ số, bắt đầu bằng `0`. |
| `address` | `Dia_Chi` | 1–255 ký tự. |
| `province` | `Tinh_Thanh` | 1–100 ký tự. |
| `ward` | `Phuong_Xa` | 1–100 ký tự. |
| `address_type` | `Loai_Dia_Chi` | Tùy chọn. Nhận `"Nhà Riêng"`, `"Văn Phòng"` hoặc `null` theo schema. Khi bỏ trường này, `them` dùng mặc định `"Nhà Riêng"` của schema và `cap-nhat` giữ loại đang lưu. |

Body mẫu dùng được cho cả `them` và `cap-nhat`.

```json
{
  "recipient_name": "Nguyễn An",
  "phone": "0901234567",
  "address": "12 Đường Hoa Mai",
  "province": "TP. Hồ Chí Minh",
  "ward": "An Khánh",
  "address_type": "Nhà Riêng"
}
```

### Response và lỗi

Ví dụ `201` của `them`. DTO trả mã `Ma_DC` kiểu string và `Mac_Dinh` kiểu boolean. `Loai_Dia_Chi` có thể là `null`.

```json
{
  "success": true,
  "message": "Đã thêm địa chỉ.",
  "data": {
    "Ma_DC": "42",
    "Ten_Nguoi_Nhan": "Nguyễn An",
    "SDT": "0901234567",
    "Dia_Chi": "12 Đường Hoa Mai",
    "Tinh_Thanh": "TP. Hồ Chí Minh",
    "Phuong_Xa": "An Khánh",
    "Loai_Dia_Chi": "Nhà Riêng",
    "Mac_Dinh": true
  },
  "csrf_token": "<CSRF của phiên>"
}
```

Lỗi dùng envelope Auth với `success: false`, `message`, `data: null` và `csrf_token` của phiên nếu có.

| HTTP | Trường hợp |
|---|---|
| `400` | ID sai định dạng, JSON sai dạng, thiếu/sai trường, hoặc body có trường ngoài hợp đồng như `Ma_KH` và `Mac_Dinh`. |
| `401` | Phiên vắng hoặc mất hiệu lực. POST đến bước kiểm phiên sau khi qua CSRF. |
| `403` | CSRF POST thiếu/sai, vai trò khác `VT01` hoặc tài khoản thiếu hồ sơ khách hàng. |
| `404` | Action lạ, địa chỉ không tồn tại hoặc thuộc khách hàng khác. |
| `405` | Sai phương thức, có header `Allow`. |
| `500` | Lỗi xử lý ngoài dự kiến, trả thông báo chung. Giao dịch ghi chưa hoàn tất được rollback. |

Ví dụ `404` khi `id` hợp lệ nhưng khách hàng hiện tại không có địa chỉ đó.

```json
{
  "success": false,
  "message": "Không tìm thấy địa chỉ.",
  "data": null,
  "csrf_token": "<CSRF của phiên>"
}
```

### Giao dịch và quyết định còn mở

Backend khóa dòng `Khach_Hang` bằng `FOR UPDATE` trước các thao tác ghi và kiểm địa chỉ theo `Ma_KH`. `dat-mac-dinh` hạ cờ cũ và đặt cờ mới trong một giao dịch. Hai lần đặt đồng thời của cùng khách hàng chạy tuần tự. UNIQUE trên `Ma_KH_Mac_Dinh` duy trì tối đa một địa chỉ mặc định. Gọi lại `dat-mac-dinh` cho địa chỉ đang mặc định trả `200`.

- **A1 ngày 15/12.** Tạo địa chỉ giữ `Mac_Dinh: false`. Xóa mặc định hoặc gọi `bo-mac-dinh` có thể để 0 mặc định. Checkout ưu tiên mặc định, tiếp đến đối chiếu địa chỉ của đơn online gần nhất với sổ địa chỉ chính chủ. Kết quả chỉ có khi khớp duy nhất. DTO `null` yêu cầu khách tự chọn. [Quyết định hiện hành](integration/decisions-15-12-luong.md)

### Tạo request trong Postman

1. Tạo folder **Địa chỉ nhận hàng** trong Collection hiện có. Dùng `{{base_url}}` trỏ tới PHP server kết nối MySQL thử. Dùng cùng hostname cho Auth và địa chỉ để chia sẻ cookie jar. Thao tác thêm request và giữ cookie dùng quy trình trong [hướng dẫn Postman Auth](Auth_Operations.md#thêm-request-tài-khoản-cá-nhân-vào-collection-postman).
2. Chạy `GET {{base_url}}/api/xac-thuc.php?action=thong-tin-ca-nhan` để lấy CSRF phiên khách. Dùng token đó khi login tài khoản thử `VT01`. Sau login, lưu `csrf_token` mới vào biến cục bộ `csrf_token`. Các POST dưới đây dùng header `X-CSRF-Token: {{csrf_token}}`.
3. Thêm từng request theo bảng. Với hai request có JSON, chọn **Body → raw → JSON** và dán body mẫu ở trên. Sau lần `Create` đầu, lưu nguyên chuỗi `data.Ma_DC` vào biến `address_id`. Chạy `Create` thêm một lần với địa chỉ khác và lưu mã mới vào `other_address_id` để kiểm chuyển mặc định.

| Tên request | Method và URL | Body và cách kiểm |
|---|---|---|
| List | `GET {{base_url}}/api/dia-chi.php?action=danh-sach` | Body trống. Kiểm `200`, danh sách có địa chỉ vừa thêm sau khi chạy lại. |
| Create | `POST {{base_url}}/api/dia-chi.php?action=them` | Body mẫu. Kiểm `201`, địa chỉ đầu có `Mac_Dinh: true`. Bỏ trường `ward` để kiểm `400`. |
| Detail | `GET {{base_url}}/api/dia-chi.php?action=chi-tiet&id={{address_id}}` | Body trống. Kiểm `200` và `data.Ma_DC` đúng. |
| Update | `POST {{base_url}}/api/dia-chi.php?action=cap-nhat&id={{address_id}}` | Body mẫu với `address` mới. Kiểm `200`, rồi gọi `Detail` để đối chiếu. |
| Set default | `POST {{base_url}}/api/dia-chi.php?action=dat-mac-dinh&id={{address_id}}` | Body trống. Kiểm `200` và `Mac_Dinh: true`. Đổi `id` sang `{{other_address_id}}` và gọi lại. `List` phải có đúng một địa chỉ mặc định. |
| Delete | `POST {{base_url}}/api/dia-chi.php?action=xoa&id={{address_id}}` | Body trống. Kiểm `200`, `data: null`, rồi `Detail` trả `404`. |

4. Bỏ hoặc đổi CSRF của POST để kiểm `403`. Đăng xuất rồi gọi `List` để kiểm `401`. Đăng nhập bằng tài khoản thử khác và dùng mã địa chỉ của tài khoản trước để kiểm `404`. Với tài khoản thử vai trò nhân viên, `List` trả `403`.

### Bàn giao Frontend

Mỹ dùng `P.api` với các path trên. Khi lưu hoặc xóa thành công, tải lại `List` để cập nhật danh sách và nhãn mặc định của mọi địa chỉ. Render trạng thái mặc định theo `Mac_Dinh` do API trả về. Khi 400, hiển thị `message` và giữ dữ liệu người dùng nhập. Khi 404, tải lại danh sách. Khi 401, đưa người dùng về luồng đăng nhập. Khi 403 do CSRF, dùng bootstrap hợp lệ hoặc tải lại trang theo quy ước tích hợp.

### Kết quả kiểm thử Backend ngày 12/12/2026

Kiểm thử HTTP bằng PHP 8.2.12 và MySQL 8.4.11 riêng trên loopback. Bản thử nạp `database/01_Tables.sql` V3, SHA-256 `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`. Dữ liệu và phiên thử được dọn sau khi chạy.

| Ca | Kết quả |
|---|---|
| Danh sách rỗng, thêm hợp lệ, danh sách theo chủ và xem chi tiết | PASS. `201` khi thêm, `200` khi đọc, DTO đúng kiểu. |
| Thêm thiếu/sai dữ liệu và yêu cầu sai định dạng | PASS. `400` cho lỗi JSON, trường bắt buộc, độ dài, SĐT, loại địa chỉ, ID và trường ngoài hợp đồng. |
| Cập nhật và xóa | PASS. Cập nhật trả dữ liệu đã lưu. Xóa trả `200` rồi đọc lại trả `404`. |
| Địa chỉ đầu tiên, đặt/chuyển mặc định, xóa địa chỉ mặc định | PASS theo hành vi hiện tại. Thêm lần đầu tạo cờ `false`. Lệnh đặt mặc định trả `200`. Xóa địa chỉ mặc định giữ nguyên cờ của các địa chỉ còn lại. |
| Hai request đồng thời của cùng khách hàng | PASS. Hai PHP server dùng hai phiên riêng và nhắm hai địa chỉ khác nhau. `performance_schema` ghi nhận cả hai đang chờ khóa trên `Khach_Hang`. Sau khi nhả khóa, cả hai trả `200` và DB còn đúng một địa chỉ mặc định. |
| Truy cập của khách hàng khác, khách chưa đăng nhập, nhân viên và khách thiếu hồ sơ | PASS. Lần lượt nhận `404`, `401`, `403` và `403` với yêu cầu đã qua bước CSRF khi cần. |
| Thiếu hoặc sai CSRF | PASS. Tất cả POST thay đổi dữ liệu trả `403`. |
| Rollback | PASS. Trigger trên DB thử buộc lỗi sau khi đã hạ cờ mặc định cũ, tại bước nâng cờ mới. API trả `500`, DB giữ nguyên cờ mặc định trước giao dịch. |
| ID gần giới hạn `BIGINT UNSIGNED` | PASS. Hai ID liền kề bên trên giới hạn số nguyên PHP đọc và ghi đúng từng địa chỉ. |
| Bộ request địa chỉ trong Postman và giao diện | NOT TESTED. Các ca trên chạy bằng HTTP client cục bộ. |

## Hồ sơ thú cưng

Backend hồ sơ và quyền sở hữu do Lương phụ trách. Mỹ phụ trách màn khách và Minh cung cấp lịch sử dịch vụ theo Excel hàng 8. API dưới đây chạy trên `BE/luong`, nền `7b16000`, với schema V3.

### Endpoint và quyền truy cập

Base path `/api/thu-cung.php`. Mỗi action yêu cầu cookie `pawnest_session` của khách hàng `VT01` có hồ sơ `Khach_Hang` liên kết. Backend lấy `Ma_KH` từ Session và truy vấn theo chủ sở hữu. Mọi POST cần `X-CSRF-Token` của cùng phiên. Body JSON dùng `Content-Type: application/json`.

| Method và query | Body | Thành công |
|---|---|---|
| `GET ?action=danh-sach` | — | `200`, `data` là mảng hồ sơ hoạt động, mới nhất trước. Mảng rỗng là `[]`. |
| `GET ?action=ngung-hoat-dong` | — | `200`, mảng hồ sơ ngừng hoạt động đủ điều kiện khôi phục tại thời điểm đọc. |
| `GET ?action=chi-tiet&id=<Ma_TC>` | — | `200`, `data` là hồ sơ hoạt động thuộc phiên. |
| `POST ?action=them` | Dữ liệu tạo hồ sơ | `201`, `data` là hồ sơ vừa lưu và đang hoạt động. |
| `POST ?action=cap-nhat&id=<Ma_TC>` | Một hoặc nhiều trường hồ sơ | `200`, `data` là hồ sơ đã cập nhật. |
| `POST ?action=xoa&id=<Ma_TC>` | Bỏ trống hoặc `{}` | `200`, `data: null`. Xóa cứng hồ sơ chưa có lịch, hoặc ẩn hồ sơ có lịch đã đóng. Gọi lại sau xóa cứng trả `404`. |
| `POST ?action=khoi-phuc&id=<Ma_TC>` | Bỏ trống hoặc `{}` | `200`, DTO hồ sơ với `Dang_Hoat_Dong: true`. |

`id` dùng nguyên chuỗi `data.Ma_TC`, dài 1–20 ký tự, không chứa khoảng trắng hoặc ký tự điều khiển ASCII. Backend sinh mã `TC` và 18 ký tự hex theo mẫu mã `TK`/`KH` hiện có. API vẫn đọc được mã cũ như `TC01`. Các trường hệ thống như `Ma_TC`, `Ma_KH` và `Dang_Hoat_Dong` chỉ do Backend quản lý. Body chứa trường ngoài bảng dưới đây trả `400`.

### Dữ liệu gửi và validation

Backend trim khoảng trắng viền của các giá trị chuỗi. Khi tạo, các trường tùy chọn bỏ qua sẽ là `null`. Khi cập nhật cần gửi ít nhất một trường. Trường bỏ qua giữ nguyên, trường tùy chọn gửi `null` sẽ được xóa giá trị.

| Request | Trường trong `data` | Kiểu và điều kiện |
|---|---|---|
| `name` | `Ten_TC` | String 1–100 ký tự. Bắt buộc khi tạo. |
| `species` | `Loai` | String `Chó` hoặc `Mèo` theo luồng hiện có. Bắt buộc khi tạo. |
| `breed` | `Giong` | String 1–100 ký tự hoặc `null`. |
| `sex` | `Gioi_Tinh` | String 1–15 ký tự hoặc `null`. Danh mục cố định còn PENDING. |
| `birth_date` | `Ngay_Sinh` | String `YYYY-MM-DD` hoặc `null`. Phải là ngày có thật, từ `1000-01-01` đến ngày hiện tại tính theo giờ Việt Nam. |
| `weight_kg` | `Can_Nang_Kg` | Chuỗi thập phân hoặc `null`. Giá trị từ `0.01` đến `9999.99`, tối đa 4 chữ số phần nguyên và 2 chữ số phần lẻ. Dùng dấu chấm. Response chuẩn hóa hai chữ số phần lẻ. |
| `health_notes` | `Ghi_Chu_Suc_Khoe` | String tối đa 65.535 byte UTF-8 hoặc `null`. |

`Duong_Dan_Anh` là đường dẫn đã lưu hoặc `null` và chỉ đọc trong API này. FE dùng ảnh mặc định theo loài khi chưa có ảnh dùng được. Ví dụ ảnh cũ có thể là đường dẫn tài nguyên có sẵn. Dùng [API ảnh](#ảnh-thú-cưng-sản-phẩm-và-sku) để cập nhật, với kiểm tra chủ sở hữu.

### Response mẫu

`201` sau khi tạo.

```json
{
  "success": true,
  "message": "Đã thêm hồ sơ thú cưng.",
  "data": {
    "Ma_TC": "TC0123456789abcdef01",
    "Ten_TC": "Bông",
    "Loai": "Chó",
    "Giong": "Poodle",
    "Gioi_Tinh": "Cái",
    "Ngay_Sinh": "2024-02-29",
    "Can_Nang_Kg": "3.25",
    "Ghi_Chu_Suc_Khoe": "Dị ứng thức ăn có gà.",
    "Duong_Dan_Anh": null,
    "Dang_Hoat_Dong": true
  },
  "csrf_token": "<CSRF của phiên>"
}
```

`409` khi yêu cầu ngừng hoạt động hồ sơ có dữ liệu đặt lịch.

```json
{
  "success": false,
  "message": "Thú cưng đã có dữ liệu đặt lịch. Không thể ngừng hoạt động hồ sơ.",
  "data": null,
  "csrf_token": "<CSRF của phiên>"
}
```

| HTTP | Trường hợp |
|---|---|
| `400` | JSON hoặc ID sai dạng, trường thiếu/sai, `cap-nhat` rỗng hoặc body chứa trường ngoài hợp đồng. |
| `401` | Phiên vắng hoặc hết hiệu lực. POST đến bước kiểm phiên sau khi qua CSRF. |
| `403` | Thiếu hoặc sai CSRF, sai vai trò hoặc thiếu hồ sơ khách hàng. |
| `404` | Action lạ, ID không tồn tại/thuộc khách hàng khác, hoặc đọc/sửa hồ sơ đã ngừng hoạt động. |
| `405` | Sai HTTP method, kèm header `Allow`. |
| `409` | Còn lịch mở, phân công chăm sóc mở, thú đang lưu trú/chăm sóc hoặc có xung đột ghi. |
| `500` | Lỗi ngoài dự kiến, trả thông báo chung. Giao dịch chưa hoàn tất được rollback. |

### Xử lý ngừng hoạt động

`xoa` và `khoi-phuc` khóa dòng `Thu_Cung` của chủ phiên bằng `timThuCungCuaKhachHang($maKH, $maTC, true)`. API kiểm trạng thái lịch, chi tiết Grooming/phòng và phân công chăm sóc. Trạng thái đang thực hiện, đang lưu trú hoặc phân công mở luôn chặn thao tác. Chờ xác nhận/giữ chỗ chặn khi lịch cha còn mở. Khôi phục kiểm lại cùng điều kiện và giữ lịch sử. Trong giao dịch tạo lịch, Minh cần đọc/khóa cùng hàng và xác minh `Dang_Hoat_Dong` trước khi ghi chi tiết.

### Tạo request Postman cho hồ sơ thú cưng

Tạo folder **Hồ sơ thú cưng** trong Collection hiện có. Chọn một Environment thử, đặt `base_url` thành ví dụ `http://localhost:8000`, `pet_login` thành email hoặc SĐT của khách thử A, và tạo các biến `pets_csrf`, `pet_id`. Tạo secret `pawnest-pet-test-password` cho khách thử trong Postman Vault. Giữ các giá trị thử cục bộ. Dùng cùng hostname và cookie jar cho Auth và Hồ sơ thú cưng. [Biến Postman](https://learning.postman.com/docs/use/send-requests/variables/variables) · [Cookie manager](https://learning.postman.com/docs/use/send-requests/response-data/cookies)

Mọi request dùng `Accept: application/json`. Mọi POST dùng `X-CSRF-Token: {{pets_csrf}}`. `Login`, `Create` và `Update` dùng **Body → raw → JSON** và `Content-Type: application/json`.

| Tên request | Method và URL | Body | Mong đợi |
|---|---|---|---|
| Me | `GET {{base_url}}/api/xac-thuc.php?action=thong-tin-ca-nhan` | Trống | `401` và `csrf_token` khi là phiên khách. |
| Login | `POST {{base_url}}/api/xac-thuc.php?action=dang-nhap` | JSON Login bên dưới | `200` và CSRF mới. |
| List | `GET {{base_url}}/api/thu-cung.php?action=danh-sach` | Trống | `200`, `data: []` cho khách thử chưa có hồ sơ. |
| Create | `POST {{base_url}}/api/thu-cung.php?action=them` | JSON Create bên dưới | `201` và `data.Ma_TC` kiểu string. |
| Detail | `GET {{base_url}}/api/thu-cung.php?action=chi-tiet&id={{pet_id}}` | Trống | `200` cho chủ sở hữu. |
| Update | `POST {{base_url}}/api/thu-cung.php?action=cap-nhat&id={{pet_id}}` | JSON Update bên dưới | `200`, trả hồ sơ đã cập nhật. |
| Delete | `POST {{base_url}}/api/thu-cung.php?action=xoa&id={{pet_id}}` | Trống hoặc `{}` | `200` cho hồ sơ đủ điều kiện, `409` cho hồ sơ còn lịch mở. |
| Inactive | `GET {{base_url}}/api/thu-cung.php?action=ngung-hoat-dong` | Trống | `200`, lấy mã hồ sơ ẩn để khôi phục. |
| Restore | `POST {{base_url}}/api/thu-cung.php?action=khoi-phuc&id={{pet_id}}` | `{}` | `200`, hồ sơ hoạt động trở lại. |
| Logout | `POST {{base_url}}/api/xac-thuc.php?action=dang-xuat` | Trống | `200`, cookie hết hiệu lực. |

**Login**

```json
{
  "identifier": "{{pet_login}}",
  "password": "{{vault:pawnest-pet-test-password}}"
}
```

**Create**

```json
{
  "name": "Bông",
  "species": "Chó",
  "breed": "Poodle",
  "sex": "Cái",
  "birth_date": "2024-02-29",
  "weight_kg": "3.25",
  "health_notes": "Dị ứng thức ăn có gà."
}
```

**Update**

```json
{
  "name": "Bông Mới",
  "species": "Chó",
  "breed": "Poodle",
  "sex": "Cái",
  "birth_date": "2024-02-29",
  "weight_kg": "3.40",
  "health_notes": null
}
```

Trong **Scripts → Post-response** của `Me`, `Login` và `Logout`, lưu hoặc xóa CSRF theo envelope. [API biến trong script](https://learning.postman.com/docs/tests-and-scripts/write-scripts/postman-sandbox-reference/pm-variables) · [API response trong script](https://learning.postman.com/docs/tests-and-scripts/write-scripts/postman-sandbox-reference/pm-response)

```javascript
const body = pm.response.json();
if (typeof body.csrf_token === "string") {
  pm.environment.set("pets_csrf", body.csrf_token);
} else if (pm.response.code === 200 && body.success === true && body.csrf_token === null) {
  pm.environment.unset("pets_csrf");
}
```

Trong **Scripts → Post-response** của `Create`, lưu mã chỉ khi tạo thành công.

```javascript
const body = pm.response.json();
if (pm.response.code === 201 && body.success === true && typeof body.data?.Ma_TC === "string") {
  pm.environment.set("pet_id", body.data.Ma_TC);
}
```

1. Chạy `Me` → `Login` với khách A → `List` → `Create` → `Detail` → `Update` → `Detail`. Đối chiếu cân nặng `"3.40"` và ghi chú `null` ở lần đọc cuối. Bỏ `name` khi tạo hoặc thử `weight_kg: "0"` để kiểm `400`. Bỏ header CSRF của một POST để kiểm `403`.
2. Chạy `Logout` rồi `List` để kiểm `401`. Giữ nguyên `pet_id`, đổi `pet_login` và secret sang khách B. Chạy `Me` → `Login` và thử `Detail`, `Update`, `Delete`, mong đợi `404`. Dùng tài khoản nhân viên để kiểm `403` trên `List`.
3. Đăng nhập lại bằng khách A sau `Logout` và `Me`. Xóa hồ sơ vừa tạo, kiểm `200`, `data: null`, `Detail` trả `404` và `List` đã bỏ hồ sơ. Với ID fixture đã gắn lịch Grooming/lưu trú, kiểm `Delete` trả `409` và hồ sơ vẫn đọc được.

### Bàn giao và quyết định còn mở

- **Minh.** Shared Service Contract đề xuất `ThuCungService::lay` và `thuocKhach`. `timThuCungCuaKhachHang($maKH, $maTC, true)` trong Model hiện trả hồ sơ theo cặp `Ma_KH`/`Ma_TC` hoặc `null`. Trong giao dịch booking, dùng cùng PDO, đọc khóa hàng và kiểm `Dang_Hoat_Dong` trước khi ghi chi tiết. Mã khách lấy từ quyền của luồng booking. Dùng `Ma_TC`, `Ten_TC`, `Loai` và `Can_Nang_Kg` từ kết quả. Đối với lịch sử, lookup theo chủ có thể đọc cả hồ sơ ngừng hoạt động. `DatLichService::lichSuTheoThuCung` vẫn là phần bàn giao từ Minh.
- **Mỹ.** Nối màn cá nhân qua `P.api` và dùng nguyên chuỗi `Ma_TC`/`Can_Nang_Kg`. Sau sửa hoặc ngừng, tải lại danh sách. Dùng thông báo `409` khi có lịch và giữ hồ sơ đang hiển thị. Khi thiếu ảnh hợp lệ, dùng ảnh mặc định theo loài.
- **Định.** Luồng chọn thú trong giao diện đặt lịch/lưu trú chỉ dùng hồ sơ đang hoạt động. Phần lịch sử vận hành lấy dữ liệu từ luồng booking và phạm vi quyền tương ứng.
- **PENDING.** Chốt danh mục giới tính và mở rộng loài nếu cần. Upload dùng API ảnh dùng chung. [Quyết định 11–12/12](integration/decisions-11-12.md)

### Kết quả kiểm thử Backend ngày 12/12/2026

Chạy HTTP qua PHP 8.2.12 và MySQL 8.4.11 riêng trên loopback. Fixture dựng từ 20 định nghĩa bảng được chọn trong `database/01_Tables.sql` V3, SHA-256 `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`, cùng ba trigger gốc cho liên kết thú lưu trú, nhật ký và Grooming. Dữ liệu thử được dọn sau khi chạy.

| Ca | Kết quả |
|---|---|
| Danh sách rỗng, tạo hợp lệ và đọc chi tiết | **PASS**. Đúng chủ, mã `TC` do server sinh, DTO đúng kiểu và trạng thái ban đầu là `true`. |
| Thiếu/sai dữ liệu | **PASS**. Lỗi ngày không tồn tại/tương lai, cân nặng âm/0/sai kiểu hoặc vượt giới hạn, loài sai, giới tính quá dài, ID/JSON sai và trường ngoài hợp đồng đều trả `400`. Ngày hôm nay, giá trị cân nặng `9999.99` và ghi chú đúng 65.535 byte được lưu. |
| Cập nhật | **PASS**. Sửa từng trường, đặt `null`, giữ giá trị cũ khi bỏ qua. Đường dẫn ảnh cũ và giá trị loài/giới tính cũ được giữ khi sửa tên. |
| Ngừng hoạt động | **PASS**. Cập nhật cờ thành `false`, giữ dòng DB. `list` bỏ hồ sơ, `detail` và `update` trả `404`. Gọi lại `delete` trả `200`. |
| Có Grooming, lưu trú và dữ liệu chăm sóc | **PASS**. Grooming đã hoàn thành và thú đang lưu trú trả `409`. Chi tiết lịch, phân công và nhật ký giữ nguyên. Trigger lưu trú từ chối gắn thú cưng đã ngừng hoạt động. |
| Session, vai trò, quyền sở hữu và CSRF | **PASS**. `401` khi chưa đăng nhập, `403` khi sai vai trò/thiếu hồ sơ hoặc thiếu/sai CSRF, `404` khi đọc/sửa/ngừng hồ sơ khác chủ. |
| Lookup cho Minh và hồi quy API | **PASS**. Kiểm lookup khóa hàng theo chủ và đọc được cờ inactive nội bộ. Auth đăng ký, login email/SĐT, hồ sơ, đổi mật khẩu, đăng xuất và các action địa chỉ đều qua ca hồi quy. |
| Postman trực tiếp, Frontend, SMTP và tích hợp booking hoàn chỉnh | **NOT TESTED** trong lượt này. Các ca HTTP ở trên chạy bằng client cục bộ và dữ liệu nghiệp vụ fixture. |

## Catalog trang chủ và cửa hàng

Lương phụ trách API sản phẩm/SKU, Mỹ phụ trách trang chủ và cửa hàng, Minh phụ trách chi nhánh/dịch vụ và tồn theo chi nhánh. Phạm vi lấy theo hàng 3, 14 và 15 của sheet Kế hoạch. API đọc Catalog chạy trên `BE/luong`, nền `7b16000`, với schema V3.

### Endpoint và tham số

Ba action là GET công khai dưới `/api/san-pham.php`, dùng `Accept: application/json` và hoạt động với cả khách chưa đăng nhập. GET dùng CSRF theo envelope chung để `P.api` giữ trạng thái phiên cho các POST Auth sau đó. Các action Catalog chỉ đọc database.

| URL | Tham số ngoài `action` | `data` khi HTTP 200 |
|---|---|---|
| `/api/san-pham.php?action=danh-muc` | — | Mảng danh mục theo tên rồi mã. |
| `/api/san-pham.php?action=danh-sach` | `category_id`, `q`, `price`, `sort`, `page`, `page_size` | Object gồm `items` và `pagination`. |
| `/api/san-pham.php?action=chi-tiet&id=SP01` | `id` bắt buộc | Sản phẩm và mảng `skus`. |

| Tham số | Kiểu và giá trị mặc định |
|---|---|
| `id`, `category_id` | String 1–20 ký tự, không có khoảng trắng hoặc ký tự điều khiển ASCII. Bỏ `category_id` để xem mọi danh mục. |
| `q` | String UTF-8 tối đa 150 ký tự sau trim. Mặc định rỗng. Tìm chuỗi con theo collation của DB. `%`, `_` và `!` được tìm như ký tự thường. |
| `price` | Bỏ qua để lấy mọi giá. `low` dưới `200000`, `mid` từ `200000` đến `400000` gồm hai đầu, `high` trên `400000`. Xét theo `Gia_Ban_Tu`. |
| `sort` | `name` mặc định (tên A–Z), `asc` (giá tăng) hoặc `desc` (giá giảm). Giá dùng `Gia_Ban_Tu`. Khi bằng nhau, dùng `Ma_SP` tăng dần. |
| `page` | Số nguyên thập phân từ 1 đến 10000, mặc định 1. |
| `page_size` | Số nguyên thập phân từ 1 đến 100, mặc định 20. |

Tham số ngoài hợp đồng hoặc sai dạng trả `400`. Action lạ và sản phẩm không hiển thị trả `404`. Sai phương thức trả `405` kèm `Allow: GET`. Lỗi ngoài dự kiến trả `500` với thông báo chung. Các lỗi trả `success: false`, `data: null`. `csrf_token` có thể `null` nếu bị từ chối trước khi mở Session.

### Trạng thái, ảnh và giá bán

- Sản phẩm công khai có `Trang_Thai = 'Hoạt Động'`, loại `Bán Hàng` hoặc `Cả Hai` và ít nhất một SKU `Hoạt Động`. SKU ngừng hoạt động bị loại khỏi chi tiết và khoảng giá. Chi tiết sản phẩm không tồn tại hoặc bị ẩn có cùng `404`.
- `Danh_Muc_San_Pham` là danh mục phẳng. Schema V3 không có trạng thái riêng hoặc cột cha/con. API danh mục chỉ lấy danh mục có sản phẩm đủ điều kiện công khai. Danh mục rỗng hoặc chỉ có sản phẩm nội bộ không xuất hiện trong danh sách. Lọc theo mã hợp lệ nhưng không khớp sản phẩm trả `200` với `items: []`.
- Giá lấy từ `Phien_Ban_SP.Gia_Ban` kiểu `DECIMAL(15,2)`. JSON trả string có hai chữ số thập phân, gồm `Gia_Ban_Tu`/`Gia_Ban_Den` từ min/max SKU đang hoạt động và `Gia_Ban` của SKU được chọn. FE dùng giá SKU khi chọn biến thể. Các field giá vốn và biên lợi nhuận là dữ liệu nội bộ.
- `Duong_Dan_Anh` ở sản phẩm và SKU là string hoặc `null` theo DB. `Kich_Thuoc`, `Mau_Sac`, `Mo_Ta` cũng có thể `null`. ID và các trường văn bản khác trong ví dụ là string. Catalog không cấp thông tin tồn khả dụng. Trạng thái công khai và giá bán độc lập với tồn theo chi nhánh.

### Response mẫu

`200 categories`

```json
{
  "success": true,
  "message": "Đã tải danh mục sản phẩm.",
  "data": [{"Ma_DM_SP":"DMSP01","Ten_DM_SP":"Đồ dùng","Mo_Ta":"Dụng cụ cho thú cưng."}],
  "csrf_token": "<CSRF của phiên>"
}
```

`200 list`. `page`, `page_size`, `total_items`, `total_pages` là số nguyên. `total_items` đếm sản phẩm sau lọc, không đếm SKU. Nếu trang vượt kết quả, `items` rỗng và tổng vẫn giữ đúng. `total_pages` bằng 0 nếu không có kết quả.

```json
{
  "success": true,
  "message": "Đã tải danh sách sản phẩm.",
  "data": {
    "items": [{
      "Ma_SP":"SP01", "Ten_SP":"Bát sứ", "Ma_DM_SP":"DMSP01", "Ten_DM_SP":"Đồ dùng",
      "Don_Vi_Tinh":"Cái", "Duong_Dan_Anh":"/media/bat-su.webp",
      "Gia_Ban_Tu":"199999.99", "Gia_Ban_Den":"249999.99"
    }],
    "pagination":{"page":1,"page_size":20,"total_items":1,"total_pages":1}
  },
  "csrf_token": "<CSRF của phiên>"
}
```

`200 detail`. `skus` sắp theo `Ma_SKU`.

```json
{
  "success": true,
  "message": "Đã tải chi tiết sản phẩm.",
  "data": {
    "Ma_SP":"SP01", "Ten_SP":"Bát sứ", "Ma_DM_SP":"DMSP01", "Ten_DM_SP":"Đồ dùng",
    "Don_Vi_Tinh":"Cái", "Duong_Dan_Anh":"/media/bat-su.webp", "Mo_Ta":"Bát sứ dùng hằng ngày.",
    "Gia_Ban_Tu":"199999.99", "Gia_Ban_Den":"249999.99",
    "skus":[
      {"Ma_SKU":"SKU01A","Ten_Phan_Loai":"Cỡ nhỏ","Kich_Thuoc":"S","Mau_Sac":"Trắng","Gia_Ban":"199999.99","Duong_Dan_Anh":"/media/bat-su-s.webp"},
      {"Ma_SKU":"SKU01B","Ten_Phan_Loai":"Cỡ lớn","Kich_Thuoc":"L","Mau_Sac":null,"Gia_Ban":"249999.99","Duong_Dan_Anh":null}
    ]
  },
  "csrf_token": "<CSRF của phiên>"
}
```

`404 detail`

```json
{"success":false,"message":"Không tìm thấy sản phẩm.","data":null,"csrf_token":"<CSRF của phiên>"}
```

### Bàn giao tích hợp

- **Mỹ.** Dùng `P.api('api/san-pham.php?action=danh-muc')` để tạo bộ lọc. Dùng `P.api('api/san-pham.php?' + new URLSearchParams({action:'danh-sach',category_id:'DMSP01',page:'1',page_size:'20'}))` cho cửa hàng và `page_size=4` cho danh sách ngắn trên trang chủ. Dùng mã DB từ `data.items` để gọi `chi-tiet`. Cập nhật card ảnh, danh mục, tên và khoảng giá. Khi chọn SKU lấy giá và ảnh SKU, có thể hiển thị ảnh sản phẩm nếu ảnh SKU thiếu. Giữ tiền dạng chuỗi ở lớp dữ liệu. Tồn chi nhánh chờ nguồn của Minh.
- **Minh.** Hợp đồng hiện có đề xuất `KhoService::tonKho(string $branchId, string $sku): ?array` và `duTon(string $branchId, string $sku, string $quantity): bool`. Trên nhánh này chưa có implementation. Cần chốt DTO công khai theo SKU/CN, cách trả hàng thiếu row hoặc kho ngừng hoạt động và lỗi trước khi nối, dùng `SL_Kha_Dung` theo chi nhánh đã xác thực và loại giá vốn khỏi DTO khách. [Shared Service Contract](../.agents/skills/pawnest-development/references/service-contract.md#khoservice)
- **Định.** Model `SanPham.php` đọc được cột và quan hệ dùng chung cho công việc quản trị. Truy vấn quản trị cần hợp đồng và quyền riêng vì còn phải xem bản ghi ngừng hoạt động và vật tư.
- **PENDING.** Nguồn tồn chi nhánh và tích hợp FE. Nhãn loài, thương hiệu, cấp danh mục, đề xuất, nổi bật/bán chạy đều thiếu dữ liệu hoặc quy tắc tương ứng trong schema hiện tại. Các tab hoặc nhãn demo cần chốt với FE trước khi nối.

### Kịch bản Postman

Dùng `base_url=http://localhost:8000` trỏ tới PHP kết nối MySQL thử. Mọi request dưới đây dùng GET, `Accept: application/json` và body trống. Chạy theo thứ tự và thay các mã mẫu bằng ID thực trả về từ bước trước.

1. `{{base_url}}/api/san-pham.php?action=danh-muc` khi chưa đăng nhập. Kiểm `200` và lấy `Ma_DM_SP`.
2. `{{base_url}}/api/san-pham.php?action=danh-sach&category_id=DMSP01&page=1&page_size=2&sort=asc`. Kiểm `200`, không trùng sản phẩm và tổng sau lọc. Lấy một `Ma_SP` và gọi lại với `page=2` để so thứ tự.
3. `{{base_url}}/api/san-pham.php?action=chi-tiet&id=SP01`. Kiểm `200`, SKU hoạt động, giá chuỗi, ảnh và mô tả. Thử mã fixture đã ngừng hoạt động và `id=SP_MISSING` để kiểm `404`.
4. `{{base_url}}/api/san-pham.php?action=danh-sach&q=bat&price=low` để thử tìm kiếm và khoảng giá. Dùng `q=__no_match__` để kiểm `items: []`.
5. `{{base_url}}/api/san-pham.php?action=danh-sach&page=0&page_size=101` trả `400`. Gọi POST tới `{{base_url}}/api/san-pham.php?action=danh-sach` để kiểm `405` và `Allow: GET`.

### Kết quả HTTP ngày 12/12/2026

PHP 8.2.12 và MySQL 8.4.11 biệt lập trên loopback. Dựng fixture bằng DDL chọn lọc từ `database/01_Tables.sql` V3, SHA-256 `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`. Tài khoản kết nối chỉ có quyền SELECT trên các bảng Catalog và thiếu quyền truy cập `Kho`/`Ton_Kho`. Dữ liệu thử được dọn sau khi chạy.

| Ca | Kết quả |
|---|---|
| GET công khai, dữ liệu rỗng, danh mục, danh sách và chi tiết | **PASS**. Khách nhận `200`. Danh mục chỉ có sản phẩm công khai, `404` với mã vắng hoặc không hiển thị. |
| Trạng thái và nhiều SKU | **PASS**. Lọc đúng sản phẩm ngừng hoạt động, vật tư, sản phẩm không có SKU hoạt động và các SKU ngừng hoạt động. Mỗi sản phẩm xuất hiện một lần trong danh sách. |
| Giá, ảnh và dữ liệu nội bộ | **PASS**. Giá chính xác tới `"9999999999999.99"`, giữ `"0.00"`. Ảnh và thuộc tính đúng cấp. DTO chỉ có các field công khai và Catalog chạy khi bị từ chối quyền đọc tồn kho. |
| Tìm, lọc, sắp xếp, phân trang | **PASS**. Từ khóa Việt và ký tự `%`, `_`, `!`; lọc kết hợp; giá biên; sắp xếp ổn định khi bằng giá/tên; tổng đúng cả khi trang rỗng. |
| Tham số, phương thức và số truy vấn | **PASS**. Kiểm lỗi kiểm tra input, `404`, `405` và `Allow: GET`. Đo một SELECT mỗi action, không có truy vấn lặp theo sản phẩm/SKU. |
| Hồi quy Auth | **PASS**. Catalog giữ CSRF của phiên trước và sau login. Đăng ký, login, `me` và logout vẫn chạy qua HTTP. |
| Postman thủ công, FE và tồn theo chi nhánh | **NOT TESTED** trong lượt này. Nghiệm thu thủ công đang tạm hoãn, API tồn thuộc dependency của Minh. |

### Phần việc còn lại của kế hoạch 11/12

Hàng 3 đã có dữ liệu đọc Catalog phía Lương. Phần trang chủ còn nối FE, chi nhánh và dịch vụ phía Minh. Hàng 7–8 còn nghiệm thu Postman thủ công theo yêu cầu tạm hoãn. Hàng 9 còn tích hợp layout/menu và đăng ký route vận hành sau khi chốt quyền. Tồn kho theo SKU/chi nhánh và quản trị danh mục/sản phẩm/SKU thuộc các hàng 15–16 của kế hoạch 12/12.

## Quản lý tài khoản và hồ sơ nhân viên

Lương phụ trách Backend, Định phụ trách màn quản trị theo Excel hàng 10–11. Hai đối tượng dùng chung `/api/nhan-vien.php` vì `Nhan_Vien.Ma_TK` liên kết 1–1 với tài khoản và tạo mới cần cùng giao dịch. `id` trong API này là `Ma_NV`, chuỗi 1–20 ký tự. POST dùng `Content-Type: application/json` và `X-CSRF-Token` của cookie `pawnest_session`. Xem [ma trận vai trò và giới hạn](PhanQuyen.md#api-quản-lý-tài-khoản-và-hồ-sơ-nhân-viên).

| Method và URL | Body / query | Thành công |
|---|---|---|
| `GET /api/nhan-vien.php?action=danh-sach` | Query bên dưới. | `200`, `data.items` và `data.pagination`. |
| `GET /api/nhan-vien.php?action=chi-tiet&id=NV01` | — | `200`, chi tiết hợp nhất tài khoản và hồ sơ. |
| `POST /api/nhan-vien.php?action=them` | Liên hệ, `delivery`, vai trò, chi nhánh và hồ sơ tùy chọn. | `201`, chi tiết đã tạo và kết quả cấp thông tin đăng nhập. |
| `POST /api/nhan-vien.php?action=cap-nhat-tai-khoan&id=NV01` | `name`, `email`, `phone`. | `200`, chi tiết đã lưu. |
| `POST /api/nhan-vien.php?action=cap-nhat-ho-so&id=NV01` | Ít nhất một trường hồ sơ trong bảng validation. | `200`, chi tiết đã lưu. |
| `POST /api/nhan-vien.php?action=doi-vai-tro&id=NV01` | `role`. | `200`, chi tiết với vai trò hiện tại. |
| `POST /api/nhan-vien.php?action=cap-nhat-trang-thai&id=NV01` | `status` là `Khóa` hoặc `Hoạt Động`. | `200`, chi tiết với trạng thái hiện tại. |
| `POST /api/nhan-vien.php?action=chuyen-chi-nhanh&id=NV01` | `{"branch_id":"CN02"}` | `200`, chi tiết với chi nhánh mới. VT06 chuyển VT02–VT04 đủ điều kiện giữa hai CN hoạt động. |

`danh-sach` nhận `q` tìm họ tên, email hoặc SĐT, tối đa 150 ký tự sau trim, mặc định rỗng. Các ký tự `%`, `_`, `!` được tìm như ký tự thường. Có thể lọc `role` (`VT02`–`VT05`), `branch_id`, `status` (`Hoạt Động`, `Khóa`) và `work_status` (`Đang Làm Việc`, `Nghỉ Việc`). `page` từ 1 đến 10000, mặc định 1. `page_size` từ 1 đến 100, mặc định 20. Danh sách sắp họ tên rồi mã nhân viên. Khi trang vượt kết quả, `items: []` và số tổng vẫn giữ đúng. Chi nhánh của `VT05` luôn lấy từ Session. Yêu cầu lọc chi nhánh khác trả 403.

### Trường dữ liệu và phạm vi ghi

| Field | Kiểu và validation |
|---|---|
| `name`, `email`, `phone` | Bắt buộc trên `them` và `cap-nhat-tai-khoan`. Tên 1–100 ký tự. Email hợp lệ tối đa 254 byte. SĐT 10 chữ số bắt đầu bằng `0`. |
| `delivery` | Bắt buộc trên `them`, nhận `"show"` hoặc `"email"`. Backend sinh và băm mật khẩu riêng. |
| `role` | Bắt buộc trên `them` và `doi-vai-tro`. Khi tạo chỉ cấp `VT02`–`VT04`. `doi-vai-tro` dành cho `VT06`, đổi trong nhóm vận hành hoặc lên `VT05` khi đủ điều kiện. |
| `branch_id` | Bắt buộc cho `chuyen-chi-nhanh` và khi `VT06` tạo nhân viên. Khi `VT05` tạo nhân viên có thể bỏ trường để dùng CN của phiên. |
| `hire_date`, `birth_date` | Tùy chọn, ngày có thật dạng `YYYY-MM-DD` hoặc `null`. Ngày sinh không vượt ngày hiện tại theo giờ Việt Nam hoặc ngày vào làm. |
| `address`, `notes` | Tùy chọn string hoặc `null`, lần lượt tối đa 255 ký tự và 65.535 byte. |
| `national_id` | Tùy chọn khi tạo, string đúng 12 chữ số hoặc `null`. Backend kiểm UNIQUE theo schema. |

`cap-nhat-ho-so` cập nhật ngày vào làm, ngày sinh, địa chỉ và ghi chú được gửi. `null` xóa giá trị tùy chọn. Họ tên, email và SĐT thuộc `Tai_Khoan`. `chuyen-chi-nhanh` kiểm trạng thái hai chi nhánh, tài khoản và công việc mở, rồi đổi chi nhánh hồ sơ và tăng phiên bản tài khoản trong cùng giao dịch. Phiên và token reset nội bộ cũ hết hiệu lực. Chứng từ giữ chi nhánh gốc.

### Response và HTTP status

Ví dụ `201` với `delivery: "show"`. `danh-sach` có `items` và `pagination`. GET `chi-tiet` trong phạm vi quản lý trả thêm `CCCD` (string hoặc null) và `Luong_Co_Ban` (chuỗi DECIMAL). `them` với `delivery: "email"` trả `delivery_status: "sent"` hoặc `"not_sent"` và bỏ trường `initial_password`. Khi nhận `not_sent`, hồ sơ đã tồn tại. Dùng luồng quên mật khẩu để gửi lại theo quota. Link dùng HMAC và TTL 15 phút, gửi sau COMMIT. Chỉ `them` với `show` có `initial_password`.

```json
{
  "success": true,
  "message": "Đã tạo tài khoản và hồ sơ nhân viên.",
  "data": {
    "Ma_NV": "NV001122334455667788", "Ma_TK": "TK001122334455667788",
    "Ma_CN": "CN01", "Ten_CN": "PawNest Thảo Điền", "Ho_Ten": "Nguyễn An",
    "Email": "staff-an@example.test", "SDT": "0900000109", "Ma_VT": "VT02", "Ten_VT": "Nhân viên lễ tân",
    "Trang_Thai_Tai_Khoan": "Hoạt Động", "Trang_Thai_Lam_Viec": "Đang Làm Việc",
    "Ngay_Vao_Lam": "2026-12-01", "Ngay_Sinh": "2000-02-29", "Dia_Chi": null,
    "Ghi_Chu": null, "Ngay_Nghi_Viec": null,
    "delivery": "show", "delivery_status": "shown", "initial_password": "<32 ký tự hex>"
  },
  "csrf_token": "<CSRF của phiên quản lý>"
}
```

| HTTP | Điều kiện |
|---|---|
| `400` | Query/body sai dạng, thiếu/sai trường, vai trò lạ hoặc chi nhánh tạo mới không tồn tại/đã ngừng. |
| `401` | Thiếu phiên hoặc phiên đã bị thu hồi. POST kiểm CSRF trước khi kiểm phiên. |
| `403` | Sai CSRF/role, sai phạm vi chi nhánh hoặc thao tác bị chặn theo ma trận. |
| `404` | Action, mã hồ sơ không tồn tại hoặc vai trò của hồ sơ nằm ngoài nhóm mục tiêu cho phép. |
| `405` | Sai method, có `Allow`. |
| `409` | Trùng email/SĐT/CCCD, còn công việc, chi nhánh có quản lý khi nâng lên `VT05`, không đủ điều kiện mở khóa/đổi role hoặc xung đột khóa MySQL. |
| `500` | Lỗi ngoài dự kiến. Giao dịch chưa hoàn tất được rollback. |

Ví dụ xung đột khi còn công việc.

```json
{"success":false,"message":"Nhân viên còn công việc chưa hoàn tất. Cần bàn giao trước khi khóa.","data":null,"csrf_token":"<CSRF của phiên quản lý>"}
```

### Tạo request Postman

Tạo folder **Tài khoản và hồ sơ nhân viên** trong Collection. Dùng `{{base_url}}` của PHP server nối DB thử, cookie jar chung với Auth, `{{csrf_token}}` lấy từ `thong-tin-ca-nhan` khi là khách rồi cập nhật theo phản hồi `dang-nhap`. Dùng `Accept: application/json` cho mọi request. POST dùng `Content-Type: application/json`, `X-CSRF-Token: {{csrf_token}}` và **Body → raw → JSON**. Dùng `{{employee_id}}` lưu `data.Ma_NV` từ Create.

| Tên request | Method và URL | Body |
|---|---|---|
| List staff | `GET {{base_url}}/api/nhan-vien.php?action=danh-sach&page=1&page_size=10` | Trống |
| Detail staff | `GET {{base_url}}/api/nhan-vien.php?action=chi-tiet&id={{employee_id}}` | Trống |
| Create staff | `POST {{base_url}}/api/nhan-vien.php?action=them` | JSON Create bên dưới |
| Update staff account | `POST {{base_url}}/api/nhan-vien.php?action=cap-nhat-tai-khoan&id={{employee_id}}` | `{"name":"Nguyễn An Mới","email":"staff-an-moi@example.test","phone":"0900000110"}` |
| Update staff profile | `POST {{base_url}}/api/nhan-vien.php?action=cap-nhat-ho-so&id={{employee_id}}` | `{"address":"12 Đường Hoa Mai","notes":null}` |
| Change staff role | `POST {{base_url}}/api/nhan-vien.php?action=doi-vai-tro&id={{employee_id}}` | `{"role":"VT03"}` |
| Lock staff | `POST {{base_url}}/api/nhan-vien.php?action=cap-nhat-trang-thai&id={{employee_id}}` | `{"status":"Khóa"}` |
| Unlock staff | `POST {{base_url}}/api/nhan-vien.php?action=cap-nhat-trang-thai&id={{employee_id}}` | `{"status":"Hoạt Động"}` |
| Transfer staff | `POST {{base_url}}/api/nhan-vien.php?action=chuyen-chi-nhanh&id={{employee_id}}` | `{"branch_id":"{{destination_branch_id}}"}` |

Create dùng `{{branch_id}}` từ fixture CN hoạt động. Trên Postman thử `show` trước. Dùng SMTP thử đã cấu hình để kiểm `email` với một địa chỉ thử.

```json
{
  "name": "Nguyễn An",
  "email": "staff-an@example.test",
  "phone": "0900000109",
  "role": "VT02",
  "branch_id": "{{branch_id}}",
  "delivery": "show",
  "hire_date": "2026-12-01",
  "birth_date": "2000-02-29",
  "national_id": "123456789012"
}
```

1. Login `VT05`, gọi List → Create → Detail → Update account → Update profile. Lặp email, SĐT hoặc CCCD đã dùng để kiểm `409`. Bỏ CSRF của POST để kiểm `403`.
2. Thử List/Detail/POST bằng `VT01`–`VT04` để kiểm `403`, rồi thử `VT05` từ CN khác. Dùng `VT06` xem cả hai CN. `VT05` gọi Change role trả `403`.
3. Giữ phiên riêng của nhân viên thử. Từ phiên `VT06` đổi role, kiểm `thong-tin-ca-nhan` của cookie cũ trả `401` và login mới thấy role mới. Khóa rồi mở ngay và gọi `thong-tin-ca-nhan` từ một cookie cũ chưa từng gọi trong lúc khóa để kiểm `401`. Login khi khóa trả `403`. Dùng fixture có công việc mở để kiểm `409`.

**Bàn giao Định và Mỹ.** Định nối bằng `P.api`, dùng `Ma_NV` cho thao tác, tách nút cập nhật tài khoản, hồ sơ, vai trò và khóa. `409` hiển thị `message` và tải lại dữ liệu trước khi thử lại. Mỹ tiếp tục dùng `thong-tin-ca-nhan` khi cần nhận diện phiên, xử lý `401` bằng đăng nhập lại. Màn vận hành chờ tích hợp FE và route theo tài liệu phân quyền.

### Kết quả HTTP ngày 12/12/2026

PHP 8.2.12 và MySQL 8.4.11 biệt lập trên loopback. DDL chọn lọc từ V3 cùng các bảng phụ thuộc, SHA-256 nguồn `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`. Hai PHP worker gọi HTTP đồng thời bằng phiên riêng. Fixture guard vận hành chạy trên bản sao tạm của router. Dữ liệu thử được dọn sau khi chạy.

| Ca | Kết quả |
|---|---|
| Danh sách/chi tiết và quyền | **PASS**. Đủ sáu vai trò, guest, tìm kiếm, lọc, phân trang, hồ sơ ngoài chi nhánh và trường nhạy cảm. |
| Tạo và cập nhật | **PASS**. Tạo hai dòng liên kết, kiểm dữ liệu, vai trò, chi nhánh, CSRF và body ngoài hợp đồng. Cập nhật tài khoản và hồ sơ đúng trường. Trùng CCCD ở bước tạo hồ sơ rollback tài khoản đã chèn. |
| Tạo đồng thời | **PASS**. Hai worker gửi cùng email, SĐT hoặc CCCD. Mỗi ca một `201`, một `409`. |
| Đổi role và tranh chấp | **PASS**. `VT06` đổi role, role cũ bị thu hồi, chặn tài khoản có lịch chưa hoàn tất. Hai `VT06` cùng đề nghị nâng hai người ở một CN lên `VT05`, cuối cùng chỉ có một `VT05`. |
| Khóa/mở và phiên cũ | **PASS**. Login khi khóa trả `403`. Khóa rồi mở vẫn thu hồi cookie cũ, kể cả cookie chưa gọi API trong lúc khóa. Mở khóa nhân viên nghỉ việc trả `409`. Thay CN hoặc trạng thái làm việc qua fixture làm phiên cũ mất hiệu lực, không đại diện endpoint nghiệp vụ. |
| Hồi quy | **PASS**. Auth khách và nội bộ, đổi/reset mật khẩu bằng token HMAC thử, chặn replay, từ chối token nội bộ trước lần khóa/mở. Hồ sơ cá nhân, địa chỉ, thú cưng, guard vận hành và GET Catalog đã chạy qua HTTP. |
| Postman thủ công, Gmail thật, UI và các endpoint PENDING | **NOT TESTED** trong lượt này. |

### Phần việc còn lại ngày 12/12

Audit và luồng ghi nghỉ việc vẫn chờ. Thay VT05, tiếp nhận lại và chỉnh lương dùng các action bổ sung dưới đây. Catalog sử dụng dữ liệu thật. Hàng 13, 15 và 17–20 do Minh phụ trách. [Trạng thái theo từng quyết định](integration/decisions-11-12.md)

## Quản lý khách hàng vận hành

Lương phụ trách Backend, Định phụ trách màn quản lý theo Excel hàng 12. API đọc áp dụng Use Case **Xem danh sách tài khoản khách hàng**. Quyền theo vai trò và quyết định còn mở nằm trong [phân quyền khách hàng](PhanQuyen.md#api-đọc-khách-hàng-trong-vận-hành).

### Endpoint và phạm vi dữ liệu

| Method và endpoint | `data` khi HTTP 200 |
|---|---|
| `GET /api/khach-hang.php?action=danh-sach` | `items` và `pagination`. |
| `GET /api/khach-hang.php?action=chi-tiet&id=KH01` | Một hồ sơ theo `Ma_KH` trong phạm vi của phiên. |
| `POST /api/khach-hang.php?action=them` | `201`, DTO hồ sơ mới tại quầy. |
| `POST /api/khach-hang.php?action=cap-nhat&id=KH01` | `200`, DTO đã lưu trong phạm vi của phiên. |

Mọi request dùng cookie `pawnest_session` và `Accept: application/json`. Máy chủ lấy danh tính và `Ma_CN` từ Session. `VT02` và `VT05` chỉ thấy khách có bản ghi `Don_Hang` hoặc `Dat_Lich` gắn đúng `Ma_KH` tại CN của họ. Dùng sự tồn tại của bản ghi ở các trạng thái hiện có vì Use Case chưa giới hạn trạng thái giao dịch. Khách có giao dịch ở hai chi nhánh có thể nằm trong phạm vi của cả hai. Đơn POS có `Ma_KH: null` và khách chưa có giao dịch không tạo phạm vi chi nhánh. `VT06` được đọc toàn hệ thống và có thể lọc chi nhánh. Hồ sơ liên kết tài khoản ngoài `VT01` bị loại khỏi kết quả.

POST yêu cầu header `X-CSRF-Token` và JSON object. `VT02`, `VT05`, `VT06` tạo hồ sơ tại quầy với `Ma_TK = NULL`. `name` bắt buộc khi tạo, tối đa 100 ký tự. `phone` gồm 10 chữ số bắt đầu bằng 0. `email` đúng định dạng tối đa 254 byte. `address` tối đa 255 ký tự. `notes` tối đa 65.535 byte. Bốn trường tùy chọn nhận string hoặc `null`. Update là cập nhật một phần. Hồ sơ đã liên kết chỉ nhận `address`, `notes` ở màn vận hành, thay đổi liên hệ đi qua API cá nhân. Gửi trường liên hệ cho hồ sơ liên kết trả `409`. Hồ sơ trùng liên hệ vẫn có mã độc lập. Quyền đọc/sửa của CN đối với khách mới chỉ có sau giao dịch thực tại CN. Các POST dùng cùng DTO đọc theo vai trò.

```json
{"name":"Nguyễn An","phone":"0900000109","email":null,"address":"12 Hoa Mai","notes":null}
```

| Tham số | Áp dụng và validation |
|---|---|
| `id` | Bắt buộc cho `chi-tiet` và `cap-nhat`. `Ma_KH` kiểu string, 1–20 ký tự, không có khoảng trắng hoặc ký tự điều khiển ASCII. |
| `q` | `danh-sach`, Unicode tối đa 254 ký tự sau trim, mặc định rỗng. Tìm chuỗi con theo mã, họ tên, SĐT và email hồ sơ. `VT02` tìm theo mã, tên và SĐT. `%`, `_`, `!` được tìm như ký tự thường. |
| `branch_id` | `danh-sach`, mã CN dạng string 1–20 ký tự. `VT06` dùng để thu hẹp kết quả theo giao dịch. Với `VT02` và `VT05`, bỏ tham số hoặc gửi đúng CN của phiên. CN khác trả `403`. |
| `account` | `danh-sach`, tùy chọn `linked` hoặc `unlinked`, chỉ dành cho `VT05`, `VT06`. `unlinked` là `Khach_Hang.Ma_TK IS NULL`. |
| `sort` | `danh-sach`, `name_asc` mặc định, `name_desc`, `code_asc`, `code_desc`. Khi trùng tên, dùng `Ma_KH` tăng dần. |
| `page`, `page_size` | `danh-sach`, số nguyên thập phân. Mặc định `1` và `20`, giới hạn lần lượt `1–10000` và `1–100`. |

`danh-sach` trả mảng rỗng khi không có bản ghi trong phạm vi hoặc khi trang vượt kết quả. `pagination` có `page`, `page_size`, `total_items`, `total_pages` kiểu số nguyên. Tổng đếm hồ sơ sau lọc. Khách có nhiều giao dịch vẫn xuất hiện một lần.

### DTO và lỗi

`VT05` và `VT06` đọc mã khách, họ tên, SĐT, email hồ sơ, mã tài khoản và trạng thái tài khoản `VT01`. `SDT`, `Email`, `Ma_TK`, `Trang_Thai_Tai_Khoan` có thể là `null`. `VT02` nhận ba field `Ma_KH`, `Ho_Ten`, `SDT` cho cả `danh-sach` và `chi-tiet`. Account hash, credential stamp, ghi chú nội bộ, địa chỉ và thú cưng nằm ngoài DTO hiện tại.

Ví dụ `200 list` của quản lý với hồ sơ không có tài khoản online.

```json
{
  "success": true,
  "message": "Đã tải danh sách khách hàng.",
  "data": {
    "items": [{"Ma_KH":"KH02","Ho_Ten":"Nguyễn An","SDT":"0901234567","Email":null,"Ma_TK":null,"Trang_Thai_Tai_Khoan":null}],
    "pagination": {"page":1,"page_size":20,"total_items":1,"total_pages":1}
  },
  "csrf_token": "<CSRF của phiên>"
}
```

Ví dụ `200 detail` của lễ tân.

```json
{
  "success": true,
  "message": "Đã tải thông tin khách hàng.",
  "data": {"Ma_KH":"KH02","Ho_Ten":"Nguyễn An","SDT":"0901234567"},
  "csrf_token": "<CSRF của phiên>"
}
```

Ví dụ `404 detail` khi hồ sơ vắng hoặc ngoài phạm vi.

```json
{"success":false,"message":"Không tìm thấy khách hàng trong phạm vi được phép.","data":null,"csrf_token":"<CSRF của phiên>"}
```

| HTTP | Điều kiện |
|---|---|
| `400` | Tham số thiếu, sai dạng, ngoài hợp đồng hoặc vượt giới hạn. |
| `401` | Khách chưa đăng nhập hoặc phiên đã mất hiệu lực. |
| `403` | Sai vai trò, thiếu hồ sơ nhân viên/chi nhánh, lọc ngoài CN, lễ tân dùng lọc tài khoản online hoặc POST thiếu/sai CSRF. |
| `404` | Action chưa đăng ký, hồ sơ không tồn tại hoặc ngoài phạm vi đọc. |
| `405` | Method sai trên action đang có. `Allow` ghi `GET` cho danh sách và chi tiết, `POST` cho thêm và cập nhật. |
| `500` | Lỗi ngoài dự kiến, trả thông báo chung. |

### Hướng dẫn Postman

Tạo folder **Quản lý khách hàng** trong Collection thử. Đặt `{{base_url}}`, `{{customer_id}}`, `{{branch_id}}` và `{{csrf_token}}`. Dùng request Auth `Me` lấy CSRF của phiên khách, `Login` nhận token mới, rồi giữ cùng cookie jar khi gọi API đọc khách hàng. Các request GET dùng **Body → none**.

| Request | Method và URL | Mong đợi |
|---|---|---|
| List customers | `GET {{base_url}}/api/khach-hang.php?action=danh-sach&page=1&page_size=10&sort=name_asc` | `200` trong phạm vi phiên, `401` sau logout. |
| Filter customers | `GET {{base_url}}/api/khach-hang.php?action=danh-sach&branch_id={{branch_id}}&account=unlinked&page=1` | `200` cho quản lý, `403` khi dùng phiên giới hạn ngoài CN. |
| Detail customer | `GET {{base_url}}/api/khach-hang.php?action=chi-tiet&id={{customer_id}}` | `200` khi có quyền, `404` khi sai phạm vi hoặc mã không tồn tại. |
| Create counter customer | `POST {{base_url}}/api/khach-hang.php?action=them` | JSON mẫu ở trên, đúng CSRF. `201`. Lưu `data.Ma_KH` vào `{{customer_id}}`. |
| Update customer | `POST {{base_url}}/api/khach-hang.php?action=cap-nhat&id={{customer_id}}` | `{"notes":"Đã cập nhật tại quầy"}`. Kiểm `200` với VT06. Dùng khách có giao dịch tại CN để kiểm `200` với VT02/VT05. |

Với request kiểm từ chối ghi, dùng `Content-Type: application/json`, `X-CSRF-Token: {{csrf_token}}` và body sau.

```json
{}
```

Chạy lần lượt với `VT06`, `VT05` và `VT02` để so phạm vi, DTO và hồ sơ đã/chưa có tài khoản. Giữ nguyên `customer_id` khi đổi sang phiên chi nhánh khác để kiểm `404`. Kiểm `VT01`, `VT03`, `VT04` trả `403`. Trên DB thử, dùng khách có nhiều giao dịch cùng CN để đối chiếu `total_items` theo hồ sơ.

### Bàn giao và PENDING

- **Minh.** `timHoSoKhachHang(PDO $pdo, string $maKH, ?string $maCN = null): ?array` đọc danh tính và liên kết `VT01` cho mã hồ sơ hợp lệ, trả `null` nếu vắng hoặc ngoài CN được chỉ định. Đây là ánh xạ Model cho lookup [Shared Service Contract](../.agents/skills/pawnest-development/references/service-contract.md#lương-cung-cấp-minh-sử-dụng). Caller kiểm quyền trước và truyền PDO của giao dịch. `null` chỉ bỏ bộ lọc chi nhánh khi caller đã xác minh phạm vi theo nghiệp vụ. Booking của khách cần kiểm chủ sở hữu từ Session. Khi xử lý booking/thanh toán đã có, kiểm CN từ chứng từ nghiệp vụ.
- **Định.** Dùng `P.api('api/khach-hang.php?action=danh-sach')` và `chi-tiet` với `Ma_KH` nguyên dạng. `Ma_TK: null` biểu thị chưa liên kết tài khoản. Hiển thị các field có trong DTO của từng vai trò. Dùng `data.pagination` để đổi trang, giữ filter/sort khi gọi lại.
- **Mỹ.** `thong-tin-ca-nhan`, API tự sửa hồ sơ, địa chỉ và thú cưng vẫn phục vụ khách hàng. API quản trị độc lập theo quyền nội bộ.
- **BLOCKED.** Khách chưa có giao dịch thiếu dữ liệu CN tạo hồ sơ. Liên kết cần xác minh danh tính. Quyền đọc địa chỉ/thú cưng ngoài phạm vi hiện hành tiếp tục chờ. Khóa/mở đã triển khai bằng schema hiện có, phần audit vẫn PENDING. [Quyết định 15/12](integration/decisions-15-12-luong.md)

### Kết quả HTTP ngày 13/12/2026

PHP 8.2.12 và MySQL 8.4.11 biệt lập với DDL chọn lọc V3, SHA-256 nguồn `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`. Fixture có hai CN, khách online/offline, đơn POS, lịch đặt, địa chỉ và thú cưng. Dữ liệu thử được dọn sau khi chạy.

| Ca | Kết quả |
|---|---|
| Danh sách và chi tiết | **PASS**. Đủ sáu role, đăng nhập/khách, chi nhánh từ đơn và lịch thật trên fixture, khách thuộc nhiều CN, khách chưa có giao dịch, mã ngoài phạm vi và liên kết nhầm tài khoản nhân viên. |
| Tìm kiếm, lọc, sắp xếp và phân trang | **PASS**. Mã/tên/email/SĐT, UTF-8 và ký tự LIKE, bộ lọc online/offline, CN, tổng và thứ tự ổn định khi trùng tên. Hồ sơ trùng email/SĐT vẫn có ID riêng. |
| DTO và yêu cầu sai | **PASS**. Lễ tân chỉ nhận ba trường và tìm email không trả thông tin ẩn. Từ chối tham số sai, mã không hợp lệ, phiên ngoài quyền và CSRF thiếu/sai trong POST thử. |
| Dữ liệu và PDO | **PASS**. Checksum `Khach_Hang`, `Tai_Khoan`, `Dia_Chi_KH`, `Thu_Cung` giữ nguyên sau các request đọc khách hàng. Lookup dùng đúng PDO và giữ giao dịch đang mở của caller. |
| Hồi quy | **PASS**. Auth khách, hồ sơ cá nhân, đổi/reset mật khẩu với HMAC thử, địa chỉ, thú cưng, nhân viên, guard vận hành và Catalog sản phẩm. |
| Tạo/sửa nội bộ, kiểm trùng khi ghi, đồng bộ nhiều bảng và rollback ghi nội bộ | **PENDING**. Chưa có quyền/action được chốt. Ca kiểm từ chối POST đã chạy. |
| Postman thủ công và tích hợp FE | **NOT TESTED** trong lượt này. |

### Phần việc còn lại của kế hoạch 12/12

Hàng 12 còn khóa/mở, xác minh liên kết, phạm vi nhìn thấy khách mới tại quầy, quyền đọc dữ liệu liên quan và tích hợp FE. Việc nghiệm thu Postman thủ công đang tạm hoãn. [Trạng thái theo từng quyết định](integration/decisions-11-12.md)

## Quản trị danh mục, sản phẩm và SKU

Lương phụ trách Backend, Định phụ trách màn quản trị theo Excel hàng 16. `/api/quan-tri-san-pham.php` yêu cầu Session `pawnest_session` của `VT06` đang làm việc và có `Ma_NV`. Use Case **Xóa sản phẩm** cung cấp căn cứ cho `VT06` tra cứu và ngừng hoạt động sản phẩm. Các quyền còn thiếu được ghi tại [phân quyền quản trị sản phẩm](PhanQuyen.md#api-quản-trị-danh-mục-sản-phẩm-và-sku).

### Endpoint, tham số và response

| Method và URL | `data` khi `200` |
|---|---|
| `GET /api/quan-tri-san-pham.php?action=danh-muc` | Mảng danh mục gồm danh mục rỗng. Trường `Ma_DM_SP`, `Ten_DM_SP`, `Mo_Ta` nullable, `Bien_Loi_Nhuan_Muc_Tieu` DECIMAL string hoặc null và `So_San_Pham` kiểu int. |
| `GET /api/quan-tri-san-pham.php?action=chi-tiet-danh-muc&id=DMSP01` | Một danh mục, cùng DTO với `danh-muc`. |
| `GET /api/quan-tri-san-pham.php?action=danh-sach` | `items` và `pagination`, gồm cả sản phẩm vật tư, đang hoạt động, đã ngừng và chưa có SKU. |
| `GET /api/quan-tri-san-pham.php?action=chi-tiet&id=SP01` | Sản phẩm và tất cả `skus` thuộc sản phẩm, gồm SKU ngừng hoạt động, sắp theo mã SKU. |
| `GET /api/quan-tri-san-pham.php?action=chi-tiet-sku&id=SKU01A` | Một SKU, kèm `Ma_SP`, `Loai_SP` và `Trang_Thai_San_Pham`. |
| `POST /api/quan-tri-san-pham.php?action=ngung-hoat-dong-san-pham&id=SP01` | Thông tin sản phẩm với `Trang_Thai: "Ngừng Hoạt Động"`. Body JSON `{}`. Gửi lại cho sản phẩm đã ngừng trả `200`. |

`id` là mã của đối tượng theo action, string 1–20 ký tự, không chứa khoảng trắng hoặc ký tự điều khiển ASCII. GET dùng `Accept: application/json`. POST dùng thêm `Content-Type: application/json` và `X-CSRF-Token` cùng phiên. Backend từ chối query hoặc trường body ngoài hợp đồng.

| Query của `danh-sach` | Giá trị và mặc định |
|---|---|
| `q` | Chuỗi UTF-8 tối đa 150 ký tự sau trim, mặc định rỗng. Tìm chuỗi con trong mã và tên sản phẩm, theo collation DB. `%`, `_`, `!` được tìm như ký tự thường. |
| `category_id` | Mã danh mục. Bỏ để lấy tất cả, mã hợp lệ nhưng không có kết quả trả mảng rỗng. |
| `type` | `Bán Hàng`, `Vật Tư`, `Cả Hai`. Bỏ để lấy mọi loại. |
| `status` | `Hoạt Động`, `Ngừng Hoạt Động`. Bỏ để lấy mọi trạng thái. |
| `sort` | `name_asc` mặc định, `name_desc`, `code_asc`, `code_desc`. Trùng tên thì sắp tiếp theo `Ma_SP` tăng dần. |
| `page`, `page_size` | Số nguyên thập phân. `page` trong `1–10000`, mặc định 1. `page_size` trong `1–100`, mặc định 20. |

Ví dụ `200 list`. `pagination` đếm sản phẩm sau lọc. `So_SKU` đếm SKU của cả hai trạng thái. Khoảng giá dùng toàn bộ SKU của sản phẩm và là chuỗi `DECIMAL(15,2)` hoặc `null` nếu chưa có SKU. Trang vượt kết quả trả `items: []` cùng tổng đúng.

```json
{
  "success": true,
  "message": "Đã tải danh sách sản phẩm quản trị.",
  "data": {
    "items": [{
      "Ma_SP":"SP01", "Ten_SP":"Bát sứ", "Ma_DM_SP":"DMSP01", "Ten_DM_SP":"Đồ dùng",
      "Don_Vi_Tinh":"Cái", "Duong_Dan_Anh":null, "Loai_SP":"Bán Hàng", "Trang_Thai":"Hoạt Động",
      "So_SKU":2, "Gia_Ban_Tu":"199999.99", "Gia_Ban_Den":"249999.99"
    }],
    "pagination":{"page":1,"page_size":20,"total_items":1,"total_pages":1}
  },
  "csrf_token": "<CSRF của phiên>"
}
```

Ví dụ `200 detail`. `Mo_Ta`, ảnh, `Kich_Thuoc` và `Mau_Sac` có thể là `null`. SKU đơn từ `chi-tiet-sku` có cùng field trong `skus`, thêm `Loai_SP` và `Trang_Thai_San_Pham`. Trường giá vốn, biên lợi nhuận và tồn nằm ngoài DTO quản trị này.

```json
{
  "success": true,
  "message": "Đã tải chi tiết sản phẩm.",
  "data": {
    "Ma_SP":"SP01", "Ten_SP":"Bát sứ", "Ma_DM_SP":"DMSP01", "Ten_DM_SP":"Đồ dùng",
    "Don_Vi_Tinh":"Cái", "Duong_Dan_Anh":null, "Loai_SP":"Bán Hàng", "Trang_Thai":"Hoạt Động",
    "Mo_Ta":"Bát sứ dùng hằng ngày.",
    "skus":[
      {"Ma_SKU":"SKU01A","Ma_SP":"SP01","Ten_Phan_Loai":"Cỡ nhỏ","Kich_Thuoc":"S",
        "Mau_Sac":null,"Gia_Ban":"199999.99","Duong_Dan_Anh":null,"Trang_Thai":"Hoạt Động"},
      {"Ma_SKU":"SKU01B","Ma_SP":"SP01","Ten_Phan_Loai":"Cỡ lớn","Kich_Thuoc":"L",
        "Mau_Sac":null,"Gia_Ban":"249999.99","Duong_Dan_Anh":null,"Trang_Thai":"Ngừng Hoạt Động"}
    ]
  },
  "csrf_token": "<CSRF của phiên>"
}
```

Ví dụ `409` khi ngừng hoạt động gặp tồn hoặc phiếu kho.

```json
{"success":false,"message":"Sản phẩm còn tồn kho hoặc phiếu kho đang xử lý.","data":null,"csrf_token":"<CSRF của phiên>"}
```

| HTTP | Điều kiện |
|---|---|
| `400` | ID, query hoặc JSON sai dạng, thiếu trường cần thiết hay có trường ngoài hợp đồng. |
| `401` | Phiên vắng hoặc mất hiệu lực. Với POST, Backend kiểm CSRF trước. |
| `403` | Sai CSRF, sai vai trò hoặc thiếu hồ sơ nhân viên. |
| `404` | Action hoặc đối tượng không tồn tại. |
| `405` | Sai phương thức, có `Allow`. |
| `409` | Xung đột về tồn, tham chiếu, trạng thái, trùng biến thể, cấu hình kho hoặc khóa MySQL. |
| `500` | Lỗi bất thường. Giao dịch đang mở được rollback. |

### API ghi, vòng đời và bàn giao kho

Tất cả action dưới đây là `POST /api/quan-tri-san-pham.php?action=<action>` với JSON object, cookie và CSRF, chỉ cho VT06 có hồ sơ nhân viên. Khi tạo, dùng đúng các trường bắt buộc bên dưới. Update nhận tập con khác rỗng. Các trường tùy chọn trong bảng nhận string hoặc `null`. Mã do server sinh. SKU giữ nguyên sản phẩm cha sau khi tạo.

| Action | JSON | HTTP và `data` |
|---|---|---|
| `them-danh-muc`, `cap-nhat-danh-muc&id=<Ma_DM_SP>` | `{"name":"Bát ăn","description":null,"target_margin":"12.34"}`. Bắt buộc `name` khi tạo, tối đa 100 ký tự. `description` tối đa 65.535 byte. `target_margin` là DECIMAL string từ 0 đến 99.99. | `201`/`200`, DTO danh mục quản trị có thêm `Bien_Loi_Nhuan_Muc_Tieu` (chuỗi DECIMAL hoặc null). |
| `xoa-danh-muc&id=<Ma_DM_SP>` | `{}` | `200`, `{"Ma_DM_SP":"DM01","disposition":"deleted"}`. `409` nếu còn sản phẩm tham chiếu. |
| `them-san-pham`, `cap-nhat-san-pham&id=<Ma_SP>` | `{"name":"Bát inox","category_id":"DM01","type":"Cả Hai","unit":"Cái","description":null}`. Bắt buộc 4 trường đầu khi tạo. Tên 150, đơn vị 30 ký tự. Loại nhận Bán Hàng, Vật Tư hoặc Cả Hai. Mô tả tối đa 65.535 byte. | `201`/`200`, DTO chi tiết sản phẩm, bỏ `skus`. Đổi loại sau khi đã có SKU trả `409` chờ chính sách kho và dịch vụ. |
| `them-sku`, `cap-nhat-sku&id=<Ma_SKU>` | `{"product_id":"SP01","name":"Bát nhỏ","size":"S","color":null,"price":"150000.25"}`. Khi tạo cần `product_id`, `name`, `price`. Tên 100, size/màu 50 ký tự. Giá là DECIMAL(15,2) string, không âm. Bỏ `product_id` khi sửa. | `201`/`200`, DTO như `chi-tiet-sku`. Trùng tên phân loại, size và màu trên cùng sản phẩm trả `409`. |
| `ngung-hoat-dong-san-pham`, `ngung-hoat-dong-sku` | `{}`, thêm `id` theo loại | `200`, DTO với `Trang_Thai: "Ngừng Hoạt Động"`. |
| `khoi-phuc-san-pham`, `khoi-phuc-sku` | `{}`, thêm `id` theo loại | `200`, DTO với `disposition: "restored"`. Khôi phục SKU yêu cầu cha hoạt động. |
| `xoa-san-pham`, `xoa-sku` | `{}`, thêm `id` theo loại | `200`, `{"Ma_SP":"SP01","disposition":"deleted"}` hoặc `Ma_SKU` tương ứng khi xóa cứng. Khi giữ lịch sử, trả DTO với `disposition: "deactivated"`. |

Backend khóa lại actor, sản phẩm, SKU và tồn kho khi đổi trạng thái. Tồn dương, hàng giữ, đơn mở, phiếu nhập/kiểm kê nháp, hao hụt chờ duyệt hoặc định mức dịch vụ tham chiếu trả `409`. Áp dụng cho cả ba loại sản phẩm. Nếu đủ điều kiện xóa cứng thì chỉ dọn dòng giỏ của SKU và các dòng tồn bằng 0 chưa cấu hình hoặc phát sinh lịch sử, trong cùng giao dịch. Giữ nguyên lịch sử đơn, nhập/kiểm kê, hao hụt và biến động kho. Dòng tồn có cấu hình hoặc giá vốn được FK bảo vệ và trả `409` nếu còn phụ thuộc.

Tạo SKU khởi tạo tồn bằng 0 nếu mọi chi nhánh đều hoạt động và có kho hoạt động. Dùng `Ma_Kho` và cùng PDO/transaction với `Phien_Ban_SP`. Không gọi procedure biến động. Cấu hình kho ngoài trường hợp trên trả `409` và rollback SKU. Kho mới và backfill SKU cũ cần Minh chốt.

- **Minh.** Dùng `timSanPhamTheoMa(PDO $pdo, string $id, bool $lock = false)` và `timSkuSanPham(PDO $pdo, string $id, bool $lock = false)` từ `SanPham.php`. Lookup SKU trả cả trạng thái cha, SKU và loại sản phẩm, giá dạng string. Caller giữ transaction, kiểm quyền CN/chứng từ và dùng cùng PDO. Khi nối nghiệp vụ kho, cần thống nhất điều kiện ghi vào SKU/sản phẩm ngừng hoạt động và thứ tự khóa. Kho tiếp tục sở hữu tồn và giá vốn. [Shared Service Contract](../.agents/skills/pawnest-development/references/service-contract.md#lương-cung-cấp-minh-sử-dụng)
- **Mỹ.** Dùng ba GET công khai trong `san-pham.php` theo hợp đồng hiện hành. Trạng thái sản phẩm thay đổi có hiệu lực ở lần GET kế tiếp.
- **Định.** Dùng `P.api('api/quan-tri-san-pham.php?action=danh-sach')` và các action GET tương ứng. Dùng `Ma_SP` khi ngừng hoạt động và tải lại danh sách sau `200`. Với `409`, hiển thị `message` của server và giữ sản phẩm trong danh sách.
- Đổi loại có SKU dùng kiểm tồn, tham chiếu và lịch sử dưới khóa. Upload dùng API ảnh. Ngoại lệ khi thiếu kho hoặc kho/chi nhánh ngừng còn PENDING. Khởi tạo kho mới cùng tồn 0 là dependency Minh. Giá vốn do nghiệp vụ kho quản lý. [Quyết định 11–12/12](integration/decisions-11-12.md)

### Hướng dẫn Postman

Tạo folder **Quản trị danh mục, sản phẩm và SKU**. Đặt `{{base_url}}` vào PHP nối DB thử, giữ cookie jar cùng hostname. `GET {{base_url}}/api/xac-thuc.php?action=thong-tin-ca-nhan` trả CSRF phiên khách, login `VT06` rồi lưu CSRF mới vào `{{csrf_token}}`. Dùng `{{category_id}}`, `{{product_id}}` và `{{sku_id}}` lấy từ các response.

| Request | Method và URL | Body |
|---|---|---|
| Categories | `GET {{base_url}}/api/quan-tri-san-pham.php?action=danh-muc` | Trống |
| Category detail | `GET {{base_url}}/api/quan-tri-san-pham.php?action=chi-tiet-danh-muc&id={{category_id}}` | Trống |
| List products | `GET {{base_url}}/api/quan-tri-san-pham.php?action=danh-sach&page=1&page_size=10&sort=name_asc` | Trống |
| Product detail | `GET {{base_url}}/api/quan-tri-san-pham.php?action=chi-tiet&id={{product_id}}` | Trống |
| SKU detail | `GET {{base_url}}/api/quan-tri-san-pham.php?action=chi-tiet-sku&id={{sku_id}}` | Trống |
| Deactivate product | `POST {{base_url}}/api/quan-tri-san-pham.php?action=ngung-hoat-dong-san-pham&id={{product_id}}` | JSON dưới đây |

Với Deactivate product, chọn **Body → raw → JSON** và gửi `X-CSRF-Token: {{csrf_token}}`.

```json
{}
```

1. Với `VT06`, gọi Categories → Category detail → List products → Product detail → SKU detail. Kiểm danh mục rỗng, sản phẩm ngừng hoạt động và SKU ngừng vẫn đọc được qua quản trị.
2. Tạo request cho từng action trong bảng API ghi, dùng `POST {{base_url}}/api/quan-tri-san-pham.php?action=<action>`. Thêm `&id={{category_id}}`, `&id={{product_id}}` hoặc `&id={{sku_id}}` cho action nhắm một bản ghi. Ở Body chọn raw JSON, dùng body theo bảng.
3. Chạy create-category → create-product → create-sku và lưu mã từ các response. Dùng các mã này cho update, delete, deactivate và restore. Tạo SKU cần fixture có kho hoạt động cho mọi CN. Gọi Catalog công khai sau mỗi lần ẩn/khôi phục để kiểm trạng thái. Dùng sản phẩm có lịch sử để kiểm `disposition: "deactivated"`.
4. Dùng fixture còn tồn, phiếu kho mở hoặc định mức dịch vụ để kiểm `409`. Bỏ CSRF hoặc nhập token khác để kiểm `403`. Gửi thêm field tồn/giá vốn để kiểm `400`. Đăng xuất kiểm `401` ở GET. Thử `VT01`–`VT05` để kiểm `403`.

### Kết quả HTTP ngày 13/12/2026

PHP 8.2.12, MySQL 8.4.11 biệt lập trên loopback, DDL chọn lọc từ V3, SHA-256 nguồn `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`. Dùng hai PHP worker và các phiên riêng để kiểm cạnh tranh. Dữ liệu thử được dọn sau khi chạy.

| Ca | Kết quả |
|---|---|
| Danh mục, sản phẩm và SKU | **PASS**. Danh mục rỗng, sản phẩm chưa có SKU, cả hai trạng thái, nhiều SKU, chi tiết, lọc, tìm tên/mã, phân trang và DECIMAL tới `"9999999999999.99"`. |
| Phân quyền và kiểm dữ liệu | **PASS**. Kiểm khách chưa đăng nhập, đủ sáu vai trò, tổng quản lý thiếu hồ sơ, CSRF thiếu/sai, query sai và từ chối field tồn/giá vốn. |
| Ngừng hoạt động và giữ dữ liệu nghiệp vụ | **PASS**. Sản phẩm có lịch sử đơn hàng chuyển trạng thái và biến mất khỏi Catalog công khai. Trạng thái SKU, dòng tồn, giá vốn và chứng từ giữ nguyên. Chặn sản phẩm có tồn, phiếu nhập/kiểm kê nháp, hao hụt chờ duyệt và loại có mục đích vật tư. |
| Rollback và cạnh tranh | **PASS**. Lỗi trigger thử rollback trạng thái. Hai lần ngừng đồng thời cùng trả `200` cho cùng kết quả. MySQL ghi nhận request chờ khóa tồn; sau khi writer ghi tăng tồn, thao tác ngừng trả `409`. |
| Hồi quy | **PASS**. Catalog công khai, Auth, guard vận hành, lookup dùng đúng PDO. Giá thay đổi trực tiếp trong DB thử được API công khai đọc đúng. |
| Tạo/sửa tên, giá hoặc SKU qua API, xử lý trùng khi ghi, xóa cứng và khôi phục | **PENDING**. Ca HTTP xác nhận các action này chưa mở. |
| Postman thủ công và tích hợp FE/kho | **NOT TESTED** trong lượt này. |

### Phần việc còn lại của kế hoạch 12/12

Hàng 16 còn ảnh dùng chung, đổi loại khi đã có SKU, chính sách kho thiếu/ngừng/kho mới và tích hợp màn Định. Hàng 14 cần nối Catalog công khai với FE của Mỹ. [Trạng thái theo từng quyết định](integration/decisions-11-12.md)


## Giỏ đa chi nhánh và Mua ngay

`/api/gio-hang.php` yêu cầu VT01 có hồ sơ khách. Mọi POST dùng JSON và CSRF cùng cookie phiên.

| Action | Method | Request | `data` |
|---|---|---|---|
| `danh-sach` | GET | Không nhận mã khách. | `{items, quantity}`. |
| `them` | POST | `{sku_id, branch_id, quantity}` | Giỏ sau khi cộng số lượng hoặc tạo dòng theo SKU/CN. |
| `cap-nhat` | POST | `{sku_id, branch_id, quantity, version}` | Giỏ sau khi cập nhật đúng phiên bản. |
| `xoa` | POST | `{sku_id, branch_id, version}` | Giỏ sau khi xóa đúng phiên bản. |
| `mua-ngay` | POST | `{sku_id, quantity, address_id?}` | `Ma_SP, Ma_SKU, Ma_CN, Ten_CN, So_Luong, SL_Kha_Dung, Gia_Ban, Khoang_Cach, Tieu_Chi`. |

Dòng giỏ có `Ma_SP`, `Ma_SKU`, `Ma_CN`, `Ten_SP`, `Ten_Phan_Loai`, `Ten_CN`, `Duong_Dan_Anh`, `So_Luong` kiểu số nguyên dương, `Gia_Ban` và `SL_Kha_Dung` dạng DECIMAL string, `Lan_Cap_Nhat`, `Han_Luu`, `Ma_Phien`, `Dang_Ban` và `Co_The_Dat`. Gửi nguyên `Ma_Phien` dưới khóa JSON `version` khi sửa/xóa. Dòng cũ có thể mang `null` trước lần ghi đầu. `409` khi không còn tồn hoặc phiên bản đã thay đổi. Đọc loại ngay dòng hết hạn, kể cả trước khi event chạy. `mua-ngay` trả `Tieu_Chi: "ton-kho"` và `Khoang_Cach: null` khi chưa có geocoding. Ca này ưu tiên tồn cao nhất đủ số lượng, hòa theo mã CN. Mua ngay không tạo đơn và không thay đổi giỏ.

## Đơn mua hàng và trả hàng

| Action `/api/don-hang.php` | Method | Request | Quyền và kết quả |
|---|---|---|---|
| `danh-sach` | GET | `page` mặc định 1 | VT01. `{items, has_more, page}`, 20 đơn online mỗi trang. |
| `chi-tiet` | GET | `id` | VT01 chủ đơn. Bản chụp đơn và `items`. Đơn ngoài phạm vi trả 404. |
| `dat-don` | POST | `{address_id, shipping_id, source, payment, request_key, note?, lines}`. Mỗi dòng có `sku_id, branch_id, quantity, price, version?, voucher?`. | Hợp đồng chuẩn bị cho COD. HTTP hiện trả 503 khi chưa có định vị và cấu hình phí giao. |
| `huy-don` | POST | `id`, body `{reason}` | VT01 chủ đơn. Hủy COD chưa xuất ở một trong ba trạng thái cho phép, khi an toàn về thanh toán. `{Ma_DH, Trang_Thai}`. |
| `yeu-cau-tra-hang` | POST | `id`, body `{reason}` | VT01 chủ đơn hoàn thành. Trả 201 với `{Ma_TH, Ma_DH, Trang_Thai}`. Server lấy toàn bộ dòng từ đơn. |
| `duyet-tra-hang` | POST | `id` của phiếu trả, body `{}` | VT05 cùng CN hoặc VT06. `{Ma_TH, Ma_DH, Trang_Thai}`. |

Với adapter định vị và phương thức giao đã duyệt, `dat-don` dùng `source: "gio-hang"` hoặc `"mua-ngay"`, `payment: "COD"`, `price` dạng chuỗi DECIMAL đã xác nhận và `request_key` 16–64 ký tự ASCII chữ/số/gạch ngang/gạch dưới. `data.branches[]` có `{Ma_CN, success, replayed, order}` khi thành công hoặc `{Ma_CN, success:false, status, message}` khi lỗi. Giữ key khi gửi lại. Mỗi CN dùng transaction riêng. Đơn thành công được đối chiếu lại khi replay. Dòng giỏ chỉ xóa đúng phiên bản sau giữ tồn thành công cùng transaction. Lỗi giá yêu cầu đọc lại và xác nhận. Một voucher tối đa cho mỗi đơn, dùng procedure Minh. Xác nhận thanh toán trước và nhận hàng trả chưa mở.

## Ảnh thú cưng, sản phẩm và SKU

`POST /api/anh.php?action=tai-anh&loai=thu-cung|san-pham|sku&id=<ma>` nhận multipart có trường `image`, trả `{Duong_Dan_Anh}`. Dùng `P.api(path, {method:'POST', body: formData})` để trình duyệt tự gửi boundary, hoặc Postman Body → form-data với trường `image` kiểu File và CSRF cùng cookie. VT01 chỉ ghi ảnh thú cưng đang hoạt động của mình, VT06 có hồ sơ nhân viên ghi ảnh sản phẩm/SKU. GET hoặc HEAD đường dẫn trả về đọc ảnh Catalog đang hoạt động, hoặc ảnh riêng theo quyền. JPEG/PNG/WebP tối đa 5 MB, kiểm MIME và giải mã/ghi lại qua GD. Cấu hình `PAWNEST_UPLOAD_DIR` trỏ vào thư mục ghi được ngoài `public/`, mặc định `var/anh`. Bật `fileinfo`, GD có WebP, `upload_max_filesize` tối thiểu 5M và `post_max_size` lớn hơn 5M. Lỗi validation trả 400 hoặc 413, thiếu bộ xử lý trả 503. Ảnh mới được dọn khi giao dịch cập nhật lỗi, ảnh cũ được giữ nguyên.

## Bổ sung quản lý khách hàng và nhân viên

- `POST /api/khach-hang.php?action=cap-nhat-trang-thai&id=<Ma_KH>` nhận `{status}` bằng `Hoạt Động` hoặc `Khóa`. VT06 toàn hệ thống, VT05 theo CN có giao dịch. Khi khóa, kiểm đơn và lịch đang mở ở mọi CN. Tài khoản offline trả 409. Chi tiết VT05/VT06 bổ sung `Dia_Chi`, `Ghi_Chu`. DTO VT02 giữ mã, tên, SĐT.
- `POST /api/nhan-vien.php?action=thay-quan-ly&id=<NV cũ>` nhận `{replacement_id, role, status?, handover_confirmed:true}`. `role` là VT02–VT04 của quản lý cũ. Có thể gửi `status: "Khóa"` để khóa cùng lúc. BE kiểm việc mở và cấp VT05 cho người thay thế cùng CN trong một transaction. Trả hồ sơ nhân viên cũ đã cập nhật.
- `POST /api/nhan-vien.php?action=quay-lai-lam-viec&id=<Ma_NV>` nhận `{branch_id, role, reset_password?}`, trả hồ sơ cũ được kích hoạt lại. Nếu `reset_password: true`, trả thêm `initial_password` một lần theo `Cache-Control: no-store`. `POST ...?action=cap-nhat-luong&id=<Ma_NV>` nhận `{base_salary}` dạng DECIMAL string và trả hồ sơ có `Luong_Co_Ban`. Ba action này chỉ cấp VT06.
