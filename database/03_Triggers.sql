-- PawNest v5 - tương thích Tables v4
-- =========================================================
-- MENU
-- =========================================================

-- I. QUẢN LÝ LƯU TRÚ
-- 01. trg_ct_dat_phong_bi
-- 02. trg_ct_dat_phong_bu
-- 03. trg_ct_tc_dat_phong_bi
-- 04. trg_ct_tc_dat_phong_bu
-- 05. trg_nhat_ky_luu_tru_bi
-- 06. trg_phong_bu

-- II. QUẢN LÝ GROOMING
-- 07. trg_ct_dat_dv_bi
-- 08. trg_ct_dat_dv_bu

-- III. BÁN HÀNG VÀ TRẢ HÀNG
-- 09. trg_don_hang_bu
-- 10. trg_ct_tra_hang_bi
-- 11. trg_ct_tra_hang_bu

-- IV. QUẢN LÝ KHO
-- 12. trg_bien_dong_tk_update
-- 13. trg_bien_dong_tk_delete

-- V. HÓA ĐƠN VÀ THANH TOÁN
-- 14. trg_cthd_insert
-- 15. trg_cthd_update
-- 16. trg_cthd_delete
-- 17. trg_hoa_don_update
-- 18. trg_hoa_don_delete
-- 19. trg_thanh_toan_update
-- 20. trg_thanh_toan_delete

SET NAMES utf8mb4;

-- Xóa trigger phiên bản trước, không xóa dữ liệu.
DROP TRIGGER IF EXISTS trg_ct_dat_phong_bi;
DROP TRIGGER IF EXISTS trg_ct_dat_phong_bu;
DROP TRIGGER IF EXISTS trg_ct_tc_dat_phong_bi;
DROP TRIGGER IF EXISTS trg_ct_tc_dat_phong_bu;
DROP TRIGGER IF EXISTS trg_nhat_ky_luu_tru_bu;
DROP TRIGGER IF EXISTS trg_nhat_ky_luu_tru_bi;
DROP TRIGGER IF EXISTS trg_ct_dat_dv_bi;
DROP TRIGGER IF EXISTS trg_ct_dat_dv_bu;
DROP TRIGGER IF EXISTS trg_pc_dv_bi;
DROP TRIGGER IF EXISTS trg_pc_dv_bu;
DROP TRIGGER IF EXISTS trg_don_hang_bi;
DROP TRIGGER IF EXISTS trg_don_hang_bu;
DROP TRIGGER IF EXISTS trg_phieu_nh_bi;
DROP TRIGGER IF EXISTS trg_phieu_nh_bu;
DROP TRIGGER IF EXISTS trg_phieu_kiem_ke_bi;
DROP TRIGGER IF EXISTS trg_phieu_kiem_ke_bu;
DROP TRIGGER IF EXISTS trg_hao_hut_vat_tu_bi;
DROP TRIGGER IF EXISTS trg_hao_hut_vat_tu_bu;
DROP TRIGGER IF EXISTS trg_quyen_gop_bi;
DROP TRIGGER IF EXISTS trg_bien_dong_tk_update;
DROP TRIGGER IF EXISTS trg_bien_dong_tk_delete;
DROP TRIGGER IF EXISTS trg_cthd_insert;
DROP TRIGGER IF EXISTS trg_cthd_update;
DROP TRIGGER IF EXISTS trg_cthd_delete;
DROP TRIGGER IF EXISTS trg_hoa_don_update;
DROP TRIGGER IF EXISTS trg_hoa_don_delete;
DROP TRIGGER IF EXISTS trg_thanh_toan_update;
DROP TRIGGER IF EXISTS trg_thanh_toan_delete;
DROP TRIGGER IF EXISTS trg_quyen_gop_update;
DROP TRIGGER IF EXISTS trg_quyen_gop_delete;
DROP TRIGGER IF EXISTS trg_phong_bu;
DROP TRIGGER IF EXISTS trg_ct_tra_hang_bi;
DROP TRIGGER IF EXISTS trg_ct_tra_hang_bu;

