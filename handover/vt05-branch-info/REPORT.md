# VT05 Thông tin chi nhánh V1.3 — bàn giao

2026-12-22 · `fe/my@acc3085` · **UI_IMPLEMENTED / LIVE_DATA_BLOCKED**. Workspace dirty từ trước được giữ nguyên; không commit/push/merge/chuyển branch. Chưa VERIFIED toàn phân hệ.

## Session A — source, phân công và mapping

[AUDIT.md](AUDIT.md) lập trước chỉnh sửa. Đã đọc Skill FE/Integration/BE, ownership/handover, các Learn VT05 và source schema/Auth/router/layout/menu/rooms/goods. Reference phân công dẫn Định FE quản trị, Mỹ shared design review; Minh chi nhánh/kho/phòng, Lương Auth/nhân viên. Workbook Excel không có trong checkout nên dòng chi tiết/deadline/tiến độ chưa xác minh trực tiếp. Codex editor task và shared dispatch/navigation cần thiết dưới yêu cầu này.

| Trường | Nguồn đã kiểm tra | Mapping / trạng thái |
|---|---|---|
| Identity/contact/address | Chi_Nhanh.Ma_CN/Ten_CN/Trang_Thai/Dia_Chi/Phuong_Xa/Tinh_Thanh/SDT/Email | PARTIAL: schema có, chưa HTTP read source. Adapter phải ghép địa chỉ đúng quy tắc hiện tại, không lặp địa phương |
| Opening date | Không có cột opening date rõ trong Chi_Nhanh | MISSING: Ngay_Tao không được lấy làm ngày hoạt động |
| Opening hours | Không có nguồn lịch giờ Chi_Nhanh | MISSING: không hardcode 08–20, không lấy care/booking availability; UI group schedule khi nguồn cấp |
| Manager | Nhan_Vien.Ma_CN và account role không chứng minh assignment duy nhất | PARTIAL: nguồn phải chọn quản lý theo policy. Không mặc định logged-in profile; nhiều người báo ambiguity |
| Rooms | Phong.Ma_CN/Ma_Loai_Phong → Loai_Phong | PARTIAL: complete physical room grouped list + sum total reconcile, không count pet/stay/current occupied |
| Grooming positions | Catalog/services/staff/booking không là physical positions | MISSING: giữ —, area/status chỉ render nguồn cấp; không dùng staff count/capacity thay thế |
| Warehouses | Kho.Ma_CN UNIQUE, Ten_Kho, Trang_Thai | PARTIAL: branch warehouses only; không count kho tổng. UI nhận list nhưng không đổi UNIQUE/schema |
| Warehouse staff | Nhan_Vien.Ma_CN chưa có Ma_Kho assignment | MISSING/PARTIAL: adapter cần source/policy contact thực, không gán NV cho SKU hay kho theo suy đoán |
| Activities | Dich_Vu_Chi_Nhanh chỉ một phần Grooming, chưa đủ config3 hoạt động | PARTIAL: render danh sách source, không default all3 hoặc suy inactive vì no transactions |
| API/ACL | Auth API/router/session | MISSING read profile endpoint; role/branch live ACL data tests BLOCKED |

Runtime không đọc DB/query mới, không gọi API tưởng tượng và không fallback fixture. Projection `TongQuanChiNhanh` không chứa đầy đủ hồ sơ này nên không lạm dụng làm branch profile read source. Internal snapshot `BranchInfo.mount/update` chưa là approved HTTP DTO. Frontend branch validation không thay ACL server.

## Session B — file thay đổi và component reuse

