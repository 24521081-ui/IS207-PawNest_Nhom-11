# Rà soát Backend sau merge

## Mốc kiểm tra

Ngày 14/12/2026, trên nhánh `BE/merge` tại `2142f17`. Working tree sạch lúc bắt đầu. PR #3 đưa `BE/luong@5624049` vào `191688b`. Nhánh Minh gồm `c169379` trên nền `7b16000` và đã nhận phần Lương tại `26d26d6` trước khi PR #4 tạo `2142f17`. Cây source của `main@1428cba` trùng với `2142f17` ở đầu đợt kiểm tra. Nhánh FE `534134d` không nằm trong lịch sử merge này.

So với `5624049`, merge bổ sung bảy Controller, bảy Model và bảy API Minh, cùng `run.bat` và tài liệu. So với `c169379`, merge giữ đủ nhóm Minh và bổ sung nhóm Lương cùng Composer. `Config/` và `database/` khớp hai đầu nhánh. `Auth.php`, `TaiKhoan.php`, `public/index.php`, `routes/web.php` và 54 action Lương khớp `5624049` trước các sửa trong đợt review. Việc xóa `public/js/DieuChuyenKho.js` đã có trên nhánh Lương, không phải mất file do PR #4. Kế hoạch Excel xếp chi nhánh, tồn, Grooming và lưu trú tại hàng 13, 15, 17–20. Báo cáo giữ mã F12/F14/F16–F19 của tài liệu Minh để dễ tra cứu.

| Chủ sở hữu | Đã triển khai ở lớp HTTP | Tiếp tục phụ thuộc |
| --- | --- | --- |
| Lương | Auth, hồ sơ/đổi mật khẩu, địa chỉ, thú cưng, Catalog, tài khoản nhân viên, khách hàng vận hành, quản trị danh mục/sản phẩm/SKU | Menu/route vận hành, upload, audit tài khoản, tồn chi nhánh từ Minh |
| Minh | Chi nhánh và kho đi kèm; đọc tồn SKU theo CN; danh mục/Grooming và cấu hình CN; loại phòng, phòng và bảng giá | Giữ/xuất/nhập kho, đặt lịch, voucher, hóa đơn, thanh toán hiện có phần SQL hoặc helper; chưa có luồng HTTP ghi tương ứng trong merge |

## Kiểm kê API

**14 endpoint chính thức, 103 operation** gồm 54 của Lương và 49 của Minh. Thêm 7 file chuyển tiếp của Lương. Mỗi action nối vào URL bằng `?action=`. Query dùng cho GET và định danh `id` của các API Lương tương ứng; dữ liệu ghi là JSON object. Chi tiết validation, field tùy chọn và DTO đầy đủ nằm trong [API chung](../API.md), [Auth](../API_Auth.md), [phân quyền](../PhanQuyen.md), [chi nhánh](../backend/F12.01.01.md), [tồn](../backend/F14.md), [Grooming](../backend/F16_F18.md) và [lưu trú](../backend/F17_F19_Backend.md).

Các adapter dùng UTF-8, `Cache-Control: no-store` và envelope `success/message/data/csrf_token`. Khi thành công, mặc định `200`, những dòng có tạo mới ghi rõ `201`. Validation thường `400`, phiên hết/thiếu ở API bảo vệ `401`, sai role/scope hoặc CSRF `403`, action/mã không tồn tại hoặc tài nguyên công khai không còn đủ điều kiện `404`, sai method `405` với `Allow`, xung đột nghiệp vụ `409`, lỗi nội bộ `500`. Thứ tự kiểm CSRF và role tùy adapter theo hợp đồng hiện hành. Mọi POST có CSRF cùng cookie phiên. GET công khai không cần login hoặc header CSRF. Các dòng quyền Minh ghi vai trò nhân viên có hồ sơ `Ma_NV`. Những API giới hạn chi nhánh lấy `Ma_CN` từ phiên/bản ghi DB.

File chuyển tiếp của Lương nạp đúng handler, nhận cả action tiếng Anh lẫn tiếng Việt trên cả hai URL. Minh dùng [ActionNaming 2.0](../backend/ActionNaming-v2.md) và action cũ có chủ đích trả 404. Rà JS/View tại merge chỉ thấy `XacThuc.js` gọi `auth.php` cho đăng nhập, đăng ký và đăng xuất qua `P.api`. Chưa thấy lời gọi HTTP các API Minh trong FE của checkout này.

### API Lương

#### `/api/xac-thuc.php` · tương thích `/api/auth.php`

| Method | Action chính thức | Action cũ | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `thong-tin-ca-nhan` | `me` | — | Danh tính, vai trò, Ma_KH/Ma_NV/Ma_CN | Phiên hợp lệ. Khách 401 kèm CSRF |
| POST | `dang-ky` | `register` | name, email, phone, password, password_confirmation | Ma_TK, Ma_KH, Ma_VT; 201 | Public; tạo VT01, trùng 409 |
| POST | `dang-nhap` | `login` | identifier hoặc email, password | Danh tính, cookie và CSRF mới | Public; sai thông tin 401, tài khoản không hợp lệ 403 |
| POST | `dang-xuat` | `logout` | Body không bắt buộc | null; hủy cookie và CSRF | Phiên hợp lệ |
| POST | `cap-nhat-ho-so` | `update-profile` | name, email, phone | Danh tính sau cập nhật | Chính chủ có hồ sơ; trùng 409 |
| POST | `doi-mat-khau` | `change-password` | current_password, password, password_confirmation | null; hủy phiên | Chính chủ; kiểm mật khẩu hiện tại |
| POST | `quen-mat-khau` | `forgot-password` | email | null; thông báo tiếp nhận | Public; quota và SMTP; 503 nếu dịch vụ không khả dụng |
| POST | `dat-lai-mat-khau` | `reset-password` | token, password, password_confirmation | null; hash cũ mất hiệu lực | Public; token hợp lệ, hết hạn/đã dùng 400, lỗi cấu hình 503 |

