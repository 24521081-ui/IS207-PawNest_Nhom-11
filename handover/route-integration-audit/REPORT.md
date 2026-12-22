# Kiểm tra tích hợp VT02–VT06 và nguồn VT06 Hàng hóa & cung ứng

22/12/2026 · checkout PawNest-Integration · `fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88` + thay đổi local có trước. **SOURCE_AUDIT_COMPLETE / PHP_PREVIEW_SMOKE_PASSED / LIVE_E2E_NOT_RUN**.

## Kết luận

Trong refs local, worktree và lịch sử reachable đã kiểm tra, **chưa tìm thấy triển khai giao diện Hàng hóa & cung ứng VT06 FINAL V3.2**. `handover/vt06-goods/` chỉ có AUDIT.md và source-preservation.json; `docs/integration/vt06-goods-learn.md` ghi rõ IMPLEMENTATION_NOT_STARTED. Không có View/CSS/JS mới để thay thế `system-products`. Không bắt đầu thiết kế/triển khai mới trong lượt audit này, đúng nhánh xử lý người dùng yêu cầu khi không tìm thấy mã nguồn.

Nhận định “mọi giao diện mới chưa gắn vào route” không đúng với workspace hiện tại: nhiều View/script mới đã được layout dispatch trên các route cũ, nhưng chưa commit hoặc chưa có nguồn dữ liệu live. **Gắn UI, commit Git và nối backend là ba trạng thái khác nhau.**

## Branch, worktree và lịch sử

| Nguồn | HEAD | Kết quả |
|---|---|---|
| `fe/my` committed tree | acc3085 | Portal/AdminConsole/Management và giao diện vận hành cũ. Các module mới phần lớn chỉ tồn tại dưới dạng local/untracked, được layout local nạp |
| `feature/my-vt02-vt06` | 7b16000 | Trỏ cùng nền main local cũ; có bộ View dạng Kho/SanPham/ChiNhanh/DichVu…, chưa có workspace mới V3.2 |
| `fe/merge` committed tree | d5ee56d | Đã merge fe/my cũ và merge/test; thêm nhiều controller/API/backend, nhưng không có bộ workspace local mới của fe/my |
| worktree PawNest-Integration | acc3085, branch fe/my | Có các module mới VT02/04/05, executive/workforce VT06. Không có goods VT06 |
| worktree `C:/Users/anhhi/AppData/Local/Temp/PawNest-fe-merge-14` | d5ee56d, branch fe/merge | Có nhiều local modifications/deletions sẵn có, clock helper `DongHoVanHanh.js`, theme/menu cleanup; không thấy bộ goods VT06 hoặc bộ workspace mới còn thiếu cần chép về |

`git worktree list --porcelain` chỉ liệt kê hai worktree trên. Đã đọc cả status worktree merge, không sửa nó. Git ban đầu từ chối do dubious ownership; dùng **chỉ override theo lệnh** `git -c safe.directory=<đúng worktree> -C <worktree> status --short`, không đổi global config.

Đã dùng `git ls-tree`, `git show/diff` và `git log --all` trên refs hiện có; không fetch. `git log --all -S 'Lựa chọn nhà cung cấp' -- app public` và tương tự `'Tình trạng kho toàn hệ thống'` không trả commit. Lịch sử path goods/Learn cũng rỗng vì file hiện là untracked. Duyệt tên path lịch sử app/public không tìm được bộ Goods/Supply/Supplier/HangHoa/CungUng/Executive/Workforce/Warehouse/Reception mới; các tên workspace hiện có là local, không phải source bị giấu trong branch đã kiểm.

Commit liên quan nền UI: `acc3085` (staff/management VT02–VT06), `d036c17` (merge fe/my vào fe/merge), `d5ee56d` (merge merge/test vào fe/merge); lịch sử layout còn có `e70b403`, `d7b49ba`, `830175d`, `484a858`. Tên commit “complete VT02–VT06” không chứng minh đã có thiết kế FINAL V3.2. Chưa thể khẳng định về commit chưa fetch, ref đã xóa hoặc artifact ngoài các nguồn khảo sát.

