-- Mỗi hàng là số vi phạm, kỳ vọng bằng 0 trên S2.
SET NAMES utf8mb4;
SET time_zone='+07:00';
START TRANSACTION READ ONLY;
SELECT 'tables' test, ABS(CAST(COUNT(*) AS SIGNED)-52) errors FROM information_schema.tables
    WHERE table_schema=DATABASE() AND table_type='BASE TABLE'
UNION ALL SELECT 'functions',ABS(CAST(COUNT(*) AS SIGNED)-6) FROM information_schema.routines WHERE routine_schema=DATABASE() AND routine_type='FUNCTION'
UNION ALL SELECT 'procedures',ABS(CAST(COUNT(*) AS SIGNED)-13) FROM information_schema.routines WHERE routine_schema=DATABASE() AND routine_type='PROCEDURE'
UNION ALL SELECT 'triggers',ABS(CAST(COUNT(*) AS SIGNED)-26) FROM information_schema.triggers WHERE trigger_schema=DATABASE()
UNION ALL SELECT 'views',ABS(CAST(COUNT(*) AS SIGNED)-10) FROM information_schema.views WHERE table_schema=DATABASE()
UNION ALL SELECT 'events',ABS(CAST(COUNT(*) AS SIGNED)-2) FROM information_schema.events WHERE event_schema=DATABASE() AND status='ENABLED'
UNION ALL SELECT 'staff',ABS(CAST(COUNT(*) AS SIGNED)-29) FROM Nhan_Vien
UNION ALL SELECT 'staff by branch',ABS(CAST(COUNT(*) AS SIGNED)-4) FROM (
    SELECT n.Ma_CN FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
    WHERE n.Ma_CN IN ('CN01','CN02','CN03','CN04') AND n.Trang_Thai='Đang Làm Việc'
        AND t.Trang_Thai='Hoạt Động'
    GROUP BY n.Ma_CN HAVING SUM(t.Ma_VT='VT02')=1 AND SUM(t.Ma_VT='VT03')=4
        AND SUM(t.Ma_VT='VT04')=1 AND SUM(t.Ma_VT='VT05')=1
) staff_by_branch
UNION ALL SELECT 'system manager',ABS(CAST(COUNT(*) AS SIGNED)-1)
    FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
    WHERE n.Ma_CN IS NULL AND t.Ma_VT='VT06' AND n.Trang_Thai='Đang Làm Việc' AND t.Trang_Thai='Hoạt Động'
UNION ALL SELECT 'master data',
    ABS(CAST((SELECT COUNT(*) FROM Chi_Nhanh) AS SIGNED)-4)
    + ABS(CAST((SELECT COUNT(*) FROM Danh_Muc_San_Pham) AS SIGNED)-6)
    + ABS(CAST((SELECT COUNT(*) FROM San_Pham) AS SIGNED)-24)
    + ABS(CAST((SELECT COUNT(*) FROM Kho) AS SIGNED)-4)
    + ABS(CAST((SELECT COUNT(*) FROM Dich_Vu) AS SIGNED)-6)
    + ABS(CAST((SELECT COUNT(*) FROM Bang_Gia_Luu_Tru) AS SIGNED)-12)
UNION ALL SELECT 'branch catalog',COUNT(*) FROM Chi_Nhanh c
    WHERE (SELECT COUNT(*) FROM Phong p WHERE p.Ma_CN=c.Ma_CN)<>18
       OR (SELECT COUNT(*) FROM Dich_Vu_Chi_Nhanh d WHERE d.Ma_CN=c.Ma_CN AND d.Dang_Mo=1)<>6
       OR (SELECT COUNT(*) FROM Kho k JOIN Ton_Kho t USING(Ma_Kho) WHERE k.Ma_CN=c.Ma_CN)<>44
