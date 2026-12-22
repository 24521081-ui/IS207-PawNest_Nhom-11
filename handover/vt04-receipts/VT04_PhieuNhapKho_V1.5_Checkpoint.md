# VT04 Phiếu nhập kho V1.5 — UI_READY_BACKEND_BLOCKED

## 1. Session Information

Ngày 21/12/2026. Branch trước/sau `fe/my`. HEAD trước/sau `acc30858afeb4c64d0457dd70137ee43ee288e88`. Không commit/push/merge/đổi branch. Worktree ban đầu đã dirty; danh sách trong git-before.txt, kết thúc trong git-after.txt. Các thay đổi có trước được giữ lại.

Phạm vi: danh sách Phiếu nhập kho, panel, shared draft từ Tổng quan/Tồn kho/danh sách, grouping/history defaults trong presentation fixture độc lập, form/scroll/filter và tài liệu. Không viết API mới, không sửa workflow duyệt, không sửa Kiểm kê/Biến động kho hoặc các role khác.

Theo team-ownership: FE Mỹ; BE kho/giá vốn Minh, SKU/Auth Lương. Excel `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout; chưa xác minh hàng chính xác/deadline/editor nhóm từ workbook. Tham chiếu nhóm hàng kho 37–42,48,50–51 và catalog 13–20. Codex là editor phần bổ sung trong phiên được giao; Minh và consumer FE review layout/skill shared trước tích hợp.

## 2. Implementation Summary

### Hoàn thành độc lập

- Sidebar đổi label thành Phiếu nhập kho, giữ route `warehouse-inbound`.
- Danh sách bảy cột, search không dấu, clear/focus, supplier filter, tabs theo schema, pagination, readonly overlay panel.
- Filter dùng chung style với Tồn kho: border 1px xám, focus-visible cho keyboard, không shadow/focus đậm khi click chuột.
- Workspace giữ cả ba view và một draft trong cùng document; điều hướng dùng history API, không tải lại hoặc storage. Ba entry point dùng cùng `start()`/draft/form. Tái sử dụng view và JS Inventory, không có popup bảng SKU riêng.
- Draft nhóm bằng supplier ID đã resolve, thêm SKU không trùng, giữ quantity/note, xóa SKU/nhóm và xác nhận hủy. Selection cũ được xóa sau khi thêm; SKU đã thêm được disabled và nhận biết trên bảng.
- Smart default presentation chỉ lấy receipt đã duyệt theo SKU, nhánh, kho, supplier và unit; sắp xếp approved timestamp + stable ID; không có lịch sử thì trống. Không ghi đè SKU đã có trong draft.
- Một bảng/thead, group header không sticky, một vùng cuộn, footer ngoài vùng cuộn. Input không render lại form khi gõ. Số lượng hỗ trợ DECIMAL(16,3), không ép integer/làm tròn.
- Review liệt kê supplier/SKU/quantity. Xác nhận gửi bị disabled và ghi rõ backend chưa kết nối; không sinh mã phiếu, không hiển thị thành công, không cập nhật tồn.
- Tổng quan giữ layout/document summary/timeline; riêng summary nhập kho trong preview dùng các receipt fixture chung, hiển thị Nháp và điều hướng tới tab Nháp.

### Chưa hoàn thành / blocker

Live list/detail/filter, lịch sử, supplier resolution, price policy, gửi duyệt, batch transaction/idempotency, refresh sau submit và ACL đối tượng chưa có API/contract. Không đánh dấu READY_FOR_VISUAL_REVIEW toàn luồng. Các trạng thái loading/error/401/403/timeout live chưa được tích hợp hay mô phỏng như kết quả thật; live UI chỉ báo chưa kết nối, không giả danh sách rỗng.

Draft giữ qua ba màn trong workspace. Rời sang Kiểm kê/Biến động kho, reload hoặc đóng trang mất draft bộ nhớ; có beforeunload khi browser hỗ trợ, không tuyên bố lưu lâu dài. Chưa bảo toàn draft xuyên tất cả trang VT04. Đây là giới hạn cần xem xét nếu cần persistence backend hoặc mở rộng navigation trong phiên tiếp theo.

## 3. Changed Files

| File | Loại thay đổi / lý do | Requirement |
|---|---|---|
| app/Views/VanHanh/Kho/Workspace.php | Mới: host ba view, form duy nhất, native confirmation dialog | BUS-01–06, UI-21–31 |
| app/Views/VanHanh/Kho/NhapKho/Workspace.php | Mới: list, supplier filter, panel | UI-08–20 |
| app/Views/layouts/KhungVanHanh.php | Mount shared host/assets, loại StaffDemo/AdminConsole khỏi inbound | UI-05–06, BUS-04–06 |
| app/Views/Components/MenuKho.php | Đổi label sidebar | UI-05 |
| app/Views/VanHanh/Kho/Inventory.php | Tái sử dụng filter SVG/style, fixture chỉ nạp một lần ở host | UI-10, BUS-02 |
| public/js/WarehouseReceiptDraft.js | Mới: in-memory model, grouping, default, precision, remove | BUS-05–24 |
| public/js/WarehouseReceipts.js | Mới: navigation/list/panel/shared form/review/blocked submit | UI-08–31, BUS-01–30 |
| public/js/WarehouseReceiptFixture.js | Mới: explicit isolated preview receipts/assignments | Presentation tests only |
| public/tainguyen/WarehouseReceipts.css | Mới: list/form/scroll/shared filter, scoped workspace | UI-01–31 |
| public/js/WarehouseInventory.js | Shared entry, filter event, page selection excludes added/invalid SKU; shell handler moved | BUS-02–04,17 |
| public/js/WarehouseOverview.js | Shared entry/navigation, receipt summary fixture, shell handler moved | INT-01 |
| docs/integration/vt04-receipts-learn.md; FE/Integration SKILL.md | 32 concept lessons and navigation links | Phase 17 |
| handover/vt04-receipts | Checkpoint, tests/results/screenshots | Phase 16–18 |
| handover/vt04-inventory/check.cjs | Scope selector vào bảng inventory vì host nay chứa ba view; chạy lại hồi quy PASS | INT / regression |

`WarehouseStatus.js` và biên cảnh báo 40% không đổi. Không sửa JS/CSS role khác.

## 4. API Mapping / Implementation mapping

| Requirement / nghiệp vụ | Method / endpoint thực tế | Service | Database source | Trạng thái / xử lý |
|---|---|---|---|---|
| Shell auth / quyền route | Auth bootstrap và public/api/auth.php hiện hữu | Core/Auth, AuthController | Tai_Khoan/Nhan_Vien | REUSE, không sửa Auth |
| UI-08–20 list/detail/filter | Không có API nhập kho trong checkout | Không có receipt Service/Controller | Phieu_NH / CT_PNH | BLOCKED_BACKEND; UI preview độc lập |
| BUS-01–06 selection/draft | Không gọi API | WarehouseReceiptDraft presentation only | Không ghi DB | PARTIAL: ba màn cùng document |
| BUS-07–10 supplier assignment | Không có endpoint | Không có supplier resolver | Chỉ Nha_Cung_Cap text trên Phieu_NH | BLOCKED_DATABASE/CONFLICT: chưa có quan hệ chỉ định |
| BUS-11–16 latest approved | Không có endpoint | Không có history Service | CT_PNH + Phieu_NH.Ngay_Nhap | BLOCKED_BACKEND; strict fixture query tested |
| BUS-22 precision | Không có write endpoint | UI validation | CT_PNH.So_Luong DECIMAL(16,3) | PARTIAL; cần server validation/unit contract |
| BUS-24 financial | Không có nguồn đơn giá được xác nhận | Không có price resolver | CT_PNH.Don_Gia_Nhap DECIMAL(15,2) NOT NULL | BLOCKED_FINANCIAL_POLICY; không dùng giá bán/giá vốn/0 |
| BUS-25–30 submit | Không có endpoint / batch API / request key | Không có | Lifecycle không có pending | BLOCKED_BACKEND/CONFLICT; chỉ review, không gửi |
| BUS-31–34 approval | Không gọi endpoint/procedure từ VT04 | Chưa có service wiring | sp_xac_nhan_nhap_kho | REUSE source audit only; không viết lại |
| INT-01 overview count/navigation | Không có count API | Same preview source | Phieu_NH.Trang_Thai | PARTIAL: Nháp khác Chờ duyệt |
| INT stock refresh/security | Không có receipt/inventory read API | Không có | Kho.Ma_CN + authenticated identity | BLOCKED live; preview không chứng minh ACL |

Không đề xuất endpoint dưới dạng contract đã duyệt. Phương án tối thiểu cần Minh/BE chốt: branch-scoped list/detail và batched draft resolution (supplier/unit/price eligibility/latest approved quantity), create/submit result lookup và idempotency, batch atomic hoặc partial-success semantics. Supplier relation và lifecycle phải có quyết định riêng dưới Database Freeze trước thay schema. FE cần adapter nhận dữ liệu được server xác minh; BE không tin IDs/giá/người lập/trạng thái client.

## 5. Database Mapping / source audit

| Nguồn thực tế | Mục đích / kết luận |
|---|---|
| Kho.Ma_CN | Kho theo chi nhánh, session/endpoint phải kiểm scope |
| Ton_Kho | SL_Ton_Thuc_Te, SL_Giu_Cho, SL_Kha_Dung generated, Dinh_Muc_Ton_Toi_Thieu; không ghi từ form |
| Phien_Ban_SP.Ma_SKU / Ten_Phan_Loai, San_Pham.Ten_SP | Identity sản phẩm, không suy SKU theo tên |
| Phieu_NH | Ma_PNH, Ma_Kho, Ma_NV_Lap, Ma_NV_Duyet, Nha_Cung_Cap text, Ngay_Tao, Ngay_Nhap, Ghi_Chu |
| Phieu_NH.Trang_Thai | ENUM Nháp / Đã Duyệt / Đã Hủy; không map Nháp thành Chờ duyệt hoặc Đã Hủy thành Từ chối |
| CT_PNH | So_Luong DECIMAL(16,3), Don_Gia_Nhap bắt buộc; UNIQUE Ma_PNH/Ma_SKU |
| sp_xac_nhan_nhap_kho | Lock phiếu Nháp, update Đã Duyệt/Ngay_Nhap, gọi sp_bien_dong_ton RECEIPT; chỉ đọc source, chưa chứng minh ACL/transaction đúng ở service |
| Bien_Dong_TK / sp_bien_dong_ton | Nguồn biến động sau duyệt, không tạo trực tiếp ở FE |

Phiếu được tạo không tự động chứng minh đã gửi duyệt. Không tạo pending/từ chối bằng cách tái sử dụng sai ENUM. Không suy nhà cung cấp được chỉ định từ nhà cung cấp của lần nhập gần nhất. Không lấy toàn bộ số lượng chứng từ làm quantity của SKU. Latest fixture dùng approved timestamp tương ứng Ngay_Nhap; chưa chốt timezone contract live.

## 6. Test Summary

Chi tiết đủ 120 ca: test-cases.json. Bảng tổng: test-summary.md. PASS chỉ áp dụng presentation/fixture hoặc model đã chạy, không phải nghiệp vụ production.

| Nhóm | Tổng | PASS | FAIL | BLOCKED | NOT_RUN |
|---|---:|---:|---:|---:|---:|
| UI/UX | 40 | 12 | 0 | 0 | 28 |
| Business | 48 | 38 | 0 | 6 | 4 |
| Security | 16 | 0 | 0 | 16 | 0 |
| Integration & Regression | 16 | 0 | 0 | 9 | 7 |
| Tổng | 120 | 50 | 0 | 31 | 39 |

PHP lint view/layout/menu PASS. JS syntax kiểm file mới và overview PASS; model.cjs có 21 assertions nhóm (gồm nhiều input validation) PASS. check.cjs chạy Chrome headless qua PHP server 127.0.0.1:8074, list/search/focus/filter/panel, ba entry point, giữ edit/note, xóa nhóm/hủy, precision/default, review bị chặn, form 24 SKU/scroll/header/footer và computed filter border PASS. Không pageerror, không request ghi (writes=[]). Lỗi test locator chọn SKU đã thêm đã được chỉnh để test SKU hợp lệ; lỗi thiếu lối quay lại draft đã sửa và chạy lại suite PASS. Không có FAIL chưa giải quyết trong ca đã chạy.

Chạy lại bộ inventory/check.cjs PASS sau khi scope locator vào #wi-rows (overview nay cùng document nhưng được ẩn). Bộ inventory/policy.cjs 26 ca phân loại và normalize/duplicate guard PASS. Đây là hồi quy presentation VT04; không chuyển các ca integration/backend trong bảng 120 thành PASS.

Metrics tại 1366×768,1440×900,1920×1080,1280×720: document không cuộn ngoài viewport; 1093×614/911×512 cho fallback scroll. Hai kích thước nhỏ chỉ mô phỏng không gian CSS, **browser zoom thật 125%/150% NOT_RUN**. Không test ghi trên DB dùng chung; không seed DB. Các ca security/approval/timeout chưa có API đều BLOCKED, regression role khác NOT_RUN. Không lấy đọc code làm test PASS.

### Visual evidence

list-1366/1440/1920/1280/1093/911.png; filter-open.png; filter-applied.png; detail.png; selection.png; form-single.png; form-multiple.png; no-history.png; review-blocked.png; delete-confirm.png; form-middle.png; form-end.png; form-24.png. Ảnh source đang chạy, không dùng ảnh mẫu làm evidence. Không có ảnh gửi duyệt thành công hoặc API lỗi thật vì chưa có API; không tạo giả. Review-blocked là ảnh giới hạn tích hợp, không phải submit result.

## 7. Pending Decisions

1. Minh: cơ chế supplier assignment SKU–chi nhánh; authority quản lý và trạng thái hoạt động. Chưa được schema hỗ trợ như yêu cầu.
2. Minh: nguồn Don_Gia_Nhap hợp lệ, snapshot và quyền giá. Không thêm cột giá vào form VT04.
3. Minh/Lương: contract unit/precision server; DECIMAL hỗ trợ 3 số lẻ, UI không tự đổi đơn vị.
4. Minh: lifecycle pending/rejected khác schema Nháp/Đã Hủy. Cần chốt trước khi gửi duyệt; không tự migration.
5. Minh: batch transaction, replay/request key/result lookup và unknown outcome. Disable button không là backend idempotency.
6. BE: history batch đúng approved timestamp/branch/warehouse/supplier/unit và stable ID; current checkout không có API.
7. FE/Minh: cần persistence draft xuyên Kiểm kê/Biến động kho hoặc reload hay chỉ workspace? Hiện cảnh báo và mất memory khi rời.
8. Lương/Minh: branch/object ACL live, quyền create/approve, server validation. Menu/fixture không chứng minh bảo mật.

## 8. Skill Learn

Reused pawnest-fe + pawnest-integration; đọc pawnest-development cho audit SQL/transaction. docs/integration/vt04-receipts-learn.md ghi 32 nhóm kiến thức theo source và tám lesson bắt buộc; hai skill FE/Integration dẫn tới Learn/checkpoint. Không tạo hệ thống Learn/skill package mới. Với Kiểm kê/Biến động kho, chỉ tái dùng nguyên tắc filter, một scroll owner, footer và focus; không tự tái dùng lifecycle, snapshot hoặc mutation nhập kho.

## 9. Safety Confirmation

`git diff --name-only -- database public/api app/Core app/Controllers app/Models` trả rỗng sau triển khai. Không sửa SQL/schema/trigger/SP/function/config, không tạo migration/seed/reset hoặc ghi nghiệp vụ. Browser suite ghi nhận không request khác GET/HEAD. Không dùng localStorage/sessionStorage cho draft hoặc receipt; không tạo mã chứng từ JavaScript.

git diff --check PASS, chỉ có cảnh báo CRLF cho thay đổi đã tồn tại. Không commit/push/merge/switch/reset/stash. Shared layout thay đổi có điều kiện chỉ ba route VT04; VT02/VT03 không được chứng nhận regression do chưa chạy lại các role đó. Checkpoint này thay thế trạng thái handoff preview BLOCKED cũ trong phạm vi UI draft; không biến blocker backend thành đã hoàn thành.
