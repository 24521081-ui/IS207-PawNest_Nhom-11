-- Lịch bổ sung cho Calendar VT02. Truy vấn chỉ khai báo đầu vào cho CLI.
WITH kich_ban (So, Ma_KH, Thu_1, LP, So_Gio, Ngay, Gio) AS (
    SELECT 1,'KH00009','TC19','LP03',4,1,9
    UNION ALL SELECT 2,'KH00002','TC12','LP01',4,1,9
    UNION ALL SELECT 3,'KH00003','TC13','LP03',8,1,9
    UNION ALL SELECT 4,'KH00005','TC15','LP01',4,NULL,NULL
)
SELECT So, 'sap_nhan' AS Buoc, 'CN02' AS Ma_CN, Ma_KH, Thu_1, NULL AS Thu_2,
       NULL AS DV, LP, So_Gio, Ngay, Gio, NULL AS Voucher, 0 AS Phu_Thu
FROM kich_ban
ORDER BY So;
