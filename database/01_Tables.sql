-- PawNest PA3-B
-- 01. Vai_Tro
-- 02. Tai_Khoan
-- 03. Chi_Nhanh
-- 04. Kho
-- 05. Khach_Hang
-- 06. Nhan_Vien
-- 07. Ca_Lam
-- 08. Dia_Chi_KH
-- 09. Thu_Cung
-- 10. Danh_Muc_Dich_Vu
-- 11. Dich_Vu
-- 12. Dich_Vu_Chi_Nhanh
-- 13. Loai_Phong
-- 14. Bang_Gia_Luu_Tru
-- 15. Phong
-- 16. Voucher
-- 17. Dat_Lich
-- 18. CT_Dat_Phong
-- 19. CT_Goi_Gia_Dat_Phong
-- 20. CT_TC_Dat_Phong
-- 21. CT_Dat_DV
-- 22. Phu_Thu_Dat_Lich
-- 23. PC_DV
-- 24. PC_Luu_Tru
-- 25. Cong_Viec_Ve_Sinh
-- 26. Nhat_Ky_Luu_Tru
-- 27. Danh_Muc_San_Pham
-- 28. Nha_Cung_Cap
-- 29. San_Pham
-- 30. Phien_Ban_SP
-- 31. Ton_Kho
-- 32. Bien_Dong_TK
-- 33. Phieu_NH
-- 34. CT_PNH
-- 35. Phieu_Kiem_Ke
-- 36. CT_Kiem_Ke
-- 37. Hao_Hut_Vat_Tu
-- 38. Dinh_Muc_Vat_Tu_DV
-- 39. Gio_Hang
-- 40. CT_Gio_Hang
-- 41. Phuong_Thuc_Giao
-- 42. Don_Hang
-- 43. CT_Don_Hang
-- 44. Tra_Hang
-- 45. CT_Tra_Hang
-- 46. Don_Vi_Nhan_QG
-- 47. Chien_Dich_QG
-- 48. Quyen_Gop
-- 49. Hoa_Don
-- 50. CTHD
-- 51. Thanh_Toan
-- 52. Bo_Dem_Dinh_Danh
SET NAMES utf8mb4;

