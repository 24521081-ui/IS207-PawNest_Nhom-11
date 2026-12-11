# Kiểm thử trước merge

| Lớp | Kiểm tra |
|---|---|
| Môi trường | PHP, extension, MySQL, DSN, charset, timezone, đường dẫn cấu hình và quyền session; xác nhận cùng commit + phiên bản Skill |
| Cú pháp / wiring | php -l cho file đổi, node --check nếu Node sẵn có. So khớp require/include, namespace, function/class, handler, args, kiểu, route và assets |
| DB | Đối chiếu bảng/cột/ENUM, FK/CHECK, trigger, thủ tục và view. Dùng database thử. Chạy seed và 09 khi có môi trường tách biệt. |
| API | JSON hợp lệ và không hợp lệ, status, quyền, thiếu CSRF, session hết hạn, chủ sở hữu và chi nhánh sai, lỗi DB dùng response chung. |
| Tích hợp | Checkout→giữ/xuất/hủy tồn; trả hàng→nhập lại và hoàn tiền; hóa đơn/cọc; đặt lịch→Auth/Pet/nhân viên; trùng phòng; rollback; gửi trùng; UI hiểu lỗi và không xóa dữ liệu nhập. |
| Git | git diff --check, kiểm untracked và ignored, đọc từng diff dự kiến stage. |

Ghi môi trường, fixture, bước chạy, expected, actual, commit và trạng thái. Phân loại riêng Git conflict, syntax, runtime, integration, DB và business logic. PHP lint chỉ chứng minh parse. Kiểm side effect, số bản ghi, tồn và snapshot sau lỗi. Giữ transaction và dữ liệu thật ngoài ca thử destructive. Xem [Checklist và kết quả khảo sát](../../../../docs/integration/handover-checklist.md) và [lịch sử test Auth](../../../../docs/API_Auth.md).
