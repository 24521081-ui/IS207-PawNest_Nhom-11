# Bảng tích hợp nhân viên 13/12/2026

Mỹ phụ trách FE. Dùng tên trang trong tham số trang của index.php. Tên file JS tính từ public/js. StaffDemo.js giữ fixture. Chỉ Auth đã triển khai. Các thao tác ghi khác bên dưới là yêu cầu hợp đồng PROPOSED, chưa có URL hay API để gọi. BE cần trả trạng thái, version mới và số liệu chuẩn sau mỗi lần ghi. Không khai chi nhánh hoặc quyền bằng query.

Role | Chức năng | Excel | Use Case | Route | File | API | Request → Response | Quyền | Mock/API | Blocker
---|---|---|---|---|---|---|---|---|---|---
VT02–04 | Phiên | 4,9 | Tài khoản | dang-nhap, dashboard | XacThuc.js, LeTan.js, AdminConsole.js | public/api/auth.php GET me, POST login, logout | thông tin đăng nhập hoặc phiên và CSRF → user, role, CN | Auth | API | Thiếu tài khoản VT03–04
VT02–04 | Hồ sơ | 6 | Tài khoản | le-tan-tong-quan, care-profile, warehouse-profile | StaffDemo.js | Thiếu sửa hồ sơ và đổi mật khẩu NV | tên, email, điện thoại hoặc cũ, mới, xác nhận → hồ sơ hoặc lỗi | chính chủ | UI | Lương, update-profile giới hạn VT01
VT02 | Khách và thú | 8,12,34 | TC | le-tan-khach-hang, le-tan-chi-tiet-khach-hang | LeTan.js | Thiếu tra cứu và lịch sử | q, trang, id → khách, thú và lịch tại CN | xem | Mock | Lương và Minh
VT02 | Lịch và tiếp nhận | 25–28,33,36,44 | DV | le-tan-lich-dat, le-tan-chi-tiet-lich-dat | LeTan.js | Thiếu list, detail, duyệt, từ chối, nhận | ngày, loại, trạng thái, id, version, lý do, tình trạng → cọc, khả dụng, phòng, giờ nhận | Pending hoặc đã duyệt | Mock | Minh khóa theo slot và phòng
VT02 | Đơn | 30–31,35 | DMH | le-tan-don-hang, le-tan-chi-tiet-don-hang | LeTan.js | Thiếu list, detail, duyệt, hủy | id, version, lý do → lịch sử, giữ chỗ, hoàn | Pending trực tuyến | Mock | Lương và Minh
VT02 | POS | 15,32,42,54 | DMH | le-tan-pos | LeTan.js | Thiếu catalog, quote, thu, in lại | khách, SKU, SL, voucher, phương thức, request key → giá, tồn, giảm, tổng, bill | bán tại CN | Mock | BE-POS, BE-VOUCHER
VT02 | Phụ thu | 52 | DV | le-tan-lich-dat&queue=fees, le-tan-chi-tiet-lich-dat | LeTan.js | Thiếu lập và đọc phản hồi | id chi tiết, loại, nội dung, lý do, tiền → mã, người lập, trạng thái | chỉ đề xuất | Mock | Minh và khách phản hồi
VT02 | Quyết toán | 53–55 | DV | le-tan-chi-tiet-lich-dat | LeTan.js | Thiếu báo giá, thu, đọc hóa đơn, checkout | lịch, version, cách thu, request key, ghi chú → dòng, cọc, phí, giảm, dư, biên nhận, giờ, phòng | sau dịch vụ | Mock | BE-INVOICE, BE-PAYMENT
VT03 | Phân công, Grooming | 8,43,45 | DV, TC | care-assignments, care-services, care-pets | AdminConsole.js | Thiếu PC_DV, tiến độ, log, vật tư | id chi tiết, bước, ghi chú, ảnh, SKU, lượng, đơn vị → giờ, trạng thái chi tiết | đúng người | Mock | Minh và Lương, chính sách vật tư
VT03 | Lưu trú, vệ sinh | 46–47,53 | DV | care-stays, care-rooms | AdminConsole.js | Thiếu phòng, nhật ký, ảnh, vệ sinh | kỳ, thú, ngày, nội dung, ảnh hoặc phòng, bước → timeline, trạng thái phòng | đúng kỳ, vệ sinh sau trả | Mock | Minh, upload
VT04 | Tồn và sổ | 37,48 | SP | warehouse-inventory, warehouse-products, warehouse-movements | AdminConsole.js | Thiếu tồn, sổ, chứng từ | SKU, loại, ngày, trang → thực, giữ, khả dụng, mức, giá vốn nếu được phép, dòng có dấu | đọc CN | Mock | Minh
VT04 | Chứng từ | 38,40,41 | SP | warehouse-inbound, warehouse-stocktake, warehouse-outbound và tab=loss | AdminConsole.js | Thiếu lưu nháp, gửi, xem lịch sử | loại, SKU, lượng, giá, mốc tồn, thực đếm, lý do → mã, dòng, Pending | lập và gửi | Mock | Minh, quản lý duyệt
VT04 | Giao hàng | 39,49 | DMH | warehouse-orders | AdminConsole.js | Thiếu pick, pack, bàn giao | đơn, bước, version, request key → lịch sử, kết quả xuất | sau duyệt | Mock | Lương và Minh
VT04 | Hàng trả | 50–51 | DMH | warehouse-orders&tab=returns | AdminConsole.js | Thiếu yêu cầu đã duyệt và nhận trả | mã, dòng, thực nhận, tình trạng, ghi chú → trạng thái nhận và hoàn | chỉ nhận | Mock | Lương, Minh, BE-STOCK-RETURN

Khi có API, dùng P.api với cookie và CSRF. Thử hết phiên, 403, ID sai, 409, lỗi trường, lỗi mạng và retry cùng request key trước khi bỏ mock. Thống nhất đơn vị tiền, ánh xạ SKU012 và SKU-012, múi giờ, làm tròn, quyền phân công và thứ tự thanh toán. Mỗi kho thuộc đúng một CN.
