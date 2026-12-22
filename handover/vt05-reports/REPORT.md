# VT05 Báo cáo thống kê V1.8 — bàn giao

2026-12-22 · `fe/my@acc3085`. Worktree có nhiều thay đổi trước task, được giữ nguyên. **UI_IMPLEMENTED / LIVE_INTEGRATION_BLOCKED**. Không VERIFIED toàn phân hệ, không commit/push/merge/chuyển branch.

## Session A — audit và trách nhiệm

[AUDIT.md](AUDIT.md) được lập trước sửa source, có mapping nguồn/grain/đơn vị/branch/time/khả dụng cho từng nhóm KPI. Đọc Skill FE/Integration/BE, ownership/handover/pending decisions, Learn VT05 overview/runtime/services/goods; kiểm SQL/views, service Tổng quan/Kỳ báo cáo, SVG helpers, router/Auth và consumers layout/menu.

Owner theo reference hàng 56–61: Mỹ/Định FE báo cáo, Minh BE đối soát/báo cáo, Lương orders/returns/Auth. Codex editor triển khai task và dispatch/label hẹp, owner review sau. Workbook Excel không có tại đường dẫn phân công nên chưa xác minh trực tiếp từng dòng/deadline/acceptance.

Checkout chỉ có `public/api/auth.php`. `TongQuanChiNhanh::read` là projection nội bộ một phần, không phải reporting API đầy đủ và không tạo quyền HTTP mới. Các runtime/branch khác trong Learn không chứng minh API này có ở checkout hiện tại.

Điểm audit mới so với nhận định cũ: **CT_Don_Hang có Gia_Von_Khi_Ban**. Đây là nguồn snapshot historical tiềm năng; chưa có evidence cột luôn populated/reconciled hoặc đủ return recognition. Không dùng Gia_Von_Binh_Quan/Gia_Von_Tham_Chieu hiện tại để thay thế. Giá vốn dịch vụ, refund/voucher/allocation lịch kết hợp vẫn chưa có policy đầy đủ. Không query/seed/mutate database trong task.

## Session B — source và UI

| File | Kết quả |
|---|---|
| app/Views/Components/ManagementPages.php | Đổi duy nhất nhãn VT05 reports thành Báo cáo thống kê |
| app/Views/layouts/KhungVanHanh.php | Gate đúng branch-reports + VT05, view/assets riêng, shared shell/branch/logout; bỏ demo renderer trên route |
| app/Views/VanHanh/BaoCaoChiNhanh.php | Semantic report mount/noscript |
| public/js/BranchReports.js | State bốn tab/kỳ/selection/rank/page; aggregate reconciliation, KPI/table/export, retry loader hook |
| public/js/BranchReportCharts.js | SVG interval line/stacked signed, heatmap, dynamic donut, Top5, frequency columns |
| public/tainguyen/BranchReports.css | Palette FINAL tập trung, typography/divider, chart/table/legend/tooltip/responsive scoped |
| docs/integration/vt05-reports-learn.md | Learn mới; không ghi đè bài học cũ |
| handover/vt05-reports/ | Audit, report, baseline/task diffs/hash, isolated fixture/tests/CSV/screenshots |

Tái dùng VT05 header/sidebar/font/token/shell, ReceptionShell.js, BranchOverview section-heading, BranchEmployees table/dropdown primitives và WarehouseStatus. Existing BranchAnalytics dùng cumulative hai series/fixed-three donut, không đáp ứng interval ba series/dynamic categories; renderer mới tái dùng cách SVG/DOM/ARIA, giữ nguyên helper cũ và mọi consumer. Không thêm framework/chart library.

Sidebar hiện tại khác thứ tự tám mục trong prompt và chưa có entry Thông tin chi nhánh. Giữ menu/shell đã triển khai, chỉ label reports/active của route; không reorder/xóa mục dùng chung gây ảnh hưởng các màn khác. Đây là **CONFLICT cần owner thống nhất shell riêng**, không coi là đã đáp ứng thứ tự tám mục. Không tạo App Shell thứ hai. Export dùng chữ rõ ràng và icon kỳ clock sẵn có; không tạo download icon system riêng.

Bốn tab chính xác: business/services/goods/customers, mặc định business. Kỳ month/previousMonth/quarter/year, mặc định month, giữ kỳ khi đổi tab, reset page/donut. Nguồn phải cung cấp aggregate/range/comparison thực theo timezone đã duyệt; UI không tự suy quý/năm hay nhân số tháng thành năm, không sửa helper kỳ chung.

## Mapping số liệu và tính nhất quán