| File | Thay đổi |
|---|---|
| public/index.php | Thêm duy nhất route whitelist branch-info role VT05; không sửa branch-profile cá nhân |
| app/Views/Components/ManagementPages.php | Menu VT05 đúng tám mục theo prompt, thêm Thông tin chi nhánh active; giữ lookup legacy để URL cũ vẫn chạy |
| app/Views/layouts/KhungVanHanh.php | Gate mới + view/assets riêng, shared theme/shell/logout; không nạp StaffDemo/Management/AdminConsole trên branch-info |
| app/Views/VanHanh/ThongTinChiNhanh.php | Semantic mount/noscript |
| public/js/BranchInfo.js | Read-only profile, group schedules, validation, contact copy, room/warehouse panels |
| public/tainguyen/BranchInfo.css | Scoped three-layer layout, responsive, link alignment, panel/avatar/contact reuse |
| docs/integration/vt05-branch-info-learn.md | Learn mới, không ghi đè Learn cũ |
| handover/vt05-branch-info/ | Audit, baseline/task diffs/hash, runner/fixture/results/screenshots |

Tái dùng KhungVanHanh/MenuQuanTri/ReceptionShell, BranchOverview shell CSS, BranchEmployees panel/be-avatar/identity, SVG stroke convention/source.paths và room path từ MenuVanHanh. Khi source.paths không có building/phone/email/copy/grooming/warehouse thì dùng SVG paths nội bộ cùng stroke style, không emoji/Unicode icon, không thêm thư viện. Chevron/clock/close ưu tiên icon hiện có.

Menu VT05 theo thứ tự **Tổng quan, Nhân viên, Lịch hẹn, Phòng lưu trú, Dịch vụ, Hàng hóa, Báo cáo thống kê, Thông tin chi nhánh**. Những mục accounts/materials/donations/inventory/approvals cũ không còn trên menu VT05 theo yêu cầu tám mục; **route/permission không bị xóa**. Inventory/approvals giữ entry mở tab Hàng hóa; view materials và branch-profile vẫn mở qua URL. VT06 navigation nguyên trạng. Đây là thay đổi shell được yêu cầu rõ ở task này, khác các task trước giữ menu cũ; không redesign logo/header hoặc thêm Khách hàng menu.

## UI đã triển khai

- Identity bên trái, grouped schedule bên phải; branch status từ nguồn, không giờ mở cửa. All7 cùng giờ thành một nhóm, weekday/weekend thành hai nhóm, nonconsecutive days không tạo khoảng ngày giả. Ngày sai calendar format hiển thị missing an toàn.
- General/manager hai cột, address full width, phone/openingDate cùng hàng, branch email dưới; không disabled inputs/form. Contact full text, copy icon sát giá trị. Manager image local hợp lệ hoặc initials/fallback ảnh lỗi. Nếu managers missing/empty/ambiguous không tự chọn user.
- Facilities ba cột đồng đều/divider, room types label/value tách dòng, tổng match; grooming count unknown nếu nguồn chưa quản lý physical positions; warehouses/staff từ source, không gán cố định.
- Hai Xem chi tiết inline-flex chevron cùng baseline và cùng hàng giữa cột phòng/kho; không extra detail Grooming. Room panel chỉ grouped type count/total; warehouse panel chỉ code/name/contact, không inventory/docs/operations. Panel 365px, scroll nội bộ, X/Escape/toggle/switch, focus restore. Không backdrop/đóng outside vì shared panel hiện tại không có hành vi này.
- Hoạt động cung cấp một hàng ngang, có dot chỉ khi trạng thái nguồn tương ứng; danh sách không default3. Missing khác confirmed empty.
- Source loading/blocked/error/offline/forbidden/expired/incomplete rõ, không fake zero. Copy theo Clipboard nếu hỗ trợ, lỗi trả status và cho chọn text trực tiếp; môi trường không hỗ trợ không tạo nút không có chức năng.

## Session C — tích hợp và gate

Chưa có trường nào được khẳng định connected live trong task. View runtime mặc định báo chưa kết nối, contact/facility values missing. Không hardcode dữ liệu hình vào production. Fixture riêng ở handover, inject test với nhãn TEST FIXTURE. Không seed/migration/DB changes hoặc network API read mới.

