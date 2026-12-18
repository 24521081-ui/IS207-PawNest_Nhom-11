# Phân quyền PawNest

Quyền POS, nhận trả khách lẻ, VT04 theo chi nhánh và hoàn demo theo [hợp đồng hiện hành](API.md#hợp-đồng-hiện-hành-pos-nhận-trả-hoàn-demo-và-báo-cáo). Các ma trận có ngày bên dưới giữ phạm vi tại mốc đã ghi.

## F53 — Quyền đọc/in phiếu bán hàng sản phẩm

Ba GET `danh-sach-phieu-ban-hang`, `dieu-kien-phieu-ban-hang`, `chi-tiet-phieu-ban-hang` trên don-hang.php và HTML `phieu-ban-hang`/`danh-sach-phieu-ban-hang` dùng cùng guard:

| Vai trò | Phạm vi |
|---|---|
| VT01 | Ma_KH Session, chính chủ; không nhận quyền từ request, sai chủ 404. |
| VT02, VT05 | CN Session; sai CN bản ghi 404, lọc CN khác 403. |
| VT06 | Toàn hệ thống, có thể lọc CN. |
| VT03, VT04 | API và HTML 403. |
| Chưa đăng nhập/hết phiên | API và HTML 401, không có dữ liệu phiếu. |

F53 A6 cho VT02 đọc mọi phiếu cùng CN, không dùng phân công tiếp nhận làm điều kiện quyền đọc. Quyền tiếp nhận/hủy/giao cũ không đổi. Mọi người đọc vẫn cần đơn hoàn tất, mốc nhận hợp lệ, đủ chứng từ xuất và thu đã xác minh. Điều kiện false trả 200; nội dung phiếu chưa đủ điều kiện trả 409. POS tiền mặt và POS/COD demo đọc được khi đủ chứng từ theo API hiện hành. COD thật thiếu xác minh tiếp tục BLOCKED. Không mở quyền ghi đơn/tồn/voucher/hóa đơn/thu/hoàn hoặc giá vốn. [15 quyết định, quyền và kiểm thử](integration/luong-review/F53_luong.md).

Tên action trong các ma trận là tên chính thức. Backend kiểm quyền theo phiên và bản ghi, với CSRF cho request ghi. [Hợp đồng PHP của Core xác thực](API_Auth.md#hợp-đồng-php-của-core-xác-thực) · [Quy tắc danh tính và phiên](../.agents/skills/pawnest-development/references/authentication.md)

## Route và guard đang chạy

`public/index.php` dùng allowlist cho query `trang`. Các adapter JSON có entry point trong `public/api/`. Khoảng cách giữa route HTML và quyền API của từng phân hệ được ghi trong báo cáo fullstack.

| Route hoặc nhóm | Khách/phiên hết hiệu lực | VT01 | VT02–VT05 | VT06 |
|---|---|---|---|---|
| `tai-khoan*` đã đăng ký | 302 đến đăng nhập | 200 với route hợp lệ | 403 | 403 |
| 44 route vận hành theo role | 302 đến đăng nhập | 403 | Cần đúng role, `Ma_NV` và `Ma_CN` | Cần đúng role và `Ma_NV` |
| `khu-nhan-vien` và 13 route `van-hanh-*` | 302 đến đăng nhập | 403 | Cần quyền route, `Ma_NV` và `Ma_CN` | Cần quyền route và `Ma_NV` |
| Slug không đăng ký, ví dụ `?trang=van-hanh` | 404 | 404 | 404 | 404 |

Query hoặc menu không cấp quyền. Phân quyền bản ghi và phạm vi của thao tác ghi tiếp tục nằm ở Controller/Model phụ trách. [Kết quả phân quyền sau merge](integration/luong-review/fullstack-post-merge-review.md#4-kết-quả-kiểm-thử-thực-tế)

## Tác nhân theo Use Case và quyền còn PENDING

Các tác nhân dưới đây được ghi trong Use Case của Định. Khi wiring màn hoặc API, đối chiếu từng thao tác, nhóm dữ liệu và trạng thái với owner trước khi khai báo `vaiTro`. [Đặc tả Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m)

| Nhóm sườn | Tác nhân đã nêu trong Use Case | Phần còn chờ triển khai hoặc xác nhận |
|---|---|---|
| `TaiKhoanNhanVien` và tra cứu khách | Danh sách/tạo tài khoản nhân viên `VT05`, `VT06`. Phân quyền tài khoản `VT06`. Danh sách khách `VT02`, `VT05`, `VT06` theo phạm vi phù hợp. | API nhân viên và API đọc khách hàng theo ma trận ở dưới. Route HTML đọc theo cùng phạm vi API. Quyền ghi theo ma trận bên dưới. |
| `DonHang`, `LichDat`, `LuuTru` | Duyệt đơn, duyệt lịch `VT02`, `VT05`. Cập nhật trạng thái grooming `VT02`, `VT03`. Cập nhật trạng thái phòng `VT02`, `VT03`, `VT05`. | ACL cho các thao tác khác và ràng buộc chi nhánh, phân công, trạng thái của mỗi thao tác. |
| `Kho`, `DieuChuyenKho` | `VT04` lập phiếu nhập và kiểm kê, `VT05` duyệt phiếu kho theo Use Case. | Phạm vi phiếu và thao tác cụ thể theo hợp đồng kho. Điều chuyển liên kho nằm ngoài chính sách kho chi nhánh hiện hành. |
| `TongQuan`, `BaoCao`, `ChiNhanh` | Xem thống kê chi nhánh `VT05` trong CN của mình, `VT06` có thể chọn CN hoặc xem tổng hợp. Đổi trạng thái chi nhánh `VT06`. | Route dashboard, quyền thực tế của từng báo cáo và tập chỉ số. |
| `SanPham`, `DichVu`, `QuyenGop`, `ThanhToan` | Use Case nêu `VT06` cho xóa sản phẩm, dịch vụ grooming và thông tin quyên góp. | API tra cứu/ngừng sản phẩm theo ma trận bên dưới. Các thao tác quản trị còn lại và thanh toán, hoàn tiền, chỉnh giá theo từng hợp đồng. |

Quyền thiếu hợp đồng giữ **PENDING** tại `BE-AUTH-SCOPE`. Tham chiếu `BE-STOCK-BRANCH` cho quyết định kho đang áp dụng. [Quyết định mở](../.agents/skills/pawnest-development/references/pending-decisions.md)

## Bàn giao Minh, Mỹ và Định

- **Minh.** Gọi `yeuCauVaiTro(array $roles): array` với vai trò của action đã duyệt. Với chi tiết, đọc bản ghi bằng PDO rồi gọi `kiemTraPhamViDuLieu(?string $customerId, ?string $branchId): void` với mã trên bản ghi thực. Với danh sách, bind `Ma_CN` lấy từ hồ sơ của `VT02`–`VT05`; với `VT06` chỉ cho lọc nhiều chi nhánh hoặc tổng hợp khi hợp đồng action cho phép. Kiểm bản ghi tồn tại trước khi xử lý. Với ghi, kiểm phạm vi, phân công và trạng thái trên cùng bản ghi trong giao dịch. Dùng `kiemTraCsrf()` ở POST. `kiemTraPhamViDuLieu()` kiểm phạm vi, còn quyền chức năng do `yeuCauVaiTro()` kiểm riêng.
- **Mỹ và Định.** Dùng `P.api('api/xac-thuc.php?action=thong-tin-ca-nhan')`. `data` đã có `Ma_TK`, `Ho_Ten`, `Ma_VT`, `Ten_VT`, `Ma_NV`, `Ma_CN`. Hai mã cuối có thể `null`. Dùng `Ma_VT` để chọn điều hướng và danh sách menu theo ACL của các route đã mở. Với route chưa đăng ký, đợi hợp đồng tích hợp. Khi API trả `401`, chuyển về luồng đăng nhập. Khi `403`, báo thiếu quyền hoặc xử lý CSRF theo hợp đồng từng API. [Auth me](API_Auth.md#api-hiện-có)
- **Auth dùng lại.** `batDauPhienXacThuc()`, `nguoiDungHienTai(): ?array`, `yeuCauDangNhap(): array`, `yeuCauVaiTro(array $roles): array` và `kiemTraPhamViDuLieu(?string $customerId, ?string $branchId): void`. `nguoiDungHienTai()` đọc lại role, chi nhánh, trạng thái và credential stamp từ DB theo phiên. Khóa tài khoản, nghỉ việc hoặc đổi hash làm phiên cũ bị từ chối. Xem quy tắc thu hồi phiên nội bộ tại mục quản lý nhân viên.

## Kiểm thử thủ công

1. Dùng MySQL thử với hai chi nhánh và một tài khoản mỗi role. Gọi `GET /api/xac-thuc.php?action=thong-tin-ca-nhan` khi chưa đăng nhập để lấy CSRF. Dùng cùng cookie jar và CSRF đó khi login. Lấy CSRF mới từ login. Đối chiếu `Ma_VT`, `Ma_NV` và `Ma_CN` từ `thong-tin-ca-nhan` sau mỗi lần đổi tài khoản.
2. Gọi trực tiếp `GET /index.php?trang=tai-khoan`. Kiểm `302` khi là khách chưa đăng nhập, `200` với `VT01`, `403` với mỗi role nội bộ. Gọi `?trang=van-hanh` hoặc `/app/Views/VanHanh/TongQuan/TrangChinh.php` để kiểm `404` trên bản hiện tại.
3. Gọi trực tiếp route vận hành đúng và sai vai trò. Gọi API với bản ghi cùng và khác chi nhánh bằng tài khoản giới hạn.
4. Sau khi đăng nhập, khóa tài khoản hoặc đổi mật khẩu bằng phiên khác trên DB thử. Gọi lại URL được bảo vệ với cookie cũ. Route bảo vệ trả `302`, `thong-tin-ca-nhan` trả `401`. Với tài khoản đã khóa, login trả `403`.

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

Actor cần hồ sơ `Ma_NV` hợp lệ. `VT05` cần chi nhánh trong danh tính phía server. Kiểm action bằng `yeuCauVaiTro()`, kiểm bản ghi bằng `kiemTraPhamViDuLieu()` với CN từ DB, và lọc danh sách trực tiếp theo chi nhánh. Với thao tác ghi, Backend kiểm stamp và khóa actor/đích trong giao dịch. [API, DTO và kịch bản Postman](API.md#quản-lý-tài-khoản-và-hồ-sơ-nhân-viên)

| Action | VT01–VT04 | VT05 | VT06 |
|---|---|---|---|
| `danh-sach`, `chi-tiet`, `cap-nhat-tai-khoan`, `cap-nhat-ho-so` | Từ chối | Nhân viên `VT02`–`VT04` trong CN của mình | `VT02`–`VT05` trên hệ thống |
| `them` | Từ chối | Tạo `VT02`–`VT04` cùng CN đang hoạt động | Tạo `VT02`–`VT04` tại CN đang hoạt động |
| `doi-vai-tro` | Từ chối | Từ chối | Đổi giữa `VT02`–`VT04`, hoặc nâng nhân viên vận hành lên `VT05` khi tài khoản hoạt động, CN chưa có `VT05` và không còn công việc cần bàn giao |
| `cap-nhat-trang-thai` | Từ chối | Khóa/mở `VT02`–`VT04` cùng CN | Khóa/mở `VT02`–`VT04` trên hệ thống |
| `chuyen-chi-nhanh` | Từ chối | Từ chối | Chuyển `VT02`–`VT04` đang hoạt động giữa hai CN hoạt động khi không còn công việc mở |
| `nghi-viec` | Từ chối | VT02–VT04 cùng CN đã bàn giao, hết việc mở | Ghi nhận nghỉ việc cho `VT02`–`VT05` khi xác nhận bàn giao và không còn việc mở. `VT05` phải có quản lý thay thế đủ điều kiện cùng CN trong giao dịch. |

Khóa và đổi vai trò chặn công việc mở có liên kết trực tiếp trong lịch/phân công, lưu trú, phiếu kho, phụ thu, đơn/trả hàng hoặc giao dịch. Backend giữ nguyên lịch sử. Khóa/mở cần tài khoản cấp dưới trong phạm vi. Tự đổi trạng thái/quyền bị từ chối. Mở khóa yêu cầu nhân viên còn làm việc và CN hoạt động. Khi nâng lên `VT05`, giao dịch khóa chi nhánh và kiểm quản lý đã liên kết để tránh cấp trùng.

Credential stamp của `VT01` gồm hash mật khẩu và phiên bản tài khoản. Phiên và link reset VT01 phát hành trước thay đổi này cần lấy lại. Stamp nội bộ bao gồm hash, vai trò, trạng thái, phiên bản tài khoản, mã nhân viên, chi nhánh và trạng thái làm việc. API đẩy phiên bản thời gian tài khoản tiến lên khi đổi quyền hoặc trạng thái, kể cả khi khóa rồi mở trong cùng giây. Cookie cũ bị từ chối ở request bảo vệ tiếp theo và cần đăng nhập lại. Token reset của mọi vai trò ký kèm stamp. Thay đổi hồ sơ liên hệ tài khoản nội bộ cũng làm đổi stamp. Các luồng ghi nhạy cảm về sau cần giữ nguyên nguyên tắc tăng phiên bản và kiểm actor dưới khóa trước khi giao công việc mới.

**Minh.** `timHoSoNhanVien($employeeId, true)` đọc hồ sơ nhân viên và cho phép khóa bằng PDO hiện có trong giao dịch. Dùng `Ma_NV`, `Ma_TK`, `Ma_CN`, `Ma_VT`, `Trang_Thai_Lam_Viec` và `Trang_Thai_Tai_Khoan` để xác thực actor/nhân viên được giao. Kiểm vai trò, cùng CN, trạng thái đang làm việc và tài khoản hoạt động theo Use Case kho, đặt lịch hoặc chăm sóc trước khi ghi. Kết quả thiếu/ngoài scope phải chặn nghiệp vụ. Giữ DTO cho consumer theo đúng mục đích, gồm các trường tối thiểu.

GET `chi-tiet` trả CCCD/lương đúng phạm vi quản lý. Ghi CCCD chỉ khi tạo. Chỉ VT06 có quyền chỉnh lương. `them` có thể cấp thông tin một lần hoặc gửi link thiết lập qua Auth. Tất cả sáu vai trò dùng `thong-tin-ca-nhan`, `cap-nhat-ho-so` và `doi-mat-khau` cho chính mình. Nhật ký khóa/mở vẫn PENDING. VT06 thay quản lý, ghi nhận nghỉ việc và tiếp nhận lại hồ sơ nhân viên cũ. Nghỉ việc khóa tài khoản liên kết, thu hồi phiên và link reset đã phát hành, đồng thời giữ nguyên lịch sử nghiệp vụ. [Quyết định 15/12](integration/decisions-15-12-luong.md)

## Quản lý danh sách và chi tiết tài khoản

Chỉ VT06 có hồ sơ nhân viên được truy cập màn Tài khoản và hai action GET `danh-sach-tai-khoan`, `chi-tiet-tai-khoan`. Màn này mở hồ sơ nhân viên hoặc khách hàng để thực hiện thao tác ghi theo guard của phân hệ tương ứng. `VT05` giữ quyền quản lý cấp dưới hoặc khách có giao dịch tại CN qua các màn riêng. [Hợp đồng đọc tài khoản](API_Auth.md#đọc-tài-khoản-vận-hành)

## API đọc khách hàng trong vận hành

Use Case **Xem danh sách tài khoản khách hàng** ghi rõ quyền đọc cho Tổng quản lý, Quản lý chi nhánh và Nhân viên lễ tân. `Khach_Hang` có `Ma_TK` nullable và không có `Ma_CN`. Hàng 12 của Excel giao đọc/sửa hồ sơ cho Backend. Phạm vi và trường được phép sửa theo bảng dưới. [Use Case tài khoản](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m)

| Action trong `/api/khach-hang.php` | VT01, VT03, VT04 | VT02 | VT05 | VT06 |
|---|---|---|---|---|
| `danh-sach`, `chi-tiet` | `403` | Tra cứu khách có đơn/lịch tại CN của phiên. DTO mã, tên, SĐT. | Đọc khách có đơn/lịch tại CN của phiên. Có email hồ sơ và thông tin liên kết `VT01`. | Đọc toàn hệ thống, gồm khách chưa có tài khoản hoặc chưa có giao dịch. Có email hồ sơ và thông tin liên kết `VT01`. Chi tiết có địa chỉ nhận hàng và thú cưng đang hoạt động. |
| `them` | `403` | Tạo hồ sơ tại quầy | Tạo hồ sơ tại quầy | Tạo hồ sơ tại quầy |
| `cap-nhat` | `403` | Khách có đơn/lịch thuộc CN | Khách có đơn/lịch thuộc CN | Toàn hệ thống |
| `cap-nhat-trang-thai` | Từ chối | Từ chối | Theo CN có giao dịch, kiểm giao dịch mở của khách ở mọi CN | Toàn hệ thống, kiểm giao dịch mở của khách ở mọi CN |

Backend dùng `yeuCauVaiTro()` và yêu cầu hồ sơ nhân viên, cùng CN không `null` cho vai trò giới hạn. `Ma_CN` trong query chỉ được dùng để thu hẹp danh sách. Điều kiện `EXISTS` trên `Don_Hang` hoặc `Dat_Lich` cùng `Ma_KH`/`Ma_CN` kiểm phạm vi trong chính truy vấn danh sách và chi tiết. Từ chối đoán mã khách ngoài CN bằng `404` khi gọi detail. Lễ tân không lọc theo liên kết hoặc trạng thái tài khoản, không tìm theo email. Chi tiết VT02/05 có thú cưng thuộc phạm vi CN. Sổ địa chỉ chỉ hiện cho VT06 ở màn quản lý. [API khách hàng](API.md#quản-lý-khách-hàng-vận-hành)

Khách online chỉ được ghi địa chỉ hồ sơ và ghi chú qua API vận hành. Khóa/mở khách đã có API. Phần audit vẫn PENDING. C5 cho phép tra cứu chính xác SĐT toàn hệ thống theo hạn mức. C6 dùng xác minh email cho duy nhất một hồ sơ offline khớp cả hai thông tin liên hệ. [Quyết định 15/12](integration/decisions-15-12-luong.md)

## API quản trị danh mục, sản phẩm và SKU

Use Case **Xóa sản phẩm** yêu cầu Tổng quản lý kiểm tồn, tham chiếu và lịch sử. Các action ghi ở hàng 16 của Excel dùng quyền VT06. [Use Case sản phẩm](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m)

| Action `/api/quan-tri-san-pham.php` | VT01 | VT02 | VT03 | VT04 | VT05 | VT06 |
|---|---|---|---|---|---|---|
| `danh-muc`, `chi-tiet-danh-muc`, `danh-sach`, `chi-tiet`, `chi-tiet-sku` | `403` | `403` | `403` | `403` | `403` | Đọc dữ liệu Catalog quản trị theo DTO được công bố. |
| Tạo/sửa/xóa danh mục, sản phẩm, SKU, giá bán, ngừng và khôi phục | `403` | `403` | `403` | `403` | `403` | Thực hiện theo validation, ràng buộc kho và lịch sử của API. |
| Upload ảnh sản phẩm và SKU | `403` | `403` | `403` | `403` | `403` | Có hồ sơ nhân viên hợp lệ |

`yeuCauVaiTro(['VT06'])` và `Ma_NV` phía server bảo vệ API. POST kiểm CSRF và phiên dưới khóa. Tồn kho, quyền chi nhánh và giá vốn tiếp tục do luồng của Minh quản lý. [Hợp đồng quản trị sản phẩm](API.md#quản-trị-danh-mục-sản-phẩm-và-sku)

## Giỏ, đơn hàng, trả hàng và ảnh hồ sơ

VT01 chỉ truy cập giỏ, đơn, ảnh thú cưng và sổ địa chỉ của chính mình. VT05 cùng CN và VT06 có thể duyệt yêu cầu trả toàn đơn. Duyệt phiếu chưa ghi nhận nhập lại hay hoàn tiền. Ảnh Catalog hợp lệ đọc công khai theo trạng thái sản phẩm/SKU. [Hợp đồng API](API.md#đơn-mua-hàng-và-trả-hàng)

## Phạm vi dữ liệu ngày 17/12

VT01 quản lý địa chỉ và thú cưng chính chủ. VT02/VT05 xem thú cưng của khách có giao dịch tại CN. VT03 chỉ đọc thú cưng của phân công đang phục vụ. VT04 chỉ xem địa chỉ đơn được giao. VT02/04 cần đúng Ma_NV_Ho_Tro và chi nhánh của đơn, VT05 cần cùng CN. VT06 xem toàn hệ thống theo nghiệp vụ. Các quyền đọc trên không cấp quyền sửa sổ địa chỉ hoặc thú cưng của khách.

VT02/05/06 được tạo hồ sơ tại quầy và tra cứu bằng SĐT chính xác. Khách chưa phát sinh giao dịch cần sửa hồ sơ được chuyển VT06. Nghỉ việc chặn tự thao tác ở mọi vai trò. [API theo nghiệp vụ](API.md#tra-cứu-khách-và-dữ-liệu-phục-vụ-nghiệp-vụ-ngày-1712)

## Đơn mua hàng ngày 15/12

> Phần dưới giữ mốc 15/12. Từ F48–F50 ngày 18/12, VT06 được xác nhận giao ở action mới và xét trả toàn hệ thống; quyền hủy đơn VT06 vẫn PENDING. [Hợp đồng giao/trả](integration/luong-review/F48_F50_luong.md).

| F48–F50 | VT01 | VT02 | VT04 | VT05 | VT06 |
|---|---|---|---|---|---|
| Giao danh sách/chi tiết/xác nhận trả trước | Theo dõi đơn mình, không xác nhận | CN và phân công hiện hành | Từ chối | Cùng CN | Hệ thống |
| Gửi/xem/rút Chờ Duyệt | Chính chủ | Từ chối | Từ chối thao tác khách | Không thao tác thay khách | Không thao tác thay khách |
| Xem yêu cầu và ảnh minh chứng | Chính chủ | Từ chối | Lịch sử Ma_NV_Nhan chính mình/CN | Cùng CN | Hệ thống |
| Duyệt/từ chối | Từ chối | Từ chối | Từ chối | Cùng CN | Hệ thống |
| Nhận trả/RETURN_IN/hoàn tiền/hoàn tất | Từ chối | Từ chối | BLOCKED phân công/contract | BLOCKED contract | BLOCKED contract |

VT03 không có action giao/trả mới. Không cấp quyền giá vốn từ các quyền đọc này. Session quyết định actor/CN; Ma_NV_Ho_Tro vẫn là phân công đơn cũ, Ma_NV_Nhan chỉ chứng minh người đã nhận trước đó, không dùng như cơ chế phân công mới. Không ghi Ma_NV_Ho_Tro làm người xác nhận giao hàng. Actor xác nhận giao chưa có cột/audit riêng, phần này PARTIAL.

VT01 xem, đối soát payOS và hủy đơn của chính mình. VT02 và VT05 xem, tiếp nhận và hủy trong chi nhánh theo Use Case hủy đơn. VT02 chỉ thao tác đơn chưa gán hoặc do mình phụ trách. VT05 đọc đơn toàn chi nhánh. VT03, VT04 và VT06 chưa được cấp các action mới vận hành trong đợt này. Quyền hủy toàn hệ thống VT06 giữ PENDING.

Tiếp nhận chỉ từ Chờ Xử Lý, duy trì giữ tồn đã ghi, gán Ma_NV_Ho_Tro và chuyển Đang Chuẩn Bị. Hủy chặn đơn đã xuất hoặc đã hoàn thành. Webhook chỉ đổi dữ liệu sau chữ ký payOS và đối soát mã link, mã tham chiếu giao dịch và số tiền. [HTTP Contract](API.md#thanh-toán-payos-và-xử-lý-đơn-ngày-1512)

## Kho và POS deadline 16/12

Quyền mới chỉ áp dụng `/api/kho.php`, không tự mở rộng quyền tiếp nhận/hủy ở API 15/12. Lương được giao trực tiếp API/Controller/Model/Service và FE liên quan; Database/SQL/giá vốn do Minh quản lý.

| Nghiệp vụ | VT01/khách vãng lai | VT02 | VT03 | VT04 | VT05 | VT06 |
|---|---|---|---|---|---|---|
| Tồn/sổ kho nội bộ | Từ chối | CN mình | CN mình | CN mình | CN mình | Toàn hệ thống |
| Đọc/lập/sửa phiếu nhập, kiểm kê, hao hụt chưa chốt | Từ chối | Từ chối | Từ chối | CN mình | CN mình | Chọn CN |
| Duyệt ba loại phiếu; từ chối hao hụt | Từ chối | Từ chối | Từ chối | Từ chối | CN mình | Toàn hệ thống |
| Hủy nhập/kiểm kê Nháp | Từ chối | Từ chối | Từ chối | CN mình | CN mình | Toàn hệ thống |
| Xem/bàn giao đơn xuất | Từ chối | Không có quyền API xuất mới | Từ chối | Đúng CN và Ma_NV_Ho_Tro | CN mình | Toàn hệ thống |
| POS báo giá | Từ chối | CN mình | Từ chối | Từ chối | CN mình | Chọn CN |
| Giá vốn qua API mới | Từ chối | Từ chối | Từ chối | Từ chối | Chưa mở | Chưa mở |
| Chốt bán POS / giảm thủ công | Từ chối | BLOCKED / không được giảm | Từ chối | Từ chối | BLOCKED / PENDING | BLOCKED / PENDING |

CN nhân viên lấy Session, query/body giả CN khác bị chặn; bản ghi cũng được kiểm theo CN thật. VT04 không tự nhận mọi đơn trong CN khi chưa được phân công. Ma_NV_Ho_Tro đang dùng cho người tiếp nhận, cần hợp đồng phân công kho riêng trước khi nới quyền. Đơn giá nhập trên phiếu không phải giá vốn bình quân. Chưa có trạng thái gửi duyệt/từ chối kiểm kê hoặc hủy hao hụt nên không mở quyền giả cho các action đó. [Hợp đồng và 56 quyết định](integration/luong-review/deadline-16-12-luong.md).

Sau Final Fix, VT05 dùng `branch-kho`, `quan-ly-don-mua` và `quan-ly-chi-tiet-don-mua&id=...`. `branch-dashboard&view=inventory`/`branch-orders` redirect sau guard; không cấp quyền từ query. Menu active/tiêu đề theo màn thật, tổng quan lấy phần kho từ API cùng CN Session. Preview giữ dữ liệu mẫu. LR-01 không mở role: đủ tiền xác minh và hoàn riêng phần dư được tiếp tục, còn hoàn do hủy/ý định hủy/thiếu tiền/legacy chưa phân loại vẫn chặn. VT06 không tự có quyền hủy đơn qua API VT02/VT05; quyền xem tồn không mở giá vốn. [Final Fix](integration/luong-review/luong-final-fix.md).
