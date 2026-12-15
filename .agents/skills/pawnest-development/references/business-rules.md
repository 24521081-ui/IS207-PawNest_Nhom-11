# Quy tắc nghiệp vụ có bằng chứng

Các dòng BR01–BR22 là mô tả nguồn hiện tại, **PENDING** thống nhất hai phía; riêng chính sách kho BE-STOCK-BRANCH dưới đây đã được Minh xác nhận. Các class Service trong [proposal](service-contract.md) vẫn là đề xuất. Code hiện có gồm Core xác thực, các API và helper đã ghi trong [hợp đồng hiện hành](integration-contract.md).

## BE-STOCK-BRANCH — chính sách kho chính thức

**CONFIRMED bởi Minh ngày 11/12/2026**, theo yêu cầu cập nhật 1.0.1. Lương chấp thuận quy tắc kho trong [bản nghiệm thu](../../../../docs/integration/luong-review/luong-backend-skill-acceptance.md). Đây là trạng thái nghiệp vụ, tách riêng với implementation và kiểm thử.

- PawNest không có kho tổng; mỗi chi nhánh có một kho riêng. Không triển khai điều chuyển hàng giữa các kho.
- Bán hàng online dùng tồn tại chi nhánh khách hàng lựa chọn. Tồn khả dụng xác định theo cặp SKU và chi nhánh; không cộng gộp tồn các chi nhánh để phục vụ đặt hàng.
- Frontend hiển thị số lượng tồn khả dụng cụ thể do Backend cung cấp cho SKU tại chi nhánh đã chọn. Backend kiểm tra lại tồn khả dụng khi thực hiện đặt hàng và quyết định kết quả tồn kho cuối cùng; Frontend không có quyền quyết định kết quả đó.
- Áp dụng [quyết định 15/12](../../../../docs/integration/decisions-15-12-luong.md) cho giỏ đa CN, tồn khi đặt và hủy trước xuất. Khoảng cách Haversine cần adapter được duyệt. Mua ngay thiếu khoảng cách chọn tồn khả dụng cao nhất, hòa theo mã CN. Đặt COD dùng transaction riêng với mỗi CN. Ghi thật chờ định vị và phương thức giao đã duyệt.

## Quy tắc quan sát từ code/SQL

