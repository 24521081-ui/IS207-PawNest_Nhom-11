-- PawNest - 06. EVENTS
-- Chạy sau khi tạo bảng. Event có thể xóa dòng giỏ hết hạn và cập nhật chiến dịch.
USE paw_nest;
SET NAMES utf8mb4;

-- DROP EVENT
DROP EVENT IF EXISTS evt_don_dep_gio_hang;
DROP EVENT IF EXISTS evt_ket_thuc_chien_dich_qg;

-- MENU
-- 01. evt_don_dep_gio_hang
-- 02. evt_ket_thuc_chien_dich_qg

USE paw_nest;

-- =========================================================
-- 01. evt_don_dep_gio_hang
-- Dọn dòng giỏ hết hạn
-- =========================================================
CREATE EVENT evt_don_dep_gio_hang
ON SCHEDULE EVERY 1 HOUR
DO
    DELETE
    FROM CT_Gio_Hang
    WHERE Han_Luu <= NOW();

-- =========================================================
-- 02. evt_ket_thuc_chien_dich_qg
-- Kết thúc chiến dịch hết hạn
-- =========================================================
CREATE EVENT evt_ket_thuc_chien_dich_qg
ON SCHEDULE EVERY 5 MINUTE
DO
    UPDATE Chien_Dich_QG
    SET Trang_Thai = 'Kết Thúc'
    WHERE Ngay_Ket_Thuc <= NOW()
    AND Trang_Thai <> 'Kết Thúc';
