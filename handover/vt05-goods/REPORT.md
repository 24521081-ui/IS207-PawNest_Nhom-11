# VT05 Hàng hóa V1.7 — bàn giao

2026-12-22 · Branch `fe/my`, HEAD `acc3085`. **DESIGN_FINAL / IMPLEMENTED (UI) / BLOCKED (live integration + approval)**. Không VERIFIED toàn phân hệ hoặc READY_FOR_INTEGRATION. Không commit/push/merge/chuyển branch.

## Source audit, phân công và quyết định

[AUDIT.md](AUDIT.md) được lập trước triển khai. Đã đọc Skill FE/Integration/BE, references ownership/handover/pending decisions, Learn VT04 inventory/receipts/stocktake; kiểm VT05 layout/menu/services/rooms, WarehouseStatus/Inventory/Receipts, Management demo, Auth/router, schema Don_Hang/CT_Don_Hang/Kho/Ton_Kho/Bien_Dong_TK/Phieu_NH/CT_PNH/Phieu_Kiem_Ke/CT_Kiem_Ke và các routine nhập/kiểm kê/xuất đơn hàng.

Workbook Excel không có tại đường dẫn phân công: owner/consumer theo reference, không khẳng định đã tra dòng Excel trực tiếp. Mỹ phụ trách FE hàng hóa/kho; Minh BE kho/chứng từ; Lương đơn/SKU/Auth. Codex thực hiện task và các thay đổi shared hẹp đã được yêu cầu, owner review sau. Workspace dirty từ trước được bảo toàn.

Route entry giữ `branch-dashboard&view=products`, đổi nhãn đúng menu này từ Sản phẩm sang **Hàng hóa**; title Hàng hóa, active cùng menu. `branch-dashboard&view=inventory` và `branch-approvals` mở chung workspace ở tab Tồn kho/Phiếu kho. Giữ URL, guard và các mục menu khác. Không tạo route hay header/sidebar riêng.

## File và component

| File | Thay đổi |
|---|---|
| app/Views/Components/ManagementPages.php | Đổi duy nhất nhãn VT05 products → Hàng hóa; không ảnh hưởng VT06 products |
| app/Views/layouts/KhungVanHanh.php | Gate ba entry; view/assets riêng; reuse shell/theme/logout Auth; không nạp demo/storage renderer trên workspace |
| app/Views/VanHanh/HangHoaChiNhanh.php | Semantic mount/noscript, tab ban đầu từ server dispatch |
| public/js/BranchGoods.js | Three-tab presentation, KPI/filter/sort/search/paging/detail, validation, review UI bị chặn gửi cuối |
| public/tainguyen/BranchGoods.css | Scoped layout, dots/chữ đen, bảng/panel scroll, responsive |
| docs/integration/vt05-goods-learn.md | Learn mới; không ghi đè Learn cũ |
| handover/vt05-goods/ | Audit, snapshot/hash/diff, fixture/test runner/results và screenshot |

Tái dùng VT05 shell/header/sidebar/font, ReceptionShell.js, BranchOverview section headings, BranchEmployees search/dropdown/table/panel/avatar. **WarehouseStatus.js giữ nguyên**: classify/quantity/normalize và biên decimal 40% của module VT04. Không tạo classifier 130% khác. Source phải xác nhận `warehouse-status-v1` trước dùng policy; thiếu policy thì KPI nhóm unknown.

Trong các file PHP/JS/CSS/SQL được chụp trước task: **228 file giữ nguyên**, chỉ hai file shared trên thay đổi; [hash verification](freeze-verification.json). Task-only diffs: [layout](KhungVanHanh.php.diff), [menu](ManagementPages.php.diff). Không sửa Auth/BE/SQL, logic giữ/nhả tồn hay các module trước.

## API, mapping và giới hạn

**Checkout chỉ có Auth HTTP API. Không có goods read/approve/reject endpoint được sử dụng hoặc thêm mới.** Runtime mặc định unconnected, em-dash KPI, không fixture fallback. `mount/update` là input presentation nội bộ, không phải contract HTTP được duyệt. Fixture chỉ ở `handover/vt05-goods/fixture.cjs`, inject bằng browser test và có nhãn TEST trên ảnh. Không seed hoặc ghi DB, không dùng storage để mô phỏng nghiệp vụ.

