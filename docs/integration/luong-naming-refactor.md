# Bàn giao chuẩn hóa tên Backend Lương

Ngày 13/12/2026 trên nhánh `BE/luong`, HEAD `7b16000`. Mốc so sánh là working tree trước refactor, gồm các API, Model, Controller và tài liệu Lương đang triển khai. Excel sheet **Kế hoạch**, hàng 3, 4–12, 14 và 16 xác định phạm vi. Hàng 62–65 và 71 dùng để đối chiếu nghiệm thu. Lương là editor cho Backend và tài liệu hợp đồng của các luồng bên dưới. Minh review PDO, lookup và dependency liên phân hệ. Mỹ nhận Auth, hồ sơ, địa chỉ, thú cưng và Catalog công khai. Định nhận tài khoản nhân viên, khách hàng và quản trị sản phẩm.

Đã đối chiếu branch, diff hiện hữu, lịch sử `efeff01`, `839d2ca` và ref Minh cùng mã đang chạy. Các file API và hàm trong bảng thuộc phạm vi Lương theo Excel, hợp đồng và bàn giao hiện hành. Giỏ, đơn, POS, trả hàng và quyên góp còn nằm ngoài bảy API triển khai tại mốc này. Các quy tắc trong Shared Skill vẫn mô tả kiến trúc và tên ở mốc trước. Mã trên nhánh này, [API hiện hành](../API.md) và bảng bên dưới ghi tên đang chạy.

## File và class

| File triển khai trước | File triển khai chính thức | Phụ thuộc tương thích |
| --- | --- | --- |
| `app/Controllers/AuthController.php` | `app/Controllers/XacThucController.php` | File cũ nạp Controller chính qua `require_once`. |
| `app/Services/PasswordResetMail.php` | `app/Services/GuiMailDatLaiMatKhau.php` | Controller xác thực nạp trực tiếp file mới. |
| `public/api/auth.php` | `public/api/xac-thuc.php` | File chuyển tiếp nạp endpoint chính. |
| `public/api/addresses.php` | `public/api/dia-chi.php` | File chuyển tiếp nạp endpoint chính. |
| `public/api/pets.php` | `public/api/thu-cung.php` | File chuyển tiếp nạp endpoint chính. |
| `public/api/products.php` | `public/api/san-pham.php` | File chuyển tiếp nạp endpoint chính. |
| `public/api/customers.php` | `public/api/khach-hang.php` | File chuyển tiếp nạp endpoint chính. |
| `public/api/staff.php` | `public/api/nhan-vien.php` | File chuyển tiếp nạp endpoint chính. |
| `public/api/product-admin.php` | `public/api/quan-tri-san-pham.php` | File chuyển tiếp nạp endpoint chính. |

Các Controller, Model và service mail triển khai bằng hàm PHP toàn cục. `AuthError` giữ tên class và chữ ký. Các Model và Controller đã có tên tiếng Việt tiếp tục ở đường dẫn hiện hành.

## Đối chiếu endpoint và action

Mỗi endpoint chính chấp nhận action cũ và action chính thức. File chuyển tiếp nạp endpoint tiếng Việt trong cùng request, giữ method, query và body. Chạy local bằng `php -S localhost:8000 -t public`. Ai đang dùng lệnh có `routes/bi-danh-api.php` vẫn chạy được. Status, header `Allow`, JSON, Session, CSRF, quyền và ràng buộc giao dịch tuân theo hợp đồng đã bàn giao.

### `/api/auth.php` → `/api/xac-thuc.php`

| Method | Action cũ | Action chính thức |
| --- | --- | --- |
| GET | `me` | `thong-tin-ca-nhan` |
| POST | `register` | `dang-ky` |
| POST | `login` | `dang-nhap` |
| POST | `logout` | `dang-xuat` |
| POST | `forgot-password` | `quen-mat-khau` |
| POST | `reset-password` | `dat-lai-mat-khau` |
| POST | `update-profile` | `cap-nhat-ho-so` |
| POST | `change-password` | `doi-mat-khau` |

### `/api/addresses.php` → `/api/dia-chi.php`

| Method | Action cũ | Action chính thức |
| --- | --- | --- |
| GET | `list` | `danh-sach` |
| GET | `detail` | `chi-tiet` |
| POST | `create` | `them` |
| POST | `update` | `cap-nhat` |
| POST | `delete` | `xoa` |
| POST | `set-default` | `dat-mac-dinh` |

