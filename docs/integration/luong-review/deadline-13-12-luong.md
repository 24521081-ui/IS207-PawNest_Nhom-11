# Bàn giao deadline 13/12 của Lương

> Tài liệu bàn giao lịch sử. Hợp đồng hiện hành theo [API PawNest](../../API.md). Các trạng thái và kết quả kiểm thử bên dưới phản ánh mốc đã ghi.

Đối chiếu ngày 16/12/2026 trên `BE/luong` từ `910f7dd`, theo hàng 2–12, 14 và 16 của Excel. Quyền nghỉ việc được triển khai theo đề xuất giới hạn VT06 vì đặc tả chưa chỉ định riêng actor. VT06 cũng là vai trò đang được cấp quyền thay quản lý và tiếp nhận lại.

| Hàng Excel | Chức năng | Kết quả thực tế |
|---|---|---|
| 2 | Shared Core và Design System | HTTP kiểm Session, CSRF và thu hồi phiên. Chrome chạy các form cập nhật bằng `P.api` trong bố cục hiện có. |
| 3 | Trang chủ | Giữ bố cục hiện tại và các liên kết đến Catalog thật. HTTP kiểm trang đích và chi tiết sản phẩm. Trang chủ chưa kiểm riêng bằng Chrome. |
| 4 | Đăng nhập, đăng xuất và khôi phục mật khẩu | HTTP kiểm đăng nhập email/SĐT, đăng xuất, đổi mật khẩu, HMAC và chặn dùng lại token cũ. Chrome kiểm đăng nhập SĐT và route đặt lại mật khẩu thiếu token. Gửi Gmail thực tế NOT TESTED. |
| 5 | Đăng ký | HTTP tạo khách và kiểm trùng liên hệ, mật khẩu xác nhận. Không chạy đăng ký bằng Chrome. |
| 6 | Hồ sơ cá nhân | HTTP kiểm cập nhật hồ sơ và đổi mật khẩu. Chrome kiểm lưu hồ sơ, đổi mật khẩu nội bộ và số thú cưng thật trên tổng quan khách. |
| 7 | Địa chỉ nhận hàng | HTTP kiểm tạo, đọc, cập nhật, xóa, đặt và bỏ mặc định, chặn xem địa chỉ người khác. Chrome kiểm tạo địa chỉ. |
| 8 | Hồ sơ thú cưng | HTTP kiểm tạo, đọc, cập nhật, xóa, quyền chính chủ, upload và lỗi MIME. Chrome kiểm upload ảnh thật. |
| 9 | Layout và phân quyền nội bộ | HTTP kiểm truy cập URL và API tài khoản bằng sáu vai trò. Chrome kiểm luồng vận hành VT06, VT05 và hồ sơ phía khách VT01. Các tổ hợp menu còn lại chưa duyệt toàn bộ bằng Chrome. |
| 10 | Quản lý tài khoản | HTTP kiểm danh sách, chi tiết, tìm kiếm, lọc, phân trang, trùng email/SĐT và quyền. Chrome kiểm phân trang, lọc, mở chi tiết tài khoản. Thao tác ghi đi qua nhân viên hoặc khách hàng theo quyền. Nhật ký khóa/mở PENDING. |
| 11 | Quản lý nhân viên | HTTP kiểm nghỉ việc, bàn giao, việc đang mở, thay VT05 cùng CN, thu hồi cookie và token reset, tiếp nhận lại giữ mã/hồ sơ. Kiểm thêm khóa/mở tài khoản và thu hồi phiên khi đổi vai trò, chuyển CN. Chrome kiểm form nghỉ việc. |
| 12 | Quản lý khách hàng | HTTP kiểm SSR/API, phạm vi CN, ba nhóm quyền VT02/VT05/VT06, lọc trạng thái, địa chỉ/thú cưng cho VT06, khóa/mở và phiên cũ. C5 BLOCKED, C6 PENDING. |
| 14 | Catalog công khai | HTTP đọc dữ liệu Catalog và chi tiết sau khi quản trị ghi, đọc SKU và ảnh. Tồn kho theo từng chi nhánh NOT TESTED trong đợt này. |
| 16 | Quản trị danh mục, sản phẩm, SKU và ảnh | HTTP kiểm tạo và cập nhật danh mục/sản phẩm/SKU, trùng SKU, giá DECIMAL, quyền ghi và upload sản phẩm/SKU. Kiểm xóa danh mục/sản phẩm/SKU mới và chặn xóa danh mục có sản phẩm. Nhánh xóa khi có tồn hoặc lịch sử NOT TESTED. |

