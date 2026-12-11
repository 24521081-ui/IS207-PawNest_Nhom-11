# Kế hoạch trước 15:00 ngày 11/12/2026

Múi giờ UTC+7. Lúc khảo sát khoảng 12:00. Điều chỉnh mốc khởi động còn lại, bảo toàn cửa sổ kiểm thử và bàn giao. Đây là kế hoạch giao việc, ghi hoàn thành khi có bằng chứng.

| Giờ | Minh | Lương | Mốc đầu ra |
|---|---|---|---|
| 12:00–12:20 | Chuẩn hóa Skill, đối chiếu DDL/PDO và SP | Đối chiếu branch và Auth thực tế | 0.1.0-draft, lỗi Config ignore, quyết định nào cần chốt ngay |
| 12:20–12:40 | Chốt PDO, SQL, Kho, voucher, hóa đơn và transaction | Chốt session/guard, HTTP, AJAX và file sở hữu | Hai bên điền review, chọn baseline, ký hợp đồng P0 |
| 12:40–13:15 | Phát triển độc lập chi nhánh, tồn/giá vốn và kiểm phòng trên fixture | Hoàn thiện auth, tài khoản/thú cưng và sản phẩm/giỏ đã chọn | Model/logic đã có ca đơn vị, production dùng guard |
| 13:15–13:45 | Ưu tiên luồng đặt lịch và thủ tục giữ/xuất/hóa đơn thiết yếu | Checkout/giữ tồn/hủy hoặc tích hợp đăng ký có confirm đã chốt | Tối đa các MVP có dependency sẵn, ghi phần dời |
| 13:45–14:10 | Kiểm tra các ca rollback, khóa, lịch trùng, hóa đơn | Kiểm tra lỗi API, scope, request trùng | Triaging integration và rollback |
| 14:10–14:40 | Thử DB/transaction và dịch vụ trên branch tích hợp được phép | Thử PHP lint, JS syntax nếu sẵn có, Auth/API/AJAX | Bảng kết quả, lỗi lặp và owner sửa |
| 14:40–15:00 | Sửa lỗi ảnh hưởng MVP, cập nhật checklist | Đối chiếu diff, contract và danh sách việc còn thiếu | Bàn giao branch + phiên bản; commit/push theo ủy quyền |

Ưu tiên P0 Core/hợp đồng; P1 MVP đầu-cuối; P2 CRUD vận hành bổ sung; P3 báo cáo nâng cao và tối ưu. Nếu bắt đầu trễ thêm, giảm phạm vi P1 và hoãn P2/P3, giữ 14:10–15:00 cho kiểm thử và bàn giao. Chỉ gọi luồng hoàn thành khi có kết quả chạy đủ dependency.