### `/api/pets.php` → `/api/thu-cung.php`

| Method | Action cũ | Action chính thức |
| --- | --- | --- |
| GET | `list` | `danh-sach` |
| GET | `detail` | `chi-tiet` |
| POST | `create` | `them` |
| POST | `update` | `cap-nhat` |
| POST | `delete` | `xoa` |
| GET | `inactive` | `ngung-hoat-dong` |
| POST | `restore` | `khoi-phuc` |

### `/api/products.php` → `/api/san-pham.php`

| Method | Action cũ | Action chính thức |
| --- | --- | --- |
| GET | `categories` | `danh-muc` |
| GET | `list` | `danh-sach` |
| GET | `detail` | `chi-tiet` |

### `/api/customers.php` → `/api/khach-hang.php`

| Method | Action cũ | Action chính thức |
| --- | --- | --- |
| GET | `list` | `danh-sach` |
| GET | `detail` | `chi-tiet` |
| POST | `create` | `them` |
| POST | `update` | `cap-nhat` |

### `/api/staff.php` → `/api/nhan-vien.php`

| Method | Action cũ | Action chính thức |
| --- | --- | --- |
| GET | `list` | `danh-sach` |
| GET | `detail` | `chi-tiet` |
| POST | `create` | `them` |
| POST | `update-account` | `cap-nhat-tai-khoan` |
| POST | `update-profile` | `cap-nhat-ho-so` |
| POST | `set-role` | `doi-vai-tro` |
| POST | `set-status` | `cap-nhat-trang-thai` |
| POST | `transfer` | `chuyen-chi-nhanh` |

### `/api/product-admin.php` → `/api/quan-tri-san-pham.php`

| Method | Action cũ | Action chính thức |
| --- | --- | --- |
| GET | `categories` | `danh-muc` |
| GET | `category-detail` | `chi-tiet-danh-muc` |
| GET | `list` | `danh-sach` |
| GET | `detail` | `chi-tiet` |
| GET | `sku-detail` | `chi-tiet-sku` |
| POST | `create-category` | `them-danh-muc` |
| POST | `update-category` | `cap-nhat-danh-muc` |
| POST | `delete-category` | `xoa-danh-muc` |
| POST | `create-product` | `them-san-pham` |
| POST | `update-product` | `cap-nhat-san-pham` |
| POST | `delete-product` | `xoa-san-pham` |
| POST | `deactivate-product` | `ngung-hoat-dong-san-pham` |
| POST | `restore-product` | `khoi-phuc-san-pham` |
| POST | `create-sku` | `them-sku` |
| POST | `update-sku` | `cap-nhat-sku` |
| POST | `delete-sku` | `xoa-sku` |
| POST | `deactivate-sku` | `ngung-hoat-dong-sku` |
| POST | `restore-sku` | `khoi-phuc-sku` |

## Hàm PHP đổi tên

Dấu † đánh dấu 16 hàm cũ còn dùng được với chữ ký gốc, gồm tên tham số cho named arguments, giá trị mặc định, kiểu đầu vào và kết quả. Mỗi alias gọi trực tiếp hàm chính thức.

### `app/Controllers/XacThucController.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `authField()` † | `layTruongXacThuc()` |
| `validEmail()` | `emailHopLe()` |
| `validPhone()` | `soDienThoaiHopLe()` |
| `confirmedPassword()` † | `xacNhanMatKhau()` |
| `registerAccount()` † | `dangKyTaiKhoan()` |
| `loginAccount()` † | `dangNhapTaiKhoan()` |
| `updateOwnProfile()` | `capNhatHoSoCaNhan()` |
| `changeOwnPassword()` | `doiMatKhauCaNhan()` |
| `passwordResetKey()` | `layKhoaDatLaiMatKhau()` |
| `passwordResetSignature()` | `kyTokenDatLaiMatKhau()` |
| `takePasswordResetQuota()` | `ghiNhanLuotDatLaiMatKhau()` |
| `requestPasswordReset()` † | `yeuCauDatLaiMatKhau()` |
| `passwordResetClaims()` | `docDuLieuTokenDatLaiMatKhau()` |
| `resetPassword()` † | `datLaiMatKhauBangToken()` |

