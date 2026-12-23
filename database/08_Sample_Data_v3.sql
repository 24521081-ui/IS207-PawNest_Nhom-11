-- PawNest | Sample Data v3 | Development only
-- Chạy một lần trên schema mới đã có 46 bảng, seed Vai_Tro và routines.
-- Nếu lỗi: dừng thực thi và ROLLBACK; không chạy tiếp COMMIT.
USE paw_nest;
SET NAMES utf8mb4;
START TRANSACTION;

-- Chi_Nhanh
INSERT INTO Chi_Nhanh (Ma_CN,Ten_CN,Dia_Chi,Phuong_Xa,Tinh_Thanh) VALUES
    ('CN01', 'PawNest Thảo Điền', '101 Đường Demo', 'An Khánh', 'TP. Hồ Chí Minh'),
    ('CN02', 'PawNest Phú Nhuận', '102 Đường Demo', 'Phú Nhuận', 'TP. Hồ Chí Minh'),
    ('CN03', 'PawNest Quận 7', '103 Đường Demo', 'Tân Mỹ', 'TP. Hồ Chí Minh'),
    ('CN04', 'PawNest Bình Thạnh', '104 Đường Demo', 'Bình Thạnh', 'TP. Hồ Chí Minh');

-- Kho
INSERT INTO Kho (Ma_Kho,Ma_CN,Ten_Kho) VALUES
    ('K01', 'CN01', 'Kho Thảo Điền'),
    ('K02', 'CN02', 'Kho Phú Nhuận'),
    ('K03', 'CN03', 'Kho Quận 7'),
    ('K04', 'CN04', 'Kho Bình Thạnh');

-- Tai_Khoan
INSERT INTO Tai_Khoan (Ma_TK,Ma_VT,Email,Mat_Khau_Bam,Ho_Ten,SDT) VALUES
    ('TK_KH00001', 'VT01', 'kh01@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Minh Anh', '0900000001'),
    ('TK_KH00002', 'VT01', 'kh02@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Gia Hân', '0900000002'),
    ('TK_KH00003', 'VT01', 'kh03@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Hoàng Nam', '0900000003'),
    ('TK_KH00004', 'VT01', 'kh04@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Thanh Trúc', '0900000004'),
    ('TK_KH00005', 'VT01', 'kh05@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Bảo Ngọc', '0900000005'),
    ('TK_KH00006', 'VT01', 'kh06@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Quang Huy', '0900000006'),
    ('TK_KH00007', 'VT01', 'kh07@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Khánh Linh', '0900000007'),
    ('TK_KH00008', 'VT01', 'kh08@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Tuấn Kiệt', '0900000008'),
    ('TK_KH00009', 'VT01', 'kh09@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Phương Vy', '0900000009'),
    ('TK_KH00010', 'VT01', 'kh10@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Đức Anh', '0900000010'),
    ('TK_TQL', 'VT06', 'admin@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Tổng quản lý Demo', NULL),
    ('TK_LT01', 'VT02', 'lt01@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Lễ tân Thảo Điền', NULL),
    ('TK_CS01', 'VT03', 'cs01@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Thảo Điền', NULL),
    ('TK_K01', 'VT04', 'k01@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Kho Thảo Điền', NULL),
    ('TK_QL01', 'VT05', 'ql01@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Quản lý Thảo Điền', NULL),
    ('TK_LT02', 'VT02', 'lt02@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Lễ tân Phú Nhuận', NULL),
    ('TK_CS02', 'VT03', 'cs02@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Phú Nhuận', NULL),
    ('TK_K02', 'VT04', 'k02@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Kho Phú Nhuận', NULL),
    ('TK_QL02', 'VT05', 'ql02@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Quản lý Phú Nhuận', NULL),
    ('TK_LT03', 'VT02', 'lt03@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Lễ tân Quận 7', NULL),
    ('TK_CS03', 'VT03', 'cs03@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Quận 7', NULL),
    ('TK_K03', 'VT04', 'k03@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Kho Quận 7', NULL),
    ('TK_QL03', 'VT05', 'ql03@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Quản lý Quận 7', NULL),
    ('TK_LT04', 'VT02', 'lt04@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Lễ tân Bình Thạnh', NULL),
    ('TK_CS04', 'VT03', 'cs04@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Bình Thạnh', NULL),
    ('TK_K04', 'VT04', 'k04@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Kho Bình Thạnh', NULL),
    ('TK_QL04', 'VT05', 'ql04@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Quản lý Bình Thạnh', NULL);

-- Khach_Hang
INSERT INTO Khach_Hang (Ma_KH,Ma_TK,Ho_Ten,SDT,Email) VALUES
    ('KH00001', 'TK_KH00001', 'Minh Anh', '0900000001', 'kh01@pawnest.test'),
    ('KH00002', 'TK_KH00002', 'Gia Hân', '0900000002', 'kh02@pawnest.test'),
    ('KH00003', 'TK_KH00003', 'Hoàng Nam', '0900000003', 'kh03@pawnest.test'),
    ('KH00004', 'TK_KH00004', 'Thanh Trúc', '0900000004', 'kh04@pawnest.test'),
    ('KH00005', 'TK_KH00005', 'Bảo Ngọc', '0900000005', 'kh05@pawnest.test'),
    ('KH00006', 'TK_KH00006', 'Quang Huy', '0900000006', 'kh06@pawnest.test'),
    ('KH00007', 'TK_KH00007', 'Khánh Linh', '0900000007', 'kh07@pawnest.test'),
    ('KH00008', 'TK_KH00008', 'Tuấn Kiệt', '0900000008', 'kh08@pawnest.test'),
    ('KH00009', 'TK_KH00009', 'Phương Vy', '0900000009', 'kh09@pawnest.test'),
    ('KH00010', 'TK_KH00010', 'Đức Anh', '0900000010', 'kh10@pawnest.test');

-- Nhan_Vien
INSERT INTO Nhan_Vien (Ma_NV,Ma_TK,Ma_CN,Ngay_Vao_Lam,Luong_Co_Ban) VALUES
    ('NV001', 'TK_TQL', NULL, '2026-01-01', 20000000),
    ('NV002', 'TK_LT01', 'CN01', '2026-01-01', 7000000),
    ('NV003', 'TK_CS01', 'CN01', '2026-01-01', 8000000),
    ('NV004', 'TK_K01', 'CN01', '2026-01-01', 7500000),
    ('NV005', 'TK_QL01', 'CN01', '2026-01-01', 12000000),
    ('NV006', 'TK_LT02', 'CN02', '2026-01-01', 7000000),
    ('NV007', 'TK_CS02', 'CN02', '2026-01-01', 8000000),
    ('NV008', 'TK_K02', 'CN02', '2026-01-01', 7500000),
    ('NV009', 'TK_QL02', 'CN02', '2026-01-01', 12000000),
    ('NV010', 'TK_LT03', 'CN03', '2026-01-01', 7000000),
    ('NV011', 'TK_CS03', 'CN03', '2026-01-01', 8000000),
    ('NV012', 'TK_K03', 'CN03', '2026-01-01', 7500000),
    ('NV013', 'TK_QL03', 'CN03', '2026-01-01', 12000000),
    ('NV014', 'TK_LT04', 'CN04', '2026-01-01', 7000000),
    ('NV015', 'TK_CS04', 'CN04', '2026-01-01', 8000000),
    ('NV016', 'TK_K04', 'CN04', '2026-01-01', 7500000),
    ('NV017', 'TK_QL04', 'CN04', '2026-01-01', 12000000);

