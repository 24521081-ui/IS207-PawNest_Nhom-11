# VT05 V1.4 — Learn bổ sung trên runtime mới

2026-12-21. Bổ sung lịch sử, không thay các Learn cũ. Evidence trong `handover/fullstack-demo/` và `vt05-v1.4/`; các file code dưới app/public của workspace hoặc runtime theo audit. Source mới không tự chứng minh live.

## 01. Phân công

- Bối cảnh/vấn đề: Dashboard CN thuộc Mỹ, báo cáo Minh/Lương; Excel vắng mặt.
- Quyết định: Dùng ownership hàng 56–61, ghi rõ thiếu Excel.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `team-ownership.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **SOURCE_AUDITED**.

## 02. Checkout và runtime

- Bối cảnh/vấn đề: Baseline local khác backend export.
- Quyết định: Ghi cả fe/my@acc30858 và merge/test@1f00e3e.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `VT05_AUDIT_V1.4.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **SOURCE_AUDITED**.

## 03. Working tree

- Bối cảnh/vấn đề: Nhiều thay đổi đã có trước.
- Quyết định: Không reset/ghi đè hoặc nhận toàn bộ diff là đợt này.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `git status / checkpoint I`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **SOURCE_AUDITED**.

## 04. Database Freeze

- Bối cảnh/vấn đề: Đợt trước có seed/mutation được phép.
- Quyết định: Đợt VT05 mới không kế thừa quyền mutation.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `prompt / checkpoint I`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **SOURCE_AUDITED**.

## 05. Backend gốc

- Bối cảnh/vấn đề: 110 file gốc so với archive.
- Quyết định: Hash file gốc; công khai hai service thêm mới.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `source-verification.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **HASH_TESTED**.

## 06. Khách hàng Định

- Bối cảnh/vấn đề: Consumer đã có trong bản merge.
- Quyết định: Giữ 55 file consumer theo archive.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `source-verification.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **HASH_TESTED**.

## 07. Header/sidebar

- Bối cảnh/vấn đề: Component dùng chung có 11 nhóm.
- Quyết định: Giữ component, ghi khác mẫu 9 nhóm.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `01-laptop-unavailable.png`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UI_PRESENTATION_TESTED**.

## 08. Laptop

- Bối cảnh/vấn đề: Khoảng trắng đẩy nội dung xuống thấp.
- Quyết định: Thu padding/gap; đo đáy nội dung, không scale trang.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `ui-results.json / Content fits laptop`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UI_PRESENTATION_TESTED**.

## 09. KPI

- Bối cảnh/vấn đề: Bốn vị trí cố định.
- Quyết định: Doanh thu, profit, đơn, lượt thú đúng thứ tự.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `ui-results.json / Four KPI order`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UI_PRESENTATION_TESTED**.

## 10. Thiếu dữ liệu

- Bối cảnh/vấn đề: Không được biến unknown thành 0.
- Quyết định: Giữ — và lý do; 0 chỉ khi nguồn xác nhận.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `BranchOverview.js`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **SOURCE_AUDITED**.

## 11. Projection

- Bối cảnh/vấn đề: Không có aggregate HTTP V1.4 được duyệt.
- Quyết định: Đọc nội bộ View cho công thức đã có, không thêm endpoint.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `TongQuanChiNhanh.php`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **SOURCE_AUDITED**.

## 12. Scope

- Bối cảnh/vấn đề: Branch không lấy từ query string.
- Quyết định: Role chính xác VT05 và Ma_CN phiên đăng nhập.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `projection-unit-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **PDO_DOUBLE_TESTED**.

## 13. Snapshot

- Bối cảnh/vấn đề: KPI khác query có thể khác cutoff.
- Quyết định: Một read-only REPEATABLE READ và reference chung.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `projection-unit-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **PDO_DOUBLE_TESTED**.

## 14. Timezone

- Bối cảnh/vấn đề: DATETIME không tự mang timezone.
- Quyết định: Kiểm DB offset +07, lỗi thì unavailable.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `projection-unit-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **PDO_DOUBLE_TESTED**.

## 15. Half-open

- Bối cảnh/vấn đề: Cuối kỳ dễ đếm trùng.
- Quyết định: Dùng >=start và <end, giữ microseconds.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `period-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UNIT_TESTED**.

## 16. Kỳ so sánh

