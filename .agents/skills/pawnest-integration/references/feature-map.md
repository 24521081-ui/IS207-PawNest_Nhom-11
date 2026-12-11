# Bản đồ tích hợp PawNest

Nguồn đối chiếu gồm Frontend Integration Input, nghiệm thu BE phía Lương, baseline 839d2ca và sheet Kế hoạch. [Phân công theo màn và editor](team-ownership.md). API ngoài Auth cần hợp đồng theo từng tính năng.

| Luồng | FE màn/file tham chiếu | BE phụ trách theo báo cáo | Dữ liệu/hành động cần hợp đồng | Hiện trạng khảo sát |
|---|---|---|---|---|
| Auth | XacThuc.js, Chung.js, XacThuc/ | Lương | 6 action Auth, session, redirect | Có API; lệch confirm/reset |
| Hồ sơ/địa chỉ/thú cưng | TaiKhoan.js, TaiKhoan/ | Lương | hồ sơ, địa chỉ mặc định, pet CRUD/chủ, lịch sử dịch vụ Minh cấp | Cập nhật demo, địa chỉ còn sườn |
| Nhân viên/tài khoản/quyền | VanHanh/, layout/menu | Lương; Minh review scope | danh sách, thêm/sửa, trạng thái, role/CN | Sườn nội bộ |
| Chi nhánh | ChiNhanh.js, CuaHang/ChiNhanh/ | Minh | địa chỉ/giờ/liên hệ, trạng thái và kho | Mock |
| Catalog/SKU | SanPham.js, CuaHang/SanPham/ | Lương; tồn Minh | list/filter/detail, giá/ảnh, tồn theo SKU/branch, khoảng cách | Mock giới hạn 20 |
| Giỏ/mua ngay/checkout | Chung.js, GioHang.js, DatHang.js | Lương; Minh tồn/voucher | SKU/CN/qty, lựa chọn và quote, giao, lỗi thiếu tồn, trạng thái | Demo local |
| Đơn/đổi trạng thái | DonHang.js, ThanhToan.js, TaiKhoan/DonHang/, VanHanh/ | Lương; Minh xuất/hóa đơn | list/detail, snapshot, hủy/xuất, phạm vi owner | Demo/sườn |
| Dịch vụ/phòng/giá | CuaHang/DichVu, LuuTru, VanHanh/ | Minh | dịch vụ theo CN, loại phòng, gói, giới hạn, khả dụng | Mock/sườn |
| Booking | DatLich.js, CuaHang/DatLich/ và TaiKhoan/LichDat/ | Minh; Lương pet/user/NV | Grooming/phòng/kết hợp, check/quote, cọc, lịch, hủy | Mock |
| Lễ tân/chăm sóc | VanHanh/LichDat/, nhật ký lưu trú | Minh; Lương NV | duyệt/nhận/trả, phân công, nhật ký, phụ thu, hao hụt | Sườn |
| Kho/nhập/kiểm kê | VanHanh/Kho/, Kho.js | Minh; Lương SKU/NV | tồn, phiếu, chi tiết, duyệt, biến động | Sườn; điều chuyển ngoài phạm vi nghiệp vụ hiện hành |
| POS | VanHanh/ | Lương điều phối; Minh kho/tiền/bill | giỏ tại quầy, SKU, qty, thanh toán và in bill | Chưa có luồng thật |
| Trả hàng | VanHanh/, lịch sử đơn | Lương; Minh nhận kho/hoàn | nguồn đơn, lý do, qty, nhận lại, hoàn | Chưa nối |
| Voucher/cọc/thanh toán/bill | DatHang.js, DatLich.js, ThanhToan.js, giao dịch | Minh; Lương order/donation | quote, giao dịch, đối soát, refund, chi tiết bill | Demo/thiếu UI |
| Quyên góp | QuyenGop.js, ThanhToan.js, TaiKhoan/QuyenGop/ | Lương; Minh xác nhận tiền | đơn vị/chiến dịch, QR, giao dịch, lịch sử | Demo |
| Dashboard/báo cáo | VanHanh/BaoCao/ | Minh; Lương nguồn đơn/trả/QG | chỉ số, thời gian, phạm vi CN/hệ thống | Sườn |

Tra route/View/CSS/JS/events và mock tại [kiểm kê Frontend](../../../../docs/frontend/frontend-integration-input.md). Layout cửa hàng nhúng `pawnest-data`; `Chung.js` giữ state demo, `DatLich.js` giữ bản nháp lịch, `SanPham.js` lưu mua ngay trong sessionStorage. Router tài khoản VT01 chạy ở baseline; VanHanh mới có sườn.

## Giao diện sáu vai trò — phạm vi thiết kế, chưa là ACL chính thức

| Role | Màn cần xây dựng/kiểm tra | Scope server |
|---|---|---|
| VT01 Khách hàng | cửa hàng, booking, giỏ, đơn, tài khoản, pet, quyên góp | bản ghi đúng chủ; catalog công khai theo contract |
| VT02 Lễ tân | lịch, tiếp nhận/trả, POS, bill/thu tiền theo quyền | chi nhánh actor |
| VT03 Chăm sóc | lịch phân công, nhật ký, grooming, hao hụt | chi nhánh và phân công nếu nghiệp vụ yêu cầu |
| VT04 Kho | tồn, nhập, kiểm kê, biến động, nghiệp vụ kho được cấp | chi nhánh actor |
| VT05 Quản lý chi nhánh | dashboard, nhân viên/phòng/dịch vụ, duyệt theo quyền | chi nhánh actor |
| VT06 Tổng quản lý | dashboard toàn hệ thống, chi nhánh, danh mục, báo cáo | toàn hệ thống khi action cho phép |

Mỹ/Định duyệt layout nội bộ dùng chung, sidebar/header/menu, bảng/form/modal/status, responsive; không tạo sáu hệ component. Token ghi nhận #003459, #fff8eb, #f7dba7, Be Vietnam Pro/Arial; chưa là duyệt thiết kế cuối. BE xác nhận từng action, view/create/edit/approve/cancel và scope trong contract. FE không tự cấp quyền vì thấy menu.

## Dependency nội bộ BE liên quan tích hợp

Tra provider, consumer và tình trạng từng chữ ký ở [Shared Service Contract](../../pawnest-development/references/service-contract.md) và [nghiệm thu Lương](../../../../docs/integration/luong-backend-skill-acceptance.md). Baseline có Auth guard; các PHP Service đề xuất cần kiểm implementation trước khi gọi. Xem [điểm chặn tích hợp](business-gates.md).
