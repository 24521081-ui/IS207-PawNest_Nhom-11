# Đặt lại đúng năm mật khẩu demo và kiểm thử Sidebar thật

22/12/2026 · PawNest-Integration `fe/my@acc3085` + local changes có trước. Minh cho phép rõ đổi mật khẩu của đúng test.vt02@pawnest.local đến test.vt06@pawnest.local sang giá trị đã cung cấp. Quyền này thay thế giới hạn không đổi mật khẩu của lượt kiểm tra trước, không mở rộng sang tài khoản khác.

## Thực hiện

CLI-only `reset-five.php` dùng Config/database.php hiện tại, xác nhận database paw_nest/cổng3307 trước ghi. Hash bằng `password_hash($password, PASSWORD_DEFAULT)` như register/reset của AuthController. Dùng `confirmedPassword` và `updateResetPassword` hiện có, không sửa Model, Controller, API hay Auth.

Transaction REPEATABLE READ khóa rows Tai_Khoan, require đúng5 email, role tương ứng, trạng thái Hoạt Động và ID đã có. Mỗi UPDATE so khớp ID/email/hash trước đó như model reset hiện hữu. Chỉ hash mật khẩu và timestamp cập nhật tự động của DB được phép khác; toàn bộ trường còn lại so bằng byte/value trong transaction. Không tạo tài khoản hoặc gán role/branch mới.

Kết quả COMMITTED: đúng5 tài khoản đổi mật khẩu, bcrypt qua PASSWORD_DEFAULT; **2 tài khoản ngoài phạm vi giữ nguyên toàn bộ row**. Đối chiếu tất cả **44 bảng base ngoài Tai_Khoan**, bằng count và SHA256 dữ liệu có thứ tự chuẩn hóa, không có khác biệt. Bao gồm Nhan_Vien, Vai_Tro và các bảng nghiệp vụ; không xuất dữ liệu nhạy cảm hoặc hash mật khẩu vào evidence. ID/vai trò/status/email/branch của targets giữ nguyên. [reset-five-results.json](reset-five-results.json).

## Tài khoản đã kiểm thử

Mật khẩu chung do Minh yêu cầu: `[REDACTED — cấp riêng ngoài Git]`.

| Role | Email | Chi nhánh | Sidebar |
|---|---|---|---|
| VT02 | test.vt02@pawnest.local | CN01 | 9 mục |
| VT03 | test.vt03@pawnest.local | CN01 | 6 mục |
| VT04 | test.vt04@pawnest.local | CN01 | 8 mục |
| VT05 | test.vt05@pawnest.local | CN01 | 16 mục |
| VT06 | test.vt06@pawnest.local | NULL — toàn hệ thống | 10 mục |

Tài khoản letan.demo@pawnest.local và tài khoản khách hàng ngoài5 targets **không bị cập nhật**.

## Kiểm thử localhost:8012

`five-role-live.cjs` dùng Edge headless và 5 browser contexts riêng. Mật khẩu nhận qua environment runtime, không đặt trong source runner. Thao tác modal login thật, không admin-preview, không intercept/mock API, không gán session hoặc role bằng JS.

Mỗi role: POST login200 → dashboard đúng role → me200 đúng ID/role/branch; refresh vẫn session200; click từng mục Sidebar, kiểm URL/active đúng một mục, Header/Sidebar/Footer mỗi loại một; không query preview. VT04 internal workspace dùng pushState nên kiểm route và active của same-document navigation, không yêu cầu response HTTP cho các click đó. Các navigation tải trang thật yêu cầu HTTP200.

Sau Sidebar: session vẫn cùng role; truy cập route role khác trả403; logout200; me401 sau logout. Ghi nhận pageerror và mọi business POST ngoài login/logout, không có request ghi nghiệp vụ do suite. Kết quả chi tiết tại [five-role-live-results.json](five-role-live-results.json), screenshots VT02-live-after-reset.png đến VT06-live-after-reset.png. Không chạy các nút sửa/tạo/duyệt/chứng từ/thanh toán.

**Kết quả cuối: 5/5 role PASS; 49/49 mục Sidebar PASS; 0 pageerror; 0 request ghi nghiệp vụ ngoài login/logout.**

Lần chạy đầu đánh dấu3 click VT04 là FAIL vì bài test mặc định yêu cầu HTTP response trong khi mã nguồn WarehouseReceipts.js chặn link và pushState đúng. Đã sửa **test**, không sửa UI/logic nghiệp vụ, rồi chạy lại5 role. Xem kết quả cuối ở JSON.

`verify-after-navigation.php` đọc lại44 bảng nghiệp vụ sau kiểm thử để so với snapshot trong transaction reset; kết quả tại [after-navigation-results.json](after-navigation-results.json). Các đối chiếu này chứng minh dữ liệu trong phạm vi/mốc kiểm tra, không thay bộ E2E toàn bộ chức năng nghiệp vụ.

## File và phạm vi bảo toàn

Chỉ thêm công cụ CLI, runner, kết quả, ảnh và báo cáo trong handover/auth-current. Không sửa app/public/Config/database.php/database SQL, giao diện, route, quyền hoặc cấu hình DB đã sửa ở lượt trước. Không commit/push/checkout/reset/clean/restore. Không lưu raw hash hoặc session cookie/CSRF vào báo cáo.

Owner theo reference team-ownership: Lương Auth/CRUD/quyền, Minh kiểm consumer và DB; FE Mỹ/Định theo role. Workbook Excel vẫn vắng mặt; không xác nhận deadline hoặc tiến độ Excel. Yêu cầu trực tiếp hiện tại cho phép task maintenance năm mật khẩu; không yêu cầu sửa shared source.

Các báo cáo REPORT.md/REPAIR.md trước đó là lịch sử trước khi mật khẩu5 tài khoản được Minh cho phép đổi. Báo cáo này và JSON reset/live/after-navigation là kết quả mới.
