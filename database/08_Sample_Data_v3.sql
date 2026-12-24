-- PawNest | Sample Data v3 | Development only
-- Chạy một lần trên schema mới đã có 46 bảng, seed Vai_Tro và routines.
-- Nếu lỗi: dừng thực thi và ROLLBACK; không chạy tiếp COMMIT.
USE paw_nest;
SET NAMES utf8mb4;
START TRANSACTION;

-- Chi_Nhanh
INSERT INTO Chi_Nhanh (Ma_CN,Ten_CN,Dia_Chi,Phuong_Xa,Tinh_Thanh) VALUES
    ('CN01', 'PawNest Thảo Điền', '24 Xuân Thủy, Thảo Điền', 'An Khánh', 'TP. Hồ Chí Minh'),
    ('CN02', 'PawNest Phú Nhuận', '118 Phan Xích Long', 'Phú Nhuận', 'TP. Hồ Chí Minh'),
    ('CN03', 'PawNest Quận 7', '456 Nguyễn Thị Thập', 'Tân Mỹ', 'TP. Hồ Chí Minh'),
    ('CN04', 'PawNest Bình Thạnh', '210 Điện Biên Phủ', 'Bình Thạnh', 'TP. Hồ Chí Minh');

-- Kho
INSERT INTO Kho (Ma_Kho,Ma_CN,Ten_Kho) VALUES
    ('K01', 'CN01', 'Kho Thảo Điền'),
    ('K02', 'CN02', 'Kho Phú Nhuận'),
    ('K03', 'CN03', 'Kho Quận 7'),
    ('K04', 'CN04', 'Kho Bình Thạnh');

-- Tai_Khoan
INSERT INTO Tai_Khoan (Ma_TK,Ma_VT,Email,Mat_Khau_Bam,Ho_Ten,SDT) VALUES
    ('TK_KH01', 'VT01', 'kh01@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Minh Anh', '0900000001'),
    ('TK_KH02', 'VT01', 'kh02@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Gia Hân', '0900000002'),
    ('TK_KH03', 'VT01', 'kh03@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Hoàng Nam', '0900000003'),
    ('TK_KH04', 'VT01', 'kh04@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Thanh Trúc', '0900000004'),
    ('TK_KH05', 'VT01', 'kh05@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Bảo Ngọc', '0900000005'),
    ('TK_KH06', 'VT01', 'kh06@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Quang Huy', '0900000006'),
    ('TK_KH07', 'VT01', 'kh07@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Khánh Linh', '0900000007'),
    ('TK_KH08', 'VT01', 'kh08@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Tuấn Kiệt', '0900000008'),
    ('TK_KH09', 'VT01', 'kh09@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Phương Vy', '0900000009'),
    ('TK_KH10', 'VT01', 'kh10@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Đức Anh', '0900000010'),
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
    ('KH01', 'TK_KH01', 'Minh Anh', '0900000001', 'kh01@pawnest.test'),
    ('KH02', 'TK_KH02', 'Gia Hân', '0900000002', 'kh02@pawnest.test'),
    ('KH03', 'TK_KH03', 'Hoàng Nam', '0900000003', 'kh03@pawnest.test'),
    ('KH04', 'TK_KH04', 'Thanh Trúc', '0900000004', 'kh04@pawnest.test'),
    ('KH05', 'TK_KH05', 'Bảo Ngọc', '0900000005', 'kh05@pawnest.test'),
    ('KH06', 'TK_KH06', 'Quang Huy', '0900000006', 'kh06@pawnest.test'),
    ('KH07', 'TK_KH07', 'Khánh Linh', '0900000007', 'kh07@pawnest.test'),
    ('KH08', 'TK_KH08', 'Tuấn Kiệt', '0900000008', 'kh08@pawnest.test'),
    ('KH09', 'TK_KH09', 'Phương Vy', '0900000009', 'kh09@pawnest.test'),
    ('KH10', 'TK_KH10', 'Đức Anh', '0900000010', 'kh10@pawnest.test');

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

-- Nhân sự demo bổ sung để vẫn có một suất Grooming sau khi dành hai người cho lưu trú.
INSERT INTO Tai_Khoan (Ma_TK,Ma_VT,Email,Mat_Khau_Bam,Ho_Ten,SDT) VALUES
    ('TK_CS01B', 'VT03', 'cs01b@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Thảo Điền B (Demo)', NULL),
    ('TK_CS01C', 'VT03', 'cs01c@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Thảo Điền C (Demo)', NULL),
    ('TK_CS02B', 'VT03', 'cs02b@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Phú Nhuận B (Demo)', NULL),
    ('TK_CS02C', 'VT03', 'cs02c@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Phú Nhuận C (Demo)', NULL),
    ('TK_CS03B', 'VT03', 'cs03b@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Quận 7 B (Demo)', NULL),
    ('TK_CS03C', 'VT03', 'cs03c@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Quận 7 C (Demo)', NULL),
    ('TK_CS04B', 'VT03', 'cs04b@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Bình Thạnh B (Demo)', NULL),
    ('TK_CS04C', 'VT03', 'cs04c@pawnest.test', '$2y$12$zBSMn6AEvVV/vF/pfV1BIOC1HZRTmmkEvm2nfGHhhoe1RIgrjO78u', 'Chăm sóc Bình Thạnh C (Demo)', NULL);
INSERT INTO Nhan_Vien (Ma_NV,Ma_TK,Ma_CN,Ngay_Vao_Lam,Luong_Co_Ban) VALUES
    ('NV_CS01B', 'TK_CS01B', 'CN01', '2026-01-01', 8000000),
    ('NV_CS01C', 'TK_CS01C', 'CN01', '2026-01-01', 8000000),
    ('NV_CS02B', 'TK_CS02B', 'CN02', '2026-01-01', 8000000),
    ('NV_CS02C', 'TK_CS02C', 'CN02', '2026-01-01', 8000000),
    ('NV_CS03B', 'TK_CS03B', 'CN03', '2026-01-01', 8000000),
    ('NV_CS03C', 'TK_CS03C', 'CN03', '2026-01-01', 8000000),
    ('NV_CS04B', 'TK_CS04B', 'CN04', '2026-01-01', 8000000),
    ('NV_CS04C', 'TK_CS04C', 'CN04', '2026-01-01', 8000000);

-- Dia_Chi_KH
INSERT INTO Dia_Chi_KH (Ma_KH,Ten_Nguoi_Nhan,SDT,Dia_Chi,Tinh_Thanh,Phuong_Xa,Mac_Dinh) VALUES
    ('KH01', 'Minh Anh', '0900000001', '12 Quốc Hương, Thảo Điền', 'TP. Hồ Chí Minh', 'An Khánh', 1),
    ('KH01', 'Minh Anh', '0900000001', '88 Trần Não', 'TP. Hồ Chí Minh', 'An Khánh', 0),
    ('KH02', 'Gia Hân', '0900000002', '45 Phan Đăng Lưu', 'TP. Hồ Chí Minh', 'Phú Nhuận', 1),
    ('KH02', 'Gia Hân', '0900000002', '120 Nguyễn Văn Trỗi', 'TP. Hồ Chí Minh', 'Phú Nhuận', 0),
    ('KH03', 'Hoàng Nam', '0900000003', '215 Nguyễn Lương Bằng', 'TP. Hồ Chí Minh', 'Tân Mỹ', 1),
    ('KH03', 'Hoàng Nam', '0900000003', '62 Huỳnh Tấn Phát', 'TP. Hồ Chí Minh', 'Tân Mỹ', 0),
    ('KH04', 'Thanh Trúc', '0900000004', '135 Xô Viết Nghệ Tĩnh', 'TP. Hồ Chí Minh', 'Bình Thạnh', 1),
    ('KH04', 'Thanh Trúc', '0900000004', '48 Phan Đăng Lưu', 'TP. Hồ Chí Minh', 'Bình Thạnh', 0),
    ('KH05', 'Bảo Ngọc', '0900000005', '36 Song Hành, Thảo Điền', 'TP. Hồ Chí Minh', 'An Khánh', 1),
    ('KH05', 'Bảo Ngọc', '0900000005', '15 Lương Định Của', 'TP. Hồ Chí Minh', 'An Khánh', 0),
    ('KH06', 'Quang Huy', '0900000006', '92 Huỳnh Văn Bánh', 'TP. Hồ Chí Minh', 'Phú Nhuận', 1),
    ('KH06', 'Quang Huy', '0900000006', '18 Lê Văn Sỹ', 'TP. Hồ Chí Minh', 'Phú Nhuận', 0),
    ('KH07', 'Khánh Linh', '0900000007', '108 Nguyễn Văn Linh', 'TP. Hồ Chí Minh', 'Tân Mỹ', 1),
    ('KH07', 'Khánh Linh', '0900000007', '74 Lâm Văn Bền', 'TP. Hồ Chí Minh', 'Tân Mỹ', 0),
    ('KH08', 'Tuấn Kiệt', '0900000008', '280 Bạch Đằng', 'TP. Hồ Chí Minh', 'Bình Thạnh', 1),
    ('KH08', 'Tuấn Kiệt', '0900000008', '54 Nguyễn Gia Trí', 'TP. Hồ Chí Minh', 'Bình Thạnh', 0),
    ('KH09', 'Phương Vy', '0900000009', '50 Thảo Điền', 'TP. Hồ Chí Minh', 'An Khánh', 1),
    ('KH09', 'Phương Vy', '0900000009', '22 Mai Chí Thọ', 'TP. Hồ Chí Minh', 'An Khánh', 0),
    ('KH10', 'Đức Anh', '0900000010', '66 Hoa Phượng', 'TP. Hồ Chí Minh', 'Phú Nhuận', 1),
    ('KH10', 'Đức Anh', '0900000010', '142 Phan Đình Phùng', 'TP. Hồ Chí Minh', 'Phú Nhuận', 0);

-- Thu_Cung
INSERT INTO Thu_Cung (Ma_TC,Ma_KH,Ten_TC,Loai,Giong,Can_Nang_Kg) VALUES
    ('TC01', 'KH01', 'Bông', 'Chó', 'Poodle', 3.25),
    ('TC02', 'KH02', 'Milo', 'Chó', 'Corgi', 12.40),
    ('TC03', 'KH03', 'Miu', 'Mèo', 'Anh lông ngắn', 4.65),
    ('TC04', 'KH04', 'Coco', 'Chó', 'Poodle', 3.15),
    ('TC05', 'KH05', 'Nâu', 'Chó', 'Golden Retriever', 28.50),
    ('TC06', 'KH06', 'Mochi', 'Mèo', 'Ragdoll', 5.35),
    ('TC07', 'KH07', 'Bơ', 'Chó', 'Shiba Inu', 9.60),
    ('TC08', 'KH08', 'Đậu', 'Chó', 'Chihuahua', 1.85),
    ('TC09', 'KH09', 'Mây', 'Mèo', 'Mèo ta', 3.80),
    ('TC10', 'KH10', 'Lucky', 'Chó', 'Labrador', 31.20),
    ('TC11', 'KH01', 'Kem', 'Chó', 'Pomeranian', 2.85),
    ('TC12', 'KH02', 'Mun', 'Mèo', 'Ba Tư', 4.20),
    ('TC13', 'KH03', 'Pudding', 'Chó', 'Beagle', 15.10),
    ('TC14', 'KH04', 'Sữa', 'Chó', 'Pug', 7.45),
    ('TC15', 'KH05', 'Teddy', 'Mèo', 'Scottish Fold', 4.95),
    ('TC16', 'KH06', 'Nấm', 'Mèo', 'Anh lông dài', 4.50),
    ('TC17', 'KH07', 'Leo', 'Mèo', 'Maine Coon', 8.75),
    ('TC18', 'KH08', 'Max', 'Chó', 'Alaska', 38.50),
    ('TC19', 'KH09', 'Mây Nhỏ', 'Chó', 'Samoyed', 22.65),
    ('TC20', 'KH10', 'Xíu', 'Mèo', 'Mèo ta', 2.45),
    ('TC21', 'KH01', 'Tôm', 'Chó', 'Poodle', 5.05),
    ('TC22', 'KH02', 'Bắp', 'Chó', 'Corgi', 14.95),
    ('TC23', 'KH03', 'Simba', 'Mèo', 'Bengal', 6.25),
    ('TC24', 'KH04', 'Bon', 'Chó', 'Beagle', 15.10),
    ('TC25', 'KH05', 'Nâu Nhỏ', 'Chó', 'Dachshund', 8.35);

-- Danh_Muc_Dich_Vu
INSERT INTO Danh_Muc_Dich_Vu (Ma_DM_DV,Ten_DM_DV) VALUES
    ('DMDV01', 'Tắm và spa'),
    ('DMDV02', 'Cắt tỉa'),
    ('DMDV03', 'Vệ sinh');