### `app/Models/TaiKhoan.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `accountById()` † | `timTaiKhoanTheoMa()` |
| `credentialsByIdentifier()` † | `timThongTinDangNhap()` |
| `activeResetAccount()` † | `timTaiKhoanDuDieuKienDatLaiMatKhau()` |
| `updateResetPassword()` † | `capNhatMatKhauKhiDatLai()` |
| `updateAccountPassword()` | `capNhatMatKhauTaiKhoan()` |
| `updateCustomerProfile()` | `capNhatHoSoKhachHang()` |
| `insertAccount()` | `themTaiKhoan()` |
| `updateStaffAccount()` | `capNhatLienHeTaiKhoanNhanVien()` |
| `updateOwnStaffContact()` | `capNhatLienHeCaNhanNhanVien()` |
| `updateStaffAccountAccess()` | `capNhatQuyenTaiKhoanNhanVien()` |
| `createCustomerAccount()` † | `taoTaiKhoanKhachHang()` |

### `app/Services/GuiMailDatLaiMatKhau.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `passwordResetMailer()` | `taoMailerDatLaiMatKhau()` |
| `connectPasswordResetMailer()` | `ketNoiSmtpDatLaiMatKhau()` |
| `sendPasswordResetEmail()` | `guiEmailDatLaiMatKhau()` |

### `app/Controllers/DiaChiKhachHangController.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `addressIdFromQuery()` | `docMaDiaChi()` |
| `addressFields()` | `kiemTraDuLieuDiaChi()` |
| `handleCustomerAddress()` | `xuLyYeuCauDiaChi()` |

### `app/Models/DiaChiKhachHang.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `customerAddressDto()` | `chuanHoaDuLieuDiaChi()` |
| `customerAddresses()` | `danhSachDiaChiKhachHang()` |
| `customerAddress()` | `timDiaChiCuaKhachHang()` |
| `lockAddressCustomer()` | `khoaHoSoChuDiaChi()` |
| `hasCustomerAddresses()` | `khachHangCoDiaChi()` |
| `insertCustomerAddress()` | `themDiaChiKhachHang()` |
| `updateCustomerAddress()` | `capNhatDiaChiKhachHang()` |
| `deleteCustomerAddress()` | `xoaDiaChiKhachHang()` |
| `setCustomerDefaultAddress()` | `datDiaChiMacDinh()` |

### `app/Controllers/ThuCungController.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `petIdFromQuery()` | `docMaThuCung()` |
| `petProfileFields()` | `kiemTraDuLieuThuCung()` |
| `handleCustomerPet()` | `xuLyYeuCauThuCung()` |

### `app/Models/ThuCung.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `customerPetDto()` | `chuanHoaDuLieuThuCung()` |
| `customerPets()` | `danhSachThuCungCuaKhachHang()` |
| `customerPet()` † | `timThuCungCuaKhachHang()` |
| `insertCustomerPet()` | `themThuCungCuaKhachHang()` |
| `updateCustomerPet()` | `capNhatThuCungCuaKhachHang()` |
| `petBookingState()` | `layTrangThaiLichDatCuaThuCung()` |
| `setCustomerPetActive()` | `capNhatTrangThaiThuCung()` |
| `deleteCustomerPet()` | `xoaThuCungCuaKhachHang()` |

### `app/Controllers/KhachHangController.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `directoryId()` | `docMaDanhBaKhachHang()` |
| `directoryPage()` | `docPhanTrangKhachHang()` |
| `counterCustomerFields()` | `kiemTraDuLieuKhachTaiQuay()` |
| `saveCounterCustomer()` | `luuHoSoKhachTaiQuay()` |
| `handleCustomerDirectory()` | `xuLyYeuCauKhachHang()` |

### `app/Models/KhachHang.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `customerRecord()` † | `timHoSoKhachHang()` |
| `createCounterCustomer()` | `themHoSoKhachTaiQuay()` |
| `updateCounterCustomer()` | `capNhatHoSoKhachTaiQuay()` |
| `customerDirectory()` | `danhSachKhachHang()` |

### `app/Controllers/NhanVienController.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `staffId()` | `docMaQuanLyNhanVien()` |
| `staffPage()` | `docPhanTrangNhanVien()` |
| `staffContact()` | `kiemTraLienHeNhanVien()` |
| `staffProfileFields()` | `kiemTraDuLieuNhanVien()` |
| `staffTarget()` | `timNhanVienTrongPhamVi()` |
| `staffListRequest()` | `docYeuCauDanhSachNhanVien()` |
| `changeStaffRole()` | `doiVaiTroNhanVien()` |
| `changeStaffStatus()` | `doiTrangThaiTaiKhoanNhanVien()` |
| `handleStaff()` | `xuLyYeuCauNhanVien()` |

