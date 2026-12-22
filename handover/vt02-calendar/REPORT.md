# VT02 Reception Workspace Refinement

Ngày 20/12/2026. **DESIGN_APPROVED theo prompt Minh; IMPLEMENTATION: PARTIALLY_IMPLEMENTED.** Calendar/panel/preview đã triển khai độc lập; dữ liệu thật và các thao tác nghiệp vụ vẫn **BLOCKED**. Không tự đánh dấu APPROVED hoặc READY_FOR_REVIEW toàn luồng.

## A. Environment

- Branch trước/sau: `fe/my`.
- HEAD trước/sau: `acc30858afeb4c64d0457dd70137ee43ee288e88`.
- [Git status trước](status-before.txt), [sau](status-after.txt). Checkout đã có nhiều modified/untracked, gồm sản phẩm assignment/dashboard và công việc khác; không coi toàn diff so HEAD là thay đổi của task này.
- Không checkout/reset/restore/stash/rebase/merge/commit/push/pull.
- PHP CLI 8.2.12; mysql client báo MariaDB 10.4.32. **Chưa xác minh phiên bản server live**, không kết nối DB/đọc credential.
- Kiểm thử Windows, Node runtime có sẵn, Playwright + Chrome headless. Harness PHP chỉ dựng shell/layout/view với dữ liệu thử, không chạy Auth bootstrap hay gọi DB. Browser timezone America/Los_Angeles để kiểm ngày Việt Nam.
- Editor source chung đợt này: Codex theo phạm vi Minh giao trong prompt. Review theo ownership: FE Định, Design System Mỹ + Định, BE booking/financial Minh, nhân sự/Auth Lương; không tự suy các thành viên khác đã ký duyệt.

## B. Source Audit

Đã đọc: ba Skill FE/Integration/BE, ownership/handover, frontend-conventions, transport-auth, pending-decisions, service-contract phần lookup/tài chính, API.md, báo cáo audit VT02 trước; `public/index.php`, `KhungVanHanh.php`, `MenuVanHanh.php`, Views Tổng quan/Lịch đặt, ReceptionOverview/Dashboard/Assignment, LeTan/StaffDemo/DatLich/ThuNgan, các điểm cleaning trong AdminConsole, schema `01_Tables.sql` và các procedure liên quan. Không tìm thấy Service Lifecycle hoặc workbook Excel trong checkout. F24–F27 chưa thể đối chiếu chính xác mã/hàng/tiến độ; không tự quy mã F thành hàng.

Theo `team-ownership`: booking/cọc/tiếp nhận/chăm sóc/phụ thu hàng 25–28,32–36,43–47,52–55: FE Định, BE Minh, Lương hỗ trợ Auth/NV. Dashboard hàng 56–61: Định dashboard tổng, Mỹ dashboard CN, Minh nguồn đối soát. Design System hàng2–3 Mỹ + Định. Deadline/hàng cụ thể cần workbook chuẩn.

