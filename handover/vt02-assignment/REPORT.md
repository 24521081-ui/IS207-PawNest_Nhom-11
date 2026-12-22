# VT02 Assignment Workspace Refinement

Ngày 20/12/2026. Trạng thái **PARTIAL — UI IMPLEMENTED / BUSINESS INTEGRATION BLOCKED**. Chưa đủ Definition of Done để chuyển toàn tính năng sang READY_FOR_VISUAL_REVIEW; chưa APPROVED/VERIFIED/READY_FOR_INTEGRATION. Ảnh minh họa đã sẵn sàng cho Minh xem riêng phần UI.

## A. Repository Status

- Branch: `fe/my`.
- HEAD trước và sau: `acc30858afeb4c64d0457dd70137ee43ee288e88`.
- Checkout đã có nhiều file modified/untracked trước task; không reset/stash/đổi branch/commit/push/merge/rebase. Thay đổi có sẵn được giữ, không tính là sản phẩm task.
- File source chung được sửa trong task: `app/Views/layouts/KhungVanHanh.php`, `app/Views/Components/MenuVanHanh.php`. Editor đợt này: Codex trong phạm vi Minh giao qua prompt; owner review FE Định, Design System Mỹ + Định, BE Minh, nhân sự/Auth Lương. Không suy xác nhận của thành viên khác từ prompt.
- File mới: `app/Views/VanHanh/PhanCong.php`, `public/js/ReceptionAssignment.js`, `public/tainguyen/ReceptionAssignment.css`.
- Tài liệu mới: `docs/frontend/assignment-principles.md`, `docs/integration/vt02-assignment-learn.md`, thư mục báo cáo/harness/ảnh này. Bổ sung phạm vi tái sử dụng shell vào `docs/frontend/reception-design-system.md` hiện có. Link hướng dẫn bổ sung vào skill FE/Integration và reference learn hiện hữu; không tạo skill trùng.
- Không sửa `public/index.php`, LeTan/StaffDemo/Chung/ThuNgan/AdminConsole, Auth/API, controller/model hay database trong task này. Các file đó có thể đã modified trước task.
- Git status đầy đủ lúc bàn giao: [repository-status.txt](repository-status.txt). Diff hiện tại so HEAD bao gồm công việc có trước; không coi toàn bộ diff là của đợt này.

## Phase A — Audit / ownership / dependency

Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout (`rg --files -g '*.xlsx'` không tìm thấy). Tra reference team-ownership: booking/chăm sóc hàng 25–28,32–36,43–47,52–55: FE Định, BE Minh, Lương hỗ trợ nhân sự/Auth. Design System hàng 2–3: Mỹ + Định. Chưa thể đối chiếu chính xác hàng, deadline, editor của các thành viên khác và nghiệm thu Excel trực tiếp. Tiêu chí task dùng prompt Minh; không tự quy đổi mã chức năng ra hàng Excel.

