# VT05 Dịch vụ V1.2 — báo cáo triển khai

2026-12-22 · **UI_READY / INTEGRATION_BLOCKED**. Branch `fe/my`, HEAD `acc3085`. Không commit, push, merge hoặc chuyển branch. Chưa VERIFIED trên dữ liệu vận hành.

## Source, phân công và phạm vi

Đã kiểm tra route `branch-dashboard&view=services`, ManagementPages/MenuQuanTri, layout VT05, Management demo, VT05 Overview/Bookings/Rooms, ReceptionShell, Auth/router, schema danh mục/booking/phân công/giá. Đã đọc Skill FE/Integration/BE, ownership/handover/pending decisions, Learn và source kỳ báo cáo. [Bảng mapping trước triển khai](AUDIT.md) ghi từng nguồn REUSE/PARTIAL/MISSING/CONFLICT.

Theo reference team-ownership: Mỹ phụ trách catalog, Định quản trị/booking FE; Minh grooming/phòng/booking BE; Lương Auth. Codex là editor thực hiện task này và dispatch hẹp ở layout; các owner review phần liên quan. Excel phân công không có trong checkout, nên hàng chi tiết/tiến độ/deadline chưa được xác minh.

## File thay đổi

| File | Thay đổi |
|---|---|
| app/Views/layouts/KhungVanHanh.php | Nhận đúng view services trong route hiện có; nạp view/asset và ReceptionShell; bỏ demo renderer trên đúng màn này; dùng branch identity giống các màn VT05 trước |
| app/Views/VanHanh/DichVuChiNhanh.php | Mount chỉ đọc, trạng thái ban đầu/noscript |
| public/js/BranchServices.js | Presentation theo kỳ/tab, aggregate có điều kiện đơn vị, sort/filter/search, data bars/panel hai cột và xử lý lỗi |
| public/tainguyen/BranchServices.css | Style scoped, tái dùng các primitive VT05, table scroll nội bộ và responsive |
| docs/integration/vt05-services-learn.md | Learn về grain, đơn vị, kỳ, style và gate tích hợp |
| handover/vt05-services/ | Audit, report, fixture/test runner, baseline/hash/diff, kết quả và ảnh |

Không sửa router/menu/thứ tự route, shared JS/CSS, Auth, BE hoặc database. Layout đã dirty từ trước; [task-layout.diff](task-layout.diff) chỉ chứa thay đổi của task này. Snapshot trước task ghi hash **227 file PHP/JS/CSS/SQL**, trong đó **226 file không đổi** và chỉ layout chung được chỉnh theo phạm vi. Các file mới của task không tính vào 227 file baseline.

## Component, API và nguồn dữ liệu

Tái sử dụng header/sidebar/font/token của VT05, `vt05-section-heading` từ BranchOverview.css, search/dropdown/table/panel từ BranchEmployees.css, ReceptionShell và logout Auth config hiện có. Dùng icon có sẵn trong source.paths; bộ chọn kỳ dùng clock cùng quy ước VT05. Công thức tăng trưởng cùng quy tắc null/zero của KyBaoCaoChiNhanh::growth, nhưng không gọi query hoặc sửa helper PHP.

**Không có API đọc danh mục/thống kê dịch vụ trong checkout này**; `public/api` chỉ có Auth. Màn hình không gọi URL tưởng tượng, không nới quyền VT02/VT03 cho VT05. Runtime mặc định em dash và thông báo chưa kết nối. Không dùng demo catalog, StaffDemo, browser storage, hệ số nhân hoặc fixture fallback. Backend ở các commit/môi trường demo khác không được coi là endpoint đã có trong checkout này.

`BranchServices.mount/update` nhận snapshot presentation nội bộ, chưa phải DTO/contract API được duyệt. Model chứa catalog đầy đủ theo branch và các aggregate độc lập cho từng kỳ. Nó không tự đếm event, chọn recognition timestamp hoặc chứng minh server ACL. Dữ liệu test chỉ được inject bởi runner trong handover, có nhãn TEST FIXTURE trên ảnh; không được import từ JS/PHP vận hành.

## Mapping và định nghĩa lượt