| Function | Existing implementation | API | Database tham chiếu | Role | Reusability / Impact / Decision |
| --- | --- | --- | --- | --- | --- |
| Entry/layout/menu | public/index.php → KhungVanHanh.php/MenuVanHanh.php | Route VT02 hiện hữu | Auth session/chi nhánh | VT02 | REUSE guard và shell; thêm điều kiện Calendar trong layout, không đổi router |
| Tổng quan | ReceptionDashboard.render, renderLeTanDashboard | Không có API dashboard | Chưa có truy vấn revenue/audit/serving thật | VT02 | EXTEND trạng thái thiếu nguồn; bỏ việc coi StaffDemo là dữ liệu live, giữ component đã duyệt |
| Calendar | LeTan.renderLeTanAppointments chỉ là bảng lịch | Không read API booking | Dat_Lich, CT_Dat_DV giờ dự kiến, CT_Dat_Phong giờ nhận/trả | VT02 | EXTEND presentation mới; services và fees giữ bảng cũ |
| Group/panel/Ngày/Danh sách | Chưa có | Không endpoint detail riêng | Booking ID/chi tiết thú | VT02 | EXTEND UI; dữ liệu runtime chưa kết nối |
| Tiếp nhận/bàn giao | leTanReceivePet/leTanHandoverPet/saveLeTanData | Handler JS + localStorage, không API | PC_DV.Bat_Dau_Thuc_Te là bắt đầu DV, không là giờ nhận; CT_Dat_Phong có Nhan_Phong_Thuc_Te/Tra_Phong_Thuc_Te | VT02 | BLOCKED tích hợp; không gọi handler demo từ Calendar mới |
| Website availability | DatLich.validSlots/availableRooms/submitBooking | Không booking/availability/hold API | CT_Dat_DV, PC_DV, Dich_Vu, CT_Dat_Phong | Khách | BLOCKED dùng thật: slot/room lọc modulo ngày/nhánh; không đủ ca/chuyên môn/công suất/hold |
| Ca/NV/phân công | Nhan_Vien; PC_DV có người thực hiện | Lookup service vẫn proposal, không implementation | Nhan_Vien.Ma_CN/Trang_Thai; PC_DV.Ma_NV_Thuc_Hien/Trang_Thai | VT02/VT03 | BLOCKED nguồn ca/availability chính thức; không tự xây thuật toán |
| Đổi lịch Grooming | Chưa có Service/API caller | Không endpoint reschedule | CT_Dat_DV.Bat_Dau_Du_Kien/Ket_Thuc_Du_Kien; PC_DV | VT02 scoped nhánh | BLOCKED transaction; chỉ renderer phương án do nguồn cấp, không tạo DTO/API mới |
| Shared hold/expiry/race | Chưa có Grooming reservation implementation | Không endpoint hold/recheck/replay | SP phòng có lock/overlap, không chứng minh Grooming | Web + VT02 | BLOCKED; không dùng lịch đang thấy làm nguồn availability |
| Cọc/phụ thu | LeTanServiceQuote/demo fees | Không API phụ thu/cọc đã nối | Phu_Thu_Dat_Lich có Ma_DL/Ma_CT_DV/Loai_Phu_Thu/Trang_Thai; Thanh_Toan có request key/unique | Minh owner; VT02/Thu ngân consumer | BLOCKED; loại Khác là khả năng schema, không tự phê duyệt mapping/đơn giá |
| Hóa đơn/thu ngân | ThuNgan projections; routine invoice | Không invoice/payment business API | sp_lap_hoa_don_dat_lich, Hoa_Don/CTHD/Thanh_Toan | Giữ quyền hiện có | REUSE thiết kế sau contract; không thêm form thanh toán Calendar, không đổi tiền cọc/doanh thu |
| Hủy/giải phóng | LeTan demo reject/cancel | Không booking cancellation API | Dat_Lich trạng thái/chi tiết/tài chính | VT02 theo action hợp lệ | BLOCKED; không tự grace period, hoàn/mất cọc hoặc xóa dữ liệu |
| Unread/thông báo | Thông báo header chưa nối | Không persistent read-state API | Chưa có nguồn read-state đã xác minh | Theo người dùng | BLOCKED persistence; chỉ render flag nguồn cấp, không mark tất cả khi mở group |
| Lifecycle/log | Demo timestamps/activities | Không nguồn event thật, thiếu Service Lifecycle | Nhat_Ky_Luu_Tru có phạm vi nhật ký chăm sóc, không thay audit booking | Các role theo guard | BLOCKED phần thiếu; không tạo log/phí/trạng thái phòng mới |
| Auth/P.api | Core/Auth, AuthController/TaiKhoan, public/api/auth.php, Chung.P.api | Auth API có code | Tai_Khoan/role/CN | Giữ nguyên | REUSE nền; không sửa quyền/CSRF hay tự công bố API nghiệp vụ |

Kết luận: không có backend nghiệp vụ booking để tái sử dụng trực tiếp trong checkout này. Bảng SQL/cột trạng thái không đủ chứng minh transaction, concurrency, idempotency hoặc read tracking đã triển khai. Giữ phần bị ảnh hưởng tại BLOCKED, không sửa database để vượt blocker.

## C. Implementation Summary

