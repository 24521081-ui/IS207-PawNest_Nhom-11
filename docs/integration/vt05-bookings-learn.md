# VT05 Lịch hẹn V2.4 — Learn

22/12/2026, `fe/my@acc3085`; evidence tại `handover/vt05-bookings/`. 96 presentation assertions PASS; không phải chứng nhận dữ liệu/ACL production.

## 1. Operational scope

- Vấn đề: legacy branch booking route dùng demo và dễ lẫn thành analytics/phê duyệt.
- Quyết định: hai section, bốn KPI và một danh sách; không chart độc lập, thao tác confirm/check-in/hủy hay doanh thu.
- Source: BranchBookings.js, LichHenChiNhanh.php.
- Kiểm: seven columns/no mutation request PASS. API/lifecycle thật BLOCKED.
- Tránh: thêm workflow chỉ vì role là quản lý; màn giám sát không tự có quyền mutation.

## 2. Scope thống nhất

- Vấn đề: search cục bộ có thể làm service totals/KPI đổi sai nghĩa.
- Áp dụng: summary/groups thuộc global snapshot; search/status/warning chỉ lọc table. Kỳ đổi thay toàn snapshot, reset page và đóng drawer cũ.
- Source: renderSummary/filtered/changePeriod.
- Kiểm: Local filters keep overview counts và Period updates all overview counts PASS trên fixture.
- Bài học: cùng ngày chưa đủ xác định thống kê; multi-day stays/cancel/mixed/pet grouping cần server policy.

## 3. Micro chart nằm trong tab

- Khái niệm: ba nhóm số lượng, không phần trăm hiển thị, không KPI progress.
- Áp dụng: 88×5px stacked bar ở ba service tabs; all không có bar. Dữ liệu đủ mới chia tổng; zero/unknown dùng neutral.
- Source: renderSummary, bb-micro/segments.
- Kiểm: three charts/no labels/zero neutral PASS.
- Tránh: suy lifecycle map từ enum chưa duyệt hoặc tính từ page hiện tại.

## 4. Tooltip và indicator

- Vấn đề: tooltip trong overflow tabs sẽ bị cắt; bốn underline không phải một sliding indicator.
- Áp dụng: tooltip fixed, clamp viewport, focus/hover/Escape; một indicator 36×3px, ResizeObserver căn lại khi collapse/resize; reduced-motion tắt transition.
- Source: showTip/positionIndicator, bb-tooltip/bb-indicator.
- Kiểm: keyboard tooltip, exact group labels, indicator alignment, collapse và reduced-motion PASS.
- Bài học: kiểm geometry sau transition; không suy đúng vị trí từ state class.

## 5. Cần xử lý là bộ lọc

- Vấn đề: KPI count lệch table nếu còn search/service/status xung đột.
- Áp dụng: KPI bật xóa local conflicts, về all/page 1, giữ period; warning distinct booking, priority max overdue explicit. Nhấn lại/chip clear trả default priority; zero disabled.
- Source: attention handler, warnings/filtered.
- Kiểm: reset conflicts, match count, oldest order, toggles, zero disabled PASS.
- Tránh: mở popup thứ hai, count warning lines thành bookings hoặc tự đặt grace time.

## 6. Tìm kiếm, sort, phân trang

- Áp dụng: trim/NFD/Đ/lowercase; mã, customer, phone, pet. Code header aria-sort đồng bộ filter select; ID tie-break stable. Page size theo vùng table và viewport.
- Source: normalize/filtered/renderTable/layout.
- Kiểm: Vietnamese search, across pages, sort sync và viewport footer PASS.
- Giới hạn: complete set chỉ harness; khi có server pagination không fetch-all để chạy helper này như API contract.

## 7. Drawer và keyboard

- Vấn đề: renderTable xóa node đang focus khi đổi hàng; root-only Escape có thể không nhận event.
- Sửa: document key listener với root connected guard; destroy gỡ listener. Escape/X đóng và tìm lại booking button để focus. Cùng ID toggle, ID khác cập nhật, chỉ animate khi mở.
- Source: openRow/closePanel/handleKey/destroy, shared be-panel styles.
- Kiểm: same/different row, Escape focus, table width unchanged PASS.
- Bài học: cần thử sau khi đổi selection, không chỉ Escape ngay lần mở đầu.

## 8. Actual khác planned, actor khác approver

- Vấn đề: grooming task end không phải bàn giao; Ma_NV_Duyet không tự là người phụ trách.
- Áp dụng: null actual/contact hiển thị thiếu dữ liệu; drawer dùng data explicit, không fallback từ planned.
- Source: openRow và AUDIT schema mapping.
- Kiểm: unknown actual/contact và full phone fixture PASS. Live PII/actor-event BLOCKED.
- Tránh: đầy UI bằng thông tin suy diễn.

## 9. Missing/error/expired khác empty

- Áp dụng: blocked/loading/error/offline/forbidden/expired có thông báo riêng; KPI — khi không ready; detail error không bị đổi thành empty list.
- Source: reason/ready/renderTable/openRow.
- Kiểm: six states/no fake totals/detail error PASS mô phỏng.
- Bài học: không nhận fixture auth state là chứng nhận server đã chặn cross-branch.

## 10. Stale projection và dữ liệu thay đổi

- Áp dụng: period key + revision token; update sai token bị bỏ qua. Booking bị xóa đóng drawer; booking còn tồn tại cập nhật detail theo snapshot mới.
- Source: changePeriod/query/update.
- Kiểm: old rejected/current accepted/removed closes PASS.
- Giới hạn: chưa HTTP transport; abort/controller/network race/ACL vẫn cần test khi API có.

## 11. Viewport và reuse

- Vấn đề: 853×480 bị mất footer do các flex children có min-height và spacing lớn.
- Sửa: scoped short-height spacing, table region min-height 0, footer ngoài table scroll. Giữ shared typography/header/sidebar, không scale toàn giao diện.
- Source: BranchBookings.css, BranchOverview.css/BranchEmployees.css reuse unchanged.
- Kiểm: document no overflow và footer visible tại bảy viewport PASS.
- Bài học: effective viewport không thay native zoom, các role khác chỉ smoke mount ở đợt này.

## 12. Source và freeze

- Vấn đề: backend TEMP có API khác checkout; workbook thiếu; dirty tree nhiều người.
- Áp dụng: pin branch/HEAD, lưu baseline trước sửa, không kéo source/reset/seed; ghi PROPOSED minimum read contract trong audit. Entry bookings thiếu được nối vào registered route, không tạo quyền mới.
- Source: AUDIT, freeze-verification.json, task-layout.diff/task-management.diff.
- Kiểm: selected source hashes unchanged, PHP/JS lint và mount isolation PASS.
- Bài học: UI implementation + fixture tests không tương đương full COMPLETED; live contract và nghiệp vụ chưa đủ thì giữ BLOCKED đúng phần.
