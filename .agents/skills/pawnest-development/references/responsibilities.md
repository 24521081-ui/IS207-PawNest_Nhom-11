# Phân công đề xuất

Trạng thái toàn bảng **PROPOSED**. Xác nhận bởi cả hai trước khi đổi owner hoặc tạo core mới. Owner nghiệp vụ xác nhận quy tắc, owner Service quản lý implementation, consumer gọi hợp đồng. Hai bên cùng kiểm thử đầu cuối.

| Owner | Phạm vi chính | Consumer/phối hợp |
|---|---|---|
| Minh | SQL và dữ liệu mẫu, PDO sau khi chốt. Chi nhánh và kho; tồn, giữ/giải phóng, xuất, nhận hàng trả, nhập, kiểm kê, hao hụt, biến động, giá vốn | Lương gọi kho từ đơn/trả hàng |
| Minh | Grooming, dịch vụ theo chi nhánh, slot, vật tư. Loại phòng, phòng, gói, điều kiện và khả dụng. Đặt grooming/phòng/kết hợp, duyệt/hủy, phân công, nhận/trả phòng, nhật ký và phụ thu | Dùng Auth, Pet và Employee do Lương cung cấp |
| Minh | Voucher, hóa đơn và in bill, cọc, thanh toán, hoàn tiền, báo cáo tồn/doanh thu/giá vốn/lãi gộp/dịch vụ/lưu trú/chi nhánh | Lương gọi tài chính khi checkout, trả hàng, quyên góp |
| Lương | Đăng nhập/đăng ký/đăng xuất/đổi mật khẩu, session, Auth và guard. Tài khoản, trạng thái, khách, địa chỉ, nhân viên và thú cưng | Minh dùng danh tính/role/chi nhánh và kiểm chủ sở hữu |
| Lương | Danh mục, sản phẩm, SKU, hình ảnh, giá bán, tìm kiếm/lọc. Giỏ, phương thức giao, đặt đơn/bán tại quầy, duyệt, theo dõi, hủy và hoàn thành | Tồn đọc qua kho của Minh. Order contract cho hóa đơn |
| Lương | Yêu cầu trả hàng, duyệt, hoàn tất, đơn vị nhận, chiến dịch và quyên góp | Minh chịu logic nhập lại và hoàn tiền/đối soát |

FE owner theo module đang PENDING. Xem [File Ownership](file-ownership.md) cho quyền ghi thực tế. Hai implementation độc lập có thể dùng fixture, nhưng phần chính thức chỉ có một owner kỹ thuật mỗi Service.