| Hạng mục | Trạng thái | Hành vi |
| --- | --- | --- |
| Design System/header/sidebar | IMPLEMENTED | Inter/token/shell cũ; đúng5 menu theo prompt mới; Dịch vụ trở lại nhóm chính, Phân công giữ link trong nhóm dịch vụ |
| Calendar Tuần | IMPLEMENTED PRESENTATION | Gom nhóm booking ID duy nhất; In/Out pending/total, ẩn hướng có total0, giữ lịch sử đã xử lý; không đổi giờ gốc |
| Calendar Ngày/Danh sách | IMPLEMENTED PRESENTATION | Ngày xem từng sự kiện trong ngày; Danh sách trong tuần, không giới hạn13 dòng; cuộn nội bộ |
| Toolbar/tìm kiếm/lọc | IMPLEMENTED | Hôm nay giữ view, trước/sau theo ngày/tuần, date picker, search tên/phone/pet/ID, lọc dịch vụ/hướng/cảnh báo |
| Panel | IMPLEMENTED | Group → booking → phương án trong một aside; giữ column width/canvas, chỉ cắt viewport; selected group tự cuộn vào vùng nhìn thấy; Escape/X và back |
| Detail | IMPLEMENTED PRESENTATION | Tên/phone, giờ dự kiến riêng, trạng thái, mọi thú/dịch vụ/NV/phòng/cọc nếu nguồn có; Chưa phân công khi thiếu tên |
| Cảnh báo | IMPLEMENTED PRESENTATION | Tính trễ/quá giờ theo timestamp đầy đủ; không tự hủy/hoàn thành/phí; không giả ca hoặc grace period |
| Unread | PRESENTATION ONLY | Flag nguồn cấp; mở group/detail không tự xác nhận read khi không có API; persistence BLOCKED |
| Grooming rescheduling | PREVIEW ONLY | Chỉ Grooming độc lập chưa tiếp nhận; render alternatives/quote từ nguồn, không tự sinh slot/thời lượng/phí; radio1slot, return/stay, giữ thú qua ngày disabled; confirm chưa nối luôn disabled |
| Tổng quan | PARTIAL | Giữ bố cục/section và link hợp lệ; — và thông báo thiếu nguồn; không đưa số demo thành dữ liệu thật. Chart/log/revenue live BLOCKED |
| Tiếp nhận/đổi lịch/hủy/giữ chỗ/phí/bàn giao | BLOCKED | Không thêm request ghi hoặc gọi handler localStorage để giả nghiệp vụ |
| Website/cross-role synchronization | BLOCKED | Không có nguồn chung authoritative; không đổi source web/role khác |

`ReceptionCalendar.mount({snapshot})` là mô hình trình bày nội bộ, **không phải HTTP DTO hay API contract được duyệt**. Runtime bootstrap không truyền snapshot; toàn bộ fixture ở `handover/vt02-calendar/`, không được import từ public source/layout. Mức50.000/90.000 trong ảnh là quote fixture có nhãn, không đơn giá production. Thời lượng alternatives cố ý khác nhau để tránh giả định hai giờ cố định.

Nhóm60 phút là cấu hình presentation ban đầu; hỗ trợ30/60/120, cần đối chiếu mật độ dữ liệu thật trước nghiệm thu. Date picker không tự áp booking horizon từ những slot đã tải; ngày chưa có alternatives thì báo chưa có phương án, không kết luận availability thật. Chỉ source chung sau này mới được quyết định phạm vi/slot hợp lệ.

## D. Changed Files

