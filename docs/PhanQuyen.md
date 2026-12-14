# Phân quyền PawNest

Tên action trong các ma trận là tên chính thức sau refactor. Alias dùng chung kiểm tra phiên, CSRF và quyền. [Bảng đổi tên và hướng dẫn chuyển đổi](integration/luong-naming-refactor.md#đối-chiếu-endpoint-và-action).

Danh tính, mã VT01–VT06 và cách kiểm role/branch/owner duy trì tại [authentication](../.agents/skills/pawnest-development/references/authentication.md). Chữ ký guard ở [integration-contract](../.agents/skills/pawnest-development/references/integration-contract.md).

## Route và guard đang chạy

Lương phụ trách Backend quyền, Định phụ trách layout nội bộ theo Excel hàng 9. `public/index.php` xử lý `?trang=...` bằng allowlist đang chạy. `routes/web.php` là bản route map tham chiếu. Các API JSON có entry point riêng. Bản kiểm kê tại `BE/luong`, nền `7b16000`.

Allowlist HTML hiện có **0 route vận hành**. View dưới `app/Views/VanHanh/` nằm ngoài document root `public/`, gồm 47 tệp sườn trong các nhóm `TongQuan`, `TaiKhoanNhanVien`, `ChiNhanh`, `DonHang`, `LichDat`, `LuuTru`, `DichVu`, `SanPham`, `Kho`, `DieuChuyenKho`, `ThanhToan`, `QuyenGop`, `BaoCao`. API nhân viên và API đọc khách hàng có entry point JSON riêng. Các route cửa hàng cùng chủ đề tiếp tục là route công khai hiện có.

Khi một route `VanHanh/` được khai báo trong allowlist, router kiểm Session trước khi render và chỉ xét các vai trò nội bộ được khai báo trong `vaiTro` của chính route đó. Danh sách vắng hoặc rỗng từ chối cả `VT06`. Nhân viên cần hồ sơ có `Ma_NV`. `VT02`–`VT05` cần `Ma_CN`. `VT06` có thể có `Ma_CN: null`, tùy scope của action đã được cấp. Quyền trên từng bản ghi vẫn thuộc phần xử lý nghiệp vụ.

| Route hoặc nhóm | Khách/phiên hết hiệu lực | VT01 | VT02 | VT03 | VT04 | VT05 | VT06 |
|---|---|---|---|---|---|---|---|
| 11 route `tai-khoan*` đã đăng ký | `302` đến `dang-nhap` | `200` với trang hợp lệ | `403` | `403` | `403` | `403` | `403` |
| Slug vận hành chưa đăng ký, ví dụ `?trang=van-hanh` | `404` | `404` | `404` | `404` | `404` | `404` | `404` |
| Route `VanHanh/` đã khai báo trong fixture, thiếu `vaiTro` | `302` | `403` | `403` | `403` | `403` | `403` | `403` |
| Route `VanHanh/` đã khai báo trong fixture, có `vaiTro` | `302` | `403` | Chỉ khi có trong danh sách và đúng hồ sơ/CN | Cùng điều kiện | Cùng điều kiện | Cùng điều kiện | Chỉ khi có trong danh sách và có hồ sơ NV |

Các route khách đã đăng ký gồm `tai-khoan`, `tai-khoan-ho-so`, `tai-khoan-thu-cung`, `tai-khoan-them-thu-cung`, `tai-khoan-sua-thu-cung`, `tai-khoan-don-hang`, `tai-khoan-chi-tiet-don-hang`, `tai-khoan-lich-dat`, `tai-khoan-chi-tiet-lich-dat`, `tai-khoan-quyen-gop` và `tai-khoan-chi-tiet-quyen-gop`.

## Tác nhân theo Use Case và quyền còn PENDING

Các tác nhân dưới đây được ghi trong Use Case của Định. Khi wiring màn hoặc API, đối chiếu từng thao tác, nhóm dữ liệu và trạng thái với owner trước khi khai báo `vaiTro`. [Đặc tả Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m)

| Nhóm sườn | Tác nhân đã nêu trong Use Case | Phần còn chờ triển khai hoặc xác nhận |
|---|---|---|
| `TaiKhoanNhanVien` và tra cứu khách | Danh sách/tạo tài khoản nhân viên `VT05`, `VT06`. Phân quyền tài khoản `VT06`. Danh sách khách `VT02`, `VT05`, `VT06` theo phạm vi phù hợp. | API nhân viên và API đọc khách hàng theo ma trận ở dưới. Route HTML và các quyền ghi khách hàng còn PENDING. |
| `DonHang`, `LichDat`, `LuuTru` | Duyệt đơn, duyệt lịch `VT02`, `VT05`. Cập nhật trạng thái grooming `VT02`, `VT03`. Cập nhật trạng thái phòng `VT02`, `VT03`, `VT05`. | ACL cho các thao tác khác và ràng buộc chi nhánh, phân công, trạng thái của mỗi thao tác. |
| `Kho`, `DieuChuyenKho` | `VT04` lập phiếu nhập và kiểm kê, `VT05` duyệt phiếu kho theo Use Case. | Phạm vi phiếu và thao tác cụ thể theo hợp đồng kho. Điều chuyển liên kho nằm ngoài chính sách kho chi nhánh hiện hành. |
| `TongQuan`, `BaoCao`, `ChiNhanh` | Xem thống kê chi nhánh `VT05` trong CN của mình, `VT06` có thể chọn CN hoặc xem tổng hợp. Đổi trạng thái chi nhánh `VT06`. | Route dashboard, quyền thực tế của từng báo cáo và tập chỉ số. |
| `SanPham`, `DichVu`, `QuyenGop`, `ThanhToan` | Use Case nêu `VT06` cho xóa sản phẩm, dịch vụ grooming và thông tin quyên góp. | API tra cứu/ngừng sản phẩm theo ma trận bên dưới. Các thao tác quản trị còn lại và thanh toán, hoàn tiền, chỉnh giá theo từng hợp đồng. |

Quyền thiếu hợp đồng giữ **PENDING** tại `BE-AUTH-SCOPE`. Tham chiếu `BE-STOCK-BRANCH` cho quyết định kho đang áp dụng. [Quyết định mở](../.agents/skills/pawnest-development/references/pending-decisions.md)

## Bàn giao Minh, Mỹ và Định

- **Minh.** Gọi `requireRole(array $roles): array` với vai trò của action đã duyệt. Với chi tiết, đọc bản ghi bằng PDO rồi gọi `requireDataScope(?string $customerId, ?string $branchId): void` với mã trên bản ghi thực. Với danh sách, bind `Ma_CN` lấy từ hồ sơ của `VT02`–`VT05`; với `VT06` chỉ cho lọc nhiều chi nhánh hoặc tổng hợp khi hợp đồng action cho phép. Kiểm bản ghi tồn tại trước khi xử lý. Với ghi, kiểm phạm vi, phân công và trạng thái trên cùng bản ghi trong giao dịch. Dùng `checkCsrf()` ở POST. `requireDataScope()` kiểm phạm vi, còn quyền chức năng do `requireRole()` kiểm riêng.
- **Mỹ và Định.** Dùng `P.api('api/xac-thuc.php?action=thong-tin-ca-nhan')`. `data` đã có `Ma_TK`, `Ho_Ten`, `Ma_VT`, `Ten_VT`, `Ma_NV`, `Ma_CN`. Hai mã cuối có thể `null`. Dùng `Ma_VT` để chọn điều hướng và danh sách menu theo ACL của các route đã mở. Với route chưa đăng ký, đợi hợp đồng tích hợp. Khi API trả `401`, chuyển về luồng đăng nhập. Khi `403`, báo thiếu quyền hoặc xử lý CSRF theo hợp đồng từng API. [Auth me](API_Auth.md#api-hiện-có)
- **Auth dùng lại.** `startAuthSession()`, `currentUser(): ?array`, `requireLogin(): array`, `requireRole(array $roles): array` và `requireDataScope(?string $customerId, ?string $branchId): void`. `currentUser()` đọc lại role, chi nhánh, trạng thái và credential stamp từ DB theo phiên. Khóa tài khoản, nghỉ việc hoặc đổi hash làm phiên cũ bị từ chối. Xem quy tắc thu hồi phiên nội bộ tại mục quản lý nhân viên.

## Kiểm thử thủ công

1. Dùng MySQL thử với hai chi nhánh và một tài khoản mỗi role. Gọi `GET /api/xac-thuc.php?action=thong-tin-ca-nhan` khi chưa đăng nhập để lấy CSRF. Dùng cùng cookie jar và CSRF đó khi login. Lấy CSRF mới từ login. Đối chiếu `Ma_VT`, `Ma_NV` và `Ma_CN` từ `thong-tin-ca-nhan` sau mỗi lần đổi tài khoản.
2. Gọi trực tiếp `GET /index.php?trang=tai-khoan`. Kiểm `302` khi là khách chưa đăng nhập, `200` với `VT01`, `403` với mỗi role nội bộ. Gọi `?trang=van-hanh` hoặc `/app/Views/VanHanh/TongQuan/TrangChinh.php` để kiểm `404` trên bản hiện tại.
3. Trên bản thử có route fixture `VanHanh/`, kiểm login redirect, việc từ chối `VT01`, từ chối mọi tài khoản khi thiếu `vaiTro` và từ chối role ngoài danh sách khi gọi URL trực tiếp. Kiểm một role chi nhánh với hai bản ghi khác chi nhánh. Kiểm `VT06` trên cùng hai bản ghi với action có cấp role và kiểm `403` ở action ngoài quyền.
4. Sau khi đăng nhập, khóa tài khoản hoặc đổi mật khẩu bằng phiên khác trên DB thử. Gọi lại URL được bảo vệ với cookie cũ. Fixture trả `302`, `thong-tin-ca-nhan` trả `401`. Với tài khoản đã khóa, login trả `403`.

## Kết quả HTTP ngày 12/12/2026

PHP 8.2.12, MySQL 8.4.11 biệt lập trên loopback, DDL chọn lọc từ schema V3. Bộ thử gọi router thật cho các URL hiện hành và một bản sao tạm của cùng router có thêm route và view fixture để kích hoạt guard `VanHanh/`. Fixture scope đọc mã chi nhánh thực trên MySQL thử và gọi `requireDataScope()` trước khi render.

| Ca | Kết quả |
|---|---|
| URL thực, truy cập thẳng | **PASS**. Kiểm 11 route khách với người chưa đăng nhập và đủ sáu vai trò. Slug vận hành chưa khai báo và đường dẫn trực tiếp đến view trả `404`. |
| Guard route fixture | **PASS**. Khách chưa đăng nhập nhận `302`, `VT01` nhận `403`, route thiếu `vaiTro` từ chối tất cả role đã login. Các route fixture chỉ render đúng role khai báo, kể cả khi URL giả `Ma_VT` hoặc `Ma_CN`. |
| Scope ở fixture và hồ sơ nhân viên | **PASS**. `VT02`–`VT05` qua đúng CN, bị từ chối với CN khác hoặc thiếu CN. `VT06` qua hai CN ở fixture được cấp và nhận `403` ở fixture ngoài quyền. Thiếu hồ sơ nhân viên bị từ chối. |
| Session đã mất hiệu lực | **PASS**. Sau khóa tài khoản, nghỉ việc, đổi mật khẩu hoặc logout, cookie phiên cũ bị từ chối. Login tài khoản khóa trả `403`. Đổi role hoặc CN thử nghiệm được đọc lại từ DB ở request kế tiếp. |
| API `me` và hồi quy | **PASS**. DTO đủ định danh. Đăng ký, login, CSRF, hồ sơ cá nhân, đổi mật khẩu, logout, địa chỉ và thú cưng qua ca HTTP. Reset qua token HMAC thử và chặn dùng lại token đều đạt. Forgot với SMTP thiếu cấu hình trả `503`. |
| Quyền trên bản ghi của API vận hành | **NOT TESTED** trong lượt guard router. Ca HTTP của API nhân viên được ghi tại hợp đồng API sau khi triển khai. |
| Gmail thật, menu FE và nghiệm thu Postman thủ công địa chỉ/thú cưng | **NOT TESTED** trong lượt này. Kết quả HTTP đã ghi cho địa chỉ và thú cưng được giữ nguyên theo yêu cầu. |

## API quản lý tài khoản và hồ sơ nhân viên

Actor cần hồ sơ `Ma_NV` hợp lệ. `VT05` cần chi nhánh trong danh tính phía server. Kiểm action bằng `requireRole()`, kiểm bản ghi bằng `requireDataScope()` với CN từ DB, và lọc danh sách trực tiếp theo chi nhánh. Với thao tác ghi, Backend kiểm stamp và khóa actor/đích trong giao dịch. [API, DTO và kịch bản Postman](API.md#quản-lý-tài-khoản-và-hồ-sơ-nhân-viên)

| Action | VT01–VT04 | VT05 | VT06 |
|---|---|---|---|
| `danh-sach`, `chi-tiet`, `cap-nhat-tai-khoan`, `cap-nhat-ho-so` | Từ chối | Nhân viên `VT02`–`VT04` trong CN của mình | `VT02`–`VT05` trên hệ thống |
| `them` | Từ chối | Tạo `VT02`–`VT04` cùng CN đang hoạt động | Tạo `VT02`–`VT04` tại CN đang hoạt động |
| `doi-vai-tro` | Từ chối | Từ chối | Đổi giữa `VT02`–`VT04`, hoặc nâng nhân viên vận hành lên `VT05` khi tài khoản hoạt động, CN chưa có `VT05` và không còn công việc cần bàn giao |
| `cap-nhat-trang-thai` | Từ chối | Khóa/mở `VT02`–`VT04` cùng CN | Khóa/mở `VT02`–`VT04` trên hệ thống |
| `chuyen-chi-nhanh` | Từ chối | Từ chối | Chuyển `VT02`–`VT04` đang hoạt động giữa hai CN hoạt động khi không còn công việc mở |

Khóa và đổi vai trò chặn công việc mở có liên kết trực tiếp trong lịch/phân công, lưu trú, phiếu kho, phụ thu, đơn/trả hàng hoặc giao dịch. Backend giữ nguyên lịch sử. Khóa/mở cần tài khoản cấp dưới trong phạm vi. Tự đổi trạng thái/quyền bị từ chối. Mở khóa yêu cầu nhân viên còn làm việc và CN hoạt động. Khi nâng lên `VT05`, giao dịch khóa chi nhánh và kiểm quản lý đã liên kết để tránh cấp trùng.

Credential stamp giữ công thức cũ cho `VT01`. Stamp nội bộ bao gồm hash, vai trò, trạng thái, phiên bản tài khoản, mã nhân viên, chi nhánh và trạng thái làm việc. API đẩy phiên bản thời gian tài khoản tiến lên khi đổi quyền hoặc trạng thái, kể cả khi khóa rồi mở trong cùng giây. Cookie cũ bị từ chối ở request bảo vệ tiếp theo và cần đăng nhập lại. Token reset nội bộ ký kèm stamp, phiên và token nội bộ phát hành trước thay đổi này cần đăng nhập hoặc yêu cầu lại. Thay đổi hồ sơ liên hệ tài khoản nội bộ cũng làm đổi stamp. Các luồng ghi nhạy cảm về sau cần giữ nguyên nguyên tắc tăng phiên bản và kiểm actor dưới khóa trước khi giao công việc mới.

**Minh.** `timHoSoNhanVien($employeeId, true)` đọc hồ sơ nhân viên và cho phép khóa bằng PDO hiện có trong giao dịch. Dùng `Ma_NV`, `Ma_TK`, `Ma_CN`, `Ma_VT`, `Trang_Thai_Lam_Viec` và `Trang_Thai_Tai_Khoan` để xác thực actor/nhân viên được giao. Kiểm vai trò, cùng CN, trạng thái đang làm việc và tài khoản hoạt động theo Use Case kho, đặt lịch hoặc chăm sóc trước khi ghi. Kết quả thiếu/ngoài scope phải chặn nghiệp vụ. Giữ DTO cho consumer theo đúng mục đích, gồm các trường tối thiểu.

GET `chi-tiet` trả CCCD/lương đúng phạm vi quản lý. Ghi CCCD chỉ khi tạo, lương thuộc quyền chưa được cấp. `them` có thể cấp thông tin một lần hoặc gửi link thiết lập qua Auth. Tất cả sáu vai trò dùng `thong-tin-ca-nhan`, `cap-nhat-ho-so` và `doi-mat-khau` cho chính mình. Audit khóa/mở và nghỉ việc đang **BLOCKED**. Bàn giao/thay thế VT05 và trở lại làm việc còn **PENDING**. [Quyết định 11–12/12](integration/decisions-11-12.md)

## API đọc khách hàng trong vận hành

Use Case **Xem danh sách tài khoản khách hàng** ghi rõ quyền đọc cho Tổng quản lý, Quản lý chi nhánh và Nhân viên lễ tân. `Khach_Hang` có `Ma_TK` nullable và không có `Ma_CN`. Hàng 12 của Excel giao đọc/sửa hồ sơ cho Backend nhưng chưa chốt actor và field được sửa. [Use Case tài khoản](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m)

| Action trong `/api/khach-hang.php` | VT01, VT03, VT04 | VT02 | VT05 | VT06 |
|---|---|---|---|---|
| `danh-sach`, `chi-tiet` | `403` | Tra cứu khách có đơn/lịch tại CN của phiên. DTO mã, tên, SĐT. | Đọc khách có đơn/lịch tại CN của phiên. Có email hồ sơ và thông tin liên kết `VT01`. | Đọc toàn hệ thống, gồm khách chưa có tài khoản hoặc chưa có giao dịch. Có email hồ sơ và thông tin liên kết `VT01`. |
| `them` | `403` | Tạo hồ sơ tại quầy | Tạo hồ sơ tại quầy | Tạo hồ sơ tại quầy |
| `cap-nhat` | `403` | Khách có đơn/lịch thuộc CN | Khách có đơn/lịch thuộc CN | Toàn hệ thống |
| Khóa/mở khi có audit | Từ chối | Từ chối | Theo CN có giao dịch, kiểm giao dịch mở toàn hệ thống | Toàn hệ thống, kiểm giao dịch mở toàn hệ thống |

Backend dùng `requireRole()` và yêu cầu hồ sơ nhân viên, cùng CN không `null` cho vai trò giới hạn. `Ma_CN` trong query chỉ được dùng để thu hẹp danh sách. Điều kiện `EXISTS` trên `Don_Hang` hoặc `Dat_Lich` cùng `Ma_KH`/`Ma_CN` kiểm phạm vi trong chính truy vấn danh sách và chi tiết. Từ chối đoán mã khách ngoài CN bằng `404` khi gọi detail. Lễ tân không lọc theo liên kết tài khoản hoặc tìm theo email. [API khách hàng](API.md#quản-lý-khách-hàng-vận-hành)

Khách online chỉ được ghi địa chỉ hồ sơ và ghi chú qua API vận hành. Khóa/mở khách hàng chờ audit. Phạm vi khách chưa phát sinh giao dịch, liên kết hồ sơ và quyền đọc dữ liệu liên quan trong màn quản trị chờ `BE-AUTH-SCOPE`. [Quyết định 11–12/12](integration/decisions-11-12.md)

## API quản trị danh mục, sản phẩm và SKU

Use Case **Xóa sản phẩm** yêu cầu Tổng quản lý kiểm tồn, tham chiếu và lịch sử. Các action ghi ở hàng 16 của Excel dùng quyền VT06. [Use Case sản phẩm](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m)

| Action `/api/quan-tri-san-pham.php` | VT01 | VT02 | VT03 | VT04 | VT05 | VT06 |
|---|---|---|---|---|---|---|
| `danh-muc`, `chi-tiet-danh-muc`, `danh-sach`, `chi-tiet`, `chi-tiet-sku` | `403` | `403` | `403` | `403` | `403` | Đọc dữ liệu Catalog quản trị theo DTO được công bố. |
| Tạo/sửa/xóa danh mục, sản phẩm, SKU, giá bán, ngừng và khôi phục | `403` | `403` | `403` | `403` | `403` | Thực hiện theo validation, ràng buộc kho và lịch sử của API. |
| Upload ảnh | PENDING | PENDING | PENDING | PENDING | PENDING | PENDING theo INT-09 |

`requireRole(['VT06'])` và `Ma_NV` phía server bảo vệ API. POST kiểm CSRF và phiên dưới khóa. Tồn kho, quyền chi nhánh và giá vốn tiếp tục do luồng của Minh quản lý. [Hợp đồng quản trị sản phẩm](API.md#quản-trị-danh-mục-sản-phẩm-và-sku)