-- Dich_Vu
INSERT INTO Dich_Vu (Ma_DV,Ma_DM_DV,Ten_DV,Gia_DV,Thoi_Luong_Phut,Loai_TC_Tiep_Nhan) VALUES
    ('DV01', 'DMDV01', 'Tắm cơ bản', 180000, 60, 'Cả Hai'),
    ('DV02', 'DMDV02', 'Cắt tỉa lông', 350000, 90, 'Cả Hai'),
    ('DV03', 'DMDV01', 'Spa toàn diện', 450000, 120, 'Cả Hai'),
    ('DV04', 'DMDV03', 'Vệ sinh tai', 70000, 20, 'Cả Hai'),
    ('DV05', 'DMDV03', 'Cắt móng', 60000, 20, 'Cả Hai'),
    ('DV06', 'DMDV02', 'Chải lông', 120000, 30, 'Cả Hai');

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
    ('CN04', 'DV06', 1);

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
    ('SP21', 'DMSP06', 'Dung dịch vệ sinh tai', 'Vật Tư', 'Cái'),
    ('SP22', 'DMSP06', 'Dầu gội grooming', 'Vật Tư', 'Cái'),
    ('SP23', 'DMSP06', 'Khăn dùng một lần', 'Vật Tư', 'Cái'),
    ('SP24', 'DMSP06', 'Găng tay chăm sóc', 'Vật Tư', 'Cái');

-- Phien_Ban_SP
INSERT INTO Phien_Ban_SP (Ma_SKU,Ma_SP,Ten_Phan_Loai,Gia_Ban,Gia_Von_Tham_Chieu) VALUES
    ('SKU211', 'SP21', 'Tiêu chuẩn', 205000, 144000),
    ('SKU221', 'SP22', 'Tiêu chuẩn', 210000, 147000),
    ('SKU231', 'SP23', 'Tiêu chuẩn', 215000, 150000),
    ('SKU241', 'SP24', 'Tiêu chuẩn', 220000, 154000);

