---
name: pawnest-development
description: Phát triển và review Backend PawNest cho Minh và Lương, gồm PHP MVC, PDO, SQL, Model, Controller, Service, Auth nội bộ, quyền, nghiệp vụ, transaction và kiểm thử BE.
---

# PawNest Backend · 1.0.1

Đọc [AGENTS.md](../../../AGENTS.md) và chọn reference theo việc. Dùng source sau merge fullstack để tra tên, đường dẫn và chữ ký hiện hành. Minh quản lý SQL chính thức trong `database/`. Khi cung cấp hoặc thay đổi HTTP API, mở thêm [Integration](../pawnest-integration/SKILL.md).

- Dùng lại PDO, Core xác thực, guard và router đang chạy. Controller validate/điều phối, Model giữ prepared SQL. Đối chiếu source trước khi gọi PHP contract hoặc thêm Service.
- Server xác thực dữ liệu, quyền theo action/role/chi nhánh/chủ, giá, tồn, lịch và tài chính. Đọc quy tắc nguồn theo phân hệ. Giữ mọi policy đang PENDING.
- Ưu tiên contract cho dependency gần nhất, tiếp tục phần độc lập được giao. Chốt trách nhiệm transaction và side effects trước khi nối ghi dữ liệu. Thử ghi trên DB riêng và bảo toàn giao diện ngoài phạm vi.

| Cần làm | Reference |
|---|---|
| MVC, PHP, PDO, SQL hoặc môi trường | [Kiến trúc](references/architecture.md), [quy ước PHP](references/coding-conventions.md), [Database/PDO](references/database.md), [môi trường](references/environment.md) theo phần liên quan |
| Auth, session nội bộ, guard, reset | [Danh tính và quyền](references/authentication.md), [chữ ký PHP](references/integration-contract.md), [vận hành reset](references/auth-operations.md) khi cần |
| Nghiệp vụ, kho chi nhánh, thao tác ghi | [Nghiệp vụ](references/business-rules.md), [transaction](references/transaction.md), [quyết định mở](references/pending-decisions.md) |
| Gọi BE còn lại | [Shared Service Contract](references/service-contract.md), [dependency BE](references/dependency-matrix.md), [nghiệm thu Lương](../../../docs/integration/luong-review/luong-backend-skill-acceptance.md) cho method liên quan |
| Kiểm thử và bàn giao BE | [Kiểm thử BE](references/testing.md) và [quy trình nhóm](../pawnest-integration/references/handover.md) |
| Kiểm tra nguồn kế thừa | [Bằng chứng và quyết định thay thế](references/sources-and-decisions.md) |