-- =========================================================
-- Vai_Tro
-- Danh mục vai trò
-- =========================================================
CREATE TABLE Vai_Tro (
    Ma_VT VARCHAR(20) PRIMARY KEY,
    Ten_VT VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO Vai_Tro VALUES ('VT01','Khách hàng'),('VT02','Nhân viên lễ tân'),('VT03','Nhân viên chăm sóc'),('VT04','Nhân viên kho'),('VT05','Quản lý chi nhánh'),('VT06','Tổng quản lý');

-- =========================================================
-- Tai_Khoan
-- Thông tin đăng nhập và mật khẩu băm
-- =========================================================
CREATE TABLE Tai_Khoan (
    Ma_TK VARCHAR(20) PRIMARY KEY,
    Ma_VT VARCHAR(20) NOT NULL,
    Email VARCHAR(254) NOT NULL UNIQUE,
    Mat_Khau_Bam VARCHAR(255) NOT NULL,
    Ho_Ten VARCHAR(100) NOT NULL,
    SDT VARCHAR(20) UNIQUE,
    Trang_Thai ENUM('Hoạt Động','Khóa') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_VT) REFERENCES Vai_Tro(Ma_VT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Chi_Nhanh
-- Thông tin chi nhánh
-- =========================================================
CREATE TABLE Chi_Nhanh (
    Ma_CN VARCHAR(20) PRIMARY KEY,
    Ten_CN VARCHAR(100) NOT NULL,
    Dia_Chi VARCHAR(255) NOT NULL,
    SDT VARCHAR(20),
    Email VARCHAR(254),
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    Phuong_Xa VARCHAR(100) NOT NULL,
    Tinh_Thanh VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Kho
-- Mỗi chi nhánh có một kho riêng
-- =========================================================
CREATE TABLE Kho (
    Ma_Kho VARCHAR(20) PRIMARY KEY,
    Ma_CN VARCHAR(20) NOT NULL UNIQUE,
    Ten_Kho VARCHAR(100) NOT NULL,
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Khach_Hang
-- Hồ sơ khách hàng
-- =========================================================
CREATE TABLE Khach_Hang (
    Ma_KH VARCHAR(20) PRIMARY KEY,
    Ma_TK VARCHAR(20) UNIQUE,
    Ho_Ten VARCHAR(100) NOT NULL,
    SDT VARCHAR(20),
    Email VARCHAR(254),
    Dia_Chi VARCHAR(255),
    Ghi_Chu TEXT,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_TK) REFERENCES Tai_Khoan(Ma_TK)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Nhan_Vien
-- Hồ sơ nhân viên và chi nhánh
-- =========================================================
CREATE TABLE Nhan_Vien (
    Ma_NV VARCHAR(20) PRIMARY KEY,
    Ma_TK VARCHAR(20) NOT NULL UNIQUE,
    Ma_CN VARCHAR(20),
    Ngay_Vao_Lam DATE,
    Luong_Co_Ban DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (Luong_Co_Ban >= 0),
    Ghi_Chu TEXT,
    Trang_Thai ENUM('Đang Làm Việc','Nghỉ Việc') NOT NULL DEFAULT 'Đang Làm Việc',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_TK) REFERENCES Tai_Khoan(Ma_TK),
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    CCCD CHAR(12) UNIQUE,
    Ngay_Sinh DATE,
    Dia_Chi VARCHAR(255),
    Ngay_Nghi_Viec DATE,
    CHECK (CCCD IS NULL OR CCCD REGEXP '^[0-9]{12}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Ca_Lam
-- Ca làm việc theo ngày, chi nhánh và nhân viên
-- =========================================================
CREATE TABLE Ca_Lam (
    Ma_Ca BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Ma_CN VARCHAR(20) NOT NULL,
    Ma_NV VARCHAR(20) NOT NULL,
    Ngay DATE NOT NULL,
    Bat_Dau TIME NOT NULL,
    Ket_Thuc TIME NOT NULL,
    Phien_Ban INT UNSIGNED NOT NULL DEFAULT 0,
    UNIQUE (Ma_NV, Ngay),
    INDEX (Ma_CN, Ngay),
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    FOREIGN KEY (Ma_NV) REFERENCES Nhan_Vien(Ma_NV),
    CHECK (Bat_Dau >= '08:00:00' AND Ket_Thuc <= '20:00:00' AND Bat_Dau < Ket_Thuc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Dia_Chi_KH
-- Địa chỉ giao hàng và mặc định
-- =========================================================
CREATE TABLE Dia_Chi_KH (
    Ma_DC BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Ma_KH VARCHAR(20) NOT NULL,
    Ten_Nguoi_Nhan VARCHAR(100) NOT NULL,
    SDT VARCHAR(20) NOT NULL,
    Dia_Chi VARCHAR(255) NOT NULL,
    Tinh_Thanh VARCHAR(100) NOT NULL,
    Mac_Dinh BOOLEAN NOT NULL DEFAULT FALSE,
    Ma_KH_Mac_Dinh VARCHAR(20) GENERATED ALWAYS AS (IF(Mac_Dinh,Ma_KH,NULL)) STORED UNIQUE,
    FOREIGN KEY (Ma_KH) REFERENCES Khach_Hang(Ma_KH),
    CHECK (Mac_Dinh IN (0,1)),
    Phuong_Xa VARCHAR(100) NOT NULL,
    Loai_Dia_Chi ENUM('Nhà Riêng','Văn Phòng') DEFAULT 'Nhà Riêng'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Thu_Cung
-- Hồ sơ thú cưng
-- =========================================================
CREATE TABLE Thu_Cung (
    Ma_TC VARCHAR(20) PRIMARY KEY,
    Ma_KH VARCHAR(20) NOT NULL,
    Ten_TC VARCHAR(100) NOT NULL,
    Loai VARCHAR(30) NOT NULL,
    Giong VARCHAR(100),
    Gioi_Tinh VARCHAR(15),
    Ngay_Sinh DATE,
    Can_Nang_Kg DECIMAL(6,2),
    Ghi_Chu_Suc_Khoe TEXT,
    Duong_Dan_Anh VARCHAR(500),
    Dang_Hoat_Dong BOOLEAN NOT NULL DEFAULT TRUE,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_KH) REFERENCES Khach_Hang(Ma_KH),
    CHECK (Can_Nang_Kg > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Danh_Muc_Dich_Vu
-- Danh mục grooming
-- =========================================================
CREATE TABLE Danh_Muc_Dich_Vu (
    Ma_DM_DV VARCHAR(20) PRIMARY KEY,
    Ten_DM_DV VARCHAR(100) NOT NULL,
    Mo_Ta TEXT,
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Dich_Vu
-- Danh mục dịch vụ và giá
-- =========================================================
CREATE TABLE Dich_Vu (
    Ma_DV VARCHAR(20) PRIMARY KEY,
    Ma_DM_DV VARCHAR(20) NOT NULL,
    Ten_DV VARCHAR(150) NOT NULL,
    Gia_DV DECIMAL(15,2) NOT NULL,
    Thoi_Luong_Phut INT UNSIGNED NOT NULL,
    Loai_TC_Tiep_Nhan VARCHAR(30),
    Mo_Ta TEXT,
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_DM_DV) REFERENCES Danh_Muc_Dich_Vu(Ma_DM_DV),
    CHECK (Gia_DV >= 0 AND Thoi_Luong_Phut > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Dich_Vu_Chi_Nhanh
-- Dịch vụ mở tại chi nhánh
-- =========================================================
CREATE TABLE Dich_Vu_Chi_Nhanh (
    Ma_CN VARCHAR(20) NOT NULL,
    Ma_DV VARCHAR(20) NOT NULL,
    Dang_Mo BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (Ma_CN,Ma_DV),
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    FOREIGN KEY (Ma_DV) REFERENCES Dich_Vu(Ma_DV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Loai_Phong
-- Loại phòng, sức chứa, loài và giới hạn cân nặng
-- =========================================================
CREATE TABLE Loai_Phong (
    Ma_Loai_Phong VARCHAR(20) PRIMARY KEY,
    Ten_Loai_Phong VARCHAR(100) NOT NULL,
    Loai_TC_Tiep_Nhan VARCHAR(30),
    Suc_Chua_Toi_Da INT UNSIGNED NOT NULL,
    Can_Nang_Toi_Da_Kg DECIMAL(6,2),
    Mo_Ta TEXT,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CHECK (Suc_Chua_Toi_Da > 0 AND (Can_Nang_Toi_Da_Kg IS NULL OR Can_Nang_Toi_Da_Kg > 0)),

    Tong_Can_Nang_Toi_Da DECIMAL(8,2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Bang_Gia_Luu_Tru
-- Gói giá theo loại phòng
-- =========================================================
CREATE TABLE Bang_Gia_Luu_Tru (
    Ma_BG VARCHAR(20) PRIMARY KEY,
    Ma_Loai_Phong VARCHAR(20) NOT NULL,
    Ten_Goi VARCHAR(100) NOT NULL,
    So_Gio INT UNSIGNED NOT NULL,
    Don_Gia DECIMAL(15,2) NOT NULL,
    Dang_Hoat_Dong BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (Ma_Loai_Phong,So_Gio),
    FOREIGN KEY (Ma_Loai_Phong) REFERENCES Loai_Phong(Ma_Loai_Phong),
    CHECK (So_Gio > 0 AND Don_Gia > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Phong
-- Phòng vật lý theo chi nhánh
-- =========================================================
CREATE TABLE Phong (
    Ma_Phong VARCHAR(20) PRIMARY KEY,
    Ma_CN VARCHAR(20) NOT NULL,
    Ma_Loai_Phong VARCHAR(20) NOT NULL,
    Ten_Phong VARCHAR(100) NOT NULL,
    Trang_Thai ENUM('Sẵn Sàng','Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động') NOT NULL DEFAULT 'Sẵn Sàng',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    FOREIGN KEY (Ma_Loai_Phong) REFERENCES Loai_Phong(Ma_Loai_Phong),
    UNIQUE (Ma_CN,Ten_Phong),
    Khu_Vuc VARCHAR(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Voucher
-- Điều kiện giảm giá
-- =========================================================
CREATE TABLE Voucher (
    Ma_Voucher VARCHAR(30) PRIMARY KEY,
    Loai ENUM('Cố Định','Phần Trăm','Phí Giao') NOT NULL,
    Gia_Tri DECIMAL(15,2) NOT NULL,
    Don_Toi_Thieu DECIMAL(15,2) NOT NULL DEFAULT 0,
    Giam_Toi_Da DECIMAL(15,2),
    Bat_Dau DATETIME NOT NULL,
    Ket_Thuc DATETIME NOT NULL,
    Dang_Hoat_Dong BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (Gia_Tri > 0 AND (Loai <> 'Phần Trăm' OR Gia_Tri <= 100) AND Ket_Thuc > Bat_Dau AND Don_Toi_Thieu >= 0 AND (Giam_Toi_Da IS NULL OR Giam_Toi_Da > 0)),
    Pham_Vi_Ap_Dung ENUM('Sản Phẩm','Grooming','Lưu Trú') NOT NULL DEFAULT 'Sản Phẩm',
    Ten_Voucher VARCHAR(150) NOT NULL,
    SL_Phat_Hanh INT UNSIGNED,
    Gioi_Han_Moi_KH INT UNSIGNED DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Dat_Lich
-- Lịch đặt tổng hợp
-- =========================================================
CREATE TABLE Dat_Lich (
    Ma_DL VARCHAR(20) PRIMARY KEY,
    Ma_KH VARCHAR(20) NOT NULL,
    Ma_CN VARCHAR(20) NOT NULL,
    Trang_Thai ENUM('Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành','Đã Hủy','Từ Chối') NOT NULL DEFAULT 'Chờ Duyệt',
    Ghi_Chu TEXT,
    Ly_Do_Huy TEXT,
    Ma_NV_Duyet VARCHAR(20),
    Han_Thanh_Toan DATETIME,
    Tong_Tien DECIMAL(15,2) NOT NULL DEFAULT 0,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_KH) REFERENCES Khach_Hang(Ma_KH),
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    FOREIGN KEY (Ma_NV_Duyet) REFERENCES Nhan_Vien(Ma_NV),
    CHECK (Tong_Tien >= 0),
    Tien_Coc_Yeu_Cau DECIMAL(15,2) NOT NULL DEFAULT 0,
    Ngay_Duyet DATETIME,
    Ma_Voucher VARCHAR(30),
    Giam_Gia DECIMAL(15,2) NOT NULL DEFAULT 0,
    CHECK (Giam_Gia >= 0 AND Giam_Gia <= Tong_Tien),
    CHECK (Tien_Coc_Yeu_Cau >= 0 AND Tien_Coc_Yeu_Cau <= Tong_Tien - Giam_Gia),
    Ma_NV_Tiep_Nhan VARCHAR(20),
    Gio_Hen_Tiep_Nhan DATETIME,
    Thoi_Diem_Tiep_Nhan DATETIME,
    Ma_NV_Ban_Giao VARCHAR(20),
    Thoi_Diem_Ban_Giao DATETIME,
    FOREIGN KEY (Ma_NV_Tiep_Nhan) REFERENCES Nhan_Vien(Ma_NV),
    FOREIGN KEY (Ma_NV_Ban_Giao) REFERENCES Nhan_Vien(Ma_NV),
    CHECK ((Ma_NV_Tiep_Nhan IS NULL) = (Gio_Hen_Tiep_Nhan IS NULL)
       AND (Ma_NV_Tiep_Nhan IS NULL) = (Thoi_Diem_Tiep_Nhan IS NULL)),
    CHECK ((Ma_NV_Ban_Giao IS NULL) = (Thoi_Diem_Ban_Giao IS NULL)),
    CHECK (Thoi_Diem_Ban_Giao >= Thoi_Diem_Tiep_Nhan),
    CONSTRAINT fk_dat_lich_voucher FOREIGN KEY (Ma_Voucher) REFERENCES Voucher(Ma_Voucher)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_Dat_Phong
-- Chi tiết phòng và giá chốt
-- =========================================================
CREATE TABLE CT_Dat_Phong (
    Ma_CT_DP VARCHAR(20) PRIMARY KEY,
    Ma_DL VARCHAR(20) NOT NULL,
    Ma_Phong VARCHAR(20) NOT NULL,
    Nhan_Phong_Du_Kien DATETIME NOT NULL,
    Tra_Phong_Du_Kien DATETIME NOT NULL,
    Nhan_Phong_Thuc_Te DATETIME,
    Tra_Phong_Thuc_Te DATETIME,
    Don_Gia_Khi_Dat DECIMAL(15,2) NOT NULL,
    Ma_BG VARCHAR(20) NULL,
    So_Gio_Goi_Khi_Dat INT UNSIGNED NOT NULL,
    So_Phut_Ngoai_Goi INT UNSIGNED NOT NULL DEFAULT 0,
    FOREIGN KEY (Ma_BG) REFERENCES Bang_Gia_Luu_Tru(Ma_BG),
    Gia_Gio_Khi_Dat DECIMAL(15,2) NOT NULL,
    So_Luong_Tinh_Gia INT UNSIGNED NOT NULL,
    Tien_Ngoai_Goi DECIMAL(15,2) GENERATED ALWAYS AS (ROUND(Gia_Gio_Khi_Dat * (FLOOR(So_Phut_Ngoai_Goi/60) + CASE WHEN MOD(So_Phut_Ngoai_Goi,60)>=45 THEN 0.75 WHEN MOD(So_Phut_Ngoai_Goi,60)>=30 THEN 0.5 ELSE 0 END),0)) STORED,
    Thanh_Tien DECIMAL(15,2) GENERATED ALWAYS AS (So_Luong_Tinh_Gia*Don_Gia_Khi_Dat+Tien_Ngoai_Goi) STORED,
    Trang_Thai ENUM('Chờ Xác Nhận','Đã Giữ Chỗ','Đang Lưu Trú','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Chờ Xác Nhận',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE (Ma_DL, Ma_CT_DP),
    FOREIGN KEY (Ma_DL) REFERENCES Dat_Lich(Ma_DL),
    FOREIGN KEY (Ma_Phong) REFERENCES Phong(Ma_Phong),
    INDEX (Ma_Phong,Trang_Thai,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien),
    CHECK (Tra_Phong_Du_Kien > Nhan_Phong_Du_Kien AND Don_Gia_Khi_Dat >= 0),
    CHECK (So_Luong_Tinh_Gia > 0 AND Gia_Gio_Khi_Dat >= 0 AND So_Gio_Goi_Khi_Dat > 0),
    CHECK (Tra_Phong_Thuc_Te IS NULL OR (Nhan_Phong_Thuc_Te IS NOT NULL AND Tra_Phong_Thuc_Te >= Nhan_Phong_Thuc_Te))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_Goi_Gia_Dat_Phong
-- Số lượng và đơn giá từng gói đã chốt cho lượt đặt phòng
-- =========================================================
CREATE TABLE CT_Goi_Gia_Dat_Phong (
    Ma_CT_DP VARCHAR(20) NOT NULL,
    Ma_BG VARCHAR(20) NOT NULL,
    So_Luong INT UNSIGNED NOT NULL,
    Don_Gia_Khi_Dat DECIMAL(15,2) NOT NULL,
    PRIMARY KEY (Ma_CT_DP,Ma_BG),
    INDEX idx_ct_goi_gia_ma_bg (Ma_BG),
    CONSTRAINT fk_ct_goi_gia_phong FOREIGN KEY (Ma_CT_DP) REFERENCES CT_Dat_Phong(Ma_CT_DP),
    CONSTRAINT fk_ct_goi_gia_bang_gia FOREIGN KEY (Ma_BG) REFERENCES Bang_Gia_Luu_Tru(Ma_BG),
    CHECK (So_Luong>0 AND Don_Gia_Khi_Dat>0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_TC_Dat_Phong
-- Thú cưng ở cùng phòng
-- =========================================================
CREATE TABLE CT_TC_Dat_Phong (
    Ma_CT_DP VARCHAR(20) NOT NULL,
    Ma_TC VARCHAR(20) NOT NULL,
    Ghi_Chu TEXT,
    PRIMARY KEY (Ma_CT_DP,Ma_TC),
    FOREIGN KEY (Ma_CT_DP) REFERENCES CT_Dat_Phong(Ma_CT_DP),
    FOREIGN KEY (Ma_TC) REFERENCES Thu_Cung(Ma_TC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_Dat_DV
-- Chi tiết grooming
-- =========================================================
CREATE TABLE CT_Dat_DV (
    Ma_CT_DV VARCHAR(20) PRIMARY KEY,
    Ma_DL VARCHAR(20) NOT NULL,
    Ma_DV VARCHAR(20) NOT NULL,
    Ma_TC VARCHAR(20) NOT NULL,
    Bat_Dau_Du_Kien DATETIME NOT NULL,
    Ket_Thuc_Du_Kien DATETIME NOT NULL,
    Don_Gia_Khi_Dat DECIMAL(15,2) NOT NULL,
    Trang_Thai ENUM('Chờ Xác Nhận','Đã Giữ Chỗ','Đang Thực Hiện','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Chờ Xác Nhận',
    Ghi_Chu TEXT,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE (Ma_DL, Ma_CT_DV),
    FOREIGN KEY (Ma_DL) REFERENCES Dat_Lich(Ma_DL),
    FOREIGN KEY (Ma_DV) REFERENCES Dich_Vu(Ma_DV),
    FOREIGN KEY (Ma_TC) REFERENCES Thu_Cung(Ma_TC),
    CHECK (Ket_Thuc_Du_Kien > Bat_Dau_Du_Kien AND Don_Gia_Khi_Dat >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Phu_Thu_Dat_Lich
-- Khoản phụ thu phát sinh
-- =========================================================
CREATE TABLE Phu_Thu_Dat_Lich (
    Ma_PT VARCHAR(20) PRIMARY KEY,
    Ma_DL VARCHAR(20) NOT NULL,
    Ma_CT_DP VARCHAR(20),
    Ma_CT_DV VARCHAR(20),
    Loai_Phu_Thu ENUM('Trả Muộn','Vật Tư','Chăm Sóc Bổ Sung','Khác') NOT NULL DEFAULT 'Khác',
    Ma_NV_De_Xuat VARCHAR(20) NOT NULL,
    Noi_Dung VARCHAR(200) NOT NULL,
    So_Tien DECIMAL(15,2) NOT NULL,
    Trang_Thai ENUM('Chờ Xác Nhận','Đã Xác Nhận','Từ Chối') NOT NULL DEFAULT 'Chờ Xác Nhận',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Phan_Hoi DATETIME,
    FOREIGN KEY (Ma_DL) REFERENCES Dat_Lich(Ma_DL),
    FOREIGN KEY (Ma_NV_De_Xuat) REFERENCES Nhan_Vien(Ma_NV),
    FOREIGN KEY (Ma_DL, Ma_CT_DP) REFERENCES CT_Dat_Phong(Ma_DL, Ma_CT_DP),
    FOREIGN KEY (Ma_DL, Ma_CT_DV) REFERENCES CT_Dat_DV(Ma_DL, Ma_CT_DV),
    CHECK (Ma_CT_DP IS NULL OR Ma_CT_DV IS NULL),
    CHECK (Loai_Phu_Thu <> 'Trả Muộn' OR Ma_CT_DP IS NOT NULL),
    CHECK (So_Tien>0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- PC_DV
-- Phân công chăm sóc
-- =========================================================
CREATE TABLE PC_DV (
    Ma_PC_DV VARCHAR(20) PRIMARY KEY,
    Ma_CT_DV VARCHAR(20) NOT NULL UNIQUE,
    Ma_NV_Giao VARCHAR(20) NOT NULL,
    Ma_NV_Thuc_Hien VARCHAR(20) NOT NULL,
    Thoi_Diem_Giao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Bat_Dau_Thuc_Te DATETIME,
    Ket_Thuc_Thuc_Te DATETIME,
    Trang_Thai ENUM('Đã Phân Công','Đang Thực Hiện','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Đã Phân Công',
    Ghi_Chu TEXT,
    FOREIGN KEY (Ma_CT_DV) REFERENCES CT_Dat_DV(Ma_CT_DV),
    FOREIGN KEY (Ma_NV_Giao) REFERENCES Nhan_Vien(Ma_NV),
    FOREIGN KEY (Ma_NV_Thuc_Hien) REFERENCES Nhan_Vien(Ma_NV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- PC_Luu_Tru
-- Nhân viên giao và thực hiện chăm sóc theo lượt đặt phòng
-- =========================================================
CREATE TABLE PC_Luu_Tru (
    Ma_CT_DP VARCHAR(20) NOT NULL,
    Ma_NV_Giao VARCHAR(20) NOT NULL,
    Ma_NV_Thuc_Hien VARCHAR(20) NOT NULL,
    Thoi_Diem_Giao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (Ma_CT_DP),
    INDEX idx_pc_luu_tru_nguoi_giao (Ma_NV_Giao),
    INDEX idx_pc_luu_tru_nguoi_nhan (Ma_NV_Thuc_Hien),
    CONSTRAINT fk_pc_luu_tru_phong FOREIGN KEY (Ma_CT_DP) REFERENCES CT_Dat_Phong(Ma_CT_DP),
    CONSTRAINT fk_pc_luu_tru_nguoi_giao FOREIGN KEY (Ma_NV_Giao) REFERENCES Nhan_Vien(Ma_NV),
    CONSTRAINT fk_pc_luu_tru_nguoi_nhan FOREIGN KEY (Ma_NV_Thuc_Hien) REFERENCES Nhan_Vien(Ma_NV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Cong_Viec_Ve_Sinh
-- Phân công và thời gian vệ sinh sau lượt lưu trú
-- =========================================================
CREATE TABLE Cong_Viec_Ve_Sinh (
    Ma_CT_DP VARCHAR(20) PRIMARY KEY,
    Ma_NV VARCHAR(20),
    Bat_Dau_Du_Kien DATETIME,
    Ket_Thuc_Du_Kien DATETIME,
    Bat_Dau_Thuc_Te DATETIME,
    Ket_Thuc_Thuc_Te DATETIME,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_CT_DP) REFERENCES CT_Dat_Phong(Ma_CT_DP),
    FOREIGN KEY (Ma_NV) REFERENCES Nhan_Vien(Ma_NV),
    CHECK ((Bat_Dau_Du_Kien IS NULL AND Ket_Thuc_Du_Kien IS NULL)
        OR (Bat_Dau_Du_Kien IS NOT NULL AND Ket_Thuc_Du_Kien > Bat_Dau_Du_Kien))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Nhat_Ky_Luu_Tru
-- Nhật ký theo thú cưng
-- =========================================================
CREATE TABLE Nhat_Ky_Luu_Tru (
    Ma_NK BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Loai_Ban_Ghi ENUM('Nhiệm Vụ','Phát Sinh') NOT NULL,
    Ma_NVLT VARCHAR(40) UNIQUE,
    Ma_CT_DP VARCHAR(20) NOT NULL,
    Ma_TC VARCHAR(20) NOT NULL,
    Loai_Hoat_Dong ENUM('Ăn Uống','Vệ Sinh','Vận Động','Nghỉ Ngơi','Sức Khỏe','Khác') NOT NULL,
    Ten_Cong_Viec VARCHAR(120),
    Bat_Dau_Du_Kien DATETIME,
    Ket_Thuc_Du_Kien DATETIME,
    Trang_Thai ENUM('Chưa Thực Hiện','Đang Thực Hiện','Hoàn Thành','Đã Hủy'),
    Ma_NV VARCHAR(20),
    Bat_Dau_Thuc_Te DATETIME,
    Thoi_Diem DATETIME,
    Noi_Dung TEXT,
    Duong_Dan_Anh VARCHAR(500),
    FOREIGN KEY (Ma_CT_DP,Ma_TC) REFERENCES CT_TC_Dat_Phong(Ma_CT_DP,Ma_TC),
    FOREIGN KEY (Ma_NV) REFERENCES Nhan_Vien(Ma_NV),
    UNIQUE (Ma_CT_DP,Ma_TC,Bat_Dau_Du_Kien,Ten_Cong_Viec),
    INDEX (Ma_NV,Loai_Ban_Ghi,Thoi_Diem),
    INDEX (Ma_CT_DP,Loai_Ban_Ghi,Trang_Thai,Ket_Thuc_Du_Kien),
    INDEX (Loai_Ban_Ghi,Bat_Dau_Du_Kien,Trang_Thai),
    CHECK ((Thoi_Diem IS NULL AND Noi_Dung IS NULL AND Duong_Dan_Anh IS NULL)
        OR (Thoi_Diem IS NOT NULL AND Noi_Dung IS NOT NULL AND TRIM(Noi_Dung)<>'')),
    CHECK ((Loai_Ban_Ghi='Phát Sinh' AND Ma_NVLT IS NULL AND Ten_Cong_Viec IS NULL
            AND Bat_Dau_Du_Kien IS NULL AND Ket_Thuc_Du_Kien IS NULL AND Trang_Thai IS NULL
            AND Ma_NV IS NOT NULL AND Bat_Dau_Thuc_Te IS NULL AND Thoi_Diem IS NOT NULL)
        OR (Loai_Ban_Ghi='Nhiệm Vụ' AND Ma_NVLT IS NOT NULL AND TRIM(Ma_NVLT)<>''
            AND Ten_Cong_Viec IS NOT NULL AND TRIM(Ten_Cong_Viec)<>'' AND Trang_Thai IS NOT NULL
            AND Bat_Dau_Du_Kien IS NOT NULL AND Ket_Thuc_Du_Kien IS NOT NULL
            AND Ket_Thuc_Du_Kien>Bat_Dau_Du_Kien AND DATE(Bat_Dau_Du_Kien)=DATE(Ket_Thuc_Du_Kien)
            AND (Ma_NV IS NULL)=(Bat_Dau_Thuc_Te IS NULL)
            AND ((Trang_Thai='Chưa Thực Hiện' AND Ma_NV IS NULL AND Thoi_Diem IS NULL)
              OR (Trang_Thai='Đang Thực Hiện' AND Ma_NV IS NOT NULL AND Thoi_Diem IS NULL)
              OR (Trang_Thai='Hoàn Thành' AND Ma_NV IS NOT NULL AND Thoi_Diem IS NOT NULL AND Thoi_Diem>=Bat_Dau_Thuc_Te)
              OR (Trang_Thai='Đã Hủy' AND Thoi_Diem IS NULL))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Danh_Muc_San_Pham
-- Danh mục sản phẩm
-- =========================================================
CREATE TABLE Danh_Muc_San_Pham (
    Ma_DM_SP VARCHAR(20) PRIMARY KEY,
    Ten_DM_SP VARCHAR(100) NOT NULL,
    Mo_Ta TEXT,
    Bien_Loi_Nhuan_Muc_Tieu DECIMAL(5,2),
    CHECK (Bien_Loi_Nhuan_Muc_Tieu >= 0 AND Bien_Loi_Nhuan_Muc_Tieu < 100),
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- San_Pham
-- Thông tin sản phẩm chung
-- =========================================================
CREATE TABLE Nha_Cung_Cap (
    Ma_NCC VARCHAR(20) PRIMARY KEY,
    Ten_NCC VARCHAR(150) NOT NULL UNIQUE,
    Lien_He VARCHAR(255),
    Dang_Hoat_Dong BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE San_Pham (
    Ma_NCC VARCHAR(20) NOT NULL,
    FOREIGN KEY (Ma_NCC) REFERENCES Nha_Cung_Cap(Ma_NCC),
    Ma_SP VARCHAR(20) PRIMARY KEY,
    Ma_DM_SP VARCHAR(20) NOT NULL,
    Ten_SP VARCHAR(150) NOT NULL,
    Loai_SP ENUM('Bán Hàng','Vật Tư','Cả Hai') NOT NULL,
    Don_Vi_Tinh VARCHAR(30) NOT NULL,
    Mo_Ta TEXT,
    Duong_Dan_Anh VARCHAR(500),
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_DM_SP) REFERENCES Danh_Muc_San_Pham(Ma_DM_SP)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Phien_Ban_SP
-- SKU và giá bán
-- =========================================================
CREATE TABLE Phien_Ban_SP (
    Ma_SKU VARCHAR(20) PRIMARY KEY,
    Ma_SP VARCHAR(20) NOT NULL,
    Ten_Phan_Loai VARCHAR(100) NOT NULL,
    Kich_Thuoc VARCHAR(50),
    Mau_Sac VARCHAR(50),
    Gia_Ban DECIMAL(15,2) NOT NULL,
    Don_Gia_Nhap_Mac_Dinh DECIMAL(15,2) CHECK (Don_Gia_Nhap_Mac_Dinh>=0),
    Gia_Von_Tham_Chieu DECIMAL(15,2),
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    FOREIGN KEY (Ma_SP) REFERENCES San_Pham(Ma_SP),
    CHECK (Gia_Ban >= 0 AND Gia_Von_Tham_Chieu >= 0),
    Duong_Dan_Anh VARCHAR(500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Ton_Kho
-- Tồn thực tế, giữ chỗ và khả dụng
-- =========================================================
CREATE TABLE Ton_Kho (
    Ma_Kho VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    SL_Ton_Thuc_Te DECIMAL(16,3) NOT NULL DEFAULT 0,
    SL_Giu_Cho DECIMAL(16,3) NOT NULL DEFAULT 0,
    Dinh_Muc_Ton_Toi_Thieu DECIMAL(16,3) NOT NULL DEFAULT 0,
    SL_Kha_Dung DECIMAL(16,3) GENERATED ALWAYS AS (SL_Ton_Thuc_Te-SL_Giu_Cho) STORED,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (Ma_Kho,Ma_SKU),
    FOREIGN KEY (Ma_Kho) REFERENCES Kho(Ma_Kho),
    FOREIGN KEY (Ma_SKU) REFERENCES Phien_Ban_SP(Ma_SKU),
    CHECK (SL_Ton_Thuc_Te >= SL_Giu_Cho AND SL_Giu_Cho >= 0 AND Dinh_Muc_Ton_Toi_Thieu >= 0),
    Gia_Von_Binh_Quan DECIMAL(15,2) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Bien_Dong_TK
-- Nhật ký biến động kho
-- =========================================================
CREATE TABLE Bien_Dong_TK (
    Ma_BD_TK BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Ma_Kho VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    Ma_NV_Ghi_Nhan VARCHAR(20),
    Loai_Bien_Dong ENUM('RECEIPT','ORDER_HOLD','ORDER_RELEASE','ORDER_OUT','POS_OUT','GROOMING_OUT','RETURN_IN','AUDIT','WASTE') NOT NULL,
    SL_Bien_Dong_Thuc_Te DECIMAL(16,3) NOT NULL DEFAULT 0,
    SL_Bien_Dong_Giu_Cho DECIMAL(16,3) NOT NULL DEFAULT 0,
    Thoi_Diem_Phat_Sinh DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ma_Chung_Tu_Tham_Chieu VARCHAR(40) NOT NULL,
    Ly_Do TEXT,
    UNIQUE (Loai_Bien_Dong,Ma_Chung_Tu_Tham_Chieu,Ma_Kho,Ma_SKU),
    FOREIGN KEY (Ma_Kho,Ma_SKU) REFERENCES Ton_Kho(Ma_Kho,Ma_SKU),
    FOREIGN KEY (Ma_NV_Ghi_Nhan) REFERENCES Nhan_Vien(Ma_NV),
    CHECK (SL_Bien_Dong_Thuc_Te <> 0 OR SL_Bien_Dong_Giu_Cho <> 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Phieu_NH
-- Phiếu nhập kho
-- =========================================================
CREATE TABLE Phieu_NH (
    Ma_PNH VARCHAR(20) PRIMARY KEY,
    Ma_Kho VARCHAR(20) NOT NULL,
    Ma_NV_Lap VARCHAR(20) NOT NULL,
    Ma_NV_Duyet VARCHAR(20),
    Ma_NCC VARCHAR(20) NOT NULL,
    FOREIGN KEY (Ma_NCC) REFERENCES Nha_Cung_Cap(Ma_NCC),
    Nha_Cung_Cap VARCHAR(150),
    Ngay_Nhap DATETIME,
    Trang_Thai ENUM('Nháp','Đã Duyệt','Đã Hủy') NOT NULL DEFAULT 'Nháp',
    Ghi_Chu TEXT,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_Kho) REFERENCES Kho(Ma_Kho),
    FOREIGN KEY (Ma_NV_Lap) REFERENCES Nhan_Vien(Ma_NV),
    FOREIGN KEY (Ma_NV_Duyet) REFERENCES Nhan_Vien(Ma_NV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_PNH
-- Chi tiết nhập kho
-- =========================================================
CREATE TABLE CT_PNH (
    Ma_CT_PNH VARCHAR(20) PRIMARY KEY,
    Ma_PNH VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    So_Luong DECIMAL(16,3) NOT NULL,
    Don_Gia_Nhap DECIMAL(15,2) NOT NULL,
    UNIQUE (Ma_PNH,Ma_SKU),
    FOREIGN KEY (Ma_PNH) REFERENCES Phieu_NH(Ma_PNH),
    FOREIGN KEY (Ma_SKU) REFERENCES Phien_Ban_SP(Ma_SKU),
    CHECK (So_Luong > 0 AND Don_Gia_Nhap >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Phieu_Kiem_Ke
-- Phiếu kiểm kê
-- =========================================================
CREATE TABLE Phieu_Kiem_Ke (
    Ma_PKK VARCHAR(20) PRIMARY KEY,
    Ma_Kho VARCHAR(20) NOT NULL,
    Ma_NV_Lap VARCHAR(20) NOT NULL,
    Ma_NV_Duyet VARCHAR(20),
    Trang_Thai ENUM('Nháp','Đã Duyệt','Đã Hủy','Chờ Duyệt') NOT NULL DEFAULT 'Nháp',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Chot DATETIME,
    Ghi_Chu TEXT,
    FOREIGN KEY (Ma_Kho) REFERENCES Kho(Ma_Kho),
    FOREIGN KEY (Ma_NV_Lap) REFERENCES Nhan_Vien(Ma_NV),
    FOREIGN KEY (Ma_NV_Duyet) REFERENCES Nhan_Vien(Ma_NV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_Kiem_Ke
-- Chênh lệch từng SKU
-- =========================================================
CREATE TABLE CT_Kiem_Ke (
    Ma_PKK VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    SL_He_Thong DECIMAL(16,3) NOT NULL,
    SL_Thuc_Te DECIMAL(16,3) NULL,
    Ma_BD_Cuoi BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (Ma_PKK,Ma_SKU),
    FOREIGN KEY (Ma_PKK) REFERENCES Phieu_Kiem_Ke(Ma_PKK),
    FOREIGN KEY (Ma_SKU) REFERENCES Phien_Ban_SP(Ma_SKU),
    CHECK (SL_He_Thong >= 0 AND SL_Thuc_Te >= 0),
    Ly_Do TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Hao_Hut_Vat_Tu
-- Báo cáo hao hụt chăm sóc
-- =========================================================
CREATE TABLE Hao_Hut_Vat_Tu (
    Ma_HH VARCHAR(20) PRIMARY KEY,
    Ma_Kho VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    Ma_NV VARCHAR(20) NOT NULL,
    So_Luong DECIMAL(16,3) NOT NULL,
    Ly_Do TEXT NOT NULL,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_Kho,Ma_SKU) REFERENCES Ton_Kho(Ma_Kho,Ma_SKU),
    FOREIGN KEY (Ma_NV) REFERENCES Nhan_Vien(Ma_NV),
    CHECK (So_Luong > 0),
    Duong_Dan_Anh VARCHAR(500),
    Ma_NV_Duyet VARCHAR(20),
    Ngay_Duyet DATETIME,
    Trang_Thai ENUM('Chờ Duyệt','Đã Duyệt','Từ Chối') DEFAULT 'Chờ Duyệt',
    FOREIGN KEY (Ma_NV_Duyet) REFERENCES Nhan_Vien(Ma_NV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Dinh_Muc_Vat_Tu_DV
-- Định mức vật tư tham khảo
-- =========================================================
CREATE TABLE Dinh_Muc_Vat_Tu_DV (
    Ma_Dinh_Muc BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Ma_DV VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    Loai_TC VARCHAR(30) NOT NULL,
    Can_Nang_Tu DECIMAL(6,2) NOT NULL,
    Can_Nang_Den DECIMAL(6,2) NOT NULL,
    Luong_Tieu_Hao DECIMAL(16,3) NOT NULL,
    Ghi_Chu TEXT,
    UNIQUE (Ma_DV,Ma_SKU,Loai_TC,Can_Nang_Tu,Can_Nang_Den),
    FOREIGN KEY (Ma_DV) REFERENCES Dich_Vu(Ma_DV),
    FOREIGN KEY (Ma_SKU) REFERENCES Phien_Ban_SP(Ma_SKU),
    CHECK (Can_Nang_Tu >= 0 AND Can_Nang_Den > Can_Nang_Tu AND Luong_Tieu_Hao > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Gio_Hang
-- Giỏ hàng khách
-- =========================================================
CREATE TABLE Gio_Hang (
    Ma_GH VARCHAR(20) PRIMARY KEY,
    Ma_KH VARCHAR(20) NOT NULL UNIQUE,
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_KH) REFERENCES Khach_Hang(Ma_KH)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_Gio_Hang
-- SKU theo chi nhánh trong giỏ
-- =========================================================
CREATE TABLE CT_Gio_Hang (
    Ma_GH VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    Ma_CN VARCHAR(20) NOT NULL,
    So_Luong INT UNSIGNED NOT NULL,
    Ngay_Them DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Lan_Cap_Nhat DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    Han_Luu DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    Ma_Phien VARCHAR(64),
    PRIMARY KEY (Ma_GH,Ma_SKU,Ma_CN),
    INDEX (Han_Luu),
    FOREIGN KEY (Ma_GH) REFERENCES Gio_Hang(Ma_GH),
    FOREIGN KEY (Ma_SKU) REFERENCES Phien_Ban_SP(Ma_SKU),
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    CHECK (So_Luong > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Phuong_Thuc_Giao
-- Chính sách phí giao
-- =========================================================
CREATE TABLE Phuong_Thuc_Giao (
    Ma_PTG VARCHAR(20) PRIMARY KEY,
    Ten_PTG VARCHAR(100) NOT NULL,
    Phi_Co_Ban DECIMAL(15,2) NOT NULL,
    Dang_Hoat_Dong BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (Phi_Co_Ban >= 0),
    Don_Gia_Km DECIMAL(15,2) NOT NULL DEFAULT 0,
    Khoang_Cach_Toi_Da DECIMAL(10,2),
    Thoi_Gian_Du_Kien VARCHAR(100),
    CHECK (Don_Gia_Km >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Don_Hang
-- Đơn hàng và giá chốt
-- =========================================================
CREATE TABLE Don_Hang (
    Ma_DH VARCHAR(20) PRIMARY KEY,
    Ma_KH VARCHAR(20),
    Ma_CN VARCHAR(20) NOT NULL,
    Ma_NV_Ho_Tro VARCHAR(20),
    Ma_Voucher VARCHAR(30),
    Ma_PTG VARCHAR(20),
    Kenh_Ban ENUM('Trực Tuyến','POS') NOT NULL,
    Phuong_Thuc_TT ENUM('COD','Trực Tuyến','Tiền Mặt','Chuyển Khoản') NOT NULL,
    Trang_Thai ENUM('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy') NOT NULL,
    Ten_Nguoi_Nhan VARCHAR(100),
    SDT_Nguoi_Nhan VARCHAR(20),
    Dia_Chi_Giao_Hang VARCHAR(400),
    Loi_Nhan TEXT,
    Ly_Do_Huy TEXT,
    Han_Thanh_Toan DATETIME,
    Tien_Hang DECIMAL(15,2) NOT NULL DEFAULT 0,
    Phi_Giao DECIMAL(15,2) NOT NULL DEFAULT 0,
    Giam_Tien_Hang DECIMAL(15,2) NOT NULL DEFAULT 0,
    Giam_Phi_Giao DECIMAL(15,2) NOT NULL DEFAULT 0,
    Tong_Tien DECIMAL(15,2) GENERATED ALWAYS AS (Tien_Hang+Phi_Giao-Giam_Tien_Hang-Giam_Phi_Giao) STORED,
    Request_Key VARCHAR(64) UNIQUE,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_KH) REFERENCES Khach_Hang(Ma_KH),
    FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    FOREIGN KEY (Ma_NV_Ho_Tro) REFERENCES Nhan_Vien(Ma_NV),
    FOREIGN KEY (Ma_Voucher) REFERENCES Voucher(Ma_Voucher),
    FOREIGN KEY (Ma_PTG) REFERENCES Phuong_Thuc_Giao(Ma_PTG),
    CHECK ((Kenh_Ban='Trực Tuyến' AND Ma_KH IS NOT NULL AND Ma_PTG IS NOT NULL AND Dia_Chi_Giao_Hang IS NOT NULL AND Phuong_Thuc_TT IN ('COD','Trực Tuyến')) OR (Kenh_Ban='POS' AND Phuong_Thuc_TT IN ('Tiền Mặt','Chuyển Khoản'))),
    CHECK (Tien_Hang >= Giam_Tien_Hang AND Phi_Giao >= Giam_Phi_Giao AND Giam_Tien_Hang >= 0 AND Giam_Phi_Giao >= 0),
    INDEX (Trang_Thai,Han_Thanh_Toan),
    Khoang_Cach_Giao DECIMAL(10,2),
    Ngay_Hoan_Thanh DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_Don_Hang
-- Chi tiết sản phẩm đã đặt
-- =========================================================
CREATE TABLE CT_Don_Hang (
    Ma_CT_DH BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Ma_DH VARCHAR(20) NOT NULL,
    Ma_SKU VARCHAR(20) NOT NULL,
    Ten_Hang_Khi_Dat VARCHAR(260) NOT NULL,
    So_Luong INT UNSIGNED NOT NULL,
    Don_Gia_Khi_Dat DECIMAL(15,2) NOT NULL,
    UNIQUE (Ma_DH,Ma_SKU),
    UNIQUE (Ma_DH,Ma_CT_DH),
    FOREIGN KEY (Ma_DH) REFERENCES Don_Hang(Ma_DH),
    FOREIGN KEY (Ma_SKU) REFERENCES Phien_Ban_SP(Ma_SKU),
    CHECK (So_Luong > 0 AND Don_Gia_Khi_Dat >= 0),
    Gia_Von_Khi_Ban DECIMAL(15,2),
    Tien_Giam_Phan_Bo DECIMAL(15,2) NOT NULL DEFAULT 0,
    CHECK (Tien_Giam_Phan_Bo >= 0 AND Tien_Giam_Phan_Bo <= So_Luong*Don_Gia_Khi_Dat),
    Thanh_Tien DECIMAL(15,2) GENERATED ALWAYS AS (So_Luong*Don_Gia_Khi_Dat) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Tra_Hang
-- Yêu cầu trả và tiền hoàn
-- =========================================================
CREATE TABLE Tra_Hang (
    Ma_TH VARCHAR(20) PRIMARY KEY,
    Ma_DH VARCHAR(20) NOT NULL,
    Ly_Do TEXT NOT NULL,
    Minh_Chung VARCHAR(500),
    Ma_NV_Duyet VARCHAR(20),
    Ma_NV_Nhan VARCHAR(20),
    Trang_Thai ENUM('Chờ Duyệt','Đã Duyệt','Từ Chối','Đã Nhận Hàng','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Chờ Duyệt',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Nhan DATETIME,
    UNIQUE (Ma_TH,Ma_DH),
    FOREIGN KEY (Ma_DH) REFERENCES Don_Hang(Ma_DH),
    FOREIGN KEY (Ma_NV_Duyet) REFERENCES Nhan_Vien(Ma_NV),
    FOREIGN KEY (Ma_NV_Nhan) REFERENCES Nhan_Vien(Ma_NV),
    Ngay_Duyet DATETIME,
    Ly_Do_Tu_Choi TEXT,
    Tien_Hoan_Hang DECIMAL(15,2) NOT NULL DEFAULT 0,
    Tien_Hoan_Phi_Giao DECIMAL(15,2) NOT NULL DEFAULT 0,
    Tong_Tien_Hoan DECIMAL(15,2) GENERATED ALWAYS AS (Tien_Hoan_Hang+Tien_Hoan_Phi_Giao) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CT_Tra_Hang
-- Chi tiết hàng trả
-- =========================================================
CREATE TABLE CT_Tra_Hang (
    Ma_TH VARCHAR(20) NOT NULL,
    Ma_DH VARCHAR(20) NOT NULL,
    Ma_CT_DH BIGINT UNSIGNED NOT NULL,
    SL_Yeu_Cau INT UNSIGNED NOT NULL,
    SL_Nhap_Lai INT UNSIGNED,
    PRIMARY KEY (Ma_TH,Ma_CT_DH),
    FOREIGN KEY (Ma_TH,Ma_DH) REFERENCES Tra_Hang(Ma_TH,Ma_DH),
    FOREIGN KEY (Ma_DH,Ma_CT_DH) REFERENCES CT_Don_Hang(Ma_DH,Ma_CT_DH),
    CHECK (SL_Yeu_Cau > 0 AND SL_Nhap_Lai <= SL_Thuc_Nhan AND SL_Thuc_Nhan <= SL_Yeu_Cau),
    SL_Thuc_Nhan INT UNSIGNED,
    Ly_Do TEXT,
    Duong_Dan_Anh VARCHAR(500),
    Ghi_Chu_Kiem_Tra TEXT,
    Tien_Hoan DECIMAL(15,2) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Don_Vi_Nhan_QG
-- Tổ chức và QR nhận tiền
-- =========================================================
CREATE TABLE Don_Vi_Nhan_QG (
    Ma_DV_Nhan_QG VARCHAR(20) PRIMARY KEY,
    Ten_Don_Vi VARCHAR(150) NOT NULL,
    Dia_Chi VARCHAR(255),
    SDT VARCHAR(20),
    Email VARCHAR(254),
    Mo_Ta TEXT,
    Trang_Thai ENUM('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    Website VARCHAR(500),
    Duong_Dan_Anh VARCHAR(500),
    Ma_Ngan_Hang VARCHAR(20),
    So_Tai_Khoan VARCHAR(30),
    Ten_Chu_Tai_Khoan VARCHAR(150),
    Duong_Dan_QR VARCHAR(500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Chien_Dich_QG
-- Chiến dịch gây quỹ
-- =========================================================
CREATE TABLE Chien_Dich_QG (
    Ma_CD_QG VARCHAR(20) PRIMARY KEY,
    Ma_DV_Nhan_QG VARCHAR(20) NOT NULL,
    Ten_Chien_Dich VARCHAR(150) NOT NULL,
    Noi_Dung TEXT,
    Ngay_Bat_Dau DATETIME NOT NULL,
    Ngay_Ket_Thuc DATETIME,
    So_Tien_Muc_Tieu DECIMAL(15,2),
    Tong_Da_Nhan DECIMAL(17,2) NOT NULL DEFAULT 0,
    Trang_Thai ENUM('Tạm Dừng','Hoạt Động','Kết Thúc') NOT NULL DEFAULT 'Hoạt Động',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_DV_Nhan_QG) REFERENCES Don_Vi_Nhan_QG(Ma_DV_Nhan_QG),
    CHECK (Ngay_Ket_Thuc IS NULL OR Ngay_Ket_Thuc > Ngay_Bat_Dau),
    Duong_Dan_Anh VARCHAR(500),
    Ma_NV_Tao VARCHAR(20),
    FOREIGN KEY (Ma_NV_Tao) REFERENCES Nhan_Vien(Ma_NV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Quyen_Gop
-- Lượt quyên góp
-- =========================================================
CREATE TABLE Quyen_Gop (
    Ma_QG VARCHAR(20) PRIMARY KEY,
    Ma_CD_QG VARCHAR(20) NOT NULL,
    Ma_KH VARCHAR(20),
    So_Tien DECIMAL(15,2) NOT NULL,
    Ten_Nguoi_QG VARCHAR(100),
    An_Danh BOOLEAN NOT NULL DEFAULT FALSE,
    Loi_Nhan TEXT,
    Trang_Thai ENUM('Chờ Xác Nhận','Thành Công','Đã Hủy') NOT NULL DEFAULT 'Chờ Xác Nhận',
    Han_Thanh_Toan DATETIME NOT NULL,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_CD_QG) REFERENCES Chien_Dich_QG(Ma_CD_QG),
    FOREIGN KEY (Ma_KH) REFERENCES Khach_Hang(Ma_KH),
    CHECK (So_Tien > 0),
    Noi_Dung_CK VARCHAR(100) UNIQUE,
    Duong_Dan_Minh_Chung VARCHAR(500),
    Ma_NV_Xac_Nhan VARCHAR(20),
    Ngay_Xac_Nhan DATETIME,
    FOREIGN KEY (Ma_NV_Xac_Nhan) REFERENCES Nhan_Vien(Ma_NV)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Hoa_Don
-- Hóa đơn đã chốt
-- =========================================================
CREATE TABLE Hoa_Don (
    Ma_HD VARCHAR(20) PRIMARY KEY,
    Ma_DL VARCHAR(20) UNIQUE,
    Ma_DH VARCHAR(20) UNIQUE,
    Ngay_Lap DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Tong_Tien DECIMAL(15,2) NOT NULL,
    Trang_Thai ENUM('Nháp','Đã Phát Hành') NOT NULL DEFAULT 'Nháp',
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_DL) REFERENCES Dat_Lich(Ma_DL),
    FOREIGN KEY (Ma_DH) REFERENCES Don_Hang(Ma_DH),
    CHECK ((Ma_DL IS NOT NULL)+(Ma_DH IS NOT NULL)=1 AND Tong_Tien >= 0),
    Giam_Gia DECIMAL(15,2) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- CTHD
-- Các khoản thu để in bill
-- =========================================================
CREATE TABLE CTHD (
    Ma_CTHD BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Ma_HD VARCHAR(20) NOT NULL,
    Ten_Khoan_Thu VARCHAR(260) NOT NULL,
    So_Luong DECIMAL(12,2) NOT NULL,
    Don_Gia DECIMAL(15,2) NOT NULL,
    FOREIGN KEY (Ma_HD) REFERENCES Hoa_Don(Ma_HD),
    CHECK (So_Luong > 0 AND Don_Gia >= 0),
    Loai_Khoan_Thu ENUM('Sản Phẩm','Grooming','Lưu Trú','Phụ Thu','Phí Giao Hàng') NOT NULL,
    Don_Vi_Tinh VARCHAR(30) NOT NULL,
    Thanh_Tien DECIMAL(15,2) GENERATED ALWAYS AS (So_Luong*Don_Gia) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Thanh_Toan
-- Giao dịch thanh toán, đặt cọc và hoàn tiền
-- =========================================================
CREATE TABLE Thanh_Toan (
    Ma_TT VARCHAR(20) PRIMARY KEY,
    Ma_DH VARCHAR(20),
    Ma_DL VARCHAR(20),
    Ma_QG VARCHAR(20),
    Loai_GD ENUM('Thanh Toán','Đặt Cọc','Hoàn Tiền','Quyên Góp') NOT NULL DEFAULT 'Thanh Toán',
    Phuong_Thuc_TT ENUM('Trực Tuyến','COD','Tiền Mặt','Chuyển Khoản') NOT NULL,
    So_Tien DECIMAL(15,2) NOT NULL,
    Cong_Thanh_Toan VARCHAR(50),
    Ma_Tham_Chieu_GD VARCHAR(100),
    Ma_TT_Goc VARCHAR(20),
    Ma_TH VARCHAR(20),
    Ma_NV_Duyet VARCHAR(20),
    Trang_Thai ENUM('Chờ Xác Nhận','Chưa Rõ','Thất Bại','Hết Hạn','Thành Công','Thanh Toán Muộn','Cần Hoàn Tiền','Đã Hoàn Tiền') NOT NULL DEFAULT 'Chờ Xác Nhận',
    Thoi_Diem_TT DATETIME,
    Ghi_Chu TEXT,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Ngay_Cap_Nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Ma_DH) REFERENCES Don_Hang(Ma_DH),
    FOREIGN KEY (Ma_DL) REFERENCES Dat_Lich(Ma_DL),
    FOREIGN KEY (Ma_QG) REFERENCES Quyen_Gop(Ma_QG),
    FOREIGN KEY (Ma_TT_Goc) REFERENCES Thanh_Toan(Ma_TT),
    FOREIGN KEY (Ma_TH) REFERENCES Tra_Hang(Ma_TH),
    FOREIGN KEY (Ma_NV_Duyet) REFERENCES Nhan_Vien(Ma_NV),
    UNIQUE (Cong_Thanh_Toan,Ma_Tham_Chieu_GD),
    INDEX (Ma_DH,Trang_Thai),
    INDEX (Ma_DL,Trang_Thai),
    INDEX (Ma_QG,Trang_Thai),
    CHECK ((Ma_DH IS NOT NULL)+(Ma_DL IS NOT NULL)+(Ma_QG IS NOT NULL)=1 AND So_Tien > 0),
    CHECK ((Loai_GD<>'Hoàn Tiền' AND Ma_TT_Goc IS NULL AND Ma_TH IS NULL) OR (Loai_GD='Hoàn Tiền' AND Ma_TT_Goc IS NOT NULL)),
    Request_Key VARCHAR(64) UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =========================================================
-- Bo_Dem_Dinh_Danh
-- Bộ đếm cấp mã theo tiền tố
-- =========================================================
CREATE TABLE Bo_Dem_Dinh_Danh (
    Tien_To CHAR(2) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    So_Cuoi BIGINT UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Khởi tạo dãy mã trên schema trống để Backend có thể cấp mã ngay.
-- Sau khi nạp fixture có mã tĩnh, đồng bộ lại mốc bằng migration bộ đếm trước khi ghi.
INSERT INTO Bo_Dem_Dinh_Danh (Tien_To, So_Cuoi) VALUES
    ('KH',0), ('TC',0), ('DL',0), ('DH',0), ('HD',0), ('TT',0),
    ('DV',0), ('DP',0), ('DM',0), ('SK',0), ('SP',0), ('TH',0),
    ('GH',0), ('NV',0), ('PC',0), ('PT',0), ('DN',0), ('TK',0);

-- Kiểm tra sau khi tạo bảng
SELECT COUNT(*) AS So_Bang FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE';