## Đối chiếu giao diện hiện tại

[Bảng đủ 63 trường hợp route/tab/view](ROUTE_MATRIX.md) được sinh từ PHP preview, ghi cả View router khai báo, View layout thực nạp và các script renderer. [evidence.json](evidence.json) có includes, CSS/JS, mount IDs, heading, status, branch/history/worktree evidence.

| Vai trò | UI mới đã gắn vào route hiện tại | Còn renderer cũ / chưa có bộ thay thế mới |
|---|---|---|
| VT02 | Thanh toán/POS: `le-tan-tong-quan`, `le-tan-pos` → ThanhToan/Workspace.php + ReceptionPayment; Calendar: `le-tan-lich-dat`; phân công `tab=assignments`; phòng `tab=rooms`; tổng quan `le-tan-tong-quan&tab=overview` → TongQuanNguon | Đơn hàng, khách hàng, chi tiết lịch, lịch sử thanh toán, services/fees còn LeTan/ThuNgan/StaffDemo. Calendar/phân công/phòng/tổng quan mới vẫn nạp một số legacy scripts |
| VT03 | Bộ care hiện có đã có trong commit nền; không thấy workspace mới tách riêng còn chờ tích hợp | Toàn bộ `care-*` dùng Portal + AdminConsole + StaffDemo. `care-dashboard` đổi route nội bộ sang assignments. Không kết luận UI care chưa từng làm; đây chính là renderer hiện hữu |
| VT04 | Tổng quan, inventory, inbound, stocktake → Kho/Workspace + WarehouseOverview/Inventory/Receipts/Count; movements → Kho/Movements + WarehouseMovements | Outbound, orders/returns, profile còn Portal/AdminConsole/StaffDemo. `warehouse-products` redirect inventory. Kho/TonKho.php cũ vẫn có trên đĩa nhưng route inventory hiện đã đi workspace mới |
| VT05 | Overview, employees, bookings, rooms, services, goods, reports, info → 8 workspace mới với Branch*.js; approvals và inventory alias đi cùng HangHoaChiNhanh | Accounts, orders, customers, profile; `view=materials/donations` còn renderer legacy. Không tự đưa branch-orders vào goods vì chưa có alias/contract được xác nhận |
| VT06 | `system-dashboard` → TongQuanHeThong + ExecutiveDashboard; `system-employees` → NhanSuHeThong + WorkforceDashboard; `system-reports` redirect về dashboard | Branches/customers/products/services/room-types/donations/returns/profile vẫn Portal, phần lớn qua Management + AdminConsole + StaffDemo. Không có bộ Hàng hóa & cung ứng V3.2, không có bộ mới riêng cho Chi nhánh hoặc Danh mục & chính sách để chép vào |

Các View cũ trong `app/Views/VanHanh/ChiNhanh`, `SanPham`, `DichVu`, `Kho`, `BaoCao` còn tồn tại không đồng nghĩa route role hiện tại gọi chúng. `public/index.php` là allowlist thực tế; `routes/web.php` ở checkout hiện tại chỉ là danh sách route storefront cũ, không được index nạp để dispatch VT02–VT06. Không xóa file dựa trên tên hoặc tuổi file.

`BranchAnalytics.js` có helper biểu đồ, nhưng Learn runtime chỉ cho thử trong harness riêng khi thiếu projection analytics hợp lệ. Nó không phải một workspace hoàn chỉnh bị bỏ quên; không tự bật nó rồi tạo dữ liệu để lấp các chỉ số thiếu. Các View mới đã có đều đã được dispatch bởi layout; không phát hiện bộ UI hoàn chỉnh chưa gắn đủ điều kiện để tích hợp thêm trong lượt này.

## Tình trạng backend và các vấn đề tồn tại