HTTP và Chrome chạy trên PHP cục bộ và một MySQL biệt lập, dữ liệu tổng hợp, vô hiệu hóa gửi Gmail trong process thử. PHP lint 190 file và JavaScript syntax check 28 file. Phạm vi kiểm thử trình duyệt giới hạn ở các thao tác ghi trong bảng.

## API

- `POST /api/nhan-vien.php?action=nghi-viec&id=<Ma_NV>`. Xác nhận đã bàn giao, kiểm công việc mở và thực hiện cập nhật cùng giao dịch. Với VT05, bắt buộc có người quản lý thay thế cùng chi nhánh.
- `GET /api/xac-thuc.php?action=danh-sach-tai-khoan` và `chi-tiet-tai-khoan&id=<Ma_TK>`. Chỉ VT06, đọc DTO giới hạn.
- `GET /api/khach-hang.php?action=danh-sach` bổ sung `status` cho VT05 và VT06. `chi-tiet` bổ sung địa chỉ nhận hàng và thú cưng đang hoạt động cho VT06. [API](../../API.md#bổ-sung-quản-lý-khách-hàng-và-nhân-viên) · [Tài khoản](../../API_Auth.md#đọc-tài-khoản-vận-hành) · [Phân quyền](../../PhanQuyen.md#quản-lý-danh-sách-và-chi-tiết-tài-khoản)

## Hạng mục còn mở tại mốc 16/12

- **C5 BLOCKED.** Minh cần cung cấp nguồn dữ liệu đáng tin cậy về chi nhánh tạo hồ sơ tại quầy và quy tắc xử lý hồ sơ cũ. Hiện VT02/VT05 chỉ đọc hồ sơ có đơn/lịch tại chi nhánh, VT06 đọc toàn hệ thống.
- **C6 PENDING.** Cần cơ chế xác minh danh tính và quyền nhận hồ sơ offline. Trùng email hoặc SĐT không kích hoạt liên kết.
- **Nhật ký khóa/mở PENDING.** Lịch sử, lý do và người thực hiện nằm ngoài đợt hoàn thiện này.

## File đã sửa

- **Backend** `app/Controllers/{KhachHang,NhanVien,XacThuc}Controller.php`, `app/Models/{DocVanHanh,KhachHang,NhanVien,TaiKhoan}.php`, `public/api/{nhan-vien,xac-thuc}.php`.
- **SSR và giao diện** `public/index.php`, `app/Views/TaiKhoan/HoSo/ChiTiet.php`, `app/Views/VanHanh/{BangVaForm,DanhSach}.php`, `app/Views/layouts/KhungVanHanh.php`, `public/js/{AdminConsole,StaffDemo,TaiKhoan,VanHanh,VanHanhLuong,XacThuc}.js`.
- **Tài liệu** `docs/API.md`, `docs/API_Auth.md`, `docs/PhanQuyen.md`, `docs/integration/decisions-15-12-luong.md` và bản bàn giao này.

## Bổ sung ngày 17/12

| Việc | Triển khai và bàn giao |
|---|---|
| FIX-01 | Định dùng lại form nghỉ việc và action hiện có. VT05 xử lý cấp dưới trong CN, VT06 toàn hệ thống. |
| FIX-02 | Minh dùng `docThuCungTheoPhanCong($maPC)` và `docDiaChiDonDangXuLy($maDH)` hoặc hai GET tương ứng. Quyền lấy từ Session. Phiếu chăm sóc cần phân công đang hiệu lực, đơn của VT02/04 cần Ma_NV_Ho_Tro. |
| FIX-03 / C5 | Định dùng `tra-cuu-sdt` cho nhận diện toàn hệ thống. Giữ kiểm quyền riêng khi xem, sửa, khóa khách. |
| FIX-04 / C6 | Mỹ dùng lại form đăng ký và form mật khẩu. 202 nhắc xác minh email hoặc đến quầy. Xác minh và đặt mật khẩu mới dùng hai POST riêng. Giữ Ma_KH và lịch sử. |

C5 và C6 đã thống nhất. Trường hợp cần xác minh thủ công tại quầy chờ quy trình được duyệt. Nhật ký khóa/mở, lý do và người thực hiện vẫn PENDING. [Hợp đồng API](../../API.md#tra-cứu-khách-và-dữ-liệu-phục-vụ-nghiệp-vụ-ngày-1712) · [Hợp đồng Auth](../../API_Auth.md#liên-kết-hồ-sơ-tại-quầy)

### Kết quả kiểm thử ngày 17/12

| Phạm vi | Bằng chứng |
|---|---|
| Nghỉ việc | PASS HTTP cho VT05 cùng CN, chặn khác CN, quản lý khác, chính mình, thiếu bàn giao và việc đang mở. VT06 nghỉ VT05 cần người thay. Cookie và token reset cũ mất hiệu lực. Tiếp nhận lại đăng nhập được. Chrome hiện thao tác cho VT05 cùng CN. |
| Quyền và tra cứu | PASS HTTP cho sáu vai trò, tìm khách chưa giao dịch/khác CN, SĐT thiếu, trùng, giới hạn tần suất, chặn sửa ngoài CN. Đối chiếu chi tiết SSR/API tại CN. Kiểm quyền chính chủ VT01 và chặn nhân viên sửa thú cưng hay đọc sổ địa chỉ qua API cá nhân. Kiểm VT03 theo phân công, VT02/04 theo người xử lý đơn, VT05 theo CN. Chrome tra cứu hồ sơ bằng SĐT. |
| Liên kết | PASS HTTP với đăng ký mới, duy nhất một hồ sơ khớp, trùng riêng email/SĐT, thiếu email, trùng nhiều hồ sơ, token sai/hết hạn/dùng lại, hồ sơ thay đổi và SMTP lỗi và hạn mức gửi thư theo hồ sơ. Hai PHP server hoàn tất đồng thời chỉ một request thành công. Lỗi ghi Ma_TK sau khi tạo tài khoản đã rollback. Kiểm lại Ma_KH, liên kết thú cưng, mật khẩu do chủ email đặt, đăng nhập, đổi và reset mật khẩu. Chrome mở link từ SMTP giả lập và hoàn tất form đặt mật khẩu. |
| Công cụ | MySQL 8.4.11 và SMTP STARTTLS chạy riêng trên loopback. PHP lint 18 file, JavaScript syntax 6 file trong working tree và `git diff --check` đạt. Gmail thật và E2E trong màn chăm sóc/kho của Minh chưa thử. |

Các file BE của lần bổ sung gồm `app/Controllers/{NhanVien,KhachHang,XacThuc}Controller.php`, `app/Models/{KhachHang,TaiKhoan}.php`, `app/Services/GuiMailDatLaiMatKhau.php` và `public/api/{dia-chi,khach-hang,thu-cung,xac-thuc}.php`. FE gồm `app/Views/VanHanh/DanhSach.php` và `public/js/{VanHanhLuong,XacThuc}.js`. API nhân viên giữ action hiện có.
