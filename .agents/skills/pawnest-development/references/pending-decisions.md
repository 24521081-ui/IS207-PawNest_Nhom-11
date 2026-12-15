# Quyết định và vấn đề còn mở

Ngày 11/12/2026 · Skill 1.0.1. Bảng giữ người xác nhận và trạng thái tại mốc quyết định. Ghi chú hiện trạng sau bảng đối chiếu source sau refactor. CONFIRMED phải ghi người/ngày/phạm vi; quyết định Minh trong phiên không phải chữ ký cả hai. Báo cáo Lương dùng AGREE/AGREE_WITH_CHANGES là ý kiến phía Lương, không tự chốt policy cho Minh. SUPERSEDED là phương án cũ không áp dụng, không có nghĩa đã sửa code.

M/L trước Dxx chỉ Skill cũ Minh/Lương; ID INT/BE là chủ đề review Lương. Dxx hai bên có nghĩa khác nhau. Dùng ID có tên dưới đây cho công việc mới.

| ID mới (alias cũ) | Kết luận hoặc việc cần chốt | Người xác nhận / ảnh hưởng | Trạng thái |
| --- | --- | --- | --- |
| BE-BASELINE (M:D02/D16; L:D02/D06; BE-PDO/ROUTER) | Giữ source Lương main@839d2ca, Config/database.php, database/, allowlist index, Auth nguyên khối; không relocation/ghép source cũ | Minh xác nhận 11/12/2026, Lương đã đối chiếu checkout 839d2ca và chấp thuận nền | CONFIRMED phạm vi kiến trúc |
| BE-SKILL (BE-SKILL cũ) | Giữ Backend pawnest-development 1.0.1. Đồng bộ với Frontend Final và Integration 1.0.0-rc.1 qua AGENTS.md | Đợt đồng bộ đã được duyệt và đưa lên nhánh docs tại 22d2254; đợt tổ chức hệ thống chờ Lương review trước cập nhật main | Nền Backend CONFIRMED; review gói đồng bộ PENDING |
| BE-GIT (M:D16) | Yêu cầu giữ main và không thao tác Git thuộc đợt hợp nhất BE 1.0.1 ban đầu; nhiệm vụ mới theo [quy trình Git chung](../../pawnest-integration/references/handover.md) | Minh xác nhận phạm vi đợt 1.0.1 ngày 11/12/2026 | CONFIRMED |
| BE-DB-BASELINE (M:D01; L:D01; BE-DATABASE) | Dùng file database/ hiện hành để tham chiếu; tên V3/v4 vẫn không nhất quán; cần so hash/live schema hai máy trước nghiệm thu SQL đầy đủ | Minh + Lương; file hashes ở database.md; không import lại | PENDING xác minh hai máy |
| BE-LOCAL (M:D18; L:D03) | PDO local đã nối 8.4.11/paw_nest/utf8mb4, Vai_Tro 6 dòng; ignore đã đúng. Session XAMPP lỗi quyền đã dùng override runtime | Kết quả máy Minh trong phiên; máy Lương chưa thử | PASSED kiểm thử local; PENDING môi trường Lương |
| BE-AUTH-SCOPE (M:D05; L:D04/D05; BE-AUTH) | Giữ hàm guard/stamp; CRUD role/branch/owner, timeout và quyền liên chi nhánh từng endpoint còn cần chốt | Lương + Minh, FE nhận quyền; không cấp quyền từ menu | PENDING nghiệp vụ |
| BE-REGISTER (L:D17; BE-REGISTER) | Form gửi `password_confirmation`. Chrome kiểm xác nhận lệch và đăng ký thành công. | Lương + Mỹ theo Excel hàng 5 | IMPLEMENTED và TESTED trên fixture |
| BE-RESET (L:D17; BE-PASSWORD-RESET) | HMAC hiện tại dùng cột gốc. Landing đã nối, reset đã thử trên fixture. Relay môi trường đích, khóa/quota/proxy cần cấu hình và thử | Lương + FE + người vận hành, không gửi email trong task docs | API và landing IMPLEMENTED. Relay môi trường đích PENDING |
| BE-ROUTER (M:D06; L:D06; BE-ROUTER) | Giữ whitelist nội bộ. Proposal chuyển nạp routes/web.php/tách minh/luong SUPERSEDED cho nền hiện tại; route nghiệp vụ mới cần nhiệm vụ riêng | Minh chọn nền; shared editor/ma trận quyền route mới chờ cả hai | CONFIRMED giữ hiện trạng / PENDING mở rộng |
| BE-API-AJAX (M:D07/D08; L:D07/D08/D09; INT-API) | Giữ envelope/auth 400/P.api JSON; errors/422, FormData/abort, token khi lỗi/phiên hết hạn và kiểu tiền/ngày API mới chưa chốt | Minh + Lương + FE | PROPOSED phần mở rộng |
| BE-SERVICE (BE-SERVICE; M:D04) | Constructor PDO vs PDO mỗi method; tên/namespace/require, DTO/nullable/exception/output và method tối thiểu cần chốt | Owner + consumer; service-contract.md là nguồn proposal duy nhất | PROPOSED / NOT_IMPLEMENTED |
| BE-TRANSACTION (M:D09; L:D10; BE-TRANSACTION) | SQL CALL yêu cầu caller READ COMMITTED; register tự transaction. Chủ tx từng use case, thứ tự khóa, replay/key/retry chưa chốt | Minh + Lương; không nested tx/commit con | PENDING wiring |
| BE-STOCK-BRANCH | Áp dụng đầy đủ [chính sách kho chi nhánh](business-rules.md#be-stock-branch--chính-sách-kho-chính-thức) | CONFIRMED bởi Minh ngày 11/12/2026; Lương chấp thuận trong bản nghiệm thu; business-rules.md là chính sách, Service/API mới vẫn proposal | CONFIRMED phạm vi nghiệp vụ nêu trên; không chứng nhận triển khai/test |
| BE-STOCK-POLICY | Giỏ đa CN, 48 giờ, giữ khi chốt, 15 phút thanh toán trước, hủy trước xuất đã chốt ngày 15/12 | Minh + Lương. Giỏ và hủy COD đã có. Ghi checkout chờ định vị/phí, thanh toán chờ provider | PARTIAL |
| BE-AUTH-REPORT-MINH | Minh báo cáo đã kiểm thử đăng nhập/đăng ký trên localhost. Chưa đủ test case, expected/actual, payload, version/hash và bằng chứng chi tiết; không gán PASSED cho ca chưa xác minh | Minh báo cáo ngày 11/12/2026; xem testing.md | Báo cáo chưa xác minh; ca chi tiết NOT_TESTED trong đợt 1.0.1 |
| BE-STOCK-RETURN (M:D10/D17; L:D11) | Actor checkout nullable/audit; SP hủy/trả đổi cả trạng thái; RETURN_IN trong SP đã tính bình quân nhưng README bảo BE tính trước | Minh + Lương; cần một nơi tính/ghi, không sửa SQL trong đợt này | PENDING, chặn tích hợp phần ảnh hưởng |
| BE-POS (M:D10; L:D11) | SP order kho chỉ online, POS_OUT ENUM không chứng minh có flow POS; chốt giá vốn/trạng thái/thanh toán/audit | Minh + Lương | PENDING |
| BE-INVOICE (M:D11; L:D12) | Array vs void, bill DTO, snapshot/tổng/giảm/phụ thu, invoice replay và thời điểm phát hành | Minh owner + Lương consumer | PROPOSED |
| BE-PAYMENT (M:D12; L:D13) | Công nợ source vs invoice, DTO request, callback xác thực/amount/key/ref, cọc/hoàn/gốc/replay/trễ; SP quyên góp đã ghi tiền | Minh + Lương, gateway chưa có implementation | PENDING / NOT_IMPLEMENTED Service |
| BE-VOUCHER (M:D13; L:D14) | Scalar vs array, Giam vs Giam_Gia, phạm vi/subtotal/phân bổ/khách vãng lai/lượt hủy; không tạo usage table giả | Minh + Lương | PROPOSED |
| BE-LOOKUP (M:D15; L:D15) | Khách/thú/NV/SKU/đơn DTO và scope; Ma_CN nullable, khác actor/id không được tự ép | Lương owner + Minh consumer | PROPOSED / NOT_IMPLEMENTED |
| BE-OWNERSHIP (M:D14; L:D16; BE-OWNERSHIP) | Phân công màn/luồng đối chiếu Excel; editor shared xác định theo từng task | Minh + Lương + FE | PROPOSED phân công chi tiết |
| BE-TIMEZONE (M:D03; L:D18) | PHP/DB/FE timezone, DATETIME/offset, rounding và thời điểm tính phí/event/voucher cần thống nhất | Minh + Lương | PENDING |

Khi chốt: ghi người/ngày/commit hoặc hash, scope, input/output/lỗi/chủ transaction/test; cập nhật đúng reference liên quan. Không đổi cả bảng sang CONFIRMED chỉ vì Skill đã phát hành. Dependency bị chặn không dừng phần độc lập được giao.

## Ghi chú implementation sau refactor

- BE-REGISTER: form hiện gửi `password_confirmation`. Đợt Chrome sau merge đã kiểm sai xác nhận và đăng ký thành công. Dòng khảo sát cũ và báo cáo Minh ngày 11/12 giữ nguyên mốc riêng. Form đăng nhập đã gửi `identifier`, gồm email hoặc SĐT.
- BE-RESET: PHPMailer/STARTTLS và hai action reset đã có, khớp [vận hành reset](auth-operations.md). Trang nhận fragment đã triển khai. Vận hành SMTP môi trường đích tiếp tục cần kiểm thử.
- BE-LOOKUP và BE-SERVICE: [helper PHP hiện có](service-contract.md#helper-php-đang-chạy) phục vụ các luồng đã triển khai. Hợp đồng lookup/Service đề xuất, DTO và quyền cho luồng mới giữ trạng thái trong bảng.
- Quy ước endpoint/action và guard hiện tại nằm ở [hợp đồng API](../../../../docs/API.md) và [chữ ký PHP](integration-contract.md). [Báo cáo refactor và kiểm thử](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md).

Áp dụng [quyết định 15/12](../../../../docs/integration/decisions-15-12-luong.md) trước kết luận lịch sử 11–12/12 cùng chủ đề. C5 thiếu CN tạo hồ sơ đáng tin cậy. C6 thiếu xác minh danh tính. B3 chờ nguồn khoảng cách và cấu hình phương thức giao. B5–B6 chờ cổng và đối soát của Minh. B8 chờ ghi nhận thực thu và quy trình hoàn. Audit tiếp tục PENDING.