-- Dia_Chi_KH
INSERT INTO Dia_Chi_KH (Ma_KH,Ten_Nguoi_Nhan,SDT,Dia_Chi,Tinh_Thanh,Phuong_Xa,Mac_Dinh) VALUES
    ('KH00001', 'Minh Anh', '0900000001', '11 Đường Demo', 'TP. Hồ Chí Minh', 'An Khánh', 1),
    ('KH00001', 'Minh Anh', '0900000001', '12 Đường Demo', 'TP. Hồ Chí Minh', 'An Khánh', 0),
    ('KH00002', 'Gia Hân', '0900000002', '11 Đường Demo', 'TP. Hồ Chí Minh', 'Phú Nhuận', 1),
    ('KH00002', 'Gia Hân', '0900000002', '12 Đường Demo', 'TP. Hồ Chí Minh', 'Phú Nhuận', 0),
    ('KH00003', 'Hoàng Nam', '0900000003', '11 Đường Demo', 'TP. Hồ Chí Minh', 'Tân Mỹ', 1),
    ('KH00003', 'Hoàng Nam', '0900000003', '12 Đường Demo', 'TP. Hồ Chí Minh', 'Tân Mỹ', 0),
    ('KH00004', 'Thanh Trúc', '0900000004', '11 Đường Demo', 'TP. Hồ Chí Minh', 'Bình Thạnh', 1),
    ('KH00004', 'Thanh Trúc', '0900000004', '12 Đường Demo', 'TP. Hồ Chí Minh', 'Bình Thạnh', 0),
    ('KH00005', 'Bảo Ngọc', '0900000005', '11 Đường Demo', 'TP. Hồ Chí Minh', 'An Khánh', 1),
    ('KH00005', 'Bảo Ngọc', '0900000005', '12 Đường Demo', 'TP. Hồ Chí Minh', 'An Khánh', 0),
    ('KH00006', 'Quang Huy', '0900000006', '11 Đường Demo', 'TP. Hồ Chí Minh', 'Phú Nhuận', 1),
    ('KH00006', 'Quang Huy', '0900000006', '12 Đường Demo', 'TP. Hồ Chí Minh', 'Phú Nhuận', 0),
    ('KH00007', 'Khánh Linh', '0900000007', '11 Đường Demo', 'TP. Hồ Chí Minh', 'Tân Mỹ', 1),
    ('KH00007', 'Khánh Linh', '0900000007', '12 Đường Demo', 'TP. Hồ Chí Minh', 'Tân Mỹ', 0),
    ('KH00008', 'Tuấn Kiệt', '0900000008', '11 Đường Demo', 'TP. Hồ Chí Minh', 'Bình Thạnh', 1),
    ('KH00008', 'Tuấn Kiệt', '0900000008', '12 Đường Demo', 'TP. Hồ Chí Minh', 'Bình Thạnh', 0),
    ('KH00009', 'Phương Vy', '0900000009', '11 Đường Demo', 'TP. Hồ Chí Minh', 'An Khánh', 1),
    ('KH00009', 'Phương Vy', '0900000009', '12 Đường Demo', 'TP. Hồ Chí Minh', 'An Khánh', 0),
    ('KH00010', 'Đức Anh', '0900000010', '11 Đường Demo', 'TP. Hồ Chí Minh', 'Phú Nhuận', 1),
    ('KH00010', 'Đức Anh', '0900000010', '12 Đường Demo', 'TP. Hồ Chí Minh', 'Phú Nhuận', 0);

-- Thu_Cung
INSERT INTO Thu_Cung (Ma_TC,Ma_KH,Ten_TC,Loai,Giong,Can_Nang_Kg) VALUES
    ('TC01', 'KH00001', 'Bông', 'Chó', 'Poodle', 3.25),
    ('TC02', 'KH00002', 'Milo', 'Chó', 'Corgi', 12.40),
    ('TC03', 'KH00003', 'Miu', 'Mèo', 'Anh lông ngắn', 4.65),
    ('TC04', 'KH00004', 'Coco', 'Chó', 'Poodle', 3.15),
    ('TC05', 'KH00005', 'Nâu', 'Chó', 'Golden Retriever', 28.50),
    ('TC06', 'KH00006', 'Mochi', 'Mèo', 'Ragdoll', 5.35),
    ('TC07', 'KH00007', 'Bơ', 'Chó', 'Shiba Inu', 9.60),
    ('TC08', 'KH00008', 'Đậu', 'Chó', 'Chihuahua', 1.85),
    ('TC09', 'KH00009', 'Mây', 'Mèo', 'Mèo ta', 3.80),
    ('TC10', 'KH00010', 'Lucky', 'Chó', 'Labrador', 31.20),
    ('TC11', 'KH00001', 'Kem', 'Chó', 'Pomeranian', 2.85),
    ('TC12', 'KH00002', 'Mun', 'Mèo', 'Ba Tư', 4.20),
    ('TC13', 'KH00003', 'Pudding', 'Chó', 'Beagle', 15.10),
    ('TC14', 'KH00004', 'Sữa', 'Chó', 'Pug', 7.45),
    ('TC15', 'KH00005', 'Teddy', 'Mèo', 'Scottish Fold', 4.95),
    ('TC16', 'KH00006', 'Nấm', 'Mèo', 'Anh lông dài', 4.50),
    ('TC17', 'KH00007', 'Leo', 'Mèo', 'Maine Coon', 8.75),
    ('TC18', 'KH00008', 'Max', 'Chó', 'Alaska', 38.50),
    ('TC19', 'KH00009', 'Mây Nhỏ', 'Chó', 'Samoyed', 22.65),
    ('TC20', 'KH00010', 'Xíu', 'Mèo', 'Mèo ta', 2.45),
    ('TC21', 'KH00001', 'Tôm', 'Chó', 'Poodle', 5.05),
    ('TC22', 'KH00002', 'Bắp', 'Chó', 'Corgi', 14.95),
    ('TC23', 'KH00003', 'Simba', 'Mèo', 'Bengal', 6.25),
    ('TC24', 'KH00004', 'Bon', 'Chó', 'Beagle', 15.10),
    ('TC25', 'KH00005', 'Nâu Nhỏ', 'Chó', 'Dachshund', 8.35);

-- Danh_Muc_Dich_Vu
INSERT INTO Danh_Muc_Dich_Vu (Ma_DM_DV,Ten_DM_DV) VALUES
    ('DMDV01', 'Tắm và spa'),
    ('DMDV02', 'Cắt tỉa'),
    ('DMDV03', 'Vệ sinh');

-- Dich_Vu
INSERT INTO Dich_Vu (Ma_DV,Ma_DM_DV,Ten_DV,Gia_DV,Thoi_Luong_Phut) VALUES
    ('DV01', 'DMDV01', 'Tắm cơ bản', 180000, 60),
    ('DV02', 'DMDV02', 'Cắt tỉa lông', 350000, 90),
    ('DV03', 'DMDV01', 'Spa toàn diện', 450000, 120),
    ('DV04', 'DMDV03', 'Vệ sinh tai', 70000, 20),
    ('DV05', 'DMDV03', 'Cắt móng', 60000, 20),
    ('DV06', 'DMDV02', 'Chải lông', 120000, 30);

-- Dich_Vu_Chi_Nhanh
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

-- Loai_Phong
INSERT INTO Loai_Phong (Ma_Loai_Phong,Ten_Loai_Phong,Suc_Chua_Toi_Da,Can_Nang_Toi_Da_Kg,Tong_Can_Nang_Toi_Da) VALUES
    ('LP01', 'Cozy', 1, 5, 5),
    ('LP02', 'Nest', 2, 15, 20),
    ('LP03', 'Suite', 3, 35, 50);

-- Bang_Gia_Luu_Tru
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

