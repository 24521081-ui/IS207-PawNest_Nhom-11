# VT05 Tổng quan V1.4 — Skill Learn

Phân biệt DESIGN_APPROVED từ prompt Minh; SOURCE_VERIFIED từ checkout; UNIT/PREVIEW_TESTED chỉ theo evidence. Không có giả định developer nào được nâng thành policy. Không có endpoint mới được duyệt.

## 01. Cấu trúc dashboard VT05
- Bối cảnh: Management.js dùng dashboard 4 card nghiệp vụ cũ.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về cấu trúc dashboard vt05.
- Quyết định: View TongQuanChiNhanh.php tách ba tầng theo prompt.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `app/Views/VanHanh/TongQuanChiNhanh.php`.
- Cách áp dụng: View TongQuanChiNhanh.php tách ba tầng theo prompt; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: UI06; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DESIGN_APPROVED / source verified.

## 02. Header và Sidebar
- Bối cảnh: Khung dùng chung đã có nhiều consumer.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về header và sidebar.
- Quyết định: Reuse component, chỉ mount view và asset khi branchOverview.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `app/Views/layouts/KhungVanHanh.php`.
- Cách áp dụng: Reuse component, chỉ mount view và asset khi branchOverview; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: UI01–UI04; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED; visual signoff pending.

## 03. Branch context
- Bối cảnh: Auth hiện trả Ma_CN, không Ten_CN.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về branch context.
- Quyết định: Hiển thị mã nhánh xác thực, không tên từ map demo.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `app/Models/TaiKhoan.php; KhungVanHanh.php`.
- Cách áp dụng: Hiển thị mã nhánh xác thực, không tên từ map demo; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: SEC09; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED; live branch ACL NOT_RUN.

## 04. Role authorization
- Bối cảnh: Router requireRole exact VT05.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về role authorization.
- Quyết định: Không mở quyền VT06 hoặc role khác.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `public/index.php; app/Core/Auth.php`.
- Cách áp dụng: Không mở quyền VT06 hoặc role khác; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: SEC01–SEC08; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED; unauth redirect tested only.

## 05. Database Freeze
- Bối cảnh: Không có yêu cầu đổi schema.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về database freeze.
- Quyết định: Không query/seed/migration/ghi DB.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `handover/vt05-overview/database-before.json`.
- Cách áp dụng: Không query/seed/migration/ghi DB; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: REG14; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: HASH_VERIFIED source only.

## 06. Audit classification
- Bối cảnh: Demo và source thật khác nhau.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về audit classification.
- Quyết định: Dùng REUSE/PARTIAL/MISSING/CONFLICT/BLOCKED theo từng nguồn.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `handover/vt05-overview/AUDIT.md`.
- Cách áp dụng: Dùng REUSE/PARTIAL/MISSING/CONFLICT/BLOCKED theo từng nguồn; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS01–BUS44; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED.

## 07. Doanh thu và thực thu
- Bối cảnh: View hóa đơn tính dòng tiền ròng.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về doanh thu và thực thu.
- Quyết định: Không dùng thực thu làm doanh thu.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/05_Views.sql vw_tong_hop_hoa_don`.
- Cách áp dụng: Không dùng thực thu làm doanh thu; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS01–BUS04; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DEPENDENCY_NOT_IMPLEMENTED.

## 08. Tiền đặt cọc
- Bối cảnh: Thanh toán và booking là nguồn riêng.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về tiền đặt cọc.
- Quyết định: Không cộng cọc rồi cộng lại hóa đơn.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/01_Tables.sql Thanh_Toan, Dat_Lich`.
- Cách áp dụng: Không cộng cọc rồi cộng lại hóa đơn; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS03; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DESIGN_APPROVED; recognition pending.