-- Bộ bán hàng chuẩn PawNest. Trạng thái mặc định của sản phẩm/SKU là Hoạt Động.
INSERT INTO San_Pham (Ma_SP,Ma_DM_SP,Ten_SP,Loai_SP,Don_Vi_Tinh,Mo_Ta,Duong_Dan_Anh) VALUES
    ('SP101', 'DMSP01', 'Thức ăn hạt cho chó con cỡ nhỏ ROYAL CANIN Mini Puppy', 'Bán Hàng', 'Gói', 'Thức ăn hạt khô công thức cân đối giúp chó con giống nhỏ phát triển khỏe mạnh trong giai đoạn đầu đời. Hạt nhỏ dễ nhai, phù hợp với khuôn hàm của các giống cún nhỏ. • Phù hợp cho: Chó con giống nhỏ đang tăng trưởng. • Điểm nổi bật: Cung cấp năng lượng và dưỡng chất thiết yếu, hỗ trợ tiêu hóa và sức đề kháng. • Cách dùng & bảo quản: Cho ăn theo cân nặng và độ tuổi, luôn chuẩn bị sẵn nước sạch; kéo kín miệng túi nơi khô ráo.', 'tainguyen/images/products/01.jpg'),
    ('SP102', 'DMSP01', 'Thức ăn hạt cho chó Poodle con ROYAL CANIN Poodle Puppy', 'Bán Hàng', 'Gói', 'Dòng hạt được thiết kế riêng cho đặc điểm cơ thể và bộ lông xoăn của chó Poodle con. Giúp bé làm quen với thức ăn rắn dễ dàng và phát triển đều đặn. • Phù hợp cho: Chó Poodle con đang phát triển. • Điểm nổi bật: Hình dạng hạt phù hợp khuôn hàm nhỏ, hỗ trợ chăm sóc da lông và tiêu hóa ổn định. • Cách dùng & bảo quản: Chia thành nhiều bữa nhỏ trong ngày; bảo quản túi kín, tránh ẩm và ánh nắng trực tiếp.', 'tainguyen/images/products/02.jpg'),
    ('SP103', 'DMSP01', 'Thức ăn hạt cho chó Poodle trưởng thành ROYAL CANIN Poodle Adult', 'Bán Hàng', 'Gói', 'Công thức dinh dưỡng hằng ngày dành cho chó Poodle trưởng thành, hỗ trợ duy trì thể trạng và vẻ đẹp bộ lông xoăn đặc trưng. • Phù hợp cho: Chó Poodle trưởng thành. • Điểm nổi bật: Thiết kế hạt chuyên biệt giúp bé dễ nhai, hỗ trợ chăm sóc lông và vệ sinh răng miệng. • Cách dùng & bảo quản: Điều chỉnh khẩu phần theo mức độ vận động; đậy kín bao bì sau mỗi lần lấy hạt.', 'tainguyen/images/products/03.jpg'),
    ('SP104', 'DMSP01', 'Thức ăn hạt cho chó trưởng thành cỡ nhỏ ROYAL CANIN Mini Adult', 'Bán Hàng', 'Gói', 'Bữa ăn cân bằng hằng ngày giúp duy trì vóc dáng và năng lượng linh hoạt cho các giống chó nhỏ khi trưởng thành. • Phù hợp cho: Chó trưởng thành giống nhỏ (như Poodle, Phốc Sóc, Chihuahua...). • Điểm nổi bật: Hạt nhỏ dễ ăn, hương vị hấp dẫn phù hợp bé kén ăn, hỗ trợ da lông khỏe mạnh. • Cách dùng & bảo quản: Cho ăn khô hoặc trộn thêm nước ấm/pate; bảo quản nơi thoáng mát, tránh ánh nắng.', 'tainguyen/images/products/04.jpg'),
    ('SP105', 'DMSP01', 'Thức ăn hạt cho chó trưởng thành cỡ vừa ROYAL CANIN Medium Adult', 'Bán Hàng', 'Gói', 'Công thức dinh dưỡng hoàn chỉnh giúp chó cỡ vừa duy trì sức bền và năng lượng trong các hoạt động hằng ngày. • Phù hợp cho: Chó trưởng thành cỡ vừa. • Điểm nổi bật: Kích thước hạt vừa vặn giúp nhai kỹ, hỗ trợ tiêu hóa và duy trì sức khỏe tổng thể. • Cách dùng & bảo quản: Chia 2 bữa mỗi ngày kèm nước uống sạch; đóng kín miệng bao sau khi sử dụng.', 'tainguyen/images/products/05.jpg'),
    ('SP106', 'DMSP01', 'Thức ăn hạt cho chó trưởng thành cỡ lớn ROYAL CANIN Maxi Adult', 'Bán Hàng', 'Gói', 'Giải pháp dinh dưỡng thiết kế riêng cho thể trạng và nhu cầu năng lượng của các giống chó lớn như Golden, Husky, Labrador. • Phù hợp cho: Chó trưởng thành giống lớn. • Điểm nổi bật: Hỗ trợ hệ tiêu hóa và sức khỏe xương khớp cho chó có trọng lượng lớn. • Cách dùng & bảo quản: Cho ăn đúng khẩu phần khuyến nghị, hạn chế vận động mạnh ngay sau bữa ăn; bảo quản khô ráo.', 'tainguyen/images/products/06.jpg'),
    ('SP107', 'DMSP01', 'Thức ăn hạt cho chó con cỡ lớn ROYAL CANIN Maxi Puppy', 'Bán Hàng', 'Gói', 'Đáp ứng nhu cầu năng lượng ổn định trong giai đoạn phát triển kéo dài của các giống chó cỡ lớn. • Phù hợp cho: Chó con giống lớn đang tăng trưởng. • Điểm nổi bật: Dưỡng chất cân đối hỗ trợ hệ miễn dịch, tiêu hóa và khung xương phát triển vững chắc. • Cách dùng & bảo quản: Chia nhỏ bữa ăn trong ngày, tăng dần lượng khi bé lớn; bảo quản bao bì kín khí.', 'tainguyen/images/products/07.jpg'),
    ('SP108', 'DMSP01', 'Thức ăn hạt mềm cho chó con vị gà & khoai tây ZENITH Puppy Chicken Potato', 'Bán Hàng', 'Gói', 'Dòng hạt mềm thơm ngon dễ nhai, phù hợp cho chó con mới tập ăn hoặc có răng sữa nhạy cảm. Vị gà kết hợp khoai tây dịu nhẹ cho hệ tiêu hóa. • Phù hợp cho: Chó con mọi giống, đặc biệt bé kén hạt cứng. • Điểm nổi bật: Kết cấu hạt mềm ẩm dễ nuốt, hương vị thịt gà hấp dẫn. • Cách dùng & bảo quản: Cho ăn trực tiếp không cần ngâm; luôn đóng kín túi zip để giữ độ mềm của hạt.', 'tainguyen/images/products/08.jpg'),
    ('SP109', 'DMSP01', 'Thức ăn hạt mềm cho chó lớn vị cừu & khoai tây ZENITH Adult Lamb Potato', 'Bán Hàng', 'Gói', 'Hạt mềm vị thịt cừu và khoai tây thơm dịu, dễ tiêu hóa và rất thích hợp cho chó trưởng thành không thích hạt khô cứng. • Phù hợp cho: Chó trưởng thành, chó lớn răng yếu hoặc kén ăn. • Điểm nổi bật: Kết cấu mềm dễ nhai, hương vị cừu kích thích vị giác tự nhiên. • Cách dùng & bảo quản: Có thể dùng làm bữa chính hằng ngày; bảo quản túi kín tránh bị khô hạt.', 'tainguyen/images/products/09.jpg'),
    ('SP110', 'DMSP01', 'Thức ăn hạt mềm cho chó vị thịt bò JERHIGH Meat as Meals Beef Recipe', 'Bán Hàng', 'Gói', 'Thức ăn hạt mềm hương vị thịt bò thơm ngon, tiện lợi khi dùng làm bữa chính hoặc trộn đổi vị cho cún cưng. • Phù hợp cho: Chó trưởng thành cần đổi vị hoặc kén ăn hạt khô. • Điểm nổi bật: Viên hạt mềm ẩm đậm vị thịt bò, dễ nhai và dễ hấp thu. • Cách dùng & bảo quản: Dùng trực tiếp theo khẩu phần hằng ngày; giữ kín bao bì sau khi mở.', 'tainguyen/images/products/10.jpg'),
    ('SP111', 'DMSP01', 'Thức ăn hạt cho chó Poodle mọi lứa tuổi MKB Poodle All Life Stages', 'Bán Hàng', 'Gói', 'Công thức dinh dưỡng tiện lợi dùng được cho Poodle ở nhiều giai đoạn phát triển, hỗ trợ giữ năng lượng và chăm sóc bộ lông mềm mượt. • Phù hợp cho: Chó Poodle mọi lứa tuổi. • Điểm nổi bật: Dễ dùng cho nhà nuôi nhiều bé cùng giống, hạt nhỏ vừa miệng. • Cách dùng & bảo quản: Cho ăn 2–3 bữa/ngày tùy độ tuổi; cất nơi khô ráo, tránh côn trùng.', 'tainguyen/images/products/11.jpg'),
    ('SP112', 'DMSP01', 'Thức ăn hạt cho chó Phốc Sóc mọi lứa tuổi MKB Phốc Sóc All Life Stages', 'Bán Hàng', 'Gói', 'Thức ăn hạt thiết kế phù hợp với nhu cầu dinh dưỡng hằng ngày của chó Phốc Sóc, giúp bé năng động và duy trì bộ lông bông đẹp. • Phù hợp cho: Chó Phốc Sóc mọi lứa tuổi. • Điểm nổi bật: Hạt vừa khuôn miệng nhỏ, cân bằng dinh dưỡng dễ tiêu hóa. • Cách dùng & bảo quản: Cân chỉnh lượng hạt theo cân nặng thực tế; đóng kín miệng túi sau khi mở.', 'tainguyen/images/products/12.jpg'),
    ('SP113', 'DMSP01', 'Thức ăn hạt cho chó Poodle MKB MEC Wild Taste', 'Bán Hàng', 'Gói', 'Phiên bản hạt cao cấp dòng Wild Taste của MKB, giúp bữa ăn hằng ngày của bé Poodle thêm phong phú và đậm đà hương vị. • Phù hợp cho: Chó Poodle cần đổi vị hoặc kén ăn. • Điểm nổi bật: Hương vị thơm ngon hấp dẫn, cung cấp năng lượng đầy đủ mỗi ngày. • Cách dùng & bảo quản: Dùng trực tiếp kèm nước sạch; bảo quản nơi thoáng mát, tránh ẩm mốc.', 'tainguyen/images/products/13.jpg'),
    ('SP114', 'DMSP01', 'Thức ăn hạt cho chó Samoyed mọi lứa tuổi MKB Samoyed All Life Stages', 'Bán Hàng', 'Gói', 'Dinh dưỡng thiết kế cho giống chó Samoyed năng động và sở hữu bộ lông dày, hỗ trợ duy trì thể lực tốt trong nhiều giai đoạn tuổi. • Phù hợp cho: Chó Samoyed mọi lứa tuổi. • Điểm nổi bật: Phù hợp nuôi hằng ngày, tiện lợi với nhiều kích cỡ túi tiết kiệm. • Cách dùng & bảo quản: Chia 2 bữa mỗi ngày; bảo quản túi hạt kín trên kệ cao khô ráo.', 'tainguyen/images/products/14.jpg'),
    ('SP115', 'DMSP01', 'Thức ăn hạt cho chó Shiba Inu mọi lứa tuổi MKB Shiba Inu All Life Stages', 'Bán Hàng', 'Gói', 'Bữa ăn cân đối dành riêng cho đặc thù vận động và thể trạng của chó Shiba Inu, tiện lợi dùng xuyên suốt nhiều độ tuổi. • Phù hợp cho: Chó Shiba Inu mọi lứa tuổi. • Điểm nổi bật: Dễ tiêu hóa, hỗ trợ duy trì cơ bắp săn chắc và năng lượng bền bỉ. • Cách dùng & bảo quản: Trộn dần với hạt cũ trong 5–7 ngày khi đổi thức ăn; bảo quản nơi mát.', 'tainguyen/images/products/15.jpg'),
    ('SP116', 'DMSP01', 'Thức ăn hạt cho chó Golden Retriever mọi lứa tuổi MKB Golden Retriever All Life Stages', 'Bán Hàng', 'Gói', 'Công thức hỗ trợ dinh dưỡng cân bằng cho giống chó Golden Retriever vui nhộn, thích hợp dùng hằng ngày cho nhiều lứa tuổi. • Phù hợp cho: Chó Golden Retriever mọi lứa tuổi. • Điểm nổi bật: Đáp ứng nhu cầu năng lượng của chó cỡ lớn, hạt thơm dễ ăn. • Cách dùng & bảo quản: Chuẩn bị đủ nước uống cạnh khay ăn; đậy kín túi sau khi sử dụng.', 'tainguyen/images/products/16.jpg'),
    ('SP117', 'DMSP01', 'Pate cho chó vị thịt bò IRIS OHYAMA One Care Beef', 'Bán Hàng', 'Gói', 'Pate vị thịt bò thơm ngon, dễ ăn, có thể dùng làm bữa ăn đổi vị hoặc trộn chung với hạt khô để kích thích chó ăn ngon hơn. • Phù hợp cho: Chó mọi lứa tuổi, đặc biệt bé kén ăn hoặc thích thức ăn mềm. • Điểm nổi bật: Kết cấu ẩm mịn dễ nuốt, dễ chia khẩu phần theo hộp hoặc lốc tiết kiệm. • Cách dùng & bảo quản: Dùng ngay sau khi mở; phần dư đậy kín cất ngăn mát tủ lạnh và dùng trong 24–48 giờ.', 'tainguyen/images/products/17.jpg'),
    ('SP118', 'DMSP01', 'Pate cho chó nước sốt vị thịt bò PEDIGREE Pouch Beef', 'Bán Hàng', 'Gói', 'Pate dạng túi nhỏ gọn giàu nước sốt thịt bò, giúp bổ sung độ ẩm và tăng hương vị hấp dẫn cho từng bữa ăn của cún. • Phù hợp cho: Chó trưởng thành và chó kén hạt khô. • Điểm nổi bật: Gói lẻ tiện mang theo khi đi chơi, dễ xé và trộn chung hạt. • Cách dùng & bảo quản: Đổ ra bát sạch cho ăn trực tiếp; bảo quản gói chưa mở nơi khô ráo, thoáng mát.', 'tainguyen/images/products/18.jpg'),
    ('SP119', 'DMSP01', 'Súp thưởng hỗ trợ tiêu hóa cho chó INABA Wang Gastrointestinal', 'Bán Hàng', 'Gói', 'Món súp thưởng thơm ngon giúp bạn tương tác, huấn luyện hoặc làm phần thưởng nhẹ nhàng cho bé cún mỗi ngày. • Phù hợp cho: Chó cần món thưởng mềm, dễ ăn, hỗ trợ tiêu hóa. • Điểm nổi bật: Dạng súp dễ liếm, tiện bón tay hoặc rưới lên thức ăn khô. • Cách dùng & bảo quản: Dùng làm thức ăn bổ sung (không thay bữa chính); giữ lạnh nếu còn dư sau khi mở.', 'tainguyen/images/products/19.jpg'),
    ('SP120', 'DMSP01', 'Sữa bột dê dinh dưỡng cho chó BBN Goat''s Milk New Zealand', 'Bán Hàng', 'Gói', 'Sữa bột dê dễ hòa tan, thích hợp bổ sung dưỡng chất và năng lượng cho chó con, chó mẹ đang nuôi con hoặc chó mới ốm dậy. • Phù hợp cho: Chó con, chó đang phục hồi sức khỏe hoặc cần bổ sung sữa. • Điểm nổi bật: Nguồn sữa dê dịu nhẹ, dễ uống và thơm béo tự nhiên. • Cách dùng & bảo quản: Pha với nước ấm vừa phải và kiểm tra nhiệt độ trước khi cho uống; đậy kín nắp hộp.', 'tainguyen/images/products/20.jpg'),
    ('SP121', 'DMSP01', 'Thức ăn hạt cho mèo con ROYAL CANIN Kitten', 'Bán Hàng', 'Gói', 'Dinh dưỡng đầy đủ cho mèo con trong giai đoạn phát triển nhanh, hỗ trợ hệ tiêu hóa còn non và tăng cường năng lượng vui chơi. • Phù hợp cho: Mèo con đang lớn. • Điểm nổi bật: Viên hạt nhỏ dễ nhai, hương vị thơm hấp dẫn giúp bé ăn đều bữa. • Cách dùng & bảo quản: Cho ăn nhiều bữa nhỏ trong ngày kèm nước sạch; kéo kín túi sau khi lấy hạt.', 'tainguyen/images/products/cat-01.jpg'),
    ('SP122', 'DMSP01', 'Thức ăn hạt cho mèo mẹ và mèo con ROYAL CANIN Mother & Babycat', 'Bán Hàng', 'Gói', 'Công thức dịu nhẹ đáp ứng đồng thời nhu cầu dinh dưỡng cao của mèo mẹ và hỗ trợ mèo con chuyển dần sang thức ăn hạt. • Phù hợp cho: Mèo mẹ mang thai/cho con bú và mèo con mới tập ăn. • Điểm nổi bật: Hạt siêu nhỏ dễ làm mềm bằng nước ấm, dễ tiêu hóa. • Cách dùng & bảo quản: Ngâm mềm hạt nếu bé còn nhỏ; bảo quản bao bì kín nơi thoáng mát.', 'tainguyen/images/products/cat-02.jpg'),
    ('SP123', 'DMSP01', 'Thức ăn hạt cho mèo nuôi trong nhà ROYAL CANIN Indoor 27', 'Bán Hàng', 'Gói', 'Thiết kế riêng cho mèo ít vận động nuôi kín trong nhà, giúp duy trì cân nặng hợp lý và hỗ trợ tiêu hóa khỏe mạnh. • Phù hợp cho: Mèo trưởng thành sống trong nhà. • Điểm nổi bật: Dinh dưỡng cân đối giúp kiểm soát năng lượng và hạn chế mùi khó chịu khi đi vệ sinh. • Cách dùng & bảo quản: Chia khẩu phần cố định hằng ngày; luôn đặt nước sạch ở khu vực yên tĩnh.', 'tainguyen/images/products/cat-03.jpg'),
    ('SP124', 'DMSP01', 'Thức ăn hạt cho mèo trưởng thành ROYAL CANIN Regular Fit 32', 'Bán Hàng', 'Gói', 'Dòng hạt tiêu chuẩn dễ dùng cho mèo trưởng thành có mức độ vận động trung bình, giúp duy trì thể trạng khỏe mạnh lâu dài. • Phù hợp cho: Mèo trưởng thành mọi giống. • Điểm nổi bật: Công thức cân bằng dưỡng chất hằng ngày, có nhiều cỡ túi linh hoạt. • Cách dùng & bảo quản: Cho ăn khô trực tiếp hoặc trộn thêm pate; đậy kín túi tránh ẩm.', 'tainguyen/images/products/cat-04.jpg'),
    ('SP125', 'DMSP01', 'Thức ăn hạt giảm búi lông cho mèo ROYAL CANIN Hairball Care', 'Bán Hàng', 'Gói', 'Phù hợp với những bé mèo thường xuyên liếm lông, giúp hỗ trợ đào thải lông nuốt phải qua đường tiêu hóa một cách tự nhiên. • Phù hợp cho: Mèo trưởng thành hay bị búi lông, đặc biệt mèo lông dài. • Điểm nổi bật: Bổ sung chất xơ hỗ trợ tiêu hóa và kiểm soát hình thành búi lông. • Cách dùng & bảo quản: Kết hợp chải lông đều đặn và cho uống đủ nước; bảo quản túi kín khí.', 'tainguyen/images/products/cat-05.jpg'),
    ('SP126', 'DMSP01', 'Thức ăn hạt cho mèo Anh lông ngắn trưởng thành ROYAL CANIN British Shorthair Adult', 'Bán Hàng', 'Gói', 'Công thức chuyên biệt phù hợp với khung xương chắc và dáng mặt tròn đặc trưng của mèo Anh lông ngắn trưởng thành. • Phù hợp cho: Mèo Anh lông ngắn (ALN) trưởng thành. • Điểm nổi bật: Thiết kế hạt đặc trưng dễ ngoạm nhai, hỗ trợ duy trì cơ bắp và bộ lông dày. • Cách dùng & bảo quản: Theo dõi cân nặng để chỉnh lượng hạt phù hợp; cất nơi khô ráo.', 'tainguyen/images/products/cat-06.jpg'),
    ('SP127', 'DMSP01', 'Thức ăn hạt cho mèo Anh lông ngắn con ROYAL CANIN British Shorthair Kitten', 'Bán Hàng', 'Gói', 'Cung cấp nền tảng dinh dưỡng vững chắc cho mèo Anh lông ngắn con trong giai đoạn tăng trưởng xương và cơ bắp mạnh mẽ. • Phù hợp cho: Mèo Anh lông ngắn con. • Điểm nổi bật: Hạt nhỏ phù hợp khuôn miệng mèo con ALN, hỗ trợ tiêu hóa tốt. • Cách dùng & bảo quản: Chia nhiều bữa nhỏ trong ngày; đóng kín miệng túi sau mỗi lần dùng.', 'tainguyen/images/products/cat-07.jpg'),
    ('SP128', 'DMSP01', 'Thức ăn hạt dưỡng đẹp lông cho mèo ROYAL CANIN Hair & Skin', 'Bán Hàng', 'Gói', 'Lựa chọn phù hợp cho mèo cần cải thiện độ bóng mượt của bộ lông và duy trì làn da khỏe mạnh từ bên trong. • Phù hợp cho: Mèo trưởng thành lông xỉn, rụng nhiều hoặc da nhạy cảm. • Điểm nổi bật: Dưỡng chất tập trung chăm sóc da và lông óng mượt. • Cách dùng & bảo quản: Duy trì dùng đều đặn mỗi ngày; bảo quản tránh ánh nắng và độ ẩm cao.', 'tainguyen/images/products/cat-08.jpg'),
    ('SP129', 'DMSP01', 'Thức ăn hạt cho mèo trưởng thành CATIDEA Fairy Chef Adult Nutrition', 'Bán Hàng', 'Gói', 'Bữa ăn hằng ngày thơm ngon từ CATIDEA với nhiều kích cỡ túi tiết kiệm, đáp ứng tốt nhu cầu năng lượng cho mèo trưởng thành. • Phù hợp cho: Mèo trưởng thành mọi giống. • Điểm nổi bật: Hạt giòn dễ ăn, thuận tiện chọn size nhỏ dùng thử hoặc bao lớn tiết kiệm. • Cách dùng & bảo quản: Đổi hạt từ từ trong 5–7 ngày đầu; bảo quản thùng kín hoặc túi zip.', 'tainguyen/images/products/cat-09.jpg'),
    ('SP130', 'DMSP01', 'Thức ăn hạt cho mèo Anh lông ngắn CATIDEA Fairy Chef British Shorthair', 'Bán Hàng', 'Gói', 'Thiết kế dành riêng cho thể trạng mũm mĩm và bộ lông dày đặc trưng của mèo Anh lông ngắn, dễ ăn hằng ngày. • Phù hợp cho: Mèo Anh lông ngắn (ALN). • Điểm nổi bật: Cân bằng dinh dưỡng hỗ trợ lông mượt và duy trì vóc dáng ổn định. • Cách dùng & bảo quản: Luôn đặt sẵn nước sạch cạnh bát ăn; bảo quản túi nơi thoáng mát.', 'tainguyen/images/products/cat-10.jpg'),
    ('SP131', 'DMSP01', 'Thức ăn hạt loại bỏ búi lông cho mèo ZENITH Cat Hairball', 'Bán Hàng', 'Gói', 'Dòng hạt tiện lợi hỗ trợ tiêu hóa và giảm tình trạng tích tụ búi lông ở mèo nuôi trong nhà, dễ ăn mỗi ngày. • Phù hợp cho: Mèo trưởng thành hay liếm lông hoặc rụng lông nhiều. • Điểm nổi bật: Hỗ trợ đường tiêu hóa thông thoáng, hương vị dễ chịu. • Cách dùng & bảo quản: Cho ăn theo cân nặng, khuyến khích mèo uống đủ nước; đóng kín túi sau khi mở.', 'tainguyen/images/products/cat-11.jpg'),
    ('SP132', 'DMSP01', 'Thức ăn hạt vị gà cho mèo trưởng thành PURINA PRO PLAN Adult Chicken Formula', 'Bán Hàng', 'Gói', 'Thức ăn hạt khô giàu hương vị thịt gà từ PURINA PRO PLAN, giúp bữa ăn hằng ngày cân bằng và hấp dẫn hơn cho mèo cưng. • Phù hợp cho: Mèo trưởng thành. • Điểm nổi bật: Đạm thịt gà dễ tiêu hóa, công thức dinh dưỡng ổn định cho dùng lâu dài. • Cách dùng & bảo quản: Chia 2 bữa/ngày và kết hợp nước sạch; cất nơi khô ráo tránh ẩm.', 'tainguyen/images/products/cat-12.jpg'),
    ('SP133', 'DMSP01', 'Thức ăn hạt hữu cơ cho mèo con NATURAL CORE Bene Kitten Multi Protein', 'Bán Hàng', 'Gói', 'Dòng hạt hướng tới thành phần đa đạm và nguyên liệu hữu cơ từ Hàn Quốc, hỗ trợ mèo con phát triển lành mạnh. • Phù hợp cho: Mèo con cần chế độ ăn dịu nhẹ, đa nguồn đạm. • Điểm nổi bật: Công thức hữu cơ thân thiện với hệ tiêu hóa còn non. • Cách dùng & bảo quản: Dùng trực tiếp hoặc ngâm mềm nhẹ cho bé nhỏ tuổi; đóng kín bao bì.', 'tainguyen/images/products/cat-13.jpg'),
    ('SP134', 'DMSP01', 'Pate cho mèo vị cá ngừ nguyên chất CAT SEA FISH Pure Tuna Meat', 'Bán Hàng', 'Gói', 'Pate giàu hương vị cá ngừ giúp bổ sung độ ẩm tự nhiên trong khẩu phần hằng ngày, rất hợp để trộn hạt hoặc đổi vị. • Phù hợp cho: Mèo trưởng thành và mèo kén ăn hoặc ít uống nước. • Điểm nổi bật: Vị cá ngừ hấp dẫn, có lựa chọn lon lẻ hoặc lốc tiết kiệm. • Cách dùng & bảo quản: Dùng ngay sau khi khui nắp; bảo quản lạnh phần còn dư tối đa 24–48 giờ.', 'tainguyen/images/products/cat-14.jpg'),
    ('SP135', 'DMSP01', 'Pate cho mèo nước sốt vị cá ngừ WHISKAS Tuna Flavour Sauce', 'Bán Hàng', 'Gói', 'Pate dạng gói tiện dụng với phần nước sốt vị cá ngừ béo thơm, kích thích vị giác và hỗ trợ bổ sung nước cho mèo. • Phù hợp cho: Mèo trưởng thành mọi giống. • Điểm nổi bật: Dễ bảo quản, vừa khẩu phần một bữa ăn nhẹ hoặc trộn hạt. • Cách dùng & bảo quản: Xé gói đổ ra bát sạch; phần chưa dùng hết bảo quản ngăn mát.', 'tainguyen/images/products/cat-15.jpg'),
    ('SP136', 'DMSP01', 'Pate cho mèo mẹ và mèo con CATIDEA Mother & Baby Cat', 'Bán Hàng', 'Gói', 'Kết cấu mềm mịn dễ liếm giúp mèo con tập ăn thuận lợi và bổ sung thêm năng lượng thơm ngon cho mèo mẹ. • Phù hợp cho: Mèo con mới tập ăn và mèo mẹ đang nuôi con. • Điểm nổi bật: Mềm mượt dễ tiêu, hương vị dễ chịu cho hệ tiêu hóa nhạy cảm. • Cách dùng & bảo quản: Cho ăn lượng nhỏ vừa sức; bảo quản nơi thoáng mát trước khi mở.', 'tainguyen/images/products/cat-16.jpg'),
    ('SP137', 'DMSP01', 'Pate cho mèo vị cá ngừ và cá chạch trắng CIAO Tuna & Whitebait', 'Bán Hàng', 'Gói', 'Sự kết hợp giữa cá ngừ và cá chạch trắng tạo nên hương vị đậm đà kiểu Nhật, dễ dàng chinh phục cả những bé mèo khó tính. • Phù hợp cho: Mèo mọi giống thích vị cá biển. • Điểm nổi bật: Giá dễ thử, tiện dùng làm món phụ hoặc trộn hạt khô. • Cách dùng & bảo quản: Phục vụ ở nhiệt độ phòng; phần thừa đậy kín để tủ lạnh.', 'tainguyen/images/products/cat-17.jpg'),
    ('SP138', 'DMSP01', 'Pate cho mèo vị thịt gà và cá ngừ CIAO Chicken & Tuna', 'Bán Hàng', 'Gói', 'Kết hợp hài hòa hai nguồn vị quen thuộc là thịt gà và cá ngừ, giúp đổi bữa ngon miệng và tăng độ ẩm cho mèo. • Phù hợp cho: Mèo trưởng thành và mèo kén ăn. • Điểm nổi bật: Thơm béo tự nhiên, dễ trộn chung với thức ăn hạt hằng ngày. • Cách dùng & bảo quản: Cho ăn trực tiếp; bảo quản mát sau khi mở nắp.', 'tainguyen/images/products/cat-18.jpg'),
    ('SP139', 'DMSP01', 'Súp thưởng cho mèo vị cá bào Nhật CIAO Bonito', 'Bán Hàng', 'Gói', 'Món súp thưởng quốc dân cực kỳ được mèo yêu thích, tiện bón trực tiếp để gắn kết với bé hoặc dụ bé uống thuốc, cắt móng. • Phù hợp cho: Mèo thích ăn vặt, dùng khi huấn luyện hoặc chăm sóc. • Điểm nổi bật: Quy cách túi 4 thanh tiện lợi, vị cá bào thơm đặc trưng. • Cách dùng & bảo quản: Chỉ dùng làm bữa phụ/thưởng; cất nơi thoáng mát tránh nắng.', 'tainguyen/images/products/cat-19.jpg'),
    ('SP140', 'DMSP01', 'Bánh thưởng nhân kem vị bò cho mèo GIMCAT Nutri Pockets Beef Treats', 'Bán Hàng', 'Gói', 'Bánh thưởng vỏ giòn nhân kem vị bò béo thơm, giúp bé vui vẻ khi tập phản xạ và hỗ trợ bổ sung vitamin cùng taurine. • Phù hợp cho: Mèo trưởng thành làm món ăn vặt thưởng mỗi ngày. • Điểm nổi bật: Kết cấu giòn ngoài mềm trong, bổ sung vitamin & taurine. • Cách dùng & bảo quản: Cho ăn vài viên mỗi ngày như phần thưởng; kéo kín túi sau khi mở.', 'tainguyen/images/products/cat-20.jpg'),
    ('SP141', 'DMSP05', 'Đĩa bay ném bắt cho chó BOBO Pet Frisbee', 'Bán Hàng', 'Cái', 'Món đồ chơi năng động lý tưởng cho những buổi chạy nhảy ở sân vườn hoặc công viên, giúp chó giải tỏa năng lượng hiệu quả. • Phù hợp cho: Chó thích vận động ngoài trời và trò chơi ném – bắt. • Điểm nổi bật: Thiết kế nhẹ dễ bay và dễ ngoạm, khuyến khích bé chạy nhảy cùng chủ. • Cách dùng & bảo quản: Rửa sạch và lau khô sau khi chơi ngoài trời; quan sát bé khi sử dụng.', 'tainguyen/images/products/21.jpg'),
    ('SP142', 'DMSP05', 'Tạ gặm cao su có chuông cho chó PAW Rubber Jingle Dumbbell', 'Bán Hàng', 'Cái', 'Đồ chơi hình tạ cầm gọn gàng kèm chuông leng keng vui tai, giúp hạn chế thói quen cắn phá đồ đạc trong nhà. • Phù hợp cho: Chó thích gặm nhai hoặc đang ngứa răng. • Điểm nổi bật: Bề mặt cao su có gai mềm massage nướu, âm thanh thu hút sự chú ý. • Cách dùng & bảo quản: Vệ sinh bằng nước sạch định kỳ; thay mới nếu sản phẩm bị rách hỏng.', 'tainguyen/images/products/22.jpg'),
    ('SP143', 'DMSP05', 'Bóng nhựa có chuông cho chó mèo BOBO', 'Bán Hàng', 'Cái', 'Quả bóng nhỏ nhẹ có chuông bên trong lăn lách cách giúp đánh thức bản năng đuổi bắt và giữ bé chơi ngoan một mình. • Phù hợp cho: Cả chó nhỏ và mèo nuôi trong nhà. • Điểm nổi bật: Dùng chung tiện lợi, màu sắc nổi bật và có tiếng chuông vui tai. • Cách dùng & bảo quản: Kiểm tra thường xuyên để tránh rơi vỡ chi tiết nhỏ; lau sạch định kỳ.', 'tainguyen/images/products/23.jpg'),
    ('SP144', 'DMSP05', 'Bóng dây thừng gặm chơi cho chó mèo BOBO', 'Bán Hàng', 'Cái', 'Món đồ chơi nhỏ gọn giá mềm từ dây thừng bện chắc chắn, giúp thú cưng giải tỏa căng thẳng và bớt cắn đồ trong nhà. • Phù hợp cho: Chó cỡ nhỏ và mèo thích vờn, gặm. • Điểm nổi bật: Chất liệu dây thừng mềm dai, dễ mang theo và dễ vờn bắt. • Cách dùng & bảo quản: Giặt tay và phơi khô hoàn toàn sau khi bám bẩn; thay khi tưa nhiều.', 'tainguyen/images/products/24.jpg'),
    ('SP145', 'DMSP05', 'Dây thừng đan chéo chơi kéo co cho chó BOBO', 'Bán Hàng', 'Cái', 'Thiết kế dây thừng đan chắc tay, lý tưởng cho các trò kéo co tương tác giữa chủ và cún cưng hoặc cho bé tự gặm nhai. • Phù hợp cho: Chó nhỏ đến lớn tùy kích cỡ lựa chọn. • Điểm nổi bật: Có 3 size rõ ràng (Nhỏ / Vừa / Lớn) giúp chọn đúng lực cắn của bé. • Cách dùng & bảo quản: Vệ sinh bằng nước sạch và phơi nắng ráo; cất gọn khi kết thúc giờ chơi.', 'tainguyen/images/products/25.jpg'),
    ('SP146', 'DMSP05', 'Đồ chơi dây thừng hình thỏ cho chó mèo BOBO', 'Bán Hàng', 'Cái', 'Tạo hình chú thỏ ngộ nghĩnh kết hợp dây thừng bền dẻo, vừa làm đồ chơi gặm vừa giúp bé giảm nhàm chán khi ở nhà một mình. • Phù hợp cho: Cả chó nhỏ và mèo. • Điểm nổi bật: Kiểu dáng dễ thương, chất liệu dây thừng thân thiện để vờn và gặm. • Cách dùng & bảo quản: Giặt nhẹ bằng tay và phơi khô; theo dõi bé trong lúc chơi.', 'tainguyen/images/products/26.jpg'),
    ('SP147', 'DMSP05', 'Đồ chơi hình con gà cho chó mèo PAW', 'Bán Hàng', 'Cái', 'Thiết kế hình con gà ngộ nghĩnh giúp khơi gợi sự tò mò và khuyến khích bé vận động vui vẻ mỗi ngày. • Phù hợp cho: Chó và mèo mọi độ tuổi thích đồ chơi tương tác. • Điểm nổi bật: Nhỏ gọn, dễ cầm nắm để ném bắt hoặc cho bé tự vờn. • Cách dùng & bảo quản: Lau sạch bề mặt sau khi sử dụng; cất nơi khô thoáng.', 'tainguyen/images/products/27.jpg'),
    ('SP148', 'DMSP05', 'Thú bông chút chít hình thú cho chó mèo ELITE', 'Bán Hàng', 'Cái', 'Thú bông êm ái tích hợp tiếng kêu chút chít vui tai, vừa làm bạn ôm ngủ vừa tạo hứng thú khi chơi đuổi bắt. • Phù hợp cho: Chó nhỏ và mèo thích ôm hoặc gặm nhẹ. • Điểm nổi bật: Vải mềm dễ chịu, âm thanh chút chít tạo sự thích thú tự nhiên. • Cách dùng & bảo quản: Giặt nhẹ và phơi khô kỹ; kiểm tra đường may định kỳ.', 'tainguyen/images/products/28.jpg'),
    ('SP149', 'DMSP05', 'Thú bông chút chít ông già Noel cho chó mèo ELITE', 'Bán Hàng', 'Cái', 'Phiên bản thú bông chủ đề lễ hội nổi bật, vừa làm đồ chơi giải trí hằng ngày vừa cực xinh để chụp ảnh cùng bé. • Phù hợp cho: Cả chó và mèo nuôi trong nhà. • Điểm nổi bật: Vải mềm mại kèm tiếng kêu chút chít vui nhộn, thiết kế bắt mắt. • Cách dùng & bảo quản: Tránh ngâm nước nóng lâu, phơi khô ráo sau khi vệ sinh.', 'tainguyen/images/products/29.jpg'),
    ('SP150', 'DMSP05', 'Thú bông chút chít hình tuần lộc cho chó mèo ELITE', 'Bán Hàng', 'Cái', 'Đồ chơi thú bông tuần lộc xinh xắn cho bé thỏa sức ôm, vờn hoặc chơi tương tác cùng chủ trong mùa lễ hội và quanh năm. • Phù hợp cho: Cả chó và mèo. • Điểm nổi bật: Chất vải mềm êm, có tiếng kêu chút chít kích thích bé chơi lâu hơn. • Cách dùng & bảo quản: Vệ sinh nhẹ nhàng và kiểm tra nếu bị rách chỉ.', 'tainguyen/images/products/30.jpg'),
    ('SP151', 'DMSP05', 'Vòng tròn lăn bóng tương tác cho mèo PAW Happy Pet Circle', 'Bán Hàng', 'Cái', 'Đồ chơi đường ray vòng tròn giúp mèo tự đẩy bóng chạy liên tục, cực kỳ hữu ích để bé vận động khi ở nhà một mình. • Phù hợp cho: Mèo mọi lứa tuổi nuôi trong nhà. • Điểm nổi bật: Bóng lăn mượt trong rãnh, không bị thất lạc dưới gầm tủ. • Cách dùng & bảo quản: Đặt trên mặt phẳng sạch, lau bụi và lông mèo bám rãnh định kỳ.', 'tainguyen/images/products/cat-21.jpg'),
    ('SP152', 'DMSP05', 'Đồ chơi tương tác cho mèo BOBO BO4804', 'Bán Hàng', 'Cái', 'Thiết kế gọn nhẹ kích thích phản xạ vờn bắt và sự nhanh nhẹn của mèo cưng trong sinh hoạt hằng ngày. • Phù hợp cho: Mèo nuôi trong nhà cần thêm giờ vận động. • Điểm nổi bật: Dễ đặt trong phòng khách, giúp bé giảm stress và ngủ ngon hơn. • Cách dùng & bảo quản: Lau sạch bằng khăn ẩm và cất nơi khô ráo sau khi chơi.', 'tainguyen/images/products/cat-22.jpg'),
    ('SP153', 'DMSP05', 'Đồ chơi dây thừng hình vịt cho chó mèo BOBO', 'Bán Hàng', 'Cái', 'Thiết kế hình chú vịt vui mắt bện từ dây thừng bền mềm, thích hợp để vờn bắt hoặc gặm giải tỏa năng lượng. • Phù hợp cho: Cả chó nhỏ và mèo. • Điểm nổi bật: Dùng chung tiện lợi, dễ giặt và tạo hứng thú cho thú cưng. • Cách dùng & bảo quản: Giặt sạch bằng tay khi bám bẩn và phơi khô hoàn toàn.', 'tainguyen/images/products/cat-23.jpg');

