# Bàn giao Frontend VT02–VT06 · 14/12/2026

Nhánh fe/my từ feature/my-vt02-vt06 tại 7b16000. Mỹ phụ trách phần vận hành theo phân công đợt này. Khi tích hợp, Mỹ và Định review chung public/index.php, Chung.js và XacThuc.js, đặc biệt điều hướng theo Ma_VT và next. Giữ cửa hàng và VT01 ở nền Git. Không đưa cấu hình máy, ảnh kiểm thử hay thay đổi Backend vào commit.

## Kết quả kiểm tra

Chạy PHP và Chrome headless trên bản tách riêng với Auth PHP hiện có và PDO SQLite mô phỏng dữ liệu. Không dùng tài khoản thật. Đăng nhập, tải lại, cookie HttpOnly và SameSite=Lax, logout, từ chối logout thiếu CSRF, thu hồi phiên khi khóa hoặc đổi mật khẩu đều đạt. Sáu vai trò qua 44 route, đúng vai trò mở được, sai vai trò nhận 403. previewRole không thay phiên thật. VT03 thiếu Ma_NV và VT05 thiếu Ma_CN bị từ chối. requireDataScope thử riêng CN01 và CN02, VT02–05 chỉ vào CN01, VT06 qua cả hai. VT03 chỉ thấy đúng việc của nhân viên tại chi nhánh.

So với bản trước đồng bộ, bảy CSS VanHanhBase, VanHanh, AdminConsole, StaffOpsTheme, Management, ThuNgan và Stocktake chỉ đổi màu. So sánh hình học DOM của năm dashboard tại 1440, 768 và 390 px trùng khớp. Mở 44 route ở mỗi chiều rộng, không thấy tràn ngang toàn trang.

| Vai trò | Kiểm thử bằng dữ liệu mẫu |
|---|---|
| VT02 | Lịch đặt, POS tiền mặt ở ba kích thước. Thanh toán và lọc lịch sử theo hóa đơn, lịch, điện thoại, tên thú ở 1440 và 390 px. |
| VT03 | Bắt đầu và hoàn thành DL-2401, xem định mức mẫu SKU-045 trong chi tiết dịch vụ, vệ sinh M-08. Định mức chỉ minh họa trong preview, chưa trừ kho. |
| VT04 | Tồn kho, tạo nháp nhập và xuất, lập và gửi kiểm kê 8 SKU, xem trạng thái duyệt. |
| VT05 | Dashboard, lọc báo cáo, duyệt kiểm kê. PN-040 cùng hiển thị Chờ xem xét ở kho và quản lý. |
| VT06 | So sánh chi nhánh, lọc một chi nhánh và mở chi tiết báo cáo. |

## Phụ thuộc

Các luồng vận hành dùng fixture và localStorage. Chưa nghiệm thu MySQL, phân quyền từng bản ghi hay ghi giao dịch thật. Lương phụ trách Auth, nhân viên và đơn POS. Minh phụ trách lịch, định mức, tồn kho, thanh toán và báo cáo. Cần API xác thực chi nhánh và nhân viên từ bản ghi, xử lý giao dịch và đồng bộ trạng thái. Quyền liên chi nhánh theo từng action còn chờ chốt.