| UI | Nguồn schema đã kiểm tra / dependency |
|---|---|
| Grooming | Dich_Vu + Danh_Muc_Dich_Vu + Dich_Vu_Chi_Nhanh; mã/tên từ catalog thực, không hardcode |
| Trạng thái Grooming | Global service/category status và Dang_Mo tại branch cần được map cùng nhau bởi BE; UI nhận active/paused/unknown, không tạo DB status |
| Lưu trú | Loai_Phong / Bang_Gia_Luu_Tru / Phong tại branch; Minh cần chọn grain danh mục loại phòng hay gói và availability. Chưa có ánh xạ live được duyệt |
| Giá | Gia_DV hiện tại hoặc nhiều gói Ten_Goi/So_Gio/Don_Gia; panel nhận nhiều dòng label/giá/đơn vị, không lấy giá booking lịch sử hay quy gói ra giá/ngày |
| Grooming usage | Grain ứng viên Ma_CT_DV, có Ma_TC/Ma_DV. Một lịch nhiều thú/dịch vụ không thể count Ma_DL; cần điều kiện hoàn thành và timestamp được xác nhận |
| Completion time | CT_Dat_DV có trạng thái Hoàn Thành nhưng không có actual end; PC_DV có Ma_CT_DV UNIQUE, Ket_Thuc_Thuc_Te và trạng thái. Policy khi thiếu PC_DV chưa xác nhận |
| Boarding usage | Ma_CT_DP, CT_TC_Dat_Phong và actual checkout có trong schema. Pet-stay/room-stay/gói/ngày là các đơn vị khác nhau; chưa tự chọn |
| Active/total KPI | Catalog hiện tại đầy đủ, unique theo group + ID, không phụ thuộc kỳ lịch sử; offering unknown làm numerator unknown |
| Tổng lượt/cơ cấu | Chỉ tính khi snapshot có commonUnit và hai nhóm cùng đơn vị, đủ số liệu toàn nhóm; thiếu/khác đơn vị → tổng —, không vẽ stacked bar, hiển thị riêng nhóm kèm đơn vị |

UI từ chối duplicate catalog ID trong cùng nhóm, metric duplicate và branch trộn/sai; validation này **không thay quyền server**. Không có JOIN/query mới nên chưa thể chứng minh chống đếm trùng event từ DB. BE cần pre-aggregate đúng grain trước JOIN một–nhiều và trả đủ phân trang trước khi nối thật.

## Kỳ thống kê và công thức

Dropdown có Hôm nay/Tuần này/Tháng này/Tháng trước, mặc định Tháng này. Mỗi kỳ nhận aggregate và nhãn phạm vi riêng; không suy tuần/ngày bằng hệ số nhân từ tháng. FE không tự đổi thời gian, timezone hoặc cutoff trong helper dùng chung.

Định hướng prompt: hôm nay/tuần này/tháng này so cùng khoảng đã trôi qua của kỳ trước; tháng trước so toàn kỳ trước nữa. Timezone/cutoff và tuần lịch vẫn cần Minh xác nhận. Helper hiện có `last7` không đồng nhất với Tuần này; không dùng nó để giả implementation tuần. Nhãn `comparisonLabel`, `rangeLabel` phải đến từ source đã xác minh. Fixture có các nhãn TEST thể hiện trường hợp này, không phải policy live đã được chốt.

Biến động = `(current - previous) / previous * 100`, tối đa một chữ số thập phân, định dạng vi-VN, giữ dấu +/−. Previous=0/null hoặc current unknown → —. 100→0 là −100%; 100→100 là 0%. Undefined luôn đứng cuối khi sort biến động cả hai chiều. Data bar chia cho max **toàn nhóm trong kỳ**, không tính lại theo danh sách đã lọc; nếu thiếu giá trị để biết max thì không vẽ scale giả. Tất cả zero cho thanh rỗng. Cột so sánh panel cùng baseline/thang đo 0 và màu cố định; thiếu kỳ trước thì không dựng cột giả.

## Chức năng UI

- Ba cụm tổng quan với hai separator; stacked nhỏ, hover count/% và click chuyển tab khi đơn vị chung hợp lệ.
- Hai tab có count catalog, underline 260ms, bàn phím Arrow/Home/End và reduced motion. Đổi tab reset search/filter/sort và đóng panel; không có tab Tất cả.
- Tìm mã/tên không dấu; popover trạng thái và chip bỏ lọc; sort bằng header code/usage/growth, chỉ cột đang sort có ký hiệu. Footer đếm filtered/group và ghi kỳ đối chiếu; table scroll giữ đủ mọi dòng.
- Cả dòng selectable bằng chuột/Enter/Space; nhấn lại đóng, chọn dòng khác đổi panel, X/Escape đóng và trả focus. Kỳ mới giữ tab/search/filter/selection còn hợp lệ, cập nhật đồng bộ KPI/table/panel; filter/search đóng selection bị loại.
- Panel hiển thị identity/status/branch/giá nhiều dòng, ba dòng usage và đúng hai cột đứng. Không có thao tác tạo/sửa/xóa/giá/enable hoặc nghiệp vụ chăm sóc/booking. Source cũ có nút thêm bị chặn vì thiếu API, chưa chứng minh quyền server; task không thay quyền hiện có.
- Loading, blocked, source/period error, forbidden, expired, offline, incomplete, empty/no results, zero, missing previous và missing price tách rõ; invalid count giữ unknown thay zero. Escape HTML đầu vào, không xuất undefined/null/NaN/Infinity.

