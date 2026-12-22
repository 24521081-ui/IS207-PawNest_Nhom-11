# VT02 workspace refinement — Source Audit

Ngày 20/12/2026. Trạng thái **BLOCKED** đối với implementation nghiệp vụ; audit đã thực hiện. Không READY_FOR_REVIEW, không APPROVED. Yêu cầu thiết kế Minh cung cấp trong phiên là DESIGN_APPROVED; trạng thái review cũ trong `docs/frontend/reception-design-system.md` là lịch sử của đợt trước, không phải chứng nhận implementation mới.

## A. Environment

- Branch `fe/my`, HEAD `acc30858afeb4c64d0457dd70137ee43ee288e88`.
- Trước task: 21 tracked files đã sửa và nhiều untracked files, gồm `LeTan.js`, layout, menu, Tổng quan, ReceptionDashboard, font và tài liệu bàn giao. Không ghi đè các file đó; không switch/reset/stash/commit/push/merge.
- PHP CLI 8.2.12. MySQL client thực tế là MariaDB 10.4.32; đây không phải bằng chứng phiên bản server đang kết nối. Không kết nối DB, không đọc credential.
- Sau task: chỉ bổ sung báo cáo này và reference bài học Integration cùng link từ skill. Không chỉnh source ứng dụng.
- Không có thư mục `tests`, `app/Services`, hoặc workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` trong checkout. Phân công dưới đây dùng reference team-ownership, chưa kiểm chứng hàng Excel trực tiếp.

## B. Source Audit / Mapping

Đã đọc ba SKILL.md, team-ownership, handover, pending-decisions, transport-auth, phần đầu service-contract; source và schema liên quan dưới đây. API index chỉ công bố Auth; `public/api` chỉ có `auth.php`; Controllers/Models chỉ có AuthController/TaiKhoan. Không tìm thấy backend nghiệp vụ booking để gọi lại.

| Function | Existing implementation | API/action | Database tham chiếu, chưa chứng nhận live | Role | Reusability / Impact / Decision |
| --- | --- | --- | --- | --- | --- |
| Tổng quan | `ReceptionDashboard.js`: render, petCount, receipts, schedule; `ReceptionOverview.css` | Không có API dashboard | Chưa có mapping truy vấn thu thật | VT02 theo router | Tái sử dụng trình bày; dữ liệu từ StaffDemo, chưa đạt dữ liệu thật. BLOCKED phần tích hợp |
| Lịch hẹn / lọc | `LeTan.js`: renderLeTanAppointments, leTanBookingPets | Không có API lịch | Dat_Lich.Ma_DL/Ma_CN/Trang_Thai; CT_Dat_DV.Bat_Dau_Du_Kien/Ket_Thuc_Du_Kien; CT_Dat_Phong.Nhan_Phong_Du_Kien/Tra_Phong_Du_Kien | VT02 | Hiện là bảng có phân trang; chưa có Calendar tuần/ngày/panel. EXTEND trình bày sau khi chốt nguồn |
| Tiếp nhận / bàn giao | `LeTan.js`: leTanReceivePet, leTanHandoverPet, saveLeTanData | Chỉ handler JS | Dat_Lich; PC_DV.Bat_Dau_Thuc_Te là bắt đầu dịch vụ, không mặc nhiên là giờ nhận thú; CT_Dat_Phong có giờ nhận/trả thực tế | VT02 trên UI; chưa có guard API nghiệp vụ | Hiện ghi localStorage và đổi trạng thái demo. BLOCKED bản production |
| Website đặt lịch / availability | `DatLich.js`: availableRooms, validSlots, submitBooking | Không có API booking/hold | CT_Dat_DV, PC_DV, Dich_Vu; CT_Dat_Phong | Màn khách | Slot tính bằng modulo ngày/nhánh/index, không đọc ca/chuyên môn/công suất/giữ chỗ. Không dùng làm availability thật. BLOCKED |
| Đổi lịch Grooming | Không thấy handler/service triển khai | Không có endpoint | Có thời gian dự kiến trên CT_Dat_DV, phân công PC_DV | Cần API VT02 scoped CN | Cột hiện hữu không chứng minh transaction/lock/replay/hold expiry. BLOCKED; không xây thuật toán riêng |
| Phụ thu | `LeTan.js`: leTanServiceQuote; demo fees | Không có API phụ thu | Phu_Thu_Dat_Lich.Ma_PT/Ma_DL/Ma_CT_DV/Loai_Phu_Thu/Noi_Dung/So_Tien/Trang_Thai | Owner Minh; cần contract quyền | Có loại Khác để cân nhắc, không cần ENUM mới. Chưa có giá/chấp thuận/idempotency production. BLOCKED |
| Hóa đơn | Demo invoice/transactions | Không có API invoice/payment | sp_lap_hoa_don_dat_lich đọc chi tiết hoàn thành, chặn phụ thu Chờ Xác Nhận, đưa phụ thu vào hóa đơn | Không mở rộng VT02 | Tái sử dụng nghiệp vụ sau xác nhận contract; không tính doanh thu mới. BLOCKED |
| Giữ phòng | SQL sp_xac_nhan_dat_phong đọc khóa/chặn overlap | Chưa có endpoint caller | CT_Dat_Phong + CT_TC_Dat_Phong | Cần guard server | Có cơ chế SQL phòng, không chứng minh an toàn Grooming. Không chạy/sửa procedure |
| Chưa xem / thông báo | KhungVanHanh.php thông báo chưa kết nối | Không có read-state API | Chưa xác minh nguồn read state bền vững | Theo người dùng | BLOCKED; không thêm cột hoặc localStorage thay thế |
| Auth / route | public/index.php; public/api/auth.php; Core/Auth | Auth API có thật | Tai_Khoan và role/nhánh hiện hữu | Router requireRole, kiểm Ma_CN | REUSE guard; không suy quyền ghi nghiệp vụ từ menu |

Phân công theo reference: booking/cọc/tiếp nhận/phụ thu các hàng 25–28,32–36,43–47,52–55: FE Định; BE Minh; Lương hỗ trợ Auth/chủ thú/NV. Dashboard hàng 56–61: Định dashboard tổng, Mỹ dashboard chi nhánh; Minh nguồn đối soát. Cần workbook để xác minh chính xác F24–F27, deadline và nghiệm thu; không tự quy đổi mã F thành hàng Excel. Editor đợt audit: agent chỉ sửa tài liệu mới và link skill; editor source chung chưa thay đổi.

## C. Implementation Summary

Hoàn thành source audit và ghi dependency. Không triển khai Calendar mới hoặc thao tác ghi mới trong đợt này: nguồn demo mâu thuẫn yêu cầu dữ liệu thật và tái sử dụng availability. Theo chỉ thị cuối của Minh, dừng phần ảnh hưởng để báo cáo và chờ xác nhận. Các phần độc lập đã làm: kiểm source, đối chiếu schema, kiểm syntax, bài học và báo cáo. UI thiết kế hiện có được bảo toàn; không coi đó là kết quả triển khai của task này.

## D–E. Changed Files / Reusability

| File | Thay đổi / lý do / ảnh hưởng |
| --- | --- |
| docs/integration/vt02-workspace-audit.md | Mapping, blocker, kết quả thực chạy và kế hoạch nối tiếp; chỉ tài liệu |
| .agents/skills/pawnest-integration/references/vt02-schema-freeze-learn.md | Bài học kiểm chứng từ audit, không tuyên bố đã triển khai |
| .agents/skills/pawnest-integration/SKILL.md | Link reference theo tình huống VT02; không thay policy |

Component dùng lại tiềm năng: layout/menu/font/token Inter, pet-count projection, phân trang và lọc. Kết quả hiện tại: đã xác định vị trí, chưa kết nối API thật; bảng mapping ghi rõ REUSE/EXTEND/BLOCKED. Không tạo Service/Model mới vì cách hiển thị.

## F. Database Freeze

Chỉ đọc `01_Tables.sql` và các đoạn `04_Procedures.sql`; không thực thi SQL. Không tạo bảng/cột/index/constraint/migration, không sửa ENUM/trigger/procedure/function/file SQL, không reset/seed hay ghi dữ liệu. Không chạy demo thao tác nghiệp vụ. Không so metadata live vì không kết nối server: TC41 live schema **NOT_RUN**, không tuyên bố tương đương schema live.

## G. Integration

Website khách: availability mô phỏng; VT02: state mô phỏng; Dịch vụ/Phòng/Thu ngân: chưa có API nghiệp vụ trong checkout. Các role khác giữ source hiện tại, regression runtime chưa chạy. Chưa có cơ sở chứng nhận đồng bộ, chống double booking, hoàn tác hay thu tiền đúng. Cần implementation backend hiện có từ Minh trước; không tự công bố endpoint mới để thay nguồn thiếu.

## H. Testing

5 kiểm tra syntax **PASS** thực chạy: Node --check LeTan.js, DatLich.js, ReceptionDashboard.js; PHP -l KhungVanHanh.php, public/index.php. Chỉ kiểm cú pháp, không chứng nhận behavior.

41 functional cases yêu cầu: TC01–TC40 **BLOCKED** cho nghiệm thu luồng production vì không có backend nghiệp vụ/môi trường test an toàn đã xác minh; TC41 **NOT_RUN** đối chiếu schema live. Không chạy write test, concurrency, payment, API booking, auth/scope E2E. Không báo PASS do đọc source.

## I. Visual Review

Không tạo screenshot trước/sau vì không sửa UI trong đợt audit. Ảnh có sẵn trong handover không phải bằng chứng kiểm thử lần này. Viewport 1200/1440, Calendar tuần/ngày/list/panel và các tình huống đổi lịch vẫn **NOT_RUN**.

## J. Skill & Learn

Reference bài học mới ghi bối cảnh, nguyên nhân, quyết định, phương án loại bỏ, source, rủi ro, kiểm thử và tái sử dụng. Không ghi race-condition prevention/idempotency như kết quả đã thực hiện.

## K. Pending Decisions — cần Minh xác nhận

1. Cung cấp đường dẫn checkout/branch/package backend booking đang được sử dụng, hoặc xác nhận checkout hiện tại là nguồn duy nhất và phê duyệt thiết kế contract nghiệp vụ còn thiếu trên schema hiện hữu. Không tự switch branch.
2. Cơ chế availability/hold/expiry/lock dùng chung website và VT02; ca làm/chuyên môn/công suất và khoảng đặt lịch thực tế. Chưa có implementation để tái sử dụng.
3. Mapping giờ nhận thú Grooming khác giờ bắt đầu dịch vụ; nhận trước và chờ Grooming, khả năng trông giữ. Không dùng PC_DV.Bat_Dau_Thuc_Te để giả lưu giờ tiếp nhận.
4. Giá/đơn vị/làm tròn/điều kiện phụ thu đổi lịch và trông giữ; có cho dùng loại Khác hiện hữu, cách chống lặp và khách đồng ý. Không dùng giá demo.
5. Policy giữ/giải phóng lịch đến trễ, hủy/mất cọc và audit giao dịch. Không tự thêm grace period hay hoàn cọc.
6. Workbook phân công, editor source chung và môi trường test an toàn đã có. Không tạo DB hoặc seed mới.

Sau xác nhận: hoàn thiện contract và endpoint dùng lại backend thật; nối projection dashboard/calendar; xử lý reschedule nguyên tử; kiểm scope/rollback/replay/race trên môi trường an toàn; cuối cùng review hình ảnh. Đây là thứ tự dependency đề xuất, chưa phải chứng nhận triển khai.

## Đợt triển khai Reception Workspace theo prompt mới, 20/12/2026

Minh đã cho phép triển khai các phần UI độc lập sau audit. Calendar Tuần/Ngày/Danh sách, group/booking panel, clipping, search/filter/warning và preview phương án đã có; Tổng quan giữ component nhưng hiển thị chưa kết nối/— thay số demo. Đây là thay đổi source sau đợt audit-only ở trên, không thay kết luận thiếu API/backend/ca/hold/fees/lifecycle. Báo cáo hiện tại, Skill/Learn, hash, ảnh trước/sau và test xem [Reception Workspace Refinement](../../handover/vt02-calendar/REPORT.md). Không thay database; business integration vẫn BLOCKED, không đồng nghĩa đã đồng bộ website/thu ngân hay được nghiệm thu toàn luồng.
