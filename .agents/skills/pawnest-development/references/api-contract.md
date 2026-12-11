# Router, request và response

HTML đi qua `public/index.php?trang=...`, API đi qua whitelist method/action ở `public/api/auth.php`. HTML dùng query string qua `thamSo`. API auth nhận object JSON qua `php://input`. POST ghi dữ liệu cần CSRF. Đăng xuất cho phép body rỗng. Các API hiện có dùng `success: boolean`, `message: string`, `data: object|null`, `csrf_token: string|null`. Field `errors` và 422 cho validation là đề xuất. Giữ 400 cho auth hiện tại. Status còn có 200, 201, 401, 403, 404, 405, 409, 500 và 503. JSON không chứa warning, stack trace hay SQL.

[Chi tiết request/response theo action](../../../../docs/API_Auth.md). Với API mới, ghi mã chức năng, method, endpoint, path/query, kiểu JSON/FormData, response, lỗi, file/handler, guard/role/phạm vi, consumer FE/BE và ba trạng thái trước tích hợp. Thống nhất ISO 8601 kèm timezone khi truyền thời điểm, ngày lịch dùng YYYY-MM-DD nếu hợp đồng chọn. Tiền VND cần chốt kiểu decimal string hoặc integer theo nghiệp vụ, giữ độ chính xác của DECIMAL.

Mọi dòng bên dưới dùng `public/api/auth.php?action=...`. FE owner còn PENDING, BE owner đề xuất Lương. P = PENDING thống nhất. Kết quả test thuộc phiên bản ghi trong tài liệu auth.

| ID / action | Method | Handler và guard | FE hiện thấy | Thống nhất / triển khai / kiểm thử |
|---|---|---|---|---|
| AUTH-01 register | POST | registerAccount, CSRF | XacThuc.js gửi API, còn thiếu confirm | P / IMPLEMENTED API / PASSED API, BLOCKED form hiện tại |
| AUTH-02 login | POST | loginAccount, CSRF | XacThuc.js gửi email legacy | P / IMPLEMENTED / PASSED API trước lần khảo sát |
| AUTH-03 logout | POST | requireLogin + endAuthSession, CSRF | XacThuc.js | P / IMPLEMENTED / PASSED API trước lần khảo sát |
| AUTH-04 me | GET | requireLogin | Consumer hiện dùng dữ liệu do PHP nhúng | P / IMPLEMENTED / PASSED ca khách nhận 401 và CSRF trong lượt khảo sát |
| AUTH-05 forgot-password | POST | requestPasswordReset, CSRF | UI hiện báo chưa có | P / IMPLEMENTED HMAC / PASSED SMTP giả lập; chờ cấu hình email thật và UI |
| AUTH-06 reset-password | POST | resetPassword, CSRF | Chưa thấy consumer | P / IMPLEMENTED HMAC / PASSED schema V3 tạm; chờ cấu hình khóa và UI |

Nếu cần chia route, đề xuất `routes/minh/` cho chi nhánh, kho, dịch vụ, lưu trú, lịch đặt, hóa đơn, thanh toán, báo cáo và `routes/luong/` cho auth, tài khoản, khách/nhân viên, thú cưng, sản phẩm, giỏ, đơn, trả hàng, quyên góp. `routes/web.php` chỉ điều phối khi hai owner xác nhận cách nạp. Working tree hiện chưa áp dụng thiết kế đó.
