# VT04 Kiểm kê V1.0 — UI_READY_BACKEND_BLOCKED

## 1. Session Information

21/12/2026. Branch trước/sau `fe/my`; HEAD trước/sau `acc30858afeb4c64d0457dd70137ee43ee288e88`. Worktree đã có nhiều tracked/untracked changes từ trước; giữ nguyên. Snapshot trạng thái ở git-before.txt / git-after.txt. Không commit, push, merge, switch, reset hoặc stash.

Phạm vi: Kiểm kê VT04, danh sách/panel/form, mode chọn SKU tái sử dụng inventory, draft trong phiên và liên kết Tổng quan. Không viết API mới, không sửa schema/procedure hoặc quy trình duyệt quản lý; không redesign các màn khác.

Theo team-ownership: FE Mỹ, kho BE Minh, SKU/Auth Lương. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout nên chưa xác minh hàng kiểm kê chính xác, deadline hoặc editor qua Excel. Nhóm kho được định tuyến theo hàng 37–42,48,50–51; catalog 13–20. Codex sửa phần shared host/layout trong phạm vi phiên được giao; Minh và consumer FE review trước tích hợp.

## 2. Implementation Summary

### Hoàn thành độc lập

- Danh sách bảy cột như ảnh, search mã/người lập không dấu, clear/focus, filter có/không chênh lệch, tabs đúng schema, phân trang và panel overlay.
- Cột Chênh lệch đếm số SKU lệch, không cộng đơn vị khác nhau. Panel dùng snapshot lưu sẵn của fixture lịch sử, không lấy tồn hiện tại.
- Tái sử dụng `WarehouseInventory.js` và view Inventory: mode count có năm cột checkbox/SKU/sản phẩm/danh mục/tồn thực tế, search/category filter/pagination và Set selection chung. Header chọn trang, nút riêng chọn toàn bộ SKU hợp lệ trong kho preview; vẫn chọn SKU tồn bằng 0.
- Một count draft riêng; không dùng nghiệp vụ supplier/receipt cho kiểm kê. Tồn tham chiếu lấy actual, không dùng available. Ô thực đếm mặc định trống; 0 hợp lệ. DECIMAL(16,3) dùng BigInt scale 1000 tính chính xác, không tự làm tròn.
- Form một thead, thực đếm, dấu/màu delta, lý do có điều kiện, ghi chú một dòng, progress và bốn bộ lọc. Không render lại shell khi nhập, không đổi membership dòng ngay khi đang gõ. Rời dòng mới loại khỏi filter nếu kết quả đã thay đổi.
- Bổ sung SKU giữ snapshot/count/reason cũ; không thêm trùng. Xóa dòng đã đếm cần xác nhận nhẹ, hủy toàn bộ có xác nhận. Quay về danh sách có nút tiếp tục draft. Draft sống trong cùng document qua bốn màn Tổng quan/Tồn kho/Phiếu nhập/Kiểm kê; reload/rời workspace mất memory và cảnh báo beforeunload khi browser hỗ trợ.
- Review chỉ khi đủ count và lý do. Hộp review tóm tắt và liệt kê SKU chênh lệch; xác nhận cuối disabled, ghi rõ thiếu API/context/lifecycle. Không giả Hoàn tất hoặc gửi thành công, không sinh mã phiếu hay cập nhật tồn.
- Tổng quan giữ layout; summary kiểm kê preview dùng phiếu mẫu chung với label Nháp và query countStatus. Không suy Nháp thành Chờ duyệt.

### Chưa hoàn thành

Live list/detail/snapshot/count context, stale detection tại ghi nhận/trước gửi, submit, lifecycle no-variance, manager approval integration, refresh kho/biến động và ACL live đều BLOCKED. No API loading/error/401/403/timeout behavior được kết nối; UI live báo chưa có API, không giả empty/zero. Không coi UI cảnh báo hoặc procedure source audit là bằng chứng concurrency an toàn.

