# Shared Core · Chọn nguồn và thứ tự tích hợp

Bảng là phương án ghép sau khi Minh và Lương xác nhận. Cột KEEP_MINH dựa trên phiên bản trong báo cáo của Minh. Checkout đang rà là Lương `luong@344b13f` cùng working tree đã kiểm thử.

| File hoặc nhóm | Phân loại đề xuất | Dependency và yêu cầu review |
|---|---|---|
| `database/01–09`, `database/README.txt` và 00 chỉ cho môi trường làm lại | KEEP_MINH | 10/10 hash nội dung giống Minh. Tích hợp tên thư mục theo casing đã duyệt. Auth HMAC dùng schema gốc, không đưa đề xuất ALTER cũ vào baseline. |
| `config/database.php`, `config/database.example.php`, `app/Core/Database.php` | KEEP_MINH + ADAPT_REQUIRED | Dựa phương án tách cấu hình của Minh, bảo toàn một `database(): PDO` và tùy chọn hiện tại. Đối chiếu file Minh trước cherry-pick. Trên Lương source hiện ở `Config/`. |
| `app/Core/Auth.php`, `app/Controllers/AuthController.php`, `app/Models/TaiKhoan.php`, `public/api/auth.php` | KEEP_LUONG, ADAPT_REQUIRED ở require PDO của Model | Ghép nguyên khối để currentUser, stamp, accountById, confirm và reset khớp. Điều chỉnh đúng require sang Core/Database.php sau duyệt. Model từ Lương không thể chạy với caller accountById chỉ một tham số. |
| `public/index.php` và `routes/web.php` | MERGE_REQUIRED | Dùng table route của Minh theo báo cáo, giữ HTML guard của Lương, hợp nhất in-place. 33 entry trùng nhau, view và JS target đã kiểm. Duy trì route query hiện tại. |
| `public/js/Chung.js` và layout nhúng `pawnest-data` | KEEP_LUONG làm baseline đã thấy | Giữ cookie, token bootstrap, `P.api()` và dữ liệu server. Chung.js của ZIP khớp hiện tại, báo cáo Minh thấy hai bên cùng nội dung. Các thay đổi error/token/format cần FE review. |
| `public/js/XacThuc.js`, `app/Views/XacThuc/` | ADAPT_REQUIRED | Bổ sung confirm, identifier và UI reset theo đợt tích hợp FE. Kiểm thử từ form. Giữ legacy email trong API cho caller cũ. |
| `.gitignore`, `README.md`, `docs/API.md`, `docs/API_Auth.md`, `docs/PhanQuyen.md` | MERGE_REQUIRED | Chốt config path và ignore, hợp đồng 6 action, khác biệt ZIP với HMAC và trạng thái test theo môi trường. Không đồng bộ file local. |
| `AGENTS.md`, `.agents/skills/`, hồ sơ quyết định | PENDING | Chờ xác nhận quyền sở hữu và phiên bản. Hợp nhất theo tên quyết định, giữ lịch sử ID hai bên. |
| Kho, tài chính, User/Pet/Employee/Catalog/Order PHP Services | PENDING | Chưa có implementation trong checkout. Chốt signature, DTO, cùng PDO và side effects trước khi tạo. |

## Thứ tự ghép và nghiệm thu

1. Chọn branch tích hợp và commit/hash nền sau review. Kiểm tra diff hiện có và casing, đối chiếu SQL theo hash. Giữ credential môi trường ngoài Git.
2. Ghép Config/Database và require Model đồng thời. Kiểm tra có một định nghĩa PDO, kết nối readonly, PHP lint, DSN, utf8mb4, lỗi kết nối và isolation được chọn trước CALL.
3. Ghép toàn bộ Auth Lương. Test đăng ký 201/400/409, login đúng/sai/khóa, GET me, cookie regenerate, CSRF và đổi mật khẩu làm phiên cũ mất hiệu lực. Test SMTP giả lập trước cấu hình email thật.
4. Ghép router HTML. Kiểm tra 33 route, query fallback, role guard và static assets. Test riêng `public/api/auth.php` vẫn giữ action/method và JSON.
5. FE nối confirm, identifier và reset. Test loading, 400/401/403/409, bootstrap CSRF, tab mới, hết phiên, redirect. FE xác nhận lỗi network/sai JSON và giữ layout.
6. Sau khi chốt Service, thử checkout/hold/cancel/ship, POS, nhận trả, invoice, payment/refund, voucher, quyên góp và đặt lịch trên schema tách biệt. Kiểm tra row lock, rollback toàn transaction, retry và không ghi lặp. Các ca này thuộc giai đoạn tích hợp, ngoài báo cáo Auth hiện tại.
7. Đối chiếu test và diff, xác nhận owner, dụng ý rollout, file config cá nhân, phiên bản Skill. Chỉ cập nhật Shared Core và Skill khi hai Backend đã thống nhất.

[Quyết định](luong-backend-review.md) · [Hợp đồng Auth](luong-auth-contract.md) · [Kết quả thử](luong-test-results.md).