DROP TRIGGER IF EXISTS trg_ct_goi_gia_dp_bi;
DROP TRIGGER IF EXISTS trg_ct_goi_gia_dp_ai;
DROP TRIGGER IF EXISTS trg_ct_goi_gia_dp_bu;
DROP TRIGGER IF EXISTS trg_ct_goi_gia_dp_bd;
DROP TRIGGER IF EXISTS trg_bang_gia_goi_dp_bu;

DELIMITER $$

-- =========================================================
-- I. QUẢN LÝ LƯU TRÚ
-- =========================================================

-- 01. trg_ct_dat_phong_bi
-- Kiểm tra chi nhánh, gói giá, trạng thái phòng và thời điểm thực tế.
CREATE TRIGGER trg_ct_dat_phong_bi BEFORE INSERT ON CT_Dat_Phong FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Dat_Lich d ON d.Ma_CN=p.Ma_CN WHERE p.Ma_Phong=NEW.Ma_Phong AND d.Ma_DL=NEW.Ma_DL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không thuộc chi nhánh đặt lịch';
    END IF;
    IF NEW.Ma_BG IS NOT NULL THEN
        IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Bang_Gia_Luu_Tru g ON g.Ma_Loai_Phong=p.Ma_Loai_Phong WHERE p.Ma_Phong=NEW.Ma_Phong AND g.Ma_BG=NEW.Ma_BG) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói giá không phù hợp loại phòng';
        END IF;
    ELSEIF NEW.So_Luong_Tinh_Gia<>1 OR NEW.Gia_Gio_Khi_Dat<>0 OR NEW.So_Phut_Ngoai_Goi<>0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Combo dùng một lượt phòng và dòng gói giá, không dùng giờ lẻ cũ';
    END IF;
    IF EXISTS (SELECT 1 FROM Phong WHERE Ma_Phong=NEW.Ma_Phong AND Trang_Thai IN ('Bảo Trì','Ngừng Hoạt Động')) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không nhận đặt lịch';
    END IF;
    IF NEW.Trang_Thai='Đang Lưu Trú' AND NEW.Nhan_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận nhận phòng';
    END IF;
    IF NEW.Trang_Thai='Hoàn Thành' AND NEW.Tra_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận trả phòng';
    END IF;
END$$