#### `/api/dia-chi.php` · tương thích `/api/addresses.php`

| Method | Action chính thức | Action cũ | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach` | `list` | — | Địa chỉ[] | VT01, chính chủ |
| GET | `chi-tiet` | `detail` | id=Ma_DC | Một địa chỉ | VT01, chính chủ |
| POST | `them` | `create` | recipient_name, phone, address, province, ward, address_type tùy chọn | Địa chỉ mới; 201 | VT01, chính chủ; địa chỉ đầu mặc định |
| POST | `cap-nhat` | `update` | id; body địa chỉ như them | Địa chỉ đã lưu | VT01, chính chủ |
| POST | `xoa` | `delete` | id; body rỗng hoặc {} | null | VT01, chính chủ |
| POST | `dat-mac-dinh` | `set-default` | id; body rỗng hoặc {} | Địa chỉ mặc định | VT01, chính chủ; transaction |

#### `/api/thu-cung.php` · tương thích `/api/pets.php`

| Method | Action chính thức | Action cũ | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach` | `list` | — | Thú đang hoạt động[] | VT01, chính chủ |
| GET | `chi-tiet` | `detail` | id=Ma_TC | Hồ sơ thú đang hoạt động | VT01, chính chủ |
| GET | `ngung-hoat-dong` | `inactive` | — | Thú đã ẩn đủ điều kiện khôi phục[] | VT01, chính chủ |
| POST | `them` | `create` | name, species; breed, sex, birth_date, weight_kg, health_notes tùy chọn | Thú mới; 201 | VT01, chính chủ |
| POST | `cap-nhat` | `update` | id; ít nhất một trường cho phép của hồ sơ | Hồ sơ đã lưu | VT01, chính chủ |
| POST | `xoa` | `delete` | id; body rỗng hoặc {} | null | VT01, chính chủ; lịch còn mở 409; giữ lịch sử |
| POST | `khoi-phuc` | `restore` | id; body rỗng hoặc {} | Hồ sơ hoạt động | VT01, chính chủ; lịch còn mở 409 |

#### `/api/san-pham.php` · tương thích `/api/products.php`

| Method | Action chính thức | Action cũ | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-muc` | `categories` | — | Danh mục có sản phẩm được bán[] | Public |
| GET | `danh-sach` | `list` | category_id, q, price, sort, page, page_size tùy chọn | items và pagination | Public; bán hàng/cả hai, SKU và sản phẩm hoạt động |
| GET | `chi-tiet` | `detail` | id=Ma_SP | Sản phẩm và skus | Public; không đủ điều kiện hiển thị 404 |

#### `/api/nhan-vien.php` · tương thích `/api/staff.php`

| Method | Action chính thức | Action cũ | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach` | `list` | q, branch_id, role, status, work_status, page, page_size tùy chọn | items và pagination | VT05 cùng CN với VT02–04; VT06 toàn hệ thống với VT02–05 |
| GET | `chi-tiet` | `detail` | id=Ma_NV | Hồ sơ chi tiết, CCCD/lương theo quyền | VT05/06, như danh-sach |
| POST | `them` | `create` | name, email, phone, role, delivery; branch_id bắt buộc với VT06; thêm trường hồ sơ nếu có | Tài khoản + hồ sơ, kết quả cấp thông tin; 201 | VT05 cùng CN, VT06 toàn hệ thống; tạo VT02–04 |
| POST | `cap-nhat-tai-khoan` | `update-account` | id; name, email, phone | Hồ sơ đã lưu | VT05/06, như danh-sach |
| POST | `cap-nhat-ho-so` | `update-profile` | id; trường ngày, địa chỉ, ghi chú theo hợp đồng | Hồ sơ đã lưu | VT05/06, như danh-sach |
| POST | `doi-vai-tro` | `set-role` | id; role | Hồ sơ sau đổi quyền | VT06; chặn chỉnh chính mình, công việc mở và điều kiện VT05 |
| POST | `cap-nhat-trang-thai` | `set-status` | id; status | Hồ sơ sau khóa/mở | VT05 theo CN, VT06 toàn hệ thống; đích VT02–04 |
| POST | `chuyen-chi-nhanh` | `transfer` | id; branch_id | Hồ sơ sau chuyển | VT06; đích VT02–04 đủ điều kiện |

#### `/api/khach-hang.php` · tương thích `/api/customers.php`

