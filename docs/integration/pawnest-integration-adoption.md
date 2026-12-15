# Áp dụng bộ ba Skill PawNest

Nền source của đợt áp dụng ban đầu là `main@839d2ca`. Dùng [báo cáo refactor sau merge](luong-review/backend-vietnamese-naming-post-merge.md) cho tên và dependency runtime hiện hành. [AGENTS.md](../../AGENTS.md) là điểm vào chung. Backend giữ pawnest-development 1.0.1. Frontend dùng pawnest-fe từ gói Final ngày 11/12/2026. Integration dùng pawnest-integration 1.0.0-rc.1.

Patch Integration đã được kiểm tra và áp dụng. ZIP FE chỉ cung cấp hai file Skill FE và hai tài liệu frontend. Hợp đồng Auth dẫn từ docs/API.md vào Backend, PHP Service giữ ở Backend, quy ước phối hợp giữ ở Integration.

- Dùng [phân công theo Excel](../../.agents/skills/pawnest-integration/references/team-ownership.md) và xác nhận editor cho từng file dùng chung trước task.
- Đọc [nghiệm thu phía Lương](luong-review/luong-backend-skill-acceptance.md) cho chữ ký và [điểm chặn nghiệp vụ](../../.agents/skills/pawnest-integration/references/business-gates.md) cho phần chưa chốt. Chỉ nối API/Service khi có bằng chứng code và được giao đúng phạm vi.
- Kiểm branch/diff và làm việc với cùng ba đường dẫn Skill. Minh review [báo cáo nghiệm thu](pawnest-skill-acceptance-final.md) trước bước commit và đồng bộ nhóm.