-- 02. trg_ct_dat_phong_bu
-- Kiểm tra cập nhật lịch phòng và điều kiện nhận, trả phòng.
CREATE TRIGGER trg_ct_dat_phong_bu BEFORE UPDATE ON CT_Dat_Phong FOR EACH ROW
BEGIN
    IF NOT (NEW.Ma_Phong<=>OLD.Ma_Phong) OR NOT (NEW.Ma_DL<=>OLD.Ma_DL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không đổi phòng hoặc lịch trực tiếp; hãy đặt lại phòng';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Dat_Lich d ON d.Ma_CN=p.Ma_CN WHERE p.Ma_Phong=NEW.Ma_Phong AND d.Ma_DL=NEW.Ma_DL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không thuộc chi nhánh đặt lịch';
    END IF;
    IF NOT (NEW.Ma_BG<=>OLD.Ma_BG) AND (NEW.Ma_BG IS NULL OR OLD.Ma_BG IS NULL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không đổi giữa legacy và combo trên giao dịch đã tạo';
    END IF;
    IF NEW.Ma_BG IS NOT NULL THEN
        IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Bang_Gia_Luu_Tru g ON g.Ma_Loai_Phong=p.Ma_Loai_Phong WHERE p.Ma_Phong=NEW.Ma_Phong AND g.Ma_BG=NEW.Ma_BG) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói giá không phù hợp loại phòng';
        END IF;
    ELSE
        IF NEW.So_Luong_Tinh_Gia<>1 OR NEW.Gia_Gio_Khi_Dat<>0 OR NEW.So_Phut_Ngoai_Goi<>0
            OR NEW.Don_Gia_Khi_Dat<>(SELECT COALESCE(SUM(So_Luong*Don_Gia_Khi_Dat),0) FROM CT_Goi_Gia_Dat_Phong WHERE Ma_CT_DP=NEW.Ma_CT_DP)
            OR NEW.So_Gio_Goi_Khi_Dat<>(SELECT COALESCE(SUM(c.So_Luong*g.So_Gio),0) FROM CT_Goi_Gia_Dat_Phong c JOIN Bang_Gia_Luu_Tru g ON g.Ma_BG=c.Ma_BG WHERE c.Ma_CT_DP=NEW.Ma_CT_DP) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Tổng tiền và giờ combo phải khớp dòng gói giá';
        END IF;
    END IF;
    IF NEW.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ') AND NEW.Trang_Thai<>OLD.Trang_Thai THEN
        IF EXISTS (SELECT 1 FROM Phong WHERE Ma_Phong=NEW.Ma_Phong AND Trang_Thai IN ('Bảo Trì','Ngừng Hoạt Động')) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không nhận đặt lịch';
        END IF;
    END IF;
    IF NEW.Trang_Thai='Đang Lưu Trú' AND OLD.Trang_Thai NOT IN ('Đã Giữ Chỗ','Đang Lưu Trú') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Lịch chưa được giữ chỗ';
    END IF;
    IF NEW.Trang_Thai='Đang Lưu Trú' AND NEW.Nhan_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận nhận phòng';
    END IF;
    IF NEW.Trang_Thai='Hoàn Thành' AND NEW.Tra_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận trả phòng';
    END IF;
END$$

-- 03. trg_ct_tc_dat_phong_bi
-- Kiểm tra chủ sở hữu, loại, cân nặng và sức chứa.
CREATE TRIGGER trg_ct_tc_dat_phong_bi
BEFORE INSERT ON CT_TC_Dat_Phong
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Dat_Lich d ON d.Ma_DL = c.Ma_DL JOIN Thu_Cung t ON t.Ma_KH = d.Ma_KH WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND t.Ma_TC = NEW.Ma_TC AND t.Dang_Hoat_Dong = 1) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thú cưng không hợp lệ hoặc không cùng chủ đặt lịch';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong = c.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong JOIN Thu_Cung t ON t.Ma_TC = NEW.Ma_TC WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND ((l.Loai_TC_Tiep_Nhan IS NOT NULL AND l.Loai_TC_Tiep_Nhan <> t.Loai) OR (l.Can_Nang_Toi_Da_Kg IS NOT NULL AND (t.Can_Nang_Kg IS NULL OR t.Can_Nang_Kg > l.Can_Nang_Toi_Da_Kg)) OR (l.Tong_Can_Nang_Toi_Da IS NOT NULL AND t.Can_Nang_Kg IS NULL))) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Loại hoặc cân nặng thú cưng không phù hợp phòng';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong = c.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND (SELECT COUNT(*) FROM CT_TC_Dat_Phong x WHERE x.Ma_CT_DP = NEW.Ma_CT_DP) >= l.Suc_Chua_Toi_Da) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Vượt sức chứa phòng';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong = c.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong JOIN Thu_Cung t ON t.Ma_TC = NEW.Ma_TC WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND l.Tong_Can_Nang_Toi_Da IS NOT NULL AND (COALESCE((SELECT SUM(s.Can_Nang_Kg) FROM CT_TC_Dat_Phong x JOIN Thu_Cung s ON s.Ma_TC = x.Ma_TC WHERE x.Ma_CT_DP = NEW.Ma_CT_DP), 0) + t.Can_Nang_Kg > l.Tong_Can_Nang_Toi_Da OR EXISTS (SELECT 1 FROM CT_TC_Dat_Phong x JOIN Thu_Cung s ON s.Ma_TC = x.Ma_TC WHERE x.Ma_CT_DP = NEW.Ma_CT_DP AND s.Can_Nang_Kg IS NULL))) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Vượt tổng cân nặng hoặc thiếu cân nặng';
    END IF;
END$$

-- 04. trg_ct_tc_dat_phong_bu
-- Không đổi khóa liên kết thú cưng; thay thế qua nghiệp vụ đặt lại.
CREATE TRIGGER trg_ct_tc_dat_phong_bu
BEFORE UPDATE ON CT_TC_Dat_Phong
FOR EACH ROW
BEGIN
    IF NEW.Ma_CT_DP <> OLD.Ma_CT_DP OR NEW.Ma_TC <> OLD.Ma_TC THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không đổi mã phòng hoặc thú cưng trực tiếp; hãy xóa và thêm lại khi còn được phép';
    END IF;