INSERT INTO Phien_Ban_SP (Ma_SKU,Ma_SP,Ten_Phan_Loai,Gia_Ban,Gia_Von_Tham_Chieu) VALUES
    ('SKU1011', 'SP101', 'Nhỏ (800g)', 225000, 168750),
    ('SKU1012', 'SP101', 'Vừa (2kg)', 520000, 390000),
    ('SKU1013', 'SP101', 'Lớn (8kg)', 1650000, 1237500),
    ('SKU1021', 'SP102', 'Nhỏ (500g)', 185000, 138750),
    ('SKU1022', 'SP102', 'Vừa (1kg)', 310000, 232500),
    ('SKU1023', 'SP102', 'Lớn (1.5kg)', 465000, 348750),
    ('SKU1031', 'SP103', 'Nhỏ (500g)', 155000, 116250),
    ('SKU1032', 'SP103', 'Vừa (1kg)', 275000, 206250),
    ('SKU1033', 'SP103', 'Lớn (1.5kg)', 405000, 303750),
    ('SKU1041', 'SP104', 'Nhỏ (800g)', 185000, 138750),
    ('SKU1042', 'SP104', 'Vừa (2kg)', 430000, 322500),
    ('SKU1043', 'SP104', 'Lớn (8kg)', 1370000, 1027500),
    ('SKU1051', 'SP105', 'Nhỏ (1kg)', 180000, 135000),
    ('SKU1052', 'SP105', 'Vừa (4kg)', 650000, 487500),
    ('SKU1053', 'SP105', 'Lớn (10kg)', 1440000, 1080000),
    ('SKU1061', 'SP106', 'Nhỏ (1kg)', 180000, 135000),
    ('SKU1062', 'SP106', 'Vừa (4kg)', 640000, 480000),
    ('SKU1063', 'SP106', 'Lớn (10kg)', 1390000, 1042500),
    ('SKU1071', 'SP107', 'Nhỏ (1kg)', 225000, 168750),
    ('SKU1072', 'SP107', 'Vừa (4kg)', 780000, 585000),
    ('SKU1073', 'SP107', 'Lớn (10kg)', 1760000, 1320000),
    ('SKU1081', 'SP108', 'Nhỏ (1.2kg)', 240000, 180000),
    ('SKU1082', 'SP108', 'Vừa (2kg)', 395000, 296250),
    ('SKU1083', 'SP108', 'Lớn (3kg)', 570000, 427500),
    ('SKU1091', 'SP109', 'Nhỏ (1.2kg)', 240000, 180000),
    ('SKU1092', 'SP109', 'Vừa (2kg)', 395000, 296250),
    ('SKU1093', 'SP109', 'Lớn (3kg)', 570000, 427500),
    ('SKU1101', 'SP110', 'Tiêu chuẩn (1 túi)', 275000, 206250),
    ('SKU1111', 'SP111', 'Nhỏ (1.5kg)', 315000, 236250),
    ('SKU1112', 'SP111', 'Vừa (3kg)', 595000, 446250),
    ('SKU1113', 'SP111', 'Lớn (15kg)', 2450000, 1837500),
    ('SKU1121', 'SP112', 'Nhỏ (1.5kg)', 315000, 236250),
    ('SKU1122', 'SP112', 'Vừa (2.2kg)', 455000, 341250),
    ('SKU1123', 'SP112', 'Lớn (3kg)', 595000, 446250),
    ('SKU1131', 'SP113', 'Tiêu chuẩn (1 túi)', 265000, 198750),
    ('SKU1141', 'SP114', 'Nhỏ (1.5kg)', 280000, 210000),
    ('SKU1142', 'SP114', 'Vừa (3kg)', 540000, 405000),
    ('SKU1143', 'SP114', 'Lớn (15kg)', 2150000, 1612500),
    ('SKU1151', 'SP115', 'Nhỏ (1.5kg)', 310000, 232500),
    ('SKU1152', 'SP115', 'Vừa (3kg)', 590000, 442500),
    ('SKU1153', 'SP115', 'Lớn (6kg)', 1120000, 840000),
    ('SKU1161', 'SP116', 'Nhỏ (1.5kg)', 315000, 236250),
    ('SKU1162', 'SP116', 'Vừa (2.2kg)', 455000, 341250),
    ('SKU1163', 'SP116', 'Lớn (3kg)', 595000, 446250),
    ('SKU1171', 'SP117', 'Nhỏ (1 hộp)', 35000, 26250),
    ('SKU1172', 'SP117', 'Vừa (Lốc 3 hộp)', 105000, 78750),
    ('SKU1173', 'SP117', 'Lớn (Lốc 7 hộp)', 245000, 183750),
    ('SKU1181', 'SP118', 'Tiêu chuẩn (1 gói)', 25000, 18750),
    ('SKU1191', 'SP119', 'Tiêu chuẩn (1 túi)', 40000, 30000),
    ('SKU1201', 'SP120', 'Tiêu chuẩn (1 hộp)', 320000, 240000),
    ('SKU1211', 'SP121', 'Nhỏ (400g)', 130000, 97500),
    ('SKU1212', 'SP121', 'Vừa (2kg)', 540000, 405000),
    ('SKU1213', 'SP121', 'Lớn (10kg)', 2120000, 1590000),
    ('SKU1221', 'SP122', 'Nhỏ (400g)', 130000, 97500),
    ('SKU1222', 'SP122', 'Vừa (1kg)', 295000, 221250),
    ('SKU1223', 'SP122', 'Lớn (2kg)', 545000, 408750),
    ('SKU1231', 'SP123', 'Nhỏ (400g)', 125000, 93750),
    ('SKU1232', 'SP123', 'Vừa (2kg)', 520000, 390000),
    ('SKU1233', 'SP123', 'Lớn (10kg)', 2245000, 1683750),
    ('SKU1241', 'SP124', 'Nhỏ (400g)', 115000, 86250),
    ('SKU1242', 'SP124', 'Vừa (2kg)', 485000, 363750),
    ('SKU1243', 'SP124', 'Lớn (10kg)', 2060000, 1545000),
    ('SKU1251', 'SP125', 'Nhỏ (400g)', 140000, 105000),
    ('SKU1252', 'SP125', 'Vừa (1kg)', 315000, 236250),
    ('SKU1253', 'SP125', 'Lớn (2kg)', 580000, 435000),
    ('SKU1261', 'SP126', 'Nhỏ (400g)', 145000, 108750),
    ('SKU1262', 'SP126', 'Vừa (1kg)', 320000, 240000),
    ('SKU1263', 'SP126', 'Lớn (2kg)', 560000, 420000),
    ('SKU1271', 'SP127', 'Nhỏ (400g)', 150000, 112500),
    ('SKU1272', 'SP127', 'Vừa (1kg)', 340000, 255000),
    ('SKU1273', 'SP127', 'Lớn (2kg)', 615000, 461250),
    ('SKU1281', 'SP128', 'Nhỏ (400g)', 140000, 105000),
    ('SKU1282', 'SP128', 'Vừa (1kg)', 315000, 236250),
    ('SKU1283', 'SP128', 'Lớn (2kg)', 580000, 435000),
    ('SKU1291', 'SP129', 'Nhỏ (1.5kg)', 280000, 210000),
    ('SKU1292', 'SP129', 'Vừa (3kg)', 540000, 405000),
    ('SKU1293', 'SP129', 'Lớn (15kg)', 2200000, 1650000),
    ('SKU1301', 'SP130', 'Nhỏ (1.5kg)', 315000, 236250),
    ('SKU1302', 'SP130', 'Vừa (3kg)', 595000, 446250),
    ('SKU1303', 'SP130', 'Lớn (15kg)', 2450000, 1837500),
    ('SKU1311', 'SP131', 'Tiêu chuẩn (1 túi)', 260000, 195000),
    ('SKU1321', 'SP132', 'Tiêu chuẩn (1 túi)', 400000, 300000),
    ('SKU1331', 'SP133', 'Tiêu chuẩn (1 túi)', 320000, 240000),
    ('SKU1341', 'SP134', 'Nhỏ (1 lon)', 30000, 22500),
    ('SKU1342', 'SP134', 'Vừa (Lốc 3 lon)', 90000, 67500),
    ('SKU1343', 'SP134', 'Lớn (Lốc 6 lon)', 180000, 135000),
    ('SKU1351', 'SP135', 'Tiêu chuẩn (1 gói)', 25000, 18750),
    ('SKU1361', 'SP136', 'Tiêu chuẩn (1 gói)', 30000, 22500),
    ('SKU1371', 'SP137', 'Tiêu chuẩn (1 gói)', 20000, 15000),
    ('SKU1381', 'SP138', 'Tiêu chuẩn (1 gói)', 35000, 26250),
    ('SKU1391', 'SP139', 'Tiêu chuẩn (Túi 4 thanh)', 40000, 30000),
    ('SKU1401', 'SP140', 'Tiêu chuẩn (1 gói)', 75000, 56250),
    ('SKU1411', 'SP141', 'Tiêu chuẩn (1 cái)', 110000, 60500),
    ('SKU1421', 'SP142', 'Tiêu chuẩn (1 cái)', 95000, 52250),
    ('SKU1431', 'SP143', 'Tiêu chuẩn (1 cái)', 45000, 24750),
    ('SKU1441', 'SP144', 'Tiêu chuẩn (1 cái)', 30000, 16500),
    ('SKU1451', 'SP145', 'Nhỏ (20cm)', 55000, 30250),
    ('SKU1452', 'SP145', 'Vừa (28cm)', 65000, 35750),
    ('SKU1453', 'SP145', 'Lớn (35cm)', 75000, 41250),
    ('SKU1461', 'SP146', 'Tiêu chuẩn (1 cái)', 110000, 60500),
    ('SKU1471', 'SP147', 'Tiêu chuẩn (1 cái)', 95000, 52250),
    ('SKU1481', 'SP148', 'Tiêu chuẩn (1 cái)', 85000, 46750),
    ('SKU1491', 'SP149', 'Tiêu chuẩn (1 cái)', 135000, 74250),
    ('SKU1501', 'SP150', 'Tiêu chuẩn (1 cái)', 135000, 74250),
    ('SKU1511', 'SP151', 'Tiêu chuẩn (1 bộ)', 150000, 82500),
    ('SKU1521', 'SP152', 'Tiêu chuẩn (1 bộ)', 105000, 57750),
    ('SKU1531', 'SP153', 'Tiêu chuẩn (1 cái)', 110000, 60500);

