USE paw_nest;
-- Kỳ vọng 0, 20000, 30000, 40000
SELECT fn_tinh_phu_thu_tra_muon('2026-12-10 17:00','2026-12-10 17:29',40000),fn_tinh_phu_thu_tra_muon('2026-12-10 17:00','2026-12-10 17:30',40000),fn_tinh_phu_thu_tra_muon('2026-12-10 17:00','2026-12-10 17:45',40000),fn_tinh_phu_thu_tra_muon('2026-12-10 17:00','2026-12-10 18:00',40000);
-- Kỳ vọng 126000
SELECT fn_tinh_gia_von_binh_quan(30,120000,20,135000);
-- Kỳ vọng không có dòng lệch
SELECT d.Ma_DH FROM Don_Hang d JOIN CT_Don_Hang c USING(Ma_DH) GROUP BY d.Ma_DH,d.Tien_Hang,d.Giam_Tien_Hang HAVING SUM(c.Thanh_Tien)<>d.Tien_Hang OR SUM(c.Tien_Giam_Phan_Bo)<>d.Giam_Tien_Hang;
SELECT h.Ma_HD FROM Hoa_Don h JOIN CTHD c USING(Ma_HD) GROUP BY h.Ma_HD,h.Tong_Tien,h.Giam_Gia HAVING SUM(c.Thanh_Tien)-h.Giam_Gia<>h.Tong_Tien;
SELECT * FROM vw_tong_hop_hoa_don;
SELECT * FROM vw_luong_hien_tai;
SELECT * FROM vw_bien_loi_nhuan_sku;
SELECT * FROM CT_Dat_Phong WHERE Ma_CT_DP='CDP05';