-- Phong
INSERT INTO Phong (Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc,Trang_Thai) VALUES
    ('P0101', 'CN01', 'LP01', 'A001', 'A', 'Sẵn Sàng'),
    ('P0102', 'CN01', 'LP01', 'A002', 'A', 'Sẵn Sàng'),
    ('P0103', 'CN01', 'LP02', 'B001', 'B', 'Sẵn Sàng'),
    ('P0104', 'CN01', 'LP02', 'B002', 'B', 'Sẵn Sàng'),
    ('P0105', 'CN01', 'LP03', 'C001', 'C', 'Sẵn Sàng'),
    ('P0106', 'CN01', 'LP03', 'C002', 'C', 'Sẵn Sàng'),
    ('P0201', 'CN02', 'LP01', 'A001', 'A', 'Sẵn Sàng'),
    ('P0202', 'CN02', 'LP01', 'A002', 'A', 'Sẵn Sàng'),
    ('P0203', 'CN02', 'LP02', 'B001', 'B', 'Sẵn Sàng'),
    ('P0204', 'CN02', 'LP02', 'B002', 'B', 'Sẵn Sàng'),
    ('P0205', 'CN02', 'LP03', 'C001', 'C', 'Sẵn Sàng'),
    ('P0206', 'CN02', 'LP03', 'C002', 'C', 'Sẵn Sàng'),
    ('P0301', 'CN03', 'LP01', 'A001', 'A', 'Sẵn Sàng'),
    ('P0302', 'CN03', 'LP01', 'A002', 'A', 'Sẵn Sàng'),
    ('P0303', 'CN03', 'LP02', 'B001', 'B', 'Sẵn Sàng'),
    ('P0304', 'CN03', 'LP02', 'B002', 'B', 'Sẵn Sàng'),
    ('P0305', 'CN03', 'LP03', 'C001', 'C', 'Sẵn Sàng'),
    ('P0306', 'CN03', 'LP03', 'C002', 'C', 'Sẵn Sàng'),
    ('P0401', 'CN04', 'LP01', 'A001', 'A', 'Sẵn Sàng'),
    ('P0402', 'CN04', 'LP01', 'A002', 'A', 'Sẵn Sàng'),
    ('P0403', 'CN04', 'LP02', 'B001', 'B', 'Sẵn Sàng'),
    ('P0404', 'CN04', 'LP02', 'B002', 'B', 'Sẵn Sàng'),
    ('P0405', 'CN04', 'LP03', 'C001', 'C', 'Sẵn Sàng'),
    ('P0406', 'CN04', 'LP03', 'C002', 'C', 'Bảo Trì');

-- Danh_Muc_San_Pham
INSERT INTO Danh_Muc_San_Pham (Ma_DM_SP,Ten_DM_SP) VALUES
    ('DMSP01', 'Thức ăn'),
    ('DMSP02', 'Snack'),
    ('DMSP03', 'Vệ sinh'),
    ('DMSP04', 'Phụ kiện'),
    ('DMSP05', 'Đồ chơi'),
    ('DMSP06', 'Vật tư chăm sóc');

-- San_Pham
INSERT INTO San_Pham (Ma_SP,Ma_DM_SP,Ten_SP,Loai_SP,Don_Vi_Tinh) VALUES
    ('SP01', 'DMSP01', 'Royal Canin Mini Adult', 'Bán Hàng', 'Gói'),
    ('SP02', 'DMSP01', 'Royal Canin Indoor', 'Bán Hàng', 'Gói'),
    ('SP03', 'DMSP01', 'Hạt chó SmartHeart', 'Bán Hàng', 'Gói'),
    ('SP04', 'DMSP01', 'Hạt mèo Me-O', 'Bán Hàng', 'Gói'),
    ('SP05', 'DMSP02', 'Snack gà', 'Bán Hàng', 'Gói'),
    ('SP06', 'DMSP02', 'Snack cá hồi', 'Bán Hàng', 'Gói'),
    ('SP07', 'DMSP02', 'Pate mèo', 'Bán Hàng', 'Gói'),
    ('SP08', 'DMSP02', 'Bánh thưởng chó', 'Bán Hàng', 'Gói'),
    ('SP09', 'DMSP03', 'Cát đậu nành', 'Bán Hàng', 'Gói'),
    ('SP10', 'DMSP03', 'Cát bentonite', 'Bán Hàng', 'Gói'),
    ('SP11', 'DMSP03', 'Sữa tắm dịu nhẹ', 'Bán Hàng', 'Cái'),
    ('SP12', 'DMSP03', 'Khăn lau thú cưng', 'Bán Hàng', 'Cái'),
    ('SP13', 'DMSP04', 'Dây dắt', 'Bán Hàng', 'Cái'),
    ('SP14', 'DMSP04', 'Vòng cổ', 'Bán Hàng', 'Cái'),
    ('SP15', 'DMSP04', 'Bát ăn', 'Bán Hàng', 'Cái'),
    ('SP16', 'DMSP04', 'Đệm ngủ', 'Bán Hàng', 'Cái'),
    ('SP17', 'DMSP05', 'Bóng cao su', 'Bán Hàng', 'Cái'),
    ('SP18', 'DMSP05', 'Cần câu mèo', 'Bán Hàng', 'Cái'),
    ('SP19', 'DMSP05', 'Đồ chơi dây thừng', 'Bán Hàng', 'Cái'),
    ('SP20', 'DMSP05', 'Gấu bông', 'Bán Hàng', 'Cái'),
    ('SP21', 'DMSP06', 'Dung dịch vệ sinh tai', 'Vật Tư', 'Cái'),
    ('SP22', 'DMSP06', 'Dầu gội grooming', 'Vật Tư', 'Cái'),
    ('SP23', 'DMSP06', 'Khăn dùng một lần', 'Vật Tư', 'Cái'),
    ('SP24', 'DMSP06', 'Găng tay chăm sóc', 'Vật Tư', 'Cái');

-- Phien_Ban_SP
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