| File | Thay đổi | Lý do | Phạm vi |
| --- | --- | --- | --- |
| app/Views/layouts/KhungVanHanh.php | Gate Calendar, nạp shell/CSS/JS riêng, require view; giữ services/assignments/rooms và queue=fees | Dùng route/guard cũ | VT02 default lịch |
| app/Views/Components/MenuVanHanh.php | Primary Dịch vụ; Phân công trong nhóm dịch vụ | Prompt mới yêu cầu5 nhóm | Menu VT02; giữ URL |
| app/Views/VanHanh/TongQuan.php | Overview dùng view thiếu nguồn, billing vẫn staff-app cũ | Không trình bày demo là live | Chỉ tab overview |
| app/Views/VanHanh/TongQuanNguon.php | View mới dùng approved components + trạng thái chưa kết nối | Nguồn revenue/chart/log thiếu | Tổng quan VT02 |
| app/Views/VanHanh/LichDat/Calendar.php | Root view mới | Tách renderer cũ | Calendar |
| public/js/ReceptionCalendar.js | Projection/group/panel/date/filter/tooltip/preview | Presentation độc lập, không ghi | Calendar |
| public/tainguyen/ReceptionCalendar.css | Layout/grid/cột sticky/clipping/panel/state/responsive | Bám mẫu, không scale toàn trang | Selector Calendar |
| docs/frontend/reception-design-system.md | Trạng thái design theo prompt mới, phạm vi shell và44 skill UI/kỹ thuật áp dụng | Chuẩn hóa reference hiện hữu | Tài liệu |
| docs/integration/vt02-workspace-audit.md | Link cập nhật kết quả triển khai sau audit cũ | Giữ lịch sử và trạng thái hiện tại | Tài liệu |
| .agents/skills/pawnest-fe/SKILL.md, pawnest-integration/SKILL.md, reference vt02-schema-freeze-learn.md | Link/bài học Calendar, bảo toàn phần cũ | Không tạo skill trùng | Hướng dẫn |
| handover/vt02-calendar/ | Harness/fixture/ảnh/hash/status/report | Bằng chứng, không production | QA |
| handover/vt02-assignment/check-ui.cjs | Sửa đúng1 assertion về default lịch nay là Calendar theo prompt mới | Hồi quy test phải phản ánh scope mới; không đổi assertion UI Assignment | QA hồi quy |

Đã đối chiếu baseline hash của các source quan trọng: **chỉ3 PHP hiện hữu đầu bảng đổi**. LeTan/DatLich/ThuNgan/ReceptionDashboard/ReceptionAssignment/ReceptionOverview.css, database/Core/Auth/API/Controllers/Models được giữ nguyên. Worktree bẩn có trước không bị ghi đè. Xem [hash-verification.json](hash-verification.json).

## E. Reusability Report

| Function | Existing component | Reuse method | Result |
| --- | --- | --- | --- |
| Shell/Inter/menu | KhungVanHanh, MenuVanHanh, ReceptionOverview.css/font local | Cùng PHP layout/conditional classes | PASS UI fixture; không thay role khác |
| Overview | reception-priority/tasks/operations sections | Cùng class/component structure, chưa biết thì — | Không giả chart/log/revenue |
| Services/fees/billing | LeTan renderer hiện có | Giữ URL/tab=services/queue=fees và billing | Giữ implementation, chưa chứng nhận API thật |
| Assignment | PhanCong/ReceptionAssignment | Không sửa source, giữ secondary link |49 nhóm regression fixture PASS |
| Customer booking controls | DatLich/partial hiện có | Audit và chỉ tái dùng native input/date interaction thích hợp | Không tái dùng validSlots mô phỏng làm availability thật |
| Network/Auth | P.api/guard/router | Giữ nền để nối sau khi contract có | Không thêm endpoint giả hoặc Service/Model mới |
| Timeline projection | Booking ID/timestamp gốc | Group presentation, không update booking model | Giữ actual11:05 và3pet/1booking đúng nghĩa |

## F. Database Freeze Verification

**Không thay đổi database trong task này.** Không CREATE/ALTER/DROP/TRUNCATE, bảng/cột/schema/ENUM/constraint/index, trigger/procedure/function, migration, SQL file, seed/reset hoặc ghi đè dữ liệu. Không SQL thủ công, không test ghi database đang dùng. Không dùng browser storage/file JSON làm persistence nghiệp vụ. Fixture JSON/JS chỉ là input kiểm UI biệt lập và không được dùng làm dữ liệu ứng dụng.

File hash mọi file `database/` trong baseline trước/sau bằng nhau; các file Auth/API và web booking cũng được đối chiếu. Đây là bằng chứng **file**, không phải metadata live. TC41 metadata live NOT_RUN vì chưa kết nối server; không tuyên bố live schema tương đương.

## G. Integration Report

