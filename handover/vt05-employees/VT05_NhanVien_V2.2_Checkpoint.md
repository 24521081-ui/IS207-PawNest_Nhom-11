# VT05 Nhân viên V2.2 — Checkpoint

## A. Source baseline

`fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88`, 21–22/12/2026. Dirty baseline và layout diff được lưu trước sửa. Không commit, push, merge, đổi branch, reset, rebase hay stash. Không đồng bộ source từ runtime TEMP/branch khác. Workbook vắng mặt; phân công chi tiết/deadline Excel chưa đối chiếu trực tiếp.

## B. Requirement mapping và trạng thái

[AUDIT.md](AUDIT.md) ánh xạ requirement → source/method/API/model → database → trạng thái/action. **IMPLEMENTED**, presentation tương tác **PASSED trên fixture**; tích hợp backend **BLOCKED**. Chưa đạt READY_FOR_VISUAL_REVIEW/VERIFIED/COMPLETED. Cần review visual vì shell hiện hành khác ảnh V2.2, các source nghiệp vụ còn thiếu.

Đã có ba tab, toolbar 36px, dropdown overlay, tìm tên/mã không dấu/Đ/trim, phân trang trên toàn tập presentation, giữ filter riêng từng tab trong bộ nhớ. Bảng dùng một thead và tbody. Lịch tuần T2–CN, điều hướng tuần, role filter, ca/off/unknown khác nhau; coverage distinct employee/day, không lấy status hồ sơ thay ca. KPI theo role, heatmap số lượng, issue read-only theo loại và mở rộng nhân viên trong cùng panel. Shared identity/contact, panel overlay không làm co bảng, toggle/X/Escape, keyboard tabs, focus return, scroll containment và reduced motion. Không có chỉnh sửa hồ sơ/ca, điểm, ranking hay doanh thu cá nhân.

## C. File changes

- `app/Views/layouts/KhungVanHanh.php`: mount/assets và bỏ legacy demo riêng VT05 branch-employees. Dùng lại chính shell V1.4; không đổi router/menu/header. Khác với baseline đã lưu chỉ là nhánh employee + assets/logout/branch-name fallback.
- `app/Views/VanHanh/NhanVien.php`: root có fallback/noscript, không nhúng PII hay fixture.
- `public/js/BranchEmployees.js`: presentation, ba tab và shared panel/identity/contact renderer. Không API client mới, storage hay source dữ liệu giả.
- `public/tainguyen/BranchEmployees.css`: scoped content styles, internal table scrolling. Screen-reader label fixed-position tránh làm tăng scrollWidth ngoài viewport.
- `handover/vt05-employees/`: audit, checkpoint, scripts, fixture, HTML review harness, screenshot và JSON evidence. Harness có nhãn TEST FIXTURE, chỉ dùng để review presentation.
- `docs/integration/vt05-employees-learn.md`: 32 nhóm Learn có source và trạng thái test.

Mở `demo.html` để review presentation với fixture. Route vận hành là `index.php?trang=branch-employees`, cần phiên VT05 và chi nhánh hợp lệ; không đưa fixture vào route. Server phát triển local `PAWNEST_ENV=development` có previewRole theo guard sẵn có; preview không chứng minh ACL live.

## D. Data availability matrix

