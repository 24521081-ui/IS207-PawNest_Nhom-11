---
name: pawnest-fe
description: Phát triển và review Frontend PawNest cho Mỹ và Định, gồm Design System, layout, component, HTML/CSS/JS, responsive, UI/UX, form, client validation, mock và kiểm thử FE.
---

# PawNest Frontend · Final

## VT05 Tổng quan V1.4

Đọc [Learn 32 nhóm](../../../docs/integration/vt05-overview-learn.md) và [checkpoint](../../../handover/vt05-overview/VT05_TongQuan_V1.4_Checkpoint.md). Chỉ mount analytics cho branch-dashboard thật sự có managementPage dashboard, không ảnh hưởng view services/materials cùng route. Reuse shell, không chạy StaffDemo/Management/AdminConsole trên Tổng quan mới. Checkout chỉ có Auth API: revenue/cost/cutoff/operational data giữ BLOCKED; không vẽ đường hoặc tỷ trọng từ số demo. Panel overlay hỗ trợ chuyển nhóm, Escape và trả focus. Test preview và helper ngày không chứng nhận live contract/ACL hoặc VERIFIED.

## VT04 Kiểm kê V1.0

Áp dụng [Learn theo source](../../../docs/integration/vt04-stocktake-learn.md) và [checkpoint](../../../handover/vt04-stocktake/VT04_KiemKe_V1.0_Checkpoint.md). Tái dùng inventory selector ở mode count, không prefill thực đếm, tính decimal chính xác và giữ input khi chuyển bộ lọc. Một thead/scroll owner, footer ngoài vùng cuộn. Preview chưa chứng minh snapshot/submit/concurrency/ACL production.

## VT04 Phiếu nhập kho V1.5

Áp dụng [Learn theo source](../../../docs/integration/vt04-receipts-learn.md) và [checkpoint](../../../handover/vt04-receipts/VT04_PhieuNhapKho_V1.5_Checkpoint.md). Tái sử dụng filter và bảng Tồn kho; một form/thead/scroll owner, footer ngoài vùng cuộn. Không ghi đè draft khi bổ sung SKU. Live backend còn BLOCKED; preview không chứng minh gửi duyệt hoặc phân quyền.

## Payment V1.4

Khi sửa Thanh toán/POS VT02, đọc [Learn và checklist Payment V1.4](../../../docs/integration/vt02-payment-learn.md) và [audit/kiểm thử](../../../handover/payment-v1.4/REPORT.md). Giữ shell đã duyệt, draft qua tab, từng khoản thu theo thú và phí phòng dùng chung đúng một lần. BigInt theo đơn vị tiền nhỏ nhất chỉ dùng cho bản nháp; nguồn net phải đối chiếu, không trừ lại cọc/voucher. Fixture chỉ trong handover, không dùng StaffDemo/storage làm nguồn thanh toán. Chưa có API thì chặn xác nhận cuối; preview chưa thanh toán không cấp mã hay QR giả. Browser print không chứng minh máy in vật lý hoặc giao dịch thật.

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


## VT05 V1.4 — runtime refinement, 21/12/2026

[Learn runtime VT05 V1.4](../../../docs/integration/vt05-overview-v1.4-runtime-learn.md). Runtime `merge/test@1f00e3e` có API mới hơn checkout baseline; kết luận thiếu API cũ cần đọc đúng môi trường. Projection server read-only bổ sung không tạo endpoint HTTP. Renderer chart chỉ thử trong harness tách riêng; không đưa fixture vào vận hành. DB demo dừng và metadata datadir bị Access Denied, nên trạng thái **IMPLEMENTED_NOT_VERIFIED**; không dùng kết quả live đợt trước thay kiểm tra đợt này.
