-- PawNest - 05. VIEWS
-- Chạy sau khi tạo bảng; không xóa bảng hoặc dữ liệu.
SET NAMES utf8mb4;

-- DROP VIEW
DROP VIEW IF EXISTS vw_thu_cung_dang_luu_tru;
DROP VIEW IF EXISTS vw_doanh_thu_ban_hang;
DROP VIEW IF EXISTS vw_tien_do_chien_dich_qg;
DROP VIEW IF EXISTS vw_canh_bao_ton_kho;
DROP VIEW IF EXISTS vw_ton_kho_chi_nhanh;

-- MENU
-- 01. vw_ton_kho_chi_nhanh
-- 02. vw_canh_bao_ton_kho
-- 03. vw_tien_do_chien_dich_qg
-- 04. vw_doanh_thu_ban_hang
-- 05. vw_thu_cung_dang_luu_tru
-- 06. vw_tong_hop_hoa_don


-- =========================================================
-- 01. vw_ton_kho_chi_nhanh
-- Tồn theo SKU và chi nhánh
-- =========================================================
CREATE VIEW vw_ton_kho_chi_nhanh AS
SELECT k.Ma_CN,c.Ten_CN,t.*,p.Ten_Phan_Loai,s.Ten_SP FROM Ton_Kho t JOIN Kho k USING(Ma_Kho) JOIN Chi_Nhanh c USING(Ma_CN) JOIN Phien_Ban_SP p USING(Ma_SKU) JOIN San_Pham s USING(Ma_SP);

-- =========================================================
-- 02. vw_canh_bao_ton_kho
-- SKU dưới định mức
-- =========================================================
CREATE VIEW vw_canh_bao_ton_kho AS
SELECT * FROM vw_ton_kho_chi_nhanh WHERE SL_Kha_Dung<=Dinh_Muc_Ton_Toi_Thieu;

-- =========================================================
-- 03. vw_tien_do_chien_dich_qg
-- Tiến độ gây quỹ
-- =========================================================
CREATE VIEW vw_tien_do_chien_dich_qg AS
SELECT Ma_CD_QG,Ten_Chien_Dich,Tong_Da_Nhan,So_Tien_Muc_Tieu,100*Tong_Da_Nhan/NULLIF(So_Tien_Muc_Tieu,0) AS Tien_Do FROM Chien_Dich_QG;

-- =========================================================
-- 04. vw_doanh_thu_ban_hang
-- Doanh số đơn hoàn thành trước hoàn tiền
-- =========================================================
CREATE VIEW vw_doanh_thu_ban_hang AS
SELECT Ma_CN,DATE(Ngay_Hoan_Thanh) AS Ngay,SUM(Tong_Tien) AS Doanh_So FROM Don_Hang WHERE Trang_Thai='Hoàn Thành' GROUP BY Ma_CN,DATE(Ngay_Hoan_Thanh);

-- =========================================================
-- 05. vw_thu_cung_dang_luu_tru
-- Danh sách thú cưng đang ở phòng
-- =========================================================
CREATE VIEW vw_thu_cung_dang_luu_tru AS
SELECT d.Ma_CN,c.Ma_CT_DP,c.Ma_Phong,t.Ma_TC,t.Ten_TC FROM CT_Dat_Phong c JOIN Dat_Lich d USING(Ma_DL) JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP) JOIN Thu_Cung t USING(Ma_TC) WHERE c.Trang_Thai='Đang Lưu Trú';

-- =========================================================
-- 06. vw_tong_hop_hoa_don
-- Tổng hóa đơn và dòng tiền thành công
-- =========================================================
-- Mỗi hóa đơn chỉ có một nguồn. Gom theo từng khóa trước khi ghép để
-- tránh quét lại toàn bộ Thanh_Toan cho từng hóa đơn.
CREATE OR REPLACE VIEW vw_tong_hop_hoa_don AS
SELECT h.*, COALESCE(dh.Tien_Thu,dl.Tien_Thu,0) AS Tien_Da_Thu_Rong
FROM Hoa_Don h
LEFT JOIN (
    SELECT Ma_DH,SUM(IF(Loai_GD='Hoàn Tiền',-So_Tien,So_Tien)) AS Tien_Thu
    FROM Thanh_Toan WHERE Ma_DH IS NOT NULL AND Trang_Thai='Thành Công' GROUP BY Ma_DH
) dh USING(Ma_DH)
LEFT JOIN (
    SELECT Ma_DL,SUM(IF(Loai_GD='Hoàn Tiền',-So_Tien,So_Tien)) AS Tien_Thu
    FROM Thanh_Toan WHERE Ma_DL IS NOT NULL AND Trang_Thai='Thành Công' GROUP BY Ma_DL
) dl USING(Ma_DL);

CREATE OR REPLACE VIEW vw_luong_hien_tai AS
SELECT Ma_CN,COUNT(*) AS So_NV,SUM(Luong_Co_Ban) AS Luong_Thang FROM Nhan_Vien WHERE Trang_Thai='Đang Làm Việc' GROUP BY Ma_CN;
CREATE OR REPLACE VIEW vw_bien_loi_nhuan_sku AS
SELECT k.Ma_CN,t.Ma_SKU,p.Gia_Ban,t.Gia_Von_Binh_Quan,100*(p.Gia_Ban-t.Gia_Von_Binh_Quan)/NULLIF(p.Gia_Ban,0) AS Bien_Lai_Gop FROM Ton_Kho t JOIN Kho k USING(Ma_Kho) JOIN Phien_Ban_SP p USING(Ma_SKU) WHERE t.SL_Ton_Thuc_Te>0;

CREATE OR REPLACE VIEW vw_doanh_thu_dich_vu AS
select `d`.`Ma_CN` AS `Ma_CN`,cast(`h`.`Ngay_Lap` as date) AS `Ngay`,count(0) AS `So_Hoa_Don`,sum(`h`.`Tong_Tien`) AS `Doanh_So` from (`hoa_don` `h` join `dat_lich` `d` on((`d`.`Ma_DL` = `h`.`Ma_DL`))) where ((`h`.`Trang_Thai` = 'Đã Phát Hành') and (`d`.`Trang_Thai` = 'Hoàn Thành')) group by `d`.`Ma_CN`,cast(`h`.`Ngay_Lap` as date);

CREATE OR REPLACE VIEW vw_lai_gop_ban_hang AS
select `d`.`Ma_CN` AS `Ma_CN`,cast(`d`.`Ngay_Hoan_Thanh` as date) AS `Ngay`,sum((`c`.`Thanh_Tien` - `c`.`Tien_Giam_Phan_Bo`)) AS `Doanh_Thu_Hang`,(case when (count(`c`.`Gia_Von_Khi_Ban`) = count(0)) then sum((`c`.`So_Luong` * `c`.`Gia_Von_Khi_Ban`)) end) AS `Gia_Von`,(case when (count(`c`.`Gia_Von_Khi_Ban`) = count(0)) then sum(((`c`.`Thanh_Tien` - `c`.`Tien_Giam_Phan_Bo`) - (`c`.`So_Luong` * `c`.`Gia_Von_Khi_Ban`))) end) AS `Lai_Gop` from (`don_hang` `d` join `ct_don_hang` `c` on((`d`.`Ma_DH` = `c`.`Ma_DH`))) where (`d`.`Trang_Thai` = 'Hoàn Thành') group by `d`.`Ma_CN`,cast(`d`.`Ngay_Hoan_Thanh` as date);