END$$

-- 05. trg_nhat_ky_luu_tru_bi
-- Chỉ ghi nhật ký trong thời gian đang lưu trú.
CREATE TRIGGER trg_nhat_ky_luu_tru_bi
BEFORE INSERT ON Nhat_Ky_Luu_Tru
FOR EACH ROW
BEGIN
    IF NEW.Thoi_Diem>NOW() OR NEW.Bat_Dau_Thuc_Te>NOW() OR NOT EXISTS (
        SELECT 1 FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL)
        WHERE r.Ma_CT_DP=NEW.Ma_CT_DP
        AND (NEW.Loai_Ban_Ghi='Phát Sinh' OR
            (NEW.Bat_Dau_Du_Kien>=r.Nhan_Phong_Du_Kien AND NEW.Ket_Thuc_Du_Kien<=r.Tra_Phong_Du_Kien))
        AND (NEW.Ma_NV IS NULL OR (r.Trang_Thai='Đang Lưu Trú'
            AND r.Nhan_Phong_Thuc_Te<=COALESCE(NEW.Bat_Dau_Thuc_Te,NEW.Thoi_Diem)
            AND r.Tra_Phong_Thuc_Te IS NULL AND EXISTS (
                SELECT 1 FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
                WHERE n.Ma_NV=NEW.Ma_NV AND n.Ma_CN=d.Ma_CN AND t.Ma_VT='VT03'
                  AND n.Trang_Thai='Đang Làm Việc' AND t.Trang_Thai='Hoạt Động')))
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Mốc chăm sóc hoặc người thực hiện không hợp lệ';
    END IF;
END$$

CREATE TRIGGER trg_nhat_ky_luu_tru_bu BEFORE UPDATE ON Nhat_Ky_Luu_Tru FOR EACH ROW
BEGIN
    IF OLD.Thoi_Diem IS NOT NULL OR OLD.Trang_Thai='Đã Hủy'
       OR NOT (OLD.Ma_NVLT <=> NEW.Ma_NVLT) OR OLD.Ma_CT_DP<>NEW.Ma_CT_DP OR OLD.Ma_TC<>NEW.Ma_TC
       OR (OLD.Ma_NV IS NOT NULL AND (NOT (OLD.Ma_NV <=> NEW.Ma_NV)
           OR NOT (OLD.Bat_Dau_Thuc_Te <=> NEW.Bat_Dau_Thuc_Te))) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không thay đổi lịch sử chăm sóc';
    END IF;
    IF NEW.Thoi_Diem>NOW() OR NEW.Bat_Dau_Thuc_Te>NOW() OR NOT EXISTS (
        SELECT 1 FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL)
        WHERE r.Ma_CT_DP=NEW.Ma_CT_DP
        AND (NEW.Loai_Ban_Ghi='Phát Sinh' OR
            (NEW.Bat_Dau_Du_Kien>=r.Nhan_Phong_Du_Kien AND NEW.Ket_Thuc_Du_Kien<=r.Tra_Phong_Du_Kien))
        AND (NEW.Ma_NV IS NULL OR (r.Trang_Thai='Đang Lưu Trú'
            AND r.Nhan_Phong_Thuc_Te<=COALESCE(NEW.Bat_Dau_Thuc_Te,NEW.Thoi_Diem)
            AND r.Tra_Phong_Thuc_Te IS NULL AND EXISTS (
                SELECT 1 FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
                WHERE n.Ma_NV=NEW.Ma_NV AND n.Ma_CN=d.Ma_CN AND t.Ma_VT='VT03'
                  AND n.Trang_Thai='Đang Làm Việc' AND t.Trang_Thai='Hoạt Động')))
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Mốc chăm sóc hoặc người thực hiện không hợp lệ';
    END IF;
END$$

