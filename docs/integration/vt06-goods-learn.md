# VT06 Hàng hóa & cung ứng V3.2 — Learn Session A

22/12/2026 · `fe/my@acc3085` + local changes có trước · [Audit và mapping](../../handover/vt06-goods/AUDIT.md). **AUDIT_COMPLETE / MAPPING_PROPOSED / IMPLEMENTATION_NOT_STARTED / LIVE_NOT_VERIFIED**.

1. Prompt chia session và yêu cầu xác nhận mapping: hoàn tất audit trước, không tự coi ảnh mẫu là quyền tạo schema hoặc mở nghiệp vụ mới. Session B chờ Minh; chỉ viết tài liệu trong Session A.
2. Kiểm lại source hiện tại trước dùng Learn cũ. `Kho.Ma_CN UNIQUE` xác nhận một kho mỗi nhánh; `public/api/nhan-su.php` đã có ngoài Auth, nhưng không có goods/supplier API. Không áp dụng nguyên câu “chỉ Auth” của báo cáo baseline cũ cho checkout hiện tại.
3. Giá trị tồn có căn cứ giá vốn bình quân: physical×average cost, khác available×retail. Có field và routine không có nghĩa report/API đã nghiệm thu. Decimal và rounding cần xác nhận, không dùng giá vốn tham chiếu làm fallback.
4. Ton_Kho có grain SKU–kho; prompt dùng từ sản phẩm–kho. Phải chốt grain, scope inactive/materials/kho rỗng trước count và preference. WarehouseStatus.summarize dedupe theo SKU nên gọi từng kho; không gọi toàn hệ thống làm mất cặp SKU trùng khác kho.
5. Reuse classifier <=min replenishment, <=140% watch và >140% safe của VT04/VT05, giữ scaled decimal validation. Source rule presentation khác server signoff. Giá trị invalid giữ unknown; không thêm ngưỡng theo ảnh.
6. Bien_Dong_TK có quantity delta không chứng minh snapshot lịch sử giá vốn hoặc định mức. Chưa đủ cơ sở tính KPI kỳ trước; thiếu dữ liệu/denominator zero dùng —, không dựng lịch sử.
7. Phieu_NH.Nha_Cung_Cap là text của chứng từ, CT_PNH.Don_Gia_Nhap là giá nhập theo chứng từ. Không tạo supplier identity, quote hiện hành, quote history, eligibility hay preference bằng cách suy từ các trường này.
8. Thiếu supplier master/relationship/preference nghĩa là save và VT05 đọc lựa chọn cùng nguồn đang BLOCKED. Không localStorage/fake success, không viết vào tên NCC trên phiếu nhập để thay đổi preference. Backend khác nếu có phải chỉ định commit/contract rồi audit lại.
9. Nhân sự có quan hệ branch và role, không có phụ trách SKU. Có thể đề xuất danh sách VT04 cùng nhánh nhưng cần contact scope rõ; workforce endpoint không tự trở thành warehouse contact API.
10. Reuse executive shell, tooltip fixed-body/rAF/clamp và panel focus patterns; chỉ mở gate goods trong phạm vi được giao sau xác nhận. Legacy system-products chưa thuộc executiveShell, vì vậy không chỉ thêm view rồi để demo renderer còn chạy.
11. Workbook phân công không tìm thấy trong checkout/GitHub directory theo tên. Dẫn reference ownership và ghi thiếu xác minh Excel; không tự xác nhận editor chung, deadline hoặc trạng thái Excel.
12. Static review chỉ chứng minh file checkout. Live schema, data totals, ACL, save concurrency, responsive bốn viewport chưa chạy; không ghi VERIFIED từ audit hoặc từ test của module khác. Bảo toàn local changes, không commit/push/merge.
