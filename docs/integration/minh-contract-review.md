# Bản đối chiếu hợp đồng của Minh gửi Lương

Bản nháp **0.1.0-draft**, khảo sát checkout `luong` tại `344b13f` ngày 11/12/2026. Ref cục bộ `origin/minh/full-suon-do-an` là `7a722ed`, commit sườn giao diện. Chưa xác nhận branch/commit trên máy Minh hoặc thay đổi chưa push của bất kỳ bên nào. Bộ SQL đang có trong checkout là `PawNest_SQL_v3` từ `ac34cb7`, header không nhất quán V3/v4. MySQL khảo sát kết nối 8.4.11, `paw_nest` qua PDO.

| Hạng mục | Đã thấy trong checkout | Điểm cần Lương xác nhận |
|---|---|---|
| Config/PDO | `Config/database.php` trong working tree có global database(): PDO. HEAD còn app/Config/. Model hiện require Config/. | File chính và chữ ký trên máy Lương. Chốt relocation và lỗi ignore. |
| Session/Auth | app/Core/Auth.php, AuthController.php và Models/TaiKhoan.php có cookie pawnest_session, account_id, credential_stamp, csrf, requireRole và scope. | Chữ ký thật, field nullable, trạng thái tài khoản và phiên. |
| Router/HTTP | public/index.php có whitelist, public/api/auth.php có 6 action trong working tree. routes/web.php trả mảng nhưng chưa được nạp. | Điểm nạp, file owner, method, schema lỗi và status. |
| AJAX/FE | P.api trong Chung.js, XacThuc.js gọi login/register/logout. Layout nạp pawnest-data, nhiều màn còn demo. | Confirm chưa gửi, form reset chưa có. Xác nhận kế hoạch nối và consumer. |
| Transaction | Register tự commit. SP 04 cần transaction bên ngoài. | Ai mở transaction checkout, ai sở hữu row lock và rollback. |
| Service | Chưa thấy app/Services/, middleware class, request/response helper chung hay autoload. SQL đã có SP kho/voucher/hóa đơn/quyên góp. | Gửi class, namespace, method, signature, file và consumer nếu code đã có trên máy Lương. |

Minh đề xuất giữ một PDO và dùng Auth hiện có, rồi chốt Kho/Hóa đơn/Thanh toán/Voucher với Order và User/Pet/Employee/Product. Cụ thể xem [Integration Contract](../../.agents/skills/pawnest-development/references/integration-contract.md). Danh sách file thuộc Minh và Lương dùng [File Ownership](../../.agents/skills/pawnest-development/references/file-ownership.md) để tránh có hai nơi cập nhật. [Dependency Matrix](../../.agents/skills/pawnest-development/references/dependency-matrix.md) ghi phần hai bên dùng cùng.

Đề nghị Lương trả lời theo từng mục D01–D18 bằng đường dẫn, branch/commit, namespace, chữ ký chính xác, input/output, null và ngoại lệ, cùng bằng chứng kiểm thử. Ghi khác biệt trong `docs/integration/luong-contract-review.md`. Tài liệu tham khảo đã thấy gồm README, nhật ký Minh, kiểm kê/chuẩn hóa giao diện, auth/API/phân quyền và README SQL. Chưa thấy file Use Case, Activity Diagram, Sequence Diagram, ERD hoặc tài liệu phân công chính thức trong checkout. Quy tắc ở tài liệu này dùng các yêu cầu người dùng cung cấp và nguồn thực tế, giữ trạng thái PENDING/PROPOSED.