| Method | Action chính thức | Action cũ | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach` | `list` | q, branch_id, account, sort, page, page_size tùy chọn | items và pagination, DTO theo vai trò | VT02/05 theo CN giao dịch; VT06 toàn hệ thống |
| GET | `chi-tiet` | `detail` | id=Ma_KH | Hồ sơ theo quyền, ngoài scope 404 | VT02/05 theo CN; VT06 toàn hệ thống |
| POST | `them` | `create` | name; phone, email, address, notes tùy chọn | Hồ sơ khách tại quầy; 201 | VT02/05/06; Ma_TK null |
| POST | `cap-nhat` | `update` | id; patch các trường hồ sơ | Hồ sơ đã lưu | VT02/05 theo CN; VT06 toàn hệ thống. Khách online chỉ address/notes, ngoài hợp đồng 409 |

#### `/api/quan-tri-san-pham.php` · tương thích `/api/product-admin.php`

| Method | Action chính thức | Action cũ | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-muc` | `categories` | — | Danh mục quản trị[] | VT06 |
| GET | `chi-tiet-danh-muc` | `category-detail` | id=Ma_DM_SP | Danh mục | VT06 |
| GET | `danh-sach` | `list` | category_id, q, type, status, sort, page, page_size tùy chọn | items và pagination | VT06 |
| GET | `chi-tiet` | `detail` | id=Ma_SP | Sản phẩm và tất cả SKU | VT06 |
| GET | `chi-tiet-sku` | `sku-detail` | id=Ma_SKU | Chi tiết SKU và trạng thái cha | VT06 |
| POST | `them-danh-muc` | `create-category` | name; description, target_margin tùy chọn | Danh mục; 201 | VT06 |
| POST | `cap-nhat-danh-muc` | `update-category` | id; patch trường danh mục | Danh mục | VT06 |
| POST | `xoa-danh-muc` | `delete-category` | id; {} | Mã và disposition | VT06; đang được tham chiếu 409 |
| POST | `them-san-pham` | `create-product` | name, category_id, type, unit; description tùy chọn | Sản phẩm; 201 | VT06 |
| POST | `cap-nhat-san-pham` | `update-product` | id; patch trường sản phẩm | Sản phẩm | VT06; đổi loại khi có SKU 409 |
| POST | `xoa-san-pham` | `delete-product` | id; {} | DTO hoặc mã và disposition | VT06; tùy tồn và lịch sử |
| POST | `ngung-hoat-dong-san-pham` | `deactivate-product` | id; {} | Sản phẩm ngừng | VT06; còn tồn hoặc tham chiếu bị chặn 409 |
| POST | `khoi-phuc-san-pham` | `restore-product` | id; {} | DTO và disposition | VT06 |
| POST | `them-sku` | `create-sku` | product_id, name, price; size, color tùy chọn | SKU; 201 | VT06; kho không đủ điều kiện, trùng biến thể 409 |
| POST | `cap-nhat-sku` | `update-sku` | id; patch trường SKU, trừ product_id | SKU | VT06 |
| POST | `xoa-sku` | `delete-sku` | id; {} | DTO hoặc mã và disposition | VT06; tùy tồn và lịch sử |
| POST | `ngung-hoat-dong-sku` | `deactivate-sku` | id; {} | SKU ngừng | VT06; còn tồn hoặc tham chiếu bị chặn 409 |
| POST | `khoi-phuc-sku` | `restore-sku` | id; {} | SKU và disposition | VT06; cha phải hoạt động |

### API Minh

Lưu trú công khai lọc bằng các trường áp dụng trong `ma_loai_phong`, `ma_cn`, `loai_tc`, `so_luong_thu`, `can_nang_lon_nhat`, `tong_can_nang`, `so_gio` và `keyword`. Giá DECIMAL trả chuỗi. Tồn khả dụng trả chuỗi ba chữ số lẻ. Dữ liệu quản trị không suy lịch còn trống từ trạng thái danh mục công khai.

#### `/api/chi-nhanh.php`