- `public/api/` ở checkout hiện có auth.php và nhan-su.php. Nhân sự VT06 đã có controller/model/projection và JS gọi API nhan-su qua P.api, guard VT06; preview không gọi API. Chưa chạy DB/real session nên không báo E2E PASS.
- Executive overview dùng controller/model đọc directory, còn analytics unconnected. Các workspace VT05 chủ yếu presentation; thiếu endpoint/snapshot thì hiển thị chưa kết nối. BranchOverview có nhánh nhận snapshot và gọi api/kho.php, nhưng endpoint này không có ở checkout, không nâng nhánh dormant đó thành live integration.
- VT04 có fixture **chỉ trong preview do server gate**; runtime thiếu stock/receipt/count endpoints không tự được cấp dữ liệu thật. Chưa kiểm submit/approve/transaction/concurrency.
- ReceptionLive chỉ bật khi file `public/api/dich-vu-dat-lich.php` tồn tại và không preview. File này không có trong checkout; bản backend khác/fe-merge có API không có nghĩa được phép chép thay backend sang fe/my. Những handler legacy đang mô phỏng bằng StaffDemo/storage không được ghi nhận là giao dịch thật.
- Một số màn mới VT02 vẫn nạp StaffDemo/LeTan/ThuNgan để dùng shell/legacy helpers. Báo cáo đánh dấu **UI mới gắn nhưng còn script legacy**, không nói đã tách sạch hoặc fully backend connected. Muốn loại bỏ phải review consumer và browser regression riêng.
- Nhánh nhận snapshot trong BranchOverview có link `branch-kho`, chưa đăng ký trong allowlist checkout; đây là vấn đề liên kết ở nhánh dữ liệu chưa bật, được ghi nhận thay vì sửa route/backend ngoài audit.
- Learn VT05 cũ nêu thiếu tất cả API cần đọc theo baseline: nhan-su.php đã được thêm local. Ngược lại, API mới trên fe/merge không tự tồn tại ở checkout fe/my. Giữ mapping theo đúng commit/worktree.
- Workbook Excel không có tại đường dẫn phân công. Owner/dependency theo reference: Mỹ/Định FE và Minh/Lương BE theo từng nhóm; chưa xác minh deadline/editor Excel trực tiếp.

## Kiểm chứng và giới hạn

Chạy `inspect.py` với Python runtime và PHP 8.2 CLI tại C:/xampp/php/php.exe, `PAWNEST_ENV=development`, host loopback, session directory tạm. Thực thi router thật cho **46 route role +17 biến thể**, tổng **63/63 PASS** về render/dispatch HTML hoặc redirect 302 dự kiến; không PHP warning/fatal, không thiếu asset CSS/JS được HTML tham chiếu. Redirect được xác nhận status PHP và source target, không follow HTTP trong CLI.

Không chạy JavaScript/browser, layout viewport, real login, live API, ACL, ghi dữ liệu, E2E hoặc regression nghiệp vụ. Render PASS không chứng nhận các nút hoạt động hoặc page không có console errors. Các ca fixtures của phiên trước không được dùng thay kết quả lượt này.

Snapshot hash toàn bộ **1.696 file có sẵn** ở hai worktree trước khi tạo tài liệu/script audit, đối chiếu sau ở preservation.json. Không sửa file nguồn hoặc file có sẵn, không stage/checkout/reset/clean/restore/commit/push, không xóa file. Runtime session tạm được Python tự dọn sau test; không đụng session dự án hoặc DB.

## File thay đổi trong lượt này và bước tiếp theo

Không sửa file ứng dụng có sẵn. Chỉ thêm `handover/route-integration-audit/REPORT.md`, `ROUTE_MATRIX.md`, `evidence.json`, `inspect.py`, `preservation.json`, và `docs/integration/route-integration-audit-learn.md`. Giữ nguyên Learn/audit VT06 goods cũ để không đổi lịch sử Session A.

Vì không tìm thấy source goods VT06, bước tiếp theo là **triển khai lần đầu dựa trên audit V3.2 và design system hiện có**, tại route system-products, sau khi chốt grain/scope/backend blockers đã ghi trong [Session A](../vt06-goods/AUDIT.md). Không thể gọi công việc đó là tích hợp một giao diện đã hoàn thiện. Không bổ sung schema/supplier/API hoặc dùng dữ liệu giả để tạo cảm giác đã hoàn tất.