| UI / input | Mapping nguồn thực tế / gate |
|---|---|
| Orders | Don_Hang unique Ma_DH theo Ma_CN; complete scoped list mỗi kỳ cần BE. UI nhận current aggregate set, không count CT_Don_Hang join làm nhân bản đơn |
| Processing KPI | Chờ Thanh Toán/Chờ Xử Lý/Đang Chuẩn Bị/Đang Giao; completed Hoàn Thành, cancelled Đã Hủy; unknown khiến KPI trạng thái — |
| Sales channel | Trực Tuyến → Trực tuyến; POS → Tại quầy; không suy từ payment method |
| Amount/items | Nguồn tổng tiền đã xác minh và số dòng theo nghiệp vụ từ backend; UI không tự dựng gross/net từ số demo |
| Timeline | Chỉ mốc `timeline[].at/label` thực nguồn cấp; không dựng lịch sử từ Ngay_Cap_Nhat. Ngay_Tao/Ngay_Hoan_Thanh không chứng minh mọi mốc trung gian |
| Inventory | Ton_Kho theo kho/SKU, Kho scope Ma_CN; source cần chốt nhiều kho cùng branch trước projection unique SKU |
| Availability | Giá trị SL_Kha_Dung generated actual-reserved từ BE; WarehouseStatus kiểm tính hợp lệ, không sửa số nguồn |
| Threshold | Dinh_Muc_Ton_Toi_Thieu; shared policy available<=min replenish, <=140% watch, otherwise safe; không phân loại invalid thành safe |
| Supplier SKU | Quan hệ assigned supplier không thấy trong schema; UI hỗ trợ nhiều supplier được source cấp, không suy từ brand/NCC phiếu nhập |
| Contact SKU | Chỉ contact nguồn xác định và branch khớp; thiếu policy đầu mối thì missing, không gán NV cố định |
| Receipt | Phieu_NH/CT_PNH; supplierName chứng từ có thể lấy Nha_Cung_Cap text, không lấy supplier hiện tại SKU; internal source không ép supplier |
| Stocktake | Phieu_Kiem_Ke/CT_Kiem_Ke, quantity snapshot book/actual, delta dùng scaled BigInt exact, không dùng tồn hiện tại thay sổ sách |
| Issue | Không thấy phiếu xuất tổng quát; sp_xuat_kho_don_hang/movement không chứng minh có chứng từ chờ duyệt. UI type issue chỉ là test presentation, live MISSING |
| Approval/rejection | Phieu_NH/Phieu_Kiem_Ke có Nháp/Đã Duyệt/Đã Hủy; không map Nháp→pending hay Đã Hủy→rejected. Mapping sai này bị reject đầu vào. pending/rejected thực cần contract/lifecycle Minh duyệt |
| Pending count | `pendingTotal` nguồn branch-wide, độc lập kỳ/page. Không tính từ rows page hiện tại; thiếu nguồn → — |
| Dates | Source phải cung cấp kỳ/range chính xác theo business timezone, complete list; UI chọn today/week/month và nhận snapshot kỳ tương ứng. Không hardcode ngày demo hoặc lọc bằng đồng hồ client |

Validation snapshot chặn duplicate và branch trộn/sai/contact khác branch; **không phải server authorization**. Live branch từ session và ID-tampering phải được test ở endpoint thực.

## Chức năng đã triển khai và phần đang chặn

- Ba tab, underline, title/menu active; đổi tab reset bộ lọc/sort/search và đóng panel. Orders mặc định latest; inventory ưu tiên replenish/watch/safe; documents pending trước/newest. Search không dấu theo các trường sẵn có, sort code/value, popover có Đặt lại/Áp dụng; draft filter chưa Apply không ảnh hưởng danh sách.
- KPI dùng complete period/stock set, giữ nguyên khi search/filter/page; nhấn lặp bỏ lọc. Footer phân trang tính page size từ chiều cao vùng bảng, không cố định bảy. Không cắt mất dòng; trạng thái source loading/blocked/error/offline/forbidden/expired/incomplete/empty riêng.
- Cả dòng mở/toggle/switch panel, bàn phím Enter/Space, Escape/X trả focus. Width 365px, một vùng scroll content với header/footer cố định. Orders read-only, chỉ timeline actual. Inventory available/minimum + comparison/shortage, actual/reserved, supplied suppliers/contacts, copy qua Clipboard khi môi trường hỗ trợ và fallback báo lỗi ngắn.
- Receipt detail đúng supplier chứng từ/internal source, lines actual document, creator/contact. Stocktake dùng exact decimal signed difference, không tô dòng; processed metadata/reason chỉ khi có nguồn.
- Test presentation có phiếu `eligible=true`/pending để review footer. Approve mở xác nhận; Reject mở lý do, whitespace invalid, Quay lại/Escape hoạt động. **Nút gửi cuối luôn disabled trong checkout này**, kèm “Chức năng xử lý phiếu chưa sẵn sàng.” Không gửi POST, không optimistic update hay fake success, không thay đổi tồn.
- Liên hệ dùng nhãn chữ Điện thoại/Email và nút Sao chép theo primitives hiện có; chưa có phone/mail/copy glyph trong source.paths được reuse. Đây là sai khác UI nhỏ so với ảnh, không tạo hệ icon mới hoặc dùng Unicode giả icon; cần thống nhất icon asset dùng chung trong review sau.

