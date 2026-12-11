# Ma trận phụ thuộc

INDEPENDENT chạy logic riêng với schema/fixture. CONTRACT_REQUIRED cần signature chốt. IMPLEMENTATION_REQUIRED cần implementation thật khi chạy. INTEGRATION_REQUIRED cần hai bên kiểm thử đầu cuối.

| Luồng | Bên dẫn / bên cung cấp | Phụ thuộc | Phân loại và cách làm song song |
|---|---|---|---|
| Chi nhánh, tồn/giá vốn, nhập, kiểm kê, hao hụt, danh mục dịch vụ, loại/phòng/gói, tính phí lưu trú, báo cáo, logic tài chính | Minh | SQL, fixture | INDEPENDENT cho Model/Service. Endpoint thật cần guard từ Lương. |
| Auth/session/guard, tài khoản/địa chỉ, khách/nhân viên/thú cưng, sản phẩm/SKU/tìm kiếm, logic giỏ, chiến dịch quyên góp | Lương | PDO/schema baseline | INDEPENDENT với fixture. Reset email cần khóa HMAC, SMTP và UI đích. |
| Chi nhánh, đặt lịch, lưu trú, báo cáo nội bộ | Minh / Lương | account, customer, employee, branch, role; Pet ownership; employee state | CONTRACT_REQUIRED để viết nghiệp vụ. IMPLEMENTATION_REQUIRED để cho request thật đi qua guard. |
| Nhập kho, báo cáo và hóa đơn đơn | Minh / Lương | sản phẩm/SKU, đơn và chi tiết snapshot | CONTRACT_REQUIRED, kiểm thử DTO hoặc hàng SQL mẫu. |
| Checkout, POS, hủy, xuất | Lương / Minh | giữ, giải phóng, xuất, giá vốn, voucher và hóa đơn, thanh toán | CONTRACT_REQUIRED trước khi ghép. INTEGRATION_REQUIRED để chứng minh commit/rollback và không trừ tồn hai lần. |
| Trả hàng và hoàn tiền | Lương / Minh | nhận lại tồn, giá vốn gốc, hoàn tiền | IMPLEMENTATION_REQUIRED khi thực hiện giao dịch thật. INTEGRATION_REQUIRED cho lỗi một phần và đối soát. |
| Đặt lịch xác thực, phòng và check thú cưng, phân công, lịch sử dịch vụ | Minh / Lương | Auth, chủ sở hữu, Employee, lịch sử | INTEGRATION_REQUIRED cho lệch chi nhánh, trùng phòng và dữ liệu chéo khách. |
| Thanh toán đơn và ghi nhận tài chính quyên góp | Minh + Lương | snapshot đơn/lượt, khóa idempotency, trạng thái thanh toán | INTEGRATION_REQUIRED, thử response đến muộn và gọi lặp. |

Khi chưa có implementation, dùng interface đã xác nhận, fixture hoặc test double trong test. API production giữ xác thực và phân quyền, trả lỗi phù hợp khi dependency chưa sẵn sàng. Không tạo Service giả báo thành công giao dịch. Ghi riêng phần đã kiểm thử độc lập và phần chưa chạy đầu-cuối. [Chữ ký Service đề xuất](service-contract.md).

Kho online: BE-STOCK-BRANCH đã **CONFIRMED bởi Minh ngày 11/12/2026**, Lương chấp thuận trong bản nghiệm thu: không kho tổng/điều chuyển, mỗi chi nhánh một kho; SKU + chi nhánh khách chọn, không cộng gộp; FE nhận số lượng cụ thể từ BE và BE kiểm lại khi đặt hàng. Quyết định này không giải phóng blocker Service/DTO/endpoint/transaction; giỏ nhiều chi nhánh, thời điểm/thời hạn giữ và policy hủy còn BE-STOCK-POLICY. Phối hợp qua [Integration Skill](../../pawnest-integration/SKILL.md) và [phân công theo Excel](../../pawnest-integration/references/team-ownership.md).


Phân công chi tiết vẫn PROPOSED. Core có sẵn không đồng nghĩa lookup/Service/CRUD đã có; xem [kiến trúc](architecture.md). BE-BASELINE đã chọn source Lương nhưng không chốt thay các policy chưa thống nhất. Giữ blocker đúng phạm vi tại [quyết định](pending-decisions.md).
