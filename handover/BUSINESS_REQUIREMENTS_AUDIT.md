# Đối chiếu đầu kỳ 13/12/2026

Nguồn thực có trong Downloads là PawNest_KeHoach_FE_BE_ChiTiet.xlsx (Kế hoạch) và PawNest (3).docx. Hậu tố phiên bản khác mô tả. Mỹ phụ trách FE VT02–04 theo phân công mới. UC-DV, UC-DMH, UC-SP, UC-TC là nhóm trong Word, các phần mở rộng theo Excel không có mã UC riêng. Chính sách một kho mỗi CN thay thế nội dung điều chuyển trong Word. Mốc kho và vận hành 16–17/12. Xem IMPLEMENTATION_STATUS.md để biết kết quả sau sửa.

File dưới public/js gồm LeTan.js cho 02, AdminConsole.js cho 03–04, StaffDemo.js cho phần dùng chung. Route ghi theo trang, tiền tố VT được rút gọn.

Role|Excel|UC|Chức năng|Route|Ban đầu|Việc cần làm|Nguồn|Phụ thuộc
---|---|---|---|---|---|---|---|---
02–04|2,4,9,63–64|Tài khoản|Menu, Auth, phạm vi|le-tan-tong-quan, care/warehouse-dashboard|DONE|Giữ guard, kiểm hồi quy|Auth|VT03/04 thiếu tài khoản
02–04|6|Tài khoản|Hồ sơ và mật khẩu|topbar, care/warehouse-profile|PARTIAL|Form và lỗi, không gửi mật khẩu|UI|update-profile chỉ VT01
02|8,12,30,34|TC, DMH|Khách, thú và lịch sử|le-tan-khach-hang, le-tan-don-hang|MOCK ONLY|Giữ tra cứu theo CN|Mock|Lookup
02|25–28|DV|Tạo lịch hộ|le-tan-lich-dat|NEED CONFIRMATION|Không cấp quyền|—|Word chỉ nêu khách
02|33,36,44|DV|Duyệt, từ chối, tiếp nhận|le-tan-chi-tiet-lich-dat|PARTIAL|Lịch kết hợp, trùng, cọc, phòng, thời gian|Mock|Minh kiểm lại slot, hủy sau duyệt chưa rõ
02|31,35|DMH|Đơn Pending|le-tan-chi-tiet-don-hang|PARTIAL|Duyệt, lý do hủy, nối hàng đợi kho|Mock|Lương, chưa chốt Received
02|15,32,42|DMH|POS, voucher, tồn, bill|le-tan-pos|PARTIAL|Đồng bộ SKU, rollback khi lỗi|Mock|BE-POS, BE-VOUCHER
02–03|43|DV|Phân công|le-tan-chi-tiet-lich-dat, care-assignments|NEED CONFIRMATION|Chỉ xem người và việc được giao|Mock|Chưa rõ người được giao quyền phân công
02|52|DV|Phụ thu theo chi tiết|le-tan-chi-tiet-lich-dat|INCORRECT|Bỏ phản hồi thay khách, lý do và người lập|Mock|Minh và khách xác nhận
02|53–55|DV|Trả thú, thu dư nợ, in|le-tan-chi-tiet-lich-dat|PARTIAL|Nhật ký, từng dòng, khóa khi nợ, phòng chờ vệ sinh|Mock|BE-INVOICE, BE-PAYMENT
03|8,43,45|DV, TC|Phân công và Grooming|care-assignments, care-services, care-pets|PARTIAL|Đúng người, thời gian, vật tư, từng chi tiết|Mock|Minh, Lương
03|46–47|DV|Phòng, vệ sinh, nhật ký|care-rooms, care-stays|PARTIAL|Ràng buộc kỳ, người, ngày, bàn giao|Mock|Upload và trạng thái phòng
03|52|DV|Đề xuất phụ thu|care-services|NEED CONFIRMATION|Không cấp quyền|—|Excel chỉ ghi nhân viên
04|37|SP|Tồn kho|warehouse-inventory|PARTIAL|Thực, giữ, mức, lọc, chi tiết|Mock|Quyền xem giá vốn chưa chốt
04|38,40|SP|Nhập, xuất, kiểm kê|warehouse-inbound, warehouse-outbound, warehouse-stocktake|PARTIAL|Kiểm giữ chỗ, lịch sử, lý do, Pending|Mock|Quản lý duyệt
04|41|SP|Hao hụt|warehouse-outbound|MISSING|Tab chứng từ, kiểm tồn, gửi duyệt|Mock|Minh
04|48|SP|Sổ kho|warehouse-movements|PARTIAL|Dấu, người, loại, dự kiến và xác nhận|Mock|Sổ chỉ đọc
04|39,49|DMH|Đóng gói và giao|warehouse-orders|PARTIAL|Chi tiết tồn, địa chỉ, lịch sử, bàn giao|Mock|Khách xác nhận nhận hàng
04|50–51|DMH|Nhận hàng trả đã duyệt|warehouse-orders|MISSING|Thực nhận, tình trạng, hoàn chỉ đọc|Mock|Lương và Minh
02–04|62,65–73,86,88,90–92|Liên vai trò|Đối soát giao dịch, E2E|Ba dashboard|BLOCKED|Kiểm UI và giao điểm bằng fixture, bàn giao|Mock|Chưa có API nghiệp vụ