| Yêu cầu | Source hiện tại | Function/API | Trạng thái audit | Phương án / dependency |
| --- | --- | --- | --- | --- |
| Entry point và guard | public/index.php → KhungVanHanh.php | route le-tan-lich-dat, role VT02 | REUSE | Giữ guard; chỉ thêm query assignments trong layout |
| Menu/header/sidebar | MenuVanHanh.php, KhungVanHanh.php | staffUrl, $receptionAssignment | REUSE | Cùng layout, không sửa router hay quyền |
| Design System | ReceptionOverview.css, Inter local | shell scoped reception-overview | REUSE | Assignment dùng chung shell baseline; CSS riêng nạp sau |
| Tab Dịch vụ cũ | LeTan.js | renderLeTanAppointments | CONFLICT nếu thay mất | Không phải màn phân công; giữ URL services, bộ lọc, duyệt, phụ thu, tiếp nhận/bàn giao và link giao dịch |
| Timeline/KPI/panel | Chưa có màn assignment | Không có read API | PARTIAL | Triển khai presentation độc lập; runtime báo chưa kết nối |
| Nhân viên theo chi nhánh | Nhan_Vien, Tai_Khoan | Chỉ có Model/AuthController Auth, lookup service là proposal | MISSING | Không dùng tên NV demo làm dữ liệu thật |
| Ca mặc định/ca theo ngày | Nhan_Vien không chứa ca; không tìm thấy bảng ca | Không có resolver/endpoint | BLOCKED | Không suy ca từ booking, không tạo bảng/cột |
| Grooming assignment | PC_DV → CT_Dat_DV → Dat_Lich | Có cột người và trạng thái, không có API caller nghiệp vụ | PARTIAL | Schema có khả năng tham chiếu, không chứng minh tự động phân công đã triển khai |
| Đổi người | LeTan demo không có endpoint điều phối | Không có endpoint/transaction scoped nhánh | BLOCKED | Preview sơ bộ, confirm disabled |
| Hoán đổi công việc | Không có batch endpoint | Không có transaction hai chiều | BLOCKED | Không gửi hai request độc lập |
| Hoán đổi ca | Không có ca theo ngày hoặc override | Không có endpoint/persistence | BLOCKED | Nút hiện trong mọi panel nhân viên, disabled; không có panel xác nhận giả |
| Phân công lưu trú | CT_Dat_Phong, CT_TC_Dat_Phong, Nhat_Ky_Luu_Tru | Không có API phân công lưu trú thật | BLOCKED | Không ghi đè lịch sử chăm sóc làm người vệ sinh |
| Vệ sinh độc lập | Phong.Trang_Thai có Sẵn Sàng/Đang Vệ Sinh/Bảo Trì/Ngừng Hoạt Động; PC_DV gắn CT_Dat_DV | AdminConsole.js cleaningJob/saveAdmin chỉ demo storage | CONFLICT / BLOCKED | Không có task độc lập với người/start/end; không tự map Chờ vệ sinh thành trạng thái DB mới |
| Bắt đầu/kết thúc Grooming, lưu trú/bàn giao | LeTan.js, AdminConsole.js demo | Chưa có API business | BLOCKED | Không bật thao tác VT02 từ nút kiểm thử demo |
| Chống trùng lịch | sp_xac_nhan_dat_phong có logic phòng, web validSlots mô phỏng | Chưa có shared availability Grooming/ca/cleaning | PARTIAL / BLOCKED | fits UI không phải authority và không ghi dữ liệu |
| Đồng bộ/reload/idempotency/concurrency | StaffDemo và storage events | Không có stale check/lock business đã nối | BLOCKED | Không tạo task khi render/poll; không tuyên bố đồng bộ thật |
| Session/CSRF/role | Core/Auth, public/api/auth.php | API Auth có thật | REUSE nguồn hiện có | Không đổi guard/quyền; E2E thật chưa chạy |

Đã đọc skill FE/Integration/BE, ownership/handover, frontend-conventions, transport-auth, pending-decisions và phần service-contract liên quan; đối chiếu API.md, schema Tables và danh sách Procedures. Không tìm thấy tài liệu Service Lifecycle trong checkout. Contract service vẫn PROPOSED/NOT_IMPLEMENTED; không suy endpoint từ tên action. Không kết nối DB live, đọc credential hoặc thực thi SQL.

## B. Implementation Summary

| Hạng mục | Trạng thái | File | Ghi chú |
| --- | --- | --- | --- |
| Điều hướng Phân công | IMPLEMENTED | MenuVanHanh.php, KhungVanHanh.php | `index.php?trang=le-tan-lich-dat&tab=assignments`; route VT02 cũ giữ guard |
| Dịch vụ và giao dịch cũ | PRESERVED | MenuVanHanh.php | Nhóm Giao dịch dịch vụ chứa Dịch vụ/Thanh toán/POS/Đơn hàng; link services cũ vẫn mở renderer appointments |
| Shell laptop/Inter | IMPLEMENTED | KhungVanHanh.php, ReceptionAssignment.css | Tái dùng ReceptionOverview.css cho shell; không thay file baseline |
| 3 KPI | IMPLEMENTED PRESENTATION | ReceptionAssignment.js | Derived khi có snapshot; thiếu nguồn thì —/—, không giả 0 |
| Timeline/workload/trạng thái | IMPLEMENTED PRESENTATION | ReceptionAssignment.js/CSS | 08–20, ngoài ca xám, workload không giấu >100%, overlap có lane; lọc không đổi KPI |
| Panel/ngày/tooltip | IMPLEMENTED | ReceptionAssignment.js/CSS | Một panel, click lại/Escape/X đóng, focus trở về nguồn, tooltip 400ms, ngày VN |
| Đổi người/đổi task | PREVIEW ONLY | fits/candidates/panel | Sơ bộ nhánh/role/active/kỹ năng/ca/overlap/quá giờ; swap xét cả hai chiều và giữ giờ. Confirm disabled |
| Hoán đổi ca | BLOCKED | panel employee | Luôn có nút native disabled; không có dữ liệu/transaction để cung cấp đối tác hợp lệ |
| Vệ sinh chung timeline | PRESENTATION ONLY | rows/panel/KPI | Renderer nhận loại cleaning; chỉ fixture QA cung cấp. Runtime không tự tạo/hoàn thành vệ sinh |
| Backend integration | BLOCKED | Không thêm endpoint | Không phát minh hợp đồng, không workaround storage |

`snapshot` là presentation model nội bộ được mount trong harness; **không phải hợp đồng API đã duyệt**. Bootstrap ứng dụng gọi mount không có snapshot. Fixture không được import, nhúng hay bật bằng query trên runtime. Không có endpoint read/write mới.