## 09. Doanh thu thuần
- Bối cảnh: View doanh số trước hoàn tiền.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về doanh thu thuần.
- Quyết định: Giữ revenue — khi chưa xác nhận recognition.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/05_Views.sql vw_doanh_thu_ban_hang`.
- Cách áp dụng: Giữ revenue — khi chưa xác nhận recognition; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS01–BUS07; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED; policy pending.

## 10. Lợi nhuận gộp
- Bối cảnh: Giá vốn bình quân là snapshot hiện tại.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về lợi nhuận gộp.
- Quyết định: Giữ tên/vị trí, — và tooltip; hoãn xác minh sâu.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/05_Views.sql vw_bien_loi_nhuan_sku`.
- Cách áp dụng: Giữ tên/vị trí, — và tooltip; hoãn xác minh sâu; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS08–BUS11; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DESIGN_APPROVED / blocked tooltip tested.

## 11. Định nghĩa đơn hàng
- Bối cảnh: Source view lọc Hoàn Thành và Ngay_Hoan_Thanh.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về định nghĩa đơn hàng.
- Quyết định: Candidate hợp lệ Hoàn Thành; chờ POS/refund/API xác nhận.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/05_Views.sql`.
- Cách áp dụng: Candidate hợp lệ Hoàn Thành; chờ POS/refund/API xác nhận; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS12–BUS15; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED candidate, not confirmed policy.

## 12. Lượt thú phục vụ
- Bối cảnh: CT_Dat_DV và CT_TC_Dat_Phong có pet identity.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về lượt thú phục vụ.
- Quyết định: Cần distinct booking/pet cùng completion, không đếm dịch vụ.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/01_Tables.sql`.
- Cách áp dụng: Cần distinct booking/pet cùng completion, không đếm dịch vụ; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS16–BUS19; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DEPENDENCY_NOT_IMPLEMENTED.

## 13. Month-to-Date
- Bối cảnh: Tháng chưa hoàn tất không so cả tháng.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về month-to-date.
- Quyết định: Pure helper giữ reference/cutoff, không wire trước timezone.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `app/Services/KyBaoCaoChiNhanh.php`.
- Cách áp dụng: Pure helper giữ reference/cutoff, không wire trước timezone; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS22; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: UNIT_TESTED; not live certified.

## 14. Same-period comparison
- Bối cảnh: Cần khoảng kỳ trước tương ứng.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về same-period comparison.
- Quyết định: Today/last7 dịch đúng số ngày, tháng trước full half-open.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `app/Services/KyBaoCaoChiNhanh.php`.
- Cách áp dụng: Today/last7 dịch đúng số ngày, tháng trước full half-open; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS20–BUS25; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: UNIT_TESTED; contract pending.

## 15. Timezone và cutoff
- Bối cảnh: BE-TIMEZONE vẫn PENDING, PHP runtime chưa chứng minh business timezone.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về timezone và cutoff.
- Quyết định: Timezone phải explicit từ caller; không hardcode giờ/ngày live.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `pending-decisions.md; KyBaoCaoChiNhanh.php`.
- Cách áp dụng: Timezone phải explicit từ caller; không hardcode giờ/ngày live; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS20–BUS25; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED pending; test timezone explicit only.

## 16. Growth edge cases
- Bối cảnh: Previous 0/âm/missing làm tỷ lệ sai nghĩa.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về growth edge cases.
- Quyết định: Pure helper trả null, không Infinity; không tự 0.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `app/Services/KyBaoCaoChiNhanh.php`.
- Cách áp dụng: Pure helper trả null, không Infinity; không tự 0; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS26–BUS28; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: UNIT_TESTED; UI growth success blocked.

## 17. Revenue accumulation
- Bối cảnh: Không có analytics series nguồn thật.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về revenue accumulation.
- Quyết định: Chưa render đường số liệu; chờ series cùng cutoff khớp KPI.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `app/Views/VanHanh/TongQuanChiNhanh.php`.
- Cách áp dụng: Chưa render đường số liệu; chờ series cùng cutoff khớp KPI; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS29–BUS30; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DEPENDENCY_NOT_IMPLEMENTED.