| ID | Quy tắc từ nguồn | Nguồn và Database liên quan | Service/Owner dự kiến |
| --- | --- | --- | --- |
| BR01 | Tự đăng ký cấp VT01, hash mật khẩu; login kiểm tra trạng thái; khách/nhân viên cùng Tai_Khoan nhưng hồ sơ riêng | XacThucController.php; Models/TaiKhoan.php; SQL 01 Tai_Khoan/Khach_Hang/Nhan_Vien/Vai_Tro | Auth thực tế / Lương |
| BR02 | Phạm vi khách Ma_KH, nhân viên Ma_CN; tổng quản lý vẫn qua quyền chức năng; không dùng request khai role | Core/XacThuc.php yeuCauVaiTro/kiemTraPhamViDuLieu; authentication.md | Auth và từng Service / Lương + consumer |
| BR03 | Khách tự đặt hoặc bỏ mặc định. Checkout gợi ý mặc định trước, sau đó đối chiếu địa chỉ đơn online gần nhất và chỉ gợi ý khi khớp duy nhất | 01 Dia_Chi_KH, Khach_Hang, Nhan_Vien, Thu_Cung | Tài khoản/khách/địa chỉ/nhân viên/thú cưng / Lương |
| BR04 | Mỗi chi nhánh có kho UNIQUE Ma_CN; tồn khả dụng=tồn thực tế-giữ chỗ và không âm | 01 Chi_Nhanh/Kho/Ton_Kho; 04 sp_bien_dong_ton | ChiNhanhService/KhoService / Minh |
| BR05 | Nhập/kiểm kê/hao hụt phải theo chứng từ, trạng thái và lock; lịch sử biến động không sửa/xóa | 01 Phieu_NH/CT_PNH/Phieu_Kiem_Ke/CT_Kiem_Ke/Hao_Hut_Vat_Tu/Bien_Dong_TK; 03 trg_bien_dong_tk_update/delete; 04 sp_xac_nhan_* | KhoService / Minh |
| BR06 | Sản phẩm phân biệt Bán Hàng/Vật Tư/Cả Hai, SKU có giá bán/trạng thái; server lấy giá thật, không total demo | 01 San_Pham/Phien_Ban_SP/Danh_Muc_San_Pham | SanPhamService / Lương; giá vốn / Minh |
| BR07 | Giỏ theo khách; dòng có hạn lưu; event dọn dòng hết hạn | 01 Gio_Hang/CT_Gio_Hang; 06 evt_don_dep_gio_hang | GioHangService / Lương |
| BR08 | Đơn trực tuyến cần Ma_KH/phương thức giao/địa chỉ, TT COD hoặc Trực Tuyến; POS TT Tiền Mặt hoặc Chuyển Khoản; tổng sinh từ tiền hàng/phí/giảm | 01 Don_Hang CHECK, CT_Don_Hang; Request_Key UNIQUE | DonHangService / Lương gọi kho/tài chính Minh |
| BR09 | Giữ/xuất/hủy tồn theo procedure, đơn đã xuất không hủy trực tiếp; chốt giá vốn lúc bán theo nguồn SQL | 03 trg_don_hang_bu; 04 sp_giu_cho_don_hang/sp_xuat_kho_don_hang/sp_huy_don_hang | DonHangService + KhoService / cả hai |
| BR10 | Trả không vượt số đã mua; nhập lại <= thực nhận <= yêu cầu; hoàn tiền đi qua giao dịch gốc | 01 Tra_Hang/CT_Tra_Hang/Thanh_Toan; 03 trg_ct_tra_hang_*; 04 sp_xac_nhan_tra_hang | TraHangService / Lương; kho/hoàn tiền / Minh |
| BR11 | Dịch vụ cần mở tại chi nhánh; thú cưng hoạt động và cùng chủ lịch; giá/thời lượng từ server | 01 Danh_Muc_Dich_Vu/Dich_Vu/Dich_Vu_Chi_Nhanh; 03 trg_ct_dat_dv_bi/bu | DichVuService/DatLichService / Minh; ownership pet / Lương |
| BR12 | Phòng đúng chi nhánh, gói đúng loại; kiểm tra cân nặng/sức chứa/trùng khoảng và trạng thái sau khóa | 01 Loai_Phong/Phong/Bang_Gia_Luu_Tru/CT_Dat_Phong/CT_TC_Dat_Phong; 03 trigger phòng/thú; 04 sp_xac_nhan_dat_phong | PhongService/DatLichService / Minh |
| BR13 | Giá giờ tối thiểu 1 giờ, mốc phút 30/45; giờ ngoài gói, đơn giá và số giờ gói phải snapshot | 02 fn_tinh_so_gio_luu_tru; 01 CT_Dat_Phong generated Thanh_Tien/Tien_Ngoai_Goi | DatLichService / Minh |
| BR14 | Lịch kết hợp vẫn kiểm tra từng phòng/dịch vụ và tính tổng; không lấy phòng/giờ giả lập JS làm giữ chỗ | 01 Dat_Lich/CT_Dat_DV/CT_Dat_Phong; public/js/DatLich.js hiện demo | DatLichService / Minh |
| BR15 | Nhật ký phải thuộc thú trong chi tiết đặt phòng; nhân viên/phân công có trạng thái, scope theo chi nhánh | 01 PC_DV/Nhat_Ky_Luu_Tru; 03 trg_nhat_ky_luu_tru_bi | DatLichService / Minh, dữ liệu NhanVien Lương |
| BR16 | Phụ thu dương, gắn một loại chi tiết; trả muộn cần Ma_CT_DP, chỉ phụ thu Đã Xác Nhận vào hóa đơn | 01 Phu_Thu_Dat_Lich; 02 fn_tinh_phu_thu_tra_muon; 04 sp_lap_hoa_don_dat_lich | PhuThuService / Minh |
| BR17 | Voucher thời hạn, phạm vi Sản Phẩm/Grooming/Lưu Trú, số lượt/chủ khách; kiểm tra trong transaction trước INSERT, không tự cộng lại giảm trên giao dịch cũ | 01 Voucher; 04 sp_kiem_tra_voucher | VoucherService / Minh, consumer Lương |
| BR18 | Cọc là giao dịch riêng; Dat_Lich.Giam_Gia/Tien_Coc_Yeu_Cau có CHECK; không gộp cọc vào doanh thu lần nữa | 01 Dat_Lich/Thanh_Toan | ThanhToanService / Minh |
| BR19 | Hóa đơn đúng một nguồn, tổng đối soát dòng và giảm; đơn cần Hoàn Thành, lịch cần hoàn tất chi tiết và xử lý phụ thu | 01 Hoa_Don/CTHD; 03 trigger hóa đơn; 04 sp_lap_hoa_don_* | HoaDonService / Minh |
| BR20 | Không sửa nội dung TT thành công hoặc xóa giao dịch tùy ý; Request_Key và mã tham chiếu cổng dùng chống trùng | 01 Thanh_Toan; 03 trg_thanh_toan_update/delete | ThanhToanService / Minh |
| BR21 | Quyên góp đi chiến dịch/đơn vị nhận; xác nhận thủ công hiện SQL tạo Thanh_Toan và tăng Tong_Da_Nhan; không ghi thêm lần nữa ở Service | 01 Don_Vi_Nhan_QG/Chien_Dich_QG/Quyen_Gop; 04 sp_xac_nhan_quyen_gop; 06 event kết thúc chiến dịch | QuyenGopService Lương + tài chính Minh |
| BR22 | Báo cáo dựa View đúng dữ liệu, không xem sample là sổ kế toán; lương là hiện tại, chưa có lịch sử bảng lương | 05_Views.sql; SQL README | BaoCaoService / Minh |

