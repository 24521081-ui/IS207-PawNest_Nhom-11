---
name: pawnest-fe
description: Phát triển và review Frontend PawNest cho Mỹ và Định, gồm Design System, layout, component, HTML/CSS/JS, responsive, UI/UX, form, client validation, mock và kiểm thử FE.
---

# PawNest Frontend · Final

Dùng [AGENTS.md](../../../AGENTS.md) để chọn phạm vi. Tra route và dữ liệu theo source sau merge fullstack. Mở thêm [Integration](../pawnest-integration/SKILL.md) khi nối API hoặc kiểm thử xuyên lớp.

- Lần theo route đang chạy → View/layout → CSS → JS/dữ liệu. Tái sử dụng component và token hiện có; Mỹ và Định cùng review desktop/mobile trước khi chốt Design System. Kiểm consumer trước khi sửa phần dùng chung.
- Thiết kế form có label, validation hỗ trợ nhập, loading/empty/success/error và giữ input hợp lệ khi lỗi. Ghi rõ fixture và dữ liệu demo. Khi dùng API thật, hiển thị trạng thái và kết quả do BE trả.
- Kiểm route, responsive, khả năng thao tác bằng bàn phím và trạng thái lỗi trên màn liên quan. Bàn giao phần đã thử và phần còn mock theo [quy trình nhóm](../pawnest-integration/references/handover.md).

| Cần làm | Reference |
|---|---|
| Tìm View, CSS, JS hoặc component | [Bản đồ FE](references/frontend-conventions.md#bản-đồ-tra-cứu), [HTML/CSS/JS](references/frontend-conventions.md#html-css-javascript-và-component) |
| Sản phẩm, SKU, giỏ, checkout | [Hiển thị tồn theo chi nhánh](references/frontend-conventions.md#tồn-kho-theo-sku-và-chi-nhánh) |
| Form và trạng thái UI | [Form Auth và kết nối](references/frontend-conventions.md#form-auth-và-kết-nối-backend) |
| Kiểm thử giao diện | [Ca FE](references/frontend-conventions.md#kiểm-thử-trước-khi-bàn-giao) |
| Tra hiện trạng/màn demo | [Bản đồ tích hợp hiện hành](../pawnest-integration/references/feature-map.md) và [kiểm kê lịch sử](../../../docs/frontend/frontend-integration-input.md) |