### `app/Models/NhanVien.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `staffList()` | `danhSachNhanVien()` |
| `staffRecord()` † | `timHoSoNhanVien()` |
| `transferStaffBranch()` | `chuyenChiNhanhNhanVien()` |
| `staffActiveBranch()` | `timChiNhanhDangHoatDong()` |
| `insertStaffProfile()` | `themHoSoNhanVien()` |
| `updateStaffProfile()` | `capNhatHoSoNhanVien()` |
| `staffBranchHasManager()` | `chiNhanhCoQuanLy()` |
| `staffHasOpenWork()` | `nhanVienCoViecDangXuLy()` |

### `app/Controllers/SanPhamController.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `catalogId()` | `docMaDanhMucHoacSanPham()` |
| `catalogPageParameter()` | `docPhanTrangSanPham()` |
| `handleCatalog()` | `xuLyYeuCauCatalog()` |

### `app/Controllers/QuanTriSanPhamController.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `managedProductsRequest()` | `docYeuCauDanhSachSanPhamQuanTri()` |
| `catalogWriteFields()` | `kiemTraDuLieuQuanTriSanPham()` |
| `changeCatalogAvailability()` | `xuLyTrangThaiSanPhamHoacSku()` |
| `manageCatalogWrite()` | `luuDuLieuQuanTriSanPham()` |
| `handleProductAdmin()` | `xuLyYeuCauQuanTriSanPham()` |

### `app/Models/SanPham.php`

| Tên trước | Tên chính thức |
| --- | --- |
| `catalogCategories()` | `danhSachDanhMucCongKhai()` |
| `catalogProducts()` | `danhSachSanPhamCongKhai()` |
| `catalogProduct()` | `chiTietSanPhamCongKhai()` |
| `managedCategories()` | `danhSachDanhMucQuanTri()` |
| `managedCategory()` | `timDanhMucTheoMa()` |
| `managedProducts()` | `danhSachSanPhamQuanTri()` |
| `productRecord()` † | `timSanPhamTheoMa()` |
| `productSku()` † | `timSkuSanPham()` |
| `productSkus()` | `danhSachSkuCuaSanPham()` |
| `productDeactivationBlocked()` | `coRangBuocNgungBan()` |
| `writeCatalogRecord()` | `luuBanGhiCatalog()` |
| `skuVariantExists()` | `trungPhanLoaiSku()` |
| `skuInitializationWarehouses()` | `danhSachKhoKhoiTaoSku()` |
| `initializeSkuStock()` | `khoiTaoTonKhoSku()` |
| `skuHasHistory()` | `skuCoLichSuGiaoDich()` |
| `deleteUnusedSku()` | `xoaSkuChuaSuDung()` |

## Tên và hợp đồng được giữ

| Thành phần | Lý do |
| --- | --- |
| `database()`, `currentUser()`, `requireLogin()`, `requireRole()`, `requireDataScope()`, `csrfToken()` và `checkCsrf()` | Shared Core/PDO đang được các endpoint và HTML dùng. Giữ `startAuthSession()` và `endAuthSession()` theo cùng hợp đồng. |
| `AuthError`, `app/Core/Auth.php`, `Config/database.php` | Điểm dùng chung cho guard, Session và kết nối. `currentUser()` tiếp tục dùng `accountById()`. |
| Các lookup PHP có dấu † trong `ThuCung.php`, `KhachHang.php`, `NhanVien.php` và `SanPham.php` | Bảo toàn chữ ký lookup theo owner, chi nhánh và cơ chế khóa đã bàn giao cho Minh. |
| `success`, `message`, `data`, `csrf_token`, query, JSON field, cookie, Session key, env, thông báo và tên SQL | Đây là dữ liệu hoặc hợp đồng tích hợp. Các giá trị như `disposition`, `delivery_status` và `password-reset` giữ nghĩa đã công bố. |
| `$pdo`, `$sql`, `$stmt`, `$token`, `$hash`, `$email` và các tên thư viện | Thuật ngữ kỹ thuật. Giữ các hằng nội bộ đang mô tả cột, trạng thái và biểu thức SQL. |

