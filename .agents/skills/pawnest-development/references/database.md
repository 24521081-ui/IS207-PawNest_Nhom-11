# Database và PDO

Source sau refactor tiếp tục dùng `Config/database.php` và SQL tại `database/`, theo nền kiến trúc đã chọn tại `main@839d2ca`. ac34cb7/344b13f chỉ là lịch sử. Tên bộ SQL là V3, header 01 ghi v4 và 08 ghi Sample Data v3. Hai bên cần xác nhận theo commit và checksum file. Kết nối PDO đã xác nhận `paw_nest`, MySQL 8.4.11, utf8mb4. Chưa xác minh cấu trúc toàn bộ database trên máy khác.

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

Chỉ khi được giao tạo schema thử trống: chuẩn bị schema trước (01 chỉ USE), rồi rà thứ tự 01 → 02 → 03 → 04 → 05 → 06 → 08 → 09. Dùng README và từng script để kiểm tra quyền. File 00 xóa schema. Bỏ qua khi dữ liệu đang được sử dụng. Cấu hình cơ chế event scheduler theo môi trường thử. Reset mật khẩu dùng HMAC và các cột hiện có của Tai_Khoan.

## PDO và ràng buộc

Source hiện tại khai báo hàm toàn cục `database(): PDO` trong Config/database.php. HEAD hiện cũng dùng Config/database.php; mô tả app/Config cũ hết hiệu lực. `TaiKhoan.php` nạp bằng require_once. Kết nối dùng static cục bộ, ERRMODE_EXCEPTION, FETCH_ASSOC, tắt emulated prepares. Lỗi kết nối/truy vấn là PDOException. `Database::getConnection()` chỉ là ví dụ đề xuất. Bind mọi giá trị, dùng cùng instance cho transaction. Khi đưa PDO vào lớp mới, truyền instance do nghiệp vụ điều phối trả về.

Kiểm tra DDL trước mỗi truy vấn. Ví dụ 01 có `Tai_Khoan.Ma_TK VARCHAR(20)` PK, Ma_VT FK, Email UNIQUE VARCHAR(254), SDT UNIQUE VARCHAR(20), Trang_Thai ENUM('Hoạt Động','Khóa'). Khach_Hang và Nhan_Vien nối tài khoản bằng Ma_TK UNIQUE, Ma_CN nhân viên có thể null. Ton_Kho có PK ghép Ma_Kho/Ma_SKU và CHECK tồn; tiền dùng DECIMAL, trạng thái workflow dùng ENUM. Tra từng CHECK, nullability, FK và trigger tại các file 01–04. Chủ sở hữu đề xuất Minh nhận yêu cầu thay đổi schema, xác định ảnh hưởng và kiểm thử bản cập nhật riêng.

## Điều kiện chạy SQL và kinh nghiệm tích hợp

Kết nối đọc thành công không chứng minh live schema trùng script. Dùng commit + hash; tên V3/v4 không thay fingerprint. Không chạy 00; routine/view/event có DROP OBJECT, sample có ghi, event dọn giỏ có DELETE. Không tự bật event_scheduler/import lại trên dữ liệu đang dùng. Không ghi generated columns.

READ COMMITTED/cursor CALL theo [transaction](transaction.md). RETURN_IN đã cập nhật bình quân trong sp_bien_dong_ton; README nói BE tính trước còn mâu thuẫn (BE-STOCK-RETURN), không tính cả hai. SP quyên góp đã ghi Thanh_Toan; không ghi thêm từ Service. Reset HMAC dùng cột gốc, không import migration reset cũ.

### SHA-256 SQL tại nền bàn giao

| File database/ | SHA-256 raw bytes |
| --- | --- |
| 00_Drop_Objects.sql | 7e1e60b8b06b63ff19abbe0b8c45cd1b8a5c4aef4dd79147bdfa536e3994c08c |
| 01_Tables.sql | b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f |
| 02_Functions.sql | baef78d41fbb2e5a26bc3ab58c3852bbc0d943b8c9624a8054cd6c9785adb3b5 |
| 03_Triggers.sql | a1e9b8684aafb28e6d1b1ac110491b16276f6c314ba5640b9f494b3382c82cb9 |
| 04_Procedures.sql | 64296708cf672992baa239bcbe12805c32ccc2f60255228b2c7e3d81945d6ee4 |
| 05_Views.sql | 224e88dace5b94e287e28f6a7719bda4697a9fa1bccd4bcc869e876ef0ad92c7 |
| 06_Events.sql | 01ce65b289e7827a6f62850ed13e237a51f816347a34e333fa759fb5c647fd85 |
| 08_Sample_Data_v3.sql | 7a23c9a2163b4b5a2bca2680aed4cd3875b1de426086fb2ee9e7870b3256fb5f |
| 09_Test_Cases.sql | 80a4dfec47429f1e3cc3fc53e674dae9cd70fa01634a90dbc639ee266740c72f |
| README.txt | 106dd9c90f2f5b93a62a3a4350300c6162e6879db7299aa443e84fc69ce89ee4 |

### Signature SQL tham chiếu (chưa CALL trong đợt Skill)



```sql
sp_bien_dong_ton(IN p_Ma_Kho VARCHAR(20), IN p_Ma_SKU VARCHAR(20), IN p_SL_Thuc_Te DECIMAL(16, 3), IN p_SL_Giu_Cho DECIMAL(16, 3), IN p_Loai_Bien_Dong VARCHAR(30), IN p_Ma_Chung_Tu VARCHAR(40), IN p_Ma_NV VARCHAR(20))
sp_xac_nhan_nhap_kho(IN p_Ma_PNH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
sp_xac_nhan_kiem_ke(IN p_Ma_PKK VARCHAR(20), IN p_Ma_NV VARCHAR(20))
sp_xac_nhan_hao_hut(IN p_Ma_HH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
sp_giu_cho_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
sp_xuat_kho_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
sp_huy_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
sp_xac_nhan_tra_hang(IN p_Ma_TH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
sp_xac_nhan_dat_phong(IN p_Ma_CT_DP VARCHAR(20))
sp_kiem_tra_voucher(IN v VARCHAR(30), IN kh VARCHAR(20), IN phamvi VARCHAR(30), IN kenh VARCHAR(30), IN tien DECIMAL(15,2), IN phi DECIMAL(15,2), OUT giam DECIMAL(15,2))
sp_lap_hoa_don_don_hang(IN hd VARCHAR(20), IN dh VARCHAR(20))
sp_lap_hoa_don_dat_lich(IN hd VARCHAR(20), IN dl VARCHAR(20))
sp_xac_nhan_quyen_gop(IN q VARCHAR(20), IN nv VARCHAR(20), IN tt VARCHAR(20), IN ref VARCHAR(100))
```
