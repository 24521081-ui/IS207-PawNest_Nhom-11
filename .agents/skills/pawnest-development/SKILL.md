---
name: pawnest-development
description: Quy chuẩn phát triển và tích hợp dự án PawNest, áp dụng cho PHP, MySQL, MVC, PDO, Session, Auth, Middleware, AJAX, API, Transaction, Git và kiểm thử liên phân hệ.
---

# PawNest Development

Phiên bản **0.1.0-draft** · baseline khảo sát `344b13f` cùng working tree ngày 11/12/2026.

1. Đọc [AGENTS.md](../../../AGENTS.md). Kiểm tra branch, commit, phiên bản Skill và diff hiện tại. Đọc [hợp đồng](references/integration-contract.md), [quyền sở hữu](references/file-ownership.md), [ma trận phụ thuộc](references/dependency-matrix.md) và [quyết định đang mở](../../../docs/integration/pending-decisions.md). Đối chiếu bằng code tại máy hiện tại trước khi sửa.
2. Chọn tài liệu theo nhiệm vụ. Với Backend, đọc [kiến trúc](references/architecture.md), [Auth](references/authentication.md), [API](references/api-contract.md) và [quy ước code](references/coding-conventions.md) khi liên quan. Dùng PDO và guard hiện có. Với thao tác ghi, đọc [SQL](references/database.md), [nghiệp vụ](references/business-rules.md) và [transaction](references/transaction.md).
3. Với Frontend, giữ layout và tài nguyên, đọc [AJAX](references/ajax-conventions.md) và [tích hợp FE](references/frontend-integration.md). Thay dữ liệu demo sau khi endpoint thật có hợp đồng và ca lỗi.
4. Khi gọi Service của thành viên khác, kiểm tra file và signature. Nếu chỉ có hợp đồng, phát triển logic độc lập với fixture/test double trong môi trường thử. Production đi qua Auth, quyền và Service thật.
5. Dùng [môi trường](references/environment.md) và [kiểm thử](references/testing.md) để xác minh theo lớp. Ghi riêng trạng thái thống nhất, triển khai và kiểm thử. Code có thể đang triển khai mà hợp đồng vẫn PENDING.
6. Khi bàn giao, dùng [phân công](references/responsibilities.md), [Git](references/git-workflow.md), [kế hoạch](../../../docs/integration/parallel-development-plan.md) và [checklist](../../../docs/integration/handover-checklist.md). Khi đổi hợp đồng, ghi tác động, xin xác nhận owner/consumer, cập nhật tài liệu cùng implementation và kiểm thử trước khi tăng phiên bản.