Nguồn live tiếp theo cần Minh/Lương cung cấp read adapter/endpoint được duyệt, branch từ session, field provenance rõ và policy assignment. Nếu bổ sung query cần prepared SQL/bulk groups đúng branch, không client branch trust. Không tái dùng role API của VT02/VT04 bằng cách nới quyền.

## Session D — kiểm thử và evidence

**76/76 checks PASS**, PHP8.2 development preview + Edge headless. [Kết quả](test-results.json); runner `check.cjs`, input `fixture.cjs`. Clipboard API được stub để xác minh payload full và error handling; **OS clipboard thực chưa test**, không gọi stub là copy E2E. Lint Node/PHP cho JS/view/layout/menu/router PASS; git diff whitespace kiểm scoped PASS (Git Windows LF→CRLF warning).

| Evidence | Kết quả |
|---|---|
| [Runtime 1366](runtime-1366.png) | Không branch name demo, no fake facility count, no demo scripts |
| [1280×720](fixture-1280.png), [1366×768](fixture-1366.png), [1440×900](fixture-1440.png), [1920×1080](fixture-1920.png) | Toàn hồ sơ fixture trong viewport laptop, không tràn ngang; links aligned/chevron không xuống dòng |
| [Mobile390](mobile-390.png) | Responsive stack, không overflow ngang toàn trang |
| [Schedule hai nhóm](hours-two-groups.png) | Group lịch weekday/weekend; separate test nonconsecutive days label đúng |
| [Room panel](room-panel.png), [warehouse panel](warehouse-panel.png) | Đúng content/total/full contact, X/Escape/toggle/focus; không operations/gallery |
| [Partial](partial-data.png), state-*.png | Missing schedule/positions/manager/activity, states unknown/error khác0; no login fallback |
| Boundaries | roomTotal mismatch, duplicate weekday, wrong branch/staff rejected; malformed opening date/HTML safe; empty confirmed0 |
| Copy | Full phone/email payload, denied branch reports failure message; không truncate |
| Navigation/regression | Đúng8 menu order/active; VT05 overview/employees/bookings/rooms/services/goods/reports, legacy inventory/approvals/materials/profile, VT06 reports, VT04 inventory, VT02 rooms HTTP200 + expected mount |

Ban đầu test viewport720/768 phát hiện typography `be-workspace h2` override section headings và vertical excess. Đã scope specificity, giảm spacing hợp lý, không giảm contact/font quá mức; final76 PASS. Dữ liệu thực nhiều type/warehouse/staff hoặc lịch khác nhau có thể dài hơn, cho cuộn nội dung hợp lý thay ép chữ. Zoom browser thực và long-real-data test NOT_RUN.

[Freeze verification](freeze-verification.json): **234 pre-existing PHP/JS/CSS/SQL files giữ nguyên**, chỉ ba file shared đã nêu thay đổi; all database files unchanged. [Router diff](index.php.diff), [layout diff](KhungVanHanh.php.diff), [menu diff](ManagementPages.php.diff) cô lập task khỏi worktree trước. Smoke route/hash không thay full E2E nghiệp vụ.

## Blockers và quyết định cần owner

1. Minh: giờ/ngày hoạt động, ngày bắt đầu hoạt động, vị trí Grooming, area/status và availability hoạt động; không thêm cột/field source giả để giống demo.
2. Minh/Lương: assignment manager duy nhất/multiple policy, staff/contact warehouse; employee branch role alone không chứng minh kho assignment. Giữ person ambiguity thay tự chọn.
3. Read source/contract server-scoped cho Chi_Nhanh/room count/Kho/contact, server VT05 role/branch/ID guard và live privacy copy permissions. Chưa test request tampering/realdata nên ACL acceptance BLOCKED.
4. Excel phân công/deadline absent; visual owner review và real clipboard/zoom testing còn chờ.

Không sửa database/schema/routines/seed/pricing/booking/room lifecycle/role permissions. Không cài thư viện hoặc Git publication. Final **UI_IMPLEMENTED / LIVE_DATA_BLOCKED**, không VERIFIED toàn module.