| Nguồn | Tin cậy / hiện trạng | Integration |
|---|---|---|
| Hồ sơ / điện thoại / email / vai trò / ngày vào làm | Schema candidate Nhan_Vien/Tai_Khoan/Chi_Nhanh; chưa query live, cần policy fallback và giới hạn PII | BLOCKED API |
| Năng lực | Không thấy nguồn riêng | BLOCKED |
| Ca / ngày nghỉ | Không có lịch roster đã xác minh; task không thay roster | BLOCKED |
| Grooming hoàn thành | PC_DV có actual worker/status/end timestamp; cần scope, reassignment và contract | PARTIAL source / BLOCKED live |
| Nhiệm vụ lưu trú | Nhật ký không chứng minh planned/completed task | BLOCKED |
| Vệ sinh phòng | Không thấy task ledger độc lập | BLOCKED |
| Đúng hạn / trễ / quá hạn | Deadline/cutoff/mẫu số chưa xác minh | BLOCKED |
| Lịch hẹn xử lý / tiếp nhận / bàn giao / hóa đơn | Chưa có validated actor-event ledger cho bốn loại event | BLOCKED |
| Phiếu nhập / kiểm kê | Có Ma_NV_Lap khác Ma_NV_Duyet | PARTIAL source / BLOCKED API |
| Trạng thái chứng từ | Nháp/Đã Duyệt/Đã Hủy; không có Từ chối tương đương | CONFLICT / BLOCKED |
| Hao hụt vật tư | WASTE/actor ghi nhận/timestamp có candidate; chưa xác nhận đơn vị đếm event và grouping | PARTIAL / BLOCKED |
| Doanh thu Grooming | Boundary V1.4 chưa đủ recognition/refund | BLOCKED |

## E. Test summary

Edge headless/Playwright, PHP 8.2.12, checkout hiện tại. [test-results.json](test-results.json): **52 checks, 52 PASS, 0 FAIL**, không lỗi JavaScript. Đây là assertion presentation/smoke, không phải toàn bộ FT/REG nghiệp vụ của đặc tả. PHP lint hai file và Node syntax check PASS; scoped git diff --check PASS. Kết quả lần đầu: PHP session path Windows Temp permission denied; đã dùng thư mục user TEMP riêng. Hai overflow checks ban đầu FAIL, sửa label hỗ trợ screen-reader rồi chạy lại toàn bộ 52 checks PASS.

Screenshot `00-runtime-blocked.png` là trạng thái chưa kết nối thật của route preview. Các ảnh còn lại có nhãn TEST FIXTURE và là browser capture của implementation được mount fixture, không phải bằng chứng dữ liệu thật. Có directory/search/dropdowns/contact, lịch/ca/off/tuần trước/role, care/reception/warehouse results, heatmap, late/overdue/loss, drilldown, sidebar, empty và desktop 1366/1440/1920; thêm 1280, 1024, 853, 390. Hai kích thước 1024/853 là effective viewport fallback, **không chứng minh native browser zoom 125%/150%**.

BLOCKED: API/DB integration, role/branch/IDOR/session-expiry live, reassignment/history attribution, revenue reconciliation, async stale-response/race, dataset thật. NOT_RUN: native zoom, manual screen-reader, production performance và nghiệm thu bởi Minh/nhóm. Ca regression chỉ smoke mount/isolation; không phải E2E nghiệp vụ của VT02/03/04.

## F. Pending decisions — Minh/Lương

Nguồn ca/ngày nghỉ; năng lực; visit grouping; deadline/completion event và timezone; actual worker/reassignment audit; actor-event lễ tân; warehouse document rejected semantics; WASTE event grouping/người ghi nhận; Grooming revenue/recognized refund; PII/branch/history access. Header/sidebar ảnh V2.2 khác shell V1.4 hiện hành: giữ shell được khóa, chờ quyết định thống nhất trước sửa shared component. Không tự tạo URL cho menu chưa có route đúng quyền.

## G. Database freeze verification

`freeze-verification.json` đối chiếu SHA-256 các file database và source ngoài phạm vi đã chọn với baseline: không đổi. Không sửa schema, routine, view, trigger, migration, seed hay dữ liệu; không chạy SQL. Đây là checksum source, không phải kiểm toán DB live.

## H. Cross-module verification

VT05 overview vẫn mount; services cùng route vẫn có Management.js; employee mount không xuất hiện ở preview VT02/VT03/VT04/VT06. Shared router/menu/management definitions và BranchOverview.css giữ checksum; layout chỉ bổ sung guarded employee branch. Không đổi contract API. Nghiệp vụ và ACL live các role khác chưa được kiểm lại.
