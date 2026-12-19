-- Chỉ đổi họ tên mẫu khi khớp cả email, tên ban đầu, chi nhánh và vai trò.
UPDATE Tai_Khoan t JOIN Nhan_Vien n USING (Ma_TK)
JOIN (
    SELECT 'cs01@pawnest.test' email_mau,'CN01' cn,'VT03' vt,'Chăm sóc Thảo Điền' ten_cu,'Nguyễn Hoàng Anh' ten_moi
    UNION ALL
    SELECT 'lt01@pawnest.test' email_mau,'CN01' cn,'VT02' vt,'Lễ tân Thảo Điền' ten_cu,'Trần Minh Thư' ten_moi
    UNION ALL
    SELECT 'k01@pawnest.test' email_mau,'CN01' cn,'VT04' vt,'Kho Thảo Điền' ten_cu,'Lê Gia Hân' ten_moi
    UNION ALL
    SELECT 'ql01@pawnest.test' email_mau,'CN01' cn,'VT05' vt,'Quản lý Thảo Điền' ten_cu,'Phạm Quốc Huy' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn01-2@example.invalid' email_mau,'CN01' cn,'VT03' vt,'Booking demo CN01 care 2' ten_cu,'Lý Ngọc Mai' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn01-3@example.invalid' email_mau,'CN01' cn,'VT03' vt,'Booking demo CN01 care 3' ten_cu,'Đỗ Hữu Phúc' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn01-4@example.invalid' email_mau,'CN01' cn,'VT03' vt,'Booking demo CN01 care 4' ten_cu,'Võ Thảo Vy' ten_moi
    UNION ALL
    SELECT 'cs02@pawnest.test' email_mau,'CN02' cn,'VT03' vt,'Chăm sóc Phú Nhuận' ten_cu,'Đặng Thanh Tâm' ten_moi
    UNION ALL
    SELECT 'lt02@pawnest.test' email_mau,'CN02' cn,'VT02' vt,'Lễ tân Phú Nhuận' ten_cu,'Nguyễn Bảo Trâm' ten_moi
    UNION ALL
    SELECT 'k02@pawnest.test' email_mau,'CN02' cn,'VT04' vt,'Kho Phú Nhuận' ten_cu,'Lê Khánh Linh' ten_moi
    UNION ALL
    SELECT 'ql02@pawnest.test' email_mau,'CN02' cn,'VT05' vt,'Quản lý Phú Nhuận' ten_cu,'Phan Minh Khang' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn02-2@example.invalid' email_mau,'CN02' cn,'VT03' vt,'Booking demo CN02 care 2' ten_cu,'Bùi Nhật Minh' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn02-3@example.invalid' email_mau,'CN02' cn,'VT03' vt,'Booking demo CN02 care 3' ten_cu,'Trần Lan Chi' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn02-4@example.invalid' email_mau,'CN02' cn,'VT03' vt,'Booking demo CN02 care 4' ten_cu,'Huỳnh Tuấn Kiệt' ten_moi
    UNION ALL
    SELECT 'cs03@pawnest.test' email_mau,'CN03' cn,'VT03' vt,'Chăm sóc Quận 7' ten_cu,'Lâm Hồng Phúc' ten_moi
    UNION ALL
    SELECT 'lt03@pawnest.test' email_mau,'CN03' cn,'VT02' vt,'Lễ tân Quận 7' ten_cu,'Vũ Minh Châu' ten_moi
    UNION ALL
    SELECT 'k03@pawnest.test' email_mau,'CN03' cn,'VT04' vt,'Kho Quận 7' ten_cu,'Ngô Hải Nam' ten_moi
    UNION ALL
    SELECT 'ql03@pawnest.test' email_mau,'CN03' cn,'VT05' vt,'Quản lý Quận 7' ten_cu,'Nguyễn Hà My' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn03-2@example.invalid' email_mau,'CN03' cn,'VT03' vt,'Booking demo CN03 care 2' ten_cu,'Phạm Thùy Dương' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn03-3@example.invalid' email_mau,'CN03' cn,'VT03' vt,'Booking demo CN03 care 3' ten_cu,'Châu Quang Vinh' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn03-4@example.invalid' email_mau,'CN03' cn,'VT03' vt,'Booking demo CN03 care 4' ten_cu,'Trần Hữu Đức' ten_moi
    UNION ALL
    SELECT 'cs04@pawnest.test' email_mau,'CN04' cn,'VT03' vt,'Chăm sóc Bình Thạnh' ten_cu,'Lê Đức Anh' ten_moi
    UNION ALL
    SELECT 'lt04@pawnest.test' email_mau,'CN04' cn,'VT02' vt,'Lễ tân Bình Thạnh' ten_cu,'Đoàn Thảo Nhi' ten_moi
    UNION ALL
    SELECT 'k04@pawnest.test' email_mau,'CN04' cn,'VT04' vt,'Kho Bình Thạnh' ten_cu,'Cao Ngọc Hân' ten_moi
    UNION ALL
    SELECT 'ql04@pawnest.test' email_mau,'CN04' cn,'VT05' vt,'Quản lý Bình Thạnh' ten_cu,'Võ Nhật Hạ' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn04-2@example.invalid' email_mau,'CN04' cn,'VT03' vt,'Booking demo CN04 care 2' ten_cu,'Trịnh Gia Bảo' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn04-3@example.invalid' email_mau,'CN04' cn,'VT03' vt,'Booking demo CN04 care 3' ten_cu,'Nguyễn Thúy An' ten_moi
    UNION ALL
    SELECT 'booking-final-care-cn04-4@example.invalid' email_mau,'CN04' cn,'VT03' vt,'Booking demo CN04 care 4' ten_cu,'Phùng Minh Trí' ten_moi
) m ON BINARY t.Email=BINARY m.email_mau AND BINARY t.Ho_Ten=BINARY m.ten_cu AND n.Ma_CN=m.cn AND t.Ma_VT=m.vt
SET t.Ho_Ten=m.ten_moi;