| Nhóm | Quy tắc triển khai presentation / gate nguồn thật |
|---|---|
| Business | Activities và interval series dùng cùng revenue/cost, profit = revenue − cost; margin chỉ xác định với revenue dương. Growth thường theo previous>0, ratio dùng chênh lệch điểm %. Cost change luôn neutral |
| Business line | Ba đường thẳng chung Y, grid/points/tooltips, min/max có âm; không tích lũy, không spline hoặc dual axis. Sum interval revenue/cost phải khớp activity totals |
| Activity stacked | Chung domain toàn nhóm. Profit dương nối sau cost, profit âm về trái zero baseline; không vẽ loss thành thanh chồng dương. Tổng doanh thu ghi nhãn, không normalize100% |
| Services | Grooming count ứng viên Ma_CT_DV, không booking count; boarding grain room-stay/pet-stay cần chốt. Grooming service rows sum phải khớp grooming KPI; doanh thu rows khớp hoạt động grooming nếu cả hai được cấp |
| Heatmap | 6×7, slot nguồn cấp theo 08–20 reference, tuần T2–CN; đúng 5 màu FINAL. Matrix count phải khớp grooming, không tự bucketing event spanning nhiều slot |
| Occupancy | usedRoomTime/availableRoomTime, cùng đơn vị được nguồn bảo đảm, denominator0/missing → —. Không lấy current occupied rooms hay room-type share làm occupancy |
| Room donut | Dynamic type IDs/tên từ source, values sum boarding, positive ratio, zero không fake arc; click/keyboard toggle, dim others, center selection, reset theo tab/kỳ |
| Goods | Revenue/cost/quantity từ aggregate products, activity goods khớp business; quantity là tổng số lượng bán không unique SKU. Cost source ứng viên Gia_Von_Khi_Ban + returns reconciliation |
| Rank/category | Top5 theo quantity hoặc revenue, common max scale, leader/followers FINAL blues. Category sum revenue phải khớp products; dynamic IDs màu stable theo ID qua kỳ, không gộp/bỏ category |
| Stock | Source current snapshot và policy warehouse-status-v1 mới gọi WarehouseStatus; thiếu policy hoặc invalid → unknown. Không nhân stock theo kỳ, không gọi low sales là tồn đọng |
| Customers | Aggregate unique customers, new+returning = total; frequency sáu bucket sum total; activity rows new+returning=row total. Không sum activity rows thành global vì khách có thể dùng nhiều hoạt động |

Presentation model là nội bộ, **không phải confirmed API DTO**. Reconciliation chặn toàn snapshot khi một tổng có nguồn đồng thời bị lệch, duplicate ID, wrong branch hoặc invalid counts; thiếu nguồn/null khác zero. Branch consistency frontend không chứng minh ACL. Không tải giao dịch thô hoặc viết N+1/query mới.

Palette FINAL nằm ở CSS variables scoped. Revenue #315F9B, profit #278C83, cost #9CA9BB; leader/rank #244C80/#527FB3, ochre/iris, five heat colors, negative #C65B60. Nhãn/tooltip giữ tên/chữ/số; không chỉ dùng màu. Labels trong stacked dùng dark text với viền sáng mảnh để đọc trên nền. Tooltip tối trung tính fixed, clamp viewport, keyboard focus/Escape. Donut nhiều danh mục có legend scroll, không bỏ/gộp dữ liệu.

## Session C — export và integration

Không nối read endpoint vì checkout chưa có contract đủ. Không có metric nào được công bố nối live trong task này. Runtime em dash, chart missing state, export disabled, không dùng fixture fallback/StaffDemo/storage hoặc stale data làm success.

CSV là lựa chọn nhẹ theo phạm vi prompt, không thêm thư viện. Nút chỉ bật khi source nội bộ có exportAuthorized=true, tab ready/complete, metadata phạm vi và các dữ liệu bắt buộc đủ. Đây là **gate presentation**, không tạo/đảm bảo server authorization. Backend sau này phải cấp dữ liệu theo session/role/branch và kiểm export request độc lập.

CSV UTF-8 BOM, RFC-style quote/escape/newline, chống formula injection text bắt đầu `= + - @`. File gồm branch/code/tab/kỳ/range/comparison, đơn vị VND, toàn KPI/previous, toàn bộ rows (không chỉ page), và chart aggregates tương ứng: intervals, heatmatrix/room categories, product categories, customer frequency. Không xuất khách hàng định danh/tên/phone thô ngoài scope aggregate. File fixture trong handover được ghi rõ test ở metadata, không phải báo cáo vận hành.

Retry dùng optional read-only loader hook đã cấp, hiển thị loading/error, epoch loại response cũ khi snapshot mới hoặc controller destroy. Runtime chưa có loader/endpoint nên không tạo nút thử lại giả có handler rỗng.

## Session D — kiểm thử