Không có nút lập kiểm kê mới trên Tổng quan/Tồn kho; chỉ entry từ Kiểm kê. Movements vẫn màn cũ ngoài shared host; rời sang đó mất memory draft với cảnh báo, không tuyên bố persistence.

## 3. Changed Files

| File | Thay đổi / lý do | Requirement |
|---|---|---|
| app/Views/VanHanh/Kho/CountWorkspace.php | Mới: list/panel/form/dialog | UI-07–35 |
| public/js/WarehouseCount.js | Mới: list/filter/panel/draft interaction/blocked review | BUS-01–19,29 |
| public/js/WarehouseCountDraft.js | Mới: decimal/count/variance/validation/progress model | BUS-07–16 |
| public/js/WarehouseCountFixture.js | Mới: isolated historical snapshots | UI-20; presentation tests |
| public/tainguyen/WarehouseCount.css | Mới: scoped table/form/selector/scroll | UI-01–35 |
| app/Views/layouts/KhungVanHanh.php | Mount route trong workspace; không nạp demo Stocktake/StaffDemo/AdminConsole trên route mới | UI-05, BUS-19 |
| app/Views/VanHanh/Kho/Workspace.php | Mount count view giữ memory navigation | BUS-02,19 |
| public/js/WarehouseInventory.js | Selector count mode/API, allWarehouse, eligible selection; giữ inventory mặc định | BUS-02–06 |
| public/js/WarehouseReceipts.js | Navigation thêm route kiểm kê; delegate hasSku theo context selector | BUS-02,19 |
| public/js/WarehouseOverview.js | Summary fixture Nháp và link countStatus | Cross-page integration |
| handover/vt04-receipts/check.cjs | Scope footer locator vào receipt draft vì host có count footer | Regression verification |
| docs/integration/vt04-stocktake-learn.md; FE/Integration SKILL.md | Learn 32 nhóm và reference | Phase 16 |
| handover/vt04-stocktake | Test matrix, results, screenshots, checkpoint | Phase 14–17 |

`WarehouseStatus.js` và biên 40% không đổi. Legacy `public/js/Stocktake.js` giữ nguyên để bảo toàn consumer ngoài scope; không được nạp bởi route VT04 mới.

## 4. API / Requirement Mapping

| Requirement / nghiệp vụ | Source hiện tại | Method / endpoint đã xác minh | Service | Database | Trạng thái / xử lý |
|---|---|---|---|---|---|
| Auth shell | public/index.php, Core/Auth | public/api/auth.php hiện hữu cho Auth | AuthController/TaiKhoan | Tai_Khoan/Nhan_Vien | REUSE, không sửa Auth |
| List/detail/filter | Legacy Stocktake demo lưu browser | Không có count API | Không có | Phieu_Kiem_Ke / CT_Kiem_Ke | BLOCKED_BACKEND; thay route bằng presentation độc lập |
| Shared SKU selection | Inventory view/JS hiện có | Không có inventory read API | Không có | Ton_Kho + SKU/catalog | PARTIAL: tái sử dụng selector preview |
| Snapshot/history | CT_Kiem_Ke có snapshot | Không có endpoint snapshot/detail | Không có | SL_He_Thong, SL_Thuc_Te, Ma_BD_Cuoi, Ly_Do | PARTIAL source; BLOCKED_API_CONTRACT live |
| Count/reasons/variance | WarehouseCountDraft | Không request | Presentation only | DECIMAL(16,3) | IMPLEMENTED presentation; server cần tính lại |
| Lifecycle matched | Schema chỉ Nháp/Đã Duyệt/Đã Hủy | Không endpoint hoàn tất | Không có | Phieu_Kiem_Ke | CONFLICT/BLOCKED_BUSINESS_POLICY; không tự gán Đã duyệt |
| Lifecycle variance | Demo Chờ duyệt/Từ chối khác ENUM | Không endpoint submit | Không có | Phieu_Kiem_Ke | BLOCKED_API_CONTRACT; tabs dùng schema thật |
| Concurrency/stale/approval | sp_xac_nhan_kiem_ke | Không gọi procedure qua FE | Chưa có caller được kiểm thử | Snapshot + latest movement + row lock | PARTIAL source; BLOCKED_BACKEND live |
| Reserved stock | sp_bien_dong_ton | Không write endpoint | Chưa có caller | invariant actual >= reserved | Source audit only; runtime tests BLOCKED |
| Cross-page refresh | Existing overview/inventory | Không read count/inventory/movement API | Không có | Bien_Dong_TK | PARTIAL fixture summary; live refresh BLOCKED |
| Submission replay/security | Auth only | Không count write API | Không có | Không verified request key/result lookup | BLOCKED_BACKEND |