Các biến mã nghiệp vụ trong phần triển khai dùng `$maTK`, `$maKH`, `$maNV`, `$maCN`, `$maDC`, `$maTC`, `$maSP`, `$maSKU` và `$maKho`. Các biến PDO, SQL và trường tích hợp tiếp tục dùng tên hiện hành.

## Dependency đã cập nhật

- Bảy endpoint chính nạp Controller tương ứng. Hai Controller nhân viên và khách hàng nạp `XacThucController.php` để dùng lại validation, model tài khoản và luồng gửi email thiết lập.
- `XacThucController.php` nạp `GuiMailDatLaiMatKhau.php`. Service tiếp tục dùng autoload Composer và PHPMailer.
- Các Controller và Model của Lương dùng tên PHP chính thức ở lời gọi trực tiếp và callback `array_map`. `QuanTriSanPhamController.php` chuyển action tiếng Việt sang cặp thao tác và loại bản ghi để giữ ranh giới giao dịch quản trị.
- `public/js/XacThuc.js` đang gọi `auth.php` cho login, register và logout. Alias phục vụ các request đó. Các tài liệu kiểm thử cũ tiếp tục ghi kết quả theo tên ở thời điểm chạy.
- Hợp đồng, quyền, ví dụ Postman và hướng dẫn đọc mã đã cập nhật. [API](../API.md) · [Auth](../API_Auth.md) · [Vận hành SMTP và Postman](../Auth_Operations.md) · [Phân quyền](../PhanQuyen.md) · [Hướng dẫn Backend](../Backend_CodeGuide_Luong.md) · [Bàn giao nghiệp vụ](decisions-11-12.md)

## Cấu trúc sau refactor

```text
app/
  Controllers/
    XacThucController.php
    AuthController.php                 # alias PHP
    DiaChiKhachHangController.php
    ThuCungController.php
    SanPhamController.php
    KhachHangController.php
    NhanVienController.php
    QuanTriSanPhamController.php
  Core/Auth.php
  Models/
    TaiKhoan.php
    DiaChiKhachHang.php
    ThuCung.php
    SanPham.php
    KhachHang.php
    NhanVien.php
  Services/GuiMailDatLaiMatKhau.php
public/api/
  xac-thuc.php              auth.php
  dia-chi.php               addresses.php
  thu-cung.php              pets.php
  san-pham.php              products.php
  khach-hang.php            customers.php
  nhan-vien.php             staff.php
  quan-tri-san-pham.php     product-admin.php
routes/
  bi-danh-api.php
```

## Chuyển request FE và Postman

1. Mỹ chuyển `auth.php`, `addresses.php`, `pets.php` và `products.php` khi nối hoặc sửa các màn phía khách. Định chuyển `staff.php`, `customers.php`, `product-admin.php` và các lời gọi nhận diện nội bộ từ `auth.php`.
2. Đổi tên file và giá trị `action` theo bảng. Giữ method và các query/body field đã công bố. Ví dụ `GET /api/products.php?action=list&page=1` chuyển sang `GET /api/san-pham.php?action=danh-sach&page=1`.
3. Dùng `GET /api/xac-thuc.php?action=thong-tin-ca-nhan` để bootstrap. Khi là khách, phản hồi `401` vẫn mang CSRF. Cập nhật CSRF khi login trả phiên mới. Postman giữ cookie jar cùng hostname và gửi `X-CSRF-Token` cho POST. Với Frontend, tiếp tục dùng `P.api` theo hợp đồng.
4. Đối chiếu 200/201, lỗi nhập liệu, thiếu CSRF, hết phiên và sai quyền bằng ví dụ API. Báo lại URL cũ đã thay và các luồng còn dùng alias để nhóm chốt thời điểm gỡ. [Ví dụ Postman theo phân hệ](../API.md) · [Postman cho Auth và SMTP](../Auth_Operations.md)

## Kiểm thử

Môi trường PHP 8.2.12, MySQL 8.4.11 trên cổng loopback và thư mục dữ liệu tạm riêng. Nhập SQL `01–06` và `08` từ repository vào instance đó. So sánh hai PHP server chạy snapshot trước refactor và mã hiện hành. Kiểm tra mail bằng PHPMailer với SMTP STARTTLS giả lập trên loopback.