UNION ALL SELECT 'catalog',ABS(CAST(COUNT(*) AS SIGNED)-44) FROM Phien_Ban_SP WHERE Don_Gia_Nhap_Mac_Dinh>0
UNION ALL SELECT 'stock rows',ABS(CAST(COUNT(*) AS SIGNED)-176) FROM Ton_Kho
UNION ALL SELECT 'rooms',ABS(CAST(COUNT(*) AS SIGNED)-72) FROM Phong
UNION ALL SELECT 'services',ABS(CAST(COUNT(*) AS SIGNED)-24) FROM Dich_Vu_Chi_Nhanh WHERE Dang_Mo=1
UNION ALL SELECT 'identifiers',ABS(CAST(COUNT(*) AS SIGNED)-18) FROM Bo_Dem_Dinh_Danh
UNION ALL SELECT 'identifier bounds',COUNT(*) FROM (
    SELECT 'KH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_KH,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Khach_Hang WHERE REGEXP_LIKE(Ma_KH,'^KH[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'TC' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TC,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Thu_Cung WHERE REGEXP_LIKE(Ma_TC,'^TC[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'DL' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_DL,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Dat_Lich WHERE REGEXP_LIKE(Ma_DL,'^DL[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'DH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_DH,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Don_Hang WHERE REGEXP_LIKE(Ma_DH,'^DH[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'HD' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_HD,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Hoa_Don WHERE REGEXP_LIKE(Ma_HD,'^HD[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'TT' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TT,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Thanh_Toan WHERE REGEXP_LIKE(Ma_TT,'^TT[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'DV' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_CT_DV,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM CT_Dat_DV WHERE REGEXP_LIKE(Ma_CT_DV,'^DV[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'DP' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_CT_DP,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM CT_Dat_Phong WHERE REGEXP_LIKE(Ma_CT_DP,'^DP[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'DM' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_DM_SP,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Danh_Muc_San_Pham WHERE REGEXP_LIKE(Ma_DM_SP,'^DM[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'SK' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_SKU,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Phien_Ban_SP WHERE REGEXP_LIKE(Ma_SKU,'^SK[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'SP' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_SP,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM San_Pham WHERE REGEXP_LIKE(Ma_SP,'^SP[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'TH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TH,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Tra_Hang WHERE REGEXP_LIKE(Ma_TH,'^TH[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'GH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_GH,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Gio_Hang WHERE REGEXP_LIKE(Ma_GH,'^GH[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'NV' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_NV,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Nhan_Vien WHERE REGEXP_LIKE(Ma_NV,'^NV[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'PC' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_PC_DV,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM PC_DV WHERE REGEXP_LIKE(Ma_PC_DV,'^PC[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'PT' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_PT,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Phu_Thu_Dat_Lich WHERE REGEXP_LIKE(Ma_PT,'^PT[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'DN' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_CT_PNH,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM CT_PNH WHERE REGEXP_LIKE(Ma_CT_PNH,'^DN[0-9]{1,18}$','i')
    UNION ALL
    SELECT 'TK' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TK,3) AS UNSIGNED)),0) AS So_Cuoi
    FROM Tai_Khoan WHERE REGEXP_LIKE(Ma_TK,'^TK[0-9]{1,18}$','i')
) ids LEFT JOIN Bo_Dem_Dinh_Danh b USING(Tien_To)
    WHERE b.So_Cuoi IS NULL OR b.So_Cuoi<ids.So_Cuoi
UNION ALL SELECT 'COD pending',COUNT(*) FROM Don_Hang d LEFT JOIN Thanh_Toan t
    ON d.Ma_DH=t.Ma_DH AND t.Loai_GD='Thanh Toán' AND t.Cong_Thanh_Toan='PAWNEST_DEMO'
    WHERE d.Phuong_Thuc_TT='COD' AND d.Trang_Thai IN ('Chờ Xử Lý','Đang Chuẩn Bị')
    AND (NOT (t.So_Tien<=>d.Tong_Tien) OR t.Trang_Thai NOT IN ('Chờ Xác Nhận','Thành Công'))
UNION ALL SELECT 'return evidence',COUNT(*) FROM Tra_Hang r LEFT JOIN Thanh_Toan t ON t.Ma_TH=r.Ma_TH AND t.Ma_DH=r.Ma_DH AND t.Loai_GD='Hoàn Tiền'
    WHERE r.Trang_Thai='Hoàn Thành' AND (NOT (t.So_Tien<=>r.Tong_Tien_Hoan) OR t.Trang_Thai<>'Đã Hoàn Tiền')
UNION ALL SELECT 'foreign keys disabled',1-@@foreign_key_checks
UNION ALL SELECT 'supplier',COUNT(*) FROM Phieu_NH h JOIN CT_PNH c USING(Ma_PNH) JOIN Phien_Ban_SP s USING(Ma_SKU)
    JOIN San_Pham p USING(Ma_SP) WHERE h.Ma_NCC<>p.Ma_NCC
UNION ALL SELECT 'receipt ledger',COUNT(*) FROM Phieu_NH h JOIN CT_PNH c USING(Ma_PNH)
    LEFT JOIN Bien_Dong_TK b ON b.Ma_Chung_Tu_Tham_Chieu=h.Ma_PNH AND b.Ma_Kho=h.Ma_Kho AND b.Ma_SKU=c.Ma_SKU AND b.Loai_Bien_Dong='RECEIPT'
    WHERE (h.Trang_Thai='Đã Duyệt' AND NOT (b.SL_Bien_Dong_Thuc_Te<=>c.So_Luong)) OR (h.Trang_Thai<>'Đã Duyệt' AND b.Ma_BD_TK IS NOT NULL)
UNION ALL SELECT 'ledger',COUNT(*) FROM Ton_Kho t LEFT JOIN (
    SELECT Ma_Kho,Ma_SKU,SUM(SL_Bien_Dong_Thuc_Te) qty,SUM(SL_Bien_Dong_Giu_Cho) held FROM Bien_Dong_TK GROUP BY Ma_Kho,Ma_SKU
) b USING(Ma_Kho,Ma_SKU) WHERE t.SL_Ton_Thuc_Te<>COALESCE(qty,0) OR t.SL_Giu_Cho<>COALESCE(held,0)
    OR t.SL_Kha_Dung<>qty-held OR t.Gia_Von_Binh_Quan IS NULL OR t.Gia_Von_Binh_Quan<0
UNION ALL SELECT 'running inventory',COUNT(*) FROM (
    SELECT SUM(SL_Bien_Dong_Thuc_Te) OVER w qty,SUM(SL_Bien_Dong_Giu_Cho) OVER w held
    FROM Bien_Dong_TK WINDOW w AS (PARTITION BY Ma_Kho,Ma_SKU ORDER BY Thoi_Diem_Phat_Sinh,Ma_BD_TK)
) b WHERE qty<held OR held<0
UNION ALL SELECT 'invoice lines',COUNT(*) FROM Hoa_Don h LEFT JOIN
    (SELECT Ma_HD,SUM(Thanh_Tien) total FROM CTHD GROUP BY Ma_HD) c USING(Ma_HD)
    WHERE h.Trang_Thai='Đã Phát Hành' AND NOT (h.Tong_Tien<=>c.total-h.Giam_Gia)
UNION ALL SELECT 'order lines',COUNT(*) FROM Don_Hang d LEFT JOIN
    (SELECT Ma_DH,SUM(Thanh_Tien) total,SUM(Tien_Giam_Phan_Bo) discount FROM CT_Don_Hang GROUP BY Ma_DH) c USING(Ma_DH)
    WHERE NOT (d.Tien_Hang<=>c.total) OR c.discount<>d.Giam_Tien_Hang
UNION ALL SELECT 'refund',COUNT(*) FROM Thanh_Toan t JOIN
    (SELECT Ma_TT_Goc,SUM(So_Tien) refunded FROM Thanh_Toan WHERE Loai_GD='Hoàn Tiền' AND Trang_Thai IN ('Thành Công','Đã Hoàn Tiền') GROUP BY Ma_TT_Goc) r ON r.Ma_TT_Goc=t.Ma_TT
    WHERE r.refunded>t.So_Tien
UNION ALL SELECT 'paid orders',COUNT(*) FROM Don_Hang d LEFT JOIN Hoa_Don h USING(Ma_DH)
    LEFT JOIN (SELECT Ma_DH,SUM(So_Tien) paid FROM Thanh_Toan WHERE Loai_GD='Thanh Toán' AND Trang_Thai='Thành Công' GROUP BY Ma_DH) t USING(Ma_DH)
    WHERE d.Trang_Thai='Hoàn Thành' AND (NOT (d.Tong_Tien<=>paid) OR
        (h.Ma_HD IS NOT NULL AND (h.Trang_Thai<>'Đã Phát Hành' OR NOT (d.Tong_Tien<=>h.Tong_Tien))))
-- F53 dùng mã đơn nếu không có hóa đơn lưu sẵn. Yêu cầu mốc nhận và đủ dòng thực xuất.
UNION ALL SELECT 'internal receipts',COUNT(*) FROM Don_Hang d LEFT JOIN Hoa_Don h USING(Ma_DH)
    LEFT JOIN Kho k ON k.Ma_CN=d.Ma_CN
    WHERE d.Trang_Thai='Hoàn Thành' AND h.Ma_HD IS NULL AND (
        d.Ngay_Hoan_Thanh IS NULL OR k.Ma_Kho IS NULL
        OR NOT EXISTS (SELECT 1 FROM CT_Don_Hang c WHERE c.Ma_DH=d.Ma_DH)
        OR EXISTS (SELECT 1 FROM CT_Don_Hang c WHERE c.Ma_DH=d.Ma_DH AND NOT EXISTS (
            SELECT 1 FROM Bien_Dong_TK b WHERE b.Ma_Kho=k.Ma_Kho AND b.Ma_SKU=c.Ma_SKU
            AND b.Ma_Chung_Tu_Tham_Chieu=d.Ma_DH AND b.SL_Bien_Dong_Thuc_Te=-c.So_Luong
            AND b.Loai_Bien_Dong=IF(d.Kenh_Ban='POS','POS_OUT','ORDER_OUT'))))
UNION ALL SELECT 'paid bookings',COUNT(*) FROM Dat_Lich d LEFT JOIN Hoa_Don h USING(Ma_DL)
    LEFT JOIN (SELECT Ma_DL,SUM(IF(Loai_GD='Hoàn Tiền',-So_Tien,So_Tien)) paid FROM Thanh_Toan WHERE Trang_Thai='Thành Công' GROUP BY Ma_DL) t USING(Ma_DL)
    WHERE (d.Trang_Thai='Hoàn Thành' AND (h.Ma_HD IS NULL OR NOT (paid<=>h.Tong_Tien) OR d.Thoi_Diem_Ban_Giao IS NULL)) OR paid>h.Tong_Tien
UNION ALL SELECT 'care',COUNT(*) FROM Nhat_Ky_Luu_Tru k JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
    LEFT JOIN Nhan_Vien n ON n.Ma_NV=k.Ma_NV LEFT JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK
    WHERE k.Bat_Dau_Du_Kien<r.Nhan_Phong_Du_Kien OR k.Ket_Thuc_Du_Kien>r.Tra_Phong_Du_Kien
    OR k.Thoi_Diem>NOW() OR k.Bat_Dau_Thuc_Te>NOW() OR k.Thoi_Diem>r.Tra_Phong_Thuc_Te
    OR COALESCE(k.Bat_Dau_Thuc_Te,k.Thoi_Diem)<r.Nhan_Phong_Thuc_Te OR n.Ma_CN<>d.Ma_CN OR t.Ma_VT<>'VT03'
    OR (r.Trang_Thai='Hoàn Thành' AND k.Trang_Thai IN ('Chưa Thực Hiện','Đang Thực Hiện'))
UNION ALL SELECT 'room overlap',COUNT(*) FROM CT_Dat_Phong a JOIN CT_Dat_Phong b ON a.Ma_Phong=b.Ma_Phong
    AND a.Ma_CT_DP<b.Ma_CT_DP AND a.Nhan_Phong_Du_Kien<b.Tra_Phong_Du_Kien AND b.Nhan_Phong_Du_Kien<a.Tra_Phong_Du_Kien
    WHERE a.Trang_Thai<>'Đã Hủy' AND b.Trang_Thai<>'Đã Hủy'
UNION ALL SELECT 'future transactions',COUNT(*) FROM (
    SELECT Thoi_Diem_TT at_time FROM Thanh_Toan UNION ALL SELECT Ngay_Lap FROM Hoa_Don
    UNION ALL SELECT Thoi_Diem_Phat_Sinh FROM Bien_Dong_TK UNION ALL SELECT Thoi_Diem_Tiep_Nhan FROM Dat_Lich
    UNION ALL SELECT Thoi_Diem_Ban_Giao FROM Dat_Lich UNION ALL SELECT Ngay_Hoan_Thanh FROM Don_Hang
    UNION ALL SELECT Nhan_Phong_Thuc_Te FROM CT_Dat_Phong UNION ALL SELECT Tra_Phong_Thuc_Te FROM CT_Dat_Phong
    UNION ALL SELECT Bat_Dau_Thuc_Te FROM PC_DV UNION ALL SELECT Ket_Thuc_Thuc_Te FROM PC_DV
    UNION ALL SELECT Bat_Dau_Thuc_Te FROM Cong_Viec_Ve_Sinh UNION ALL SELECT Ket_Thuc_Thuc_Te FROM Cong_Viec_Ve_Sinh
    UNION ALL SELECT Thoi_Diem_Giao FROM PC_DV UNION ALL SELECT Thoi_Diem_Giao FROM PC_Luu_Tru
    UNION ALL SELECT Ngay_Duyet FROM Dat_Lich UNION ALL SELECT Ngay_Chot FROM Phieu_Kiem_Ke
) events WHERE at_time>NOW();

WITH work AS (
    SELECT p.Ma_NV_Thuc_Hien employee,s.Bat_Dau_Du_Kien start_at,s.Ket_Thuc_Du_Kien end_at
    FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) WHERE s.Trang_Thai<>'Đã Hủy'
    UNION ALL SELECT Ma_NV,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien FROM Nhat_Ky_Luu_Tru WHERE Loai_Ban_Ghi='Nhiệm Vụ' AND Ma_NV IS NOT NULL
    UNION ALL SELECT Ma_NV,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien FROM Cong_Viec_Ve_Sinh WHERE Bat_Dau_Du_Kien IS NOT NULL
), slots AS (
    SELECT *,MAX(end_at) OVER(PARTITION BY employee ORDER BY start_at,end_at ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) prior_end FROM work
)
SELECT 'shifts and overlaps',COUNT(*) FROM slots LEFT JOIN Ca_Lam c ON c.Ma_NV=employee AND c.Ngay=DATE(start_at)
WHERE c.Ma_Ca IS NULL OR TIME(start_at)<c.Bat_Dau OR TIME(end_at)>c.Ket_Thuc OR prior_end>start_at;

-- Dựng anti-join theo từng FK, kể cả FK ghép và cột nullable.
SET SESSION group_concat_max_len=1048576;
SELECT GROUP_CONCAT(CONCAT('SELECT COUNT(*) violations FROM `',child_table,'` c WHERE ',nonnull,
    ' AND NOT EXISTS (SELECT 1 FROM `',parent_table,'` p WHERE ',relation,')') SEPARATOR ' UNION ALL ')
INTO @fk_queries FROM (
    SELECT table_name child_table,referenced_table_name parent_table,constraint_name,
        GROUP_CONCAT(CONCAT('c.`',column_name,'` IS NOT NULL') SEPARATOR ' AND ') nonnull,
        GROUP_CONCAT(CONCAT('p.`',referenced_column_name,'`=c.`',column_name,'`') SEPARATOR ' AND ') relation
    FROM information_schema.key_column_usage WHERE table_schema=DATABASE() AND referenced_table_name IS NOT NULL
    GROUP BY table_name,referenced_table_name,constraint_name
) keys_by_table;
SET @verify_fk=CONCAT('SELECT ''orphan FK'',SUM(violations) FROM (',@fk_queries,') violations');
PREPARE verify_fk FROM @verify_fk;
EXECUTE verify_fk;
DEALLOCATE PREPARE verify_fk;
COMMIT;