-- Ton_Kho
-- Tạo ô tồn cho toàn bộ SKU bán hàng tại mỗi kho. SKU tái dùng cho chứng từ
-- demo bắt đầu từ 0 để các phiếu nhập mẫu vẫn ghi nhận vốn đúng trình tự.
INSERT INTO Ton_Kho (Ma_Kho, Ma_SKU, SL_Ton_Thuc_Te, Dinh_Muc_Ton_Toi_Thieu, Gia_Von_Binh_Quan)
SELECT k.Ma_Kho, s.Ma_SKU,
    CASE WHEN s.Ma_SKU IN (
        'SKU1041', 'SKU1042', 'SKU1231', 'SKU1232', 'SKU1111', 'SKU1112', 'SKU1321', 'SKU1011', 'SKU1101', 'SKU1012', 'SKU1241', 'SKU1242', 'SKU1341', 'SKU1342', 'SKU1081', 'SKU1082', 'SKU1021', 'SKU1022', 'SKU1031', 'SKU1032', 'SKU1051', 'SKU1052', 'SKU1061', 'SKU1062', 'SKU1071', 'SKU1072', 'SKU1091', 'SKU1092', 'SKU1121', 'SKU1122', 'SKU1131', 'SKU1013', 'SKU1431', 'SKU1023', 'SKU1511', 'SKU1033', 'SKU1451', 'SKU1452', 'SKU1481', 'SKU1043'
    ) THEN 0 ELSE 50 END,
    5, s.Gia_Von_Tham_Chieu
