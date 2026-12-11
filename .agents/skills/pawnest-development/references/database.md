# Database và PDO

Bộ SQL dùng cho baseline khảo sát lấy từ mốc Git `ac34cb7`, đã nhập vào lịch sử `344b13f`. Working tree hiện đặt các file SQL trong `database/`. Tên bộ SQL là V3, header 01 ghi v4 và 08 ghi Sample Data v3. Hai bên cần xác nhận theo commit và checksum file. Kết nối PDO đã xác nhận `paw_nest`, MySQL 8.4.11, utf8mb4. Chưa xác minh cấu trúc toàn bộ database trên máy khác.

## Danh mục theo script

| File | Đối tượng |
|---|---|
| 01_Tables.sql | 46 bảng và seed VT01–VT06 |
| 02_Functions.sql | fn_tinh_so_gio_luu_tru, fn_tinh_so_dem_luu_tru, fn_tinh_phu_thu_tra_muon, fn_tinh_gia_von_binh_quan, fn_tinh_phi_giao_hang, fn_tinh_tien_giam |
| 03_Triggers.sql | trg_ct_dat_phong_bi/bu, trg_ct_tc_dat_phong_bi/bu, trg_nhat_ky_luu_tru_bi, trg_phong_bu, trg_ct_dat_dv_bi/bu, trg_don_hang_bu, trg_ct_tra_hang_bi/bu, trg_bien_dong_tk_update/delete, trg_cthd_insert/update/delete, trg_hoa_don_update/delete, trg_thanh_toan_update/delete |
| 04_Procedures.sql | sp_bien_dong_ton, sp_xac_nhan_nhap_kho, sp_xac_nhan_kiem_ke, sp_xac_nhan_hao_hut, sp_giu_cho_don_hang, sp_xuat_kho_don_hang, sp_huy_don_hang, sp_xac_nhan_tra_hang, sp_xac_nhan_dat_phong, sp_kiem_tra_voucher, sp_lap_hoa_don_don_hang, sp_lap_hoa_don_dat_lich, sp_xac_nhan_quyen_gop |
| 05_Views.sql | vw_ton_kho_chi_nhanh, vw_canh_bao_ton_kho, vw_tien_do_chien_dich_qg, vw_doanh_thu_ban_hang, vw_thu_cung_dang_luu_tru, vw_tong_hop_hoa_don, vw_luong_hien_tai, vw_bien_loi_nhuan_sku |
| 06_Events.sql | evt_don_dep_gio_hang, evt_ket_thuc_chien_dich_qg |
| 08_Sample_Data_v3.sql | Seed demo theo transaction, chạy một lần trên schema thử |
| 09_Test_Cases.sql | Các SELECT kiểm tra phụ thu, giá vốn, đối chiếu đơn/hóa đơn, view và fixture lưu trú |

**46 bảng theo nhóm.** Vai_Tro, Tai_Khoan, Khach_Hang, Nhan_Vien, Dia_Chi_KH, Thu_Cung. Chi_Nhanh, Kho, Ton_Kho, Bien_Dong_TK, Phieu_NH, CT_PNH, Phieu_Kiem_Ke, CT_Kiem_Ke, Hao_Hut_Vat_Tu, Dinh_Muc_Vat_Tu_DV. Danh_Muc_Dich_Vu, Dich_Vu, Dich_Vu_Chi_Nhanh, Loai_Phong, Bang_Gia_Luu_Tru, Phong, Dat_Lich, CT_Dat_Phong, CT_TC_Dat_Phong, CT_Dat_DV, Phu_Thu_Dat_Lich, PC_DV, Nhat_Ky_Luu_Tru. Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP, Gio_Hang, CT_Gio_Hang, Phuong_Thuc_Giao, Don_Hang, CT_Don_Hang, Tra_Hang, CT_Tra_Hang. Don_Vi_Nhan_QG, Chien_Dich_QG, Quyen_Gop, Voucher, Hoa_Don, CTHD, Thanh_Toan.

Trên schema trống do nhóm chỉ định, dùng thứ tự 01 → 02 → 03 → 04 → 05 → 06 → 08 → 09. Dùng README và từng script để kiểm tra quyền. File 00 xóa schema. Bỏ qua khi dữ liệu đang được sử dụng. Cấu hình cơ chế event scheduler theo môi trường thử. Reset mật khẩu dùng HMAC và các cột hiện có của Tai_Khoan.

## PDO và ràng buộc

Working tree khai báo hàm toàn cục `database(): PDO` trong [Config/database.php](../../../../Config/database.php). HEAD khai báo tương đương ở `app/Config/database.php`. `TaiKhoan.php` nạp bằng require_once. Kết nối dùng static cục bộ, ERRMODE_EXCEPTION, FETCH_ASSOC, tắt emulated prepares. Lỗi kết nối/truy vấn là PDOException. `Database::getConnection()` chỉ là ví dụ đề xuất. Bind mọi giá trị, dùng cùng instance cho transaction. Khi đưa PDO vào lớp mới, truyền instance do nghiệp vụ điều phối trả về.

Kiểm tra DDL trước mỗi truy vấn. Ví dụ 01 có `Tai_Khoan.Ma_TK VARCHAR(20)` PK, Ma_VT FK, Email UNIQUE VARCHAR(254), SDT UNIQUE VARCHAR(20), Trang_Thai ENUM('Hoạt Động','Khóa'). Khach_Hang và Nhan_Vien nối tài khoản bằng Ma_TK UNIQUE, Ma_CN nhân viên có thể null. Ton_Kho có PK ghép Ma_Kho/Ma_SKU và CHECK tồn; tiền dùng DECIMAL, trạng thái workflow dùng ENUM. Tra từng CHECK, nullability, FK và trigger tại các file 01–04. Chủ sở hữu đề xuất Minh nhận yêu cầu thay đổi schema, xác định ảnh hưởng và kiểm thử bản cập nhật riêng.
