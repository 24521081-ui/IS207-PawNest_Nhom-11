-- PawNest - PROCEDURES v4 (bản rà soát)
-- BE mở transaction READ COMMITTED trước CALL; COMMIT khi thành công, ROLLBACK khi lỗi.
-- Không gọi độc lập ở autocommit. BE kiểm tra quyền, thanh toán, trạng thái và khóa chứng từ liên quan.
-- Giữ hai procedure cũ cho tương thích tạm thời; bỏ khi BE đã chuyển đổi.
SET NAMES utf8mb4;

-- MENU

-- I. QUẢN LÝ KHO
-- 01. sp_bien_dong_ton
-- 02. sp_xac_nhan_nhap_kho
-- 03. sp_xac_nhan_kiem_ke
-- 04. sp_xac_nhan_hao_hut

-- II. QUẢN LÝ ĐƠN HÀNG
-- 05. sp_giu_cho_don_hang
-- 06. sp_xuat_kho_don_hang
-- 07. sp_huy_don_hang
-- 08. sp_xac_nhan_tra_hang

-- III. QUẢN LÝ LƯU TRÚ
-- 09. sp_xac_nhan_dat_phong

-- IV. QUẢN LÝ VOUCHER
-- 10. sp_kiem_tra_voucher

-- V. QUẢN LÝ HÓA ĐƠN
-- 11. sp_lap_hoa_don_don_hang
-- 12. sp_lap_hoa_don_dat_lich

-- VI. QUẢN LÝ QUYÊN GÓP
-- 13. sp_xac_nhan_quyen_gop

DROP PROCEDURE IF EXISTS sp_bien_dong_ton;
DROP PROCEDURE IF EXISTS sp_xac_nhan_nhap_kho;
DROP PROCEDURE IF EXISTS sp_xac_nhan_kiem_ke;
DROP PROCEDURE IF EXISTS sp_xac_nhan_hao_hut;
DROP PROCEDURE IF EXISTS sp_giu_cho_don_hang;
DROP PROCEDURE IF EXISTS sp_xuat_kho_don_hang;
DROP PROCEDURE IF EXISTS sp_huy_don_hang;
DROP PROCEDURE IF EXISTS sp_xac_nhan_tra_hang;
DROP PROCEDURE IF EXISTS sp_xac_nhan_dat_phong;
DROP PROCEDURE IF EXISTS sp_kiem_tra_voucher;
DROP PROCEDURE IF EXISTS sp_lap_hoa_don_don_hang;
DROP PROCEDURE IF EXISTS sp_lap_hoa_don_dat_lich;
DROP PROCEDURE IF EXISTS sp_xac_nhan_quyen_gop;

DELIMITER $$

-- =========================================================
-- I. QUẢN LÝ KHO
-- =========================================================