| Ca | Kết quả |
| --- | --- |
| HTTP tổng | **PASS.** 590 request trong lượt đổi tên endpoint và action. Chạy được toàn bộ 18 GET và 36 POST, kể cả ghi thành công cho đủ 36 action POST. |
| Tương thích HTTP | **PASS.** 216 tổ hợp URL/action cũ và mới được đối chiếu với trước refactor. So status, `Allow`, envelope, dữ liệu đọc và sự hiện diện CSRF. Kiểm thêm sai method cho 54 action và 14 trường hợp action lạ hoặc dạng mảng. Các request POST hợp lệ qua URL cũ chạy được với body JSON. |
| Auth và Session | **PASS.** Đăng ký, trùng dữ liệu, login email/SĐT, bootstrap 401, CSRF sai, làm mới CSRF khi login, cập nhật hồ sơ, logout và vô hiệu phiên khi đổi mật khẩu. Quên mật khẩu nhận thư qua relay thử, reset bằng token, chặn dùng lại và thu hồi phiên cũ. |
| Phân quyền và phạm vi | **PASS.** Login đủ `VT01`–`VT06`, ma trận đọc sáu nhóm API, chặn truy cập địa chỉ và thú cưng sai chủ, tra cứu khách và nhân viên ngoài chi nhánh. |
| CRUD khách và nhân viên | **PASS.** Địa chỉ thêm/đọc/sửa/xóa và đặt mặc định. Thú cưng thêm/đọc/sửa/xóa, ẩn hồ sơ có lịch sử và khôi phục. Khách tại quầy thêm/đọc/sửa. Nhân viên tạo, sửa liên hệ/hồ sơ, chuyển chi nhánh, đổi role, khóa và mở khóa. |
| Catalog và SKU | **PASS.** Catalog công khai theo danh mục, chi tiết và SKU. Quản trị CRUD danh mục/sản phẩm/SKU. Kiểm khởi tạo và dọn tồn bằng 0, trùng SKU, danh mục còn tham chiếu, sản phẩm còn tồn và điều kiện khôi phục SKU. |
| PHP và Git | **PASS.** Lint 30 file PHP gồm nhóm bị tác động và Core. So Reflection 16 alias PHP với snapshot, 12 kiểm tra runtime gồm lookup và transaction dùng chung. Rà require/include, lời gọi bằng chuỗi, tham chiếu cũ và `git diff --check`. |
| Lượt thử dùng định tuyến bổ sung, trước khi tái hiện 404 | **PASS trong môi trường đã bật định tuyến.** 25 request qua PHP server có router và 25 request qua Apache/XAMPP có rewrite. Kết quả này chưa bao phủ lệnh PHP chạy trực tiếp đang dùng ở `localhost:8000`. |
| Môi trường đích | **Chưa chạy.** Collection Postman thủ công, trình duyệt tích hợp FE và hộp thư Gmail thật. |

## Nghiệm thu tương thích sau lỗi 404

Trên tiến trình đang phục vụ `localhost:8000`, lệnh `php -S localhost:8000 -t public` trả HTML 404 cho `/api/auth.php?action=me`, còn URL tiếng Việt trả JSON 401. Cùng nguyên nhân ảnh hưởng sáu URL cũ còn lại khi file không tồn tại và CLI không nạp router. `XacThuc.js` đang dùng URL Auth cũ cho đăng nhập, đăng ký và đăng xuất.

