# Tích hợp khung cũ và nội dung mới VT02–VT06

22/12/2026 · `fe/my@acc3085` + local changes có trước. Yêu cầu mới của Minh cho phép tích hợp trực tiếp toàn bộ VT02–VT06, ưu tiên **khung cũ** và **nội dung mới nếu có**, giữ Backend và khu vực khách hàng. Không commit/push, không checkout/reset/clean/restore.

## Kết quả triển khai

Lấy chrome ở commit nền `acc3085` làm chuẩn: logo P/PawNest/CARE & HOTEL, thẻ vai trò, Sidebar/navigation, Header có nhãn khu vực vận hành + branch + account menu và Footer. VT02–VT04 giữ operations theme sáng, VT05–VT06 giữ Sidebar navy của nền cũ. Bốn thành phần chỉ xuất hiện một lần trên mỗi trang.

Giữ nguyên các điều kiện dispatch View mới trong `KhungVanHanh.php`: Payment/Calendar/Assignment/Rooms VT02, Warehouse workspace VT04, tám workspace VT05, Executive/Workforce VT06. Không nhúng shell của thiết kế mới vào vùng nội dung. Màn chưa có View mới tiếp tục đi renderer cũ. Hàng hóa & cung ứng VT06 V3.2 chưa có source, nên system-products vẫn dùng nội dung cũ theo yêu cầu mới, không tự thiết kế thêm hoặc bổ sung supplier data model.

`MenuHopNhat.php` dùng cấu trúc markup menu cũ, hợp nhất theo nhóm nghiệp vụ và chỉ trỏ route đã đăng ký. Không thêm route hoặc đổi guard. Các alias trùng chức năng như warehouse-products và system-reports dùng mục canonical inventory/overview; care-dashboard và care-assignments dùng chung mục lịch được phân công. Kho hàng và Phê duyệt phiếu kho VT05 vẫn là hai mục chức năng riêng, cùng đi workspace mới ở tab tương ứng. Các mục chỉ có trong bản cũ như xuất kho, xử lý đơn, định mức vật tư, quyên góp và tài khoản được giữ.

| Role | Chức năng Sidebar hợp nhất |
|---|---|
| VT02 | Tổng quan; Lịch hẹn; Dịch vụ; Phân công; Phòng lưu trú; Thanh toán; POS; Đơn hàng; Khách hàng & thú cưng |
| VT03 | Lịch được phân công; Dịch vụ đang thực hiện; Hồ sơ thú cưng; Nhật ký lưu trú; Vệ sinh phòng; Hồ sơ cá nhân |
| VT04 | Tổng quan; Tồn kho; Nhập kho; Xuất kho; Kiểm kê; Biến động; Xử lý đơn; Hồ sơ |
| VT05 | Tổng quan; Nhân viên; Tài khoản NV; Lịch hẹn; Dịch vụ; Định mức vật tư; Phòng; Hàng hóa; Kho hàng; Phê duyệt; Quyên góp; Báo cáo; Thông tin CN; Đơn hàng; Khách hàng; Hồ sơ |
| VT06 | Tổng quan (bao gồm các tab báo cáo mới); Chi nhánh; Nhân sự; Hàng hóa & cung ứng; Dịch vụ; Loại phòng; Khách hàng; Quyên góp; Trả hàng; Hồ sơ |

Link Sidebar bỏ các tham số của màn đang mở trước khi tạo URL đích. Đã sửa trường hợp `view=products/services/materials` bị mang sang link Tổng quan hoặc module khác; bộ lọc hiện tại không làm link Sidebar trùng nhau. Không đổi hàm staffUrl của các consumer khác. Menu truyền đúng key managementPage cho renderer legacy, không thay các hàm nghiệp vụ.

## File ứng dụng

| File | Trạng thái | Thay đổi của task này |
|---|---|---|
| app/Views/layouts/KhungVanHanh.php | Sửa trên local changes có trước | Nạp menu hợp nhất/CSS/JS shell, khôi phục Header/account/branch/eyebrow/breadcrumb và Footer; thêm StaffDemo cho route profile legacy vốn thiếu dependency; giữ nguyên dispatch View/BE projection |
| app/Views/Components/MenuHopNhat.php | Thêm | Menu hợp nhất năm vai trò, group/active/URL/management key, markup chrome cũ |
| public/tainguyen/LegacyStaffShell.css | Thêm | Khôi phục token/chrome cũ ở shell containers sau CSS workspace; không sửa CSS nội dung của module. Scope body.staff-body, chỉ nạp staff layout |
| public/js/StaffShellIntegration.js | Thêm | Một owner capture cho menu responsive ở breakpoint900 và logout; tránh legacy/new handlers cùng chạy. Dùng P.api và auth endpoint hiện có; Escape/backdrop đóng menu |

