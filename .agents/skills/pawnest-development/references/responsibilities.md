# Phân công nghiệp vụ kế thừa

Phân công Backend đối chiếu sheet Kế hoạch và nghiệm thu Lương. Phạm vi dưới đây gồm cả nghiệp vụ đang triển khai và nghiệp vụ dự kiến. Tra [ma trận dependency hiện hành](dependency-matrix.md) trước khi dùng một helper hoặc endpoint. [Phân công đầy đủ của bốn thành viên](../../pawnest-integration/references/team-ownership.md). Lịch và phân công chi tiết là kế hoạch; editor shared cần xác nhận theo task.

| Owner dự kiến | Phạm vi | Phối hợp |
| --- | --- | --- |
| Minh | SQL/PDO, chi nhánh/kho, nhập/kiểm kê/hao hụt/biến động/giá vốn, giữ/xuất/nhận trả | Lương gọi kho từ đơn/trả hàng |
| Minh | Dịch vụ chi nhánh/grooming/vật tư/slot, loại phòng/phòng/gói/availability, đặt lịch kết hợp/duyệt/hủy/PC_DV/nhận-trả/nhật ký/phụ thu | Lương cung cấp danh tính/chủ thú/NV |
| Minh | Voucher, hóa đơn/in bill, cọc/thanh toán/hoàn, báo cáo tồn/doanh thu/giá vốn/lãi gộp/dịch vụ/lưu trú/chi nhánh | Lương dùng trong checkout/trả/quyên góp |
| Lương | Auth/session/CSRF/role/scope, tài khoản/trạng thái/khách/địa chỉ/NV/thú | Minh dùng danh tính/branch và lookup |
| Lương | Danh mục/sản phẩm/SKU/ảnh/giá bán/tìm-lọc, giỏ/giao hàng/đơn/POS/duyệt/hủy/hoàn thành | Minh cung cấp kho/voucher/tài chính |
| Lương | Trả hàng/điều phối hoàn, đơn vị/chiến dịch/yêu cầu và xác nhận quyên góp | Minh cung cấp nhận tồn/tài chính, tránh ghi tiền hai lần |
| Mỹ / Định theo màn trong Excel | Mỹ Auth khách/catalog/tồn/đơn; Định layout và quản trị, booking/chăm sóc, các mốc chi tiết theo Excel | Không suy từ màn ra editor file chung |

Owner nghiệp vụ quyết policy; owner implementation giữ code; consumer gọi contract và cùng thử đầu-cuối. Không tạo hai lõi Auth/kho/tài chính. Quyền file theo [file-ownership](file-ownership.md), chữ ký duy nhất ở [service-contract](service-contract.md).