-- 01. sp_bien_dong_ton
-- Cập nhật tồn thực tế, giữ chỗ, giá vốn và nhật ký kho.
CREATE PROCEDURE sp_bien_dong_ton (
    IN p_Ma_Kho VARCHAR(20),
    IN p_Ma_SKU VARCHAR(20),
    IN p_SL_Thuc_Te DECIMAL(16, 3),
    IN p_SL_Giu_Cho DECIMAL(16, 3),
    IN p_Loai_Bien_Dong VARCHAR(30),
    IN p_Ma_Chung_Tu VARCHAR(40),
    IN p_Ma_NV VARCHAR(20)
)
BEGIN
    DECLARE v_Gia DECIMAL(15,2);
    DECLARE v_SL_Ton DECIMAL(16,3);
    DECLARE v_Gia_Cu DECIMAL(15,2);
    IF p_SL_Thuc_Te IS NULL OR p_SL_Giu_Cho IS NULL OR (p_SL_Thuc_Te = 0 AND p_SL_Giu_Cho = 0) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Biến động không hợp lệ';
    END IF;
    SELECT SL_Ton_Thuc_Te,Gia_Von_Binh_Quan INTO v_SL_Ton,v_Gia_Cu FROM Ton_Kho WHERE Ma_Kho=p_Ma_Kho AND Ma_SKU=p_Ma_SKU FOR UPDATE;
    IF v_SL_Ton IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không tìm thấy tồn kho';
    END IF;
    IF p_Loai_Bien_Dong='RECEIPT' THEN
        SELECT c.Don_Gia_Nhap INTO v_Gia FROM CT_PNH c JOIN Phieu_NH p USING(Ma_PNH)
        WHERE p.Ma_PNH=p_Ma_Chung_Tu AND p.Ma_Kho=p_Ma_Kho AND p.Trang_Thai='Đã Duyệt' AND c.Ma_SKU=p_Ma_SKU AND c.So_Luong=p_SL_Thuc_Te;
        IF v_Gia IS NULL OR p_SL_Thuc_Te<=0 OR p_SL_Giu_Cho<>0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phiếu nhập không hợp lệ'; END IF;
        UPDATE Ton_Kho SET Gia_Von_Binh_Quan=fn_tinh_gia_von_binh_quan(v_SL_Ton,v_Gia_Cu,p_SL_Thuc_Te,v_Gia) WHERE Ma_Kho=p_Ma_Kho AND Ma_SKU=p_Ma_SKU;
    END IF;
    IF p_Loai_Bien_Dong = 'RETURN_IN' THEN
        SELECT d.Gia_Von_Khi_Ban INTO v_Gia
        FROM CT_Tra_Hang c JOIN CT_Don_Hang d ON d.Ma_CT_DH = c.Ma_CT_DH
        WHERE c.Ma_TH = p_Ma_Chung_Tu AND d.Ma_SKU = p_Ma_SKU;
        IF v_Gia IS NULL OR p_SL_Thuc_Te <= 0 OR p_SL_Giu_Cho <> 0 THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Giá vốn hàng trả không hợp lệ';
        END IF;
        UPDATE Ton_Kho SET Gia_Von_Binh_Quan = fn_tinh_gia_von_binh_quan(v_SL_Ton,v_Gia_Cu,p_SL_Thuc_Te,v_Gia)
        WHERE Ma_Kho=p_Ma_Kho AND Ma_SKU=p_Ma_SKU;
    END IF;
    UPDATE Ton_Kho
    SET SL_Ton_Thuc_Te = SL_Ton_Thuc_Te + p_SL_Thuc_Te, SL_Giu_Cho = SL_Giu_Cho + p_SL_Giu_Cho
    WHERE Ma_Kho = p_Ma_Kho
    AND Ma_SKU = p_Ma_SKU
    AND SL_Ton_Thuc_Te + p_SL_Thuc_Te >= SL_Giu_Cho + p_SL_Giu_Cho
    AND SL_Giu_Cho + p_SL_Giu_Cho >= 0;
    IF ROW_COUNT() <> 1 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Tồn kho không hợp lệ';
    END IF;
    INSERT INTO Bien_Dong_TK (Ma_Kho, Ma_SKU, Ma_NV_Ghi_Nhan, Loai_Bien_Dong, SL_Bien_Dong_Thuc_Te, SL_Bien_Dong_Giu_Cho, Ma_Chung_Tu_Tham_Chieu)
    VALUES (p_Ma_Kho, p_Ma_SKU, p_Ma_NV, p_Loai_Bien_Dong, p_SL_Thuc_Te, p_SL_Giu_Cho, p_Ma_Chung_Tu);
END$$

