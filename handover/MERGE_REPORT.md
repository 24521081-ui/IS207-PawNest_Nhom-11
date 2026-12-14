# PawNest · Tích hợp fe/merge ngày 14/12/2026

Nền fe/dinh tại 534134d và fe/my tại acc3085. Định phụ trách trang chủ và VT01, Mỹ phụ trách VT02–VT06. Giữ các file Backend và Database theo fe/dinh.

## Sáu file dùng chung

- public/index.php giữ các route công khai, khách hàng và van-hanh-* của Định. Bổ sung 44 route có role riêng của Mỹ, kiểm tra phiên, chi nhánh, nhân viên và đích quay lại.
- public/js/XacThuc.js giữ form và authReturn cho khách, chuyển nhân viên theo Ma_VT. public/js/Chung.js hỗ trợ cả menu tài khoản, staffUrl và header cửa hàng.
- KhungVanHanh.php và MenuVanHanh.php chọn giao diện theo cấu hình route. VanHanh.css giữ cả hai nhóm style.

## Kiểm thử tích hợp

Chrome headless tại 1440, 768 và 390 px. Mở 34 route khách và 44 route vận hành trên mỗi kích thước, không thấy tràn ngang toàn trang. Kiểm tra đăng nhập và đăng xuất sáu vai trò, cookie, CSRF logout, thu hồi phiên, 44 route theo vai trò, khu-nhan-vien và 13 route cũ. Đạt các luồng mô phỏng POS, lịch đặt, lịch sử thanh toán, công việc và định mức, vệ sinh, nhập xuất, kiểm kê, duyệt phiếu, lọc và so sánh báo cáo. Lint 138 PHP và 28 JS đạt.

Dùng PDO SQLite giả lập trong bản thử riêng, danh mục và các danh sách nghiệp vụ truy vấn trả về rỗng. Kiểm tra route khách bao gồm tải trang và lỗi JavaScript, chưa kiểm tra mọi thao tác ghi hoặc dữ liệu MySQL. Các màn vận hành mới dùng dữ liệu mẫu. Không tạo tài khoản hoặc giao dịch thật.

## Nhật ký trước tích hợp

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