**117/117 checks PASS**, PHP 8.2.12 development preview + Edge headless. [Machine results](test-results.json); runner `check.cjs`, aggregate input `fixture.cjs`. Tất cả fixture chỉ trong handover, inject test rõ label, không DB seed/runtime import. Server test dùng PAWNEST_ENV=development và TEMP session path, không sửa config/Auth.

| Evidence | Thực tế đã kiểm |
|---|---|
| [Runtime](runtime-1366.png) | Unknown KPI, missing chart và export disabled; không demo scripts |
| [Business 1366](business-1366.png), [Services 1280](services-1280.png), [Goods 1440](goods-1440.png), [Customers 1920](customers-1920.png) | Cả bốn tab tại 1280×720,1366×768,1440×900,1920×1080: không ngang toàn trang, không cắt KPI; files `{tab}-{width}.png` |
| [Mobile](mobile-390.png) | No horizontal page overflow, chart xếp dọc, table scroll nội bộ |
| [Negative profit](negative-profit.png) | Negative activity profit bên trái baseline; line negative domain và ticks; total/bucket vẫn reconcile |
| [Selected room](selected-room.png) | Mouse/keyboard donut toggle, center, opacity, period/tab reset |
| [Zero](zero-data.png), `state-*.png` | Zero vs missing/error, previous0/null, occupancy/customer denominator0, no fake zero donut |
| Ranking/table | Criterion reorder, leader color, max5, bảng5 dòng/page không mất product, period resets page |
| Consistency guards | Series/category/room/customer-frequency/partition mismatches và duplicate/cross-branch bị từ chối |
| [Fixture CSV](export-goods-fixture.csv) | Download thực trong test; BOM, formula escaped, off-page products, group categories, branch/tab/kỳ và đơn vị |
| Retry/interaction | Keyboard tooltip visible/clamped/Escape; stale retry response không overwrite fresh snapshot; không JS errors/storage/mutation requests |
| Regression | VT05 overview/employees/bookings/rooms/services/goods, VT04 inventory, VT02 rooms, VT03 assignments, VT06 reports HTTP200 + mount |

Node syntax, PHP lint view/layout/menu PASS; scoped git diff --check PASS (Git Windows LF→CRLF warning). [Freeze hash](freeze-verification.json): **231 pre-existing PHP/JS/CSS/SQL files unchanged**, chỉ layout và reports label thay đổi; database unchanged. Task-only diffs [layout](KhungVanHanh.php.diff) / [menu](ManagementPages.php.diff), baseline captures trước task. Đây là route smoke/hash, không phải full lifecycle regression.

Responsive dùng phân trang bảng tối đa 5 dòng, biểu đồ giữ min size và một số viewport nhỏ cần cuộn dọc nội dung báo cáo để xem footer/table, tương tự scroll được phép trong prompt. Không khẳng định mọi dữ liệu luôn nằm trọn viewport 720/768; không thu nhỏ font để ép. Tooltip/card chart không overflow page; browser zoom thực NOT_RUN.

## Blocker / cần quyết định

1. Minh/Lương: báo cáo read/export endpoint hoặc server projection đã duyệt, session-derived branch/role/ID/export ACL; server tampering tests, actual data reconciliation chưa chạy.
2. Recognition revenue/refund/cancel/voucher/cọc và lịch Grooming+boarding phân bổ không trùng; goods historical Gia_Von_Khi_Ban completeness/returns và service historical cost thiếu. Không lấy cash hoặc current average cost thay thế.
3. Business timezone, quarter/year cutoff/partial previous periods cần policy. Helper kỳ hiện tại chưa hỗ trợ quý/năm; không đổi nó trong task.
4. Grooming grain/bucket occurrence once, giờ phục vụ thực; boarding grain và room-time availability/maintenance denominator. Không có nguồn thì KPI/chart unknown.
5. New/returning first eligible branch transaction, visit frequency và guest POS/customer identity chưa policy/API xác nhận. Aggregate checks không chứng minh source đã distinct customer/events đúng.
6. Schema category/type thật và stock current complete snapshot/policy từ source cần live verification; preserve categories không tự regroup. Negative revenue categories chưa thể dùng donut hợp lệ, renderer hiển thị thiếu dữ liệu thay vì fake ratio.
7. Shared sidebar thứ tự/missing branch-info entry khác prompt: owner cần chốt shell, không sửa các màn unrelated trong task báo cáo. Excel phân công vắng mặt.

**AC01 live branch authorization và AC11 export authorized real data: BLOCKED.** UI export fixture tested không là quyền xuất live. Không VERIFIED toàn AC04–08 về nghiệp vụ DB. AC13 DB freeze hash PASS. Không thay DB/schema/routines/seed/pricing/lifecycle/stock hold/role permissions, không thêm thư viện, không phát hành Git. Final **UI_IMPLEMENTED / LIVE_INTEGRATION_BLOCKED**.