-- Ton_Kho
INSERT INTO Ton_Kho (Ma_Kho,Ma_SKU,Dinh_Muc_Ton_Toi_Thieu,Gia_Von_Binh_Quan) VALUES
    ('K01', 'SKU011', 5, 0),
    ('K01', 'SKU012', 5, 0),
    ('K01', 'SKU021', 5, 0),
    ('K01', 'SKU022', 5, 0),
    ('K01', 'SKU031', 5, 0),
    ('K01', 'SKU032', 5, 0),
    ('K01', 'SKU041', 5, 0),
    ('K01', 'SKU042', 5, 0),
    ('K01', 'SKU051', 5, 0),
    ('K01', 'SKU052', 5, 0),
    ('K01', 'SKU061', 5, 0),
    ('K01', 'SKU062', 5, 0),
    ('K01', 'SKU071', 5, 0),
    ('K01', 'SKU072', 5, 0),
    ('K01', 'SKU081', 5, 0),
    ('K01', 'SKU082', 5, 0),
    ('K01', 'SKU091', 5, 0),
    ('K01', 'SKU092', 5, 0),
    ('K01', 'SKU101', 5, 0),
    ('K01', 'SKU102', 5, 0),
    ('K01', 'SKU111', 5, 0),
    ('K01', 'SKU112', 5, 0),
    ('K01', 'SKU121', 5, 0),
    ('K01', 'SKU122', 5, 0),
    ('K01', 'SKU131', 5, 0),
    ('K01', 'SKU132', 5, 0),
    ('K01', 'SKU141', 5, 0),
    ('K01', 'SKU142', 5, 0),
    ('K01', 'SKU151', 5, 0),
    ('K01', 'SKU152', 5, 0),
    ('K01', 'SKU161', 5, 0),
    ('K01', 'SKU162', 5, 0),
    ('K01', 'SKU171', 5, 0),
    ('K01', 'SKU172', 5, 0),
    ('K01', 'SKU181', 5, 0),
    ('K01', 'SKU182', 5, 0),
    ('K01', 'SKU191', 5, 0),
    ('K01', 'SKU192', 5, 0),
    ('K01', 'SKU201', 5, 0),
    ('K01', 'SKU202', 5, 0),
    ('K01', 'SKU211', 5, 0),
    ('K01', 'SKU221', 5, 0),
    ('K01', 'SKU231', 5, 0),
    ('K01', 'SKU241', 5, 0),
    ('K02', 'SKU011', 5, 0),
    ('K02', 'SKU012', 5, 0),
    ('K02', 'SKU021', 5, 0),
    ('K02', 'SKU022', 5, 0),
    ('K02', 'SKU031', 5, 0),
    ('K02', 'SKU032', 5, 0),
    ('K02', 'SKU041', 5, 0),
    ('K02', 'SKU042', 5, 0),
    ('K02', 'SKU051', 5, 0),
    ('K02', 'SKU052', 5, 0),
    ('K02', 'SKU061', 5, 0),
    ('K02', 'SKU062', 5, 0),
    ('K02', 'SKU071', 5, 0),
    ('K02', 'SKU072', 5, 0),
    ('K02', 'SKU081', 5, 0),
    ('K02', 'SKU082', 5, 0),
    ('K02', 'SKU091', 5, 0),
    ('K02', 'SKU092', 5, 0),
    ('K02', 'SKU101', 5, 0),
    ('K02', 'SKU102', 5, 0),
    ('K02', 'SKU111', 5, 0),
    ('K02', 'SKU112', 5, 0),
    ('K02', 'SKU121', 5, 0),
    ('K02', 'SKU122', 5, 0),
    ('K02', 'SKU131', 5, 0),
    ('K02', 'SKU132', 5, 0),
    ('K02', 'SKU141', 5, 0),
    ('K02', 'SKU142', 5, 0),
    ('K02', 'SKU151', 5, 0),
    ('K02', 'SKU152', 5, 0),
    ('K02', 'SKU161', 5, 0),
    ('K02', 'SKU162', 5, 0),
    ('K02', 'SKU171', 5, 0),
    ('K02', 'SKU172', 5, 0),
    ('K02', 'SKU181', 5, 0),
    ('K02', 'SKU182', 5, 0),
    ('K02', 'SKU191', 5, 0),
    ('K02', 'SKU192', 5, 0),
    ('K02', 'SKU201', 5, 0),
    ('K02', 'SKU202', 5, 0),
    ('K02', 'SKU211', 5, 0),
    ('K02', 'SKU221', 5, 0),
    ('K02', 'SKU231', 5, 0),
    ('K02', 'SKU241', 5, 0),
    ('K03', 'SKU011', 5, 0),
    ('K03', 'SKU012', 5, 0),
    ('K03', 'SKU021', 5, 0),
    ('K03', 'SKU022', 5, 0),
    ('K03', 'SKU031', 5, 0),
    ('K03', 'SKU032', 5, 0),
    ('K03', 'SKU041', 5, 0),
    ('K03', 'SKU042', 5, 0),
    ('K03', 'SKU051', 5, 0),
    ('K03', 'SKU052', 5, 0),
    ('K03', 'SKU061', 5, 0),
    ('K03', 'SKU062', 5, 0),
    ('K03', 'SKU071', 5, 0),
    ('K03', 'SKU072', 5, 0),
    ('K03', 'SKU081', 5, 0),
    ('K03', 'SKU082', 5, 0),
    ('K03', 'SKU091', 5, 0),
    ('K03', 'SKU092', 5, 0),
    ('K03', 'SKU101', 5, 0),
    ('K03', 'SKU102', 5, 0),
    ('K03', 'SKU111', 5, 0),
    ('K03', 'SKU112', 5, 0),
    ('K03', 'SKU121', 5, 0),
    ('K03', 'SKU122', 5, 0),
    ('K03', 'SKU131', 5, 0),
    ('K03', 'SKU132', 5, 0),
    ('K03', 'SKU141', 5, 0),
    ('K03', 'SKU142', 5, 0),
    ('K03', 'SKU151', 5, 0),
    ('K03', 'SKU152', 5, 0),
    ('K03', 'SKU161', 5, 0),
    ('K03', 'SKU162', 5, 0),
    ('K03', 'SKU171', 5, 0),
    ('K03', 'SKU172', 5, 0),
    ('K03', 'SKU181', 5, 0),
    ('K03', 'SKU182', 5, 0),
    ('K03', 'SKU191', 5, 0),
    ('K03', 'SKU192', 5, 0),
    ('K03', 'SKU201', 5, 0),
    ('K03', 'SKU202', 5, 0),
    ('K03', 'SKU211', 5, 0),
    ('K03', 'SKU221', 5, 0),
    ('K03', 'SKU231', 5, 0),
    ('K03', 'SKU241', 5, 0),
    ('K04', 'SKU011', 5, 0),
    ('K04', 'SKU012', 5, 0),
    ('K04', 'SKU021', 5, 0),
    ('K04', 'SKU022', 5, 0),
    ('K04', 'SKU031', 5, 0),
    ('K04', 'SKU032', 5, 0),
    ('K04', 'SKU041', 5, 0),
    ('K04', 'SKU042', 5, 0),
    ('K04', 'SKU051', 5, 0),
    ('K04', 'SKU052', 5, 0),
    ('K04', 'SKU061', 5, 0),
    ('K04', 'SKU062', 5, 0),
    ('K04', 'SKU071', 5, 0),
    ('K04', 'SKU072', 5, 0),
    ('K04', 'SKU081', 5, 0),
    ('K04', 'SKU082', 5, 0),
    ('K04', 'SKU091', 5, 0),
    ('K04', 'SKU092', 5, 0),
    ('K04', 'SKU101', 5, 0),
    ('K04', 'SKU102', 5, 0),
    ('K04', 'SKU111', 5, 0),
    ('K04', 'SKU112', 5, 0),
    ('K04', 'SKU121', 5, 0),
    ('K04', 'SKU122', 5, 0),
    ('K04', 'SKU131', 5, 0),
    ('K04', 'SKU132', 5, 0),
    ('K04', 'SKU141', 5, 0),
    ('K04', 'SKU142', 5, 0),
    ('K04', 'SKU151', 5, 0),
    ('K04', 'SKU152', 5, 0),
    ('K04', 'SKU161', 5, 0),
    ('K04', 'SKU162', 5, 0),
    ('K04', 'SKU171', 5, 0),
    ('K04', 'SKU172', 5, 0),
    ('K04', 'SKU181', 5, 0),
    ('K04', 'SKU182', 5, 0),
    ('K04', 'SKU191', 5, 0),
    ('K04', 'SKU192', 5, 0),
    ('K04', 'SKU201', 5, 0),
    ('K04', 'SKU202', 5, 0),
    ('K04', 'SKU211', 5, 0),
    ('K04', 'SKU221', 5, 0),
    ('K04', 'SKU231', 5, 0),
    ('K04', 'SKU241', 5, 0);

-- Phieu_NH
INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES
    ('PN01', 'K01', 'NV004', 'NV005', 'Nhà cung cấp Demo', '2026-11-02 09:00:00', 'Đã Duyệt'),
    ('PN02', 'K02', 'NV008', 'NV009', 'Nhà cung cấp Demo', '2026-11-03 09:00:00', 'Đã Duyệt'),
    ('PN03', 'K03', 'NV012', 'NV013', 'Nhà cung cấp Demo', '2026-11-04 09:00:00', 'Đã Duyệt'),
    ('PN04', 'K04', 'NV016', 'NV017', 'Nhà cung cấp Demo', '2026-11-05 09:00:00', 'Đã Duyệt');