## 18. Revenue composition reconciliation
- Bối cảnh: Lịch kết hợp/voucher chưa có phân bổ xác nhận.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về revenue composition reconciliation.
- Quyết định: Chỉ giữ ba nhãn; không chia giả, không category thứ tư.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `TongQuanChiNhanh.php; database/01_Tables.sql`.
- Cách áp dụng: Chỉ giữ ba nhãn; không chia giả, không category thứ tư; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS31–BUS33; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DESIGN_APPROVED; data/interaction success BLOCKED.

## 19. Phiếu nhập chờ duyệt
- Bối cảnh: Schema Nháp/Đã Duyệt/Đã Hủy.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về phiếu nhập chờ duyệt.
- Quyết định: Không map Nháp sang Chờ duyệt; panel nêu dependency.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/01_Tables.sql; docs/integration/vt04-receipts-learn.md`.
- Cách áp dụng: Không map Nháp sang Chờ duyệt; panel nêu dependency; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS34; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED conflict.

## 20. Phiếu kiểm kê chờ duyệt
- Bối cảnh: Chênh lệch chưa chứng minh workflow duyệt.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về phiếu kiểm kê chờ duyệt.
- Quyết định: Không đếm mọi phiếu chênh lệch.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `docs/integration/vt04-stocktake-learn.md`.
- Cách áp dụng: Không đếm mọi phiếu chênh lệch; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS35; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DEPENDENCY_NOT_IMPLEMENTED.

## 21. Lịch hẹn quá giờ
- Bối cảnh: Bản connected TEMP khác checkout.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về lịch hẹn quá giờ.
- Quyết định: Chờ planned intake/actual state; không tự grace period.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `handover/backend-connected/REPORT.md`.
- Cách áp dụng: Chờ planned intake/actual state; không tự grace period; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS36; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED separation.

## 22. Tồn khả dụng và định mức
- Bối cảnh: View cảnh báo dùng <= theo SKU.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về tồn khả dụng và định mức.
- Quyết định: Reuse policy, không SL_Ton_Thuc_Te hoặc cộng trùng kho.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/05_Views.sql vw_canh_bao_ton_kho`.
- Cách áp dụng: Reuse policy, không SL_Ton_Thuc_Te hoặc cộng trùng kho; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS37; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED; API blocked.

## 23. Grooming theo lượt thú
- Bối cảnh: Nhiều service có thể cùng pet/booking.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về grooming theo lượt thú.
- Quyết định: Ba nhóm loại trừ; thiếu aggregator giữ —.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/01_Tables.sql CT_Dat_DV`.
- Cách áp dụng: Ba nhóm loại trừ; thiếu aggregator giữ —; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS38–BUS40; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DESIGN_APPROVED; aggregator pending.

## 24. Room occupancy snapshot
- Bối cảnh: Phong ENUM không có occupied; CT_Dat_Phong có Đang Lưu Trú.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về room occupancy snapshot.
- Quyết định: Distinct phòng có thực ở, mẫu số bảo trì cần duyệt.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/01_Tables.sql; docs/integration/vt02-rooms-learn.md`.
- Cách áp dụng: Distinct phòng có thực ở, mẫu số bảo trì cần duyệt; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS41–BUS42; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED; snapshot API pending.

## 25. Staff workload và ca
- Bối cảnh: PC_DV không đủ ca swap/cleaning/stay duration.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về staff workload và ca.
- Quyết định: Không hardcode 8h; không lấy số giờ lưu trú làm giờ nhân viên.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `database/01_Tables.sql PC_DV; docs/frontend/assignment-principles.md`.
- Cách áp dụng: Không hardcode 8h; không lấy số giờ lưu trú làm giờ nhân viên; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS43–BUS44; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DEPENDENCY_NOT_IMPLEMENTED.

## 26. Workload khác productivity
- Bối cảnh: Khối lượng là phân công, chưa phải hiệu quả.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về workload khác productivity.
- Quyết định: Không gắn nhãn năng suất hoặc kết luận cao là tốt.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `Prompt V1.4 sections 20–21`.
- Cách áp dụng: Không gắn nhãn năng suất hoặc kết luận cao là tốt; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: BUS44; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: DESIGN_APPROVED.

