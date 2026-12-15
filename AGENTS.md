# PawNest

Dùng bảng dưới để chọn Skill. Với mỗi nhiệm vụ, tra đúng hàng Excel qua [phân công và editor](.agents/skills/pawnest-integration/references/team-ownership.md), xác định người phụ trách, phạm vi, dependency và tiêu chí nghiệm thu. Kiểm tra branch, HEAD, diff và source liên quan trước khi làm.

| Nhiệm vụ | Skill cần đọc |
|---|---|
| BE nội bộ | [Backend](.agents/skills/pawnest-development/SKILL.md) |
| FE nội bộ | [Frontend](.agents/skills/pawnest-fe/SKILL.md) |
| BE cung cấp API | [Backend](.agents/skills/pawnest-development/SKILL.md) + [Integration](.agents/skills/pawnest-integration/SKILL.md) |
| FE kết nối API | [Frontend](.agents/skills/pawnest-fe/SKILL.md) + [Integration](.agents/skills/pawnest-integration/SKILL.md) |
| Tích hợp hoặc E2E | [Integration](.agents/skills/pawnest-integration/SKILL.md) và Skill của phần BE/FE bị ảnh hưởng |
| Sửa quy chuẩn | Skill sở hữu quy tắc và các reference phụ thuộc |

Chỉ mở reference cần cho nhiệm vụ. Skill hướng dẫn cách làm, `docs/` ghi hiện trạng và hợp đồng cụ thể, Excel theo dõi phân công/tiến độ/deadline, source thể hiện triển khai. Khi lệch nhau, ghi điểm lệch và tra [quyết định mở](.agents/skills/pawnest-development/references/pending-decisions.md).

Dùng [quy ước tên Backend](.agents/skills/pawnest-development/references/coding-conventions.md), [chữ ký PHP hiện hành](.agents/skills/pawnest-development/references/integration-contract.md) và [danh mục API](docs/API.md) khi viết hướng dẫn hoặc ví dụ tích hợp. Request mới dùng endpoint và action tiếng Việt chính thức. Các báo cáo lịch sử giữ nguyên bằng chứng tại mốc đã ghi. [Đối chiếu refactor sau merge](docs/integration/luong-review/backend-vietnamese-naming-post-merge.md).

Làm phần độc lập được giao trong lúc chờ dependency. Chốt editor cho file chung và bàn giao theo [quy trình Git, nhật ký và nghiệm thu](.agents/skills/pawnest-integration/references/handover.md).
