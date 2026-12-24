-- PawNest • Master PA3-B
SET NAMES utf8mb4;
START TRANSACTION;
INSERT INTO Chi_Nhanh (Ma_CN,Ten_CN,Dia_Chi,Phuong_Xa,Tinh_Thanh) VALUES
    ('CN01', 'PawNest Thảo Điền', '101 Đường Demo', 'An Khánh', 'TP. Hồ Chí Minh'),
    ('CN02', 'PawNest Phú Nhuận', '102 Đường Demo', 'Phú Nhuận', 'TP. Hồ Chí Minh'),
    ('CN03', 'PawNest Quận 7', '103 Đường Demo', 'Tân Mỹ', 'TP. Hồ Chí Minh'),
    ('CN04', 'PawNest Bình Thạnh', '104 Đường Demo', 'Bình Thạnh', 'TP. Hồ Chí Minh');

INSERT INTO Kho (Ma_Kho,Ma_CN,Ten_Kho) VALUES
    ('K01', 'CN01', 'Kho Thảo Điền'),
    ('K02', 'CN02', 'Kho Phú Nhuận'),
    ('K03', 'CN03', 'Kho Quận 7'),
    ('K04', 'CN04', 'Kho Bình Thạnh');

INSERT INTO Danh_Muc_Dich_Vu (Ma_DM_DV,Ten_DM_DV) VALUES
    ('DMDV01', 'Tắm và spa'),
    ('DMDV02', 'Cắt tỉa'),
    ('DMDV03', 'Vệ sinh');

INSERT INTO Dich_Vu (Ma_DV,Ma_DM_DV,Ten_DV,Gia_DV,Thoi_Luong_Phut) VALUES
    ('DV01', 'DMDV01', 'Tắm cơ bản', 180000, 60),
    ('DV02', 'DMDV02', 'Cắt tỉa lông', 350000, 90),
    ('DV03', 'DMDV01', 'Spa toàn diện', 450000, 120),
    ('DV04', 'DMDV03', 'Vệ sinh tai', 70000, 20),
    ('DV05', 'DMDV03', 'Cắt móng', 60000, 20),
    ('DV06', 'DMDV02', 'Chải lông', 120000, 30);

INSERT INTO Dich_Vu_Chi_Nhanh (Ma_CN,Ma_DV,Dang_Mo) VALUES
    ('CN01', 'DV01', 1),
    ('CN01', 'DV02', 1),
    ('CN01', 'DV03', 1),
    ('CN01', 'DV04', 1),
    ('CN01', 'DV05', 1),
    ('CN01', 'DV06', 1),
    ('CN02', 'DV01', 1),
    ('CN02', 'DV02', 1),
    ('CN02', 'DV03', 1),
    ('CN02', 'DV04', 1),
    ('CN02', 'DV05', 1),
    ('CN02', 'DV06', 1),
    ('CN03', 'DV01', 1),
    ('CN03', 'DV02', 1),
    ('CN03', 'DV03', 1),
    ('CN03', 'DV04', 1),
    ('CN03', 'DV05', 1),
    ('CN03', 'DV06', 1),
    ('CN04', 'DV01', 1),
    ('CN04', 'DV02', 1),
    ('CN04', 'DV03', 1),
    ('CN04', 'DV04', 1),
    ('CN04', 'DV05', 1),
    ('CN04', 'DV06', 0);

INSERT INTO Loai_Phong (Ma_Loai_Phong,Ten_Loai_Phong,Suc_Chua_Toi_Da,Can_Nang_Toi_Da_Kg,Tong_Can_Nang_Toi_Da) VALUES
    ('LP01', 'Cozy', 1, 5, 5),
    ('LP02', 'Nest', 2, 15, 20),
    ('LP03', 'Suite', 3, 35, 50);

