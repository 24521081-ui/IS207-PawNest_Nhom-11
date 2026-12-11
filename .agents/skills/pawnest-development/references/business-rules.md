# Quy tắc nghiệp vụ có căn cứ

Các dòng ghi nhận ràng buộc và chính sách thấy trong code/SQL. **PENDING** nghĩa là chưa có xác nhận chung trong repo. Owner dưới đây là phân công đề xuất. Tên procedure là SQL hiện có, tên Service trong hợp đồng là giao diện dự kiến.

| Mã | Quy tắc quan sát | Nguồn, bảng | Service/owner dự kiến | Thống nhất |
|---|---|---|---|---|
| ACC-01 | Đăng ký VT01 và tạo hồ sơ khách cùng transaction. Email/SĐT duy nhất; khóa tài khoản chặn Auth. | AuthController.php, TaiKhoan.php, 01: Tai_Khoan, Khach_Hang, Vai_Tro | Auth hiện có / Lương | PENDING |
| USER-01 | Hồ sơ nhân viên gắn tài khoản và chi nhánh có thể null. Địa chỉ theo khách. Hồ sơ thú cưng dùng Ma_KH khi kiểm quyền tài nguyên. | 01: Nhan_Vien, Chi_Nhanh, Dia_Chi_KH, Thu_Cung; Auth.php | Người dùng/thú cưng / Lương | PENDING |
| BR-01 | Kho dùng Ma_CN UNIQUE; tồn định danh theo cặp mã kho và SKU. | 01: Chi_Nhanh, Kho, Ton_Kho | ChiNhanhService, KhoService / Minh | PENDING |
| STOCK-01 | Ghi phiếu nhập, kiểm kê và hao hụt qua procedure có khóa. Biến động giữ/thực tế phải phù hợp tồn khả dụng. Giá vốn nhập tính bình quân; hàng trả cần giá vốn gốc phù hợp. | 01, 02, 03, 04: Ton_Kho, Bien_Dong_TK, Phieu_NH, Phieu_Kiem_Ke, Hao_Hut_Vat_Tu; README SQL | KhoService / Minh | PENDING |
| PROD-01 | Sản phẩm thuộc danh mục; tồn và biến thể dùng mã SKU riêng. | 01: Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | Sản phẩm / Lương, kho / Minh | PENDING |
| CART-01 | Event dọn giỏ. Giữ tồn chạy khi tạo đơn trực tuyến theo SQL; kiểm lại số lượng và giá ở backend. | 01, 06 và sp_giu_cho_don_hang: Gio_Hang, CT_Gio_Hang, Don_Hang | Giỏ/đơn / Lương, kho / Minh | PENDING |
| ORDER-01 | Đơn lưu snapshot chi tiết, kênh và phí giao. SP giữ, xuất, hủy đang lọc `Trực Tuyến`. Bán tại quầy cần chốt luồng riêng. | 01, 03, 04: Don_Hang, CT_Don_Hang, Phuong_Thuc_Giao | Đơn hàng / Lương, kho / Minh | PENDING |
| RETURN-01 | Trả hàng có chứng từ và giới hạn số lượng theo chi tiết đơn. Phân biệt nhập hàng đủ điều kiện với hoàn tiền. | 01, 03, 04: Tra_Hang, CT_Tra_Hang, CT_Don_Hang | Trả hàng / Lương, Kho/ThanhToan / Minh | PENDING |
| GROOM-01 | Giá/thời lượng theo dịch vụ; chi nhánh bật dịch vụ; ghi chi tiết, phân công và định mức. Slot và kiểm trùng cần đối chiếu trigger và quyền thực tế. | 01, 03: Dich_Vu, Dich_Vu_Chi_Nhanh, CT_Dat_DV, PC_DV, Dinh_Muc_Vat_Tu_DV | Dịch vụ/đặt lịch / Minh | PENDING |
| STAY-01 | Loại phòng giữ sức chứa, cân nặng. Gói theo loại phòng. SQL khóa phòng khi xác nhận, từ chối lịch overlap ở trạng thái giữ/đang ở. | 01, 03, 04: Loai_Phong, Phong, Bang_Gia_Luu_Tru, CT_Dat_Phong, CT_TC_Dat_Phong | Lưu trú / Minh | PENDING |
| BOOK-01 | Dat_Lich chứa nghiệp vụ grooming/lưu trú/kết hợp theo các chi tiết tương ứng. Nhật ký gắn phiên lưu trú. Phụ thu trả muộn theo mốc hàm SQL và trạng thái xác nhận. | 01–04: Dat_Lich, CT_Dat_DV, CT_Dat_Phong, Nhat_Ky_Luu_Tru, Phu_Thu_Dat_Lich | Đặt lịch/phụ thu / Minh | PENDING |
| VOUCH-01 | Kiểm thời hạn, phạm vi, kênh, ngưỡng và số lượt trong transaction tạo đơn/lịch. Voucher phí giao dành cho đơn online có phí. | 01, 02, sp_kiem_tra_voucher: Voucher, Don_Hang, Dat_Lich | VoucherService / Minh | PENDING |
| PAY-01 | Hóa đơn lấy chi tiết đơn/lịch, snapshot giá và khoản giảm. Lịch còn phụ thu chờ xác nhận bị chặn lập hóa đơn. Cọc là giao dịch riêng. Đối soát hoàn tiền theo giao dịch gốc và chính sách gateway cần chốt. | 01, 03, 04, README SQL: Hoa_Don, CTHD, Thanh_Toan, Dat_Lich | HoaDonService, ThanhToanService / Minh | PENDING |
| DON-01 | Đơn vị và chiến dịch nhận quyên góp. Procedure xác nhận lượt đang chờ, ghi Thanh_Toan và cập nhật chiến dịch. | 01, 04, 06: Don_Vi_Nhan_QG, Chien_Dich_QG, Quyen_Gop, Thanh_Toan | Quyên góp / Lương, thanh toán / Minh | PENDING |
| REPORT-01 | Các view tổng hợp tồn, doanh thu, chi tiết hóa đơn, SKU, lương và lưu trú. Phạm vi theo chi nhánh cần lọc ở API. | 05_Views.sql | Báo cáo / Minh | PENDING |

Nhật ký Minh và tài liệu sườn ghi nhiều luồng demo. Chẳng hạn giỏ và đặt lịch lưu browser, còn SQL có giao dịch và trạng thái riêng. Dùng các tài liệu đó để hiểu UI. Nếu Use Case hoặc biểu đồ chính thức đưa quy tắc khác SQL, ghi vào pending-decisions với nguồn, owner và ca kiểm thử. Bộ tài liệu độc lập này chưa xuất hiện dưới dạng file có thể xác minh trong checkout.
