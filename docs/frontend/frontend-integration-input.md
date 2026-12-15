# Frontend Integration Input — PawNest

> Khảo sát lịch sử ngày 11/12/2026. Khi tích hợp với checkout hiện hành, dùng [bản đồ FE–BE](../../.agents/skills/pawnest-integration/references/feature-map.md), [review fullstack](../integration/luong-review/fullstack-post-merge-review.md) và [API tiếng Việt sau refactor](../API.md).

Ngày 11/12/2026 · đầu vào để Minh xây dựng Integration Skill chung; tài liệu này không phải Integration Skill. Thành viên theo xác nhận của Mỹ: Mỹ/Định làm FE; Minh/Lương làm BE. Owner chi tiết theo trang/file **Chưa xác nhận**.

## 1. Mốc khảo sát và cách đọc trạng thái

Source chính thức: branch `main` / ref `origin/main`, commit `839d2ca642497b05ffb2e4d381a5cf2a52b1353a`. Worktree thực hiện detached HEAD tại commit đó. Skill nguồn `pawnest-fe.zip` của Định ghi baseline `344b13f1211327b5d11d0df0521a43308c634f42`. So baseline này với main: View/CSS/JS không đổi; đổi Auth BE, chuyển `Config/`, `database/`, thêm `routes/web.php` và tài liệu Shared Development Skill draft. Không so các thay đổi chưa commit ở repo gốc rồi ghi thành source main.

Trạng thái sử dụng trong tài liệu:

| Nhãn | Ý nghĩa |
|---|---|
| Đã triển khai | Có code thực thi được đọc trực tiếp, chưa có nghĩa đã kiểm thử trong đợt này |
| Đã có khung | File/comment có sẵn, chưa có chức năng hoàn chỉnh hoặc route chạy |
| Đang dùng demo | Dữ liệu/logic giả lập hoặc lưu trình duyệt, không là giao dịch BE |
| Chưa triển khai | Chưa thấy kết nối/UI/endpoint tương ứng trong source chạy đã khảo sát |
| Cần xác nhận | Quyết định/owner/hợp đồng chưa có bằng chứng nhóm chốt |

Một luồng có thể vừa có UI demo vừa có phần BE chưa triển khai. Mọi test UI/DB/API/SMTP trong đợt hoàn thiện tài liệu này đều **chưa chạy**; kết quả trong `docs/API_Auth.md` là bằng chứng lịch sử của Lương, không được ghi thành kết quả mới.

## 2. Kiến trúc Frontend thực tế

| Phần | Source | Vai trò thực tế |
|---|---|---|
| Điểm vào HTML | `public/index.php` | Helper PHP, dữ liệu mock, whitelist 33 route, currentUser/guard tài khoản, chọn View/layout |
| Bảng route bổ sung | `routes/web.php` | Có bảng 33 route, **chưa được index nạp**, không phải router runtime |
| View | `app/Views/CuaHang/`, `TaiKhoan/`, `XacThuc/`, `Errors/` | PHP/HTML; form và vùng JS mount. `VanHanh/` chủ yếu là sườn, chưa được router công bố |
| Layout | `app/Views/layouts/KhungCuaHang.php`, `KhungTaiKhoan.php` | Dùng lại header/footer, khung tài khoản thêm menu. `KhungVanHanh.php` còn sườn |
| CSS | `public/tainguyen/` | CSS chung/thành phần/cửa hàng/tài khoản/vận hành, không có build frontend |
| JS | `public/js/` | JS thuần; `Chung.js` và `XacThuc.js` nạp mọi trang, module thêm theo route |
| Dữ liệu bootstrap | `pawnest-data` trong layout | JSON chứa products/groups/branches/addresses/services/rooms/initial/paths/page/accountId/role/csrfToken |
| API Auth | `public/api/auth.php` | JSON qua action, gọi Controller/Core/Model |
| Cấu hình/DB | `Config/`, `database/` | Điểm phụ thuộc BE; thay cho app/Config và PawNest_SQL_v3 ở baseline cũ. Không sửa/đóng gói source này |
| Quy chuẩn chung hiện có | `.agents/skills/pawnest-development/`, `docs/integration/` | Backend 1.0.1, đối chiếu Integration 1.0.0-rc.1; các hợp đồng mở vẫn PENDING/PROPOSED. Không coi tên Service đề xuất là endpoint đang hoạt động |

Quy tắc tổ chức kế thừa: tên View theo khu vực/nghiệp vụ, dùng đúng file trong whitelist; tìm `require`, CSS selector và hàm JS ở tất cả consumer trước sửa. Giữ HTML/PHP/CSS/JS thuần, token hiện có, không tạo component trùng chỉ vì partial sườn có tên tương ứng.

## 3. Route và danh sách giao diện

