# Checklist bàn giao

## Hai bên xác nhận trước tích hợp

- [ ] Thống nhất commit baseline, phiên bản Skill, bộ SQL và đường dẫn PDO.
- [ ] Chốt Session, Auth, role/branch/owner scope, Router, JSON, AJAX, CSRF.
- [ ] Chốt transaction owner, cùng PDO và hợp đồng Kho/Hóa đơn/Thanh toán/Voucher/User/Pet/Employee/Product/Order.
- [ ] Giao owner cho file dùng chung và đọc Dependency Matrix.
- [ ] Bảo vệ cấu hình cá nhân bằng git check-ignore và soát diff trước stage.
- [ ] PHP lint, JavaScript syntax khi có môi trường, API Test, Database Test, Authorization Test, Integration Test.
- [ ] Đối chiếu Git diff và ghi commit thử, lỗi, luồng chưa triển khai, giới hạn và người nhận bước tiếp theo.

## Bằng chứng của lượt tạo Skill

| Hạng mục | Trạng thái | Kết quả |
|---|---|---|
| Môi trường PDO | PASSED | PHP 8.2.12 có pdo_mysql, session, mbstring. PDO đọc MySQL 8.4.11, paw_nest, utf8mb4 trên port 3306. |
| Skill và Git | PASSED | Validator xác nhận Skill hợp lệ. Đã kiểm UTF-8 và liên kết tương đối của 22 file, cả 22 xuất hiện trong git ls-files --others --exclude-standard. git diff --check sạch. |
| Lint PHP | PASSED | 7 file hiện hành của Core, Model, Config, Controller, route và điểm vào HTTP parse thành công. |
| Smoke test HTTP | PASSED | PHP chạy loopback với document root public. Trang chủ 200 và có pawnest-data. GET me của khách trả 401 JSON kèm CSRF. |
| Danh mục SQL | PASSED | Đọc script repo và đếm 46 bảng, 6 function, 20 trigger, 13 procedure, 8 view và 2 event. |
| Reset HMAC trên schema V3 thử | PASSED | HTTP, SMTP giả lập, dùng lại token và hai lần reset đồng thời. Cấu hình khóa, SMTP thật và UI reset trên môi trường đích chưa kiểm thử. |
| Ignore cấu hình | FAILED | git check-ignore không nhận Config/database.local.php; rule hiện gõ Cdonfig. File local vẫn ở máy và là đường dẫn cần tránh stage hoặc đóng gói. |
| JS syntax bằng Node | BLOCKED | Chưa tìm được Node.js trong PATH. |
| Tích hợp nghiệp vụ | NOT_TESTED | Đợt tài liệu chưa chạy checkout, phòng, hóa đơn, hoàn tiền. Các ca test Auth trước đây có phạm vi riêng trong docs/API_Auth.md. |
| Máy/branch hai thành viên | NOT_TESTED | Có origin/minh/full-suon-do-an ở 7a722ed và luong ở 344b13f trong refs cục bộ. Cần đối chiếu checkout thật. |

## Prompt Minh gửi Codex của Lương

> Đọc AGENTS.md, .agents/skills/pawnest-development/SKILL.md và ba reference integration-contract.md, file-ownership.md, dependency-matrix.md. Đọc docs/integration/minh-contract-review.md. Trên checkout thật của Lương, ghi branch/commit/phiên bản Skill, rồi đối chiếu PDO, Session, Auth, Middleware, Router, JSON, AJAX và Transaction. Với mỗi mục ghi đồng ý/chưa đồng ý, file, class hoặc hàm, namespace, signature chính xác, input/output, lỗi, owner và bằng chứng. Tạo docs/integration/luong-contract-review.md. Liệt kê việc Lương có thể làm ngay với fixture và điểm phụ thuộc Minh. Giữ nguyên Shared Core và database trong lượt review. Không commit hoặc push tự động. Sau khi cả hai xác nhận, đề nghị đồng bộ phiên bản Skill chính thức.

## Gói đồng bộ

AGENTS.md, thư mục `.agents/skills/pawnest-development/` (SKILL và 16 references), và [bốn file trong docs/integration](.). Khi chọn baseline chung, đối chiếu thêm các tài liệu API và các file Config, Auth và SQL được liệt kê trong hợp đồng. Các credential cá nhân cần giữ trên từng máy.