## 27. Fresh Analytics tokens
- Bối cảnh: Màu analytic khác màu điều hướng.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về fresh analytics tokens.
- Quyết định: Scope variables trong .vt05-analytics, giữ shell.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `public/tainguyen/BranchOverview.css`.
- Cách áp dụng: Scope variables trong .vt05-analytics, giữ shell; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: UI09; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: SOURCE_VERIFIED; visual review pending.

## 28. Progressive Disclosure
- Bối cảnh: Chi tiết chỉ xuất hiện khi mở panel.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về progressive disclosure.
- Quyết định: Một panel overlay, chuyển nội dung qua nhóm; không workflow duyệt.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `public/js/BranchOverview.js; TongQuanChiNhanh.php`.
- Cách áp dụng: Một panel overlay, chuyển nội dung qua nhóm; không workflow duyệt; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: UI28–UI32; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: PREVIEW_TESTED unavailable panels.

## 29. Interaction Polish
- Bối cảnh: Animation chỉ panel mở, không toàn trang.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về interaction polish.
- Quyết định: 240ms panel; hover row150ms, reduced-motion none.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `public/tainguyen/BranchOverview.css`.
- Cách áp dụng: 240ms panel; hover row150ms, reduced-motion none; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: REG20; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: PREVIEW_TESTED subset.

## 30. Loading/Empty/Error/Blocked
- Bối cảnh: Không có endpoint khác query rỗng thành công.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về loading/empty/error/blocked.
- Quyết định: Runtime chỉ BLOCKED, không giả LOADING/success/empty/error.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `public/js/BranchOverview.js`.
- Cách áp dụng: Runtime chỉ BLOCKED, không giả LOADING/success/empty/error; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: REG16–REG18; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: PREVIEW_TESTED BLOCKED; remaining pending.

## 31. Consistency/stale/performance
- Bối cảnh: Chưa có network analytics hoặc response để stale.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về consistency/stale/performance.
- Quyết định: Không request endpoint tưởng tượng; đổi kỳ không đổi snapshot hôm nay.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `public/js/BranchOverview.js; browser-results.json`.
- Cách áp dụng: Không request endpoint tưởng tượng; đổi kỳ không đổi snapshot hôm nay; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: REG19–REG20; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: PREVIEW_TESTED local only; live perf blocked.

## 32. Accessibility/security/regression
- Bối cảnh: Shared shell phải bảo toàn; dữ liệu không được leak.
- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về accessibility/security/regression.
- Quyết định: Native buttons/select, focus tooltip/Escape, panel nonmodal và return focus; textContent.
- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.
- Source/bằng chứng: `BranchOverview.js; browser-results.json; TEST_MATRIX.md`.
- Cách áp dụng: Native buttons/select, focus tooltip/Escape, panel nonmodal và return focus; textContent; đối chiếu AUDIT và checkpoint trước tích hợp.
- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.
- Test liên quan: SEC01–SEC16, REG01–REG20; xem test-matrix.json, period-results.json, browser-results.json.
- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.
- Trạng thái xác minh: PREVIEW_TESTED subset; live tests NOT_RUN.


## VT05 V1.4 — runtime refinement, 21/12/2026

[32 Learn bổ sung runtime mới](vt05-overview-v1.4-runtime-learn.md). Runtime `merge/test@1f00e3e` có API mới hơn checkout baseline; kết luận thiếu API cũ cần đọc đúng môi trường. Projection server read-only bổ sung không tạo endpoint HTTP. Renderer chart chỉ thử trong harness tách riêng; không đưa fixture vào vận hành. DB demo dừng và metadata datadir bị Access Denied, nên trạng thái **IMPLEMENTED_NOT_VERIFIED**; không dùng kết quả live đợt trước thay kiểm tra đợt này.