Mỗi khóa dưới đây là `public/index.php?trang=<khóa>`; tham số như `id`, `thu-cung`, bộ lọc đọc theo source. View tính từ `app/Views/`; JS module tính từ `public/js/`. Dấu `—` ở module nghĩa không có module bổ sung, vẫn có `Chung.js` + `XacThuc.js`.

CSS **C** = `public/tainguyen/Chung.css` → `ThanhPhan.css` → `CuaHang.css`; **A** = C + `public/tainguyen/TaiKhoan.css`. Actor **K** = khách truy cập/khách hàng; **TK** = khách hàng đăng nhập VT01, có guard router. Owner từng dòng = **Chưa xác nhận**. Cột luồng dẫn tới mô tả form/dữ liệu/dependency ở mục 4.

| Route | View | JS bổ sung | CSS | Actor | Luồng / trạng thái | Owner |
|---|---|---|---|---|---|---|
| `trang-chu` | `CuaHang/TrangChu.php` | — | C | K | Trang chủ: Đang dùng demo | Chưa xác nhận |
| `san-pham` | `CuaHang/SanPham/DanhSach.php` | `SanPham.js` | C | K | Sản phẩm cho chó: Đang dùng demo | Chưa xác nhận |
| `chi-tiet-san-pham` | `CuaHang/SanPham/ChiTietSP.php` | `SanPham.js` | C | K | Chi tiết sản phẩm: Đang dùng demo | Chưa xác nhận |
| `gio-hang` | `CuaHang/GioHang/DanhSach.php` | `GioHang.js` | C | K | Giỏ hàng: Đang dùng demo | Chưa xác nhận |
| `dat-hang` | `CuaHang/DatHang/Forms.php` | `DatHang.js` | C | K | Thanh toán: Đang dùng demo | Chưa xác nhận |
| `ket-qua-dat-hang` | `CuaHang/DatHang/KetQua.php` | `ThanhToan.js` | C | K | Kết quả xác nhận: Đang dùng demo | Chưa xác nhận |
| `thanh-toan` | `CuaHang/ThanhToan/ThongTin.php` | `DatHang.js` | C | K | Thanh toán: Đang dùng demo | Chưa xác nhận |
| `ket-qua-thanh-toan` | `CuaHang/ThanhToan/KetQua.php` | `ThanhToan.js` | C | K | Kết quả xác nhận: Đang dùng demo | Chưa xác nhận |
| `dich-vu` | `CuaHang/DichVu/DanhSach.php` | — | C | K | Spa & Grooming: Đang dùng demo | Chưa xác nhận |
| `chi-tiet-dich-vu` | `CuaHang/DichVu/ChiTietDV.php` | — | C | K | Spa & Grooming: Đang dùng demo | Chưa xác nhận |
| `luu-tru` | `CuaHang/LuuTru/DanhSach.php` | — | C | K | Lưu trú thú cưng: Đang dùng demo | Chưa xác nhận |
| `chi-tiet-luu-tru` | `CuaHang/LuuTru/ChiTietLT.php` | — | C | K | Lưu trú thú cưng: Đang dùng demo | Chưa xác nhận |
| `dat-lich` | `CuaHang/DatLich/Forms.php` | `TaiKhoan.js`, `DatLich.js` | C | K | Đặt lịch dịch vụ: Đang dùng demo | Chưa xác nhận |
| `ket-qua-dat-lich` | `CuaHang/DatLich/KetQua.php` | `ThanhToan.js` | C | K | Kết quả xác nhận: Đang dùng demo | Chưa xác nhận |
| `chi-nhanh` | `CuaHang/ChiNhanh/DanhSach.php` | `ChiNhanh.js` | C | K | Liên hệ & chi nhánh: Đang dùng demo | Chưa xác nhận |
| `chi-tiet-chi-nhanh` | `CuaHang/ChiNhanh/ChiTiet.php` | `ChiNhanh.js` | C | K | Liên hệ & chi nhánh: Đang dùng demo | Chưa xác nhận |
| `quyen-gop` | `CuaHang/QuyenGop/ThongTin.php` | `QuyenGop.js` | C | K | Quyên góp: Đang dùng demo | Chưa xác nhận |
| `quyen-gop-thong-tin` | `CuaHang/QuyenGop/Forms.php` | `QuyenGop.js` | C | K | Quyên góp: Đang dùng demo | Chưa xác nhận |
| `ket-qua-quyen-gop` | `CuaHang/QuyenGop/KetQua.php` | `ThanhToan.js` | C | K | Kết quả xác nhận: Đang dùng demo | Chưa xác nhận |
| `dang-nhap` | `XacThuc/DangNhap.php` | — | C | K | Login: Đã triển khai API, UI email | Chưa xác nhận |
| `dang-ky` | `XacThuc/DangKy.php` | — | C | K | Register: API có, FE thiếu confirm | Chưa xác nhận |
| `quen-mat-khau` | `XacThuc/DoiMatKhau.php` | — | C | K | Forgot/reset: UI Chưa triển khai | Chưa xác nhận |
| `tai-khoan` | `TaiKhoan/HoSo/ChiTiet.php` | `TaiKhoan.js` | A | TK | Tài khoản khách hàng: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-ho-so` | `TaiKhoan/HoSo/Sua.php` | `TaiKhoan.js` | A | TK | Thông tin & địa chỉ: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-thu-cung` | `TaiKhoan/ThuCung/DanhSach.php` | `TaiKhoan.js` | A | TK | Thú cưng của tôi: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-them-thu-cung` | `TaiKhoan/ThuCung/Them.php` | `TaiKhoan.js` | A | TK | Thú cưng của tôi: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-sua-thu-cung` | `TaiKhoan/ThuCung/Sua.php` | `TaiKhoan.js` | A | TK | Thú cưng của tôi: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-don-hang` | `TaiKhoan/DonHang/DanhSach.php` | `ThanhToan.js`, `DonHang.js` | A | TK | Đơn hàng: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-chi-tiet-don-hang` | `TaiKhoan/DonHang/ChiTiet.php` | `ThanhToan.js`, `DonHang.js` | A | TK | Đơn hàng: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-lich-dat` | `TaiKhoan/LichDat/DanhSach.php` | `ThanhToan.js`, `LichDat.js` | A | TK | Lịch đặt: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-chi-tiet-lich-dat` | `TaiKhoan/LichDat/ChiTiet.php` | `ThanhToan.js`, `LichDat.js` | A | TK | Lịch đặt: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-quyen-gop` | `TaiKhoan/QuyenGop/DanhSach.php` | `ThanhToan.js`, `QuyenGop.js` | A | TK | Lịch sử quyên góp: Đang dùng demo | Chưa xác nhận |
| `tai-khoan-chi-tiet-quyen-gop` | `TaiKhoan/QuyenGop/ChiTiet.php` | `ThanhToan.js`, `QuyenGop.js` | A | TK | Lịch sử quyên góp: Đang dùng demo | Chưa xác nhận |

Các View ngoài bảng chưa có route công bố gồm `VanHanh/*`, `TaiKhoan/DiaChi/*`, `TaiKhoan/GiaoDich/*`, `TaiKhoan/LichDat/NhatKy.php`, `TaiKhoan/ThuCung/ChiTiet.php`. Kiểm nội dung trước dùng; không kết luận có trang hoạt động chỉ vì có file. Không có route reset-password HTML riêng trong whitelist.

## 4. Form, thao tác, dữ liệu và dependency theo chức năng

Tên trường trong “hiện tại” lấy từ source; dữ liệu “cần BE” là nhu cầu chức năng, chưa phải tên field/DTO chính thức trừ API Auth mục 6. Owner tất cả các luồng FE dưới đây **Chưa xác nhận**. Không có endpoint nghiệp vụ mới nào được tự đặt trong tài liệu.

| Luồng | Form/input/button/sự kiện hiện tại | Hiển thị và dữ liệu hiện tại | Gửi/nhận BE và trạng thái phụ thuộc |
|---|---|---|---|
| Trang chủ | Link danh mục/dịch vụ, nút thêm giỏ gọi addCart | Sản phẩm/ảnh/giá/nhánh/dịch vụ nhúng PHP | Demo; cần danh mục thật và thông tin khả dụng theo ngữ cảnh khi cho mua; BE sản phẩm/kho cần xác nhận |
| Danh sách sản phẩm | `product-filters`, lọc query, sort/change/requestSubmit, nút quick addCart | products/groups mẫu, giá/ảnh/nhãn | Demo; cần filter/pagination/SKU/chi nhánh/tồn BE; chưa có request nghiệp vụ thật |
| Chi tiết sản phẩm | `variant`, `q`, changeQuantity, addCart, buyProduct | Một variant mẫu, tối đa 20, nhãn có sẵn | Demo; cần SKU + chi nhánh + số lượng mua; BE trả giá/thông tin/tồn khả dụng đúng cặp; không được giữ giới hạn 20 làm nghiệp vụ thật |
| Giỏ hàng | `cart-all`, data-select/data-qty/data-remove, `cart-checkout`, delegated click/change | state.cart, tổng tính local | Demo; cần giỏ có SKU/chi nhánh/số lượng và BE trả dòng hợp lệ/thiếu tồn/tổng. Chính sách một/nhiều chi nhánh mỗi đơn chưa chốt |
| Checkout | `checkout-form`: name/phone/address/note/payment, submit; COD/Thanh toán trước | checkoutItems, subtotal + phí mẫu 30000; tự tạo state.orders | Demo; chưa POST BE. Cần chi nhánh cung cấp, SKU/qty, thông tin giao, payment theo hợp đồng; BE trả mã đơn, trạng thái, tiền và lỗi tồn/validation. BE kiểm lại tồn, giá, phí |
| Thanh toán | Route `thanh-toan` include lại form checkout; chọn payment, không có gateway thật | Chỉ có hướng dẫn thanh toán mẫu | Demo; cần BE xác nhận tạo giao dịch, callback/trạng thái, khóa chống lặp, lỗi/cọc/hoàn tiền; FE chỉ render kết quả thật |
| Kết quả đơn/thanh toán | `result-view`, tra query id, link lịch sử/trang chủ | ThanhToan.js tìm state.orders và recordDetail | Demo; cần BE trả đơn thuộc đúng khách, trạng thái và snapshot; không lấy việc có bản ghi local làm xác nhận thanh toán |
| Danh sách/chi tiết dịch vụ | Link chọn/đặt dịch vụ | services/giá/thời lượng mẫu | Demo; cần dịch vụ/giá/điều kiện theo chi nhánh và khả dụng; chưa gọi endpoint thật |
| Danh sách/chi tiết lưu trú | Link đặt lưu trú | rooms/max/price mẫu | Demo; cần loại phòng/gói/điều kiện và khả dụng theo ngày/chi nhánh; BE quyết định |
| Grooming | `dat-lich`, các nút data-branch/data-pet; need-spa, booking-service, booking-spa-date/data-slot, booking-submit | services/validSlots giả lập, booking-summary/error | Demo; nhu cầu gửi mã thú cưng/chi nhánh/dịch vụ/ngày/giờ; nhận khả dụng/giá/trạng thái/lỗi BE. Không coi index mảng branch là mã BE |
| Lưu trú | Cùng trang: need-stay, booking-checkin/checkout, data-room | availableRooms dùng công thức ngày/nhánh/cân nặng giả lập | Demo; nhu cầu gửi thú cưng/chi nhánh/phòng/gói/ngày, nhận phòng phù hợp/chi phí/trạng thái từ BE |
| Đặt kết hợp | Bật cả need-stay và need-spa, dùng bốn partial chung, submitBooking | Một state.bookings chứa cả hai nhu cầu | Demo; cần BE xác nhận tính nguyên tử/khả dụng cả hai, cọc/hủy và trạng thái; không tự tách đơn hay xác nhận một phần |
| Kết quả lịch | ThanhToan.js `result-view`, query id | state.bookings, nhãn thành công demo | Demo; cần lịch thuộc khách, trạng thái đã gửi/chờ duyệt/đã xác nhận đúng BE |
| Chi nhánh | Nút xem chi tiết/modal, form origin/mode, requestDirections; nút đặt lịch | branches/addresses và mockDirectionsAPI | Demo; cần danh mục chi nhánh thật, dịch vụ/giờ hoạt động; chỉ đường hiện minh họa, không API bản đồ thật |
| Quyên góp | donation-form: amount/name/email/anonymous, preset amounts, submit | QuyenGop.js lưu amount/name/anonymous/date; email trong form chưa được ghi vào bản ghi demo | Demo; cần chiến dịch/đơn vị nhận/phương thức/giao dịch theo BE; xác nhận có cần gửi email trước tích hợp |
| Kết quả quyên góp | `result-view`, query id | state.donations | Demo; cần BE trả mã/trạng thái/số tiền và quyền xem; không có thu tiền thật |
| Đăng nhập/đăng ký/quên mật khẩu | View XacThuc chỉ mở modal auth; form được dựng trong XacThuc.js | auth-message/submit disabled; login redirect theo role | Login/register/logout đã gọi API nhưng register lệch confirm; forgot/reset FE chưa nối. Chi tiết mục 6 |
| Hồ sơ/địa chỉ | profile-form name/phone/email/address, submit; các trang DiaChi riêng còn sườn | state.profile, dữ liệu ban đầu từ currentUser nhưng sửa chỉ local | Demo phần cập nhật; cần BE hồ sơ/địa chỉ/validation, nhận hồ sơ server đã lưu, quyền chủ sở hữu |
| Thú cưng | pet-form name/species/weight, nút thêm/sửa petModal | state.pets, avatar theo loài, booking.pet dùng lại | Demo; cần BE mã thú cưng/chủ sở hữu/điều kiện đặt lịch; chưa có upload thật |
| Lịch sử đơn/lịch/quyên góp | history-view, link chi tiết kèm id | P.history/recordDetail từ state.orders/bookings/donations | Demo, route tài khoản có guard thật; cần list/detail BE lọc khách/branch, trạng thái, phân trang nếu nhóm chốt |
| Vận hành/kho/báo cáo | VanHanh, Kho.js/DieuChuyenKho.js và một số module chỉ chú thích | Không có route UI runtime tương ứng | Đã có khung; nghiệp vụ cũ cần rà ở báo cáo. Role/branch/action và API Cần xác nhận trước khi triển khai |

## 5. Component và hàm dùng chung

| Thành phần | Thực tế và phạm vi dùng |
|---|---|
| PHP helper trong index | `h`, `url`, `tien`, `anh`, `icon`, `theSanPham`; escape/URL/tiền/ảnh/icon/card, dùng ở nhiều View |
| Components PHP | DauTrang/ChanTrang/MenuTaiKhoan có code; LoiNhapLieu/ThongBao/NhanTrangThai/XacNhanThaoTac/PhanTrang/MenuVanHanh cần kiểm, nhiều file chỉ chú thích |
| Partial booking | Bốn file trong `CuaHang/DatLich/Components/`, dùng chung ba loại đặt; TaiKhoan.js cung cấp petModal cho đặt lịch |
| Chung.js | `P.api`, `P.url`, `P.img`, `P.html`, `P.mount`, `P.draft`, `P.id`, `P.date`; `esc`, `money`, `modal`, `closeModal`, `notify`, `empty`, `routeURL`, `go`, `render`, `addCart`, `save` |
| Render | `P.pageRender` do module gán; `render()` gọi lại; P.mount dùng HTML do module tạo, không sanitize dữ liệu chưa escape |
| Lịch sử | ThanhToan.js định nghĩa recordDetail và P.history, DonHang/LichDat/QuyenGop gọi; đổi signature ảnh hưởng nhiều trang |
| CSS shared | Token #003459/#fff8eb/#f7dba7 và Be Vietnam Pro/Arial; class field/notice/error/btn/table/slots; kiểm cascade/breakpoint 580/850/1100/1600 |

File dùng chung cần kiểm toàn bộ caller và một người ghi mỗi đợt; chưa có bằng chứng ai là owner FE. Không tạo helper/server core khác chỉ vì tài liệu draft nêu tên dự kiến.

## 6. P.api Fetch AJAX JSON và Auth

### 6.1. Cơ chế hiện tại

`P.api(path, {method = 'GET', body} = {})` trong `public/js/Chung.js` dùng `fetch(path, {mode:'same-origin', credentials:'same-origin', ...})`. Body được JSON.stringify; có body thì đặt Content-Type JSON, method khác GET/HEAD gửi X-CSRF-Token. Parse JSON; yêu cầu HTTP OK và success=true; lỗi JSON HTTP có Error.status, lỗi mạng/sai JSON đi qua catch. Token trong response chỉ được lưu sau nhánh thành công, không tự thu token trên response lỗi 401. Chưa thấy XHR/jQuery AJAX; FormData upload không có nhánh hỗ trợ riêng.

`XacThuc.js` là consumer trực tiếp cho register/login/logout; các module đặt đơn/lịch không dùng P.api để tạo giao dịch thật. Login thành công redirect khách VT01 tới tài khoản, vai trò khác về trang chủ; đăng ký thành công dự kiến quay modal login, logout về trang chủ. Auth hiện disable nút trong lúc gửi và finally mở lại, thông báo lỗi auth-message/catch. Chưa có envelope errors theo trường hoặc chung cơ chế retry/idempotency/AbortController; không ghi đề xuất thành triển khai.

### 6.2. API Auth đã có code

Endpoint đều là `public/api/auth.php?action=<action>` dưới document root `public/`. Trường body dưới đây là string theo Controller/API docs; chỉ mô tả source, không tự mở API mới.

| Action | Method/body | Response data/thành công | Consumer FE |
|---|---|---|---|
| me | GET, không body | 200 hồ sơ user; khách chưa login 401 | Có helper để gọi; chưa thấy cơ chế refresh me chung từ JS; index dùng currentUser PHP |
| register | POST name,email,phone,password,password_confirmation | 201 Ma_TK/Ma_KH/Ma_VT | Đã gọi nhưng thiếu confirmation nên không khớp BE |
| login | POST identifier,password; hỗ trợ email legacy thay identifier | 200 user | FE hiện gửi email/password, chưa UI SĐT |
| logout | POST không cần body | 200 data/token null | Đã gọi và redirect |
| forgot-password | POST email | 200 thông báo chung/data null | Chưa nối FE, modal báo chưa triển khai |
| reset-password | POST token,password,password_confirmation | 200 data null, yêu cầu đăng nhập lại | Chưa có UI nhận fragment/reset |

Envelope: `success` boolean, `message` string, `data` array/object/null theo action, `csrf_token` string/null. Hồ sơ user có Ma_TK, Email, Ho_Ten, SDT, Ma_VT, Ten_VT, Ma_KH/Ma_NV/Ma_CN nullable theo vai trò. Các mã và dữ liệu BE trả được FE hiển thị đúng ngữ cảnh, không tự suy ra quyền từ label.

HTTP hiện có 200/201, 400 body/trường, 401 chưa login/sai thông tin, 403 CSRF/quyền/tài khoản khóa, 404 action, 405 method, 409 email/SĐT trùng, 500 nội bộ, 503 thiếu cấu hình reset. Chi tiết theo `docs/API_Auth.md`, `AuthController.php`, `auth.php`. 422/errors trong đề xuất Shared Skill không phải hợp đồng Auth đã triển khai.

### 6.3. Session CSRF Authentication Authorization Validation

Auth.php có startAuthSession/csrfToken/checkCsrf/endAuthSession/currentUser/requireLogin/requireRole/requireDataScope. Cookie PHP pawnest_session, HttpOnly/SameSite Lax, Secure theo HTTPS; server giữ account_id/credential_stamp/csrf, đổi phiên sau login. Layout cấp token qua JSON bootstrap. API kiểm CSRF ở mọi POST. Sau logout/hết phiên, cần khởi tạo lại phiên/token bằng reload hoặc cách FE/BE thống nhất; P.api không tự xử lý toàn bộ vòng đời lỗi token.

Router account gọi currentUser và requireRole VT01, chưa login redirect; sai vai trò 403. Guard scope có code cho vai trò/branch/customer, nhưng chưa phải bằng chứng tất cả chức năng tương lai đã gọi guard. `state.user` và dữ liệu local không phải nguồn xác thực/ủy quyền. BE phải kiểm bản ghi và chi nhánh mỗi lần xử lý nghiệp vụ.

Register BE cần confirm bằng password, tên 1–100 ký tự sau trim, email tối đa 254 byte, phone 10 số bắt đầu 0, password 6 ký tự đến 72 byte, không NUL. FE HTML chỉ validate một phần, thiếu confirm. Login BE nhận identifier email/SĐT và tương thích email. Reset cần token từ fragment do email cấp, xác nhận mật khẩu, cấu hình khóa/relay; chưa có UI đích đã chốt. Không đưa token/mật khẩu vào localStorage/log hoặc tài liệu bàn giao.

### 6.4. Loading success error redirect và cạnh tranh request

| Cơ chế | Bằng chứng / trạng thái |
|---|---|
| Loading/chống gửi lặp | Auth disabled trong try/finally; checkout/quyên góp dùng dataset.submitting; booking khóa booking-submit sau save demo. Có implementation cục bộ, chưa bảo đảm idempotency BE |
| Empty/error/success | Giỏ/booking/history/result có vùng empty; auth-message, booking-error, notify/toast, trang Errors và result-view có code. Nhiều success vẫn demo |
| Cập nhật sau BE | Auth redirect hoặc đổi modal sau API. Đơn/lịch/hồ sơ/quyên góp chỉ sửa state/save/render, chưa nhận dữ liệu nghiệp vụ BE |
| Response sai thứ tự | ChiNhanh.js mockDirectionsAPI dùng routeRequest và isConnected khi đổi lựa chọn/đóng modal. Đã triển khai trong demo chỉ đường, không bao phủ sản phẩm/booking API thật |
| Hướng dẫn cần áp dụng khi nối | Loading theo thao tác, khóa submit, giữ input khi lỗi, phân biệt lỗi mạng/validation/401/403, chỉ render response khớp lựa chọn hiện tại; debounce/hủy/bỏ response cũ tùy luồng. Đây là hướng dẫn FE, chưa là tính năng hiện hữu của mọi trang |

## 7. Danh sách Mock Data và phần chưa kết nối

Owner nối dữ liệu thật cho **mọi dòng: Chưa xác nhận**. Nhu cầu BE dưới đây không phải endpoint mới.

| Trang/luồng | File chứa/tiêu thụ mock | Dữ liệu phải thay | Nhu cầu chức năng BE |
|---|---|---|---|
| Trang chủ/catalog/detail | public/index.php, SanPham.js, View sản phẩm | products/groups/giá/variant/ảnh/nhãn | Danh mục/SKU/giá/tìm kiếm và tồn SKU theo chi nhánh |
| Chi nhánh | index.php, ChiNhanh.js | branches/addresses/giờ/liên hệ, lộ trình | Danh mục chi nhánh; chỉ đường thật chỉ khi nhóm giao riêng |
| Dịch vụ/phòng | index.php, View DichVu/LuuTru, DatLich.js | services/rooms/phí/cân nặng/giờ | Danh mục theo chi nhánh, khả dụng/giá/điều kiện BE |
| Slot/phòng khi đặt | DatLich.js availableRooms/validSlots | Công thức giả lập theo ngày/nhánh | Tra khả dụng thật và kiểm lại cùng giao dịch đặt |
| Giỏ/mua ngay/checkout | Chung.js/GioHang.js/SanPham.js/DatHang.js | localStorage cart, sessionStorage buy-now, giới hạn 20/phí 30000 | Giỏ/đơn hợp lệ theo SKU/chi nhánh, tính giá/phí/tồn server |
| Hồ sơ/thú cưng | index.php initial, Chung.js/TaiKhoan.js | profile/pets mẫu và cập nhật local | Đọc/sửa hồ sơ/thú cưng với quyền sở hữu |
| Lịch sử/kết quả | index.php initial, DatHang/DatLich/ThanhToan/DonHang/LichDat.js | orders/bookings mẫu hoặc tạo local, nhãn trạng thái | List/detail đơn/lịch đúng khách, trạng thái/giá snapshot server |
| Quyên góp | index.php initial, QuyenGop.js/ThanhToan.js | donations/amount/id/date local | Chiến dịch/đơn vị nhận/giao dịch/kết quả thật |
| Xác thực so với demo | index.php lấy user thật; Chung.js key local theo account | Không thay Auth thật bằng demo; phần hồ sơ/nghiệp vụ còn local | Giữ session thật, nối riêng từng nghiệp vụ; có user không đồng nghĩa đã có dữ liệu DB |
| Kho/vận hành | app/Views/VanHanh/* và JS sườn | Không có màn hoạt động để thay mock trực tiếp | Thiết kế UI/route/quyền và dữ liệu theo quyết định kho mới ở task được giao |

`localStorage`/`sessionStorage` không giữ hàng, phòng, slot hay tiền. Khi đăng nhập, index lấy profile server và khởi tạo rỗng pets/orders/bookings/donations; Chung.js có thể nạp lại state lưu theo account. Cần kiểm migration/thay demo khi tích hợp, không tự xóa dữ liệu công việc của Mỹ.

## 8. Phân công Frontend

Sheet Kế hoạch của workbook đã được đối chiếu ở [phân công chung](../../.agents/skills/pawnest-integration/references/team-ownership.md). Mỹ phụ trách Auth khách, catalog/tồn, giỏ và đơn theo các hàng tương ứng. Định phụ trách layout nội bộ, CRUD quản trị, booking và chăm sóc theo các hàng tương ứng. Design System và nhiều mốc kiểm thử thuộc cả hai. Đây là kế hoạch theo màn. Editor router, layout, Chung.js và CSS dùng chung vẫn xác nhận theo task.

## 9. Quy chuẩn tồn kho chính thức và khoảng cách implementation

Quy tắc tồn kho có xác nhận của Mỹ và Minh trong các gói nguồn, được phía Lương chấp thuận trong bản nghiệm thu: không kho tổng; một kho riêng cho mỗi chi nhánh; không điều chuyển; tồn theo SKU + chi nhánh; BE cung cấp tồn khả dụng; FE không tự tính/cộng tồn. Khách online xác định chi nhánh cung cấp; đổi SKU/chi nhánh tải lại tồn, đổi số lượng kiểm dữ liệu gần nhất; BE kiểm lại lúc đặt. Thiếu tồn cho sửa số lượng/chọn chi nhánh khác. Ví dụ 30/3/0/15: chọn nhánh 02 chỉ có 3, không phải 48.

Hiện implementation FE vẫn có variant/chi nhánh index mẫu và giới hạn 20, không có tồn thật hoặc chọn nhánh mua hàng. Nhu cầu phải nối: hiển thị theo cặp SKU/branch, loading/lỗi khi đổi lựa chọn, bỏ response cũ, kiểm qty, xác nhận BE lúc đặt. Không tự thiết kế chính sách giữ chỗ/TTL/giỏ đa chi nhánh; chưa được quyết định trong yêu cầu. Vị trí source và tài liệu cũ cần task riêng được ghi trong [báo cáo cập nhật](frontend-skill-update-report.md#nội-dung-cũ-ngoài-phạm-vi-cần-task-riêng).

## 10. Những vấn đề cần Minh và Lương xác nhận

Quyết định tồn kho mới đã chốt; các chi tiết khác không được tự suy diễn. Mỗi dòng dưới đây ghi hiện trạng, quyết định có căn cứ, điểm mở, câu hỏi và tác động FE.

| Vấn đề | Hiện trạng FE | Đã thống nhất/căn cứ | Chưa thống nhất và câu hỏi gửi BE | Ảnh hưởng FE |
|---|---|---|---|---|
| Register confirm | Thiếu input/body confirmation | BE hiện bắt buộc string password_confirmation | Lương/FE xác nhận đợt sửa UI và mapping lỗi theo field hay message chung? | Thêm trường/validation và ca 400/409 trong task code |
| Email/SĐT login | input type=email, body email | BE có identifier + email legacy | Lương xác nhận chuyển input/body và thông điệp lỗi cho cả hai? | Sửa modal, autocomplete/validation, giữ tương thích |
| Forgot/reset UI | Chỉ thông báo chưa triển khai | API đã có hai POST và token fragment theo API docs | Lương xác nhận URL trang đích, cấu hình relay/khóa sẵn sàng, chính sách hết hạn/đã dùng và môi trường test? | Tạo UI khi được giao, không tự tạo API/gửi thư |
| Session/CSRF | P.api lấy token từ bootstrap/success | Cookie PHP + header CSRF đã có | Lương/FE chốt lấy lại token khi 401/403, giữ draft và điều hướng sau login? | Không mất input hoặc lặp request ghi mù quáng |
| Error/validation | auth-message, booking-error; không có errors map chung | API Auth dùng success/message/data/token | Lương/Minh chốt lỗi theo field/status cho API mới; có 422/errors không? | Parser/render lỗi đúng hợp đồng, không áp đề xuất trước |
| Chi nhánh khi mua | Chưa có selector chi nhánh sản phẩm | Bắt buộc xác định chi nhánh cung cấp | Minh/Lương chốt danh sách/mã branch, một hay nhiều branch mỗi giỏ/đơn, đổi nhánh ảnh hưởng giỏ ra sao? | Selector, khóa dòng cart và flow checkout |
| Tồn SKU/chi nhánh | Chưa gọi BE; giới hạn 20 demo | BE trả tồn khả dụng, không cộng chi nhánh, kiểm lại lúc đặt | Minh chốt chức năng đọc tồn, tên/kiểu field, mã lỗi thiếu tồn và làm mới; Lương nối checkout thế nào? | Qty/loading/lỗi/bỏ response cũ và retry có kiểm soát |
| Cart/checkout | Local orders/subtotal/ship | BE quyết định tồn và kết quả cuối | Lương + Minh chốt DTO/dòng SKU/branch/qty, giữ/giải phóng tồn, hạn giỏ và idempotency? | Thay local submit, render giá/lỗi server; không tự chọn TTL |
| Grooming | Slot công thức và nhãn xác nhận demo | Chỉ hiện xác nhận khi BE xác nhận; khách/lễ tân thấy trạng thái đúng vai trò | Minh chốt slot/duyệt/giá/ngoại lệ, Lương cấp pet/currentUser/scope theo dữ liệu nào? | Slot/field/trạng thái và thông báo đúng server |
| Lưu trú | Phòng giả lập, phí tính local | BE kiểm khả dụng/điều kiện | Minh chốt gói/phòng/cân nặng/ngày/giá/cọc, định dạng/múi giờ? | Date validation, room list, giá/trạng thái |
| Kết hợp | Một bản ghi local gồm stay/spa | Cùng màn/partial, chưa có BE end-to-end | Minh chốt nguyên tử hai phần, khi một phần hết khả dụng, hủy/cọc thế nào? | Không báo thành công nửa luồng hoặc tự tách booking |
| Voucher | Chưa có form voucher checkout trong source đã khảo sát | Chưa có quyết định FE/BE hoàn chỉnh | Minh/Lương chốt phạm vi/kênh/tên field/quote/lỗi/hủy lượt? | Chỉ thêm UI khi hợp đồng có căn cứ |
| Thanh toán | COD/prepay và kết quả demo | Không coi local success là đã thu tiền | Minh/Lương chốt gateway/cọc/trạng thái/đối soát/hoàn tiền và chống lặp? | Loading/poll/redirect nếu được chốt, phân biệt pending/paid/failed |
| Role/branch/ownership | Guard account VT01, vận hành còn sườn | BE kiểm quyền, FE không quyết quyền | Lương/Minh chốt actor/action/branch của từng endpoint vận hành? | Menu, lỗi 403, dữ liệu theo phạm vi, chưa mở route tùy ý |
| Shared code/ownership | Có phân công theo màn trong Excel; editor shared PENDING | Backend 1.0.1 + Frontend Final + Integration rc.1 | Mỹ/Định + BE xác nhận người ghi router/layout/Chung.js từng đợt và kế hoạch nối? | Tránh conflict, không tự phân công |

Trước mỗi chức năng thống nhất tối thiểu endpoint/method/trường/kiểu/request/response/lỗi/auth/role/branch/cập nhật UI, không cần quy trình phê duyệt API Contract phức tạp. Các câu hỏi trên là điểm review, không phải quyết định hoặc endpoint mới.
