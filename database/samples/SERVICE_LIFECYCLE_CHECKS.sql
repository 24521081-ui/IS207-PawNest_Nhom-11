-- MySQL 8.4, paw_nest. Chỉ SELECT, dành cho 24 mã gốc, tách lượt S14 bổ sung.
-- 1. Đối chiếu liên bảng. Kỳ vọng 0 dòng. Tách tổng từng bảng để tránh nhân dòng tiền.
WITH mau AS (
    SELECT * FROM Dat_Lich WHERE Ma_DL REGEXP '^DLdeca0{12}(0[1-9]|1[0-9]|2[0-4])$'
      AND Ghi_Chu LIKE 'SERVICE!_LIFECYCLE!_SAMPLE S%' ESCAPE '!'
), dv AS (
    SELECT s.Ma_DL, SUM(s.Don_Gia_Khi_Dat) gia, COUNT(*) so_dv,
        SUM(s.Trang_Thai='Hoàn Thành' AND pc.Trang_Thai='Hoàn Thành'
            AND pc.Thoi_Diem_Giao<=pc.Bat_Dau_Thuc_Te AND pc.Bat_Dau_Thuc_Te<pc.Ket_Thuc_Thuc_Te) xong
    FROM CT_Dat_DV s LEFT JOIN PC_DV pc USING(Ma_CT_DV) GROUP BY s.Ma_DL
), phong AS (
    SELECT r.Ma_DL, SUM(r.Thanh_Tien) gia, COUNT(*) so_phong,
        SUM(r.Trang_Thai='Hoàn Thành' AND pc.Ma_NV_Thuc_Hien IS NOT NULL
            AND r.Nhan_Phong_Thuc_Te<r.Tra_Phong_Thuc_Te
            AND EXISTS (SELECT 1 FROM Nhat_Ky_Luu_Tru k WHERE k.Ma_CT_DP=r.Ma_CT_DP
                AND k.Thoi_Diem BETWEEN r.Nhan_Phong_Thuc_Te AND r.Tra_Phong_Thuc_Te)) xong,
        SUM(r.Thanh_Tien<>(SELECT COALESCE(SUM(g.So_Luong*g.Don_Gia_Khi_Dat),0)
            FROM CT_Goi_Gia_Dat_Phong g WHERE g.Ma_CT_DP=r.Ma_CT_DP)) lech_goi
    FROM CT_Dat_Phong r LEFT JOIN PC_Luu_Tru pc USING(Ma_CT_DP) GROUP BY r.Ma_DL
), tien AS (
    SELECT t.Ma_DL, SUM(t.Loai_GD='Đặt Cọc') so_coc,
        SUM(IF(t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công',t.So_Tien,0)) coc,
        SUM(IF(t.Trang_Thai='Thành Công',t.So_Tien,0)) thu,
        SUM(NOT (t.Cong_Thanh_Toan <=> 'PAWNEST_DEMO')) sai_cong
    FROM Thanh_Toan t WHERE t.Ma_DL IS NOT NULL GROUP BY t.Ma_DL
)
SELECT m.Ma_DL, m.Trang_Thai, m.Tong_Tien, m.Tien_Coc_Yeu_Cau, t.coc, h.Tong_Tien hoa_don, t.thu
FROM mau m LEFT JOIN dv USING(Ma_DL) LEFT JOIN phong p USING(Ma_DL)
LEFT JOIN tien t USING(Ma_DL) LEFT JOIN Hoa_Don h USING(Ma_DL)
WHERE COALESCE(t.so_coc,0)<>1 OR t.sai_cong>0 OR TIMESTAMPDIFF(SECOND,m.Ngay_Tao,m.Han_Thanh_Toan)<>300
    OR m.Tong_Tien<>COALESCE(dv.gia,0)+COALESCE(p.gia,0) OR p.lech_goi>0
    OR (m.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành')
        AND (t.coc<>m.Tien_Coc_Yeu_Cau OR m.Ma_NV_Duyet IS NULL OR m.Ngay_Duyet IS NULL))
    OR (h.Ma_HD IS NOT NULL AND (h.Trang_Thai<>'Đã Phát Hành' OR h.Giam_Gia<>m.Giam_Gia
        OR h.Tong_Tien<>m.Tong_Tien-m.Giam_Gia+(SELECT COALESCE(SUM(pt.So_Tien),0)
            FROM Phu_Thu_Dat_Lich pt WHERE pt.Ma_DL=m.Ma_DL AND pt.Trang_Thai='Đã Xác Nhận')
        OR h.Tong_Tien+h.Giam_Gia<>(SELECT COALESCE(SUM(c.Thanh_Tien),0) FROM CTHD c WHERE c.Ma_HD=h.Ma_HD)
        OR COALESCE(dv.so_dv,0)<>COALESCE(dv.xong,0) OR COALESCE(p.so_phong,0)<>COALESCE(p.xong,0)))
    OR (m.Trang_Thai='Hoàn Thành' AND (h.Ma_HD IS NULL OR t.thu<>h.Tong_Tien));

-- 2. Trạng thái lưu trên header. Mốc ban đầu tổng 24 lịch, 10 đã bàn giao.
SELECT Ma_CN, Trang_Thai, COUNT(*) So_Lich
FROM Dat_Lich WHERE Ma_DL BETWEEN 'DLdeca00000000000001' AND 'DLdeca00000000000024'
    AND Ghi_Chu LIKE 'SERVICE!_LIFECYCLE!_SAMPLE S%' ESCAPE '!'
GROUP BY Ma_CN, Trang_Thai ORDER BY Ma_CN, Trang_Thai;

-- 3. Giá trị hóa đơn phát hành theo kỳ. Giảm đúng một lần cho mỗi hóa đơn.
WITH hd AS (
    SELECT d.Ma_CN,h.Ma_HD,h.Ngay_Lap,h.Tong_Tien,h.Giam_Gia,
        SUM(IF(c.Loai_Khoan_Thu='Grooming',c.Thanh_Tien,0)) grooming,
        SUM(IF(c.Loai_Khoan_Thu='Lưu Trú',c.Thanh_Tien,0)) luu_tru,
        SUM(IF(c.Loai_Khoan_Thu='Phụ Thu',c.Thanh_Tien,0)) phu_thu
    FROM Hoa_Don h JOIN Dat_Lich d USING(Ma_DL) JOIN CTHD c USING(Ma_HD)
    WHERE h.Trang_Thai='Đã Phát Hành' AND d.Ma_DL BETWEEN 'DLdeca00000000000001' AND 'DLdeca00000000000024'
      AND d.Ghi_Chu LIKE 'SERVICE!_LIFECYCLE!_SAMPLE S%' ESCAPE '!'
    GROUP BY d.Ma_CN,h.Ma_HD,h.Ngay_Lap,h.Tong_Tien,h.Giam_Gia
), ky AS (
    SELECT 'Ngày' nhom,DATE_FORMAT(Ngay_Lap,'%Y-%m-%d') moc,hd.* FROM hd
    UNION ALL SELECT 'Tuần',DATE_FORMAT(Ngay_Lap,'%x-W%v'),hd.* FROM hd
    UNION ALL SELECT 'Tháng',DATE_FORMAT(Ngay_Lap,'%Y-%m'),hd.* FROM hd
)
SELECT nhom,moc,Ma_CN,COUNT(*) So_HD,SUM(grooming) Grooming_Goc,SUM(luu_tru) Luu_Tru_Goc,
    SUM(phu_thu) Phu_Thu,SUM(Giam_Gia) Giam_Gia,SUM(Tong_Tien) Tong_Sau_Giam
FROM ky GROUP BY nhom,moc,Ma_CN ORDER BY nhom,moc,Ma_CN;

-- 4. Số phòng đang có thú thuộc lô mẫu / số phòng không bảo trì hoặc ngừng hoạt động.
SELECT p.Ma_CN,COUNT(DISTINCT r.Ma_Phong) Phong_Dang_O,COUNT(DISTINCT p.Ma_Phong) Phong_Khai_Thac,
    ROUND(100*COUNT(DISTINCT r.Ma_Phong)/NULLIF(COUNT(DISTINCT p.Ma_Phong),0),2) Ty_Le_Phan_Tram
FROM Phong p LEFT JOIN CT_Dat_Phong r ON r.Ma_Phong=p.Ma_Phong AND r.Trang_Thai='Đang Lưu Trú'
    AND r.Nhan_Phong_Thuc_Te IS NOT NULL AND r.Tra_Phong_Thuc_Te IS NULL
    AND r.Ma_DL IN (SELECT Ma_DL FROM Dat_Lich WHERE Ma_DL BETWEEN 'DLdeca00000000000001' AND 'DLdeca00000000000024'
        AND Ghi_Chu LIKE 'SERVICE!_LIFECYCLE!_SAMPLE S%' ESCAPE '!')
WHERE p.Trang_Thai NOT IN ('Bảo Trì','Ngừng Hoạt Động') GROUP BY p.Ma_CN ORDER BY p.Ma_CN;

-- 5. Khối lượng tích lũy theo nhân viên, mỗi chi tiết phòng tính một lần dù ở chung.
WITH viec AS (
    SELECT s.Ma_DL,pc.Ma_NV_Thuc_Hien nv,1 spa,0 phong FROM PC_DV pc JOIN CT_Dat_DV s USING(Ma_CT_DV)
    UNION ALL SELECT r.Ma_DL,pc.Ma_NV_Thuc_Hien,0,1 FROM PC_Luu_Tru pc JOIN CT_Dat_Phong r USING(Ma_CT_DP)
)
SELECT d.Ma_CN,v.nv,t.Email,SUM(v.spa) So_Grooming,SUM(v.phong) So_Phong
FROM viec v JOIN Dat_Lich d USING(Ma_DL) JOIN Nhan_Vien n ON n.Ma_NV=v.nv JOIN Tai_Khoan t USING(Ma_TK)
WHERE d.Ma_DL BETWEEN 'DLdeca00000000000001' AND 'DLdeca00000000000024'
    AND d.Ghi_Chu LIKE 'SERVICE!_LIFECYCLE!_SAMPLE S%' ESCAPE '!'
GROUP BY d.Ma_CN,v.nv,t.Email ORDER BY d.Ma_CN,v.nv;
