# VT04_OVERVIEW_V1.15 — PARTIAL

21/12/2026. Chờ Minh review. Chưa đủ điều kiện READY_FOR_VISUAL_REVIEW vì thiếu nguồn dữ liệu thật và kiểm thử quyền/API.

## Repository và phân công

Branch `fe/my`. HEAD trước/sau `acc30858afeb4c64d0457dd70137ee43ee288e88`. Không commit/push/merge/chuyển branch.
Worktree ban đầu đã có nhiều thay đổi, gồm KhungVanHanh.php; đã báo trước khi bổ sung. Các thay đổi cũ được giữ nguyên. Shared editor cho phần bổ sung layout: Codex theo yêu cầu triển khai trong phiên; cần Minh và consumer FE review.

Theo team-ownership: kho thuộc Mỹ FE / Minh BE (hàng 37–42,48,50–51), catalog/SKU thuộc Lương BE (13–20); Auth/quyền Lương. Không có workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` trong checkout nên chưa xác minh chính xác hàng Tổng quan, tiến độ/deadline hoặc editor nhóm. Không tự ghi đã nghiệm thu Excel.

## Mapping audit

| UI | Nguồn SQL hiện có | API/Service | File triển khai | Trạng thái |
|---|---|---|---|---|
| Tổng SKU / bốn nhóm | Ton_Kho, Kho, vw_ton_kho_chi_nhanh | Không có read API kho | WarehouseOverview.js | BLOCKED live; preview riêng |
| Cảnh báo | vw_canh_bao_ton_kho, SL_Kha_Dung generated và Dinh_Muc_Ton_Toi_Thieu | Không có | Kho/TongQuan.php, WarehouseOverview.js | BLOCKED live |
| Phiếu nhập | Phieu_NH, CT_NH; ENUM Nháp/Đã Duyệt/Đã Hủy | Không có | WarehouseOverviewFixture.js | CONFLICT: không có trạng thái Chờ duyệt; không tự ánh xạ Nháp |
| Kiểm kê | Phieu_Kiem_Ke, CT_Kiem_Ke | Không có | WarehouseOverview.js | BLOCKED: quy tắc cần theo dõi chưa được chốt |
| Timeline | Bien_Dong_TK, RECEIPT/AUDIT/WASTE | Không có | WarehouseOverview.js | BLOCKED live |
| Panel | Cần read từng đối tượng, ACL chi nhánh | Không có | WarehouseOverview.js/CSS | PARTIAL: chỉ presentation, không dựng chi tiết không có nguồn |
| Shell | Header/sidebar/Inter/token VT02, server requireRole và Ma_CN guard | Auth API hiện hữu | KhungVanHanh.php, MenuKho.php | REUSE shell; ACL dữ liệu chưa thử |
| Điều hướng | Route warehouse-* hiện có | Tab đích dùng demo cũ; không có contract lọc/truyền SKU | MenuKho.php, Tổng quan | PARTIAL: mở tab gốc; bộ lọc/truyền SKU BLOCKED |

Tên view cảnh báo đối chiếu `database/05_Views.sql`; SQL chỉ được đọc. Checkout không có app/Services và public/api chỉ có auth.php. Backend demo riêng trong tài liệu VT02 không chứng minh checkout này có API kho.

## File và lý do

- `app/Views/layouts/KhungVanHanh.php`: bỏ redirect Tổng quan, mount view riêng, nạp CSS/JS riêng, loại StaffDemo/AdminConsole khỏi route Tổng quan, giữ guard server; VT04 dùng menu năm mục.
- `app/Views/Components/MenuKho.php`: năm mục, SVG outline, danh tính dưới sidebar. Hai route xuất kho/xử lý đơn vẫn tồn tại nhưng không nằm trong menu thiết kế đã duyệt.
- `app/Views/VanHanh/Kho/TongQuan.php`: bốn khu vực, thông báo chưa kết nối cho live, fixture chỉ khi adminPreview do guard local development hiện hữu cấp.
- `public/js/WarehouseOverview.js`: checkbox Set, chọn tất cả chỉ preview hiện tại, panel không co layout, Escape/trả focus, thu gọn sidebar, tooltip chart, fallback preview ba dòng khi viewport thấp. Không request ghi hoặc storage.
- `public/js/WarehouseOverviewFixture.js`: dữ liệu mẫu tách runtime; mã SKU mang DEMO. Counts là fixture để đối chiếu hình, không phải kết quả tính từ sáu preview SKU.
- `public/tainguyen/WarehouseOverview.css`: 61:39, trắng, section header, document summary B, timeline, panel overlay độc lập. Nạp sau token/shell VT02; selector giới hạn màn.
- Thư mục bàn giao này: script kiểm tra, kết quả JSON, 120 ca trạng thái và ảnh thực tế.

## Kiểm thử và bằng chứng

PHP lint ba file PASS, Node syntax PASS, git diff --check phần bổ sung PASS. Chrome headless qua PHP 8.2.12 development server `127.0.0.1:8074`, session.save_path chuyển sang thư mục tạm vì XAMPP tmp không có quyền. Không đổi config Auth.

Ảnh và browser-results.json: ba viewport chính không cuộn trang, không tràn ngang; 1280×720 và viewport tương đương zoom cho cuộn fallback, không cắt nội dung. 1093×614 và 911×512 mô phỏng không gian CSS gần 125%/150%, **chưa kiểm browser zoom thật**.

`check.cjs` thử nút disabled/enabled, một checkbox và indeterminate, Escape, giữ lựa chọn, mở/đóng bốn loại panel; ghi nhận không pageerror. Không coi ảnh screenshot là bằng chứng kiểm mọi hover hoặc mọi security case. Panel chứng từ che vùng dòng gốc theo overlay; đóng bằng X/Escape. Cần kiểm tương tác thủ công và focus với screen reader.

Chi tiết 120 ca: `test-cases.json`; bảng tổng: `test-summary.md`. Không dùng kết quả fixture để PASS tính tồn backend, branch isolation, mutation hoặc navigation có filter. UI01/02, zoom thật, empty/error API, regression role khác chưa được thử đầy đủ. Không có ảnh empty/error thật vì chưa có API hoặc state provider được duyệt; không giả ảnh mock làm kết quả live.

## Pending Decisions / dependency

Minh/BE cần xác nhận API read có session/branch scope và tổng/preview cùng snapshot; vai trò Lương review Auth/SKU. Cần chốt quan hệ nhà cung cấp–SKU–chi nhánh, quyền VT05/VT06 chỉ định nhà cung cấp, nguồn giá nhập, truyền SKU sang form Nhập kho và phân nhóm theo nhà cung cấp. Schema hiện dùng tên nhà cung cấp text trong Phieu_NH, không chứng minh có mapping chỉ định hợp lệ. Không suy Nháp là Chờ duyệt. Không lấy tồn hiện tại thay snapshot kiểm kê. Không tự tạo endpoint/DTO mới; model fixture chỉ phục vụ presentation.

## Learn

Single-screen: đo scrollHeight với viewport thật, điều chỉnh khoảng cách và số preview, giữ font đọc được và fallback cuộn. Phân cấp: tên loại chứng từ lớn hơn mã phiếu, đường dọc chỉ nối trong nhóm; màu gắn tình trạng tồn, không dùng icon có nền. Minimalism: không thêm thiếu hụt/đề xuất nhập, không quyết định số lượng hay nhà cung cấp. Selection Set độc lập panel; chọn tất cả giới hạn dòng hiển thị. Disclosure: panel overlay giữ layout, cuộn riêng, thông tin chưa có nguồn ghi chưa khả dụng. Không dùng chart trang trí, KPI card, chữ navy tràn lan hoặc font nhỏ để chữa layout. Nhân viên kho không duyệt/đổi tồn từ Tổng quan. Lịch sử không phải tồn hiện tại. Preview tách live; thiếu API khác dữ liệu rỗng; không fake zero khi lỗi. Branch isolation phải do endpoint kiểm, menu không chứng minh quyền. Các nguyên tắc này cần tiếp tục được kiểm với backend thật trước nghiệm thu.

## Database safety

Không thay schema, migration, seed/reset, Trigger/SP/Function hoặc ghi nghiệp vụ. Không thay API contract. Không dùng browser storage. Không thiết kế lại bốn tab còn lại. Không đánh dấu VERIFIED/COMPLETED/READY_FOR_INTEGRATION.