| Consumer | Kết quả |
| --- | --- |
| Website khách hàng | Không sửa source; availability modulo vẫn không phải nguồn thật; sync/hold/reservation BLOCKED |
| VT02 | Calendar UI có, source thật thiếu; tiếp nhận/hủy/đổi lịch không bật ghi giả |
| Tổng quan | Component giữ, dữ liệu chưa có không hiển thị demo như live; cùng nguồn Calendar còn BLOCKED |
| Dịch vụ | Services/fees/chi tiết cũ giữ; không thiết kế lại, không gọi mutation demo từ Calendar |
| Phòng lưu trú | Giữ room map URL/source; không kéo dài lịch trả phòng, không tự vệ sinh hay thêm trạng thái |
| Thu ngân | Giữ billing/payment source/quyền; không đưa thanh toán vào Calendar, không thay cọc hoặc ghi phí/doanh thu |
| VT03/role khác | Không sửa source/guard; smoke/hash không thay thế Auth/cross-role E2E |

Không xác minh được endpoint/method/payload/session/CSRF/status/branch lock cho booking vì implementation thiếu. Không tạo contract mới từ tên action. Các policy Minh đã chốt trong prompt (giữ cọc khi đổi lịch, không ưu tiên khách trễ, không áp cho Lưu trú/Kết hợp) được ghi làm điều kiện tích hợp; không giả đã thực thi server.

## H. Testing Report

| Nhóm | PASS | FAIL | BLOCKED | NOT_RUN |
| --- | ---: | ---: | ---: | ---: |
| Calendar UI/smoke/preview fixture |50|0|0|0|
| Assignment regression fixture |49|0|0|0|
| Syntax6 PHP +6 JS/CJS |12|0|0|0|
| Demo server smoke group/detail/reschedule |1|0|0|0|
| TC01–TC40: nghiệm thu dữ liệu/luồng production |0|0|40|0|
| TC41: metadata DB live |0|0|0|1|
| Browser zoom thực125%/150% |0|0|0|2|

Số record PASS có chi tiết trong [ui-results.json](ui-results.json); kết quả regression tại [assignment/ui-results.json](../vt02-assignment/ui-results.json).50/49 là nhóm assertion chạy trên fixture, **không phải50/49 chức năng nghiệp vụ đã tích hợp**. TC03–07 và các ràng buộc trình bày củaTC16/30/31/32 có bằng chứng UI, nhưng tiêu chí production end-to-end vẫn không đủ nguồn để chứng nhận. SQL injection/transaction/idempotency/HTTP error/CSRF/role/branch server không được đánh PASS từ source read.

Kiểm5 viewport1920×1080,1440×900,1366×768,1280×720,1024×768; thêm1093×614 và911×512 mô phỏng diện tích CSS ở zoom. Hai viewport thêm **không phải browser zoom thực**. Mỗi viewport kiểm Tuần đóng/group panel/booking panel/reschedule panel; canvas width không đổi, selected group còn nhìn thấy, footer/legend trong viewport. Day/list/group dài kiểm1366. Skeleton/no-source và overview no-source có ảnh.

Đã chạy: unique booking/pending ratios, multi-pet details,11:00/11:05 grouping, variable slot duration/quote, phương án ngoài3ngày/tuần kế, giữ thú qua ngày bị khóa, không hardcode slot khi thiếu source, view/Hôm nay, search/filter, clipping/reveal, warning giờ VN/nửa đêm, escaped text, invalid model, cancelled history, stay/combined không vào Grooming editor, tooltip425ms/suppression, hover stability, long group scroll, compact editor, reduced-motion và Inter. Chrome CDP xác nhận Inter thực sự render tên khách có dấu: [rendered-fonts.json](rendered-fonts.json); không phải audit glyph/WCAG toàn diện.

Không có request ghi trong harness, không lỗi JavaScript. Các nút tiếp nhận/hủy không giả API; confirm đổi lịch disabled cả sau khách tick đồng ý. Không có screenshot “đổi lịch thành công” vì chưa có commit nghiệp vụ hợp lệ.