INSERT INTO Bang_Gia_Luu_Tru (Ma_BG,Ma_Loai_Phong,Ten_Goi,So_Gio,Don_Gia) VALUES
    ('BG11', 'LP01', 'Theo giờ', 1, 30000),
    ('BG12', 'LP01', '1 ngày', 24, 250000),
    ('BG13', 'LP01', '3 ngày', 72, 720000),
    ('BG14', 'LP01', '7 ngày', 168, 1600000),
    ('BG21', 'LP02', 'Theo giờ', 1, 40000),
    ('BG22', 'LP02', '1 ngày', 24, 320000),
    ('BG23', 'LP02', '3 ngày', 72, 920000),
    ('BG24', 'LP02', '7 ngày', 168, 2050000),
    ('BG31', 'LP03', 'Theo giờ', 1, 55000),
    ('BG32', 'LP03', '1 ngày', 24, 450000),
    ('BG33', 'LP03', '3 ngày', 72, 1290000),
    ('BG34', 'LP03', '7 ngày', 168, 2850000);

INSERT INTO Phuong_Thuc_Giao (Ma_PTG,Ten_PTG,Phi_Co_Ban,Don_Gia_Km) VALUES
    ('PTG01', 'Tiêu chuẩn', 15000, 2000),
    ('PTG02', 'Nhanh', 20000, 5000),
    ('PTG03', 'Nhận tại cửa hàng', 0, 0);

INSERT INTO Danh_Muc_San_Pham (Ma_DM_SP,Ten_DM_SP) VALUES
    ('DMSP01', 'Thức ăn'),
    ('DMSP02', 'Snack'),
    ('DMSP03', 'Vệ sinh'),
    ('DMSP04', 'Phụ kiện'),
    ('DMSP05', 'Đồ chơi'),
    ('DMSP06', 'Vật tư chăm sóc');