- Bối cảnh/vấn đề: Tháng khác độ dài.
- Quyết định: Clamp ngày đối chiếu và giữ clock.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `period-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UNIT_TESTED**.

## 17. Growth

- Bối cảnh/vấn đề: Previous zero/âm không thể suy tỷ lệ thường.
- Quyết định: Dùng helper và không chia 0; live vẫn chưa chứng nhận.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `period-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UNIT_TESTED**.

## 18. Đơn hoàn thành

- Bối cảnh/vấn đề: Ngày tạo không phải ngày hoàn thành.
- Quyết định: Reuse Hoàn Thành/Ngay_Hoan_Thanh gồm POS/online.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `projection-unit-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **PDO_DOUBLE_TESTED**.

## 19. Doanh thu

- Bối cảnh/vấn đề: Doanh số trước hoàn khác net.
- Quyết định: Không vẽ từ trường khác nghĩa.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `VT05_AUDIT_V1.4.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **BLOCKED**.

## 20. Giá vốn

- Bối cảnh/vấn đề: Thiếu snapshot cost dịch vụ.
- Quyết định: Không giả lịch sử bằng giá vốn hiện tại.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `VT05_AUDIT_V1.4.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **BLOCKED**.

## 21. Lượt thú

- Bối cảnh/vấn đề: Nhiều dịch vụ không phải nhiều lượt.
- Quyết định: Chờ completion timestamp/grouping thống nhất.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `VT05_AUDIT_V1.4.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **BLOCKED**.

## 22. Chờ duyệt

- Bối cảnh/vấn đề: Nháp không phải chờ duyệt.
- Quyết định: Chờ policy, không đếm tất cả Nháp.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `VT05_AUDIT_V1.4.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **BLOCKED**.

## 23. Tồn thấp

- Bối cảnh/vấn đề: Khả dụng khác tồn vật lý.
- Quyết định: Reuse view <= định mức, count distinct SKU.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `TongQuanChiNhanh.php`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **PDO_DOUBLE_TESTED**.

## 24. Stock detail

- Bối cảnh/vấn đề: Không tải toàn bộ lịch sử để count FE.
- Quyết định: Lazy GET trang đầu; revision guard chống kết quả cũ.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `BranchOverview.js`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **SOURCE_AUDITED**.

## 25. Phòng

- Bối cảnh/vấn đề: Occupied không nằm ở enum vật lý.
- Quyết định: EXISTS actual stay, mỗi phòng một count; unknown partial.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `projection-unit-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **PDO_DOUBLE_TESTED**.

## 26. Grooming

- Bối cảnh/vấn đề: Qua ngày gây lệch nhóm today.
- Quyết định: Giữ unavailable khi chưa có grouping rõ.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `VT05_AUDIT_V1.4.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **BLOCKED**.

## 27. Workload

- Bối cảnh/vấn đề: Không mặc định ca 8h.
- Quyết định: Chờ ca/swap và duration vệ sinh/lưu trú.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `VT05_AUDIT_V1.4.md`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **BLOCKED**.

## 28. Line

- Bối cảnh/vấn đề: Tương lai không được thành doanh thu 0.
- Quyết định: null tạo gap; crosshair/keyboard giải thích rõ.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `ui-results.json / Future distinct from zero`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UI_PRESENTATION_TESTED**.

## 29. Donut

- Bối cảnh/vấn đề: Hover khác lựa chọn giữ.
- Quyết định: Click toggle, Escape/reset kỳ, keyboard; zero neutral.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `ui-results.json / Donut selection`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UI_PRESENTATION_TESTED**.

## 30. Wrapper lễ tân

- Bối cảnh/vấn đề: Backend cũ còn shell khác.
- Quyết định: Bọc nội dung và CSRF; CSS specificity bảo đảm toggle hiện.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `shell-results.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **UI_PRESENTATION_TESTED**.

## 31. DB demo

- Bối cảnh/vấn đề: Datadir cũ bị Access Denied.
- Quyết định: Không lách quyền/reset; đánh dấu live BLOCKED.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `checkpoint I`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **BLOCKED**.

## 32. Nghiệm thu

- Bối cảnh/vấn đề: Harness không chứng minh live E2E.
- Quyết định: Tách 120 ca khỏi assertions, không VERIFIED khi còn bắt buộc.
- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.
- Source: `test-matrix.json`.
- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.
- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.
- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.
- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.
- Trạng thái xác minh: **EVIDENCE_RECORDED**.