-- CT_PNH
INSERT INTO CT_PNH (Ma_CT_PNH,Ma_PNH,Ma_SKU,So_Luong,Don_Gia_Nhap) VALUES
    ('PN01001', 'PN01', 'SKU011', 30, 79000),
    ('PN01002', 'PN01', 'SKU012', 20, 116000),
    ('PN01003', 'PN01', 'SKU021', 23, 82000),
    ('PN01004', 'PN01', 'SKU022', 26, 120000),
    ('PN01005', 'PN01', 'SKU031', 29, 86000),
    ('PN01006', 'PN01', 'SKU032', 32, 124000),
    ('PN01007', 'PN01', 'SKU041', 35, 90000),
    ('PN01008', 'PN01', 'SKU042', 38, 128000),
    ('PN01009', 'PN01', 'SKU051', 41, 81000),
    ('PN01010', 'PN01', 'SKU052', 44, 114000),
    ('PN01011', 'PN01', 'SKU061', 12, 84000),
    ('PN01012', 'PN01', 'SKU062', 15, 117000),
    ('PN01013', 'PN01', 'SKU071', 18, 88000),
    ('PN01014', 'PN01', 'SKU072', 21, 120000),
    ('PN01015', 'PN01', 'SKU081', 24, 91000),
    ('PN01016', 'PN01', 'SKU082', 27, 124000),
    ('PN01017', 'PN01', 'SKU091', 30, 102000),
    ('PN01018', 'PN01', 'SKU092', 33, 136000),
    ('PN01019', 'PN01', 'SKU101', 36, 105000),
    ('PN01020', 'PN01', 'SKU102', 39, 140000),
    ('PN01021', 'PN01', 'SKU111', 42, 108000),
    ('PN01022', 'PN01', 'SKU112', 45, 144000),
    ('PN01023', 'PN01', 'SKU121', 13, 112000),
    ('PN01024', 'PN01', 'SKU122', 16, 147000),
    ('PN01025', 'PN01', 'SKU131', 19, 99000),
    ('PN01026', 'PN01', 'SKU132', 22, 129000),
    ('PN01027', 'PN01', 'SKU141', 25, 102000),
    ('PN01028', 'PN01', 'SKU142', 28, 132000),
    ('PN01029', 'PN01', 'SKU151', 31, 105000),
    ('PN01030', 'PN01', 'SKU152', 34, 135000),
    ('PN01031', 'PN01', 'SKU161', 37, 108000),
    ('PN01032', 'PN01', 'SKU162', 40, 138000),
    ('PN01033', 'PN01', 'SKU171', 43, 102000),
    ('PN01034', 'PN01', 'SKU172', 46, 129000),
    ('PN01035', 'PN01', 'SKU181', 14, 105000),
    ('PN01036', 'PN01', 'SKU182', 17, 132000),
    ('PN01037', 'PN01', 'SKU191', 20, 107000),
    ('PN01038', 'PN01', 'SKU192', 23, 135000),
    ('PN01039', 'PN01', 'SKU201', 26, 110000),
    ('PN01040', 'PN01', 'SKU202', 29, 138000),
    ('PN01041', 'PN01', 'SKU211', 32, 144000),
    ('PN01042', 'PN01', 'SKU221', 35, 147000),
    ('PN01043', 'PN01', 'SKU231', 38, 150000),
    ('PN01044', 'PN01', 'SKU241', 41, 154000),
    ('PN02001', 'PN02', 'SKU011', 3, 77400),
    ('PN02002', 'PN02', 'SKU012', 25, 113700),
    ('PN02003', 'PN02', 'SKU021', 28, 80400),
    ('PN02004', 'PN02', 'SKU022', 31, 117600),
    ('PN02005', 'PN02', 'SKU031', 34, 84300),
    ('PN02006', 'PN02', 'SKU032', 37, 121500),
    ('PN02007', 'PN02', 'SKU041', 40, 88200),
    ('PN02008', 'PN02', 'SKU042', 43, 125400),
    ('PN02009', 'PN02', 'SKU051', 46, 79400),
    ('PN02010', 'PN02', 'SKU052', 14, 111700),
    ('PN02011', 'PN02', 'SKU061', 17, 82300),
    ('PN02012', 'PN02', 'SKU062', 20, 114700),
    ('PN02013', 'PN02', 'SKU071', 23, 86200),
    ('PN02014', 'PN02', 'SKU072', 26, 117600),
    ('PN02015', 'PN02', 'SKU081', 29, 89200),
    ('PN02016', 'PN02', 'SKU082', 32, 121500),
    ('PN02017', 'PN02', 'SKU091', 35, 100000),
    ('PN02018', 'PN02', 'SKU092', 38, 133300),
    ('PN02019', 'PN02', 'SKU101', 41, 102900),
    ('PN02020', 'PN02', 'SKU102', 44, 137200),
    ('PN02021', 'PN02', 'SKU111', 12, 105800),
    ('PN02022', 'PN02', 'SKU112', 15, 141100),
    ('PN02023', 'PN02', 'SKU121', 18, 109800),
    ('PN02024', 'PN02', 'SKU122', 21, 144100),
    ('PN02025', 'PN02', 'SKU131', 24, 97000),
    ('PN02026', 'PN02', 'SKU132', 27, 126400),
    ('PN02027', 'PN02', 'SKU141', 30, 100000),
    ('PN02028', 'PN02', 'SKU142', 33, 129400),
    ('PN02029', 'PN02', 'SKU151', 36, 102900),
    ('PN02030', 'PN02', 'SKU152', 39, 132300),
    ('PN02031', 'PN02', 'SKU161', 42, 105800),
    ('PN02032', 'PN02', 'SKU162', 45, 135200),
    ('PN02033', 'PN02', 'SKU171', 13, 100000),
    ('PN02034', 'PN02', 'SKU172', 16, 126400),
    ('PN02035', 'PN02', 'SKU181', 19, 102900),
    ('PN02036', 'PN02', 'SKU182', 22, 129400),
    ('PN02037', 'PN02', 'SKU191', 25, 104900),
    ('PN02038', 'PN02', 'SKU192', 28, 132300),
    ('PN02039', 'PN02', 'SKU201', 31, 107800),
    ('PN02040', 'PN02', 'SKU202', 34, 135200),
    ('PN02041', 'PN02', 'SKU211', 37, 141100),
    ('PN02042', 'PN02', 'SKU221', 40, 144100),
    ('PN02043', 'PN02', 'SKU231', 43, 147000),
    ('PN02044', 'PN02', 'SKU241', 46, 150900),
    ('PN03002', 'PN03', 'SKU012', 30, 119500),
    ('PN03003', 'PN03', 'SKU021', 33, 84500),
    ('PN03004', 'PN03', 'SKU022', 36, 123600),
    ('PN03005', 'PN03', 'SKU031', 39, 88600),
    ('PN03006', 'PN03', 'SKU032', 42, 127700),
    ('PN03007', 'PN03', 'SKU041', 45, 92700),
    ('PN03008', 'PN03', 'SKU042', 13, 131800),
    ('PN03009', 'PN03', 'SKU051', 16, 83400),
    ('PN03010', 'PN03', 'SKU052', 19, 117400),
    ('PN03011', 'PN03', 'SKU061', 22, 86500),
    ('PN03012', 'PN03', 'SKU062', 25, 120500),
    ('PN03013', 'PN03', 'SKU071', 28, 90600),
    ('PN03014', 'PN03', 'SKU072', 31, 123600),
    ('PN03015', 'PN03', 'SKU081', 34, 93700),
    ('PN03016', 'PN03', 'SKU082', 37, 127700),
    ('PN03017', 'PN03', 'SKU091', 40, 105100),
    ('PN03018', 'PN03', 'SKU092', 43, 140100),
    ('PN03019', 'PN03', 'SKU101', 46, 108200),
    ('PN03020', 'PN03', 'SKU102', 14, 144200),
    ('PN03021', 'PN03', 'SKU111', 17, 111200),
    ('PN03022', 'PN03', 'SKU112', 20, 148300),
    ('PN03023', 'PN03', 'SKU121', 23, 115400),
    ('PN03024', 'PN03', 'SKU122', 26, 151400),
    ('PN03025', 'PN03', 'SKU131', 29, 102000),
    ('PN03026', 'PN03', 'SKU132', 32, 132900),
    ('PN03027', 'PN03', 'SKU141', 35, 105100),
    ('PN03028', 'PN03', 'SKU142', 38, 136000),
    ('PN03029', 'PN03', 'SKU151', 41, 108200),
    ('PN03030', 'PN03', 'SKU152', 44, 139000),
    ('PN03031', 'PN03', 'SKU161', 12, 111200),
    ('PN03032', 'PN03', 'SKU162', 15, 142100),
    ('PN03033', 'PN03', 'SKU171', 18, 105100),
    ('PN03034', 'PN03', 'SKU172', 21, 132900),
    ('PN03035', 'PN03', 'SKU181', 24, 108200),
    ('PN03036', 'PN03', 'SKU182', 27, 136000),
    ('PN03037', 'PN03', 'SKU191', 30, 110200),
    ('PN03038', 'PN03', 'SKU192', 33, 139000),
    ('PN03039', 'PN03', 'SKU201', 36, 113300),
    ('PN03040', 'PN03', 'SKU202', 39, 142100),
    ('PN03041', 'PN03', 'SKU211', 42, 148300),
    ('PN03042', 'PN03', 'SKU221', 45, 151400),
    ('PN03043', 'PN03', 'SKU231', 13, 154500),
    ('PN03044', 'PN03', 'SKU241', 16, 158600),
    ('PN04001', 'PN04', 'SKU011', 15, 79800),
    ('PN04002', 'PN04', 'SKU012', 35, 117200),
    ('PN04003', 'PN04', 'SKU021', 38, 82800),
    ('PN04004', 'PN04', 'SKU022', 41, 121200),
    ('PN04005', 'PN04', 'SKU031', 44, 86900),
    ('PN04006', 'PN04', 'SKU032', 12, 125200),
    ('PN04007', 'PN04', 'SKU041', 15, 90900),
    ('PN04008', 'PN04', 'SKU042', 18, 129300),
    ('PN04009', 'PN04', 'SKU051', 21, 81800),
    ('PN04010', 'PN04', 'SKU052', 24, 115100),
    ('PN04011', 'PN04', 'SKU061', 27, 84800),
    ('PN04012', 'PN04', 'SKU062', 30, 118200),
    ('PN04013', 'PN04', 'SKU071', 33, 88900),
    ('PN04014', 'PN04', 'SKU072', 36, 121200),
    ('PN04015', 'PN04', 'SKU081', 39, 91900),
    ('PN04016', 'PN04', 'SKU082', 42, 125200),
    ('PN04017', 'PN04', 'SKU091', 45, 103000),
    ('PN04018', 'PN04', 'SKU092', 13, 137400),
    ('PN04019', 'PN04', 'SKU101', 16, 106000),
    ('PN04020', 'PN04', 'SKU102', 19, 141400),
    ('PN04021', 'PN04', 'SKU111', 22, 109100),
    ('PN04022', 'PN04', 'SKU112', 25, 145400),
    ('PN04023', 'PN04', 'SKU121', 28, 113100),
    ('PN04024', 'PN04', 'SKU122', 31, 148500),
    ('PN04025', 'PN04', 'SKU131', 34, 100000),
    ('PN04026', 'PN04', 'SKU132', 37, 130300),
    ('PN04027', 'PN04', 'SKU141', 40, 103000),
    ('PN04028', 'PN04', 'SKU142', 43, 133300),
    ('PN04029', 'PN04', 'SKU151', 46, 106000),
    ('PN04030', 'PN04', 'SKU152', 14, 136400),
    ('PN04031', 'PN04', 'SKU161', 17, 109100),
    ('PN04032', 'PN04', 'SKU162', 20, 139400),
    ('PN04033', 'PN04', 'SKU171', 23, 103000),
    ('PN04034', 'PN04', 'SKU172', 26, 130300),
    ('PN04035', 'PN04', 'SKU181', 29, 106000),
    ('PN04036', 'PN04', 'SKU182', 32, 133300),
    ('PN04037', 'PN04', 'SKU191', 35, 108100),
    ('PN04038', 'PN04', 'SKU192', 38, 136400),
    ('PN04039', 'PN04', 'SKU201', 41, 111100),
    ('PN04040', 'PN04', 'SKU202', 44, 139400),
    ('PN04041', 'PN04', 'SKU211', 12, 145400),
    ('PN04042', 'PN04', 'SKU221', 15, 148500),
    ('PN04043', 'PN04', 'SKU231', 18, 151500),
    ('PN04044', 'PN04', 'SKU241', 21, 155500);
