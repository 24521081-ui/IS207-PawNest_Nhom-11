-- MySQL 8.4. Apply after the base routines with the app paused.
-- Appending the ENUM value preserves existing ordinals and slip data.
ALTER TABLE Phieu_Kiem_Ke
    MODIFY Trang_Thai ENUM('Nháp','Đã Duyệt','Đã Hủy','Chờ Duyệt') NOT NULL DEFAULT 'Nháp';

DELIMITER $$
DROP PROCEDURE IF EXISTS sp_xac_nhan_kiem_ke$$
CREATE PROCEDURE sp_xac_nhan_kiem_ke (IN p_Ma_PKK VARCHAR(20), IN p_Ma_NV VARCHAR(20))
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Ton DECIMAL(16,3);
    DECLARE v_Moc BIGINT UNSIGNED;
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU, SL_Thuc_Te-SL_He_Thong FROM CT_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT Ma_Kho,Trang_Thai INTO v_Kho,v_Trang_Thai FROM Phieu_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK FOR UPDATE;
    IF v_Trang_Thai IS NULL OR v_Trang_Thai NOT IN ('Nháp','Chờ Duyệt') OR NOT EXISTS (SELECT 1 FROM CT_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK)
        OR EXISTS (
            SELECT 1 FROM CT_Kiem_Ke c JOIN Phien_Ban_SP s USING (Ma_SKU) JOIN San_Pham p USING (Ma_SP)
            WHERE c.Ma_PKK=p_Ma_PKK AND (
                c.SL_Thuc_Te IS NULL OR c.Ly_Do IS NULL
                OR (c.SL_Thuc_Te<>c.SL_He_Thong AND TRIM(c.Ly_Do)='')
                OR (LOWER(TRIM(p.Don_Vi_Tinh)) COLLATE utf8mb4_0900_as_ci IN ('gói','cái') AND MOD(c.SL_Thuc_Te,1)<>0)
            )
        ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu kiểm kê không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        SET v_Ton=NULL;
        SELECT SL_Ton_Thuc_Te INTO v_Ton FROM Ton_Kho WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU FOR UPDATE;
        SELECT COALESCE(MAX(Ma_BD_TK),0) INTO v_Moc FROM Bien_Dong_TK WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU;
        IF v_Ton IS NULL OR NOT EXISTS (SELECT 1 FROM CT_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK AND Ma_SKU=v_SKU AND SL_He_Thong=v_Ton AND Ma_BD_Cuoi=v_Moc) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Tồn kho đã thay đổi, cần kiểm kê lại';
        END IF;
        IF v_SL<>0 THEN CALL sp_bien_dong_ton(v_Kho,v_SKU,v_SL,0,'AUDIT',p_Ma_PKK,p_Ma_NV); END IF;
    END LOOP;
    CLOSE cur;
    UPDATE Phieu_Kiem_Ke SET Trang_Thai='Đã Duyệt',Ma_NV_Duyet=p_Ma_NV,Ngay_Chot=NOW() WHERE Ma_PKK=p_Ma_PKK;
END$$
DELIMITER ;