FROM Kho k CROSS JOIN Phien_Ban_SP s
WHERE s.Ma_SP BETWEEN 'SP101' AND 'SP153';

INSERT INTO Ton_Kho (Ma_Kho,Ma_SKU,Dinh_Muc_Ton_Toi_Thieu,Gia_Von_Binh_Quan) VALUES
    ('K01', 'SKU211', 5, 0),
    ('K01', 'SKU221', 5, 0),
    ('K01', 'SKU231', 5, 0),
    ('K01', 'SKU241', 5, 0),
    ('K02', 'SKU211', 5, 0),
    ('K02', 'SKU221', 5, 0),
    ('K02', 'SKU231', 5, 0),
    ('K02', 'SKU241', 5, 0),
    ('K03', 'SKU211', 5, 0),
    ('K03', 'SKU221', 5, 0),
    ('K03', 'SKU231', 5, 0),
    ('K03', 'SKU241', 5, 0),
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
    ('PN01001', 'PN01', 'SKU1041', 30, 79000),
    ('PN01002', 'PN01', 'SKU1042', 20, 116000),
    ('PN01003', 'PN01', 'SKU1231', 23, 82000),
    ('PN01004', 'PN01', 'SKU1232', 26, 120000),
    ('PN01005', 'PN01', 'SKU1111', 29, 86000),
    ('PN01006', 'PN01', 'SKU1112', 32, 124000),
    ('PN01007', 'PN01', 'SKU1321', 35, 90000),
    ('PN01008', 'PN01', 'SKU1011', 38, 128000),
    ('PN01009', 'PN01', 'SKU1101', 41, 81000),
    ('PN01010', 'PN01', 'SKU1012', 44, 114000),
    ('PN01011', 'PN01', 'SKU1241', 12, 84000),
    ('PN01012', 'PN01', 'SKU1242', 15, 117000),
    ('PN01013', 'PN01', 'SKU1341', 18, 88000),
    ('PN01014', 'PN01', 'SKU1342', 21, 120000),
    ('PN01015', 'PN01', 'SKU1081', 24, 91000),
    ('PN01016', 'PN01', 'SKU1082', 27, 124000),
    ('PN01017', 'PN01', 'SKU1021', 30, 102000),
    ('PN01018', 'PN01', 'SKU1022', 33, 136000),
    ('PN01019', 'PN01', 'SKU1031', 36, 105000),
    ('PN01020', 'PN01', 'SKU1032', 39, 140000),
    ('PN01021', 'PN01', 'SKU1051', 42, 108000),
    ('PN01022', 'PN01', 'SKU1052', 45, 144000),
    ('PN01023', 'PN01', 'SKU1061', 13, 112000),
    ('PN01024', 'PN01', 'SKU1062', 16, 147000),
    ('PN01025', 'PN01', 'SKU1071', 19, 99000),
    ('PN01026', 'PN01', 'SKU1072', 22, 129000),
    ('PN01027', 'PN01', 'SKU1091', 25, 102000),
    ('PN01028', 'PN01', 'SKU1092', 28, 132000),
    ('PN01029', 'PN01', 'SKU1121', 31, 105000),
    ('PN01030', 'PN01', 'SKU1122', 34, 135000),
    ('PN01031', 'PN01', 'SKU1131', 37, 108000),
    ('PN01032', 'PN01', 'SKU1013', 40, 138000),
    ('PN01033', 'PN01', 'SKU1431', 43, 102000),
    ('PN01034', 'PN01', 'SKU1023', 46, 129000),
    ('PN01035', 'PN01', 'SKU1511', 14, 105000),
    ('PN01036', 'PN01', 'SKU1033', 17, 132000),
    ('PN01037', 'PN01', 'SKU1451', 20, 107000),
    ('PN01038', 'PN01', 'SKU1452', 23, 135000),
    ('PN01039', 'PN01', 'SKU1481', 26, 110000),
    ('PN01040', 'PN01', 'SKU1043', 29, 138000),
    ('PN01041', 'PN01', 'SKU211', 32, 144000),
    ('PN01042', 'PN01', 'SKU221', 35, 147000),
    ('PN01043', 'PN01', 'SKU231', 38, 150000),
    ('PN01044', 'PN01', 'SKU241', 41, 154000),
    ('PN02001', 'PN02', 'SKU1041', 3, 77400),
    ('PN02002', 'PN02', 'SKU1042', 25, 113700),
    ('PN02003', 'PN02', 'SKU1231', 28, 80400),
    ('PN02004', 'PN02', 'SKU1232', 31, 117600),
    ('PN02005', 'PN02', 'SKU1111', 34, 84300),
    ('PN02006', 'PN02', 'SKU1112', 37, 121500),
    ('PN02007', 'PN02', 'SKU1321', 40, 88200),
    ('PN02008', 'PN02', 'SKU1011', 43, 125400),
    ('PN02009', 'PN02', 'SKU1101', 46, 79400),
    ('PN02010', 'PN02', 'SKU1012', 14, 111700),
    ('PN02011', 'PN02', 'SKU1241', 17, 82300),
    ('PN02012', 'PN02', 'SKU1242', 20, 114700),
    ('PN02013', 'PN02', 'SKU1341', 23, 86200),
    ('PN02014', 'PN02', 'SKU1342', 26, 117600),
    ('PN02015', 'PN02', 'SKU1081', 29, 89200),
    ('PN02016', 'PN02', 'SKU1082', 32, 121500),
    ('PN02017', 'PN02', 'SKU1021', 35, 100000),
    ('PN02018', 'PN02', 'SKU1022', 38, 133300),
    ('PN02019', 'PN02', 'SKU1031', 41, 102900),
    ('PN02020', 'PN02', 'SKU1032', 44, 137200),
    ('PN02021', 'PN02', 'SKU1051', 12, 105800),
    ('PN02022', 'PN02', 'SKU1052', 15, 141100),
    ('PN02023', 'PN02', 'SKU1061', 18, 109800),
    ('PN02024', 'PN02', 'SKU1062', 21, 144100),
    ('PN02025', 'PN02', 'SKU1071', 24, 97000),
    ('PN02026', 'PN02', 'SKU1072', 27, 126400),
    ('PN02027', 'PN02', 'SKU1091', 30, 100000),
    ('PN02028', 'PN02', 'SKU1092', 33, 129400),
    ('PN02029', 'PN02', 'SKU1121', 36, 102900),
    ('PN02030', 'PN02', 'SKU1122', 39, 132300),
    ('PN02031', 'PN02', 'SKU1131', 42, 105800),
    ('PN02032', 'PN02', 'SKU1013', 45, 135200),
    ('PN02033', 'PN02', 'SKU1431', 13, 100000),
    ('PN02034', 'PN02', 'SKU1023', 16, 126400),
    ('PN02035', 'PN02', 'SKU1511', 19, 102900),
    ('PN02036', 'PN02', 'SKU1033', 22, 129400),
    ('PN02037', 'PN02', 'SKU1451', 25, 104900),
    ('PN02038', 'PN02', 'SKU1452', 28, 132300),
    ('PN02039', 'PN02', 'SKU1481', 31, 107800),
    ('PN02040', 'PN02', 'SKU1043', 34, 135200),
    ('PN02041', 'PN02', 'SKU211', 37, 141100),
    ('PN02042', 'PN02', 'SKU221', 40, 144100),
    ('PN02043', 'PN02', 'SKU231', 43, 147000),
    ('PN02044', 'PN02', 'SKU241', 46, 150900),
    ('PN03002', 'PN03', 'SKU1042', 30, 119500),
    ('PN03003', 'PN03', 'SKU1231', 33, 84500),
    ('PN03004', 'PN03', 'SKU1232', 36, 123600),
    ('PN03005', 'PN03', 'SKU1111', 39, 88600),
    ('PN03006', 'PN03', 'SKU1112', 42, 127700),
    ('PN03007', 'PN03', 'SKU1321', 45, 92700),
    ('PN03008', 'PN03', 'SKU1011', 13, 131800),
    ('PN03009', 'PN03', 'SKU1101', 16, 83400),
    ('PN03010', 'PN03', 'SKU1012', 19, 117400),
    ('PN03011', 'PN03', 'SKU1241', 22, 86500),
    ('PN03012', 'PN03', 'SKU1242', 25, 120500),
    ('PN03013', 'PN03', 'SKU1341', 28, 90600),
    ('PN03014', 'PN03', 'SKU1342', 31, 123600),
    ('PN03015', 'PN03', 'SKU1081', 34, 93700),
    ('PN03016', 'PN03', 'SKU1082', 37, 127700),
    ('PN03017', 'PN03', 'SKU1021', 40, 105100),
    ('PN03018', 'PN03', 'SKU1022', 43, 140100),
    ('PN03019', 'PN03', 'SKU1031', 46, 108200),
    ('PN03020', 'PN03', 'SKU1032', 14, 144200),
    ('PN03021', 'PN03', 'SKU1051', 17, 111200),
    ('PN03022', 'PN03', 'SKU1052', 20, 148300),
    ('PN03023', 'PN03', 'SKU1061', 23, 115400),
    ('PN03024', 'PN03', 'SKU1062', 26, 151400),
    ('PN03025', 'PN03', 'SKU1071', 29, 102000),
    ('PN03026', 'PN03', 'SKU1072', 32, 132900),
    ('PN03027', 'PN03', 'SKU1091', 35, 105100),
    ('PN03028', 'PN03', 'SKU1092', 38, 136000),
    ('PN03029', 'PN03', 'SKU1121', 41, 108200),
    ('PN03030', 'PN03', 'SKU1122', 44, 139000),
    ('PN03031', 'PN03', 'SKU1131', 12, 111200),
    ('PN03032', 'PN03', 'SKU1013', 15, 142100),
    ('PN03033', 'PN03', 'SKU1431', 18, 105100),
    ('PN03034', 'PN03', 'SKU1023', 21, 132900),
    ('PN03035', 'PN03', 'SKU1511', 24, 108200),
    ('PN03036', 'PN03', 'SKU1033', 27, 136000),
    ('PN03037', 'PN03', 'SKU1451', 30, 110200),
    ('PN03038', 'PN03', 'SKU1452', 33, 139000),
    ('PN03039', 'PN03', 'SKU1481', 36, 113300),
    ('PN03040', 'PN03', 'SKU1043', 39, 142100),
    ('PN03041', 'PN03', 'SKU211', 42, 148300),
    ('PN03042', 'PN03', 'SKU221', 45, 151400),
    ('PN03043', 'PN03', 'SKU231', 13, 154500),
    ('PN03044', 'PN03', 'SKU241', 16, 158600),
    ('PN04001', 'PN04', 'SKU1041', 15, 79800),
    ('PN04002', 'PN04', 'SKU1042', 35, 117200),
    ('PN04003', 'PN04', 'SKU1231', 38, 82800),
    ('PN04004', 'PN04', 'SKU1232', 41, 121200),
    ('PN04005', 'PN04', 'SKU1111', 44, 86900),
    ('PN04006', 'PN04', 'SKU1112', 12, 125200),
    ('PN04007', 'PN04', 'SKU1321', 15, 90900),
    ('PN04008', 'PN04', 'SKU1011', 18, 129300),
    ('PN04009', 'PN04', 'SKU1101', 21, 81800),
    ('PN04010', 'PN04', 'SKU1012', 24, 115100),
    ('PN04011', 'PN04', 'SKU1241', 27, 84800),
    ('PN04012', 'PN04', 'SKU1242', 30, 118200),
    ('PN04013', 'PN04', 'SKU1341', 33, 88900),
    ('PN04014', 'PN04', 'SKU1342', 36, 121200),
    ('PN04015', 'PN04', 'SKU1081', 39, 91900),
    ('PN04016', 'PN04', 'SKU1082', 42, 125200),
    ('PN04017', 'PN04', 'SKU1021', 45, 103000),
    ('PN04018', 'PN04', 'SKU1022', 13, 137400),
    ('PN04019', 'PN04', 'SKU1031', 16, 106000),
    ('PN04020', 'PN04', 'SKU1032', 19, 141400),
    ('PN04021', 'PN04', 'SKU1051', 22, 109100),
    ('PN04022', 'PN04', 'SKU1052', 25, 145400),
    ('PN04023', 'PN04', 'SKU1061', 28, 113100),
    ('PN04024', 'PN04', 'SKU1062', 31, 148500),
    ('PN04025', 'PN04', 'SKU1071', 34, 100000),
    ('PN04026', 'PN04', 'SKU1072', 37, 130300),
    ('PN04027', 'PN04', 'SKU1091', 40, 103000),
    ('PN04028', 'PN04', 'SKU1092', 43, 133300),
    ('PN04029', 'PN04', 'SKU1121', 46, 106000),
    ('PN04030', 'PN04', 'SKU1122', 14, 136400),
    ('PN04031', 'PN04', 'SKU1131', 17, 109100),
    ('PN04032', 'PN04', 'SKU1013', 20, 139400),
    ('PN04033', 'PN04', 'SKU1431', 23, 103000),
    ('PN04034', 'PN04', 'SKU1023', 26, 130300),
    ('PN04035', 'PN04', 'SKU1511', 29, 106000),
    ('PN04036', 'PN04', 'SKU1033', 32, 133300),
    ('PN04037', 'PN04', 'SKU1451', 35, 108100),
    ('PN04038', 'PN04', 'SKU1452', 38, 136400),
    ('PN04039', 'PN04', 'SKU1481', 41, 111100),
    ('PN04040', 'PN04', 'SKU1043', 44, 139400),
    ('PN04041', 'PN04', 'SKU211', 12, 145400),
    ('PN04042', 'PN04', 'SKU221', 15, 148500),
    ('PN04043', 'PN04', 'SKU231', 18, 151500),
    ('PN04044', 'PN04', 'SKU241', 21, 155500);
