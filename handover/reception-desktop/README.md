# Bàn giao Desktop App Shell và Tổng quan lễ tân

## 1. Git và audit

- Nhánh `merge/test`, HEAD `fe84c106c9ae1678fe8ab45437340f6ca27082cc`.
- Trước khi sửa, diff tracked và staged trống. `Config/goong.example.php` đã có ở trạng thái untracked.
- Sau khi sửa, các thay đổi triển khai và bằng chứng nằm trong working tree. Tệp cấu hình Goong vẫn ở trạng thái untracked. Không tạo commit trong đợt này.
- Phạm vi review theo bảng phân công gồm hàng 2–3 cho Design System, 4–12 cho layout và tài khoản, 25–28 và 32–36 cho booking, 43–47 và 52–55 cho vòng đời dịch vụ, 56–61 cho dashboard, 62–73 và 90–92 cho tích hợp. Mỹ và Định review FE, Minh review booking, phòng và dữ liệu tài chính, Lương review Auth và phạm vi truy cập. Workbook không có trong checkout nên các hàng được tra từ bản tham chiếu của repo. [Phân công và editor](../../.agents/skills/pawnest-integration/references/team-ownership.md)
- `public/index.php` đã định tuyến đăng nhập VT02 tới `le-tan-tong-quan`. Layout trước đây hiển thị Thanh toán trên URL này và mở Tổng quan bằng `tab=overview`. Layout hiện mở Tổng quan mặc định và có URL `tab=payment` cho quầy thanh toán.
- Trên nhánh layout vận hành, các lớp nền được tải theo chuỗi `ReintegrationVanHanhBase.css`, `ReintegrationVanHanh.css`, `ReintegrationAdminConsole.css`, `ReintegrationStaffOpsTheme.css`, `ReintegrationMenuTaiKhoan.css`, `ReintegrationThuNgan.css`, `ReintegrationReceptionDashboard.css` và `ReintegrationReceptionOverview.css`. CSS lịch, phòng, phân công, thanh toán và dữ liệu live có điều kiện theo màn. Các sheet Desktop tải cuối để định kích thước shell. `Chung.css` xuất hiện ở nhánh layout khác. `PhongLeTan.css`, `ReintegrationLegacyStaffShell.css` và `ReintegrationRecoveredShell.css` không phải lớp nền của Tổng quan VT02. [Layout](../../app/Views/layouts/KhungVanHanh.php)
- Runtime dùng `Chung.js` và `P.api`. Các màn Lịch hẹn, Phòng lưu trú và Phân công vẫn qua adapter `ReintegrationReceptionLive.js`. API hiện hành chịu trách nhiệm xác thực, CSRF, phạm vi và giao dịch. [API](../../public/api/dich-vu-dat-lich.php)

## 2. Kiến trúc dùng chung

`KhungVanHanh.php` gắn Sidebar, Headbar, Main Content và các overlay cho VT02. `DesktopAppShell.css` sở hữu kích thước 216/64px, Headbar 64px, padding và design tokens. `DesktopSidebar.css` và `DesktopHeadbar.css` sở hữu thành phần tương ứng. Icon SVG dùng registry `DesktopIcons.php`. Drawer tài khoản và xác nhận đăng xuất dùng `dialog` gốc của trình duyệt. Popover và hành vi bàn phím nằm trong `DesktopAppShell.js`.

Role mới có thể dùng cùng các component bằng cách truyền danh sách route, active state, nhãn vai trò, thông tin người dùng và cấu hình điều hướng thông báo. Kích thước lấy từ token của shell. Các route nội bộ VT03–VT06 vẫn dùng layout hiện hành vì đợt này áp dụng giao diện mới cho VT02.

## 3. Tệp thay đổi