## Kiểm thử

**90/90 PASS** trong local development preview, PHP 8.2.12 + Edge headless; [kết quả](test-results.json), `check.cjs` + `fixture.cjs`. Server test dùng `PAWNEST_ENV=development`, `session.save_path` tại thư mục TEMP của máy, không sửa cấu hình ứng dụng. Node syntax/PHP lint/scoped git diff whitespace PASS. Đợt đầu timeout khi chờ toàn bộ asset trang khách; runner cuối dùng DOMContentLoaded cho smoke navigation, không sửa source trang khách.

| Kiểm tra | Evidence |
|---|---|
| Runtime không fake data | [runtime-1366.png](runtime-1366.png) |
| Desktop, no page horizontal overflow, footer trong viewport | [1366×768](fixture-1366.png), [1440×900](fixture-1440.png) |
| Mobile 390×844 | [fixture-390.png](fixture-390.png); bảng cuộn ngang nội bộ để giữ đủ cột |
| Màu computed trong panel | Dương rgb(0,135,68), âm rgb(211,47,53), 0 rgb(120,131,139); [dương](panel-positive.png), [âm](panel-negative.png), [0](panel-zero.png) |
| Hai cột | Tỷ lệ 74/77, cùng width/baseline; màu previous #B6C8D5/current #286594 không đổi theo dấu biến động |
| Search/filter/sort/tab/period | Bar scale DV06 vẫn 24/128 khi chỉ còn dòng đó; global count/KPI giữ nguyên; sort undefined cuối cả hai chiều; panel/kỳ/tab state đồng bộ |
| Zero/missing/conflict/error | [missing](panel-missing.png), [unit conflict](unit-conflict.png), [no results](no-results.png), `state-*.png`; cả current/previous=0 có hai zero bar, không chia 0 |
| Dữ liệu và boundary | Duplicate catalog/metrics, branch sai/trộn, malformed unit/group bị chặn; invalid count unknown; tên escape HTML |
| Mutation | Không POST/mutation request hay business storage write trong các ca UI |
| Regression smoke | VT05 overview/employees/bookings/rooms, VT02 rooms, VT03 assignments, view materials cùng route và trang khách dat-lich đều HTTP 200 + mount mong đợi |
| Freeze | [226 file source cũ nguyên hash](freeze-verification.json), gồm SQL/routine/seed/Auth/VT02/VT03/VT05 cũ; chỉ layout thay đổi hẹp |

Smoke route/hash không thay thế E2E nghiệp vụ thật. Live catalog/KPI/grain/period/price và server branch/ID tampering **BLOCKED**, không có PASS suy đoán từ fixture hoặc validation frontend.

## Blocker và trạng thái cuối

1. Minh: endpoint đọc đã duyệt cho catalog/current offering/price/usage, grain lưu trú, recognition clock và đơn vị chung hai nhóm. Lương: xác minh session/role/branch/ID ở endpoint thực. Chưa thêm endpoint hay query ngoài scope.
2. Minh: chốt calendar week/timezone/cutoff và phạm vi so sánh partial periods; không thay policy helper dùng chung.
3. Nguồn danh mục lưu trú/availability theo chi nhánh chưa đủ; không suy active từ số phòng hoặc gói toàn hệ thống. Không lấy dữ liệu demo để lấp.
4. Màu FINAL giữ nguyên. Neutral #78838B đạt **3.88:1** trên trắng, thấp hơn 4.5:1 cho chữ nhỏ; cần review khả năng đọc. Xanh lá 4.62:1, đỏ 4.97:1, xanh data bar 6.21:1. Màu chart mint 2.21:1 và previous 1.72:1 trên trắng có số/nhãn đồng hành, vẫn cần review accessibility đồ thị; không âm thầm đổi palette. [Contrast tính toán](contrast.json).
5. Excel phân công/tiến độ/deadline không có để xác minh trực tiếp.

Không đổi database schema/routine/seed, logic giá/booking/lifecycle/giữ phòng hoặc phân quyền; không ghi dữ liệu vận hành. Trạng thái cuối **UI_READY / INTEGRATION_BLOCKED**, pending dữ liệu/contract/ACL và review màu; không VERIFIED.