CALL sp_bien_dong_ton('K01', 'SKU011', 30, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU012', 20, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU021', 23, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU022', 26, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU031', 29, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU032', 32, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU041', 35, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU042', 38, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU051', 41, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU052', 44, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU061', 12, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU062', 15, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU071', 18, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU072', 21, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU081', 24, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU082', 27, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU091', 30, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU092', 33, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU101', 36, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU102', 39, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU111', 42, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU112', 45, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU121', 13, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU122', 16, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU131', 19, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU132', 22, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU141', 25, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU142', 28, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU151', 31, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU152', 34, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU161', 37, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU162', 40, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU171', 43, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU172', 46, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU181', 14, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU182', 17, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU191', 20, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU192', 23, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU201', 26, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU202', 29, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU211', 32, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU221', 35, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU231', 38, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU241', 41, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K02', 'SKU011', 3, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU012', 25, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU021', 28, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU022', 31, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU031', 34, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU032', 37, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU041', 40, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU042', 43, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU051', 46, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU052', 14, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU061', 17, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU062', 20, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU071', 23, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU072', 26, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU081', 29, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU082', 32, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU091', 35, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU092', 38, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU101', 41, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU102', 44, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU111', 12, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU112', 15, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU121', 18, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU122', 21, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU131', 24, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU132', 27, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU141', 30, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU142', 33, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU151', 36, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU152', 39, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU161', 42, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU162', 45, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU171', 13, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU172', 16, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU181', 19, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU182', 22, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU191', 25, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU192', 28, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU201', 31, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU202', 34, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU211', 37, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU221', 40, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU231', 43, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU241', 46, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K03', 'SKU012', 30, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU021', 33, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU022', 36, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU031', 39, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU032', 42, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU041', 45, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU042', 13, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU051', 16, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU052', 19, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU061', 22, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU062', 25, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU071', 28, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU072', 31, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU081', 34, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU082', 37, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU091', 40, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU092', 43, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU101', 46, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU102', 14, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU111', 17, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU112', 20, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU121', 23, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU122', 26, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU131', 29, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU132', 32, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU141', 35, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU142', 38, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU151', 41, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU152', 44, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU161', 12, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU162', 15, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU171', 18, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU172', 21, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU181', 24, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU182', 27, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU191', 30, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU192', 33, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU201', 36, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU202', 39, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU211', 42, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU221', 45, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU231', 13, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU241', 16, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K04', 'SKU011', 15, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU012', 35, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU021', 38, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU022', 41, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU031', 44, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU032', 12, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU041', 15, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU042', 18, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU051', 21, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU052', 24, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU061', 27, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU062', 30, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU071', 33, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU072', 36, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU081', 39, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU082', 42, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU091', 45, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU092', 13, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU101', 16, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU102', 19, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU111', 22, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU112', 25, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU121', 28, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU122', 31, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU131', 34, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU132', 37, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU141', 40, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU142', 43, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU151', 46, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU152', 14, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU161', 17, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU162', 20, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU171', 23, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU172', 26, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU181', 29, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU182', 32, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU191', 35, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU192', 38, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU201', 41, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU202', 44, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU211', 12, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU221', 15, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU231', 18, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU241', 21, 0, 'RECEIPT', 'PN04', 'NV016');

INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN05','K01','NV004','NV005','Nhà cung cấp bổ sung Demo','2026-12-01 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN05001','PN05','SKU012',10,120600);
CALL sp_bien_dong_ton('K01','SKU012',10,0,'RECEIPT','PN05','NV004');
INSERT INTO CT_PNH VALUES ('PN05002','PN05','SKU032',10,129000);
CALL sp_bien_dong_ton('K01','SKU032',10,0,'RECEIPT','PN05','NV004');
INSERT INTO CT_PNH VALUES ('PN05003','PN05','SKU051',10,84200);
CALL sp_bien_dong_ton('K01','SKU051',10,0,'RECEIPT','PN05','NV004');
INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN06','K02','NV008','NV009','Nhà cung cấp bổ sung Demo','2026-12-02 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN06001','PN06','SKU012',10,120600);
CALL sp_bien_dong_ton('K02','SKU012',10,0,'RECEIPT','PN06','NV008');
INSERT INTO CT_PNH VALUES ('PN06002','PN06','SKU032',10,129000);
CALL sp_bien_dong_ton('K02','SKU032',10,0,'RECEIPT','PN06','NV008');
INSERT INTO CT_PNH VALUES ('PN06003','PN06','SKU051',10,84200);
CALL sp_bien_dong_ton('K02','SKU051',10,0,'RECEIPT','PN06','NV008');
INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN07','K03','NV012','NV013','Nhà cung cấp bổ sung Demo','2026-12-03 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN07001','PN07','SKU012',10,120600);
CALL sp_bien_dong_ton('K03','SKU012',10,0,'RECEIPT','PN07','NV012');
INSERT INTO CT_PNH VALUES ('PN07002','PN07','SKU032',10,129000);
CALL sp_bien_dong_ton('K03','SKU032',10,0,'RECEIPT','PN07','NV012');
INSERT INTO CT_PNH VALUES ('PN07003','PN07','SKU051',10,84200);
CALL sp_bien_dong_ton('K03','SKU051',10,0,'RECEIPT','PN07','NV012');
INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN08','K04','NV016','NV017','Nhà cung cấp bổ sung Demo','2026-12-04 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN08001','PN08','SKU012',10,120600);
CALL sp_bien_dong_ton('K04','SKU012',10,0,'RECEIPT','PN08','NV016');
INSERT INTO CT_PNH VALUES ('PN08002','PN08','SKU032',10,129000);
CALL sp_bien_dong_ton('K04','SKU032',10,0,'RECEIPT','PN08','NV016');
INSERT INTO CT_PNH VALUES ('PN08003','PN08','SKU051',10,84200);
CALL sp_bien_dong_ton('K04','SKU051',10,0,'RECEIPT','PN08','NV016');

