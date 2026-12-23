-- Chỉ khai báo đầu vào cho SERVICE_LIFECYCLE_SAMPLE_DATA.php --overview.
-- Giờ địa phương theo ngày tham chiếu, NULL dùng mốc tương đối trong CLI.
WITH kich_ban (So, Buoc, Ma_KH, Thu_1, Thu_2, DV, LP, So_Gio, Ngay, Gio) AS (
    SELECT 1,'sap_nhan','KH00001','TC01','TC11',NULL,'LP02',24,1,9
    UNION ALL SELECT 2,'da_giao','KH00002','TC22',NULL,'DV01',NULL,0,1,10
    UNION ALL SELECT 3,'sap_nhan','KH00003','TC03',NULL,NULL,'LP01',8,1,11
    UNION ALL SELECT 4,'da_giao','KH00005','TC05',NULL,'DV01',NULL,0,1,13
    UNION ALL SELECT 5,'sap_nhan','KH00005','TC25',NULL,'DV01','LP02',8,1,15
    UNION ALL SELECT 6,'dang_o','KH00007','TC07',NULL,NULL,'LP02',24,NULL,NULL
    UNION ALL SELECT 7,'dang_lam','KH00004','TC24',NULL,'DV01',NULL,0,NULL,NULL
    UNION ALL SELECT 8,'mot_phan','KH00007','TC17',NULL,'DV01','LP02',48,NULL,NULL
    UNION ALL SELECT 9,'cho_tra','KH00010','TC20',NULL,NULL,'LP01',4,NULL,NULL
    UNION ALL SELECT 10,'con_no','KH00004','TC14',NULL,'DV02',NULL,0,-1,15
    UNION ALL SELECT 11,'lich_su','KH00002','TC12',NULL,'DV01',NULL,0,-2,12
    UNION ALL SELECT 12,'da_huy','KH00003','TC23',NULL,'DV01',NULL,0,2,13
    UNION ALL SELECT 13,'sap_nhan','KH00005','TC25',NULL,NULL,'LP02',4,0,16
)
SELECT *, 'CN02' AS Ma_CN, NULL AS Voucher, 0 AS Phu_Thu
FROM kich_ban
-- Ghi lịch sử trước khi tạo lượt Grooming đang mở.
ORDER BY Buoc <> 'lich_su', FIELD(Buoc, 'dang_lam'), So;