## C. API Integration

| Chức năng | API sử dụng | Kết quả |
| --- | --- | --- |
| Session/đăng xuất/menu hồ sơ | Auth/helper sẵn có ở layout/LeTan | Bảo toàn source, không thực hiện logout hay Auth E2E |
| Đọc ca/NV/task/KPI | Không có trong checkout | BLOCKED; không phát request tới URL giả |
| Đổi người, swap task | Không có trong checkout | BLOCKED; không request ghi |
| Swap ca theo ngày | Không có trong checkout | BLOCKED |
| Phân công/xác nhận vệ sinh | Không có trong checkout | BLOCKED |
| Đồng bộ VT02/VT03/phòng | Không có business API chung | BLOCKED |

Method/payload/envelope/CSRF/branch scope/locking/replay cho các API thiếu chưa thể xác minh. Thẩm quyền backend không được thay bằng candidates/fits phía client.

## D. Database Impact

Không đổi schema, bảng/cột/ENUM/PK/FK/index/constraint, trigger/procedure/function, migration hay file SQL. Không seed/reset/xóa lịch sử. Không thực hiện thao tác ghi nghiệp vụ hoặc dữ liệu ngoài nghiệp vụ; không kết nối database. Không dùng localStorage/sessionStorage làm persistence assignment. Database Freeze được giữ ở phạm vi thao tác đợt này; chưa so sánh metadata live.

## E. Test Results

Môi trường: Windows, PHP CLI 8.2.12, Node runtime có sẵn, Playwright + Chrome headless. Harness render **layout/menu/view PHP thật** với biến fixture, không chạy Auth/DB bootstrap. Một ca smoke nạp toàn bộ JS chung; các ca hình ảnh cô lập assignment. Browser timezone đặt America/Los_Angeles để kiểm ngày Việt Nam.

| Nhóm kiểm thử | PASS | FAIL | BLOCKED | NOT RUN |
| --- | ---: | ---: | ---: | ---: |
| Nhóm UI/smoke/layout/preview fixture tự động | 49 | 0 | 0 | 0 |
| Cú pháp: 4 PHP + 3 JS/CJS | 7 | 0 | 0 | 0 |
| BUS01–BUS17 trên API thật | 0 | 0 | 17 | 0 |
| CL01–CL12 trên vòng đời thật | 0 | 0 | 12 | 0 |
| Đối chiếu metadata schema live | 0 | 0 | 0 | 1 |
| Auth/role/CSRF/nhánh E2E thật | 0 | 0 | 0 | 1 |
| Browser zoom thực 125%,150% | 0 | 0 | 0 | 2 |

49 nhóm là số record PASS của harness, **không phải 49 tiêu chí production hoàn tất**. Chi tiết máy đọc được: [ui-results.json](ui-results.json). Kết quả source/fixture không thay thế kiểm thử ghi, transaction/rollback, stale data, atomicity, tự động phân công, branch access hay đồng bộ thật.

Đã kiểm viewport 1920×1080,1440×900,1366×768,1280×720,1024×768 và viewport tương đương vùng CSS ở zoom (1093×614,911×512). Hai viewport cuối chỉ mô phỏng diện tích, không phải bằng chứng browser zoom thực. Mỗi viewport chạy panel đóng, chi tiết task, đổi người, swap task. Bốn hàng không phải cuộn dọc timeline ở các viewport laptop ≥1280×720; panel hẹp cho cuộn ngang có cột NV sticky. Nhân viên, vệ sinh, completed và danh sách dài kiểm ở1366. Không có ca panel swap ca/nhân viên có action khả dụng do chức năng BLOCKED; không cưỡng ép enabled để chụp ảnh.

Hành vi kiểm được: KPI-derived 3/4,3/11,0/0 từ fixture; scope/capability/ca/overlap/quá giờ; chiều đổi ngược với thời lượng khác; ngày đầy đủ/mốc nửa đêm VN; lọc không đổi KPI; hover giữ weight/size/border; delayed tooltip; Enter/Escape và restore focus; state tokens; reduced-motion; workload >100%; overlap lanes; text escaping; danh sách cuộn riêng/footer thấy; Inter load. Đây không phải audit WCAG/font glyph toàn diện.

Chạy lại: dùng PHP CLI tại `C:/xampp/php/php.exe`; chạy `check-ui.cjs` bằng Node runtime có sẵn (đường dẫn dependency hiện được ghi trong script). Server test bind localhost ephemeral, chỉ phục vụ HTML fixture và public JS/CSS/font; không expose Config/database hay tạo server production. Test không ghi DB và không thực hiện gửi thông báo.

`git diff --check` trên hai file source chung PASS; diff database/Auth/API/controller/model trống. Đã phát hiện và sửa hai lỗi layout trong kiểm thử: animation translate gây tràn trang tạm thời; min-height hàng gây cuộn ở1280×720. Đã chạy lại toàn bộ harness sau sửa.

