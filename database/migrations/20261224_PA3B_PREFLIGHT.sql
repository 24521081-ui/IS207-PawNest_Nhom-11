-- Đọc bản phục hồi 54 bảng trước khi xem xét nâng cấp. Không ghi vào schema.
SET NAMES utf8mb4;
START TRANSACTION READ ONLY;
SELECT DATABASE() AS Nguon,
       (SELECT COUNT(*) FROM Ky_Nang_Ca_Lam) AS Ky_Nang_Cu,
       (SELECT COUNT(*) FROM Tiep_Nhan_Dat_Lich) AS Tiep_Nhan,
       (SELECT COUNT(*) FROM Ban_Giao_Dat_Lich) AS Ban_Giao,
       (SELECT COUNT(*) FROM Nhat_Ky_Luu_Tru) AS Nhat_Ky;
-- Chiếu năm cột cần đối soát. Không suy ra mốc thực tế từ giờ dự kiến.
SELECT d.Ma_DL, t.Ma_NV AS Ma_NV_Tiep_Nhan,t.Gio_Hen AS Gio_Hen_Tiep_Nhan,
       t.Thoi_Diem AS Thoi_Diem_Tiep_Nhan,b.Ma_NV AS Ma_NV_Ban_Giao,b.Thoi_Diem AS Thoi_Diem_Ban_Giao
FROM Dat_Lich d LEFT JOIN Tiep_Nhan_Dat_Lich t USING(Ma_DL) LEFT JOIN Ban_Giao_Dat_Lich b USING(Ma_DL)
WHERE t.Ma_DL IS NOT NULL OR b.Ma_DL IS NOT NULL;
-- Kiểm tra phiếu cũ theo bảng ánh xạ của catalog 07. Có mã lạ hoặc nhiều nhãn thì dừng chuyển đổi.
WITH nhan AS (
    SELECT c.Ma_PNH,s.Ma_SP,
    CASE WHEN s.Ma_SP IN ('SP01','SP02') THEN 'NCC01'
         WHEN s.Ma_SP='SP03' THEN 'NCC02'
         WHEN s.Ma_SP='SP04' THEN 'NCC03'
         WHEN s.Ma_SP REGEXP '^SP(0[5-9]|1[0-9]|2[0-4])$'
             THEN CONCAT('NCC0',3+FLOOR((CAST(SUBSTRING(s.Ma_SP,3) AS UNSIGNED)-1)/4))
    END AS Ma_NCC
    FROM CT_PNH c JOIN Phien_Ban_SP s USING(Ma_SKU)
)
SELECT Ma_PNH, COUNT(*) AS So_Dong,COUNT(DISTINCT Ma_NCC) AS So_Nhan, SUM(Ma_NCC IS NULL) AS Chua_Ro
FROM nhan GROUP BY Ma_PNH HAVING So_Nhan<>1 OR Chua_Ro>0;
COMMIT;