CALL sp_bien_dong_ton('K01', 'SKU1041', 30, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1042', 20, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1231', 23, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1232', 26, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1111', 29, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1112', 32, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1321', 35, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1011', 38, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1101', 41, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1012', 44, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1241', 12, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1242', 15, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1341', 18, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1342', 21, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1081', 24, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1082', 27, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1021', 30, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1022', 33, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1031', 36, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1032', 39, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1051', 42, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1052', 45, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1061', 13, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1062', 16, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1071', 19, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1072', 22, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1091', 25, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1092', 28, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1121', 31, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1122', 34, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1131', 37, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1013', 40, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1431', 43, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1023', 46, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1511', 14, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1033', 17, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1451', 20, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1452', 23, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1481', 26, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU1043', 29, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU211', 32, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU221', 35, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU231', 38, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K01', 'SKU241', 41, 0, 'RECEIPT', 'PN01', 'NV004');
CALL sp_bien_dong_ton('K02', 'SKU1041', 3, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1042', 25, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1231', 28, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1232', 31, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1111', 34, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1112', 37, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1321', 40, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1011', 43, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1101', 46, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1012', 14, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1241', 17, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1242', 20, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1341', 23, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1342', 26, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1081', 29, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1082', 32, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1021', 35, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1022', 38, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1031', 41, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1032', 44, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1051', 12, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1052', 15, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1061', 18, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1062', 21, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1071', 24, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1072', 27, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1091', 30, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1092', 33, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1121', 36, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1122', 39, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1131', 42, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1013', 45, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1431', 13, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1023', 16, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1511', 19, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1033', 22, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1451', 25, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1452', 28, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1481', 31, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU1043', 34, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU211', 37, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU221', 40, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU231', 43, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K02', 'SKU241', 46, 0, 'RECEIPT', 'PN02', 'NV008');
CALL sp_bien_dong_ton('K03', 'SKU1042', 30, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1231', 33, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1232', 36, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1111', 39, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1112', 42, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1321', 45, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1011', 13, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1101', 16, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1012', 19, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1241', 22, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1242', 25, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1341', 28, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1342', 31, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1081', 34, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1082', 37, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1021', 40, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1022', 43, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1031', 46, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1032', 14, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1051', 17, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1052', 20, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1061', 23, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1062', 26, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1071', 29, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1072', 32, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1091', 35, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1092', 38, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1121', 41, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1122', 44, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1131', 12, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1013', 15, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1431', 18, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1023', 21, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1511', 24, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1033', 27, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1451', 30, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1452', 33, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1481', 36, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU1043', 39, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU211', 42, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU221', 45, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU231', 13, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K03', 'SKU241', 16, 0, 'RECEIPT', 'PN03', 'NV012');
CALL sp_bien_dong_ton('K04', 'SKU1041', 15, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1042', 35, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1231', 38, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1232', 41, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1111', 44, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1112', 12, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1321', 15, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1011', 18, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1101', 21, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1012', 24, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1241', 27, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1242', 30, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1341', 33, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1342', 36, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1081', 39, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1082', 42, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1021', 45, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1022', 13, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1031', 16, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1032', 19, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1051', 22, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1052', 25, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1061', 28, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1062', 31, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1071', 34, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1072', 37, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1091', 40, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1092', 43, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1121', 46, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1122', 14, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1131', 17, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1013', 20, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1431', 23, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1023', 26, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1511', 29, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1033', 32, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1451', 35, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1452', 38, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1481', 41, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU1043', 44, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU211', 12, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU221', 15, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU231', 18, 0, 'RECEIPT', 'PN04', 'NV016');
CALL sp_bien_dong_ton('K04', 'SKU241', 21, 0, 'RECEIPT', 'PN04', 'NV016');

INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN05','K01','NV004','NV005','Nhà cung cấp bổ sung Demo','2026-12-01 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN05001','PN05','SKU1042',10,120600);
CALL sp_bien_dong_ton('K01','SKU1042',10,0,'RECEIPT','PN05','NV004');
INSERT INTO CT_PNH VALUES ('PN05002','PN05','SKU1112',10,129000);
CALL sp_bien_dong_ton('K01','SKU1112',10,0,'RECEIPT','PN05','NV004');
INSERT INTO CT_PNH VALUES ('PN05003','PN05','SKU1101',10,84200);
CALL sp_bien_dong_ton('K01','SKU1101',10,0,'RECEIPT','PN05','NV004');
INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN06','K02','NV008','NV009','Nhà cung cấp bổ sung Demo','2026-12-02 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN06001','PN06','SKU1042',10,120600);
CALL sp_bien_dong_ton('K02','SKU1042',10,0,'RECEIPT','PN06','NV008');
INSERT INTO CT_PNH VALUES ('PN06002','PN06','SKU1112',10,129000);
CALL sp_bien_dong_ton('K02','SKU1112',10,0,'RECEIPT','PN06','NV008');
INSERT INTO CT_PNH VALUES ('PN06003','PN06','SKU1101',10,84200);
CALL sp_bien_dong_ton('K02','SKU1101',10,0,'RECEIPT','PN06','NV008');
INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN07','K03','NV012','NV013','Nhà cung cấp bổ sung Demo','2026-12-03 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN07001','PN07','SKU1042',10,120600);
CALL sp_bien_dong_ton('K03','SKU1042',10,0,'RECEIPT','PN07','NV012');
INSERT INTO CT_PNH VALUES ('PN07002','PN07','SKU1112',10,129000);
CALL sp_bien_dong_ton('K03','SKU1112',10,0,'RECEIPT','PN07','NV012');
INSERT INTO CT_PNH VALUES ('PN07003','PN07','SKU1101',10,84200);
CALL sp_bien_dong_ton('K03','SKU1101',10,0,'RECEIPT','PN07','NV012');
INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NV_Duyet,Nha_Cung_Cap,Ngay_Nhap,Trang_Thai) VALUES ('PN08','K04','NV016','NV017','Nhà cung cấp bổ sung Demo','2026-12-04 09:00:00','Đã Duyệt');
INSERT INTO CT_PNH VALUES ('PN08001','PN08','SKU1042',10,120600);
CALL sp_bien_dong_ton('K04','SKU1042',10,0,'RECEIPT','PN08','NV016');
INSERT INTO CT_PNH VALUES ('PN08002','PN08','SKU1112',10,129000);
CALL sp_bien_dong_ton('K04','SKU1112',10,0,'RECEIPT','PN08','NV016');
INSERT INTO CT_PNH VALUES ('PN08003','PN08','SKU1101',10,84200);
CALL sp_bien_dong_ton('K04','SKU1101',10,0,'RECEIPT','PN08','NV016');

-- Gio_Hang
INSERT INTO Gio_Hang (Ma_GH,Ma_KH) VALUES
    ('GH01', 'KH01'),
    ('GH02', 'KH02'),
    ('GH03', 'KH03'),
    ('GH04', 'KH04'),
    ('GH05', 'KH05'),
    ('GH06', 'KH06'),
    ('GH07', 'KH07'),
    ('GH08', 'KH08'),
    ('GH09', 'KH09'),
    ('GH10', 'KH10');

-- CT_Gio_Hang
INSERT INTO CT_Gio_Hang (Ma_GH,Ma_SKU,Ma_CN,So_Luong,Han_Luu) VALUES
    ('GH01', 'SKU1042', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH02', 'SKU1231', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH03', 'SKU1232', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH04', 'SKU1111', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH05', 'SKU1112', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH06', 'SKU1321', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH07', 'SKU1011', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH08', 'SKU1101', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH09', 'SKU1012', 'CN01', 1, NOW() + INTERVAL 48 HOUR),
    ('GH10', 'SKU1241', 'CN01', 1, NOW() + INTERVAL 48 HOUR);

-- Phuong_Thuc_Giao
INSERT INTO Phuong_Thuc_Giao (Ma_PTG,Ten_PTG,Phi_Co_Ban,Don_Gia_Km) VALUES
    ('PTG01', 'Tiêu chuẩn', 15000, 2000),
    ('PTG02', 'Nhanh', 20000, 5000),
    ('PTG03', 'Nhận tại cửa hàng', 0, 0);

-- Voucher
INSERT INTO Voucher (Ma_Voucher,Loai,Gia_Tri,Don_Toi_Thieu,Giam_Toi_Da,Bat_Dau,Ket_Thuc,Ten_Voucher,Pham_Vi_Ap_Dung,SL_Phat_Hanh) VALUES
('PAW10','Phần Trăm',10,300000,50000,'2026-12-01','2027-06-30','Giảm 10% sản phẩm','Sản Phẩm',100),
('FREESHIP','Phí Giao',20000,300000,20000,'2026-12-01','2027-06-30','Giảm phí giao','Sản Phẩm',100),
('GROOM30','Cố Định',30000,300000,NULL,'2026-12-01','2027-06-30','Giảm grooming','Grooming',50),
('STAY50','Cố Định',50000,1000000,NULL,'2026-12-01','2027-06-30','Giảm lưu trú','Lưu Trú',50);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH01', 'KH01', 'CN01', 'PTG01', 'Trực Tuyến', 'Trực Tuyến', 'Chờ Thanh Toán', 'Minh Anh', '0900000001', '11 Đường Demo, TP. Hồ Chí Minh', 155000, 25000, 5, NOW() + INTERVAL 15 MINUTE, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH01', 'SKU1042', 'Royal Canin Mini Adult - 2kg', 1, 155000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU1042', 0, 1, 'ORDER_HOLD', 'DH01', NULL);

-- Thanh_Toan
INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES
    ('TTDH01', 'DH01', 'Trực Tuyến', 180000, 'Chờ Xác Nhận', NULL);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH02', 'KH02', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Chờ Xử Lý', 'Gia Hân', '0900000002', '11 Đường Demo, TP. Hồ Chí Minh', 110000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH02', 'SKU1231', 'Royal Canin Indoor - 800g', 1, 110000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU1231', 0, 1, 'ORDER_HOLD', 'DH02', NULL);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH03', 'KH03', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Đang Chuẩn Bị', 'Hoàng Nam', '0900000003', '11 Đường Demo, TP. Hồ Chí Minh', 160000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH03', 'SKU1232', 'Royal Canin Indoor - 2kg', 1, 160000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU1232', 0, 1, 'ORDER_HOLD', 'DH03', NULL);

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH04', 'KH04', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Đang Giao', 'Thanh Trúc', '0900000004', '11 Đường Demo, TP. Hồ Chí Minh', 115000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH04', 'SKU1111', 'Hạt chó SmartHeart - 800g', 1, 115000, (SELECT Gia_Von_Binh_Quan FROM Ton_Kho WHERE Ma_Kho='K01' AND Ma_SKU='SKU1111'));
CALL sp_bien_dong_ton('K01', 'SKU1111', 0, 1, 'ORDER_HOLD', 'DH04', NULL);
CALL sp_bien_dong_ton('K01', 'SKU1111', -1, -1, 'ORDER_OUT', 'DH04', 'NV004');

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH05', 'KH05', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Hoàn Thành', 'Bảo Ngọc', '0900000005', '11 Đường Demo, TP. Hồ Chí Minh', 165000, 25000, 5, NULL, '2026-12-08 16:00:00');

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH05', 'SKU1112', 'Hạt chó SmartHeart - 2kg', 1, 165000, (SELECT Gia_Von_Binh_Quan FROM Ton_Kho WHERE Ma_Kho='K01' AND Ma_SKU='SKU1112'));
CALL sp_bien_dong_ton('K01', 'SKU1112', 0, 1, 'ORDER_HOLD', 'DH05', NULL);
CALL sp_bien_dong_ton('K01', 'SKU1112', -1, -1, 'ORDER_OUT', 'DH05', 'NV004');