| Tệp | Thao tác | Phạm vi |
|---|---|---|
| `app/Views/layouts/KhungVanHanh.php` | Sửa | Tích hợp shell VT02, route mặc định, quầy thanh toán và phiên hiển thị |
| `app/Views/Components/DesktopReceptionNavigation.php` | Tạo | Cấu hình bảy mục menu và route thông báo VT02 |
| `app/Views/Components/DesktopSidebar.php` | Tạo | Logo, điều hướng, tài khoản |
| `app/Views/Components/DesktopHeadbar.php` | Tạo | Tiêu đề, giờ Việt Nam, Bell |
| `app/Views/Components/DesktopOverlays.php` | Tạo | Drawer tài khoản và dialog đăng xuất |
| `app/Views/Components/DesktopIcons.php` | Tạo | Registry icon |
| `app/Views/Refined/VanHanh/TongQuanNguon.php` | Sửa | Sáu vùng Tổng quan |
| `public/tainguyen/DesktopAppShell.css` | Tạo | Token, Inter local, viewport và hình học Drawer |
| `public/tainguyen/DesktopSidebar.css` | Tạo | Sidebar và tài khoản |
| `public/tainguyen/DesktopHeadbar.css` | Tạo | Headbar và popover thông báo |
| `public/tainguyen/DesktopComponents.css` | Tạo | Popover, drawer, dialog và button |
| `public/tainguyen/ReceptionOverview.css` | Tạo | Bố cục, KPI, biểu đồ và activity |
| `public/js/DesktopAppShell.js` | Tạo | Thu gọn, giờ, thông báo, hồ sơ và đăng xuất |
| `public/js/ReceptionOverview.js` | Tạo | Đọc và tổng hợp dữ liệu Tổng quan |
| `public/js/ReintegrationReceptionLive.js` | Sửa | Adapter cho điều hướng trạng thái và nhóm đang phục vụ |
| `public/js/ReintegrationReceptionCalendar.js` | Sửa | Bộ lọc khi đi từ KPI/biểu đồ, icon và tương tác drawer |
| `public/js/ReintegrationPhongLeTan.js` | Sửa | Chọn trạng thái phòng từ URL |
| `public/js/ThuNgan.js` | Sửa | Link hóa đơn trỏ quầy thanh toán |
| `public/js/VongDoiDichVu.js` | Sửa | Khởi tạo bộ lọc ngày giao dịch |
| `database/samples/RECEPTION_OVERVIEW_SAMPLE_DATA.sql` | Tạo | Danh sách kịch bản CN02 |
| `database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php` | Sửa | Tái dùng seed vòng đời với chế độ `--overview` |
| `handover/reception-desktop/` | Tạo | Báo cáo và bằng chứng liệt kê ở mục 6 |

## 4. Mapping dữ liệu

Các GET đi qua `dich-vu-dat-lich.php` và `VongDoiDichVuController.php`. Backend suy ra chi nhánh từ tài khoản đang đăng nhập.

| Vùng | Field và phạm vi |
|---|---|
| Chờ tiếp nhận | `danh-sach`, ngày lịch dịch vụ, `Đã Xác Nhận`, `Gio_Giao` trong ngày nghiệp vụ. Đếm `Thu_Cung.Ma_TC` phân biệt. |
| Chờ bàn giao | `danh-sach`, `Gio_Nhan` trong ngày, `Đang Thực Hiện`, `Da_Xong`, hóa đơn phát hành và `Chi_Phi.Con_Lai` bằng 0. Đếm mã thú phân biệt. |
| Doanh thu hôm nay | `danh-sach?ngay=giao-dich` trong ngày nghiệp vụ. `Tong_Giao_Dich.Coc + Con_Lai - Hoan`, đơn vị đồng. Hiển thị thực thu dịch vụ theo backend gồm giao dịch thành công và hoàn tiền. |
| Đang phục vụ | `danh-sach?nhom=dang-lam` và `chi-tiet`. Chi tiết Grooming đang thực hiện, lượt phòng đang lưu trú, loại bỏ dòng hủy. Hợp nhất theo mã thú, một thú có cả hai dịch vụ thuộc nhóm Kết hợp. |
| Phòng lưu trú | `phong`, một bản ghi mỗi `Ma_Phong`. Phát hiện đang sử dụng từ lượt lưu trú còn mở, còn lại theo `Phong.Trang_Thai`. Bảo trì và ngừng hoạt động thuộc nhóm khác nếu có. |
| Lịch trình sắp tới | `Gio_Giao` của lịch xác nhận và `Gio_Nhan` của lịch xác nhận/đang thực hiện. Lấy bốn nhóm giờ có dữ liệu gần nhất trong cửa sổ bảy ngày. Đếm mã thú phân biệt theo giờ và series. Dùng khoảng một giờ như Calendar đang chạy. |
| Hoạt động gần đây | `Ngay_Tao`, metadata khách/thú, thời điểm thực tế của lượt phòng và phân công Grooming, thanh toán thành công và sự kiện có trong `Thong_Bao`. Dùng thời điểm nguồn và mã lịch/đơn. |
| Thông báo | `tong-quan.Thong_Bao`, `Da_Doc`, `Thoi_Diem`, `Ma_DL` hoặc `Ma_DH`. POST `danh-dau-da-doc` với CSRF thật. Đánh dấu tất cả qua từng mục hiển thị. |
| Tài khoản | Phiên đăng nhập và hồ sơ render từ router. Tên chi nhánh đọc qua `chiTietChiNhanh(Ma_CN)`. Đăng xuất gọi `xac-thuc.php?action=dang-xuat`. |

