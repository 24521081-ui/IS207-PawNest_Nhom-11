# Đối chiếu route VT02–VT06 — 22/12/2026

`fe/my@acc3085` + local changes. [Báo cáo](../../handover/route-integration-audit/REPORT.md), [63 route/tab/view](../../handover/route-integration-audit/ROUTE_MATRIX.md).

1. So sánh committed tree, worktree và files untracked riêng. feature/my-vt02-vt06 trỏ nền cũ; fe/merge có backend khác; bộ workspace mới chủ yếu local/untracked fe/my. Không checkout hoặc copy nguyên layout giữa môi trường để “đồng bộ”.
2. Hàng hóa & cung ứng VT06 V3.2 chưa có triển khai trong refs/worktree/history đã khảo sát. AUDIT_COMPLETE không phải UI_COMPLETE. Tên commit complete VT02–VT06 và ảnh thiết kế không thay bằng chứng View/CSS/JS thực tế.
3. Router có thể khai báo Portal cũ nhưng layout override sang View mới. Phải thực thi router hoặc lần toàn bộ conditional dispatch trước kết luận chưa tích hợp. Đã xác nhận 63 trường hợp PHP preview, không chạy live E2E.
4. UI mới gắn route không đồng nghĩa đã nối backend hoặc đã bỏ mọi legacy script. Calendar/phân công/phòng VT02 còn nạp legacy helpers; VT03 và nhiều alias legacy VT04–VT06 vẫn dùng renderer cũ.
5. API tồn tại trên fe/merge không tự có trên fe/my. nhan-su.php local đã có; stock/supplier/lifecycle goods còn thiếu. Không thay backend khi yêu cầu chỉ tích hợp FE.
6. Helper chart/harness không phải workspace hoàn chỉnh cần bật runtime. Thiếu nguồn số liệu phải giữ unknown/unconnected; không tạo fixtures vận hành để minh họa chart.
7. Đọc worktree khác có dubious ownership thì override safe.directory đúng path theo lệnh, không sửa global config hay worktree. Preserve hash các file có trước; mọi evidence mới để riêng.