-- Thanh_Toan
INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES
    ('TTDH05', 'DH05', 'COD', 190000, 'Thành Công', '2026-12-08 16:00:00');
CALL sp_lap_hoa_don_don_hang('HDDH05', 'DH05');

-- Don_Hang
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Phi_Giao,Khoang_Cach_Giao,Han_Thanh_Toan,Ngay_Hoan_Thanh) VALUES
    ('DH06', 'KH06', 'CN01', 'PTG01', 'Trực Tuyến', 'COD', 'Đã Hủy', 'Quang Huy', '0900000006', '11 Đường Demo, TP. Hồ Chí Minh', 120000, 25000, 5, NULL, NULL);

-- CT_Don_Hang
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban) VALUES
    ('DH06', 'SKU1321', 'Hạt mèo Me-O - 800g', 1, 120000, NULL);
CALL sp_bien_dong_ton('K01', 'SKU1321', 0, 1, 'ORDER_HOLD', 'DH06', NULL);
CALL sp_bien_dong_ton('K01', 'SKU1321', 0, -1, 'ORDER_RELEASE', 'DH06', NULL);

-- Bán tại quầy, PAW10; không giữ hàng trước khi bán.
INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_NV_Ho_Tro,Ma_Voucher,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Tien_Hang,Giam_Tien_Hang,Ngay_Tao,Ngay_Hoan_Thanh) VALUES ('DH07','KH07','CN01','NV002','PAW10','POS','Tiền Mặt','Hoàn Thành',310000,31000,'2026-12-09 10:00:00','2026-12-09 10:00:00');
INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban,Tien_Giam_Phan_Bo) SELECT 'DH07','SKU1042','Royal Canin Mini Adult - 2kg',2,155000,Gia_Von_Binh_Quan,31000 FROM Ton_Kho WHERE Ma_Kho='K01' AND Ma_SKU='SKU1042';
CALL sp_bien_dong_ton('K01','SKU1042',-2,0,'POS_OUT','DH07','NV002');
INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES ('TTDH07','DH07','Tiền Mặt',279000,'Thành Công','2026-12-09 10:00:00');
CALL sp_lap_hoa_don_don_hang('HDDH07','DH07');

-- Tra_Hang
INSERT INTO Tra_Hang (Ma_TH,Ma_DH,Ly_Do) VALUES
    ('TH01', 'DH05', 'Yêu cầu kiểm tra hàng lỗi');
INSERT INTO CT_Tra_Hang (Ma_TH,Ma_DH,Ma_CT_DH,SL_Yeu_Cau) SELECT 'TH01',Ma_DH,Ma_CT_DH,1 FROM CT_Don_Hang WHERE Ma_DH='DH05';

-- Dat_Lich
INSERT INTO Dat_Lich (Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ma_NV_Duyet,Ngay_Duyet) VALUES
    ('DL01', 'KH01', 'CN01', 'Chờ Duyệt', 180000, 0, NULL, NULL),
    ('DL02', 'KH02', 'CN01', 'Đang Thực Hiện', 320000, 160000, 'NV002', NOW() - INTERVAL 1 DAY),
    ('DL03', 'KH03', 'CN02', 'Đã Xác Nhận', 670000, 260000, 'NV006', NOW()),
    ('DL04', 'KH04', 'CN01', 'Hoàn Thành', 350000, 0, 'NV002', '2026-12-06 09:00:00');

-- CT_Dat_DV
INSERT INTO CT_Dat_DV (Ma_CT_DV,Ma_DL,Ma_DV,Ma_TC,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Don_Gia_Khi_Dat,Trang_Thai) VALUES
    ('CDV01', 'DL01', 'DV01', 'TC01', NOW() + INTERVAL 1 DAY, NOW() + INTERVAL 25 HOUR, 180000, 'Chờ Xác Nhận'),
    ('CDV03', 'DL03', 'DV02', 'TC03', NOW() + INTERVAL 2 DAY + INTERVAL 2 HOUR, NOW() + INTERVAL 2 DAY + INTERVAL 210 MINUTE, 350000, 'Đã Giữ Chỗ'),
    ('CDV04', 'DL04', 'DV02', 'TC04', '2026-12-08 09:00:00', '2026-12-08 10:30:00', 350000, 'Hoàn Thành');

-- CT_Dat_Phong
INSERT INTO CT_Dat_Phong (Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Nhan_Phong_Thuc_Te,Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,Trang_Thai) VALUES
    ('CDP02', 'DL02', 'P0103', NOW() - INTERVAL 2 HOUR, NOW() + INTERVAL 22 HOUR, NOW() - INTERVAL 2 HOUR, 320000, 'BG22', 24, 40000, 1, 'Đang Lưu Trú'),
    ('CDP03', 'DL03', 'P0203', NOW() + INTERVAL 2 DAY, NOW() + INTERVAL 3 DAY, NULL, 320000, 'BG22', 24, 40000, 1, 'Đã Giữ Chỗ');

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
    ('TTDL02', 'DL02', 'Đặt Cọc', 'Chuyển Khoản', 160000, 'Thành Công', NOW() - INTERVAL 1 DAY),
    ('TTDL03', 'DL03', 'Đặt Cọc', 'Chuyển Khoản', 260000, 'Thành Công', NOW()),
    ('TTDL04', 'DL04', 'Thanh Toán', 'Tiền Mặt', 350000, 'Thành Công', '2026-12-08 10:30:00');
CALL sp_lap_hoa_don_dat_lich('HDDL04', 'DL04');

-- Lưu trú combo 3 ngày + 8h45, trả muộn 35 phút; Suite, KH05.
INSERT INTO Dat_Lich (Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ma_NV_Duyet,Ngay_Duyet,Ma_Voucher,Giam_Gia,Ngay_Tao) VALUES ('DL05','KH05','CN01','Hoàn Thành',1771250,860625,'NV002','2026-12-01 09:00:00','STAY50',50000,'2026-12-01 08:00:00');
INSERT INTO CT_Dat_Phong (Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Nhan_Phong_Thuc_Te,Tra_Phong_Thuc_Te,Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,So_Phut_Ngoai_Goi,Trang_Thai) VALUES ('CDP05','DL05','P0105','2026-12-03 09:00:00','2026-12-06 17:45:00','2026-12-03 09:00:00','2026-12-06 18:20:00',1290000,'BG33',72,55000,1,525,'Hoàn Thành');
INSERT INTO CT_TC_Dat_Phong (Ma_CT_DP,Ma_TC) VALUES ('CDP05','TC05');
INSERT INTO Phu_Thu_Dat_Lich (Ma_PT,Ma_DL,Ma_NV_De_Xuat,Noi_Dung,So_Tien,Trang_Thai,Ngay_Tao,Ngay_Phan_Hoi) VALUES ('PT01','DL05','NV002','Trả muộn 35 phút',27500,'Đã Xác Nhận','2026-12-06 18:20:00','2026-12-06 18:20:00');
INSERT INTO Thanh_Toan (Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT) VALUES ('TTDL05C','DL05','Đặt Cọc','Chuyển Khoản',860625,'Thành Công','2026-12-01 09:15:00'),('TTDL05','DL05','Thanh Toán','Tiền Mặt',888125,'Thành Công','2026-12-06 18:20:00');
CALL sp_lap_hoa_don_dat_lich('HDDL05','DL05');

-- Don_Vi_Nhan_QG
INSERT INTO Don_Vi_Nhan_QG (Ma_DV_Nhan_QG,Ten_Don_Vi,Mo_Ta) VALUES
    ('DVQG01', 'Trạm cứu hộ Demo', 'Tổ chức giả lập, không nhận tiền thật');

-- Chien_Dich_QG
INSERT INTO Chien_Dich_QG (Ma_CD_QG,Ma_DV_Nhan_QG,Ten_Chien_Dich,Ngay_Bat_Dau,Ngay_Ket_Thuc,So_Tien_Muc_Tieu,Ma_NV_Tao) VALUES
    ('CDQG01', 'DVQG01', 'Bữa ăn cho thú cưng', NOW() - INTERVAL 1 DAY, NOW() + INTERVAL 30 DAY, 5000000, 'NV001');

-- Quyen_Gop
INSERT INTO Quyen_Gop (Ma_QG,Ma_CD_QG,Ma_KH,So_Tien,An_Danh,Han_Thanh_Toan,Noi_Dung_CK) VALUES
    ('QG01', 'CDQG01', 'KH01', 100000, 0, NOW() + INTERVAL 1 DAY, 'DEMO QG01'),
    ('QG02', 'CDQG01', 'KH02', 50000, 1, NOW() + INTERVAL 1 DAY, 'DEMO QG02');
CALL sp_xac_nhan_quyen_gop('QG01', 'NV001', 'TTQG01', 'DEMO-QG01');

-- Đưa tồn thực tế của bộ bán hàng về 50 sau các giao dịch mẫu và ghi vết
-- chênh lệch. Các lượng đang giữ và kho/vốn của vật tư nội bộ được giữ nguyên.
INSERT INTO Bien_Dong_TK (Ma_Kho, Ma_SKU, Loai_Bien_Dong, SL_Bien_Dong_Thuc_Te, SL_Bien_Dong_Giu_Cho, Ma_Chung_Tu_Tham_Chieu)
SELECT t.Ma_Kho, t.Ma_SKU, 'AUDIT', 50 - t.SL_Ton_Thuc_Te, 0, 'SEED-CATALOG-53'
FROM Ton_Kho t JOIN Phien_Ban_SP s ON s.Ma_SKU = t.Ma_SKU
WHERE s.Ma_SP BETWEEN 'SP101' AND 'SP153' AND t.SL_Ton_Thuc_Te <> 50;

UPDATE Ton_Kho t JOIN Phien_Ban_SP s ON s.Ma_SKU = t.Ma_SKU
SET t.SL_Ton_Thuc_Te = 50
WHERE s.Ma_SP BETWEEN 'SP101' AND 'SP153' AND t.SL_Ton_Thuc_Te <> 50;

COMMIT;
-- Kiểm tra nhanh
SELECT Ma_VT, COUNT(*) AS So_Tai_Khoan FROM Tai_Khoan GROUP BY Ma_VT;
SELECT * FROM vw_ton_kho_chi_nhanh;
SELECT * FROM vw_tong_hop_hoa_don;
SELECT * FROM vw_tien_do_chien_dich_qg;