Khôi phục bảy file chuyển tiếp `public/api/{auth,addresses,pets,products,customers,staff,product-admin}.php`. Mỗi file nạp đúng endpoint tiếng Việt trên cùng request. `routes/bi-danh-api.php` giữ lệnh chạy đã từng công bố và để PHP phục vụ file trực tiếp. Bỏ `public/api/.htaccess` vì máy chủ có thể phục vụ đủ các file chuyển tiếp. Cập nhật [README](../../README.md#chay-local), [API](../API.md), [Auth](../API_Auth.md), [Postman và SMTP](../Auth_Operations.md) và [hướng dẫn đọc mã](../Backend_CodeGuide_Luong.md).

Đối chiếu Git trên `BE/luong@7b16000` và snapshot working tree trước refactor. Match 21 triển khai sau khi đối chiếu tên, action và lớp tương thích. Kiểm tra `require_once`, callback PHP và lời gọi API trong toàn bộ JS/View. `Auth.php`, các view, allowlist trong `public/index.php` và PDO khớp snapshot. Giỏ, đơn, POS, trả hàng và quyên góp chưa có API tương ứng của Lương trong checkout. Hướng dẫn Postman hiện có nằm trong tài liệu API và SMTP, còn bản export Collection chưa có trong repo.

| Phân hệ | Endpoint/action | Lỗi phát hiện | Nguyên nhân | Cách khắc phục | Kết quả kiểm thử |
| --- | --- | --- | --- | --- | --- |
| Đăng nhập, đăng ký, đăng xuất | `auth.php` / `xac-thuc.php`, các action login/register/logout trong bảng đối chiếu | URL cũ trả HTML 404. Sau khi khôi phục, form đăng ký vẫn hiện lỗi thiếu xác nhận. | PHP server chạy trực tiếp nên không dùng router bổ sung. Form hiện chưa gửi `password_confirmation`. | Khôi phục file chuyển tiếp cùng handler. Bàn giao Mỹ phần form xác nhận. | **PASS API** ở hai bộ tên. Chrome đăng nhập khách vào tài khoản, nhân viên về trang chủ và đăng xuất đều nhận JSON 200. **FAIL UI** đăng ký nhận đúng JSON 400 vì thiếu trường. |
| Quên và đặt lại mật khẩu, cấp tài khoản qua SMTP | `auth.php` / `xac-thuc.php`, forgot/reset. `staff.php` / `nhan-vien.php`, tạo với `delivery: email` | URL cũ phụ thuộc router. Luồng nhận fragment chưa nối lên giao diện. | Cùng vấn đề định tuyến. Trang quên mật khẩu vẫn là màn demo. | Dùng file chuyển tiếp. Giữ `PAWNEST_RESET_URL` và fragment `#token=…` theo hợp đồng. Bàn giao trang nhận fragment cho FE. | **PASS** STARTTLS giả lập, nhận thư HTML/text, reset bằng link có fragment, chặn dùng lại, thu hồi phiên cũ và JSON 503 khi thiếu cấu hình. Hộp thư Gmail thật chưa chạy. |
| Phiên, Credential Stamp, CSRF và quyền | Auth `me` / `thong-tin-ca-nhan`, guard các API và các URL `?trang=` | URL Auth cũ trả HTML 404. | Cùng lớp định tuyến. Slug vận hành chưa nằm trong allowlist. | Khôi phục file chuyển tiếp. Các guard tiếp tục theo chữ ký dùng chung. | **PASS** đủ sáu vai trò, phiên khách 401, CSRF sai 403, thu hồi phiên sau đổi trạng thái và quyền HTML. Slug vận hành chưa đăng ký trả 404 theo hiện trạng. |
| Hồ sơ cá nhân và đổi mật khẩu | Auth `update-profile` / `cap-nhat-ho-so`, `change-password` / `doi-mat-khau` | URL cũ phụ thuộc router. | Cùng lớp định tuyến. | Dùng file chuyển tiếp Auth. | **PASS** đọc lại hồ sơ, trùng email, mật khẩu cũ sai và thu hồi phiên khi đổi mật khẩu. |
| Địa chỉ nhận hàng | `addresses.php` / `dia-chi.php`, 6 action | URL cũ phụ thuộc router. | Cùng lớp định tuyến. | Khôi phục file chuyển tiếp. | **PASS** thêm, đọc, cập nhật, đặt mặc định, xóa và chặn đọc/xóa sai chủ. |
| Hồ sơ thú cưng | `pets.php` / `thu-cung.php`, 7 action | URL cũ phụ thuộc router. | Cùng lớp định tuyến. | Khôi phục file chuyển tiếp. | **PASS** CRUD, ẩn hồ sơ có lịch sử, khôi phục và chặn sửa sai chủ. |
| Catalog công khai | `products.php` / `san-pham.php`, 3 action | URL cũ phụ thuộc router. | Cùng lớp định tuyến. | Khôi phục file chuyển tiếp. | **PASS** danh mục, lọc danh sách, chi tiết và giá SKU theo dữ liệu mẫu. |
| Quản lý nhân viên | `staff.php` / `nhan-vien.php`, 8 action | URL cũ phụ thuộc router. | Cùng lớp định tuyến. | Khôi phục file chuyển tiếp. | **PASS** tạo, đọc/sửa, cấp mật khẩu, đổi vai trò, chuyển chi nhánh, khóa/mở khóa và chặn ngoài chi nhánh. |
| Quản lý khách hàng | `customers.php` / `khach-hang.php`, 4 action | URL cũ phụ thuộc router. Bảng API ghi thiếu `Allow: POST`. | Cùng lớp định tuyến. Bảng lỗi đang mô tả các action đọc. | Khôi phục file chuyển tiếp và ghi `Allow` theo từng method. | **PASS** tạo/sửa khách tại quầy, DTO theo vai trò, từ chối ngoài phạm vi và đúng `Allow` cho GET/POST. |
| Quản trị danh mục, sản phẩm, SKU | `product-admin.php` / `quan-tri-san-pham.php`, 18 action | URL cũ phụ thuộc router. | Cùng lớp định tuyến. | Khôi phục file chuyển tiếp. | **PASS** CRUD, ngừng/khôi phục, tồn khởi tạo theo kho, xóa khi đủ điều kiện, từ chối khi còn tồn hoặc tham chiếu. |
| Hợp đồng PHP cho Minh | Shared Core và lookup khách, thú, nhân viên, sản phẩm, SKU | — | — | Giữ tên và chữ ký bàn giao, kể cả named arguments. | **PASS** Reflection đối chiếu 25 hàm và `AuthError`. Tám ca runtime gồm lookup với khóa hàng và PDO của transaction cha. |

Chạy PHP 8.2.12 với MySQL 8.4.11 loopback trong thư mục dữ liệu riêng. Nạp schema và sample vào DB thử cho mỗi lượt, chạy toàn bộ 18 GET và 36 POST thành công với từng bộ URL/action. Ca âm gồm khách chưa đăng nhập, sai vai trò, sai method và `Allow`, thiếu CSRF, JSON lỗi, JSON hợp lệ có trường không hỗ trợ, query sai và phạm vi ngoài chủ hoặc chi nhánh. Với 54 action, so thêm ba tổ hợp tên với cặp URL/action chính thức. SMTP dùng relay STARTTLS loopback. PHP lint đạt 34 file và `git diff --check` đạt.

**Tổng đợt kiểm thử này** gồm **1.202 PASS**, **1 FAIL**, **4 NOT TESTED**. PASS gồm 1.121 request API trên DB thử, 32 kiểm tra HTTP guard/trang, 45 request smoke trên tiến trình `localhost:8000`, lệnh có router cũ và Apache không dùng rewrite, cùng bốn thao tác đăng nhập/đăng xuất qua Chrome. FAIL là một lần đăng ký từ form Chrome do thiếu xác nhận, với JSON 400 đúng hợp đồng. Bốn hạng mục chưa nghiệm thu là Gmail thật, Collection Postman thủ công, reset mật khẩu qua trang nhận fragment của FE và các màn nghiệp vụ FE ngoài Auth. Ca lint và kiểm tra PHP trực tiếp được ghi riêng.

## PENDING

- **Minh.** Xác nhận consumer booking, phân công và kho dùng chữ ký lookup nào khi tích hợp. Giữ alias đến khi các consumer chuyển xong. Các quyết định còn mở về khởi tạo SKU khi thiếu kho, backfill kho mới, lịch sử dịch vụ và thứ tự khóa tiếp tục theo bàn giao hiện tại. [Quyết định 11–12/12](decisions-11-12.md)
- **Mỹ.** Bổ sung trường `password_confirmation` vào form đăng ký trong `public/js/XacThuc.js` gần nơi dựng trường mật khẩu và gửi form. Nối nút quên mật khẩu và trang nhận fragment, hiện là demo trong `XacThuc.js` và `app/Views/XacThuc/DoiMatKhau.php`. Xác nhận chuyển Auth/địa chỉ/thú cưng/Catalog và tích hợp tồn theo chi nhánh. [Form đăng ký](../../public/js/XacThuc.js#L11) · [Trang quên mật khẩu](../../app/Views/XacThuc/DoiMatKhau.php) · [Auth](../API_Auth.md)
- **Định.** Xác nhận chuyển trang quản trị nhân viên, khách hàng, danh mục/sản phẩm/SKU và các request nhận diện nội bộ. Quyền route HTML tiếp tục theo các quyết định mở. [Phân quyền](../PhanQuyen.md)
- **Cả nhóm.** Chốt thời điểm gỡ alias sau khi FE, BE và Collection đã chuyển. Chốt đồng bộ tên trong Shared Skill ở lượt cập nhật quy chuẩn của nhóm. [Các quyết định mở](pending-decisions.md)