Demo local đã được kiểm bằng `check-demo.cjs`: mở group09:00, chi tiết B0 và preview reschedule, confirm disabled, header UI fixture, không lỗi JavaScript. Demo không ghi database. Lệnh tự mở browser bị automatic approval review không thực hiện vì bộ duyệt gặp giới hạn sử dụng; đây là lỗi bộ duyệt, không phải kết luận hành động không an toàn. Không dùng cách khác để vượt approval; đường dẫn demo được cung cấp để Minh tự mở.

Các lỗi đã tìm/sửa: helper SVG ban đầu thiếu path element nên icon không vẽ (kiểm screenshot và thêm assertion path); editor quá nhiều khoảng cách làm title phải cuộn ở1366 (bỏ back trùng, giảm spacing nhóm, giữ content thật); assertion regression cũ đòi default bảng lịch mâu thuẫn yêu cầu Calendar mới (đổi expectation, không đổi source Assignment); test locator Quay lại phải phân biệt glyph/accessible name. Đã chạy lại sau sửa. Không còn lỗi trong nhóm fixture đã chạy, không kết luận production không lỗi.

Chạy lại `handover/vt02-calendar/check-ui.cjs` bằng Node runtime có sẵn. PHP CLI `C:/xampp/php/php.exe`, Playwright path được ghi trong script. Server test bind localhost ephemeral, không expose Config/database. `save-before.cjs` chỉ dùng trước thay đổi; không chạy lại sau vì sẽ ghi đè bản HTML baseline QA. Không cần npm install, seed, server production hoặc secret.

## I. Visual Review

Ảnh1366×768 đầy đủ, không cắt header/sidebar/cuối workspace. Ảnh fixture có nhãn **UI fixture** trên header; trước là QA shell dùng source demo cũ, không là dữ liệu live. Có thêm ảnh trước ở5viewport và ảnh Tuần/group sau ở7viewport trong thư mục này.

| Màn | Trước | Sau / giới hạn |
| --- | --- | --- |
| Tổng quan | [before-overview-1366.png](before-overview-1366.png) | [overview-unconnected-1366.png](overview-unconnected-1366.png), live data BLOCKED |
| Calendar tuần | [before-calendar-1366.png](before-calendar-1366.png) | [01-week-fixture-1366.png](01-week-fixture-1366.png) |
| Group panel | Chưa có | [02-group-fixture-1366.png](02-group-fixture-1366.png) |
| Chi tiết/khách đến trễ | Chưa có panel Calendar | [03-late-booking-fixture-1366.png](03-late-booking-fixture-1366.png) |
| Phương án cùng ngày/phụ phí | Chưa có | [04-reschedule-preview-fixture-1366.png](04-reschedule-preview-fixture-1366.png), preview không commit |
| Gửi thú cưng | Chưa có | [05-holding-preview-fixture-1366.png](05-holding-preview-fixture-1366.png), chỉ lựa chọn UI |
| Ngày khác | Chưa có | [06-nextday-preview-fixture-1366.png](06-nextday-preview-fixture-1366.png) |
| Calendar ngày | Bảng lịch cũ | [07-day-fixture-1366.png](07-day-fixture-1366.png) |
| Chi tiết trong ngày | Chưa có | [08-day-detail-fixture-1366.png](08-day-detail-fixture-1366.png) |
| Calendar danh sách | Bảng lịch cũ | [09-list-fixture-1366.png](09-list-fixture-1366.png) |
| Runtime thiếu nguồn | Bảng demo cũ | [runtime-unconnected-1366.png](runtime-unconnected-1366.png) |
| Website giữ chỗ trước / commit / hủy thật | Chưa có API | BLOCKED, không dựng ảnh thành công giả |

## J. Skill & Learn

Reference FE hiện hữu [reception-design-system.md](../../docs/frontend/reception-design-system.md) được cập nhật phạm vi Calendar,44 skill UI/kỹ thuật và cách áp dụng/kiểm. Link từ Skill FE/Integration và bài học nguồn freeze hiện hữu; không tạo Skill trùng hoặc đổi contract pending.

Learn của đợt này:

- **Bối cảnh:** Minh khóa thiết kế Reception, giữ DB và dữ liệu thật; Calendar bổ sung cho UI Assignment đã làm.
- **Vấn đề:** bảng lịch và dashboard demo trông như nguồn vận hành; source chưa có booking/availability/hold API. Rename menu đơn thuần có thể làm mất services/fees/assignment.
- **Nguyên nhân:** FE projection/SQL schema không phải implementation backend đã nối; ca/giữ chỗ/lifecycle chưa được cung cấp ở checkout.
- **Quyết định thiết kế:** giữ5menu, Dịch vụ nhóm chính; Calendar riêng trên route guard cũ; cột không co khi panel mở; —/unconnected thay số demo ở Tổng quan; group theo booking, không theo pet.
- **Lý do:** hoàn thành UI độc lập trong khi giữ Single Source of Truth và khả năng review trung thực.
- **Phương án loại bỏ:** dùng validSlots modulo làm availability, thuật toán scheduling riêng, localStorage cho đổi lịch/read state, hai request giữ/đổi để giả transaction, tạo bảng/cột mới, fees cố định, tiếp nhận/hoàn thành bằng JS, kéo thả nhóm lịch, vẽ donut/log giả khi source thiếu.
- **Cách triển khai:** conditional PHP shell, module Calendar scoped; clone view model QA, derive groups từ timestamp; panel nội bộ, alternatives chỉ nguồn cấp; không business write adapter.
- **File/function:** KhungVanHanh `$receptionCalendar`; MenuVanHanh; TongQuan/TongQuanNguon; ReceptionCalendar `mount/events/groups/grid/table/panel/editor/revealGroup/warning`; ReceptionCalendar.css; QA harness.
- **Rủi ro:** thiếu API/hold/lifecycle/fees/nhận-thực-tế/read persistence; source hiện hữu demo các module khác vẫn chưa được chứng nhận; grouping cần dữ liệu thật để điều chỉnh; chưa kiểm zoom thực/Auth E2E.
- **Kết quả kiểm thử:** bảng H, raw JSON/ảnh/hash; không chứng nhận race/idempotency bằng fixture.
- **Tái sử dụng:** giữ projection UI tách quyền server, phân biệt unknown/empty, group theo identity và chỉ clip viewport, lưu source baseline trước khi chạm worktree bẩn, kiểm SVG thật qua screenshot ngoài DOM count.

## K. Pending Decisions

**Không có thay đổi database cần duyệt trong phần đã làm.** Các phần sau cần Minh/owner cung cấp hoặc chốt trước khi nối business:

1. Checkout/package backend booking/availability/hold/lifecycle thực sự đang dùng; không tự switch branch. Xác nhận API read/dashboard/booking detail trước khi thay nguồn thiếu.
2. Cơ chế availability chung web+VT02: ca/chuyên môn/công suất/multi-pet, hold/expiry và transaction recheck; giữ tài nguyên cũ/mới nguyên tử, stale data/duplicate/rollback và thứ tự khóa. Không thêm schema để né thiếu source.
3. Lưu giờ tiếp nhận Grooming thực tế khác giờ bắt đầu, điều kiện trông giữ và hành vi khách quay lại; không lấy PC_DV.Bat_Dau_Thuc_Te làm giờ nhận giả.
4. Đơn giá/đơn vị/làm tròn/điều kiện phí đổi lịch và trông giữ; mapping loại Khác nếu phù hợp; idempotency/khách đồng ý/thu ngân. Mức tiền trong ảnh không phải giá chính thức.
5. Policy giữ/giải phóng lịch trễ, hủy do khách khác do chi nhánh, xử lý cọc đúng nguyên nhân. Không tự grace period hoặc hoàn cọc.
6. Nguồn unread theo người/booking, log/history thực và quyền từng action. Không tự thêm bảng hoặc cấp quyền VT02.
7. Workbook chuẩn để xác minh F24–F27/editor/deadline, môi trường test an toàn đã có, phiên E2E và kiểm zoom thực/review Minh.

Nếu cấu trúc hiện hữu không hỗ trợ các nghiệp vụ trên và không có cơ chế đã triển khai tương thích, giữ BLOCKED dưới Database Freeze. Không tự tiếp tục bằng workaround lưu trữ mới.