Mâu thuẫn BE-STOCK-RETURN: README nói BE cập nhật giá vốn RETURN_IN trước CALL, thân sp_bien_dong_ton đã tự cập nhật; không thực hiện cả hai. Tên fn_tinh_so_dem_luu_tru là tương thích cũ (chu kỳ 24h), không suy chính sách tính đêm mới. Demo FE dùng phí/ngày và mốc giờ có thể khác bảng giá mới: chỉ ghi nhận, không tự sửa nghiệp vụ/UI.

## Bổ sung từ bản Lương và điều kiện áp dụng

Grooming đối chiếu slot/thời lượng, PC_DV và vật tư theo chi nhánh; kiểm phòng không thay kiểm lịch nhân viên. Overlap, trạng thái giữ/đang ở, cân nặng/sức chứa, phụ thu trả muộn và công thức giờ cần đọc đúng trigger/routine trước triển khai. Số lượng bán nguyên và lượng vật tư lẻ là hai miền khác nhau. BR01–BR22 là mô tả code/SQL quan sát, PENDING xác nhận nghiệp vụ hai Backend; phần kho trùng BE-STOCK-BRANCH áp dụng xác nhận của Minh nêu trên, không mở rộng sang policy khác.

Demo browser không có hiệu lực ghi DB. Không tự chọn tỷ lệ cọc, phí hủy, giới hạn hoàn, ngày/đêm hoặc hoàn lượt voucher nếu SQL/contract chưa đủ. Nguồn chuẩn hiện tại database/ tại main@839d2ca; ghi xung đột thay vì sửa SQL/UI. [Quyết định](pending-decisions.md), [Service](service-contract.md).
