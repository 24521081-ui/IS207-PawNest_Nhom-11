---
name: pawnest-integration
description: Tích hợp FE–BE PawNest qua HTTP API, JSON, P.api, Session/CSRF, mapping, lỗi, dependency, quyền sửa file, Git, E2E, nhật ký và bàn giao.
---

# PawNest Integration · 1.0.0-rc.1

Quy trình chung cho Minh, Lương, Mỹ và Định, nền `main@839d2ca`. Dùng [AGENTS.md](../../../AGENTS.md) để chọn Skill BE/FE theo phần việc. Giữ phiên bản gói rc.1 và đối chiếu [quyết định mở](../pawnest-development/references/pending-decisions.md) trước khi nối luồng còn chờ.

1. Xác định owner/consumer, màn, role/action, đầu vào, đầu ra và dependency. Đọc hợp đồng hiện có hoặc dùng mẫu để chốt phần cần tích hợp. Kiểm source để xác định endpoint và Service thực sự có.
2. Tách phần có thể làm độc lập. Cho FE dùng fixture theo hợp đồng và ghi rõ mock; BE kiểm độc lập trên môi trường thử. Nối thật khi endpoint, quyền, xử lý lỗi và dependency của luồng đã sẵn sàng.
3. Chạy API độc lập rồi nối UI qua helper chung. Kiểm case sai quyền, chi nhánh/chủ, lỗi dữ liệu và side effects liên quan. Ghi ca đã chạy, trạng thái và blocker trước review; chạy lại ca bị ảnh hưởng sau merge được phép.

| Cần làm | Reference |
|---|---|
| Tìm người phụ trách, editor, dependency theo màn | [Phân công theo Excel](references/team-ownership.md), [bản đồ tích hợp](references/feature-map.md) |
| HTTP, JSON, AJAX, Session/CSRF, mapping, lỗi | [Quy tắc giao tiếp](references/transport-auth.md), [API hiện có](../../../docs/API.md) |
| Chốt hoặc cập nhật contract | [Mẫu API](references/contract-template.md), [điểm chặn nghiệp vụ](references/business-gates.md) theo luồng |
| Git, E2E, nhật ký, bàn giao | [Quy trình nhóm](references/handover.md) |
| Kiểm nguồn bộ Skill | [Bàn giao hệ thống Skill](../../../docs/integration/skill-system-handover.md) |
| VT02 Calendar/đổi lịch dưới Database Freeze | [Bài học source audit và dependency](references/vt02-schema-freeze-learn.md) |


## VT02 Assignment Workspace

Đối chiếu [audit và blocker](../../../handover/vt02-assignment/REPORT.md) và [Learn](../../../docs/integration/vt02-assignment-learn.md) cho đổi người, swap task/ca và vệ sinh. Phải xác minh nguồn ca theo ngày, task vệ sinh độc lập, API atomic và quyền/chi nhánh trước khi nối ghi. Không coi presentation model là DTO đã duyệt; không bật confirm khi chỉ có preview. Không đổi schema/routine/seed hoặc dùng browser storage thay backend.


## VT02 Reception Calendar Refinement

Xem [source mapping, freeze verification và dependency](../../../handover/vt02-calendar/REPORT.md). Calendar hiện chỉ có presentation; model mount không phải hợp đồng API. Không nối handler localStorage để giả tiếp nhận/đổi lịch/hủy. Kiểm shared availability của website, quyền/nhánh, mốc nhận khác mốc bắt đầu Grooming, hold/expiry, transaction atomic, recheck và idempotency trước mutation. Phương án/đơn giá phải từ nguồn đã duyệt; không suy từ grid hoặc phí fixture. Không sửa database/routine/seed, không tự xác nhận race-condition safety từ test UI.

## VT02 Room Monitoring Workspace

Xem [audit/API mapping/freeze và blocker](../../../handover/vt02-rooms/REPORT.md) và [Learn theo quan hệ lưu trú](../../../docs/integration/vt02-rooms-learn.md). Checkout hiện chỉ có Auth API; không công bố endpoint phòng/lifecycle tưởng tượng. Phong.Trang_Thai không chứa occupied; cần nguồn CT_Dat_Phong đã xác minh. Nhật ký phải khớp Ma_CT_DP và Ma_TC; Ma_DL/pet đơn lẻ không đủ. PC_DV không chứng minh phân công vệ sinh độc lập. Thiếu nguồn thì giữ unknown/BLOCKED, không thay schema/routine/seed hay lấy nhân viên lượt trước làm người vệ sinh. update(snapshot) chỉ là presentation đồng bộ, không phải polling/API/ACL hay bằng chứng chống race. Giữ freeze, kiểm quyền chi nhánh tại read endpoint thực tế trước tích hợp; không đánh dấu full READY/APPROVED từ fixture.

## VT02 — backend thật trong bản demo cô lập, 21/12/2026

Kết luận thiếu API ở trên áp dụng checkout/main cũ. Đã tìm được `BE/minhforFE@5874f005` có lifecycle contract và API thật; xem [môi trường, mapping, kiểm thử](../../../handover/backend-connected/REPORT.md) và [Learn mới](../../../docs/integration/vt02-backend-demo-learn.md). Minh đã cho phép rõ việc tạo MySQL demo riêng và seed mẫu, giữ nguyên DB hiện tại; đây không phải quyền seed/reset/migration DB cũ. Adapter dùng P.api, session/CSRF, đầy đủ pagination, actual stay identity và epoch; không dùng storage/fixture runtime. Giữ backend của cùng commit, token/router/Auth thống nhất. Ca trực, phân công vệ sinh độc lập, tác giả nhật ký và ảnh phòng vẫn thiếu nguồn tương ứng; không bịa dữ liệu hoặc tự công bố toàn bộ nghiệp vụ production đã nghiệm thu.