-- 06. trg_phong_bu
-- Không đóng phòng đang có thú cưng lưu trú.
CREATE TRIGGER trg_phong_bu
BEFORE UPDATE ON Phong
FOR EACH ROW
BEGIN
    IF NEW.Trang_Thai IN ('Bảo Trì','Ngừng Hoạt Động') AND NEW.Trang_Thai <> OLD.Trang_Thai AND EXISTS (SELECT 1 FROM CT_Dat_Phong WHERE Ma_Phong = OLD.Ma_Phong AND Trang_Thai = 'Đang Lưu Trú') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phòng đang có thú cưng lưu trú';
    END IF;
END$$

-- =========================================================
-- II. QUẢN LÝ GROOMING
-- =========================================================

-- 07. trg_ct_dat_dv_bi
-- Kiểm tra chủ thú cưng và dịch vụ đang mở.
CREATE TRIGGER trg_ct_dat_dv_bi
BEFORE INSERT ON CT_Dat_DV
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Thu_Cung t ON t.Ma_KH = d.Ma_KH WHERE d.Ma_DL = NEW.Ma_DL AND t.Ma_TC = NEW.Ma_TC AND t.Dang_Hoat_Dong = 1) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thú cưng không thuộc khách hàng hoặc đã ngừng hoạt động';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Dich_Vu_Chi_Nhanh v ON v.Ma_CN = d.Ma_CN JOIN Dich_Vu dv ON dv.Ma_DV = v.Ma_DV WHERE d.Ma_DL = NEW.Ma_DL AND v.Ma_DV = NEW.Ma_DV AND v.Dang_Mo = 1 AND dv.Trang_Thai = 'Hoạt Động') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chi nhánh không cung cấp dịch vụ này';
    END IF;
END$$

-- 08. trg_ct_dat_dv_bu
-- Kiểm tra thay đổi dịch vụ và điều kiện hoàn thành.
CREATE TRIGGER trg_ct_dat_dv_bu
BEFORE UPDATE ON CT_Dat_DV
FOR EACH ROW
BEGIN
    IF NEW.Ma_DL <> OLD.Ma_DL OR NEW.Ma_TC <> OLD.Ma_TC OR NEW.Ma_DV <> OLD.Ma_DV THEN
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Thu_Cung t ON t.Ma_KH = d.Ma_KH WHERE d.Ma_DL = NEW.Ma_DL AND t.Ma_TC = NEW.Ma_TC AND t.Dang_Hoat_Dong = 1) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thú cưng không thuộc khách hàng hoặc đã ngừng hoạt động';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Dich_Vu_Chi_Nhanh v ON v.Ma_CN = d.Ma_CN JOIN Dich_Vu dv ON dv.Ma_DV = v.Ma_DV WHERE d.Ma_DL = NEW.Ma_DL AND v.Ma_DV = NEW.Ma_DV AND v.Dang_Mo = 1 AND dv.Trang_Thai = 'Hoạt Động') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chi nhánh không cung cấp dịch vụ này';
    END IF;
    END IF;
    IF NEW.Trang_Thai = 'Hoàn Thành' AND OLD.Trang_Thai NOT IN ('Đang Thực Hiện','Hoàn Thành') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Dịch vụ chưa được thực hiện';
    END IF;
END$$

-- =========================================================
-- III. BÁN HÀNG VÀ TRẢ HÀNG
-- =========================================================

-- 09. trg_don_hang_bu
-- Không hủy trực tiếp đơn đã xuất kho hoặc hoàn thành.
CREATE TRIGGER trg_don_hang_bu
BEFORE UPDATE ON Don_Hang
FOR EACH ROW
BEGIN
    IF OLD.Trang_Thai IN ('Đang Giao','Hoàn Thành') AND NEW.Trang_Thai = 'Đã Hủy' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn đã xuất kho; cần xử lý trả hàng hoặc giao thất bại';
    END IF;
END$$

-- 10. trg_ct_tra_hang_bi
-- Kiểm tra số lượng yêu cầu trả so với dòng hàng đã mua.
CREATE TRIGGER trg_ct_tra_hang_bi
BEFORE INSERT ON CT_Tra_Hang
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH = NEW.Ma_DH AND Ma_CT_DH = NEW.Ma_CT_DH AND So_Luong >= NEW.SL_Yeu_Cau) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Số lượng trả vượt số lượng đã mua';
    END IF;