| Method | Action chính thức | Action cũ trả 404 | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach` | `list` | keyword, trang_thai tùy chọn | Danh sách quản trị | VT06 |
| GET | `danh-sach-hoat-dong` | `active-list` | keyword tùy chọn | Danh sách công khai của CN hoạt động | Public |
| GET | `chi-tiet` | `detail` | ma_cn | Chi nhánh kèm Kho | VT06; kho không nhất quán 409 |
| GET | `chi-tiet-cong-khai` | `public-detail` | ma_cn | Chi nhánh đang hoạt động | Public |
| GET | `chi-nhanh-cua-toi` | `my-branch` | — | Chi nhánh theo phiên; thêm Kho cho VT05, Ma_Kho cho VT04 | VT02–05; CN của mình |
| POST | `them` | `create` | Ten_CN, Dia_Chi, Phuong_Xa, Tinh_Thanh, SDT, Email | Chi nhánh + kho; 201 | VT06; trùng địa chỉ 409 |
| POST | `cap-nhat` | `update` | Ma_CN và patch liên hệ/địa chỉ/tên | Chi nhánh + kho | VT05 CN mình chỉ SDT/Email; VT06 toàn quyền theo allowlist |
| GET | `kiem-tra-ngung-hoat-dong` | `check-deactivate` | ma_cn | can_deactivate và blockers | VT06; kiểm tư vấn |
| POST | `cap-nhat-trang-thai` | `update-status` | Ma_CN, Trang_Thai | Chi nhánh + kho sau ghi | VT06; có blocker 409 kèm data |

#### `/api/ton-kho.php`

| Method | Action chính thức | Action cũ trả 404 | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `theo-sku` | `by-sku` | ma_sku | Ma_SKU và Chi_Nhanh[] có SL_Kha_Dung | Public; chỉ CN/kho hợp lệ |
| GET | `kha-dung` | `availability` | ma_sku, ma_cn | Ma_SKU, Ma_CN, SL_Kha_Dung | Public; theo một CN, thiếu dòng tồn hợp lệ trả 0.000 |
| GET | `kiem-tra-so-luong` | `check-quantity` | ma_sku, ma_cn, so_luong | Tồn, lượng yêu cầu và Du_Ton_Kho | Public; số lượng mua nguyên |
| GET | `nhieu-sku` | `batch` | ma_cn, ma_sku[] tối đa 50 mã duy nhất | Ma_CN và Danh_Sach_SKU | Public; một CN, không kết quả một phần |

#### `/api/danh-muc-dich-vu.php`

| Method | Action chính thức | Action cũ trả 404 | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach-cong-khai` | `public-list` | keyword, ma_cn, ma_dm_dv, loai_tc tùy chọn | Danh mục có dịch vụ cung cấp[] | Public |
| GET | `danh-sach` | `list` | keyword, trang_thai tùy chọn | Danh mục quản trị[] | VT06 |
| GET | `chi-tiet` | `detail` | ma_dm_dv | Danh mục quản trị | VT06 |
| POST | `them` | `create` | Ten_DM_DV, Mo_Ta tùy chọn | Danh mục; 201 | VT06 |
| POST | `cap-nhat` | `update` | Ma_DM_DV; patch Ten_DM_DV/Mo_Ta | Danh mục | VT06 |
| POST | `cap-nhat-trang-thai` | `update-status` | Ma_DM_DV, Trang_Thai | Danh mục | VT06; thay điều kiện công khai |

#### `/api/dich-vu.php`

| Method | Action chính thức | Action cũ trả 404 | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach-cong-khai` | `public-list` | keyword, ma_cn, ma_dm_dv, loai_tc tùy chọn | Dịch vụ cung cấp[] | Public |
| GET | `chi-tiet-cong-khai` | `public-detail` | ma_dv; bộ lọc công khai | Dịch vụ công khai | Public; không được cung cấp 404 |
| GET | `chi-nhanh-cung-cap` | `available-branches` | ma_dv; bộ lọc hợp lệ để tìm dịch vụ | CN đang cung cấp[] | Public |
| GET | `danh-sach` | `list` | keyword, ma_dm_dv, loai_tc, trang_thai tùy chọn | Dịch vụ quản trị[] | VT06 |
| GET | `chi-tiet` | `detail` | ma_dv | Dịch vụ quản trị | VT06 |
| POST | `them` | `create` | Ma_DM_DV, Ten_DV, Gia_DV, Thoi_Luong_Phut, Loai_TC_Tiep_Nhan; Mo_Ta tùy chọn | Dịch vụ; 201 | VT06; danh mục phải hoạt động |
| POST | `cap-nhat` | `update` | Ma_DV; patch trường dịch vụ | Dịch vụ | VT06; kiểm trùng trong danh mục |
| POST | `cap-nhat-trang-thai` | `update-status` | Ma_DV, Trang_Thai | Dịch vụ | VT06 |
| GET | `theo-chi-nhanh` | `branch-list` | ma_cn, có thể bỏ với VT05 | Ma_CN và Danh_Sach_Dich_Vu cấu hình | VT05 CN mình, VT06 mọi CN |
| GET | `chi-nhanh-theo-dich-vu` | `service-branches` | ma_dv | Ma_DV và Chi_Nhanh cấu hình | VT06 |
| POST | `cap-nhat-dich-vu-chi-nhanh` | `update-branch-service` | Ma_CN, Ma_DV, Dang_Mo boolean | Cấu hình sau ghi | VT05 CN mình, VT06 mọi CN; kiểm điều kiện mở |

#### `/api/loai-phong.php`

| Method | Action chính thức | Action cũ trả 404 | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach-cong-khai` | `public-list` | Bộ lọc tiêu chuẩn lưu trú | Loại phòng công khai[] có giá và CN | Public |
| GET | `chi-tiet-cong-khai` | `public-detail` | ma_loai_phong; bộ lọc | Loại phòng công khai có giá và CN | Public |
| GET | `chi-nhanh-cung-cap` | `available-branches` | ma_loai_phong; bộ lọc | CN cung cấp[] | Public; không cam kết còn phòng theo ngày |
| GET | `danh-sach` | `list` | keyword, ma_loai_phong và bộ lọc tiêu chuẩn | Loại phòng quản trị[] | VT05/06; tiêu chuẩn toàn hệ thống |
| GET | `chi-tiet` | `detail` | ma_loai_phong | Loại phòng quản trị | VT05/06 |
| POST | `them` | `create` | Ten_Loai_Phong, Suc_Chua_Toi_Da; loài, giới hạn cân nặng và mô tả tùy chọn | Loại phòng; 201 | VT06 |
| POST | `cap-nhat` | `update` | Ma_Loai_Phong; patch tiêu chuẩn | Loại phòng | VT06; lịch đang có dữ liệu không phù hợp 409 |

#### `/api/phong.php`

