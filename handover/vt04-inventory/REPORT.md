# VT04 Tồn kho V1.2 & Tổng quan — PARTIAL_IMPLEMENTATION

21/12/2026. UI preview có thể review; chưa đạt READY_FOR_VISUAL_REVIEW toàn bộ vì thiếu dữ liệu thật và kiểm thử phân quyền. Không VERIFIED/PRODUCTION_READY.

## 1. Kết quả và phạm vi

Đã dựng workspace Tồn kho theo ảnh: toolbar, bốn bộ lọc tình trạng, bảng chín cột, sort toàn tập preview, phân trang, chọn nhiều SKU, context preview, panel overlay và subview lịch sử. Tổng quan dùng ba nhóm, màu xanh/vàng/đỏ, tooltip và navigation có filter. Giữ document summary và timeline cũ.

Live tồn kho, danh mục, cung ứng và lịch sử BLOCKED. Không tạo endpoint hoặc form Nhập kho. Các dữ liệu mẫu chỉ nạp khi server cho adminPreview. Không có fallback fixture trên live. Workbook phân công không có trong checkout: chưa xác minh hàng Excel chính xác/deadline; team-ownership định tuyến Mỹ FE, Minh kho BE, Lương SKU/Auth. Codex sửa phần shared layout trong phạm vi phiên; Minh/consumer FE review.

## 2. Git

Trước/sau: branch fe/my, HEAD acc30858afeb4c64d0457dd70137ee43ee288e88. Worktree có nhiều thay đổi cũ; giữ nguyên. Danh sách trước/sau: git-before.txt / git-after.txt. Không commit/push/merge/chuyển branch.

## 3. Changed files

| File | Mục đích | Requirement |
|---|---|---|
| app/Views/VanHanh/Kho/Inventory.php | View độc lập | R25–R48 |
| app/Views/layouts/KhungVanHanh.php | Mount inventory, nạp asset, loại StaffDemo/AdminConsole khỏi màn này | R25,R65 |
| public/js/WarehouseStatus.js | Shared policy, decimal boundary, validation, summary | R11–R17,R55 |
| public/js/WarehouseInventory.js | Search/filter/sort/paging/selection/panel/context preview | R29–R52 |
| public/tainguyen/WarehouseInventory.css | Scoped layout, table, panel, responsive | R19–R28 |
| public/js/WarehouseOverview.js | Derived chart/replenishment/navigation | R53–R59 |
| public/js/WarehouseOverviewFixture.js | Full preview inventory shared by both pages | R05,R59 |
| public/tainguyen/WarehouseOverview.css | Three semantic colors and header tools | R21,R54 |
| docs/integration/vt04-inventory-learn.md, Integration skill | Learn and reference | Phase 6 |
| handover/vt04-inventory | Tests, screenshots, Git state, report | R10,Phase 5–6 |

## 4. Implementation/API mapping

| Requirement | Existing source | Status | Handling |
|---|---|---|---|
| R11–R17 quantity/status | database/01_Tables.sql Ton_Kho; 05_Views.sql | PARTIAL | Shared derived UI policy; SQL only read |
| R25 shell/auth | public/index.php, KhungVanHanh, Core/Auth | REUSE | Existing server role gate retained |
| R29–R45 inventory list/category | public/api contains auth.php only | BLOCKED live | Complete independent preview UI |
| R45 receipt context | No verified receiver contract | BLOCKED | Explicit context preview, no mutation |
| R50 supplier | Phieu_NH.Nha_Cung_Cap is text | BLOCKED | Never infer SKU assignment from last receipt |
| R51–R52 histories | Bien_Dong_TK, Phieu_NH/CT_NH; no API | BLOCKED | Honest subview unavailable message |
| R53–R59 overview | WarehouseOverview | PARTIAL | Shared preview inventory, calculated counts |
| R60–R64 ACL/performance/live refresh | No branch-scoped read API | BLOCKED | No invented endpoint/contract |

## 5–6. Shared classification and data mapping

WarehouseStatus.js owns WARNING_PERCENT=40 and classify(). Both pages call it. Available <= minimum means replenishment; <= 140% means watch; otherwise safe. Quantities are scaled to thousandths using BigInt. Invalid data is not safe. Summary deduplicates SKU and flags duplicate records. Preview has 24 unique SKU: 14 SAFE, 4 WATCH, 6 NEED_REPLENISHMENT. List, overview chart and replenishment set share inventory; preview length does not control chart counts.

| UI | Authoritative schema source for future API | Current behavior |
|---|---|---|
| SKU/name/variant | Phien_Ban_SP.Ma_SKU/Ten_Phan_Loai, San_Pham.Ten_SP | Preview model only |
| Actual/reserved/available/minimum | Ton_Kho.SL_Ton_Thuc_Te/SL_Giu_Cho/SL_Kha_Dung/Dinh_Muc_Ton_Toi_Thieu | No live API; never infer or repair |
| Branch | Kho.Ma_CN and authenticated server scope | Existing shell context; no client branch selector |
| Unit/category | Must verify API join/lookup | Fixture only, no approved DTO |

## 7. Verification

See test-summary.md and all 120 entries in test-cases.json (precondition/steps/expected/actual/status/evidence). PASS applies to executed presentation/policy assertions only. Not every visual requirement was individually verified. No live security test claimed PASS.

PHP lint inventory view/layout PASS. Node syntax PASS. policy.cjs: 26 classification assertions plus normalization/duplicate checks PASS. check.cjs: preview browser tests PASS, zero pageerror, chart/filter consistency PASS. git diff --check PASS (existing CRLF conversion warnings only). Target viewport screenshots 1366/1440/1920/1280 have no document overflow; smaller CSS viewports permit fallback scroll. Actual browser zoom 125%/150% NOT_RUN; 1093/911 screenshots approximate available CSS space only. Other roles regression NOT_RUN.

## 8. Screenshots

inventory-1366.png, inventory-1440.png, inventory-1920.png, inventory-1280.png, inventory-1093.png, inventory-911.png, panel.png, overview.png, from-chart.png, selected.png, zero-physical.png, zero-reserved.png, watch.png, search.png, category.png, collapsed.png. Browser: Chrome headless, existing local PHP server 127.0.0.1:8074. No fake screenshots. Browser metrics/assertions in browser-results.json.

## 9–10. Learn and pending

Frontend/Integration skills reused; Integration skill links new docs/integration/vt04-inventory-learn.md. No new skill package. Minh BE needs branch-scoped inventory counts/list/detail, server filtering/pagination/sort and refresh semantics; Lương reviews SKU/Auth. Pending supplier mapping and authority, receipt context receiver, histories, invalid values/live policy verification. Existing warning view uses <= minimum, compatible with replenishment; WATCH is derived in presentation, SQL unchanged.

## 11. Database/API safety

`git diff --name-only -- database public/api app/Core app/Controllers app/Models` returned no paths after implementation. No SQL baseline/schema/Auth/API changes. New JS contains no fetch/mutation/storage calls. UI actions only change in-memory presentation/URL navigation. This source inspection does not substitute for runtime ACL or database audit tests. Existing other-tab demo behavior was not modified or certified by this session.