END$$

-- 11. trg_ct_tra_hang_bu
-- Kiểm tra lại số lượng yêu cầu trả khi cập nhật.
CREATE TRIGGER trg_ct_tra_hang_bu
BEFORE UPDATE ON CT_Tra_Hang
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH = NEW.Ma_DH AND Ma_CT_DH = NEW.Ma_CT_DH AND So_Luong >= NEW.SL_Yeu_Cau) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Số lượng trả vượt số lượng đã mua';
    END IF;
END$$

-- =========================================================
-- IV. QUẢN LÝ KHO
-- =========================================================

-- 12. trg_bien_dong_tk_update
-- Bảo vệ lịch sử biến động khỏi chỉnh sửa.
CREATE TRIGGER trg_bien_dong_tk_update
BEFORE UPDATE ON Bien_Dong_TK
FOR EACH ROW
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Không sửa hoặc xóa nhật ký kho'$$

-- 13. trg_bien_dong_tk_delete
-- Bảo vệ lịch sử biến động khỏi xóa.
CREATE TRIGGER trg_bien_dong_tk_delete
BEFORE DELETE ON Bien_Dong_TK
FOR EACH ROW
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Không sửa hoặc xóa nhật ký kho'$$

-- =========================================================
-- V. HÓA ĐƠN VÀ THANH TOÁN
-- =========================================================

-- 14. trg_cthd_insert
-- Không thêm khoản thu vào hóa đơn đã chốt.
CREATE TRIGGER trg_cthd_insert
BEFORE INSERT ON CTHD
FOR EACH ROW
BEGIN
    IF EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = NEW.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END$$

-- 15. trg_cthd_update
-- Không sửa khoản thu của hóa đơn đã chốt.
CREATE TRIGGER trg_cthd_update
BEFORE UPDATE ON CTHD
FOR EACH ROW
BEGIN
    IF EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = OLD.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    )
    OR EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = NEW.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END$$

-- 16. trg_cthd_delete
-- Không xóa khoản thu của hóa đơn đã chốt.
CREATE TRIGGER trg_cthd_delete
BEFORE DELETE ON CTHD
FOR EACH ROW
BEGIN
    IF EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = OLD.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END$$

-- 17. trg_hoa_don_update
-- Không sửa hóa đơn đã chốt.
CREATE TRIGGER trg_hoa_don_update
BEFORE UPDATE ON Hoa_Don
FOR EACH ROW
BEGIN
    IF OLD.Trang_Thai = 'Đã Phát Hành' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END$$

-- 18. trg_hoa_don_delete
-- Không xóa hóa đơn đã chốt.
CREATE TRIGGER trg_hoa_don_delete
BEFORE DELETE ON Hoa_Don
FOR EACH ROW
BEGIN
    IF OLD.Trang_Thai = 'Đã Phát Hành' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END$$