| Method | Action chính thức | Action cũ trả 404 | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach` | `list` | ma_cn, ma_loai_phong, trang_thai, keyword tùy chọn | Phòng và tiêu chuẩn[] | VT02/03/05 giới hạn CN; VT06 mọi CN |
| GET | `chi-tiet` | `detail` | ma_phong | Phòng và tiêu chuẩn | VT02/03/05 giới hạn CN; VT06 mọi CN |
| GET | `tong-hop` | `summary` | Filter như danh-sach | Tổng số phòng vật lý và Theo_Trang_Thai | VT02/03/05 giới hạn CN; VT06 mọi CN |
| POST | `them` | `create` | Ma_CN, Ma_Loai_Phong, Ten_Phong, Khu_Vuc | Phòng; 201 | VT05 CN mình, VT06 mọi CN |
| POST | `cap-nhat` | `update` | Ma_Phong; patch tên/khu vực/loại | Phòng | VT05 CN mình, VT06 mọi CN; kiểm lịch khi đổi loại |
| POST | `cap-nhat-trang-thai` | `update-status` | Ma_Phong, Trang_Thai | Phòng sau đổi trạng thái | VT03 chỉ vệ sinh trong CN, VT05 trong CN, VT06 mọi CN; chuyển sai/lịch mở 409 |

#### `/api/bang-gia-luu-tru.php`

| Method | Action chính thức | Action cũ trả 404 | Request | `data` khi thành công | Quyền, phạm vi và lỗi đặc thù |
| --- | --- | --- | --- | --- | --- |
| GET | `danh-sach-cong-khai` | `public-list` | ma_loai_phong; bộ lọc lưu trú | Gói giá công khai[] | Public; loại phòng đủ điều kiện |
| GET | `danh-sach` | `list` | ma_loai_phong, so_gio, dang_hoat_dong tùy chọn | Gói giá quản trị[] | VT05/06; tiêu chuẩn toàn hệ thống |
| GET | `chi-tiet` | `detail` | ma_bg | Gói giá quản trị | VT05/06 |
| POST | `them` | `create` | Ma_Loai_Phong, Ten_Goi, So_Gio, Don_Gia | Goi_Gia và warnings; 201 | VT06; trùng loại và số giờ 409 |
| POST | `cap-nhat` | `update` | Ma_BG; patch tên/số giờ/giá | Goi_Gia và warnings | VT06; gói đã dùng không đổi số giờ |
| POST | `cap-nhat-trang-thai` | `update-status` | Ma_BG, Dang_Hoat_Dong boolean | Goi_Gia và warnings | VT06 |

## Shared Core, cấu hình và Database

- **PDO và require.** `Config/database.php` có duy nhất một định nghĩa `database(): PDO`, trả cùng instance trong request. Kiểm trùng 265 tên hàm/lớp theo cách PHP tra tên và kiểm casing 61 đường dẫn require/file chuyển tiếp. Nạp toàn bộ Controller trong cùng tiến trình thành công. Đường dẫn `Config/` và `database/` khớp tên thực.
- **Auth và stamp.** Giữ nguyên chữ ký `currentUser()`, `requireLogin()`, `requireRole(array)`, `requireDataScope(?string, ?string)`, `csrfToken()`, `checkCsrf()` và `accountById(string, string, bool = false)`. `accountById()` vẫn gọi `timTaiKhoanTheoMa()`. Stamp nội bộ dùng trạng thái tài khoản, vai trò, phiên bản và hồ sơ/chi nhánh. Guard mới `yeuCauVaiTroNhanVien()` gọi `requireRole()` rồi kiểm `Ma_NV` tại API vận hành Minh. Các tiêu chuẩn loại phòng/giá vẫn cho `VT05` có hồ sơ đọc toàn hệ thống khi chưa gán CN, còn dữ liệu phòng cụ thể vẫn giới hạn CN.
- **Router và nền tảng chạy.** `public/index.php` giữ allowlist HTML của Lương; `routes/web.php` là danh sách tham chiếu. Các URL JSON đi thẳng qua file. Server PHP trên Windows chạy HTTP và Chrome headless trên checkout đã merge. Yêu cầu PHP 8.2, `pdo_mysql`, `mbstring`, `session` và `openssl`. `composer check-platform-reqs` đạt với vendor hiện tại. PHPMailer từ lockfile hoạt động qua SMTP STARTTLS giả lập ở luồng reset và cấp tài khoản nhân viên. Cấu hình reset vẫn dùng các biến `PAWNEST_RESET_*`, `PAWNEST_SMTP_*` và `PAWNEST_MAIL_FROM`. Gmail thật và triển khai Linux/HTTPS chưa kiểm thử trong đợt này.
- **Schema thử.** MySQL 8.4.11, `lower_case_table_names=1` trên Windows, datadir/cổng loopback riêng. Khởi tạo từ SQL chính thức `01–06` và sample `08` trên instance thử, bỏ script xóa schema `00`, giữ Event Scheduler OFF. Metadata khớp 46 bảng, 46 PK, 85 FK, 26 UNIQUE, 40 CHECK, 8 view, 6 function, 13 procedure, 20 trigger và 2 event. Đối chiếu casing 37 tên bảng tham chiếu trực tiếp trong PHP với DDL. 103 operation đã chạy qua PDO trên schema này, gồm các nhánh ghi, ENUM/flags, số DECIMAL và ràng buộc thao tác. Những truy vấn nhánh chưa chạy ngoài phạm vi nghiệp vụ hiện tại không được suy thành PASS.
- **SQL và quyết định mở.** `09_Test_Cases.sql` chạy trên instance thử. Phụ thu mốc phút, giá vốn bình quân, view và tổng tiền dòng đơn/hóa đơn khớp kỳ vọng của sample. Lịch sử sample đã đi qua routine/trigger trong quá trình import. Hai event được xác nhận tồn tại; chưa chạy theo lịch. Repo giữ thư mục `database/`, không có migration đã duyệt bổ sung bảng audit, timestamp địa chỉ hay tọa độ. SKU mới có các dòng tồn khi tất cả kho/CN đủ điều kiện. Tạo kho mới cho SKU cũ hiện đọc trả `0.000` nhưng không phát sinh dòng tồn. Chính sách backfill vẫn chờ hai owner. [Database](../../database/) · [Quyết định 11–12/12](decisions-11-12.md)

## Kết quả kiểm thử sau sửa

Mỗi bộ test dùng instance MySQL riêng, nạp cùng DDL/sample và dữ liệu fixture, gửi HTTP tới PHP 8.2.12. Các ca đồng thời dùng hai PHP server, hai phiên và cùng DB thử. Lượt HTTP Minh và các ca giao nhau gồm 346 request gồm cả kiểm quyền và lỗi hợp đồng. Đã rà conflict marker và chạy `git diff --check`. PHP lint **164 file**. Các kết quả HTTP/DB dưới đây được chạy lại sau bản sửa, trừ phần mô tả kết quả trước sửa.

| Phân hệ | Chủ sở hữu | Trường hợp kiểm thử | Kết quả mong đợi | Kết quả thực tế | PASS/FAIL/NOT TESTED |
| --- | --- | --- | --- | --- | --- |
| Auth & tương thích | Lương | 8 action, URL/action cũ mới, email/SĐT, sáu vai trò, dữ liệu sai, CSRF và Session | Hợp đồng status/envelope đúng; phiên đổi hoặc hết hiệu lực đúng thời điểm | Các ca thành công và lỗi có kiểm soát khớp. Tổng suite Lương 1.121 request API và 32 kiểm tra guard/trang; so 162 tổ hợp bổ sung với tên chính thức | PASS |
| Đăng ký từ form | Lương/Mỹ | Chrome headless với form của nhánh merge | Form gửi đủ xác nhận, Backend tạo khách | Form vắng `password_confirmation` và nhận JSON 400. Tạo qua API đầy đủ trả 201. Hai login và hai logout trên Chrome trả 200 | FAIL ở form |
| Reset/cấp tài khoản | Lương | SMTP giả lập, gửi HTML/plain, fragment, reset, replay và cấu hình lỗi | Tạo link hợp lệ, reset đổi hash, phiên cũ hết hiệu lực và lỗi cấu hình đúng hợp đồng | Hai bộ URL/action reset chạy được; replay 400, phiên cũ 401, SMTP thiếu cấu hình 503 | PASS |
| Hồ sơ cá nhân | Lương | Sửa liên hệ, trùng, đổi mật khẩu | Ghi đúng chủ và thu hồi phiên | Sửa/đọc lại đúng, trùng 409, mật khẩu cũ sai bị chặn, phiên cũ hết hiệu lực | PASS |
| Địa chỉ | Lương | CRUD, mặc định, truy cập địa chỉ người khác | Mặc định duy nhất, sai chủ bị chặn | Thêm hai, đổi mặc định, sửa/xóa, kiểm sai chủ 404 trên cả hai bộ tên | PASS |
| Thú cưng | Lương | CRUD, hồ sơ có lịch sử, khôi phục, sai chủ | Xóa cứng khi đủ điều kiện, ẩn/khôi phục khi có lịch sử, sai chủ bị chặn | Vòng đời đúng, sai chủ 404, không mất lịch sử | PASS |
| Quản lý khách và nhân viên | Lương | Tạo/sửa khách, DTO theo role; cấp mới, sửa hồ sơ, đổi quyền, khóa/mở, chuyển CN | Chỉ trong phạm vi, thông tin quản trị theo quyền | Qua hai bộ tên với DTO và trạng thái đúng; ngoài CN trả lỗi theo từng hợp đồng | PASS |
| Catalog và SKU | Lương | Public/CRUD, loại trừ SKU ngừng, trùng, giá DECIMAL, kho và rollback | Catalog công khai phản ánh trạng thái; ghi nhất quán | 54 action Lương thành công theo từng bộ tên, đủ 18 GET/36 POST. Trong ca giao nhau, SKU trùng đồng thời nhận 201 và 409, một dòng tồn mỗi kho. CN ngừng làm tạo SKU trả 409 và không để lại SKU | PASS |
| Hợp đồng API Minh | Minh | Toàn bộ 49 action, sai method, action cũ, khách, sai role, thiếu CSRF và JSON lỗi | 31 GET, 18 POST chạy theo contract; action Anh 404 JSON; sai method 405 đúng Allow | Đủ 49 action thành công. 49 action Anh và 49 sai method đúng kỳ vọng; 35 ca khách, 35 sai role, 18 sai CSRF, 18 JSON lỗi đúng status | PASS |
| Chi nhánh/kho | Minh | Danh sách, chi tiết, CN của tôi, tạo/sửa/ngừng, trùng địa chỉ, transaction | Một kho mỗi CN; từ chối trùng/sai CN; lỗi rollback cả cặp | Kho và CN đồng trạng thái; CN có blocker trả 409. Ném lỗi fixture qua transaction owner sau hai INSERT, cả hai bảng giữ nguyên số dòng | PASS |
| Grooming | Minh | Danh mục, dịch vụ, giá, cấu hình CN, role và công khai | Giá đúng, scope CN, trạng thái hiệu lực cập nhật | Giá chuỗi DECIMAL đúng, nhánh khác 403, đóng danh mục/dịch vụ làm chi tiết công khai 404 | PASS |
| Lưu trú | Minh | Loại/phòng/giá, trùng, kiểu giá, trạng thái, scope | Cùng tiêu chuẩn, phạm vi đúng, giá được công khai theo gói | Trùng 409, ngoài CN 403, VT03 chỉ đổi vệ sinh, bật/tắt gói giờ thay kết quả công khai | PASS |
| Auth vận hành | Minh + Lương | Fixture VT06 thiếu hồ sơ; thử cả 35 action bảo vệ và GET công khai | Từ chối actor thiếu Ma_NV, public giữ hành vi | Trước sửa, 6 GET quản trị trả 200 và POST tạo danh mục Grooming trả 201. Sau sửa, cả 35 action bảo vệ trả 403; 14 GET public hoạt động. VT05 thiếu CN vẫn đọc chuẩn toàn hệ thống khi có hồ sơ, API phòng giới hạn CN trả 403 | PASS sau sửa |
| Phạm vi sau khóa/chuyển CN | Minh + Lương | Thao tác nhân viên qua Lương, đọc chi nhánh/phòng qua Minh bằng phiên cũ/mới | Phiên cũ bị từ chối; phiên mới chỉ truy cập CN/role hiện hành | Chuyển, khóa, đổi role đều vô hiệu phiên cũ. Sau login lại, CN mới truy cập được, CN cũ bị chặn; VT04 có mã kho và bị chặn API phòng | PASS |
| SKU và tồn | Minh + Lương | Tạo SKU qua Lương, đọc theo CN qua Minh, ngừng/xóa và rollback | Cùng mã SKU/CN, tồn 0 và không xóa sai khi còn lịch sử hoặc tồn | SKU mới có đúng số dòng theo kho; khi ngừng Catalog trả 404, tồn trả 409 và giữ dòng. SKU mới chưa dùng xóa kèm dòng rỗng. SP mẫu có tồn từ chối ngừng | PASS |
| Cạnh tranh CN/SKU | Minh + Lương | Hai PHP server cùng ngừng CN và tạo SKU | CN/kho đổi trạng thái nguyên tử; tạo SKU thấy CN đã ngừng thì rollback | Ngừng CN trả 200, tạo SKU trả 409; trạng thái CN/kho khớp và không còn SKU dở dang | PASS |
| Kho mới và SKU cũ | Minh + Lương | Tạo CN/kho rồi đọc tồn SKU cũ | Hành vi đọc đã công bố là 0.000 nếu chưa có dòng | GET trả 0.000; DB xác nhận chưa có dòng tồn của SKU cũ trong kho mới | PASS đọc; backfill PENDING |
| Helper PHP liên BE | Minh + Lương | Các Controller nạp chung; lookup khách/pet có khóa, nhánh, tồn, loại/phòng/giá và chống TX lồng | Hàm cũ/mới khớp, cùng PDO, sai chủ không có bản ghi | Reflection 25 hàm và AuthError khớp nền Lương. Lookup sai chủ null; tiêu chuẩn lưu trú từ dữ liệu thử từ chối nhóm khác chủ; điều phối ghi lưu trú từ chối TX lồng | PASS |
| SQL chính thức | Minh | Tạo schema/sample riêng và chạy `09_Test_Cases.sql` | Routines/views đọc được, số liệu kiểm mẫu khớp | Đủ object và constraint như metadata ở trên, phí/giá vốn/tổng đơn và hóa đơn mẫu khớp | PASS |
| Đặt lịch và pet | Minh + Lương | Consumer thật tạo lịch với pet ẩn/sai chủ, đua tạo lịch với ẩn/xóa | Kiểm owner/trạng thái dưới cùng TX với booking | Chưa có endpoint tạo booking. Đã kiểm lookup/guard và tiêu chuẩn trên fixture, chưa có ca E2E đặt lịch hoặc cạnh tranh với booking thật | NOT TESTED |
| Kho nghiệp vụ, đơn/POS, voucher, hóa đơn/thanh toán | Minh + Lương | Consumer gọi routine, giữ tồn, hủy/xuất, tạo và đối soát chứng từ | Lock, transaction và idempotency theo hợp đồng | Có schema, routine và helper đọc, chưa có HTTP workflow hoặc lớp điều phối chung trong source merge | NOT TESTED |
| Môi trường đích | Minh + Lương, Mỹ + Định | Gmail thật, Postman thủ công, Linux/HTTPS, Event Scheduler và FE nghiệp vụ | Môi trường đích và consumer hoạt động với hợp đồng | Chạy Chrome Auth, PHP CLI server và SMTP giả lập. Các hạng mục còn lại chưa chạy trong đợt này | NOT TESTED |

Sau khi chuẩn hóa tên, `yeuCauVaiTroNhanVien(array $roles): array` là khai báo hàm mới duy nhất trong diff Backend từ mốc merge. Đã đổi tên trên 20 lời gọi tại Controller và adapter. Reflection xác nhận chữ ký, và đối chiếu source xác nhận phần Shared Core đã bàn giao khớp mốc merge. Hồi quy trên MySQL 8.4.11 biệt lập đạt 49 action Minh, gồm 35 action bảo vệ trả 403 cho tài khoản thiếu hồ sơ và 14 GET công khai. Lint đạt 13 file PHP liên quan.

## Lỗi, xử lý và file thay đổi

| Mức | Phát hiện | Xử lý hoặc bàn giao |
| --- | --- | --- |
| **CRITICAL** | Trước sửa, Minh dùng role để vào các API vận hành nhưng chưa kiểm hồ sơ nhân viên. Fixture VT06 có tài khoản hợp lệ và `Ma_NV=null` thực hiện được thao tác quản trị, trong khi API quản trị của Lương trả 403. | Thêm `yeuCauVaiTroNhanVien()` trong Shared Core, tái dùng `requireRole()` và chỉ áp dụng kiểm bổ sung tại các adapter/Controller vận hành Minh. Chữ ký Auth cũ, Session và điều kiện vai trò/CN hiện hành được bảo toàn. Đã xác nhận lại 35 action bảo vệ. |
| **MEDIUM** | README sau merge vẫn nói nhánh thiếu Composer/lock và vendor không được dùng. Máy mới có thể bỏ qua dependency cho endpoint email. | Sửa README theo source tích hợp và dẫn về cấu hình vận hành SMTP. |
| **HIGH · FE** | Form đăng ký thiếu `password_confirmation`, đã tái hiện bằng Chrome. | Mỹ xử lý form trong `public/js/XacThuc.js`; API tiếp tục trả 400 theo hợp đồng. |
| **MEDIUM · dependency** | Mã F trong bàn giao Minh lệch số hàng Excel. Các mô tả nền trong Shared Skill và một số bảng kết quả cũ đứng ở mốc trước merge. | Dùng bảng kiểm kê source ở trên khi ghép FE. Nhóm cập nhật Shared Skill theo đợt riêng. |
| **PENDING · hợp đồng** | Kho mới thiếu dòng tồn của SKU cũ; cơ chế audit trạng thái tài khoản, tự chọn địa chỉ mặc định theo timestamp và tọa độ chưa có schema đã duyệt. | Minh/Lương chốt khởi tạo/backfill kho và các migration trước khi nối writer phụ thuộc. API tồn giữ nghĩa đọc 0.000 với cặp hợp lệ chưa có dòng. |
| **PENDING · transaction** | Khi ghép writer kho/booking, thứ tự khóa branch → tài nguyên → lịch/pet, thời điểm xác thực lại actor dưới khóa và idempotency chưa được xác nhận trên consumer thật. Gate ghi F12/F18/F19 chỉ bao phủ writer tham gia hợp đồng. | Chốt với Minh/Lương trước wiring. Kiểm thêm trường hợp phiên bị thu hồi sau khi request ghi đã qua guard, và bộ ca cạnh tranh với booking, giữ/xuất kho thực tế. |

File đã sửa gồm `app/Core/Auth.php`, sáu Controller Minh `ChiNhanhController.php`, `DanhMucDichVuController.php`, `DichVuController.php`, `LoaiPhongController.php`, `PhongController.php`, `BangGiaLuuTruController.php` và sáu adapter tương ứng trong `public/api/`. Ngoài code, cập nhật `README.md` và thêm báo cáo này. File chuyển tiếp và mapping của Lương vẫn dùng được; action tiếng Anh Minh giữ chính sách 404 đã công bố.

## Mức sẵn sàng cho mốc 14/12

| Nghiệp vụ | Dependency đã xác nhận | Điều kiện còn thiếu |
| --- | --- | --- |
| Giỏ hàng | Phiên khách, Catalog/SKU và tra cứu tồn theo CN cùng đọc mã chuẩn; trạng thái SKU/cha ảnh hưởng đúng đến các API đọc | Chốt quy tắc giỏ nhiều CN, mapping DTO và vòng đời tồn. Chưa có API giỏ ghi hoặc xử lý mua ngay trong merge. |
| Đơn, checkout, POS | Có helper khóa CN hoạt động, lookup SKU và tồn, DTO khách/nhân viên, SQL cho tồn/voucher/hóa đơn | Chốt giá và tồn dưới cùng transaction, đối soát, chống lặp và rollback. Chưa có lớp điều phối checkout/đơn, consumer giữ/xuất kho và luồng thanh toán để nghiệm thu. |
| Đặt lịch | Có lookup pet theo chủ dưới khóa, lịch sử cho guard xóa pet, hiệu lực dịch vụ theo CN, tiêu chuẩn phòng và giá | Chốt kiểm `Dang_Hoat_Dong` của pet dưới TX ghi, gate/khóa phòng và pet với Minh, kiểm mở/giá/thời lượng tại thời điểm ghi. Chưa có API tạo lịch, giữ chỗ hay thanh toán. |

Nền đã có bằng chứng cho Auth, PDO, JSON, các lookup và luồng đọc liên BE. Ba luồng nghiệp vụ trên vẫn chờ xác nhận hợp đồng ghi và ca E2E trước khi nghiệm thu triển khai.
