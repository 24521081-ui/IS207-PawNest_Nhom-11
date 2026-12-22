# VT06 Executive V2.4 — Learn

22/12/2026, `fe/my@acc3085`. [Audit](../../handover/vt06-executive/AUDIT.md), [báo cáo/bằng chứng](../../handover/vt06-executive/REPORT.md), [checkpoint](../../handover/vt06-executive/VT06_Executive_V2.4_Checkpoint.md).

1. Kiểm checkout thực tế: Auth API duy nhất không chứng minh có analytics của bản demo TEMP. Chỉ data directory chi nhánh có thể đọc theo schema; số liệu giao dịch vẫn BLOCKED.
2. Dashboard tổng thuộc Định, Minh đối soát, Lương dữ liệu đơn/trả; workbook vắng phải ghi chưa đối chiếu, không tự điền deadline.
3. Mount theo role + route, giữ diff cũ của shared layout. Không nạp Management/StaffDemo/AdminConsole trên màn mới. Không chuyển quyền VT06 thành VT05 khi xem riêng chi nhánh.
4. Missing/error/empty/0/không kỳ đối chiếu phải khác nhau. Không vẽ chart từ — hoặc dùng giá vốn hiện tại thay cost lịch sử. CT_Don_Hang có snapshot Gia_Von_Khi_Ban nhưng không chứng minh service cost/recognition/refund đã đủ.
5. Server totals riêng, đặc biệt unique KH toàn hệ thống; không cộng khách nhánh hoặc lấy trung bình tỷ lệ/AOV. Presentation nhận totals đã tính ở nguồn, không tái tổng hợp lịch sử trong browser.
6. Sáu kỳ calendar có caller timezone explicit, clamp tháng/ngày nhuận, đối chiếu kỳ đang chạy. Test helper không phê duyệt cutoff/timezone live; BE-TIMEZONE vẫn pending.
7. Tooltip kính dùng body fixed overlay, background rgba trắng .28, backdrop blur 8, opacity nội dung 1; client coordinates/translate3d theo viewport. Nội dung đổi theo data point; vị trí theo pointermove; không redraw chart khi rê. Hide khi rời plot/tab/filter/scroll/Escape; focus và tap có đường thao tác.
8. Hover fill line phải là path theo revenue đến điểm chọn; baseline hỗ trợ miền âm, không dùng hình chữ nhật phủ plot. Current/previous bars chung scale; heatmap từ event timestamp thật; Top6 mẫu số là toàn bộ metric; frequency intensity theo giá trị.
9. Fixture chỉ trong handover và Playwright response interception. Không query parameter bật fixture ở production, không nhập fixture vào public JS. CSV fixture không phải export production; runtime thiếu nguồn phải khóa export.
10. Header/shared CSS cũ có nền kem và khoảng cách lớn: override trong scope VT06, kiểm kích thước thật ở 1280×720. Screen-reader text phải có vị trí neo rõ để tránh tạo scroll overflow. Bảng paginate, totals đứng riêng.
11. Filter HTML GET dùng server validation, giữ tab bằng input enum được frontend allowlist; không có request async trễ ghi đè. Khi nối fetch sau này cần AbortController/epoch và snapshot consistency riêng.
12. 37 PHP assertions + 37 browser groups chỉ chứng minh phạm vi đã chạy. Live DB/ACL/recognition/reconciliation/export chưa được kiểm; đa browser/fallback/performance production chưa chạy. Trạng thái UI_IMPLEMENTED/READY_FOR_INTEGRATION, analytics BLOCKED.
