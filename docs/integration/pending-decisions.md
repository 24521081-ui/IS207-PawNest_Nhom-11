# Quyết định cần Minh và Lương xác nhận

| ID | Hiện trạng → đề xuất | Người xác nhận | Dependency | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|
| D01 | Bộ SQL tên V3, header 01 ghi v4 → chốt baseline theo commit và checksum | Minh + Lương | Schema và fixture hai máy | BLOCKER tích hợp DB | PENDING |
| D02 | `database(): PDO` ở Config/ working tree và app/Config/ ở HEAD → giữ một đường dẫn và một hàm | Minh + Lương | Mọi Model | HIGH | PROPOSED |
| D03 | .gitignore gõ sai Cdonfig → sửa rule cho file local hiện có rồi kiểm bằng git check-ignore | Owner Git + cả hai | Stage Config hoặc chia sẻ patch có thể lộ secret | BLOCKER đồng bộ cấu hình | PENDING |
| D04 | account_id/credential_stamp/csrf → dùng hồ sơ currentUser/requireLogin hiện có | Lương + Minh | Phiên và danh tính cho booking | HIGH | PROPOSED |
| D05 | requireRole, requireDataScope → giữ guard hàm; chốt danh sách role cho từng route | Lương + Minh | Quyền branch/ownership | HIGH | PROPOSED |
| D06 | Whitelist trong index, routes/web.php chưa nạp → chốt điểm đăng ký và một người sửa | Minh + Lương | Routes HTML/API | HIGH | PENDING |
| D07 | Parse/validate JSON ở endpoint/Controller → tái sử dụng quy ước; xem helper khi API thứ hai cần | Minh + Lương | Request và lỗi | NORMAL | PROPOSED |
| D08 | Envelope success/message/data/csrf_token → giữ cho auth, thảo luận errors và 422 cho API mới | FE + BE | Client parser | HIGH | PROPOSED |
| D09 | P.api JSON cùng origin, CSRF header → giữ nguyên; chốt FormData khi có nhu cầu thực tế | FE + Lương | Phiên, AJAX | HIGH | PROPOSED |
| D10 | SQL SP cần caller transaction; register tự quản lý → chốt owner checkout/booking và same PDO | Minh + Lương | Khóa dòng/idempotency | BLOCKER tích hợp ghi | PENDING |
| D11 | Kho SP đã có, PHP Service chưa thấy → chốt hold/release/ship/receiveReturn, POS và giá vốn | Minh + Lương | Checkout, bán tại quầy, trả hàng | BLOCKER checkout thực | PENDING |
| D12 | SP hóa đơn đã có → chốt snapshot, trạng thái, output và thời điểm phát hành | Minh + Lương | Đơn/lịch, bill | HIGH | PROPOSED |
| D13 | Bảng thanh toán và trigger đã có → chốt DTO, cọc, gateway, request key, hoàn tiền | Minh + Lương | Đối soát tài chính | BLOCKER giao dịch thật | PENDING |
| D14 | SP voucher có OUT giam → chốt áp dụng, giảm theo dòng, khóa lượt và hủy | Minh + Lương | Checkout/booking | HIGH | PENDING |
| D15 | Chưa thấy PHP contract User/Pet/Employee/Product/Order riêng → chốt row tối thiểu và scope | Lương + Minh | Phân công, kho, hóa đơn | HIGH | PROPOSED |
| D16 | File chung còn chồng lấn → phân công người ghi theo lượt và FE review | Minh + Lương + FE | Router, Config, layout, AJAX | HIGH | PROPOSED |
| D17 | Register API yêu cầu confirm, JS cũ bỏ trống. Reset HMAC cần khóa, SMTP thật và trang nhận liên kết → chốt đợt tích hợp Auth này | Lương + Minh + FE | Register/forgot/reset qua giao diện | BLOCKER cho các luồng UI liên quan | PENDING |
| D18 | PHP CLI Europe/Berlin, MySQL SYSTEM, FE Việt Nam → chốt định dạng và múi giờ từng luồng | Minh + Lương | Giá/phí theo giờ, kiểm trùng, báo cáo | HIGH | PENDING |

Khi chốt, ghi người xác nhận, ngày, commit và cập nhật [Integration Contract](../../.agents/skills/pawnest-development/references/integration-contract.md). Database chưa đồng nhất không cản viết tài liệu hoặc logic độc lập.