UPDATE Dich_Vu SET Loai_TC_Tiep_Nhan='Cả Hai' WHERE Loai_TC_Tiep_Nhan IS NULL;
UPDATE Dich_Vu_Chi_Nhanh SET Dang_Mo=1 WHERE Ma_CN='CN04' AND Ma_DV='DV06';
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0101','CN01','LP01','A001','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0102','CN01','LP01','A002','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0103','CN01','LP02','B001','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0104','CN01','LP02','B002','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0105','CN01','LP03','C001','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0106','CN01','LP03','C002','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0201','CN02','LP01','A001','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0202','CN02','LP01','A002','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0203','CN02','LP02','B001','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0204','CN02','LP02','B002','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0205','CN02','LP03','C001','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0206','CN02','LP03','C002','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0301','CN03','LP01','A001','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0302','CN03','LP01','A002','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0303','CN03','LP02','B001','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0304','CN03','LP02','B002','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0305','CN03','LP03','C001','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0306','CN03','LP03','C002','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0401','CN04','LP01','A001','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0402','CN04','LP01','A002','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0403','CN04','LP02','B001','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0404','CN04','LP02','B002','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0405','CN04','LP03','C001','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('P0406','CN04','LP03','C002','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010103','CN01','LP01','A003','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010104','CN01','LP01','A004','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010105','CN01','LP01','A005','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010106','CN01','LP01','A006','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010107','CN01','LP01','A007','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010108','CN01','LP01','A008','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010109','CN01','LP01','A009','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010110','CN01','LP01','A010','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010203','CN01','LP02','B003','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010204','CN01','LP02','B004','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010205','CN01','LP02','B005','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF010303','CN01','LP03','C003','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020103','CN02','LP01','A003','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020104','CN02','LP01','A004','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020105','CN02','LP01','A005','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020106','CN02','LP01','A006','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020107','CN02','LP01','A007','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020108','CN02','LP01','A008','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020109','CN02','LP01','A009','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020110','CN02','LP01','A010','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020203','CN02','LP02','B003','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020204','CN02','LP02','B004','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020205','CN02','LP02','B005','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF020303','CN02','LP03','C003','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030103','CN03','LP01','A003','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030104','CN03','LP01','A004','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030105','CN03','LP01','A005','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030106','CN03','LP01','A006','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030107','CN03','LP01','A007','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030108','CN03','LP01','A008','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030109','CN03','LP01','A009','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030110','CN03','LP01','A010','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030203','CN03','LP02','B003','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030204','CN03','LP02','B004','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030205','CN03','LP02','B005','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF030303','CN03','LP03','C003','C');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040103','CN04','LP01','A003','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040104','CN04','LP01','A004','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040105','CN04','LP01','A005','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040106','CN04','LP01','A006','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040107','CN04','LP01','A007','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040108','CN04','LP01','A008','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040109','CN04','LP01','A009','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040110','CN04','LP01','A010','A');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040203','CN04','LP02','B003','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040204','CN04','LP02','B004','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040205','CN04','LP02','B005','B');
INSERT INTO Phong(Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES ('PBF040303','CN04','LP03','C003','C');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC01','Royal Canin');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC02','SmartHeart');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC03','Me-O');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC04','Bếp Nhỏ');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC05','Mây Sạch');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC06','An Nhiên');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC07','Đuôi Vui');
INSERT INTO Nha_Cung_Cap(Ma_NCC,Ten_NCC) VALUES ('NCC08','PawNest Care');
INSERT INTO San_Pham (Ma_SP,Ma_DM_SP,Ten_SP,Loai_SP,Don_Vi_Tinh,Ma_NCC) VALUES
    ('SP01', 'DMSP01', 'Royal Canin Mini Adult', 'Bán Hàng', 'Gói','NCC01'),
    ('SP02', 'DMSP01', 'Royal Canin Indoor', 'Bán Hàng', 'Gói','NCC01'),
    ('SP03', 'DMSP01', 'Hạt chó SmartHeart', 'Bán Hàng', 'Gói','NCC02'),
    ('SP04', 'DMSP01', 'Hạt mèo Me-O', 'Bán Hàng', 'Gói','NCC03'),
    ('SP05', 'DMSP02', 'Snack gà', 'Bán Hàng', 'Gói','NCC04'),
    ('SP06', 'DMSP02', 'Snack cá hồi', 'Bán Hàng', 'Gói','NCC04'),
    ('SP07', 'DMSP02', 'Pate mèo', 'Bán Hàng', 'Gói','NCC04'),
    ('SP08', 'DMSP02', 'Bánh thưởng chó', 'Bán Hàng', 'Gói','NCC04'),
    ('SP09', 'DMSP03', 'Cát đậu nành', 'Bán Hàng', 'Gói','NCC05'),
    ('SP10', 'DMSP03', 'Cát bentonite', 'Bán Hàng', 'Gói','NCC05'),
    ('SP11', 'DMSP03', 'Sữa tắm dịu nhẹ', 'Bán Hàng', 'Cái','NCC05'),
    ('SP12', 'DMSP03', 'Khăn lau thú cưng', 'Bán Hàng', 'Cái','NCC05'),
    ('SP13', 'DMSP04', 'Dây dắt', 'Bán Hàng', 'Cái','NCC06'),
    ('SP14', 'DMSP04', 'Vòng cổ', 'Bán Hàng', 'Cái','NCC06'),
    ('SP15', 'DMSP04', 'Bát ăn', 'Bán Hàng', 'Cái','NCC06'),
    ('SP16', 'DMSP04', 'Đệm ngủ', 'Bán Hàng', 'Cái','NCC06'),
    ('SP17', 'DMSP05', 'Bóng cao su', 'Bán Hàng', 'Cái','NCC07'),
    ('SP18', 'DMSP05', 'Cần câu mèo', 'Bán Hàng', 'Cái','NCC07'),
    ('SP19', 'DMSP05', 'Đồ chơi dây thừng', 'Bán Hàng', 'Cái','NCC07'),
    ('SP20', 'DMSP05', 'Gấu bông', 'Bán Hàng', 'Cái','NCC07'),
    ('SP21', 'DMSP06', 'Dung dịch vệ sinh tai', 'Vật Tư', 'Cái','NCC08'),
    ('SP22', 'DMSP06', 'Dầu gội grooming', 'Vật Tư', 'Cái','NCC08'),
    ('SP23', 'DMSP06', 'Khăn dùng một lần', 'Vật Tư', 'Cái','NCC08'),
    ('SP24', 'DMSP06', 'Găng tay chăm sóc', 'Vật Tư', 'Cái','NCC08');

