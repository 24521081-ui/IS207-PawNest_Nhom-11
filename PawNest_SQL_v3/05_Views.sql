-- PawNest - 05. VIEWS
-- Chạy sau khi tạo bảng; không xóa bảng hoặc dữ liệu.
USE paw_nest;
SET NAMES utf8mb4;

-- DROP VIEW
DROP VIEW IF EXISTS vw_tong_hop_hoa_don;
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

USE paw_nest;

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
CREATE VIEW vw_tong_hop_hoa_don AS
SELECT h.*,COALESCE((SELECT SUM(IF(t.Loai_GD='Hoàn Tiền',-t.So_Tien,t.So_Tien)) FROM Thanh_Toan t WHERE t.Trang_Thai='Thành Công' AND (t.Ma_DH=h.Ma_DH OR t.Ma_DL=h.Ma_DL)),0) AS Tien_Da_Thu_Rong FROM Hoa_Don h;

CREATE OR REPLACE VIEW vw_luong_hien_tai AS
SELECT Ma_CN,COUNT(*) AS So_NV,SUM(Luong_Co_Ban) AS Luong_Thang FROM Nhan_Vien WHERE Trang_Thai='Đang Làm Việc' GROUP BY Ma_CN;
CREATE OR REPLACE VIEW vw_bien_loi_nhuan_sku AS
SELECT k.Ma_CN,t.Ma_SKU,p.Gia_Ban,t.Gia_Von_Binh_Quan,100*(p.Gia_Ban-t.Gia_Von_Binh_Quan)/NULLIF(p.Gia_Ban,0) AS Bien_Lai_Gop FROM Ton_Kho t JOIN Kho k USING(Ma_Kho) JOIN Phien_Ban_SP p USING(Ma_SKU) WHERE t.SL_Ton_Thuc_Te>0;
