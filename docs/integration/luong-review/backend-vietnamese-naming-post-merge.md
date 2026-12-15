# Chuẩn hóa tên Backend sau merge fullstack

**Ngày 15/12/2026 · `merge/test` tại `493898ef32058536d1211cef39772c2a2a08d924` · Phụ trách Backend Lương**

Bản này chuẩn hóa tên PHP và chuyển toàn bộ lời gọi API đang dùng trong checkout sang các tên tiếng Việt chính thức. Giữ method, request/response, session, CSRF, vai trò, phạm vi bản ghi, Credential Stamp, named lock và quyền sở hữu transaction. Đợt này dùng cùng instance PDO trong mỗi request và không đổi schema hay tạo nghiệp vụ mới.

## Mốc và phạm vi

- HEAD trùng ref local `origin/merge/test`. Hai cha là `fc03fac` (PR Backend #6) và `d5ee56d` (nhánh hợp nhất FE). Đầu nhánh `BE/luong@5624049`, `BE/minh@26d26d6`, `fe/dinh@534134d` và `fe/my@acc3085` đều có trong lịch sử HEAD. Bản vá phân quyền tài khoản khách ở `public/index.php` và thay đổi vị trí tài liệu nghiệm thu Lương đã có trong working tree trước đợt này. Bản đối chứng HTTP lấy source working tree trước refactor để bao gồm bản vá phân quyền. [Review Backend](../backend-post-merge-review.md) · [Review fullstack](fullstack-post-merge-review.md)
- Đối chiếu AGENTS, ba Skill, Shared Service Contract và Excel sheet **Kế hoạch**. Hàng 4–12 liên quan Auth/CRUD/quyền của Lương và consumer Mỹ/Định, hàng 13–20 liên quan phần chi nhánh/kho/dịch vụ/phòng của Minh và Catalog/SKU của Lương, hàng 62–73 và 88–92 ghi điều kiện tích hợp, hồi quy và bàn giao. Sửa consumer Backend của Minh ở mức tên/path, không sửa luật nghiệp vụ của Minh. Với FE, sửa URL/action và lời gọi PHP cấp CSRF ở layout. [Phân công](../../../.agents/skills/pawnest-integration/references/team-ownership.md) · [Excel](../../../BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx)

## File, class và hàm

| Thành phần cũ | Thành phần sau chuẩn hóa |
| --- | --- |
| `app/Core/Auth.php` | [app/Core/XacThuc.php](../../../app/Core/XacThuc.php). Controller, API và router nạp file này. |
| `app/Controllers/AuthController.php` | Bỏ file chuyển tiếp. [app/Controllers/XacThucController.php](../../../app/Controllers/XacThucController.php) là file triển khai đã có. |
| `AuthError`, `ChiNhanhException`, `DichVuException`, `LuuTruException`, `TonKhoException` | `LoiXacThuc`, `LoiChiNhanh`, `LoiDichVu`, `LoiLuuTru`, `LoiTonKho`. Giữ kế thừa và cách adapter ánh xạ lỗi. |
| `routes/bi-danh-api.php` | Bỏ launcher cũ trả `false`. Lệnh hiện hành là `php -S localhost:8000 -t public` hoặc `run.bat`. |
| Tên PHP còn lại và biến nghiệp vụ | Các file Model/Controller/Service đã theo PascalCase. Chuẩn hóa tên hằng nội bộ về tiếng Việt và biến cục bộ nghiệp vụ ở Core/Controller/Model/Service/adapter. Giữ tên tham số PHP hiện có vì caller có thể dùng named arguments. |

| Nhóm | Tên trước | Tên hiện hành |
| --- | --- | --- |
| Xác thực | `startAuthSession()` | `batDauPhienXacThuc()` |
| Xác thực | `endAuthSession()` | `ketThucPhienXacThuc()` |
| Xác thực | `currentUser()` | `nguoiDungHienTai()` |
| Xác thực | `requireLogin()` | `yeuCauDangNhap()` |
| Xác thực | `requireRole()` | `yeuCauVaiTro()` |
| Xác thực | `requireDataScope()` | `kiemTraPhamViDuLieu()` |
| Xác thực | `checkCsrf()` | `kiemTraCsrf()` |
| Xác thực | `csrfToken()` | `layCsrfToken()` |
| Dịch vụ và danh mục | `maGrooming()` | `maDanhMucHoacDichVu()` |
| Dịch vụ và danh mục | `trangThaiGrooming()` | `trangThaiDichVuHopLe()` |
| Dịch vụ và danh mục | `loaiThuCungGrooming()` | `loaiThuCungTiepNhan()` |
| Dịch vụ và danh mục | `boLocGrooming()` | `boLocDanhMucVaDichVu()` |
| Dịch vụ và danh mục | `giaGrooming()` | `giaDichVuHopLe()` |
| Dịch vụ và danh mục | `thoiLuongGrooming()` | `thoiLuongDichVuHopLe()` |
| Dịch vụ và danh mục | `duLieuGrooming()` | `duLieuDanhMucHoacDichVu()` |
| Dịch vụ và danh mục | `giaoDichGrooming()` | `giaoDichDanhMucVaDichVu()` |
| Dịch vụ và danh mục | `yeuCauDanhMucGrooming()` | `yeuCauDanhMucDichVu()` |
| Dịch vụ và danh mục | `kiemTraTrungTenGrooming()` | `kiemTraTrungTenDanhMucHoacDichVu()` |
| Dịch vụ và danh mục | `sinhMaGrooming()` | `sinhMaDanhMucHoacDichVu()` |
| Dịch vụ và danh mục | `capNhatGrooming()` | `capNhatDanhMucHoacDichVu()` |
| Dịch vụ và danh mục | `docGroomingCongKhai()` | `docDichVuChamSocCongKhai()` |
| Dịch vụ và danh mục | `xuLyYeuCauCatalog()` | `xuLyYeuCauDanhMucSanPham()` |
| Dịch vụ và danh mục | `luuBanGhiCatalog()` | `luuBanGhiQuanTriSanPham()` |

`yeuCauVaiTroNhanVien(array $roles): array` đã có và giữ nguyên. Source không khai báo `requireStaffRole()`. Chuỗi gọi phiên hiện đi thẳng từ `nguoiDungHienTai()` đến `timTaiKhoanTheoMa()`. [Chữ ký PHP hiện hành](../../API_Auth.md#hợp-đồng-php-của-core-xác-thực)

**16 wrapper PHP đã bỏ**

| File | Wrapper → hàm chính |
| --- | --- |
| `XacThucController.php` | `authField → layTruongXacThuc`, `confirmedPassword → xacNhanMatKhau`, `registerAccount → dangKyTaiKhoan`, `loginAccount → dangNhapTaiKhoan`, `requestPasswordReset → yeuCauDatLaiMatKhau`, `resetPassword → datLaiMatKhauBangToken` |
| `TaiKhoan.php` | `accountById → timTaiKhoanTheoMa`, `credentialsByIdentifier → timThongTinDangNhap`, `activeResetAccount → timTaiKhoanDuDieuKienDatLaiMatKhau`, `updateResetPassword → capNhatMatKhauKhiDatLai`, `createCustomerAccount → taoTaiKhoanKhachHang` |
| `KhachHang.php`, `ThuCung.php`, `NhanVien.php` | `customerRecord → timHoSoKhachHang`, `customerPet → timThuCungCuaKhachHang`, `staffRecord → timHoSoNhanVien` |
| `SanPham.php` | `productRecord → timSanPhamTheoMa`, `productSku → timSkuSanPham` |

Các tên cần giữ gồm `database()`, `Config/database.php`, `PDO`, `RuntimeException`, `PHPMailer`, các API của thư viện, PHP built-in, SQL/DTO, cookie `pawnest_session`, key Session và HMAC. `email` ở payload đăng nhập vẫn được chấp nhận khi thiếu `identifier` để giữ hợp đồng dữ liệu. Các key `success/message/data/csrf_token` và `pawnest-data.csrfToken` giữ nguyên. Các biến PHP được chia sẻ giữa router và View như `$user`, các helper kỹ thuật dựng HTML và mode JS của form được giữ để bảo toàn việc render. Báo cáo cũ, các reference Skill theo baseline và bằng chứng lịch sử chứa tên trước đây để đối chiếu. Tài liệu hiện hành ghi chữ ký đang chạy. Hợp đồng Service đề xuất vẫn chờ nhóm xác nhận.

## Các API chính thức

Mọi file nằm dưới `/api/` và action truyền qua `?action=`. Bảy tên file cũ trong cột cuối đã được xóa. Tổng cộng bỏ 54 mapping action tiếng Anh của Lương. Sau khi qua các bước kiểm tra đứng trước định tuyến, action tiếng Anh nhận JSON `404` như action lạ. Request đến một file đã xóa nhận `404` từ web server. [API chung](../../API.md) · [Auth](../../API_Auth.md) · [Phân quyền](../../PhanQuyen.md)

| File | GET | POST | File cũ đã bỏ |
| --- | --- | --- | --- |
| `xac-thuc.php` | `thong-tin-ca-nhan` | `dang-ky`, `dang-nhap`, `dang-xuat`, `quen-mat-khau`, `dat-lai-mat-khau`, `cap-nhat-ho-so`, `doi-mat-khau` | `auth.php` |
| `dia-chi.php` | `danh-sach`, `chi-tiet` | `them`, `cap-nhat`, `xoa`, `dat-mac-dinh` | `addresses.php` |
| `thu-cung.php` | `danh-sach`, `chi-tiet`, `ngung-hoat-dong` | `them`, `cap-nhat`, `xoa`, `khoi-phuc` | `pets.php` |
| `san-pham.php` | `danh-muc`, `danh-sach`, `chi-tiet` | — | `products.php` |
| `nhan-vien.php` | `danh-sach`, `chi-tiet` | `them`, `cap-nhat-tai-khoan`, `cap-nhat-ho-so`, `doi-vai-tro`, `cap-nhat-trang-thai`, `chuyen-chi-nhanh` | `staff.php` |
| `khach-hang.php` | `danh-sach`, `chi-tiet` | `them`, `cap-nhat` | `customers.php` |
| `quan-tri-san-pham.php` | `danh-muc`, `chi-tiet-danh-muc`, `danh-sach`, `chi-tiet`, `chi-tiet-sku` | `them-danh-muc`, `cap-nhat-danh-muc`, `xoa-danh-muc`, `them-san-pham`, `cap-nhat-san-pham`, `xoa-san-pham`, `ngung-hoat-dong-san-pham`, `khoi-phuc-san-pham`, `them-sku`, `cap-nhat-sku`, `xoa-sku`, `ngung-hoat-dong-sku`, `khoi-phuc-sku` | `product-admin.php` |
| `chi-nhanh.php` | `danh-sach`, `danh-sach-hoat-dong`, `chi-tiet`, `chi-tiet-cong-khai`, `chi-nhanh-cua-toi`, `kiem-tra-ngung-hoat-dong` | `them`, `cap-nhat`, `cap-nhat-trang-thai` | — |
| `ton-kho.php` | `theo-sku`, `kha-dung`, `kiem-tra-so-luong`, `nhieu-sku` | — | — |
| `danh-muc-dich-vu.php` | `danh-sach-cong-khai`, `danh-sach`, `chi-tiet` | `them`, `cap-nhat`, `cap-nhat-trang-thai` | — |
| `dich-vu.php` | `danh-sach-cong-khai`, `chi-tiet-cong-khai`, `chi-nhanh-cung-cap`, `danh-sach`, `chi-tiet`, `theo-chi-nhanh`, `chi-nhanh-theo-dich-vu` | `them`, `cap-nhat`, `cap-nhat-trang-thai`, `cap-nhat-dich-vu-chi-nhanh` | — |
| `loai-phong.php` | `danh-sach-cong-khai`, `chi-tiet-cong-khai`, `chi-nhanh-cung-cap`, `danh-sach`, `chi-tiet` | `them`, `cap-nhat` | — |
| `phong.php` | `danh-sach`, `chi-tiet`, `tong-hop` | `them`, `cap-nhat`, `cap-nhat-trang-thai` | — |
| `bang-gia-luu-tru.php` | `danh-sach-cong-khai`, `danh-sach`, `chi-tiet` | `them`, `cap-nhat`, `cap-nhat-trang-thai` | — |

## Consumer và phần còn chờ

- [XacThuc.js](../../../public/js/XacThuc.js#L185) gọi POST `dang-ky`, `dang-nhap`, `dang-xuat`. [DatLich.js](../../../public/js/DatLich.js#L106) gọi GET `thong-tin-ca-nhan` trước khi kiểm form. [LeTan.js](../../../public/js/LeTan.js#L679) và [AdminConsole.js](../../../public/js/AdminConsole.js#L365) gọi POST `dang-xuat`. Tất cả dùng lại [P.api](../../../public/js/Chung.js#L107). Hai layout PHP dùng `layCsrfToken()` để cấp cùng dữ liệu bootstrap.
- Hồ sơ, đổi và đặt lại mật khẩu, địa chỉ, thú cưng còn các màn demo hoặc form chưa nối. Login SĐT chạy qua API, form login vẫn dùng input email. Định/Mỹ nhận phần wiring và trạng thái UI; Lương cung cấp hợp đồng hiện hành. Các bảng vận hành đọc thật qua PHP còn thiếu tích hợp ghi, phần demo vẫn dùng dữ liệu trình duyệt.
- Minh và Định/Mỹ tiếp tục xử lý chênh lệch HTML/API về phạm vi khách hàng, địa chỉ chi nhánh, tồn tại kho mới và điều kiện công khai lưu trú theo review fullstack. Đợt đổi tên không đổi SQL đọc, do đó các chênh lệch nghiệp vụ này vẫn còn. Giỏ, đơn, booking, POS và thanh toán chưa có luồng E2E thật đủ để nghiệm thu.
- Trong checkout không còn consumer PHP/JS của bảy URL cũ hay 16 wrapper PHP. Client hoặc collection Postman bên ngoài repo cần chuyển sang danh mục ở trên. Báo cáo và tài liệu hiện hành ghi theo runtime, chờ Minh/Mỹ/Định review chung. Không đánh dấu xác nhận các đề xuất Service hay chính sách còn PENDING.

## Hồi quy

Môi trường Windows, PHP 8.2.12, MySQL 8.4.11 trên loopback với datadir và session directory riêng, Event Scheduler OFF. Khởi tạo instance rỗng từ DDL 01–06 và sample 08. Cả snapshot trước refactor và working tree thử cùng DB biệt lập để đối chiếu GET. Những ca ghi chạy trên dữ liệu thử; không sửa schema dự án và không gửi email thật.

| Phạm vi | Kết quả thực tế | Trạng thái |
| --- | --- | --- |
| PHP, require/include và chữ ký | PHP lint **177/177**, JS syntax **27/27**. Nạp chung Controller/Model, một PDO. Reflection khớp **251** chữ ký theo mapping, gồm tên, kiểu, mặc định tham số và kiểu trả về. Đối chiếu token của **51 file PHP** chỉ thấy các biến đổi tên, dependency và alias đã liệt kê. | PASS kỹ thuật |
| HTTP trước/sau | **629 request**, **188 assertion** khớp, gồm ca bổ sung xóa mềm và khôi phục thú cưng có lịch sử. 103 action trước/sau trả đúng `405` và `Allow` khi dùng sai method. Cả **49 GET** trả cùng JSON nghiệp vụ trên dữ liệu giống nhau, với CSRF riêng từng phiên. | PASS API |
| Hồi quy tên cũ | 54 action Lương cũ và 49 action Minh cũ trả JSON `404` trên URL chính thức. Các URL đã bỏ trả `404` web server với từng action cũ tương ứng. | PASS API |
| Auth, phiên và quyền | Đăng ký/confirm/trùng, login email/SĐT, CSRF, sửa hồ sơ, đổi mật khẩu và logout đạt. Đủ 6 role, DTO rút gọn VT02, quyền chủ và CN. Phiên cũ bị từ chối sau khóa, đổi role, chuyển CN hoặc đổi mật khẩu. Reset thử bằng token HMAC của fixture và chặn replay; thiếu SMTP trả `503`. | PASS API |
| Ghi nghiệp vụ hiện có | Kiểm địa chỉ/thú cưng, khách tại quầy, nhân viên, danh mục/sản phẩm/SKU, chi nhánh, Grooming và loại/phòng/gói. Thú có lịch sử được ẩn và khôi phục với cùng mã. Đã thử SKU trùng `409`, giá DECIMAL chuỗi, tồn mới theo chi nhánh và thay đổi công khai theo trạng thái. | PASS API cho các ca đã gọi |
| Chrome headless 158 | Đăng ký confirm lệch/chấp nhận, login, reload, sidebar và URL sai vai trò cho 6 role. Đăng xuất theo header khách, lễ tân và portal. Form booking đã gọi kiểm phiên thật rồi dừng ở validation thiếu thú. Catalog/SKU/Grooming/lưu trú đọc được. **15** phản hồi Auth JSON đúng URL, không có lỗi JS hoặc asset cùng origin trong các lượt này. | PASS E2E cho Auth và route đọc/điều hướng đã thử |
| Phần chưa nối và môi trường khác | CRUD demo, đặt booking thật, giao dịch giỏ/đơn/POS/thanh toán, SMTP thật và ca tranh chấp transaction đa luồng của đợt trước. | NOT TESTED E2E |

Không tự động commit, push hoặc merge. `git diff --check` đạt sau refactor.