-- Gio_Hang
INSERT INTO Gio_Hang (Ma_GH,Ma_KH) VALUES
    ('GH01', 'KH00001'),
    ('GH02', 'KH00002'),
    ('GH03', 'KH00003'),
    ('GH04', 'KH00004'),
    ('GH05', 'KH00005'),
    ('GH06', 'KH00006'),
    ('GH07', 'KH00007'),
    ('GH08', 'KH00008'),
    ('GH09', 'KH00009'),
    ('GH10', 'KH00010');

-- CT_Gio_Hang
INSERT INTO CT_Gio_Hang (Ma_GH,Ma_SKU,Ma_CN,So_Luong,Han_Luu) VALUES
    ('GH01', 'SKU012', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH02', 'SKU021', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH03', 'SKU022', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH04', 'SKU031', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH05', 'SKU032', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH06', 'SKU041', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH07', 'SKU042', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH08', 'SKU051', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH09', 'SKU052', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH10', 'SKU061', 'CN01', 1, NOW() + INTERVAL 48 HOUR);

-- Phuong_Thuc_Giao
INSERT INTO Phuong_Thuc_Giao (Ma_PTG,Ten_PTG,Phi_Co_Ban,Don_Gia_Km) VALUES
    ('PTG01', 'Tiêu chuẩn', 15000, 2000),
    ('PTG02', 'Nhanh', 20000, 5000),
    ('PTG03', 'Nhận tại cửa hàng', 0, 0);

-- Voucher
INSERT INTO Voucher (Ma_Voucher,Loai,Gia_Tri,Don_Toi_Thieu,Giam_Toi_Da,Bat_Dau,Ket_Thuc,Ten_Voucher,Pham_Vi_Ap_Dung,SL_Phat_Hanh) VALUES
('PAW10','Phần Trăm',10,300000,50000,'2026-12-01','2027-01-01','Giảm 10% sản phẩm','Sản Phẩm',100),
('FREESHIP','Phí Giao',20000,300000,20000,'2026-12-01','2027-01-01','Giảm phí giao','Sản Phẩm',100),
('GROOM30','Cố Định',30000,300000,NULL,'2026-12-01','2027-01-01','Giảm grooming','Grooming',50),
('STAY50','Cố Định',50000,1000000,NULL,'2026-12-01','2027-01-01','Giảm lưu trú','Lưu Trú',50);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH000001', 'KH00001', 'CN01', 'PTG01', 'Trực Tuyến', 'Trực Tuyến', 'Chờ Thanh Toán', 'Minh Anh', '0900000001', '11 Đường Demo, TP. Hồ Chí Minh', 155000, 25000, 5, NOW() + INTERVAL 15 MINUTE, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH000001', 'SKU012', 'Royal Canin Mini Adult - 2kg', 1, 155000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU012', 0, 1, 'ORDER_HOLD', 'DH000001', NULL);

-- Thanh_Toan
INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES
    ('TT000001', 'DH000001', 'Trực Tuyến', 180000, 'Chờ Xác Nhận', NULL);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH000002', 'KH00002', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Chờ Xử Lý', 'Gia Hân', '0900000002', '11 Đường Demo, TP. Hồ Chí Minh', 110000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH000002', 'SKU021', 'Royal Canin Indoor - 800g', 1, 110000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU021', 0, 1, 'ORDER_HOLD', 'DH000002', NULL);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH000003', 'KH00003', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Đang Chuẩn Bị', 'Hoàng Nam', '0900000003', '11 Đường Demo, TP. Hồ Chí Minh', 160000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH000003', 'SKU022', 'Royal Canin Indoor - 2kg', 1, 160000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU022', 0, 1, 'ORDER_HOLD', 'DH000003', NULL);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH000004', 'KH00004', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Đang Giao', 'Thanh Trúc', '0900000004', '11 Đường Demo, TP. Hồ Chí Minh', 115000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH000004', 'SKU031', 'Hạt chó SmartHeart - 800g', 1, 115000, (SELECT Gia_Von_Binh_Quan FROM Ton_Kho WHERE Ma_Kho='K01' AND Ma_SKU='SKU031'));
CALL sp_bien_dong_ton('K01', 'SKU031', 0, 1, 'ORDER_HOLD', 'DH000004', NULL);
CALL sp_bien_dong_ton('K01', 'SKU031', -1, -1, 'ORDER_OUT', 'DH000004', 'NV004');

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH000005', 'KH00005', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Hoàn Thành', 'Bảo Ngọc', '0900000005', '11 Đường Demo, TP. Hồ Chí Minh', 165000, 25000, 5, NULL, '2026-12-08 16:00:00');

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH000005', 'SKU032', 'Hạt chó SmartHeart - 2kg', 1, 165000, (SELECT Gia_Von_Binh_Quan FROM Ton_Kho WHERE Ma_Kho='K01' AND Ma_SKU='SKU032'));
CALL sp_bien_dong_ton('K01', 'SKU032', 0, 1, 'ORDER_HOLD', 'DH000005', NULL);
CALL sp_bien_dong_ton('K01', 'SKU032', -1, -1, 'ORDER_OUT', 'DH000005', 'NV004');

-- Thanh_Toan
INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES
    ('TT000002', 'DH000005', 'COD', 190000, 'Thành Công', '2026-12-08 16:00:00');
CALL sp_lap_hoa_don_don_hang('HD000001', 'DH000005');

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH000006', 'KH00006', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Đã Hủy', 'Quang Huy', '0900000006', '11 Đường Demo, TP. Hồ Chí Minh', 120000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH000006', 'SKU041', 'Hạt mèo Me-O - 800g', 1, 120000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU041', 0, 1, 'ORDER_HOLD', 'DH000006', NULL);
CALL sp_bien_dong_ton('K01', 'SKU041', 0, -1, 'ORDER_RELEASE', 'DH000006', NULL);

-- Bán tại quầy, PAW10; không giữ hàng trước khi bán.
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_NV_Ho_Tro,Ma_Voucher,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Tien_Hang,Giam_Tien_Hang,Ngay_Tao,Ngay_Hoan_Thanh) VALUES ('DH000007','KH00007','CN01','NV002','PAW10','POS','Tiền Mặt','Hoàn Thành',310000,31000,'2026-12-09 10:00:00','2026-12-09 10:00:00');
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban,Tien_Giam_Phan_Bo) SELECT 'DH000007','SKU012','Royal Canin Mini Adult - 2kg',2,155000,Gia_Von_Binh_Quan,31000 FROM Ton_Kho WHERE Ma_Kho='K01' AND Ma_SKU='SKU012';
CALL sp_bien_dong_ton('K01','SKU012',-2,0,'POS_OUT','DH000007','NV002');
INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES ('TT000003','DH000007','Tiền Mặt',279000,'Thành Công','2026-12-09 10:00:00');
CALL sp_lap_hoa_don_don_hang('HD000002','DH000007');