## 5. Seed và kết quả dữ liệu

Trên bản MySQL 8.4.11 cô lập, cổng 3397, dùng CN02 Phú Nhuận và tài khoản mẫu Nguyễn Bảo Trâm (`lt02@pawnest.test`). Ngày tham chiếu `2026-12-22`, timezone `Asia/Ho_Chi_Minh`.

```powershell
$env:APP_ENV = 'development'
$env:PAWNEST_DEMO_PAYMENT = '1'
$env:PAWNEST_DB_PORT = '3397'
php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3397 --overview
php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3397 --overview --apply
```

Các biến kết nối cần trỏ tới bản MySQL demo cô lập đã có dữ liệu nền V3, Booking Final và đủ người, dịch vụ, phòng. Có thể thêm `--date=YYYY-MM-DD` cho ngày tham chiếu đã qua. Mặc định CLI lấy ngày hiện tại. Lượt seed dùng tiền tố `DLdes` và ngày cho khóa mẫu. Có thể phục hồi snapshot trước seed trên bản demo để làm lại bộ dữ liệu. Quy trình hiện dùng lại transaction, quy tắc cọc, kiểm tra trùng phòng/thú, trigger và procedure.

- Lần chạy đầu tạo 13 lịch. Chạy lại cùng ngày trả `created = 0`.
- Bản ghi theo bảng thuộc namespace đã tạo gồm `Dat_Lich` 13, `CT_Dat_DV` 8, `CT_Dat_Phong` 7, `CT_TC_Dat_Phong` 8, `CT_Goi_Gia_Dat_Phong` 7, `PC_DV` 5, `PC_Luu_Tru` 3, `Nhat_Ky_Luu_Tru` 6, `Hoa_Don` 3, `CTHD` 3 và `Thanh_Toan` 15.
- Số liệu Tổng quan sau seed gồm 1 chờ tiếp nhận, 1 chờ bàn giao, 990.000 đồng thực thu, 5 thú đang phục vụ chia 1 Grooming, 2 Lưu trú, 2 Kết hợp. Có 18 phòng gồm 14 sẵn sàng, 4 đang sử dụng, 0 cần vệ sinh. Biểu đồ có 4 mốc và hoạt động có 8 dòng.

## 6. Visual test

Ảnh Edge chụp toàn viewport với phiên VT02 và dữ liệu MySQL cô lập.

- [1280 × 720](vt02-1280x720.png), [1366 × 768](vt02-1366x768.png), [1440 × 900](vt02-1440x900.png), [1536 × 864](vt02-1536x864.png), [1920 × 1080](vt02-1920x1080.png)
- [Sidebar thu gọn](vt02-collapsed.png), [Thông báo chưa đọc](vt02-notifications.png), [Menu tài khoản](vt02-account.png), [Drawer tài khoản](vt02-drawer.png), [Xác nhận đăng xuất](vt02-logout-dialog.png)
- [Drawer lịch hẹn](vt02-calendar-drawer.png), [Dữ liệu rỗng](vt02-empty.png), [API lỗi](vt02-error.png), [Kết quả kiểm thử](live-checks.json)