INSERT INTO Phien_Ban_SP (Ma_SKU,Ma_SP,Ten_Phan_Loai,Gia_Ban,Gia_Von_Tham_Chieu) VALUES
    ('SKU011', 'SP01', '800g', 105000, 79000),
    ('SKU012', 'SP01', '2kg', 155000, 116000),
    ('SKU021', 'SP02', '800g', 110000, 82000),
    ('SKU022', 'SP02', '2kg', 160000, 120000),
    ('SKU031', 'SP03', '800g', 115000, 86000),
    ('SKU032', 'SP03', '2kg', 165000, 124000),
    ('SKU041', 'SP04', '800g', 120000, 90000),
    ('SKU042', 'SP04', '2kg', 170000, 128000),
    ('SKU051', 'SP05', 'Tiêu chuẩn', 125000, 81000),
    ('SKU052', 'SP05', 'Lớn', 175000, 114000),
    ('SKU061', 'SP06', 'Tiêu chuẩn', 130000, 84000),
    ('SKU062', 'SP06', 'Lớn', 180000, 117000),
    ('SKU071', 'SP07', 'Tiêu chuẩn', 135000, 88000),
    ('SKU072', 'SP07', 'Lớn', 185000, 120000),
    ('SKU081', 'SP08', 'Tiêu chuẩn', 140000, 91000),
    ('SKU082', 'SP08', 'Lớn', 190000, 124000),
    ('SKU091', 'SP09', 'Tiêu chuẩn', 145000, 102000),
    ('SKU092', 'SP09', 'Lớn', 195000, 136000),
    ('SKU101', 'SP10', 'Tiêu chuẩn', 150000, 105000),
    ('SKU102', 'SP10', 'Lớn', 200000, 140000),
    ('SKU111', 'SP11', 'Tiêu chuẩn', 155000, 108000),
    ('SKU112', 'SP11', 'Lớn', 205000, 144000),
    ('SKU121', 'SP12', 'Tiêu chuẩn', 160000, 112000),
    ('SKU122', 'SP12', 'Lớn', 210000, 147000),
    ('SKU131', 'SP13', 'Tiêu chuẩn', 165000, 99000),
    ('SKU132', 'SP13', 'Lớn', 215000, 129000),
    ('SKU141', 'SP14', 'Tiêu chuẩn', 170000, 102000),
    ('SKU142', 'SP14', 'Lớn', 220000, 132000),
    ('SKU151', 'SP15', 'Tiêu chuẩn', 175000, 105000),
    ('SKU152', 'SP15', 'Lớn', 225000, 135000),
    ('SKU161', 'SP16', 'Tiêu chuẩn', 180000, 108000),
    ('SKU162', 'SP16', 'Lớn', 230000, 138000),
    ('SKU171', 'SP17', 'Tiêu chuẩn', 185000, 102000),
    ('SKU172', 'SP17', 'Lớn', 235000, 129000),
    ('SKU181', 'SP18', 'Tiêu chuẩn', 190000, 105000),
    ('SKU182', 'SP18', 'Lớn', 240000, 132000),
    ('SKU191', 'SP19', 'Tiêu chuẩn', 195000, 107000),
    ('SKU192', 'SP19', 'Lớn', 245000, 135000),
    ('SKU201', 'SP20', 'Tiêu chuẩn', 200000, 110000),
    ('SKU202', 'SP20', 'Lớn', 250000, 138000),
    ('SKU211', 'SP21', 'Tiêu chuẩn', 205000, 144000),
    ('SKU221', 'SP22', 'Tiêu chuẩn', 210000, 147000),
    ('SKU231', 'SP23', 'Tiêu chuẩn', 215000, 150000),
    ('SKU241', 'SP24', 'Tiêu chuẩn', 220000, 154000);

UPDATE Phien_Ban_SP SET Don_Gia_Nhap_Mac_Dinh=Gia_Von_Tham_Chieu WHERE Gia_Von_Tham_Chieu IS NOT NULL;
COMMIT;