Giữ nguyên các menu/View/CSS/JS cũ trên đĩa để không xóa consumer chưa xác định. Không sửa TaiKhoanHeader.php, Chung.js, router public/index.php, Auth, controller/model/service/API, SQL, Config, routes/web.php hoặc source storefront/VT01. Hash đối chiếu 330 file có trước: **chỉ KhungVanHanh.php thay đổi**; ba source mới như bảng trên. [preservation.json](preservation.json).

Khung mobile dùng breakpoint900 của nền cũ; capture handler chỉ quản lý chrome, không bắt sự kiện button nghiệp vụ. Logout gọi `source.reception.logoutApi` nếu có, mặc định auth.php?action=logout hiện hữu; không tạo API, không đổi cơ chế Session/CSRF của P.api. Đã giữ listener nghiệp vụ cũ; đây không phải thay đổi quyền hoặc lifecycle.

## Kiểm thử

- PHP lint layout/menu và Node syntax JS shell PASS. Scoped git diff --check PASS (Git có thể cảnh báo LF→CRLF trên Windows).
- PHP thực thi router: 46 route +17 biến thể tab/view, **63/63 PASS** về HTML/redirect, không warning/fatal hoặc thiếu CSS/JS được tham chiếu. Bảng includes/renderer trong `handover/route-integration-audit/ROUTE_MATRIX.md` và evidence.json được cập nhật lại sau tích hợp; báo cáo audit trước đó là lịch sử trước thay đổi này.
- Edge headless/Playwright, PHP dev server loopback, `PAWNEST_ENV=development`, preview roles thật của router. [check.cjs](check.cjs), [browser-results.json](browser-results.json). Kiểm Header/Sidebar/Footer đơn, logo, một active link, URL Sidebar không trùng, overflow; mở mọi link menu năm role; chuyển tab nội dung Payment/Goods/Workforce/Executive giữ một khung; menu mobile mở/đóng bằng Escape; kiểm responsive 1280×720,1366×768,1440×900,1920×1080,800×900,390×900.
- Ảnh mỗi role ở bốn desktop viewport trong thư mục này. Không inject fixture nội dung mới cho các screenshot; dữ liệu thiếu vẫn giữ trạng thái chưa kết nối. Renderer legacy và fixture preview có sẵn của VT04 giữ nguyên cơ chế cũ.
- Kết quả cuối: **167/167 kiểm tra browser PASS, 0 pageerror**. Lần chạy trước phát hiện query view kế thừa làm trùng link và queue fees thiếu active; đã sửa và chạy lại toàn bộ.

Không kiểm live DB, login thật, API mutation, thanh toán, transaction/race hoặc phân quyền HTTP thật trong task shell. Kiểm browser preview chứng minh tích hợp UI/navigation, không chứng nhận E2E nghiệp vụ hay sửa hết các dependency của module cũ.

## Giới hạn còn lại

1. Supplier/quotes/preference cho VT06 chưa có, theo [audit goods](../vt06-goods/AUDIT.md). Màn cũ là fallback; chưa phải triển khai V3.2.
2. Phần nội dung chưa nối backend vẫn hiển thị unconnected; renderer demo legacy vẫn tồn tại ở các màn chưa có bản mới. Không dùng dữ liệu mock thay nguồn thật trong các workspace mới đã gắn.
3. Các module mới nhiều file còn untracked từ trước; chưa đưa vào commit. Chỉ layout tracked không đủ để bàn giao toàn bộ bằng Git, cần owner review đầy đủ file local khi được yêu cầu commit.
4. Excel ownership workbook vắng mặt; phân công theo reference: Mỹ/Định FE, Minh/Lương BE theo role/function. Yêu cầu hiện tại giao sửa shell chung cho task; không mở scope BE/SQL/customer.

Tài liệu/công cụ thêm trong task: thư mục `handover/shell-integration/` (report, runner, baseline/preservation, kết quả/ảnh) và `docs/integration/staff-shell-integration-learn.md`. Cập nhật các artifact route audit sinh tự động như nêu trên. Không công bố VERIFIED cho toàn bộ nghiệp vụ VT02–VT06.
