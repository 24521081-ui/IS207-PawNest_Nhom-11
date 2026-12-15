# Bản đồ tích hợp PawNest

Nguồn hiện hành là source và [danh mục API sau refactor](../../../../docs/API.md). Dùng [phân công theo Excel](team-ownership.md) để định tuyến owner/editor. Bảng mô tả luồng có code và phần còn demo. Kết quả chạy thuộc [review fullstack](../../../../docs/integration/luong-review/fullstack-post-merge-review.md) và [hồi quy refactor](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md).

| Luồng | Consumer FE | Provider và contract | Hiện trạng |
| --- | --- | --- | --- |
| Xác thực | `XacThuc.js`, `DatLich.js`, `LeTan.js`, `AdminConsole.js` | Lương, `xac-thuc.php` và Core `XacThuc.php` | Form gọi đăng ký có xác nhận, đăng nhập email/SĐT, đăng xuất, quên/đặt lại mật khẩu và kiểm phiên trước đặt lịch. |
| Hồ sơ, địa chỉ, thú cưng | `TaiKhoan.js`, `DiaChi.js`, `app/Views/TaiKhoan/` | Lương, `xac-thuc.php`, `dia-chi.php`, `thu-cung.php`. Minh dự kiến cung cấp lịch sử dịch vụ thú. | Hồ sơ lấy Session. Form cập nhật hồ sơ, mật khẩu, địa chỉ, thú cưng và ảnh dùng API Lương. Lịch sử dịch vụ thú chờ Minh. |
| Tài khoản, nhân viên, khách | `app/Views/VanHanh/`, layout và portal theo role | Lương, `nhan-vien.php`, `khach-hang.php` | Nhóm `van-hanh-*` đọc theo phạm vi Backend và nối thao tác nhân viên/khách. Các portal ngoài luồng này còn fixture riêng. |
| Chi nhánh | `ChiNhanh.js`, cửa hàng và bảng vận hành | Minh, `chi-nhanh.php` | Trang danh sách/chi tiết cửa hàng còn dữ liệu mẫu. Bảng vận hành và bộ lọc CN ở danh mục có đường đọc MySQL. |
| Catalog, SKU và tồn | `SanPham.js`, View danh mục và chi tiết | Lương, `san-pham.php` và `quan-tri-san-pham.php`; Minh, `ton-kho.php` | Danh mục và chi tiết theo mã thật đọc Model dùng cùng helper tồn với API Minh. Danh mục, sản phẩm và SKU trong vận hành nối API ghi và upload ảnh. |
| Grooming, phòng và giá | View `CuaHang/DichVu`, `CuaHang/LuuTru` và `VanHanh/` | Minh, `danh-muc-dich-vu.php`, `dich-vu.php`, `loai-phong.php`, `phong.php`, `bang-gia-luu-tru.php` | Danh mục và các bảng đọc có nguồn PHP. Chi tiết/ghi và sai lệch điều kiện công khai của HTML theo review fullstack. |
| Giỏ, mua ngay, checkout và đơn | `Chung.js`, `GioHang.js`, `DatHang.js`, `DonHang.js` | Lương điều phối, Minh tồn/voucher/hóa đơn | Giỏ và đọc đơn dùng API. Mua ngay chọn CN qua BE. Checkout đọc địa chỉ và giỏ thật. HTTP tạo đơn chờ định vị/phí giao. |
| Booking, Lễ tân, chăm sóc | `DatLich.js`, `LichDat.js`, Views và portal role | Minh booking/phân công, Lương danh tính/chủ thú/NV | Form gọi API kiểm phiên. Tạo lịch, slot, lưu trú, thu ngân và các bước xử lý nghiệp vụ vẫn là demo hoặc PENDING. |
| Kho, POS và trả hàng | Portal kho/lễ tân, Views vận hành | Minh tồn/phiếu/giá vốn/tiền, Lương SKU/NV/đơn POS/trả | Bảng tồn đọc theo CN. VT01 gửi trả toàn đơn, VT05/VT06 duyệt theo scope. Nhận hàng và xử lý tồn/tiền ở luồng Minh còn chờ. |
| Voucher, cọc, thanh toán, hóa đơn, quyên góp, báo cáo | `DatHang.js`, `DatLich.js`, `ThanhToan.js`, `QuyenGop.js`, portal quản trị | Minh tài chính và báo cáo, Lương nguồn đơn/trả/quyên góp | UI có mô phỏng. Phần HTTP giao dịch và kiểm thử đầu-cuối còn PENDING theo từng luồng. |

`KhungCuaHang.php` và `KhungVanHanh.php` cấp `pawnest-data`, gồm `csrfToken` lấy từ `layCsrfToken()` ở layout có phiên thật. `Chung.js` dùng `P.api()` và giữ state demo. `DatLich.js` giữ bản nháp theo phiên trình duyệt, `SanPham.js` lưu lựa chọn mua ngay. Dùng [dữ liệu và quy tắc transport](transport-auth.md) khi thay một consumer.

## Sáu vai trò và hướng tích hợp

Các route hiện có qua guard HTML. Quyền từng action và dữ liệu theo chi nhánh/chủ nằm ở Backend. [Phân quyền hiện hành](../../../../docs/PhanQuyen.md)

| Role | Giao diện liên quan | Scope cần đối chiếu |
| --- | --- | --- |
| VT01 | Cửa hàng, tài khoản, booking, giỏ, đơn và quyên góp | Đúng chủ bản ghi, catalog công khai theo contract. |
| VT02 | Lễ tân, lịch, POS, bill và thanh toán | Chi nhánh của actor và quyền action. |
| VT03 | Chăm sóc, lịch phân công, nhật ký, vệ sinh | Chi nhánh và phân công nếu nghiệp vụ yêu cầu. |
| VT04 | Kho, tồn, nhập, kiểm kê và biến động | Chi nhánh của actor. |
| VT05 | Quản lý chi nhánh, dashboard, nhân viên, phòng và dịch vụ | Chi nhánh của actor và quyền action. |
| VT06 | Tổng quản lý, chi nhánh, danh mục và báo cáo | Toàn hệ thống khi action cho phép. |

Dùng layout nội bộ chung, token thiết kế và component hiện có. Mỹ/Định review những màn cần thay đổi. [Quy ước Frontend](../../pawnest-fe/references/frontend-conventions.md)

## Dependency PHP giữa Minh và Lương

Tra [Core và lookup](../../pawnest-development/references/integration-contract.md), [helper triển khai và proposal](../../pawnest-development/references/service-contract.md) và [điểm chặn tích hợp](business-gates.md). Giữ việc cấp quyền và kiểm phạm vi ở Backend, kể cả khi menu FE đã ẩn.
