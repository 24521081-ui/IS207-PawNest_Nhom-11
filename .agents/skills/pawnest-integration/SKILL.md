---
name: pawnest-integration
description: Tích hợp FE–BE PawNest qua HTTP API, JSON, P.api, Session/CSRF, mapping, lỗi, dependency, quyền sửa file, Git, E2E, nhật ký và bàn giao.
---

# PawNest Integration · 1.0.0-rc.1

Quy trình chung cho Minh, Lương, Mỹ và Định. Dùng [AGENTS.md](../../../AGENTS.md) để chọn Skill BE/FE và [danh mục API](../../../docs/API.md) cho tên endpoint/action sau refactor fullstack. Đối chiếu [quyết định mở](../pawnest-development/references/pending-decisions.md) trước khi nối luồng còn chờ.

1. Xác định owner/consumer, màn, role/action, đầu vào, đầu ra và dependency. Đọc hợp đồng hiện có hoặc dùng mẫu để chốt phần cần tích hợp. Kiểm source để xác định endpoint và Service thực sự có.
2. Tách phần có thể làm độc lập. Cho FE dùng fixture theo hợp đồng và ghi rõ mock; BE kiểm độc lập trên môi trường thử. Nối thật khi endpoint, quyền, xử lý lỗi và dependency của luồng đã sẵn sàng.
3. Chạy API độc lập rồi nối UI qua helper chung. Kiểm case sai quyền, chi nhánh/chủ, lỗi dữ liệu và side effects liên quan. Ghi ca đã chạy, trạng thái và blocker trước review; chạy lại ca bị ảnh hưởng sau merge được phép.

| Cần làm | Reference |
|---|---|
| Tìm người phụ trách, editor, dependency theo màn | [Phân công theo Excel](references/team-ownership.md), [bản đồ tích hợp](references/feature-map.md) |
| HTTP, JSON, AJAX, Session/CSRF, mapping, lỗi | [Quy tắc giao tiếp](references/transport-auth.md), [API hiện có](../../../docs/API.md) |
| Chốt hoặc cập nhật contract | [Mẫu API](references/contract-template.md), [điểm chặn nghiệp vụ](references/business-gates.md) theo luồng |
| Git, E2E, nhật ký, bàn giao | [Quy trình nhóm](references/handover.md) |
| Kiểm nguồn bộ Skill và mốc runtime | [Bàn giao hệ thống Skill](../../../docs/integration/skill-system-handover.md), [báo cáo refactor](../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md) |