## 7. Kết quả

| Test | Expected | Actual | Status |
|---|---|---|---|
| 5 viewport chuẩn | Khung 216/64px, logo và headbar chung trục, đủ menu, legend trong viewport | Đo cả năm màn. Body không tràn ngang và Main Content có 0px cuộn dọc toàn vùng | PASS |
| Thu gọn Sidebar và chuyển menu | Sidebar 64px khi thu gọn, bảy route render headbar | Đo 64px và duyệt cả bảy route qua nhóm VT02 | PASS |
| KPI, phòng, chart, activity | Đích nhận đúng ngày, series, trạng thái hoặc mã hồ sơ | Kiểm các URL phát sinh. Cột 09:00 mở danh sách có lịch và Drawer chi tiết | PASS |
| Thông báo | Mở, lọc chưa đọc, điều hướng và cập nhật đọc ở server | GET tổng quan trả chưa đọc bằng 0 sau khi đánh dấu bằng POST. Click bên ngoài và Escape đều đóng popover | PASS |
| Tài khoản | Drawer, focus, xác nhận đăng xuất và hủy phiên | Drawer giữ chiều rộng Main Content và trả focus. Hai nút dialog cùng kích thước, Tab giữ focus, Quay lại giữ trang. GET hồ sơ trả 401 sau logout | PASS |
| Drawer lịch hẹn | Giữ chiều rộng vùng lịch, Quay lại đúng nhóm và đóng được | Đo chiều rộng trước/sau và thử Quay lại, nút X, Escape | PASS |
| Dữ liệu rỗng và API lỗi | Rỗng hiển thị 0, lỗi hiển thị dấu — cùng nút Thử lại | Kiểm với phản hồi rỗng và 503 ở tầng test. Thử lại phục hồi khi API thật phản hồi | PASS |
| Phạm vi VT02 | Chi nhánh khác bị từ chối | API Phòng trả 403 khi phiên CN02 yêu cầu dữ liệu CN01 | PASS |
| Seed | Transaction hợp lệ, chạy lại an toàn | 13 lịch có chi tiết và thanh toán liên kết; lần hai thêm 0 | PASS |
| So sánh từng chi tiết với ảnh V7 | Có ảnh gốc đối chiếu | Đính kèm của phiên chỉ có prompt văn bản | BLOCKED |
| Kiểm thử thanh công cụ trình duyệt hữu hình và các role khác | Kiểm ngoài Edge headless và đăng nhập VT03–VT06 | Bằng chứng hiện có tập trung vào viewport và VT02 | NOT TESTED |

## 8. Phần còn lại và quyết định triển khai

- Số liệu mẫu thấp hơn các mốc 31/8 thú chờ, 18 thú đang phục vụ và 20 phòng. CN02 có 18 phòng trong bản test. Mẫu minh họa phòng sẵn sàng và đang sử dụng, thiếu ca phòng đang vệ sinh. Những ứng viên Grooming/phòng vướng thú đã có lịch hoặc ngoài giới hạn sức chứa được thay bằng kịch bản hợp lệ thông qua bộ kiểm tra sẵn có.
- Backend lưu đã đọc trong session, và payload thông báo chưa có hồ sơ khách/thú cho mọi sự kiện. UI dùng metadata cùng mã lịch khi dữ liệu Tổng quan có mặt và hiển thị mã bản ghi khi nguồn thiếu. Các loại thông báo trễ, trạng thái tiến độ Grooming và đơn hàng phụ thuộc các sự kiện API phát hành.
- Dùng liên kết PHP hiện hành khi đổi màn, giữ trạng thái Sidebar bằng sessionStorage. Drawer Calendar và Phòng tái dùng hình học overlay, còn nghiệp vụ chi tiết do các màn hiện hành quản lý.
- Baseline hình học, icon, typography, spacing và hành vi overlay cần Minh duyệt theo mục XXVII trước các lần thay đổi sau.