Đề xuất tối thiểu cần Minh/BE xác nhận, chưa phải contract đã duyệt: branch-scoped list/detail, batched SKU snapshot kèm movement context, revalidation theo từng SKU tại ghi nhận/trước gửi, submit có transactional result/idempotency lookup. Manager approval giữ procedure/service hiện hữu sau khi kiểm ACL/transaction. Không tự tạo endpoint/schema để vượt blocker.

## 5. Database Mapping / audit evidence

| Bảng/View/SP thực tế | Mục đích / kết luận |
|---|---|
| Kho.Ma_CN | Phạm vi kho chi nhánh; server phải xác minh theo session |
| Ton_Kho | SL_Ton_Thuc_Te cho physical comparison, SL_Giu_Cho và SL_Kha_Dung; không đổi từ UI |
| Phien_Ban_SP / San_Pham | SKU/name/variant; identity không suy từ tên |
| Phieu_Kiem_Ke | Ma_PKK, Ma_Kho, Ma_NV_Lap, Ma_NV_Duyet, Ngay_Tao, Ngay_Chot, Ghi_Chu; ENUM Nháp/Đã Duyệt/Đã Hủy |
| CT_Kiem_Ke | PK Ma_PKK/Ma_SKU, SL_He_Thong, SL_Thuc_Te DECIMAL(16,3), Ma_BD_Cuoi, Ly_Do; delta derived |
| Bien_Dong_TK | Ma_BD_TK theo kho/SKU cho mốc biến động và AUDIT linkage |
| sp_xac_nhan_kiem_ke | Locks phiếu Nháp; mỗi SKU locks Ton_Kho, so SL_He_Thong với tồn hiện tại và Ma_BD_Cuoi với MAX(Ma_BD_TK); stale thì SIGNAL; delta khác 0 mới gọi AUDIT; cuối cập nhật Đã Duyệt/Ngay_Chot |
| sp_bien_dong_ton | Không cho update actual dưới reserved; không update giá vốn cho AUDIT trong đoạn source đã đọc; cần policy giá vốn được duyệt |

Snapshot đã được schema hỗ trợ; không báo thiếu snapshot column. Chưa có count timestamp per-line hay contract lấy snapshot nhất quán với physical count. Ma_BD_Cuoi có thể phát hiện biến động quay về cùng quantity; không thay bằng timestamp frontend. Chưa chứng minh caller transaction/READ COMMITTED/rollback/replay/ACL. Procedure không được gọi từ VT04 và không bị sửa. Zero variance không tạo movement vì IF v_SL<>0, nhưng trạng thái vẫn Đã Duyệt theo procedure quản lý; không có lifecycle tự Hoàn tất được xác nhận.

## 6. Test Summary

Chi tiết đủ 120 ca: test-cases.json, mỗi ca có preconditions/input/steps/expected/actual/status/evidence. PASS chỉ fixture/presentation/model chạy thật, không bao gồm live concurrency/approval/security.

| Nhóm | Tổng | PASS | FAIL | BLOCKED | NOT_RUN |
|---|---:|---:|---:|---:|---:|
| UI/UX | 36 | 12 | 0 | 0 | 24 |
| Business | 52 | 38 | 0 | 11 | 3 |
| Security | 16 | 0 | 0 | 16 | 0 |
| Integration & Regression | 16 | 1 | 0 | 9 | 6 |
| Tổng | 120 | 51 | 0 | 36 | 33 |