-- Tra_Hang
INSERT INTO Tra_Hang (Ma_TH,Ma_DH,Ly_Do) VALUES
    ('TH01', 'DH000005', 'Yêu cầu kiểm tra hàng lỗi');
INSERT INTO CT_Tra_Hang (Ma_TH,Ma_DH,Ma_CT_DH,SL_Yeu_Cau) SELECT 'TH01',Ma_DH,Ma_CT_DH,1 FROM CT_Don_Hang WHERE Ma_DH='DH000005';

-- Dat_Lich
INSERT INTO Dat_Lich (Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ma_NV_Duyet,Ngay_Duyet) VALUES
    ('DL000001', 'KH00001', 'CN01', 'Chờ Duyệt', 180000, 0, NULL, NULL),
    ('DL000002', 'KH00002', 'CN01', 'Đang Thực Hiện', 320000, 160000, 'NV002', NOW() - INTERVAL 1 DAY),
    ('DL000003', 'KH00003', 'CN02', 'Đã Xác Nhận', 670000, 260000, 'NV006', NOW()),
    ('DL000004', 'KH00004', 'CN01', 'Hoàn Thành', 350000, 0, 'NV002', '2026-12-06 09:00:00');

-- CT_Dat_DV
INSERT INTO CT_Dat_DV (Ma_CT_DV,Ma_DL,Ma_DV,Ma_TC,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Don_Gia_Khi_Dat,Trang_Thai) VALUES
    ('CDV01', 'DL000001', 'DV01', 'TC01', NOW() + INTERVAL 1 DAY, NOW() + INTERVAL 25 HOUR, 180000, 'Chờ Xác Nhận'),
    ('CDV03', 'DL000003', 'DV02', 'TC03', NOW() + INTERVAL 2 DAY + INTERVAL 2 HOUR, NOW() + INTERVAL 2 DAY + INTERVAL 210 MINUTE, 350000, 'Đã Giữ Chỗ'),
    ('CDV04', 'DL000004', 'DV02', 'TC04', '2026-12-08 09:00:00', '2026-12-08 10:30:00', 350000, 'Hoàn Thành');

-- CT_Dat_Phong
INSERT INTO CT_Dat_Phong (Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Nhan_Phong_Thuc_Te,Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,Trang_Thai) VALUES
    ('CDP02', 'DL000002', 'P0103', NOW() - INTERVAL 2 HOUR, NOW() + INTERVAL 22 HOUR, NOW() - INTERVAL 2 HOUR, 320000, 'BG22', 24, 40000, 1, 'Đang Lưu Trú'),
    ('CDP03', 'DL000003', 'P0203', NOW() + INTERVAL 2 DAY, NOW() + INTERVAL 3 DAY, NULL, 320000, 'BG22', 24, 40000, 1, 'Đã Giữ Chỗ');

-- CT_TC_Dat_Phong
INSERT INTO CT_TC_Dat_Phong (Ma_CT_DP,Ma_TC) VALUES
    ('CDP02', 'TC02'),
    ('CDP03', 'TC03');

-- Nhat_Ky_Luu_Tru
INSERT INTO Nhat_Ky_Luu_Tru (Ma_CT_DP,Ma_TC,Ma_NV,Noi_Dung,Loai_Hoat_Dong) VALUES
    ('CDP02', 'TC02', 'NV003', 'Đã ăn hết khẩu phần', 'Ăn Uống');

-- PC_DV
INSERT INTO PC_DV (Ma_PC_DV,Ma_CT_DV,Ma_NV_Giao,Ma_NV_Thuc_Hien,Trang_Thai,Bat_Dau_Thuc_Te,Ket_Thuc_Thuc_Te) VALUES
    ('PC04', 'CDV04', 'NV002', 'NV003', 'Hoàn Thành', '2026-12-08 09:00:00', '2026-12-08 10:30:00');

-- Thanh_Toan
INSERT INTO Thanh_Toan (Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES
    ('TT000004', 'DL000002', 'Đặt Cọc', 'Chuyển Khoản', 160000, 'Thành Công', NOW() - INTERVAL 1 DAY),
    ('TT000005', 'DL000003', 'Đặt Cọc', 'Chuyển Khoản', 260000, 'Thành Công', NOW()),
    ('TT000006', 'DL000004', 'Thanh Toán', 'Tiền Mặt', 350000, 'Thành Công', '2026-12-08 10:30:00');
CALL sp_lap_hoa_don_dat_lich('HD000003', 'DL000004');

-- Lưu trú combo 3 ngày + 8h45, trả muộn 35 phút; Suite, KH00005.
INSERT INTO Dat_Lich (Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ma_NV_Duyet,Ngay_Duyet,Ma_Voucher,Giam_Gia,Ngay_Tao) VALUES ('DL000005','KH00005','CN01','Hoàn Thành',1771250,860625,'NV002','2026-12-01 09:00:00','STAY50',50000,'2026-12-01 08:00:00');
INSERT INTO CT_Dat_Phong (Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Nhan_Phong_Thuc_Te,Tra_Phong_Thuc_Te,Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,So_Phut_Ngoai_Goi,Trang_Thai) VALUES ('CDP05','DL000005','P0105','2026-12-03 09:00:00','2026-12-06 17:45:00','2026-12-03 09:00:00','2026-12-06 18:20:00',1290000,'BG33',72,55000,1,525,'Hoàn Thành');
INSERT INTO CT_TC_Dat_Phong (Ma_CT_DP,Ma_TC) VALUES ('CDP05','TC05');
INSERT INTO Phu_Thu_Dat_Lich (Ma_PT,Ma_DL,Ma_NV_De_Xuat,Noi_Dung,So_Tien,Trang_Thai,Ngay_Tao,Ngay_Phan_Hoi) VALUES ('PT01','DL000005','NV002','Trả muộn 35 phút',27500,'Đã Xác Nhận','2026-12-06 18:20:00','2026-12-06 18:20:00');
INSERT INTO Thanh_Toan (Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES ('TT000008','DL000005','Đặt Cọc','Chuyển Khoản',860625,'Thành Công','2026-12-01 09:15:00'),('TT000007','DL000005','Thanh Toán','Tiền Mặt',888125,'Thành Công','2026-12-06 18:20:00');
CALL sp_lap_hoa_don_dat_lich('HD000004','DL000005');

-- Don_Vi_Nhan_QG
INSERT INTO Don_Vi_Nhan_QG (Ma_DV_Nhan_QG,Ten_Don_Vi,Mo_Ta) VALUES
    ('DVQG01', 'Trạm cứu hộ Demo', 'Tổ chức giả lập, không nhận tiền thật');

-- Chien_Dich_QG
INSERT INTO Chien_Dich_QG (Ma_CD_QG,Ma_DV_Nhan_QG,Ten_Chien_Dich,Ngay_Bat_Dau,Ngay_Ket_Thuc,So_Tien_Muc_Tieu,Ma_NV_Tao) VALUES
    ('CDQG01', 'DVQG01', 'Bữa ăn cho thú cưng', NOW() - INTERVAL 1 DAY, NOW() + INTERVAL 30 DAY, 5000000, 'NV001');

-- Quyen_Gop
INSERT INTO Quyen_Gop (Ma_QG,Ma_CD_QG,Ma_KH,So_Tien,An_Danh,Han_Thanh_Toan,Noi_Dung_CK) VALUES
    ('QG01', 'CDQG01', 'KH00001', 100000, 0, NOW() + INTERVAL 1 DAY, 'DEMO QG01'),
    ('QG02', 'CDQG01', 'KH00002', 50000, 1, NOW() + INTERVAL 1 DAY, 'DEMO QG02');
CALL sp_xac_nhan_quyen_gop('QG01', 'NV001', 'TT000009', 'DEMO-QG01');

COMMIT;
-- Kiểm tra nhanh
SELECT Ma_VT, COUNT(*) AS So_Tai_Khoan FROM Tai_Khoan GROUP BY Ma_VT;
SELECT * FROM vw_ton_kho_chi_nhanh;
SELECT * FROM vw_tong_hop_hoa_don;
SELECT * FROM vw_tien_do_chien_dich_qg;