-- 19. trg_thanh_toan_update
-- Bảo vệ nội dung tài chính đã xác nhận; cho phép cập nhật ghi chú.
CREATE TRIGGER trg_thanh_toan_update
BEFORE UPDATE ON Thanh_Toan
FOR EACH ROW
BEGIN
    IF OLD.Trang_Thai = 'Thành Công' AND (
        NOT (NEW.Ma_TT <=> OLD.Ma_TT) OR
        NOT (NEW.Ma_DH <=> OLD.Ma_DH) OR
        NOT (NEW.Ma_DL <=> OLD.Ma_DL) OR
        NOT (NEW.Ma_QG <=> OLD.Ma_QG) OR
        NOT (NEW.Loai_GD <=> OLD.Loai_GD) OR
        NOT (NEW.Phuong_Thuc_TT <=> OLD.Phuong_Thuc_TT) OR
        NOT (NEW.So_Tien <=> OLD.So_Tien) OR
        NOT (NEW.Cong_Thanh_Toan <=> OLD.Cong_Thanh_Toan) OR
        NOT (NEW.Ma_Tham_Chieu_GD <=> OLD.Ma_Tham_Chieu_GD) OR
        NOT (NEW.Ma_TT_Goc <=> OLD.Ma_TT_Goc) OR
        NOT (NEW.Ma_TH <=> OLD.Ma_TH) OR
        NOT (NEW.Thoi_Diem_TT <=> OLD.Thoi_Diem_TT) OR
        NOT (NEW.Trang_Thai <=> OLD.Trang_Thai) OR
        NOT (NEW.Request_Key <=> OLD.Request_Key)
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không thay đổi nội dung giao dịch thành công';
    END IF;
END$$

-- 20. trg_thanh_toan_delete
-- Không xóa giao dịch thành công.
CREATE TRIGGER trg_thanh_toan_delete
BEFORE DELETE ON Thanh_Toan
FOR EACH ROW
BEGIN
    IF OLD.Trang_Thai = 'Thành Công' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Giao dịch đã thành công';
    END IF;
END$$

CREATE TRIGGER trg_ct_goi_gia_dp_bi BEFORE INSERT ON CT_Goi_Gia_Dat_Phong FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong=c.Ma_Phong JOIN Bang_Gia_Luu_Tru g ON g.Ma_Loai_Phong=p.Ma_Loai_Phong JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL
        WHERE c.Ma_CT_DP=NEW.Ma_CT_DP AND c.Ma_BG IS NULL AND c.Trang_Thai='Chờ Xác Nhận' AND g.Ma_BG=NEW.Ma_BG
        AND g.Dang_Hoat_Dong=1 AND g.So_Gio IN (1,24,72,168) AND g.Don_Gia=NEW.Don_Gia_Khi_Dat
        AND d.Trang_Thai='Chờ Duyệt' AND d.Han_Thanh_Toan IS NULL
        AND NEW.So_Luong*NEW.Don_Gia_Khi_Dat <= d.Tong_Tien
          - COALESCE((SELECT SUM(r.Thanh_Tien) FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL),0)
          - COALESCE((SELECT SUM(v.Don_Gia_Khi_Dat) FROM CT_Dat_DV v WHERE v.Ma_DL=d.Ma_DL),0)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói giá không phù hợp giao dịch phòng hoặc giá đã thay đổi';
    END IF;
END$$

CREATE TRIGGER trg_ct_goi_gia_dp_ai AFTER INSERT ON CT_Goi_Gia_Dat_Phong FOR EACH ROW
BEGIN
    UPDATE CT_Dat_Phong SET Don_Gia_Khi_Dat=(SELECT SUM(So_Luong*Don_Gia_Khi_Dat) FROM CT_Goi_Gia_Dat_Phong WHERE Ma_CT_DP=NEW.Ma_CT_DP),
        So_Gio_Goi_Khi_Dat=(SELECT SUM(c.So_Luong*g.So_Gio) FROM CT_Goi_Gia_Dat_Phong c JOIN Bang_Gia_Luu_Tru g ON g.Ma_BG=c.Ma_BG WHERE c.Ma_CT_DP=NEW.Ma_CT_DP)
        WHERE Ma_CT_DP=NEW.Ma_CT_DP;
END$$

CREATE TRIGGER trg_ct_goi_gia_dp_bu BEFORE UPDATE ON CT_Goi_Gia_Dat_Phong FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không sửa trực tiếp dòng gói giá đã chốt';
END$$

CREATE TRIGGER trg_ct_goi_gia_dp_bd BEFORE DELETE ON CT_Goi_Gia_Dat_Phong FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không xóa dòng gói giá lịch sử';
END$$

CREATE TRIGGER trg_bang_gia_goi_dp_bu BEFORE UPDATE ON Bang_Gia_Luu_Tru FOR EACH ROW
BEGIN
    IF (NEW.So_Gio<>OLD.So_Gio OR NEW.Ma_Loai_Phong<>OLD.Ma_Loai_Phong) AND EXISTS(SELECT 1 FROM CT_Goi_Gia_Dat_Phong WHERE Ma_BG=OLD.Ma_BG) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói đã có giao dịch, không đổi số giờ hoặc loại phòng';
    END IF;
END$$

DELIMITER ;