## F. Blockers

| Yêu cầu chưa đáp ứng | Nguyên nhân/source | Rủi ro nếu giả lập | Đề xuất / quyết định cần Minh |
| --- | --- | --- | --- |
| Data thật và phân công ban đầu | Chỉ API Auth, không booking Services | UI sai người/lịch/ca | Cung cấp package/checkout backend hiện có để audit; không tự switch |
| Đổi người và swap task thực | Chưa có server validation/atomic batch | Ghi một nửa, stale schedule | Owner Minh xác nhận contract/implementation scoped nhánh, transaction/lock/replay trên schema có sẵn |
| Swap ca ngày và default preservation | Không có nguồn/persistence ca | Đổi sai các ngày/default | Xác minh nguồn ca hiện có ngoài checkout; nếu không có thì giữ BLOCKED dưới freeze |
| Auto cleaning và completion | Không task độc lập/người/start/end; demo cleaning storage | Mất lịch sử lưu trú, phòng sẵn sàng sai | Xác minh backend/storage hợp lệ hiện có; nếu không có thì giữ BLOCKED, không thêm bảng |
| Room lifecycle/bàn giao trễ | Không Service Lifecycle/contract runtime | Vệ sinh khi thú còn dùng phòng, tính phí sai | Owner cung cấp contract, quyền VT03 và event giải phóng phòng; không tự thêm phí/trạng thái |
| Excel/editor/mốc | Workbook thiếu | Sai tiến độ/owner | Cung cấp workbook chuẩn để xác minh, giữ reference hiện hành |
| Nghiệm thu E2E/zoom thật | Chưa có phiên thật/môi trường business an toàn | Đánh giá quá mức bằng fixture | Chạy khi có dependency; zoom thực và review Minh vẫn cần thực hiện |

Các quyết định thiếu dữ liệu/API không được suy ra từ quyết định UI đã duyệt. Không cần thay schema chỉ để hoàn thành ảnh mẫu.

## G. UI Review

Tất cả ảnh bên dưới là viewport **1366×768 đầy đủ**, không cắt header/sidebar/cuối timeline. Header ghi **UI fixture**. Không chứng minh dữ liệu production hoặc thao tác đã lưu.

| Yêu cầu ảnh | Bằng chứng / giới hạn |
| --- | --- |
| Runtime thiếu nguồn | [production-unconnected-1366.png](production-unconnected-1366.png): bootstrap assignment không snapshot trong shell test; không phải phiên Auth thật |
| Timeline mặc định | [01-timeline-fixture-1366.png](01-timeline-fixture-1366.png) |
| Công việc đang thực hiện | [02-running-detail-fixture-1366.png](02-running-detail-fixture-1366.png) |
| Công việc hoàn thành | [03-completed-detail-fixture-1366.png](03-completed-detail-fixture-1366.png) |
| Nhân viên có nút disabled | [04-employee-disabled-fixture-1366.png](04-employee-disabled-fixture-1366.png) |
| Công việc được phân công | [05-assigned-detail-fixture-1366.png](05-assigned-detail-fixture-1366.png) |
| Đổi người preview | [06-reassign-preview-fixture-1366.png](06-reassign-preview-fixture-1366.png) |
| Swap công việc preview | [07-swap-preview-fixture-1366.png](07-swap-preview-fixture-1366.png) |
| Công việc vệ sinh | [08-cleaning-detail-fixture-1366.png](08-cleaning-detail-fixture-1366.png) |
| Sau hoàn thành vệ sinh | [09-cleaning-completed-fixture-1366.png](09-cleaning-completed-fixture-1366.png): snapshot QA khác, không gọi complete và không đổi phòng |
| Nhân viên có nút swap ca khả dụng / panel swap ca | BLOCKED; không có API/persistence để hiện khả dụng hợp lệ |

## H. Skill & Learn

- [assignment-principles.md](../../docs/frontend/assignment-principles.md): 43 nguyên tắc Visual/Interaction/Scheduling/Engineering, mỗi nguyên tắc có mục đích, quy tắc, ví dụ đúng/sai và tiêu chí kiểm.
- [vt02-assignment-learn.md](../../docs/integration/vt02-assignment-learn.md): yêu cầu, 14 quyết định Minh, phương án loại bỏ, source/functions, phần bảo toàn, blocker và bài học kiểm layout thực.
- Skill FE/Integration và learn reference hiện hữu được bổ sung đường dẫn vào tài liệu này bằng script cập nhật có giới hạn trong task; không thay quy tắc nền hay hợp đồng đang PENDING.
- Chỉ sau dependency backend, E2E/zoom thực và review Minh mới xem xét nâng trạng thái toàn tính năng.