`model.cjs`: 30 assertion groups PASS, gồm exact decimal, null/zero, limits, physical vs available, signs, reason requirements, progress, filters, duplicate/preserve/delete/cancel. `check.cjs`: Chrome headless qua PHP local 127.0.0.1:8074; list/search/focus/filter/panel, shared selector/whole warehouse, count/reason/progress/tabs, supplement, scroll/footer, blocked review, resume/cancel PASS; zero pageerror và writes=[]. Các lỗi phát hiện trong triển khai (form vẫn mang header Tồn kho và hidden parent) đã sửa trước bộ cuối. Browser outputs và screenshots từ source đang chạy.

Receipt regression `handover/vt04-receipts/check.cjs` PASS sau scope footer selector; inventory regression `handover/vt04-inventory/check.cjs` PASS. Không dùng việc đọc source làm PASS runtime security. Chưa chạy role VT02/03/05/06 regression hoặc screen reader. Actual browser zoom 125%/150% NOT_RUN; 1093×614 và 911×512 là không gian CSS xấp xỉ, không phải browser zoom thật.

### Screenshot Evidence

list-1366.png, list-1440.png, list-1920.png, list-1280.png, list-1093.png, list-911.png; filter-open.png; detail.png; selection-partial.png; selection-whole.png; form-empty-count.png; zero-count.png; variance-both.png; tab-variance.png; tab-uncounted.png; form-scroll.png; review-blocked.png. Danh sách desktop không overflow document theo browser-results.json; viewport nhỏ cho fallback scroll. Không có ảnh submit thành công/recount live/no-variance completion vì chưa có backend; không giả ảnh minh họa làm kết quả thật.

## 7. Pending Decisions

1. Minh: lifecycle phiếu matched/variance; Nháp không đủ chứng minh đã gửi duyệt, Đã Hủy khác Từ chối, không tự tạo Hoàn tất.
2. BE: lấy snapshot và Ma_BD_Cuoi nhất quán, thời điểm kiểm đếm và revalidation per-SKU; frontend input timestamp không đủ chứng minh consistency.
3. BE: stale detection tại ghi nhận/trước submit/approval, transaction ownership/isolation/rollback. Không khóa cả kho trong phiên UI.
4. Minh: điều chỉnh actual thấp hơn reserved xử lý thế nào; UI không tự hủy đơn/nhả hold/clamp quantity.
5. Minh: policy giá vốn AUDIT và actor/approval authorization; không viết accounting mới.
6. BE: submit/approve idempotency, retry và unknown outcome/result lookup; button disabled không thay backend replay control.
7. FE/Minh: persistence xuyên movements/reload nếu cần; hiện memory-only bốn màn với beforeunload.

## 8. Skill Learn

Reused Frontend/Integration, Backend cho SQL/transaction audit. Learn mới: docs/integration/vt04-stocktake-learn.md, đủ 32 nhóm và tám lesson bắt buộc. FE/Integration skill dẫn checkpoint/Learn. Không tạo hệ thống Learn mới. Biến động kho có thể tái dùng table/filter/panel/scroll/focus, nhưng không dùng tồn hiện tại thay lịch sử hoặc tự chuyển count draft thành AUDIT business record.

## 9. Safety Confirmation

Không sửa schema/SQL baseline/procedure/trigger/function/config, không migration/reset/seed hoặc DB business writes. Browser tests không request khác GET/HEAD. New count code không browser storage, không sinh ID chứng từ, không cập nhật tồn. Command `git diff --name-only -- database public/api app/Core app/Controllers app/Models` được ghi trong safety-check.txt; PHP/JS syntax và git diff --check trong validation.txt. Legacy storage demo file giữ nguyên nhưng không nạp ở route mới.

Không commit/push/merge/đổi branch; HEAD giữ nguyên. Shared changes giới hạn conditional VT04 workspace; regression ngoài role chưa chạy nên không tuyên bố đã xác minh không ảnh hưởng mọi role. Chờ Minh visual review, không VERIFIED/PRODUCTION_READY/READY_FOR_INTEGRATION.
