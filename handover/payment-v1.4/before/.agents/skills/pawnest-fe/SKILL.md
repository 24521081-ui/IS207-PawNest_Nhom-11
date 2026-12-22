---
name: pawnest-fe
description: Phát triển và review Frontend PawNest cho Mỹ và Định, gồm Design System, layout, component, HTML/CSS/JS, responsive, UI/UX, form, client validation, mock và kiểm thử FE.
---

# PawNest Frontend · Final

Frontend Final ngày 11/12/2026, từ gói của Mỹ kế thừa Skill Định và đối chiếu `main@839d2ca`. Dùng [AGENTS.md](../../../AGENTS.md) để chọn đúng phạm vi; mở [Integration](../pawnest-integration/SKILL.md) khi nối API hoặc kiểm thử xuyên lớp.

- Lần theo route đang chạy → View/layout → CSS → JS/dữ liệu. Tái sử dụng component và token hiện có; Mỹ và Định cùng review desktop/mobile trước khi chốt Design System. Kiểm consumer trước khi sửa phần dùng chung.
- Thiết kế form có label, validation hỗ trợ nhập, loading/empty/success/error và giữ input hợp lệ khi lỗi. Ghi rõ fixture và dữ liệu demo. Khi dùng API thật, hiển thị trạng thái và kết quả do BE trả.
- Kiểm route, responsive, khả năng thao tác bằng bàn phím và trạng thái lỗi trên màn liên quan. Bàn giao phần đã thử và phần còn mock theo [quy trình nhóm](../pawnest-integration/references/handover.md).

| Cần làm | Reference |
|---|---|
| Tìm View, CSS, JS hoặc component | [Bản đồ FE](references/frontend-conventions.md#bản-đồ-tra-cứu), [HTML/CSS/JS](references/frontend-conventions.md#html-css-javascript-và-component) |
| Sản phẩm, SKU, giỏ, checkout | [Hiển thị tồn theo chi nhánh](references/frontend-conventions.md#tồn-kho-theo-sku-và-chi-nhánh) |
| Form và trạng thái UI | [Form Auth và kết nối](references/frontend-conventions.md#form-auth-và-kết-nối-backend) |
| Kiểm thử giao diện | [Ca FE](references/frontend-conventions.md#kiểm-thử-trước-khi-bàn-giao) |
| Tra hiện trạng/màn demo | [Kiểm kê Frontend](../../../docs/frontend/frontend-integration-input.md) theo màn cần sửa |


## VT02 Assignment Workspace

Khi tinh chỉnh Phân công VT02, đọc [quy tắc áp dụng](../../../docs/frontend/assignment-principles.md) và [báo cáo/bằng chứng](../../../handover/vt02-assignment/REPORT.md). Tái sử dụng shell/Inter, giữ tab services cũ, tách presentation fixture khỏi runtime; preview không phải lưu nghiệp vụ. Các nguyên tắc có mục đích, quy tắc, ví dụ đúng/sai và tiêu chí kiểm. Backend thiếu thì giữ BLOCKED, không giả lập bằng storage.


## VT02 Reception Calendar Refinement

Thiết kế Reception đã được Minh khóa trong prompt ngày 20/12/2026. Dùng [reference Design System hiện hữu](../../../docs/frontend/reception-design-system.md#calendar-và-tổng-quan--reception-workspace-refinement) và [báo cáo/ảnh/test/Learn](../../../handover/vt02-calendar/REPORT.md) khi sửa Calendar. Giữ cột khi mở panel bằng viewport clipping; đếm booking ID thay số thú; bảo toàn services/fees/assignment và năm nhóm menu. Không dùng StaffDemo làm nguồn live, không giả read state/availability/giá hoặc thành công nghiệp vụ. Backend thiếu thì giữ unknown/unconnected và BLOCKED đúng phần phụ thuộc.

## VT02 Room Monitoring Workspace

Đọc [nguyên tắc và tiêu chí kiểm](../../../docs/frontend/room-monitoring-principles.md) cùng [audit, ảnh và kết quả](../../../handover/vt02-rooms/REPORT.md) khi sửa Phòng lưu trú. Tái sử dụng shell/Inter/token; ba KPI và một popover, thẻ nhỏ gọn, panel phải có ba màn tra cứu riêng. Giữ kích thước thẻ khi mở panel, một vùng cuộn bên dưới header/back/close, focus và reduced motion. Không dùng StaffDemo/storage làm nguồn phòng runtime, không suy loài/loại phòng từ tên, không giả ảnh phòng chưa duyệt; ghi ASSET_PENDING. Input mount là presentation, chưa phải API contract. UI độc lập đã triển khai; live integration/ACL/lifecycle còn BLOCKED.

Khi nối backend, dùng [adapter và bằng chứng demo thật](../../../handover/backend-connected/REPORT.md) cùng [Learn](../../../docs/integration/vt02-backend-demo-learn.md) ngày21/12. ReceptionLive nối lifecycle API của BE/minhforFE bằng session thật, không inject snapshot. Cờ received không phải timestampactual; giữ state khi poll và phân biệt lỗi/unknown/empty. Chỉ bật trên route được nối khi endpoint có; giữ workflow backend cho role/màn khác. Các kết quả BLOCKED lịch sử ở trên không thay bằng chứng từng nguồn mới; ca/cleaning/ảnh thiếu vẫn được ghi đúng phần chưa hỗ trợ.