-- 02. sp_xac_nhan_nhap_kho
-- Duyệt phiếu nhập và ghi tăng tồn kho.
CREATE PROCEDURE sp_xac_nhan_nhap_kho (IN p_Ma_PNH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU, So_Luong FROM CT_PNH WHERE Ma_PNH=p_Ma_PNH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT Ma_Kho, Trang_Thai INTO v_Kho,v_Trang_Thai FROM Phieu_NH WHERE Ma_PNH=p_Ma_PNH FOR UPDATE;
    IF v_Trang_Thai IS NULL OR v_Trang_Thai <> 'Nháp' OR NOT EXISTS (SELECT 1 FROM CT_PNH WHERE Ma_PNH=p_Ma_PNH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu nhập không hợp lệ';
    END IF;
    UPDATE Phieu_NH SET Trang_Thai='Đã Duyệt',Ma_NV_Duyet=p_Ma_NV,Ngay_Nhap=NOW() WHERE Ma_PNH=p_Ma_PNH;
    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        IF NOT EXISTS (SELECT 1 FROM Phieu_NH h JOIN Phien_Ban_SP v ON v.Ma_SKU=v_SKU JOIN San_Pham p ON p.Ma_SP=v.Ma_SP AND p.Ma_NCC=h.Ma_NCC WHERE h.Ma_PNH=p_Ma_PNH) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='SKU sai nhà cung cấp';
        END IF;
        INSERT INTO Ton_Kho (Ma_Kho,Ma_SKU) VALUES (v_Kho,v_SKU) ON DUPLICATE KEY UPDATE Ma_SKU=v_SKU;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,v_SL,0,'RECEIPT',p_Ma_PNH,p_Ma_NV);
    END LOOP;
    CLOSE cur;

END$$

-- 03. sp_xac_nhan_kiem_ke
-- Duyệt kiểm kê khi dữ liệu tồn chưa thay đổi.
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

-- 04. sp_xac_nhan_hao_hut
-- Duyệt hao hụt và ghi giảm tồn kho.
CREATE PROCEDURE sp_xac_nhan_hao_hut (IN p_Ma_HH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    SELECT Ma_Kho,Ma_SKU,So_Luong,Trang_Thai INTO v_Kho,v_SKU,v_SL,v_Trang_Thai FROM Hao_Hut_Vat_Tu WHERE Ma_HH=p_Ma_HH FOR UPDATE;
    IF v_Trang_Thai IS NULL OR v_Trang_Thai<>'Chờ Duyệt' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu hao hụt không hợp lệ';
    END IF;
    CALL sp_bien_dong_ton(v_Kho,v_SKU,-v_SL,0,'WASTE',p_Ma_HH,p_Ma_NV);
    UPDATE Hao_Hut_Vat_Tu SET Trang_Thai='Đã Duyệt',Ma_NV_Duyet=p_Ma_NV,Ngay_Duyet=NOW() WHERE Ma_HH=p_Ma_HH;
END$$

-- =========================================================
-- II. QUẢN LÝ ĐƠN HÀNG
-- =========================================================

-- 05. sp_giu_cho_don_hang
-- Giữ hàng cho đơn online.
CREATE PROCEDURE sp_giu_cho_don_hang (IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU,So_Luong FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT k.Ma_Kho,d.Trang_Thai INTO v_Kho,v_Trang_Thai FROM Don_Hang d JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE d.Ma_DH=p_Ma_DH AND d.Kenh_Ban='Trực Tuyến' FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai NOT IN ('Chờ Thanh Toán','Chờ Xử Lý') OR NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,0,v_SL,'ORDER_HOLD',p_Ma_DH,p_Ma_NV);
    END LOOP;
    CLOSE cur;

END$$

-- 06. sp_xuat_kho_don_hang
-- Xuất hàng đã giữ và ghi giá vốn khi bán.
CREATE PROCEDURE sp_xuat_kho_don_hang (IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU,So_Luong FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT k.Ma_Kho,d.Trang_Thai INTO v_Kho,v_Trang_Thai FROM Don_Hang d JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE d.Ma_DH=p_Ma_DH AND d.Kenh_Ban='Trực Tuyến' FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai<>'Đang Chuẩn Bị' OR NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        IF NOT EXISTS (SELECT 1 FROM Bien_Dong_TK WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU AND Ma_Chung_Tu_Tham_Chieu=p_Ma_DH AND Loai_Bien_Dong='ORDER_HOLD' AND SL_Bien_Dong_Giu_Cho=v_SL) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Đơn chưa giữ đủ hàng';
        END IF;
        UPDATE CT_Don_Hang c JOIN Ton_Kho t ON t.Ma_SKU=c.Ma_SKU AND t.Ma_Kho=v_Kho SET c.Gia_Von_Khi_Ban=t.Gia_Von_Binh_Quan WHERE c.Ma_DH=p_Ma_DH AND c.Ma_SKU=v_SKU;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,-v_SL,-v_SL,'ORDER_OUT',p_Ma_DH,p_Ma_NV);
    END LOOP;
    CLOSE cur;
    UPDATE Don_Hang SET Trang_Thai='Đang Giao' WHERE Ma_DH=p_Ma_DH;
END$$

-- 07. sp_huy_don_hang
-- Hủy đơn chưa xuất và giải phóng hàng đã giữ.
CREATE PROCEDURE sp_huy_don_hang (IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU,So_Luong FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT k.Ma_Kho,d.Trang_Thai INTO v_Kho,v_Trang_Thai FROM Don_Hang d JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE d.Ma_DH=p_Ma_DH AND d.Kenh_Ban='Trực Tuyến' FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai NOT IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị') OR NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        IF NOT EXISTS (SELECT 1 FROM Bien_Dong_TK WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU AND Ma_Chung_Tu_Tham_Chieu=p_Ma_DH AND Loai_Bien_Dong='ORDER_HOLD' AND SL_Bien_Dong_Giu_Cho=v_SL) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Đơn chưa giữ đủ hàng';
        END IF;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,0,-v_SL,'ORDER_RELEASE',p_Ma_DH,p_Ma_NV);
    END LOOP;
    CLOSE cur;
    UPDATE Don_Hang SET Trang_Thai='Đã Hủy' WHERE Ma_DH=p_Ma_DH;
END$$

-- 08. sp_xac_nhan_tra_hang
-- Nhận hàng trả đã duyệt và nhập lại hàng đủ điều kiện.
CREATE PROCEDURE sp_xac_nhan_tra_hang (IN p_Ma_TH VARCHAR(20), IN p_Ma_NV VARCHAR(20))
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_DH VARCHAR(20);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT d.Ma_SKU,c.SL_Nhap_Lai FROM CT_Tra_Hang c JOIN CT_Don_Hang d ON d.Ma_CT_DH=c.Ma_CT_DH WHERE c.Ma_TH=p_Ma_TH ORDER BY d.Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT t.Ma_DH,k.Ma_Kho,t.Trang_Thai INTO v_DH,v_Kho,v_Trang_Thai FROM Tra_Hang t JOIN Don_Hang d ON d.Ma_DH=t.Ma_DH JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE t.Ma_TH=p_Ma_TH FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai<>'Đã Duyệt' OR NOT EXISTS (SELECT 1 FROM CT_Tra_Hang WHERE Ma_TH=p_Ma_TH) OR EXISTS (SELECT 1 FROM CT_Tra_Hang WHERE Ma_TH=p_Ma_TH AND (SL_Thuc_Nhan IS NULL OR SL_Nhap_Lai IS NULL)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu trả hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        IF v_SL>0 THEN CALL sp_bien_dong_ton(v_Kho,v_SKU,v_SL,0,'RETURN_IN',p_Ma_TH,p_Ma_NV); END IF;
    END LOOP;
    CLOSE cur;
    UPDATE Tra_Hang SET Trang_Thai='Đã Nhận Hàng',Ma_NV_Nhan=p_Ma_NV,Ngay_Nhan=NOW() WHERE Ma_TH=p_Ma_TH;
END$$

-- =========================================================
-- III. QUẢN LÝ LƯU TRÚ
-- =========================================================

-- 09. sp_xac_nhan_dat_phong
-- Khóa phòng, kiểm tra trùng lịch và giữ chỗ.
CREATE PROCEDURE sp_xac_nhan_dat_phong (IN p_Ma_CT_DP VARCHAR(20))
BEGIN
    DECLARE v_Phong, v_Khoa VARCHAR(20);
    DECLARE v_Bat_Dau,v_Ket_Thuc DATETIME;
    DECLARE v_Trang_Thai VARCHAR(30);
    SELECT Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Trang_Thai INTO v_Phong,v_Bat_Dau,v_Ket_Thuc,v_Trang_Thai FROM CT_Dat_Phong WHERE Ma_CT_DP=p_Ma_CT_DP FOR UPDATE;
    IF v_Phong IS NULL OR v_Trang_Thai<>'Chờ Xác Nhận' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lịch phòng không hợp lệ';
    END IF;
    SELECT Ma_Phong INTO v_Khoa FROM Phong WHERE Ma_Phong=v_Phong AND Trang_Thai NOT IN ('Bảo Trì','Ngừng Hoạt Động') FOR UPDATE;
    IF v_Khoa IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phòng không khả dụng';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM CT_TC_Dat_Phong WHERE Ma_CT_DP=p_Ma_CT_DP) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chưa chọn thú cưng';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong WHERE Ma_Phong=v_Phong AND Ma_CT_DP<>p_Ma_CT_DP AND Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND Nhan_Phong_Du_Kien<v_Ket_Thuc AND Tra_Phong_Du_Kien>v_Bat_Dau FOR UPDATE) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng bị trùng lịch';
    END IF;
    UPDATE CT_Dat_Phong SET Trang_Thai='Đã Giữ Chỗ' WHERE Ma_CT_DP=p_Ma_CT_DP;
END$$

-- =========================================================
-- IV. QUẢN LÝ VOUCHER
-- =========================================================

-- 10. sp_kiem_tra_voucher
-- Kiểm tra voucher và tính tiền giảm.
CREATE PROCEDURE sp_kiem_tra_voucher(IN v VARCHAR(30), IN kh VARCHAR(20), IN phamvi VARCHAR(30), IN kenh VARCHAR(30), IN tien DECIMAL(15,2), IN phi DECIMAL(15,2), OUT giam DECIMAL(15,2))
BEGIN
    DECLARE l VARCHAR(30); DECLARE pv VARCHAR(30); DECLARE gt, mn, mx DECIMAL(15,2);
    DECLARE sl, gh, used_all, used_kh INT;
    SELECT Loai,Pham_Vi_Ap_Dung,Gia_Tri,Don_Toi_Thieu,Giam_Toi_Da,SL_Phat_Hanh,Gioi_Han_Moi_KH INTO l,pv,gt,mn,mx,sl,gh
    FROM Voucher WHERE Ma_Voucher=v AND Dang_Hoat_Dong=1 AND NOW()>=Bat_Dau AND NOW()<Ket_Thuc FOR UPDATE;
    IF l IS NULL OR pv<>phamvi OR tien<mn OR (l='Phí Giao' AND (kenh<>'Trực Tuyến' OR phi<=0)) OR (kh IS NULL AND gh IS NOT NULL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Voucher không đủ điều kiện';
    END IF;
    SELECT COUNT(*),COALESCE(SUM(Ma_KH=kh),0) INTO used_all,used_kh FROM (
        SELECT Ma_KH FROM Don_Hang WHERE Ma_Voucher=v AND Trang_Thai<>'Đã Hủy'
        UNION ALL SELECT Ma_KH FROM Dat_Lich WHERE Ma_Voucher=v AND Trang_Thai NOT IN ('Đã Hủy','Từ Chối')
    ) x;
    IF (sl IS NOT NULL AND used_all>=sl) OR (gh IS NOT NULL AND used_kh>=gh) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Voucher hết lượt'; END IF;
    SET giam=fn_tinh_tien_giam(IF(l='Phí Giao',phi,tien),gt,l='Phần Trăm',mx);
END$$

-- =========================================================
-- V. QUẢN LÝ HÓA ĐƠN
-- =========================================================

-- 11. sp_lap_hoa_don_don_hang
-- Lập hóa đơn đơn hàng hoàn thành.
CREATE PROCEDURE sp_lap_hoa_don_don_hang (
    IN hd VARCHAR(20),
    IN dh VARCHAR(20)
)
BEGIN
    DECLARE st VARCHAR(30);
    SELECT Trang_Thai
    INTO st
    FROM Don_Hang
    WHERE Ma_DH = dh FOR UPDATE;
    IF st IS NULL
    OR st <> 'Hoàn Thành' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Đơn chưa hoàn thành';
    END IF;
    INSERT INTO Hoa_Don (Ma_HD, Ma_DH, Tong_Tien, Giam_Gia)
    SELECT hd, Ma_DH, Tong_Tien, Giam_Tien_Hang + Giam_Phi_Giao
    FROM Don_Hang
    WHERE Ma_DH = dh;
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, Ten_Hang_Khi_Dat, So_Luong, Don_Gia_Khi_Dat, 'Sản Phẩm', 'Cái'
    FROM CT_Don_Hang
    WHERE Ma_DH = dh;
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, 'Phí giao hàng', 1, Phi_Giao, 'Phí Giao Hàng', 'Lần'
    FROM Don_Hang
    WHERE Ma_DH = dh
    AND Phi_Giao > 0;
    UPDATE Hoa_Don
    SET Trang_Thai = 'Đã Phát Hành'
    WHERE Ma_HD = hd;
END$$

-- 12. sp_lap_hoa_don_dat_lich
-- Lập hóa đơn dịch vụ đã hoàn thành.
CREATE PROCEDURE sp_lap_hoa_don_dat_lich (
    IN hd VARCHAR(20),
    IN dl VARCHAR(20)
)
BEGIN
    DECLARE st VARCHAR(30);
    SELECT Trang_Thai
    INTO st
    FROM Dat_Lich
    WHERE Ma_DL = dl FOR UPDATE;
    IF st IS NULL
    OR st NOT IN('Đang Thực Hiện', 'Hoàn Thành')
    OR EXISTS(
        SELECT 1
        FROM CT_Dat_DV
        WHERE Ma_DL = dl
        AND Trang_Thai NOT IN('Hoàn Thành', 'Đã Hủy')
    )
    OR EXISTS(
        SELECT 1
        FROM CT_Dat_Phong
        WHERE Ma_DL = dl
        AND Trang_Thai NOT IN('Hoàn Thành', 'Đã Hủy')
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Dịch vụ chưa hoàn thành';
    END IF;
    IF EXISTS (SELECT 1 FROM Phu_Thu_Dat_Lich WHERE Ma_DL=dl AND Trang_Thai='Chờ Xác Nhận') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Còn phụ thu chưa xử lý';
    END IF;
    INSERT INTO Hoa_Don (Ma_HD, Ma_DL, Tong_Tien)
    VALUES (hd, dl, 0);
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, d.Ten_DV, 1, c.Don_Gia_Khi_Dat, 'Grooming', 'Lần'
    FROM CT_Dat_DV c
    JOIN Dich_Vu d ON d.Ma_DV = c.Ma_DV
    WHERE c.Ma_DL = dl
    AND c.Trang_Thai = 'Hoàn Thành';
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, CONCAT('Lưu trú ', p.Ten_Phong), c.So_Luong_Tinh_Gia, c.Don_Gia_Khi_Dat, 'Lưu Trú', 'Gói'
    FROM CT_Dat_Phong c
    JOIN Phong p ON p.Ma_Phong = c.Ma_Phong
    WHERE c.Ma_DL = dl
    AND c.Trang_Thai = 'Hoàn Thành';
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, 'Thời gian ngoài gói', 1, Tien_Ngoai_Goi, 'Lưu Trú', 'Lần' FROM CT_Dat_Phong WHERE Ma_DL=dl AND Trang_Thai='Hoàn Thành' AND Tien_Ngoai_Goi>0;
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, Noi_Dung, 1, So_Tien, 'Phụ Thu', 'Lần'
    FROM Phu_Thu_Dat_Lich
    WHERE Ma_DL = dl
    AND Trang_Thai = 'Đã Xác Nhận';
    UPDATE Hoa_Don
    SET Tong_Tien = (
        SELECT COALESCE(SUM(Thanh_Tien), 0)
        FROM CTHD
        WHERE Ma_HD = hd
    ) - (SELECT Giam_Gia FROM Dat_Lich WHERE Ma_DL=dl), Giam_Gia=(SELECT Giam_Gia FROM Dat_Lich WHERE Ma_DL=dl), Trang_Thai = 'Đã Phát Hành'
    WHERE Ma_HD = hd;
END$$

-- =========================================================
-- VI. QUẢN LÝ QUYÊN GÓP
-- =========================================================

-- 13. sp_xac_nhan_quyen_gop
-- Xác nhận quyên góp sau đối soát.
CREATE PROCEDURE sp_xac_nhan_quyen_gop (
    IN q VARCHAR(20),
    IN nv VARCHAR(20),
    IN tt VARCHAR(20),
    IN ref VARCHAR(100)
)
BEGIN
    DECLARE cd VARCHAR(20);
    DECLARE tien DECIMAL(15, 2);
    DECLARE st VARCHAR(30);
    SELECT Ma_CD_QG, So_Tien, Trang_Thai
    INTO cd, tien, st
    FROM Quyen_Gop
    WHERE Ma_QG = q FOR UPDATE;
    IF st IS NULL
    OR st <> 'Chờ Xác Nhận' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lượt quyên góp không hợp lệ';
    END IF;
    INSERT INTO Thanh_Toan (Ma_TT, Ma_QG, Loai_GD, Phuong_Thuc_TT, So_Tien, Cong_Thanh_Toan, Ma_Tham_Chieu_GD, Ma_NV_Duyet, Trang_Thai, Thoi_Diem_TT)
    VALUES (tt, q, 'Quyên Góp', 'Chuyển Khoản', tien, 'Đối soát thủ công', ref, nv, 'Thành Công', NOW());
    UPDATE Quyen_Gop
    SET Trang_Thai = 'Thành Công', Ma_NV_Xac_Nhan = nv, Ngay_Xac_Nhan = NOW()
    WHERE Ma_QG = q;
    UPDATE Chien_Dich_QG
    SET Tong_Da_Nhan = Tong_Da_Nhan + tien
    WHERE Ma_CD_QG = cd;
END$$

DELIMITER ;
