# VT05 Lịch hẹn V2.4 — Checkpoint

## A. Repository state

22/12/2026, `fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88` trước và sau. [status-before.txt](status-before.txt)/[status-after.txt](status-after.txt) ghi dirty baseline và trạng thái sau task. Giữ thay đổi có sẵn VT02/03/04, Tổng quan V1.4 và Nhân viên V2.2. Không đổi branch/commit/push/merge/reset/rebase/stash. Shared source trước đợt này lưu trong `.before`; task-layout.diff/task-management.diff là incremental diff riêng task.

## B. Implementation summary

**IMPLEMENTED presentation; fixture verification PASSED; BACKEND_BLOCKED.** Chưa VERIFIED toàn màn hình, chưa nghiệm thu visual/ACL/lifecycle production. [Demo review](demo.html) có nhãn TEST FIXTURE và dùng component thật; route vận hành `index.php?trang=branch-bookings` không nhúng mock, mặc định báo chưa kết nối.

Đã triển khai đúng hai khu vực: tổng quan bốn KPI, danh sách gồm search/filter, bốn service tabs với ba stacked micro charts, tooltip focus/hover, một short sliding indicator, bảy cột, pagination và drawer. Nút Cần xử lý xóa local conflict, về all/page 1, giữ period, priority oldest warning, toggle/chip clear. Tab đổi service giữ local filters phù hợp và bỏ KPI mode. Overview counts độc lập local search/status/warning. Code sort đồng bộ dropdown/aria-sort. Drawer toggle/row switch/X/Escape/focus return; actual unknown giữ thiếu dữ liệu; không nút lifecycle.

Reuse: KhungVanHanh/MenuQuanTri/ManagementPages; ReceptionShell collapse/logout; BranchOverview section headings/shell scope; BranchEmployees KPI/table/dropdown/panel/section styles; existing shared SVG paths search/menu/clock. Không thêm thư viện, font, endpoint hoặc design system riêng. Scoped CSS chỉ sắp xếp nội dung màn này và giữ bảng/pagination trong viewport.

| File | Thay đổi |
|---|---|
| app/Views/layouts/KhungVanHanh.php | Nhánh guarded branchBookings, assets/mount, bỏ legacy business scripts riêng route; fallback branch name từ user/session |
| app/Views/Components/ManagementPages.php | Thêm entry bookings vào registered route có sẵn; label Lịch hẹn và active state; thứ tự tương đối menu cũ giữ nguyên |
| app/Views/VanHanh/LichHenChiNhanh.php | Root fallback/noscript, không PII/fixture |
| public/js/BranchBookings.js | Presentation, filters/period/tabs/table/drawer, token cho stale projection update, lifecycle không thay đổi |
| public/tainguyen/BranchBookings.css | Kế thừa components VT05; viewport flex/scroll, micro/indicator/tooltip, short-height fallback |
| handover/vt05-bookings/ | Audit, baseline, fixture, test script, review HTML, evidence/results và checkpoint |
| docs/integration/vt05-bookings-learn.md | Learn mới riêng task, không ghi đè Learn cũ |

API dùng cho booking: **không có**. Shared Auth logout giữ nguyên path của VT05. `mount`/`query`/`update` là presentation seam, không phải contract API được duyệt. Complete in-memory row set chỉ phục vụ fixture review; không tải toàn dataset production.

## C. Data mapping

[AUDIT.md](AUDIT.md) ghi mapping theo requirement, file, method/API, schema candidate và trạng thái. KPI, service buckets, status mapping, scope/date membership, warning cutoff/actual event và contact attribution còn BLOCKED. Renderer nhận scalar/groups/warnings/priority explicit, không tự map DB enum hay suy quá giờ từ chưa hoàn thành. Fixture minh họa 24 bookings, 32 pet visits, 12/24 complete và 3 distinct attention; đó không phải policy thống kê đã phê duyệt cho DB thật.

## D. Verification

[test-results.json](test-results.json): **96 assertion, 96 PASS, 0 FAIL**, Edge headless/Playwright, PHP 8.2.12 development preview. Không JavaScript error, không request mutation hoặc booking endpoint giả. PHP lint ba file PASS, Node syntax PASS, scoped `git diff --check` PASS. [SCREENSHOTS.md](SCREENSHOTS.md) phân loại ảnh runtime và fixture.

Test bao gồm runtime unknown/no mock, KPI/service scope, pet/completed fixture totals, priority/overdue ordering, local filters, attention reset/toggle/chip, code sort, all-page search/pagination, tabs/indicator alignment khi collapse, keyboard tooltip/Escape, drawer actual unknown/full phone/contact unknown/toggle/switch/focus, date/global scopes, empty vs failure, stale update rejection/current update acceptance, booking removal closes drawer, detail error, escaping, six load/auth error states, reduced motion và regression mount isolation.

Viewport screenshot: 1280×720, 1366×768, 1440×900, 1920×1080; thêm 1024×576, 853×480, 390×844. 1024/853 chỉ kiểm effective viewport fallback, không thay kiểm native browser zoom. Document không overflow dọc/ngang và footer nằm trong viewport ở các kích thước này; bảng cuộn nội bộ khi cần.

Lỗi đã sửa: Escape mất tác dụng sau row switch vì focus rời DOM được render lại — xử lý keyboard ở document với guard root connected và trả focus đúng booking. Footer bị khuất ở 853×480 — giảm khoảng cách cho short-height và cho table region co trong flex, giữ pagination ngoài vùng cuộn. Chạy lại toàn bộ 96 assertion PASS sau sửa.

BLOCKED: integration API/DB thật, warning lifecycle, statistics membership/denominator, server pagination, auth expiry/cross-branch/IDOR live và PII permissions. NOT_RUN: manual screen reader, native zoom, production performance, backend concurrency và review nhóm. Các ca stale/update/auth states được mô phỏng ở presentation; không nhận đó là E2E server.

## E. Remaining issues

- Minh/Lương: chốt read contract/scoped VT05, period/timezone, cancel/rejected eligibility, distinct pet visits và mixed-service grouping, multi-day-stay membership, warning actual timestamps/grace policy, contact attribution và history permissions.
- Shell checkout hiện khác ảnh: header VT05 chưa có clock/bell giống ảnh, account ở header; giữ shell được yêu cầu khóa. Không dời account hoặc thay menu toàn hệ thống. Entry Lịch hẹn thiếu đã được bổ sung vào route có sẵn.
- Workbook thiếu nên hàng Excel cụ thể/deadline và reviewer signoff chưa xác minh trực tiếp.
- Không tự kéo backend TEMP/branch khác, tạo endpoint, thay schema hoặc giả business persistence.

## F. Learn, checkpoint và freeze

[Learn](../../docs/integration/vt05-bookings-learn.md) ghi quyết định/source/test/giới hạn. [freeze-verification.json](freeze-verification.json) xác nhận hashes database source/router/menu renderer và code/style VT05 Tổng quan/Nhân viên không đổi. Hai shared files sửa có incremental diff riêng. Không truy vấn/ghi DB; checksum source không chứng nhận DB live.

Acceptance AC01–AC30: presentation behavior được kiểm theo các assertion trên; AC05/06/08/11/29 chỉ verified trên fixture đã gắn nhãn, live vẫn BLOCKED. AC23 cross-branch chưa kiểm live. AC01 reuse shell PASS nhưng visual match ảnh còn conflict. AC27 chỉ smoke/isolation mount và hash nguồn, không thay E2E toàn bộ nghiệp vụ role khác. Không tự đánh dấu COMPLETED/VERIFIED chỉ từ mock.
