# PawNest

PawNest dùng PHP thuần, MySQL và MVC đơn giản. Nền đối chiếu là `main@839d2ca`. Web root là `public/`, HTML đi qua `public/index.php`, Auth API qua `public/api/auth.php`, PDO dùng `Config/database.php`.

## Chọn Skill theo nhiệm vụ

| Phạm vi | Skill đang dùng | Người dùng chính |
|---|---|---|
| PHP, SQL, Auth, Model, Service, transaction | [pawnest-development · Backend 1.0.1](.agents/skills/pawnest-development/SKILL.md) | Minh, Lương |
| UI, View, CSS, JavaScript, component và kiểm thử màn hình | [pawnest-fe · Final, 11/12/2026](.agents/skills/pawnest-fe/SKILL.md) | Mỹ, Định |
| Giao tiếp FE–BE, API, DTO, quyền, dependency và bàn giao | [pawnest-integration · 1.0.0-rc.1](.agents/skills/pawnest-integration/SKILL.md) | Cả bốn thành viên |

Trước mỗi task, đọc AGENTS.md và Skill đúng phạm vi. Kiểm tra branch, HEAD, version và diff, rồi đối chiếu source hiện tại. Task đi qua biên FE–BE đọc thêm Integration Skill và reference theo chức năng. Với Backend, đọc [hợp đồng nền](.agents/skills/pawnest-development/references/integration-contract.md), [quyền file](.agents/skills/pawnest-development/references/file-ownership.md), [dependency](.agents/skills/pawnest-development/references/dependency-matrix.md) và [quyết định mở](.agents/skills/pawnest-development/references/pending-decisions.md).

## Nguồn chung và phối hợp

- HTTP/Auth hiện có ở [API](docs/API.md), PHP Service ở [Service contract](.agents/skills/pawnest-development/references/service-contract.md). Đối chiếu [nghiệm thu phía Lương](docs/integration/luong-backend-skill-acceptance.md) trước khi nối. Bản rc.1 hướng dẫn tích hợp. Các điểm PENDING/PROPOSED giữ trạng thái đến khi có owner/consumer xác nhận.
- Tra [phân công theo Excel](.agents/skills/pawnest-integration/references/team-ownership.md). Phạm vi theo màn/luồng là căn cứ trao đổi. Shared file chỉ có một editor trong mỗi đợt, do nhóm xác nhận theo task. Giữ diff đang làm và chỉ sửa trong phạm vi giao.
- Dùng lại PDO, Auth, guard, router và helper đang có. Backend kiểm quyền theo action, role, chi nhánh và chủ. FE giữ bố cục, component và tài nguyên ngoài phạm vi. Không bật endpoint hoặc Service proposal như chức năng thật.
- Giữ thông tin kết nối ngoài Git và ZIP. Thay đổi schema hoặc nghiệp vụ cần owner xác nhận và thử ghi trên DB riêng. Ghi riêng xác nhận, implementation và kiểm thử, kèm môi trường và bằng chứng.
- Theo [quy trình Git và bàn giao](.agents/skills/pawnest-integration/references/handover.md). Giữ branch hiện tại và thay đổi cục bộ. Commit, push, pull, merge hoặc đổi branch chỉ khi được giao rõ.
