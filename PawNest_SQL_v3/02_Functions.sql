-- PawNest - 02. FUNCTIONS
-- Chạy sau khi tạo bảng; không xóa bảng hoặc dữ liệu.
USE paw_nest;
SET NAMES utf8mb4;

-- DROP FUNCTION
DROP FUNCTION IF EXISTS fn_tinh_tien_giam;
DROP FUNCTION IF EXISTS fn_tinh_phi_giao_hang;
DROP FUNCTION IF EXISTS fn_tinh_gia_von_binh_quan;
DROP FUNCTION IF EXISTS fn_tinh_phu_thu_tra_muon;
DROP FUNCTION IF EXISTS fn_tinh_so_dem_luu_tru;
DROP FUNCTION IF EXISTS fn_tinh_so_gio_luu_tru;

-- MENU
-- 01. fn_tinh_so_gio_luu_tru
-- 02. fn_tinh_so_dem_luu_tru
-- 03. fn_tinh_phu_thu_tra_muon
-- 04. fn_tinh_gia_von_binh_quan
-- 05. fn_tinh_phi_giao_hang
-- 06. fn_tinh_tien_giam

USE paw_nest;
-- =========================================================
-- 01. fn_tinh_so_gio_luu_tru
-- Tính giờ theo mốc 30/45/60; tối thiểu 1 giờ
-- =========================================================
CREATE FUNCTION fn_tinh_so_gio_luu_tru (
    a DATETIME,
    b DATETIME
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
NO SQL
RETURN CASE WHEN b<=a THEN 0 ELSE GREATEST(1, TIMESTAMPDIFF(HOUR,a,b)+CASE WHEN MOD(TIMESTAMPDIFF(MINUTE,a,b),60)>=45 THEN 0.75 WHEN MOD(TIMESTAMPDIFF(MINUTE,a,b),60)>=30 THEN 0.5 ELSE 0 END) END;
-- =========================================================
-- 02. fn_tinh_so_dem_luu_tru
-- Số chu kỳ 24 giờ trọn vẹn (tương thích tên cũ)
-- =========================================================
CREATE FUNCTION fn_tinh_so_dem_luu_tru (
    a DATETIME,
    b DATETIME
)
RETURNS INT
DETERMINISTIC
NO SQL
RETURN GREATEST(0, TIMESTAMPDIFF(HOUR,a,b) DIV 24);

-- =========================================================
-- 03. fn_tinh_phu_thu_tra_muon
-- Tính phụ thu theo giá giờ đã chốt
-- =========================================================
CREATE FUNCTION fn_tinh_phu_thu_tra_muon (
    a DATETIME,
    b DATETIME,
    g DECIMAL(15, 2)
)
RETURNS DECIMAL(15, 2)
DETERMINISTIC
NO SQL
RETURN CASE WHEN b<=a THEN 0 ELSE ROUND(g*(TIMESTAMPDIFF(HOUR,a,b)+CASE WHEN MOD(TIMESTAMPDIFF(MINUTE,a,b),60)>=45 THEN 0.75 WHEN MOD(TIMESTAMPDIFF(MINUTE,a,b),60)>=30 THEN 0.5 ELSE 0 END),0) END;

-- =========================================================
-- 04. fn_tinh_gia_von_binh_quan
-- Giá vốn sau nhập
-- =========================================================
CREATE FUNCTION fn_tinh_gia_von_binh_quan (
    q DECIMAL(16, 3),
    g DECIMAL(15, 2),
    n DECIMAL(16, 3),
    p DECIMAL(15, 2)
)
RETURNS DECIMAL(15, 2)
DETERMINISTIC
NO SQL
RETURN COALESCE((q * g + n * p) / NULLIF(q + n, 0), 0);

-- =========================================================
-- 05. fn_tinh_phi_giao_hang
-- Phí giao theo km
-- =========================================================
CREATE FUNCTION fn_tinh_phi_giao_hang (
    b DECIMAL(15, 2),
    k DECIMAL(10, 2),
    g DECIMAL(15, 2)
)
RETURNS DECIMAL(15, 2)
DETERMINISTIC
NO SQL
RETURN b + k * g;

-- =========================================================
-- 06. fn_tinh_tien_giam
-- Giảm giá không vượt tiền hàng
-- =========================================================
CREATE FUNCTION fn_tinh_tien_giam (
    t DECIMAL(15, 2),
    g DECIMAL(15, 2),
    pct BOOLEAN,
    m DECIMAL(15, 2)
)
RETURNS DECIMAL(15, 2)
DETERMINISTIC
NO SQL
RETURN ROUND(GREATEST(0,LEAST(t, IF(pct, t * g / 100, g), COALESCE(m, t))),0);

-- Kiểm tra danh sách Function
SHOW FUNCTION STATUS WHERE Db = 'paw_nest';