## Kiểm thử thực tế

**89/89 PASS** trên PHP 8.2.12 development preview + Edge headless; [test-results.json](test-results.json), runner `check.cjs`, fixture `fixture.cjs`. Lint Node/PHP cho JS/view/layout/menu PASS; scoped git diff --check PASS (cảnh báo LF→CRLF do Git trên Windows). Development server dùng `PAWNEST_ENV=development` và TEMP session path, không sửa Auth/config.

| Evidence | Kết quả |
|---|---|
| [Runtime](runtime-1366.png) | Không mock runtime/zero giả, không load StaffDemo/Management/AdminConsole |
| [Orders 1366×768](orders-1366.png), [1440×900](orders-1440.png), [390×844](orders-390.png) | Không horizontal page overflow, footer trong viewport; desktop bảng không overflow; mobile scroll bảng nội bộ |
| [Order panel](order-panel.png) | Full phone, hai mốc test thực được cấp; không nút xử lý |
| [Inventory](inventory-1366.png), [panel](inventory-panel.png) | 12/7/1/4 fixture count, thiếu 10 gói, multi-supplier và contact nguồn cấp; missing supplier/contact rõ |
| [Documents](documents-1366.png), [receipt](receipt-panel.png), [count](count-panel.png) | Pending-first, supplier chứng từ khác nguồn SKU, exact −0,125 / +0,1 / 0, creator info |
| [Reject blocked](reject-blocked.png), [approve blocked](approve-blocked.png) | Lý do whitespace invalid, gửi cuối disabled, Escape/back hoạt động; trạng thái/KPI không đổi |
| Filter/sort/search/page/period | Search Đậu bằng dau; status/channel/group apply/reset; page-size tăng theo viewport; period dùng set riêng; KPI/global pending không lệch |
| Validation/error | Duplicate SKU/branch/contact sai bị chặn; invalid stock unknown; Nháp không pending; missing policy không tự classify; confirmed empty 0 khác error — |
| Stock policy | 10 / 14 / 14.001 với min10 → replenish/watch/safe qua WarehouseStatus nguyên bản |
| Mutation/storage | Không request ghi, không business local/sessionStorage write; không JS pageerror trong test UI |
| Regression smoke | Entry inventory/approvals cùng workspace; VT05 overview/employees/bookings/rooms/services, VT04 inventory, VT02 rooms, VT03 assignments HTTP200 + mount; source hashes giữ nguyên modules |

Regression là route smoke/hash, **không chứng minh E2E nghiệp vụ**. Approve/reject success/failure/concurrency/replay/transaction/rollback, server wrong-role/branch/ID và dữ liệu DB thật: **BLOCKED / NOT_RUN**, không đánh PASS theo fixture. Clipboard click thực lên clipboard hệ điều hành và actual browser zoom chưa chạy.

## Blocker / cần Minh và owner chốt

1. Read API orders/stock/docs, scope session branch và complete pagination/period, money/grain mapping; Lương + Minh kiểm server permissions và ID-tampering.
2. Workflow pending/rejected với lý do của nhập/kiểm kê và phiếu xuất tổng quát chưa có. Không thêm status/cột/bảng/routine/seed để giống ảnh. Không map cancel/draft thành review state.
3. Official approval/rejection endpoint cần transaction, locking/version conflict, idempotency/retry và refresh source sau thành công. Routines sẵn có không thay endpoint/ACL. Phải revalidate trạng thái/branch/quyền tại server; không dùng khóa nút làm bằng chứng chống ghi lặp.
4. Supplier assignment theo SKU và contact policy nhân viên kho/chi nhánh chưa có. Nha_Cung_Cap text của receipt là nguồn chứng từ riêng, không phải supplier master assignment.
5. Multi-warehouse SKU aggregation, stock threshold signoff live, timezone/tuần/khoảng thời gian orders/docs, exact số dòng và tổng tiền cần contract review. Module 40% được reuse hiện trạng, không nâng thành chính sách production đã ký mới.
6. Excel và icon liên hệ như nêu trên còn thiếu nguồn xác minh.

Database schema/trigger/routine/function/seed **không đổi**; không sửa holding/release/pricing/lifecycle/permissions, không tạo dữ liệu DB. Những thay đổi ngoài scope trước task được giữ nguyên. Kết quả: **DESIGN_FINAL, IMPLEMENTED UI, BLOCKED live data + approval/rejection**, pending owner review, chưa VERIFIED toàn phân hệ.
