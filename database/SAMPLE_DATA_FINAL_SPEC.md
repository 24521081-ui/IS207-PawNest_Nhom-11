# Đặc tả dữ liệu Sample Data Final · PawNest

## A. Môi trường và nguồn đối chiếu

- Nhánh `merge/desktop_final_v2`, commit nền `0eff2c5`. Kiểm tra trên working tree của đợt F01–F14 ngày 24/12/2026.
- MySQL Community Server 8.4.11, schema local `paw_nest`. Máy Windows lưu tên bảng thường trong metadata. SQL trong repo dùng tên hỗn hợp theo quy ước dự án. MySQL trả giờ offset +07:00, PHP CLI mặc định Europe/Berlin. API vòng đời dịch vụ sử dụng Asia/Ho_Chi_Minh và phiên SQL +07:00. Khi mô phỏng ở nhiều máy, đặt timezone cho từng tiến trình tạo dữ liệu.
- Khởi tạo schema trống bằng `01_Tables.sql` → `02_Functions.sql` → `03_Triggers.sql` → `04_Procedures.sql` → `05_Views.sql` → `06_Events.sql`. `00_Drop_Objects.sql` dùng để xóa schema. `09_Test_Cases.sql` chứa kịch bản kiểm thử; xem nội dung trước khi thực thi.
- Đối chiếu migration theo phụ thuộc trên schema trống hoặc bản sao cô lập. Sau 01–06, áp dụng `20261223_BO_DEM_DINH_DANH.sql`, `20261223_tiep_nhan_dat_lich.sql`, `20261223_phan_cong_le_tan.sql`, `20261223_RECEPTION_HANDOVER.sql`, `20261223_Phan_Ca_Cham_Soc.sql`, `20261223_Nhiem_Vu_Luu_Tru.sql`, rồi `20261224_KIEM_KE_GUI_DUYET.sql` của đợt này. Nhiệm vụ lưu trú tham chiếu cặp phòng–thú, phân công lưu trú và nhật ký trong schema nền. Local thiếu `phan_ca_cham_soc`, `nhiem_vu_luu_tru` và chưa có trạng thái kiểm kê Chờ Duyệt.
- Dữ liệu có sẵn gồm `08_Sample_Data_v3.sql` và các kịch bản trong `samples/`: `BOOKING_FINAL_SAMPLE_DATA.sql`, `SERVICE_LIFECYCLE_SAMPLE_DATA.php`, `SERVICE_LIFECYCLE_SAMPLE_DATA.sql`, `SERVICE_LIFECYCLE_CHECKS.sql`, `RECEPTION_OVERVIEW_SAMPLE_DATA.sql`, `RECEPTION_CALENDAR_SAMPLE_DATA.sql`, `RECEPTION_ASSIGNMENT_SAMPLE_DATA.php`, `RECEPTION_INTAKE_SAMPLE_DATA.php`, `RECEPTION_CHECKOUT_SAMPLE.php`, `RECEPTION_DEMO_WEEK.php`, `RECEPTION_VISITS_20261223.php` và `TEN_NHAN_VIEN_MAU.sql`. Tra [tài liệu chạy fixture](samples/README.md) trước khi chọn kịch bản. Một số tệp chỉ đọc hoặc kiểm tra. Một số PHP chỉ ghi khi có cờ apply.

## B. Data Dictionary · schema local

DDL ghi đầy đủ kiểu cột, NULL, mặc định, ENUM, PK, FK, UNIQUE, CHECK, cột sinh và index. Tên bảng dưới đây giữ đúng chữ hoa/thường của metadata live. Quan hệ nghiệp vụ ở phần C–F.

### `ban_giao_dat_lich`

```sql
CREATE TABLE `ban_giao_dat_lich` (
  `Ma_DL` varchar(20) NOT NULL,
  `Ma_NV` varchar(20) NOT NULL,
  `Thoi_Diem` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_DL`),
  KEY `Ma_NV` (`Ma_NV`),
  CONSTRAINT `ban_giao_dat_lich_ibfk_1` FOREIGN KEY (`Ma_DL`) REFERENCES `dat_lich` (`Ma_DL`),
  CONSTRAINT `ban_giao_dat_lich_ibfk_2` FOREIGN KEY (`Ma_NV`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `bang_gia_luu_tru`

```sql
CREATE TABLE `bang_gia_luu_tru` (
  `Ma_BG` varchar(20) NOT NULL,
  `Ma_Loai_Phong` varchar(20) NOT NULL,
  `Ten_Goi` varchar(100) NOT NULL,
  `So_Gio` int unsigned NOT NULL,
  `Don_Gia` decimal(15,2) NOT NULL,
  `Dang_Hoat_Dong` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`Ma_BG`),
  UNIQUE KEY `Ma_Loai_Phong` (`Ma_Loai_Phong`,`So_Gio`),
  CONSTRAINT `bang_gia_luu_tru_ibfk_1` FOREIGN KEY (`Ma_Loai_Phong`) REFERENCES `loai_phong` (`Ma_Loai_Phong`),
  CONSTRAINT `bang_gia_luu_tru_chk_1` CHECK (((`So_Gio` > 0) and (`Don_Gia` > 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `bien_dong_tk`

```sql
CREATE TABLE `bien_dong_tk` (
  `Ma_BD_TK` bigint unsigned NOT NULL AUTO_INCREMENT,
  `Ma_Kho` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `Ma_NV_Ghi_Nhan` varchar(20) DEFAULT NULL,
  `Loai_Bien_Dong` enum('RECEIPT','ORDER_HOLD','ORDER_RELEASE','ORDER_OUT','POS_OUT','GROOMING_OUT','RETURN_IN','AUDIT','WASTE') NOT NULL,
  `SL_Bien_Dong_Thuc_Te` decimal(16,3) NOT NULL DEFAULT '0.000',
  `SL_Bien_Dong_Giu_Cho` decimal(16,3) NOT NULL DEFAULT '0.000',
  `Thoi_Diem_Phat_Sinh` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ma_Chung_Tu_Tham_Chieu` varchar(40) NOT NULL,
  `Ly_Do` text,
  PRIMARY KEY (`Ma_BD_TK`),
  UNIQUE KEY `Loai_Bien_Dong` (`Loai_Bien_Dong`,`Ma_Chung_Tu_Tham_Chieu`,`Ma_Kho`,`Ma_SKU`),
  KEY `Ma_Kho` (`Ma_Kho`,`Ma_SKU`),
  KEY `Ma_NV_Ghi_Nhan` (`Ma_NV_Ghi_Nhan`),
  CONSTRAINT `bien_dong_tk_ibfk_1` FOREIGN KEY (`Ma_Kho`, `Ma_SKU`) REFERENCES `ton_kho` (`Ma_Kho`, `Ma_SKU`),
  CONSTRAINT `bien_dong_tk_ibfk_2` FOREIGN KEY (`Ma_NV_Ghi_Nhan`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `bien_dong_tk_chk_1` CHECK (((`SL_Bien_Dong_Thuc_Te` <> 0) or (`SL_Bien_Dong_Giu_Cho` <> 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `bo_dem_dinh_danh`

```sql
CREATE TABLE `bo_dem_dinh_danh` (
  `Tien_To` char(2) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `So_Cuoi` bigint unsigned NOT NULL,
  PRIMARY KEY (`Tien_To`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ca_lam`

```sql
CREATE TABLE `ca_lam` (
  `Ma_Ca` bigint unsigned NOT NULL AUTO_INCREMENT,
  `Ma_CN` varchar(20) NOT NULL,
  `Ma_NV` varchar(20) NOT NULL,
  `Ngay` date NOT NULL,
  `Bat_Dau` time NOT NULL,
  `Ket_Thuc` time NOT NULL,
  `Phien_Ban` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`Ma_Ca`),
  UNIQUE KEY `Ma_NV` (`Ma_NV`,`Ngay`),
  KEY `Ma_CN` (`Ma_CN`,`Ngay`),
  CONSTRAINT `ca_lam_ibfk_1` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`),
  CONSTRAINT `ca_lam_ibfk_2` FOREIGN KEY (`Ma_NV`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `ca_lam_chk_1` CHECK (((`Bat_Dau` >= _utf8mb4'08:00:00') and (`Ket_Thuc` <= _utf8mb4'20:00:00') and (`Bat_Dau` < `Ket_Thuc`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `chi_nhanh`

```sql
CREATE TABLE `chi_nhanh` (
  `Ma_CN` varchar(20) NOT NULL,
  `Ten_CN` varchar(100) NOT NULL,
  `Dia_Chi` varchar(255) NOT NULL,
  `SDT` varchar(20) DEFAULT NULL,
  `Email` varchar(254) DEFAULT NULL,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Phuong_Xa` varchar(100) NOT NULL,
  `Tinh_Thanh` varchar(100) NOT NULL,
  PRIMARY KEY (`Ma_CN`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `chien_dich_qg`

```sql
CREATE TABLE `chien_dich_qg` (
  `Ma_CD_QG` varchar(20) NOT NULL,
  `Ma_DV_Nhan_QG` varchar(20) NOT NULL,
  `Ten_Chien_Dich` varchar(150) NOT NULL,
  `Noi_Dung` text,
  `Ngay_Bat_Dau` datetime NOT NULL,
  `Ngay_Ket_Thuc` datetime DEFAULT NULL,
  `So_Tien_Muc_Tieu` decimal(15,2) DEFAULT NULL,
  `Tong_Da_Nhan` decimal(17,2) NOT NULL DEFAULT '0.00',
  `Trang_Thai` enum('Tạm Dừng','Hoạt Động','Kết Thúc') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  `Ma_NV_Tao` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`Ma_CD_QG`),
  KEY `Ma_DV_Nhan_QG` (`Ma_DV_Nhan_QG`),
  KEY `Ma_NV_Tao` (`Ma_NV_Tao`),
  CONSTRAINT `chien_dich_qg_ibfk_1` FOREIGN KEY (`Ma_DV_Nhan_QG`) REFERENCES `don_vi_nhan_qg` (`Ma_DV_Nhan_QG`),
  CONSTRAINT `chien_dich_qg_ibfk_2` FOREIGN KEY (`Ma_NV_Tao`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `chien_dich_qg_chk_1` CHECK (((`Ngay_Ket_Thuc` is null) or (`Ngay_Ket_Thuc` > `Ngay_Bat_Dau`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `cong_viec_ve_sinh`

```sql
CREATE TABLE `cong_viec_ve_sinh` (
  `Ma_CT_DP` varchar(20) NOT NULL,
  `Ma_NV` varchar(20) DEFAULT NULL,
  `Bat_Dau_Du_Kien` datetime DEFAULT NULL,
  `Ket_Thuc_Du_Kien` datetime DEFAULT NULL,
  `Bat_Dau_Thuc_Te` datetime DEFAULT NULL,
  `Ket_Thuc_Thuc_Te` datetime DEFAULT NULL,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_CT_DP`),
  KEY `Ma_NV` (`Ma_NV`),
  CONSTRAINT `cong_viec_ve_sinh_ibfk_1` FOREIGN KEY (`Ma_CT_DP`) REFERENCES `ct_dat_phong` (`Ma_CT_DP`),
  CONSTRAINT `cong_viec_ve_sinh_ibfk_2` FOREIGN KEY (`Ma_NV`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `cong_viec_ve_sinh_chk_1` CHECK ((((`Bat_Dau_Du_Kien` is null) and (`Ket_Thuc_Du_Kien` is null)) or ((`Bat_Dau_Du_Kien` is not null) and (`Ket_Thuc_Du_Kien` > `Bat_Dau_Du_Kien`))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_dat_dv`

```sql
CREATE TABLE `ct_dat_dv` (
  `Ma_CT_DV` varchar(20) NOT NULL,
  `Ma_DL` varchar(20) NOT NULL,
  `Ma_DV` varchar(20) NOT NULL,
  `Ma_TC` varchar(20) NOT NULL,
  `Bat_Dau_Du_Kien` datetime NOT NULL,
  `Ket_Thuc_Du_Kien` datetime NOT NULL,
  `Don_Gia_Khi_Dat` decimal(15,2) NOT NULL,
  `Trang_Thai` enum('Chờ Xác Nhận','Đã Giữ Chỗ','Đang Thực Hiện','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Chờ Xác Nhận',
  `Ghi_Chu` text,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_CT_DV`),
  UNIQUE KEY `Ma_DL` (`Ma_DL`,`Ma_CT_DV`),
  KEY `Ma_DV` (`Ma_DV`),
  KEY `Ma_TC` (`Ma_TC`),
  CONSTRAINT `ct_dat_dv_ibfk_1` FOREIGN KEY (`Ma_DL`) REFERENCES `dat_lich` (`Ma_DL`),
  CONSTRAINT `ct_dat_dv_ibfk_2` FOREIGN KEY (`Ma_DV`) REFERENCES `dich_vu` (`Ma_DV`),
  CONSTRAINT `ct_dat_dv_ibfk_3` FOREIGN KEY (`Ma_TC`) REFERENCES `thu_cung` (`Ma_TC`),
  CONSTRAINT `ct_dat_dv_chk_1` CHECK (((`Ket_Thuc_Du_Kien` > `Bat_Dau_Du_Kien`) and (`Don_Gia_Khi_Dat` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_dat_phong`

```sql
CREATE TABLE `ct_dat_phong` (
  `Ma_CT_DP` varchar(20) NOT NULL,
  `Ma_DL` varchar(20) NOT NULL,
  `Ma_Phong` varchar(20) NOT NULL,
  `Nhan_Phong_Du_Kien` datetime NOT NULL,
  `Tra_Phong_Du_Kien` datetime NOT NULL,
  `Nhan_Phong_Thuc_Te` datetime DEFAULT NULL,
  `Tra_Phong_Thuc_Te` datetime DEFAULT NULL,
  `Don_Gia_Khi_Dat` decimal(15,2) NOT NULL,
  `Ma_BG` varchar(20) DEFAULT NULL,
  `So_Gio_Goi_Khi_Dat` int unsigned NOT NULL,
  `So_Phut_Ngoai_Goi` int unsigned NOT NULL DEFAULT '0',
  `Gia_Gio_Khi_Dat` decimal(15,2) NOT NULL,
  `So_Luong_Tinh_Gia` int unsigned NOT NULL,
  `Tien_Ngoai_Goi` decimal(15,2) GENERATED ALWAYS AS (round((`Gia_Gio_Khi_Dat` * (floor((`So_Phut_Ngoai_Goi` / 60)) + (case when ((`So_Phut_Ngoai_Goi` % 60) >= 45) then 0.75 when ((`So_Phut_Ngoai_Goi` % 60) >= 30) then 0.5 else 0 end))),0)) STORED,
  `Thanh_Tien` decimal(15,2) GENERATED ALWAYS AS (((`So_Luong_Tinh_Gia` * `Don_Gia_Khi_Dat`) + `Tien_Ngoai_Goi`)) STORED,
  `Trang_Thai` enum('Chờ Xác Nhận','Đã Giữ Chỗ','Đang Lưu Trú','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Chờ Xác Nhận',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_CT_DP`),
  UNIQUE KEY `Ma_DL` (`Ma_DL`,`Ma_CT_DP`),
  KEY `Ma_BG` (`Ma_BG`),
  KEY `Ma_Phong` (`Ma_Phong`,`Trang_Thai`,`Nhan_Phong_Du_Kien`,`Tra_Phong_Du_Kien`),
  CONSTRAINT `ct_dat_phong_ibfk_1` FOREIGN KEY (`Ma_BG`) REFERENCES `bang_gia_luu_tru` (`Ma_BG`),
  CONSTRAINT `ct_dat_phong_ibfk_2` FOREIGN KEY (`Ma_DL`) REFERENCES `dat_lich` (`Ma_DL`),
  CONSTRAINT `ct_dat_phong_ibfk_3` FOREIGN KEY (`Ma_Phong`) REFERENCES `phong` (`Ma_Phong`),
  CONSTRAINT `ct_dat_phong_chk_1` CHECK (((`Tra_Phong_Du_Kien` > `Nhan_Phong_Du_Kien`) and (`Don_Gia_Khi_Dat` >= 0))),
  CONSTRAINT `ct_dat_phong_chk_2` CHECK (((`So_Luong_Tinh_Gia` > 0) and (`Gia_Gio_Khi_Dat` >= 0) and (`So_Gio_Goi_Khi_Dat` > 0))),
  CONSTRAINT `ct_dat_phong_chk_3` CHECK (((`Tra_Phong_Thuc_Te` is null) or ((`Nhan_Phong_Thuc_Te` is not null) and (`Tra_Phong_Thuc_Te` >= `Nhan_Phong_Thuc_Te`))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_don_hang`

```sql
CREATE TABLE `ct_don_hang` (
  `Ma_CT_DH` bigint unsigned NOT NULL AUTO_INCREMENT,
  `Ma_DH` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `Ten_Hang_Khi_Dat` varchar(260) NOT NULL,
  `So_Luong` int unsigned NOT NULL,
  `Don_Gia_Khi_Dat` decimal(15,2) NOT NULL,
  `Gia_Von_Khi_Ban` decimal(15,2) DEFAULT NULL,
  `Tien_Giam_Phan_Bo` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Thanh_Tien` decimal(15,2) GENERATED ALWAYS AS ((`So_Luong` * `Don_Gia_Khi_Dat`)) STORED,
  PRIMARY KEY (`Ma_CT_DH`),
  UNIQUE KEY `Ma_DH` (`Ma_DH`,`Ma_SKU`),
  UNIQUE KEY `Ma_DH_2` (`Ma_DH`,`Ma_CT_DH`),
  KEY `Ma_SKU` (`Ma_SKU`),
  CONSTRAINT `ct_don_hang_ibfk_1` FOREIGN KEY (`Ma_DH`) REFERENCES `don_hang` (`Ma_DH`),
  CONSTRAINT `ct_don_hang_ibfk_2` FOREIGN KEY (`Ma_SKU`) REFERENCES `phien_ban_sp` (`Ma_SKU`),
  CONSTRAINT `ct_don_hang_chk_1` CHECK (((`So_Luong` > 0) and (`Don_Gia_Khi_Dat` >= 0))),
  CONSTRAINT `ct_don_hang_chk_2` CHECK (((`Tien_Giam_Phan_Bo` >= 0) and (`Tien_Giam_Phan_Bo` <= (`So_Luong` * `Don_Gia_Khi_Dat`))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_gio_hang`

```sql
CREATE TABLE `ct_gio_hang` (
  `Ma_GH` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `Ma_CN` varchar(20) NOT NULL,
  `So_Luong` int unsigned NOT NULL,
  `Ngay_Them` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Lan_Cap_Nhat` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `Han_Luu` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `Ma_Phien` varchar(64) DEFAULT NULL,
  PRIMARY KEY (`Ma_GH`,`Ma_SKU`,`Ma_CN`),
  KEY `Han_Luu` (`Han_Luu`),
  KEY `Ma_SKU` (`Ma_SKU`),
  KEY `Ma_CN` (`Ma_CN`),
  CONSTRAINT `ct_gio_hang_ibfk_1` FOREIGN KEY (`Ma_GH`) REFERENCES `gio_hang` (`Ma_GH`),
  CONSTRAINT `ct_gio_hang_ibfk_2` FOREIGN KEY (`Ma_SKU`) REFERENCES `phien_ban_sp` (`Ma_SKU`),
  CONSTRAINT `ct_gio_hang_ibfk_3` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`),
  CONSTRAINT `ct_gio_hang_chk_1` CHECK ((`So_Luong` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_goi_gia_dat_phong`

```sql
CREATE TABLE `ct_goi_gia_dat_phong` (
  `Ma_CT_DP` varchar(20) NOT NULL,
  `Ma_BG` varchar(20) NOT NULL,
  `So_Luong` int unsigned NOT NULL,
  `Don_Gia_Khi_Dat` decimal(15,2) NOT NULL,
  PRIMARY KEY (`Ma_CT_DP`,`Ma_BG`),
  KEY `idx_ct_goi_gia_ma_bg` (`Ma_BG`),
  CONSTRAINT `fk_ct_goi_gia_bang_gia` FOREIGN KEY (`Ma_BG`) REFERENCES `bang_gia_luu_tru` (`Ma_BG`),
  CONSTRAINT `fk_ct_goi_gia_phong` FOREIGN KEY (`Ma_CT_DP`) REFERENCES `ct_dat_phong` (`Ma_CT_DP`),
  CONSTRAINT `ct_goi_gia_dat_phong_chk_1` CHECK (((`So_Luong` > 0) and (`Don_Gia_Khi_Dat` > 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_kiem_ke`

```sql
CREATE TABLE `ct_kiem_ke` (
  `Ma_PKK` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `SL_He_Thong` decimal(16,3) NOT NULL,
  `SL_Thuc_Te` decimal(16,3) NOT NULL,
  `Ma_BD_Cuoi` bigint unsigned NOT NULL,
  `Ly_Do` text,
  PRIMARY KEY (`Ma_PKK`,`Ma_SKU`),
  KEY `Ma_SKU` (`Ma_SKU`),
  CONSTRAINT `ct_kiem_ke_ibfk_1` FOREIGN KEY (`Ma_PKK`) REFERENCES `phieu_kiem_ke` (`Ma_PKK`),
  CONSTRAINT `ct_kiem_ke_ibfk_2` FOREIGN KEY (`Ma_SKU`) REFERENCES `phien_ban_sp` (`Ma_SKU`),
  CONSTRAINT `ct_kiem_ke_chk_1` CHECK (((`SL_He_Thong` >= 0) and (`SL_Thuc_Te` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_pnh`

```sql
CREATE TABLE `ct_pnh` (
  `Ma_CT_PNH` varchar(20) NOT NULL,
  `Ma_PNH` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `So_Luong` decimal(16,3) NOT NULL,
  `Don_Gia_Nhap` decimal(15,2) NOT NULL,
  PRIMARY KEY (`Ma_CT_PNH`),
  UNIQUE KEY `Ma_PNH` (`Ma_PNH`,`Ma_SKU`),
  KEY `Ma_SKU` (`Ma_SKU`),
  CONSTRAINT `ct_pnh_ibfk_1` FOREIGN KEY (`Ma_PNH`) REFERENCES `phieu_nh` (`Ma_PNH`),
  CONSTRAINT `ct_pnh_ibfk_2` FOREIGN KEY (`Ma_SKU`) REFERENCES `phien_ban_sp` (`Ma_SKU`),
  CONSTRAINT `ct_pnh_chk_1` CHECK (((`So_Luong` > 0) and (`Don_Gia_Nhap` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_tc_dat_phong`

```sql
CREATE TABLE `ct_tc_dat_phong` (
  `Ma_CT_DP` varchar(20) NOT NULL,
  `Ma_TC` varchar(20) NOT NULL,
  `Ghi_Chu` text,
  PRIMARY KEY (`Ma_CT_DP`,`Ma_TC`),
  KEY `Ma_TC` (`Ma_TC`),
  CONSTRAINT `ct_tc_dat_phong_ibfk_1` FOREIGN KEY (`Ma_CT_DP`) REFERENCES `ct_dat_phong` (`Ma_CT_DP`),
  CONSTRAINT `ct_tc_dat_phong_ibfk_2` FOREIGN KEY (`Ma_TC`) REFERENCES `thu_cung` (`Ma_TC`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ct_tra_hang`

```sql
CREATE TABLE `ct_tra_hang` (
  `Ma_TH` varchar(20) NOT NULL,
  `Ma_DH` varchar(20) NOT NULL,
  `Ma_CT_DH` bigint unsigned NOT NULL,
  `SL_Yeu_Cau` int unsigned NOT NULL,
  `SL_Nhap_Lai` int unsigned DEFAULT NULL,
  `SL_Thuc_Nhan` int unsigned DEFAULT NULL,
  `Ly_Do` text,
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  `Ghi_Chu_Kiem_Tra` text,
  `Tien_Hoan` decimal(15,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`Ma_TH`,`Ma_CT_DH`),
  KEY `Ma_TH` (`Ma_TH`,`Ma_DH`),
  KEY `Ma_DH` (`Ma_DH`,`Ma_CT_DH`),
  CONSTRAINT `ct_tra_hang_ibfk_1` FOREIGN KEY (`Ma_TH`, `Ma_DH`) REFERENCES `tra_hang` (`Ma_TH`, `Ma_DH`),
  CONSTRAINT `ct_tra_hang_ibfk_2` FOREIGN KEY (`Ma_DH`, `Ma_CT_DH`) REFERENCES `ct_don_hang` (`Ma_DH`, `Ma_CT_DH`),
  CONSTRAINT `ct_tra_hang_chk_1` CHECK (((`SL_Yeu_Cau` > 0) and (`SL_Nhap_Lai` <= `SL_Thuc_Nhan`) and (`SL_Thuc_Nhan` <= `SL_Yeu_Cau`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `cthd`

```sql
CREATE TABLE `cthd` (
  `Ma_CTHD` bigint unsigned NOT NULL AUTO_INCREMENT,
  `Ma_HD` varchar(20) NOT NULL,
  `Ten_Khoan_Thu` varchar(260) NOT NULL,
  `So_Luong` decimal(12,2) NOT NULL,
  `Don_Gia` decimal(15,2) NOT NULL,
  `Loai_Khoan_Thu` enum('Sản Phẩm','Grooming','Lưu Trú','Phụ Thu','Phí Giao Hàng') NOT NULL,
  `Don_Vi_Tinh` varchar(30) NOT NULL,
  `Thanh_Tien` decimal(15,2) GENERATED ALWAYS AS ((`So_Luong` * `Don_Gia`)) STORED,
  PRIMARY KEY (`Ma_CTHD`),
  KEY `Ma_HD` (`Ma_HD`),
  CONSTRAINT `cthd_ibfk_1` FOREIGN KEY (`Ma_HD`) REFERENCES `hoa_don` (`Ma_HD`),
  CONSTRAINT `cthd_chk_1` CHECK (((`So_Luong` > 0) and (`Don_Gia` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `danh_muc_dich_vu`

```sql
CREATE TABLE `danh_muc_dich_vu` (
  `Ma_DM_DV` varchar(20) NOT NULL,
  `Ten_DM_DV` varchar(100) NOT NULL,
  `Mo_Ta` text,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_DM_DV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `danh_muc_san_pham`

```sql
CREATE TABLE `danh_muc_san_pham` (
  `Ma_DM_SP` varchar(20) NOT NULL,
  `Ten_DM_SP` varchar(100) NOT NULL,
  `Mo_Ta` text,
  `Bien_Loi_Nhuan_Muc_Tieu` decimal(5,2) DEFAULT NULL,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_DM_SP`),
  CONSTRAINT `danh_muc_san_pham_chk_1` CHECK (((`Bien_Loi_Nhuan_Muc_Tieu` >= 0) and (`Bien_Loi_Nhuan_Muc_Tieu` < 100)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `dat_lich`

```sql
CREATE TABLE `dat_lich` (
  `Ma_DL` varchar(20) NOT NULL,
  `Ma_KH` varchar(20) NOT NULL,
  `Ma_CN` varchar(20) NOT NULL,
  `Trang_Thai` enum('Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành','Đã Hủy','Từ Chối') NOT NULL DEFAULT 'Chờ Duyệt',
  `Ghi_Chu` text,
  `Ly_Do_Huy` text,
  `Ma_NV_Duyet` varchar(20) DEFAULT NULL,
  `Han_Thanh_Toan` datetime DEFAULT NULL,
  `Tong_Tien` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Tien_Coc_Yeu_Cau` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Ngay_Duyet` datetime DEFAULT NULL,
  `Ma_Voucher` varchar(30) DEFAULT NULL,
  `Giam_Gia` decimal(15,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`Ma_DL`),
  KEY `Ma_KH` (`Ma_KH`),
  KEY `Ma_CN` (`Ma_CN`),
  KEY `Ma_NV_Duyet` (`Ma_NV_Duyet`),
  KEY `fk_dat_lich_voucher` (`Ma_Voucher`),
  CONSTRAINT `dat_lich_ibfk_1` FOREIGN KEY (`Ma_KH`) REFERENCES `khach_hang` (`Ma_KH`),
  CONSTRAINT `dat_lich_ibfk_2` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`),
  CONSTRAINT `dat_lich_ibfk_3` FOREIGN KEY (`Ma_NV_Duyet`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `fk_dat_lich_voucher` FOREIGN KEY (`Ma_Voucher`) REFERENCES `voucher` (`Ma_Voucher`),
  CONSTRAINT `dat_lich_chk_1` CHECK ((`Tong_Tien` >= 0)),
  CONSTRAINT `dat_lich_chk_2` CHECK (((`Giam_Gia` >= 0) and (`Giam_Gia` <= `Tong_Tien`))),
  CONSTRAINT `dat_lich_chk_3` CHECK (((`Tien_Coc_Yeu_Cau` >= 0) and (`Tien_Coc_Yeu_Cau` <= (`Tong_Tien` - `Giam_Gia`))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `dia_chi_kh`

```sql
CREATE TABLE `dia_chi_kh` (
  `Ma_DC` bigint unsigned NOT NULL AUTO_INCREMENT,
  `Ma_KH` varchar(20) NOT NULL,
  `Ten_Nguoi_Nhan` varchar(100) NOT NULL,
  `SDT` varchar(20) NOT NULL,
  `Dia_Chi` varchar(255) NOT NULL,
  `Tinh_Thanh` varchar(100) NOT NULL,
  `Mac_Dinh` tinyint(1) NOT NULL DEFAULT '0',
  `Ma_KH_Mac_Dinh` varchar(20) GENERATED ALWAYS AS (if(`Mac_Dinh`,`Ma_KH`,NULL)) STORED,
  `Phuong_Xa` varchar(100) NOT NULL,
  `Loai_Dia_Chi` enum('Nhà Riêng','Văn Phòng') DEFAULT 'Nhà Riêng',
  PRIMARY KEY (`Ma_DC`),
  UNIQUE KEY `Ma_KH_Mac_Dinh` (`Ma_KH_Mac_Dinh`),
  KEY `Ma_KH` (`Ma_KH`),
  CONSTRAINT `dia_chi_kh_ibfk_1` FOREIGN KEY (`Ma_KH`) REFERENCES `khach_hang` (`Ma_KH`),
  CONSTRAINT `dia_chi_kh_chk_1` CHECK ((`Mac_Dinh` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `dich_vu`

```sql
CREATE TABLE `dich_vu` (
  `Ma_DV` varchar(20) NOT NULL,
  `Ma_DM_DV` varchar(20) NOT NULL,
  `Ten_DV` varchar(150) NOT NULL,
  `Gia_DV` decimal(15,2) NOT NULL,
  `Thoi_Luong_Phut` int unsigned NOT NULL,
  `Loai_TC_Tiep_Nhan` varchar(30) DEFAULT NULL,
  `Mo_Ta` text,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_DV`),
  KEY `Ma_DM_DV` (`Ma_DM_DV`),
  CONSTRAINT `dich_vu_ibfk_1` FOREIGN KEY (`Ma_DM_DV`) REFERENCES `danh_muc_dich_vu` (`Ma_DM_DV`),
  CONSTRAINT `dich_vu_chk_1` CHECK (((`Gia_DV` >= 0) and (`Thoi_Luong_Phut` > 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `dich_vu_chi_nhanh`

```sql
CREATE TABLE `dich_vu_chi_nhanh` (
  `Ma_CN` varchar(20) NOT NULL,
  `Ma_DV` varchar(20) NOT NULL,
  `Dang_Mo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`Ma_CN`,`Ma_DV`),
  KEY `Ma_DV` (`Ma_DV`),
  CONSTRAINT `dich_vu_chi_nhanh_ibfk_1` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`),
  CONSTRAINT `dich_vu_chi_nhanh_ibfk_2` FOREIGN KEY (`Ma_DV`) REFERENCES `dich_vu` (`Ma_DV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `dinh_muc_vat_tu_dv`

```sql
CREATE TABLE `dinh_muc_vat_tu_dv` (
  `Ma_Dinh_Muc` bigint unsigned NOT NULL AUTO_INCREMENT,
  `Ma_DV` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `Loai_TC` varchar(30) NOT NULL,
  `Can_Nang_Tu` decimal(6,2) NOT NULL,
  `Can_Nang_Den` decimal(6,2) NOT NULL,
  `Luong_Tieu_Hao` decimal(16,3) NOT NULL,
  `Ghi_Chu` text,
  PRIMARY KEY (`Ma_Dinh_Muc`),
  UNIQUE KEY `Ma_DV` (`Ma_DV`,`Ma_SKU`,`Loai_TC`,`Can_Nang_Tu`,`Can_Nang_Den`),
  KEY `Ma_SKU` (`Ma_SKU`),
  CONSTRAINT `dinh_muc_vat_tu_dv_ibfk_1` FOREIGN KEY (`Ma_DV`) REFERENCES `dich_vu` (`Ma_DV`),
  CONSTRAINT `dinh_muc_vat_tu_dv_ibfk_2` FOREIGN KEY (`Ma_SKU`) REFERENCES `phien_ban_sp` (`Ma_SKU`),
  CONSTRAINT `dinh_muc_vat_tu_dv_chk_1` CHECK (((`Can_Nang_Tu` >= 0) and (`Can_Nang_Den` > `Can_Nang_Tu`) and (`Luong_Tieu_Hao` > 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `don_hang`

```sql
CREATE TABLE `don_hang` (
  `Ma_DH` varchar(20) NOT NULL,
  `Ma_KH` varchar(20) DEFAULT NULL,
  `Ma_CN` varchar(20) NOT NULL,
  `Ma_NV_Ho_Tro` varchar(20) DEFAULT NULL,
  `Ma_Voucher` varchar(30) DEFAULT NULL,
  `Ma_PTG` varchar(20) DEFAULT NULL,
  `Kenh_Ban` enum('Trực Tuyến','POS') NOT NULL,
  `Phuong_Thuc_TT` enum('COD','Trực Tuyến','Tiền Mặt','Chuyển Khoản') NOT NULL,
  `Trang_Thai` enum('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy') NOT NULL,
  `Ten_Nguoi_Nhan` varchar(100) DEFAULT NULL,
  `SDT_Nguoi_Nhan` varchar(20) DEFAULT NULL,
  `Dia_Chi_Giao_Hang` varchar(400) DEFAULT NULL,
  `Loi_Nhan` text,
  `Ly_Do_Huy` text,
  `Han_Thanh_Toan` datetime DEFAULT NULL,
  `Tien_Hang` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Phi_Giao` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Giam_Tien_Hang` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Giam_Phi_Giao` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Tong_Tien` decimal(15,2) GENERATED ALWAYS AS ((((`Tien_Hang` + `Phi_Giao`) - `Giam_Tien_Hang`) - `Giam_Phi_Giao`)) STORED,
  `Request_Key` varchar(64) DEFAULT NULL,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Khoang_Cach_Giao` decimal(10,2) DEFAULT NULL,
  `Ngay_Hoan_Thanh` datetime DEFAULT NULL,
  PRIMARY KEY (`Ma_DH`),
  UNIQUE KEY `Request_Key` (`Request_Key`),
  KEY `Ma_KH` (`Ma_KH`),
  KEY `Ma_CN` (`Ma_CN`),
  KEY `Ma_NV_Ho_Tro` (`Ma_NV_Ho_Tro`),
  KEY `Ma_Voucher` (`Ma_Voucher`),
  KEY `Ma_PTG` (`Ma_PTG`),
  KEY `Trang_Thai` (`Trang_Thai`,`Han_Thanh_Toan`),
  CONSTRAINT `don_hang_ibfk_1` FOREIGN KEY (`Ma_KH`) REFERENCES `khach_hang` (`Ma_KH`),
  CONSTRAINT `don_hang_ibfk_2` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`),
  CONSTRAINT `don_hang_ibfk_3` FOREIGN KEY (`Ma_NV_Ho_Tro`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `don_hang_ibfk_4` FOREIGN KEY (`Ma_Voucher`) REFERENCES `voucher` (`Ma_Voucher`),
  CONSTRAINT `don_hang_ibfk_5` FOREIGN KEY (`Ma_PTG`) REFERENCES `phuong_thuc_giao` (`Ma_PTG`),
  CONSTRAINT `don_hang_chk_1` CHECK ((((`Kenh_Ban` = _utf8mb4'Trực Tuyến') and (`Ma_KH` is not null) and (`Ma_PTG` is not null) and (`Dia_Chi_Giao_Hang` is not null) and (`Phuong_Thuc_TT` in (_utf8mb4'COD',_utf8mb4'Trực Tuyến'))) or ((`Kenh_Ban` = _utf8mb4'POS') and (`Phuong_Thuc_TT` in (_utf8mb4'Tiền Mặt',_utf8mb4'Chuyển Khoản'))))),
  CONSTRAINT `don_hang_chk_2` CHECK (((`Tien_Hang` >= `Giam_Tien_Hang`) and (`Phi_Giao` >= `Giam_Phi_Giao`) and (`Giam_Tien_Hang` >= 0) and (`Giam_Phi_Giao` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `don_vi_nhan_qg`

```sql
CREATE TABLE `don_vi_nhan_qg` (
  `Ma_DV_Nhan_QG` varchar(20) NOT NULL,
  `Ten_Don_Vi` varchar(150) NOT NULL,
  `Dia_Chi` varchar(255) DEFAULT NULL,
  `SDT` varchar(20) DEFAULT NULL,
  `Email` varchar(254) DEFAULT NULL,
  `Mo_Ta` text,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Website` varchar(500) DEFAULT NULL,
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  `Ma_Ngan_Hang` varchar(20) DEFAULT NULL,
  `So_Tai_Khoan` varchar(30) DEFAULT NULL,
  `Ten_Chu_Tai_Khoan` varchar(150) DEFAULT NULL,
  `Duong_Dan_QR` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`Ma_DV_Nhan_QG`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `gio_hang`

```sql
CREATE TABLE `gio_hang` (
  `Ma_GH` varchar(20) NOT NULL,
  `Ma_KH` varchar(20) NOT NULL,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_GH`),
  UNIQUE KEY `Ma_KH` (`Ma_KH`),
  CONSTRAINT `gio_hang_ibfk_1` FOREIGN KEY (`Ma_KH`) REFERENCES `khach_hang` (`Ma_KH`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `hao_hut_vat_tu`

```sql
CREATE TABLE `hao_hut_vat_tu` (
  `Ma_HH` varchar(20) NOT NULL,
  `Ma_Kho` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `Ma_NV` varchar(20) NOT NULL,
  `So_Luong` decimal(16,3) NOT NULL,
  `Ly_Do` text NOT NULL,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  `Ma_NV_Duyet` varchar(20) DEFAULT NULL,
  `Ngay_Duyet` datetime DEFAULT NULL,
  `Trang_Thai` enum('Chờ Duyệt','Đã Duyệt','Từ Chối') DEFAULT 'Chờ Duyệt',
  PRIMARY KEY (`Ma_HH`),
  KEY `Ma_Kho` (`Ma_Kho`,`Ma_SKU`),
  KEY `Ma_NV` (`Ma_NV`),
  KEY `Ma_NV_Duyet` (`Ma_NV_Duyet`),
  CONSTRAINT `hao_hut_vat_tu_ibfk_1` FOREIGN KEY (`Ma_Kho`, `Ma_SKU`) REFERENCES `ton_kho` (`Ma_Kho`, `Ma_SKU`),
  CONSTRAINT `hao_hut_vat_tu_ibfk_2` FOREIGN KEY (`Ma_NV`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `hao_hut_vat_tu_ibfk_3` FOREIGN KEY (`Ma_NV_Duyet`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `hao_hut_vat_tu_chk_1` CHECK ((`So_Luong` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `hoa_don`

```sql
CREATE TABLE `hoa_don` (
  `Ma_HD` varchar(20) NOT NULL,
  `Ma_DL` varchar(20) DEFAULT NULL,
  `Ma_DH` varchar(20) DEFAULT NULL,
  `Ngay_Lap` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Tong_Tien` decimal(15,2) NOT NULL,
  `Trang_Thai` enum('Nháp','Đã Phát Hành') NOT NULL DEFAULT 'Nháp',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Giam_Gia` decimal(15,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`Ma_HD`),
  UNIQUE KEY `Ma_DL` (`Ma_DL`),
  UNIQUE KEY `Ma_DH` (`Ma_DH`),
  CONSTRAINT `hoa_don_ibfk_1` FOREIGN KEY (`Ma_DL`) REFERENCES `dat_lich` (`Ma_DL`),
  CONSTRAINT `hoa_don_ibfk_2` FOREIGN KEY (`Ma_DH`) REFERENCES `don_hang` (`Ma_DH`),
  CONSTRAINT `hoa_don_chk_1` CHECK (((((`Ma_DL` is not null) + (`Ma_DH` is not null)) = 1) and (`Tong_Tien` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `khach_hang`

```sql
CREATE TABLE `khach_hang` (
  `Ma_KH` varchar(20) NOT NULL,
  `Ma_TK` varchar(20) DEFAULT NULL,
  `Ho_Ten` varchar(100) NOT NULL,
  `SDT` varchar(20) DEFAULT NULL,
  `Email` varchar(254) DEFAULT NULL,
  `Dia_Chi` varchar(255) DEFAULT NULL,
  `Ghi_Chu` text,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_KH`),
  UNIQUE KEY `Ma_TK` (`Ma_TK`),
  CONSTRAINT `khach_hang_ibfk_1` FOREIGN KEY (`Ma_TK`) REFERENCES `tai_khoan` (`Ma_TK`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `kho`

```sql
CREATE TABLE `kho` (
  `Ma_Kho` varchar(20) NOT NULL,
  `Ma_CN` varchar(20) NOT NULL,
  `Ten_Kho` varchar(100) NOT NULL,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  PRIMARY KEY (`Ma_Kho`),
  UNIQUE KEY `Ma_CN` (`Ma_CN`),
  CONSTRAINT `kho_ibfk_1` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ky_nang_ca_lam`

```sql
CREATE TABLE `ky_nang_ca_lam` (
  `Ma_NV` varchar(20) NOT NULL,
  `Ky_Nang` varchar(20) NOT NULL,
  PRIMARY KEY (`Ma_NV`,`Ky_Nang`),
  CONSTRAINT `ky_nang_ca_lam_ibfk_1` FOREIGN KEY (`Ma_NV`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `loai_phong`

```sql
CREATE TABLE `loai_phong` (
  `Ma_Loai_Phong` varchar(20) NOT NULL,
  `Ten_Loai_Phong` varchar(100) NOT NULL,
  `Loai_TC_Tiep_Nhan` varchar(30) DEFAULT NULL,
  `Suc_Chua_Toi_Da` int unsigned NOT NULL,
  `Can_Nang_Toi_Da_Kg` decimal(6,2) DEFAULT NULL,
  `Mo_Ta` text,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Tong_Can_Nang_Toi_Da` decimal(8,2) DEFAULT NULL,
  PRIMARY KEY (`Ma_Loai_Phong`),
  CONSTRAINT `loai_phong_chk_1` CHECK (((`Suc_Chua_Toi_Da` > 0) and ((`Can_Nang_Toi_Da_Kg` is null) or (`Can_Nang_Toi_Da_Kg` > 0))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `nhan_vien`

```sql
CREATE TABLE `nhan_vien` (
  `Ma_NV` varchar(20) NOT NULL,
  `Ma_TK` varchar(20) NOT NULL,
  `Ma_CN` varchar(20) DEFAULT NULL,
  `Ngay_Vao_Lam` date DEFAULT NULL,
  `Luong_Co_Ban` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Ghi_Chu` text,
  `Trang_Thai` enum('Đang Làm Việc','Nghỉ Việc') NOT NULL DEFAULT 'Đang Làm Việc',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `CCCD` char(12) DEFAULT NULL,
  `Ngay_Sinh` date DEFAULT NULL,
  `Dia_Chi` varchar(255) DEFAULT NULL,
  `Ngay_Nghi_Viec` date DEFAULT NULL,
  PRIMARY KEY (`Ma_NV`),
  UNIQUE KEY `Ma_TK` (`Ma_TK`),
  UNIQUE KEY `CCCD` (`CCCD`),
  KEY `Ma_CN` (`Ma_CN`),
  CONSTRAINT `nhan_vien_ibfk_1` FOREIGN KEY (`Ma_TK`) REFERENCES `tai_khoan` (`Ma_TK`),
  CONSTRAINT `nhan_vien_ibfk_2` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`),
  CONSTRAINT `nhan_vien_chk_1` CHECK ((`Luong_Co_Ban` >= 0)),
  CONSTRAINT `nhan_vien_chk_2` CHECK (((`CCCD` is null) or regexp_like(`CCCD`,_utf8mb4'^[0-9]{12}$')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `nhat_ky_luu_tru`

```sql
CREATE TABLE `nhat_ky_luu_tru` (
  `Ma_NK` bigint unsigned NOT NULL AUTO_INCREMENT,
  `Ma_CT_DP` varchar(20) NOT NULL,
  `Ma_TC` varchar(20) NOT NULL,
  `Ma_NV` varchar(20) NOT NULL,
  `Noi_Dung` text NOT NULL,
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  `Thoi_Diem` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Loai_Hoat_Dong` enum('Ăn Uống','Vệ Sinh','Vận Động','Nghỉ Ngơi','Sức Khỏe','Khác') NOT NULL DEFAULT 'Khác',
  PRIMARY KEY (`Ma_NK`),
  KEY `Ma_CT_DP` (`Ma_CT_DP`,`Ma_TC`),
  KEY `Ma_NV` (`Ma_NV`),
  CONSTRAINT `nhat_ky_luu_tru_ibfk_1` FOREIGN KEY (`Ma_CT_DP`, `Ma_TC`) REFERENCES `ct_tc_dat_phong` (`Ma_CT_DP`, `Ma_TC`),
  CONSTRAINT `nhat_ky_luu_tru_ibfk_2` FOREIGN KEY (`Ma_NV`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `pc_dv`

```sql
CREATE TABLE `pc_dv` (
  `Ma_PC_DV` varchar(20) NOT NULL,
  `Ma_CT_DV` varchar(20) NOT NULL,
  `Ma_NV_Giao` varchar(20) NOT NULL,
  `Ma_NV_Thuc_Hien` varchar(20) NOT NULL,
  `Thoi_Diem_Giao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Bat_Dau_Thuc_Te` datetime DEFAULT NULL,
  `Ket_Thuc_Thuc_Te` datetime DEFAULT NULL,
  `Trang_Thai` enum('Đã Phân Công','Đang Thực Hiện','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Đã Phân Công',
  `Ghi_Chu` text,
  PRIMARY KEY (`Ma_PC_DV`),
  UNIQUE KEY `Ma_CT_DV` (`Ma_CT_DV`),
  KEY `Ma_NV_Giao` (`Ma_NV_Giao`),
  KEY `Ma_NV_Thuc_Hien` (`Ma_NV_Thuc_Hien`),
  CONSTRAINT `pc_dv_ibfk_1` FOREIGN KEY (`Ma_CT_DV`) REFERENCES `ct_dat_dv` (`Ma_CT_DV`),
  CONSTRAINT `pc_dv_ibfk_2` FOREIGN KEY (`Ma_NV_Giao`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `pc_dv_ibfk_3` FOREIGN KEY (`Ma_NV_Thuc_Hien`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `pc_luu_tru`

```sql
CREATE TABLE `pc_luu_tru` (
  `Ma_CT_DP` varchar(20) NOT NULL,
  `Ma_NV_Giao` varchar(20) NOT NULL,
  `Ma_NV_Thuc_Hien` varchar(20) NOT NULL,
  `Thoi_Diem_Giao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_CT_DP`),
  KEY `idx_pc_luu_tru_nguoi_giao` (`Ma_NV_Giao`),
  KEY `idx_pc_luu_tru_nguoi_nhan` (`Ma_NV_Thuc_Hien`),
  CONSTRAINT `fk_pc_luu_tru_nguoi_giao` FOREIGN KEY (`Ma_NV_Giao`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `fk_pc_luu_tru_nguoi_nhan` FOREIGN KEY (`Ma_NV_Thuc_Hien`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `fk_pc_luu_tru_phong` FOREIGN KEY (`Ma_CT_DP`) REFERENCES `ct_dat_phong` (`Ma_CT_DP`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `phien_ban_sp`

```sql
CREATE TABLE `phien_ban_sp` (
  `Ma_SKU` varchar(20) NOT NULL,
  `Ma_SP` varchar(20) NOT NULL,
  `Ten_Phan_Loai` varchar(100) NOT NULL,
  `Kich_Thuoc` varchar(50) DEFAULT NULL,
  `Mau_Sac` varchar(50) DEFAULT NULL,
  `Gia_Ban` decimal(15,2) NOT NULL,
  `Gia_Von_Tham_Chieu` decimal(15,2) DEFAULT NULL,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`Ma_SKU`),
  KEY `Ma_SP` (`Ma_SP`),
  CONSTRAINT `phien_ban_sp_ibfk_1` FOREIGN KEY (`Ma_SP`) REFERENCES `san_pham` (`Ma_SP`),
  CONSTRAINT `phien_ban_sp_chk_1` CHECK (((`Gia_Ban` >= 0) and (`Gia_Von_Tham_Chieu` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `phieu_kiem_ke`

```sql
CREATE TABLE `phieu_kiem_ke` (
  `Ma_PKK` varchar(20) NOT NULL,
  `Ma_Kho` varchar(20) NOT NULL,
  `Ma_NV_Lap` varchar(20) NOT NULL,
  `Ma_NV_Duyet` varchar(20) DEFAULT NULL,
  `Trang_Thai` enum('Nháp','Đã Duyệt','Đã Hủy') NOT NULL DEFAULT 'Nháp',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Chot` datetime DEFAULT NULL,
  `Ghi_Chu` text,
  PRIMARY KEY (`Ma_PKK`),
  KEY `Ma_Kho` (`Ma_Kho`),
  KEY `Ma_NV_Lap` (`Ma_NV_Lap`),
  KEY `Ma_NV_Duyet` (`Ma_NV_Duyet`),
  CONSTRAINT `phieu_kiem_ke_ibfk_1` FOREIGN KEY (`Ma_Kho`) REFERENCES `kho` (`Ma_Kho`),
  CONSTRAINT `phieu_kiem_ke_ibfk_2` FOREIGN KEY (`Ma_NV_Lap`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `phieu_kiem_ke_ibfk_3` FOREIGN KEY (`Ma_NV_Duyet`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `phieu_nh`

```sql
CREATE TABLE `phieu_nh` (
  `Ma_PNH` varchar(20) NOT NULL,
  `Ma_Kho` varchar(20) NOT NULL,
  `Ma_NV_Lap` varchar(20) NOT NULL,
  `Ma_NV_Duyet` varchar(20) DEFAULT NULL,
  `Nha_Cung_Cap` varchar(150) DEFAULT NULL,
  `Ngay_Nhap` datetime DEFAULT NULL,
  `Trang_Thai` enum('Nháp','Đã Duyệt','Đã Hủy') NOT NULL DEFAULT 'Nháp',
  `Ghi_Chu` text,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_PNH`),
  KEY `Ma_Kho` (`Ma_Kho`),
  KEY `Ma_NV_Lap` (`Ma_NV_Lap`),
  KEY `Ma_NV_Duyet` (`Ma_NV_Duyet`),
  CONSTRAINT `phieu_nh_ibfk_1` FOREIGN KEY (`Ma_Kho`) REFERENCES `kho` (`Ma_Kho`),
  CONSTRAINT `phieu_nh_ibfk_2` FOREIGN KEY (`Ma_NV_Lap`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `phieu_nh_ibfk_3` FOREIGN KEY (`Ma_NV_Duyet`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `phong`

```sql
CREATE TABLE `phong` (
  `Ma_Phong` varchar(20) NOT NULL,
  `Ma_CN` varchar(20) NOT NULL,
  `Ma_Loai_Phong` varchar(20) NOT NULL,
  `Ten_Phong` varchar(100) NOT NULL,
  `Trang_Thai` enum('Sẵn Sàng','Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động') NOT NULL DEFAULT 'Sẵn Sàng',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Khu_Vuc` varchar(10) NOT NULL,
  PRIMARY KEY (`Ma_Phong`),
  UNIQUE KEY `Ma_CN` (`Ma_CN`,`Ten_Phong`),
  KEY `Ma_Loai_Phong` (`Ma_Loai_Phong`),
  CONSTRAINT `phong_ibfk_1` FOREIGN KEY (`Ma_CN`) REFERENCES `chi_nhanh` (`Ma_CN`),
  CONSTRAINT `phong_ibfk_2` FOREIGN KEY (`Ma_Loai_Phong`) REFERENCES `loai_phong` (`Ma_Loai_Phong`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `phu_thu_dat_lich`

```sql
CREATE TABLE `phu_thu_dat_lich` (
  `Ma_PT` varchar(20) NOT NULL,
  `Ma_DL` varchar(20) NOT NULL,
  `Ma_CT_DP` varchar(20) DEFAULT NULL,
  `Ma_CT_DV` varchar(20) DEFAULT NULL,
  `Loai_Phu_Thu` enum('Trả Muộn','Vật Tư','Chăm Sóc Bổ Sung','Khác') NOT NULL DEFAULT 'Khác',
  `Ma_NV_De_Xuat` varchar(20) NOT NULL,
  `Noi_Dung` varchar(200) NOT NULL,
  `So_Tien` decimal(15,2) NOT NULL,
  `Trang_Thai` enum('Chờ Xác Nhận','Đã Xác Nhận','Từ Chối') NOT NULL DEFAULT 'Chờ Xác Nhận',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Phan_Hoi` datetime DEFAULT NULL,
  PRIMARY KEY (`Ma_PT`),
  KEY `Ma_NV_De_Xuat` (`Ma_NV_De_Xuat`),
  KEY `Ma_DL` (`Ma_DL`,`Ma_CT_DP`),
  KEY `Ma_DL_2` (`Ma_DL`,`Ma_CT_DV`),
  CONSTRAINT `phu_thu_dat_lich_ibfk_1` FOREIGN KEY (`Ma_DL`) REFERENCES `dat_lich` (`Ma_DL`),
  CONSTRAINT `phu_thu_dat_lich_ibfk_2` FOREIGN KEY (`Ma_NV_De_Xuat`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `phu_thu_dat_lich_ibfk_3` FOREIGN KEY (`Ma_DL`, `Ma_CT_DP`) REFERENCES `ct_dat_phong` (`Ma_DL`, `Ma_CT_DP`),
  CONSTRAINT `phu_thu_dat_lich_ibfk_4` FOREIGN KEY (`Ma_DL`, `Ma_CT_DV`) REFERENCES `ct_dat_dv` (`Ma_DL`, `Ma_CT_DV`),
  CONSTRAINT `phu_thu_dat_lich_chk_1` CHECK (((`Ma_CT_DP` is null) or (`Ma_CT_DV` is null))),
  CONSTRAINT `phu_thu_dat_lich_chk_2` CHECK (((`Loai_Phu_Thu` <> _utf8mb4'Trả Muộn') or (`Ma_CT_DP` is not null))),
  CONSTRAINT `phu_thu_dat_lich_chk_3` CHECK ((`So_Tien` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `phuong_thuc_giao`

```sql
CREATE TABLE `phuong_thuc_giao` (
  `Ma_PTG` varchar(20) NOT NULL,
  `Ten_PTG` varchar(100) NOT NULL,
  `Phi_Co_Ban` decimal(15,2) NOT NULL,
  `Dang_Hoat_Dong` tinyint(1) NOT NULL DEFAULT '1',
  `Don_Gia_Km` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Khoang_Cach_Toi_Da` decimal(10,2) DEFAULT NULL,
  `Thoi_Gian_Du_Kien` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`Ma_PTG`),
  CONSTRAINT `phuong_thuc_giao_chk_1` CHECK ((`Phi_Co_Ban` >= 0)),
  CONSTRAINT `phuong_thuc_giao_chk_2` CHECK ((`Don_Gia_Km` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `quyen_gop`

```sql
CREATE TABLE `quyen_gop` (
  `Ma_QG` varchar(20) NOT NULL,
  `Ma_CD_QG` varchar(20) NOT NULL,
  `Ma_KH` varchar(20) DEFAULT NULL,
  `So_Tien` decimal(15,2) NOT NULL,
  `Ten_Nguoi_QG` varchar(100) DEFAULT NULL,
  `An_Danh` tinyint(1) NOT NULL DEFAULT '0',
  `Loi_Nhan` text,
  `Trang_Thai` enum('Chờ Xác Nhận','Thành Công','Đã Hủy') NOT NULL DEFAULT 'Chờ Xác Nhận',
  `Han_Thanh_Toan` datetime NOT NULL,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Noi_Dung_CK` varchar(100) DEFAULT NULL,
  `Duong_Dan_Minh_Chung` varchar(500) DEFAULT NULL,
  `Ma_NV_Xac_Nhan` varchar(20) DEFAULT NULL,
  `Ngay_Xac_Nhan` datetime DEFAULT NULL,
  PRIMARY KEY (`Ma_QG`),
  UNIQUE KEY `Noi_Dung_CK` (`Noi_Dung_CK`),
  KEY `Ma_CD_QG` (`Ma_CD_QG`),
  KEY `Ma_KH` (`Ma_KH`),
  KEY `Ma_NV_Xac_Nhan` (`Ma_NV_Xac_Nhan`),
  CONSTRAINT `quyen_gop_ibfk_1` FOREIGN KEY (`Ma_CD_QG`) REFERENCES `chien_dich_qg` (`Ma_CD_QG`),
  CONSTRAINT `quyen_gop_ibfk_2` FOREIGN KEY (`Ma_KH`) REFERENCES `khach_hang` (`Ma_KH`),
  CONSTRAINT `quyen_gop_ibfk_3` FOREIGN KEY (`Ma_NV_Xac_Nhan`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `quyen_gop_chk_1` CHECK ((`So_Tien` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `san_pham`

```sql
CREATE TABLE `san_pham` (
  `Ma_SP` varchar(20) NOT NULL,
  `Ma_DM_SP` varchar(20) NOT NULL,
  `Ten_SP` varchar(150) NOT NULL,
  `Loai_SP` enum('Bán Hàng','Vật Tư','Cả Hai') NOT NULL,
  `Don_Vi_Tinh` varchar(30) NOT NULL,
  `Mo_Ta` text,
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  `Trang_Thai` enum('Hoạt Động','Ngừng Hoạt Động') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_SP`),
  KEY `Ma_DM_SP` (`Ma_DM_SP`),
  CONSTRAINT `san_pham_ibfk_1` FOREIGN KEY (`Ma_DM_SP`) REFERENCES `danh_muc_san_pham` (`Ma_DM_SP`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `tai_khoan`

```sql
CREATE TABLE `tai_khoan` (
  `Ma_TK` varchar(20) NOT NULL,
  `Ma_VT` varchar(20) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `Mat_Khau_Bam` varchar(255) NOT NULL,
  `Ho_Ten` varchar(100) NOT NULL,
  `SDT` varchar(20) DEFAULT NULL,
  `Trang_Thai` enum('Hoạt Động','Khóa') NOT NULL DEFAULT 'Hoạt Động',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_TK`),
  UNIQUE KEY `Email` (`Email`),
  UNIQUE KEY `SDT` (`SDT`),
  KEY `Ma_VT` (`Ma_VT`),
  CONSTRAINT `tai_khoan_ibfk_1` FOREIGN KEY (`Ma_VT`) REFERENCES `vai_tro` (`Ma_VT`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `thanh_toan`

```sql
CREATE TABLE `thanh_toan` (
  `Ma_TT` varchar(20) NOT NULL,
  `Ma_DH` varchar(20) DEFAULT NULL,
  `Ma_DL` varchar(20) DEFAULT NULL,
  `Ma_QG` varchar(20) DEFAULT NULL,
  `Loai_GD` enum('Thanh Toán','Đặt Cọc','Hoàn Tiền','Quyên Góp') NOT NULL DEFAULT 'Thanh Toán',
  `Phuong_Thuc_TT` enum('Trực Tuyến','COD','Tiền Mặt','Chuyển Khoản') NOT NULL,
  `So_Tien` decimal(15,2) NOT NULL,
  `Cong_Thanh_Toan` varchar(50) DEFAULT NULL,
  `Ma_Tham_Chieu_GD` varchar(100) DEFAULT NULL,
  `Ma_TT_Goc` varchar(20) DEFAULT NULL,
  `Ma_TH` varchar(20) DEFAULT NULL,
  `Ma_NV_Duyet` varchar(20) DEFAULT NULL,
  `Trang_Thai` enum('Chờ Xác Nhận','Chưa Rõ','Thất Bại','Hết Hạn','Thành Công','Thanh Toán Muộn','Cần Hoàn Tiền','Đã Hoàn Tiền') NOT NULL DEFAULT 'Chờ Xác Nhận',
  `Thoi_Diem_TT` datetime DEFAULT NULL,
  `Ghi_Chu` text,
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Request_Key` varchar(64) DEFAULT NULL,
  PRIMARY KEY (`Ma_TT`),
  UNIQUE KEY `Cong_Thanh_Toan` (`Cong_Thanh_Toan`,`Ma_Tham_Chieu_GD`),
  UNIQUE KEY `Request_Key` (`Request_Key`),
  KEY `Ma_TT_Goc` (`Ma_TT_Goc`),
  KEY `Ma_TH` (`Ma_TH`),
  KEY `Ma_NV_Duyet` (`Ma_NV_Duyet`),
  KEY `Ma_DH` (`Ma_DH`,`Trang_Thai`),
  KEY `Ma_DL` (`Ma_DL`,`Trang_Thai`),
  KEY `Ma_QG` (`Ma_QG`,`Trang_Thai`),
  CONSTRAINT `thanh_toan_ibfk_1` FOREIGN KEY (`Ma_DH`) REFERENCES `don_hang` (`Ma_DH`),
  CONSTRAINT `thanh_toan_ibfk_2` FOREIGN KEY (`Ma_DL`) REFERENCES `dat_lich` (`Ma_DL`),
  CONSTRAINT `thanh_toan_ibfk_3` FOREIGN KEY (`Ma_QG`) REFERENCES `quyen_gop` (`Ma_QG`),
  CONSTRAINT `thanh_toan_ibfk_4` FOREIGN KEY (`Ma_TT_Goc`) REFERENCES `thanh_toan` (`Ma_TT`),
  CONSTRAINT `thanh_toan_ibfk_5` FOREIGN KEY (`Ma_TH`) REFERENCES `tra_hang` (`Ma_TH`),
  CONSTRAINT `thanh_toan_ibfk_6` FOREIGN KEY (`Ma_NV_Duyet`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `thanh_toan_chk_1` CHECK ((((((`Ma_DH` is not null) + (`Ma_DL` is not null)) + (`Ma_QG` is not null)) = 1) and (`So_Tien` > 0))),
  CONSTRAINT `thanh_toan_chk_2` CHECK ((((`Loai_GD` <> _utf8mb4'Hoàn Tiền') and (`Ma_TT_Goc` is null) and (`Ma_TH` is null)) or ((`Loai_GD` = _utf8mb4'Hoàn Tiền') and (`Ma_TT_Goc` is not null))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `thu_cung`

```sql
CREATE TABLE `thu_cung` (
  `Ma_TC` varchar(20) NOT NULL,
  `Ma_KH` varchar(20) NOT NULL,
  `Ten_TC` varchar(100) NOT NULL,
  `Loai` varchar(30) NOT NULL,
  `Giong` varchar(100) DEFAULT NULL,
  `Gioi_Tinh` varchar(15) DEFAULT NULL,
  `Ngay_Sinh` date DEFAULT NULL,
  `Can_Nang_Kg` decimal(6,2) DEFAULT NULL,
  `Ghi_Chu_Suc_Khoe` text,
  `Duong_Dan_Anh` varchar(500) DEFAULT NULL,
  `Dang_Hoat_Dong` tinyint(1) NOT NULL DEFAULT '1',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_TC`),
  KEY `Ma_KH` (`Ma_KH`),
  CONSTRAINT `thu_cung_ibfk_1` FOREIGN KEY (`Ma_KH`) REFERENCES `khach_hang` (`Ma_KH`),
  CONSTRAINT `thu_cung_chk_1` CHECK ((`Can_Nang_Kg` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `tiep_nhan_dat_lich`

```sql
CREATE TABLE `tiep_nhan_dat_lich` (
  `Ma_DL` varchar(20) NOT NULL,
  `Ma_NV` varchar(20) NOT NULL,
  `Gio_Hen` datetime NOT NULL,
  `Thoi_Diem` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ma_DL`),
  KEY `Thoi_Diem` (`Thoi_Diem`),
  KEY `Ma_NV` (`Ma_NV`),
  CONSTRAINT `tiep_nhan_dat_lich_ibfk_1` FOREIGN KEY (`Ma_DL`) REFERENCES `dat_lich` (`Ma_DL`),
  CONSTRAINT `tiep_nhan_dat_lich_ibfk_2` FOREIGN KEY (`Ma_NV`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `ton_kho`

```sql
CREATE TABLE `ton_kho` (
  `Ma_Kho` varchar(20) NOT NULL,
  `Ma_SKU` varchar(20) NOT NULL,
  `SL_Ton_Thuc_Te` decimal(16,3) NOT NULL DEFAULT '0.000',
  `SL_Giu_Cho` decimal(16,3) NOT NULL DEFAULT '0.000',
  `Dinh_Muc_Ton_Toi_Thieu` decimal(16,3) NOT NULL DEFAULT '0.000',
  `SL_Kha_Dung` decimal(16,3) GENERATED ALWAYS AS ((`SL_Ton_Thuc_Te` - `SL_Giu_Cho`)) STORED,
  `Ngay_Cap_Nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Gia_Von_Binh_Quan` decimal(15,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`Ma_Kho`,`Ma_SKU`),
  KEY `Ma_SKU` (`Ma_SKU`),
  CONSTRAINT `ton_kho_ibfk_1` FOREIGN KEY (`Ma_Kho`) REFERENCES `kho` (`Ma_Kho`),
  CONSTRAINT `ton_kho_ibfk_2` FOREIGN KEY (`Ma_SKU`) REFERENCES `phien_ban_sp` (`Ma_SKU`),
  CONSTRAINT `ton_kho_chk_1` CHECK (((`SL_Ton_Thuc_Te` >= `SL_Giu_Cho`) and (`SL_Giu_Cho` >= 0) and (`Dinh_Muc_Ton_Toi_Thieu` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `tra_hang`

```sql
CREATE TABLE `tra_hang` (
  `Ma_TH` varchar(20) NOT NULL,
  `Ma_DH` varchar(20) NOT NULL,
  `Ly_Do` text NOT NULL,
  `Minh_Chung` varchar(500) DEFAULT NULL,
  `Ma_NV_Duyet` varchar(20) DEFAULT NULL,
  `Ma_NV_Nhan` varchar(20) DEFAULT NULL,
  `Trang_Thai` enum('Chờ Duyệt','Đã Duyệt','Từ Chối','Đã Nhận Hàng','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Chờ Duyệt',
  `Ngay_Tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Ngay_Nhan` datetime DEFAULT NULL,
  `Ngay_Duyet` datetime DEFAULT NULL,
  `Ly_Do_Tu_Choi` text,
  `Tien_Hoan_Hang` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Tien_Hoan_Phi_Giao` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Tong_Tien_Hoan` decimal(15,2) GENERATED ALWAYS AS ((`Tien_Hoan_Hang` + `Tien_Hoan_Phi_Giao`)) STORED,
  PRIMARY KEY (`Ma_TH`),
  UNIQUE KEY `Ma_TH` (`Ma_TH`,`Ma_DH`),
  KEY `Ma_DH` (`Ma_DH`),
  KEY `Ma_NV_Duyet` (`Ma_NV_Duyet`),
  KEY `Ma_NV_Nhan` (`Ma_NV_Nhan`),
  CONSTRAINT `tra_hang_ibfk_1` FOREIGN KEY (`Ma_DH`) REFERENCES `don_hang` (`Ma_DH`),
  CONSTRAINT `tra_hang_ibfk_2` FOREIGN KEY (`Ma_NV_Duyet`) REFERENCES `nhan_vien` (`Ma_NV`),
  CONSTRAINT `tra_hang_ibfk_3` FOREIGN KEY (`Ma_NV_Nhan`) REFERENCES `nhan_vien` (`Ma_NV`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `vai_tro`

```sql
CREATE TABLE `vai_tro` (
  `Ma_VT` varchar(20) NOT NULL,
  `Ten_VT` varchar(80) NOT NULL,
  PRIMARY KEY (`Ma_VT`),
  UNIQUE KEY `Ten_VT` (`Ten_VT`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### `voucher`

```sql
CREATE TABLE `voucher` (
  `Ma_Voucher` varchar(30) NOT NULL,
  `Loai` enum('Cố Định','Phần Trăm','Phí Giao') NOT NULL,
  `Gia_Tri` decimal(15,2) NOT NULL,
  `Don_Toi_Thieu` decimal(15,2) NOT NULL DEFAULT '0.00',
  `Giam_Toi_Da` decimal(15,2) DEFAULT NULL,
  `Bat_Dau` datetime NOT NULL,
  `Ket_Thuc` datetime NOT NULL,
  `Dang_Hoat_Dong` tinyint(1) NOT NULL DEFAULT '1',
  `Pham_Vi_Ap_Dung` enum('Sản Phẩm','Grooming','Lưu Trú') NOT NULL DEFAULT 'Sản Phẩm',
  `Ten_Voucher` varchar(150) NOT NULL,
  `SL_Phat_Hanh` int unsigned DEFAULT NULL,
  `Gioi_Han_Moi_KH` int unsigned DEFAULT '1',
  PRIMARY KEY (`Ma_Voucher`),
  CONSTRAINT `voucher_chk_1` CHECK (((`Gia_Tri` > 0) and ((`Loai` <> _utf8mb4'Phần Trăm') or (`Gia_Tri` <= 100)) and (`Ket_Thuc` > `Bat_Dau`) and (`Don_Toi_Thieu` >= 0) and ((`Giam_Toi_Da` is null) or (`Giam_Toi_Da` > 0))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### Trigger, function, procedure, event và view

#### Trigger `trg_bang_gia_goi_dp_bu` · BEFORE UPDATE · bang_gia_luu_tru

```sql
BEGIN
    IF (NEW.So_Gio<>OLD.So_Gio OR NEW.Ma_Loai_Phong<>OLD.Ma_Loai_Phong) AND EXISTS(SELECT 1 FROM CT_Goi_Gia_Dat_Phong WHERE Ma_BG=OLD.Ma_BG) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói đã có giao dịch, không đổi số giờ hoặc loại phòng';
    END IF;
END
```

#### Trigger `trg_bien_dong_tk_delete` · BEFORE DELETE · bien_dong_tk

```sql
SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Không sửa hoặc xóa nhật ký kho'
```

#### Trigger `trg_bien_dong_tk_update` · BEFORE UPDATE · bien_dong_tk

```sql
SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Không sửa hoặc xóa nhật ký kho'
```

#### Trigger `trg_ct_dat_dv_bi` · BEFORE INSERT · ct_dat_dv

```sql
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Thu_Cung t ON t.Ma_KH = d.Ma_KH WHERE d.Ma_DL = NEW.Ma_DL AND t.Ma_TC = NEW.Ma_TC AND t.Dang_Hoat_Dong = 1) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thú cưng không thuộc khách hàng hoặc đã ngừng hoạt động';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Dich_Vu_Chi_Nhanh v ON v.Ma_CN = d.Ma_CN JOIN Dich_Vu dv ON dv.Ma_DV = v.Ma_DV WHERE d.Ma_DL = NEW.Ma_DL AND v.Ma_DV = NEW.Ma_DV AND v.Dang_Mo = 1 AND dv.Trang_Thai = 'Hoạt Động') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chi nhánh không cung cấp dịch vụ này';
    END IF;
END
```

#### Trigger `trg_ct_dat_dv_bu` · BEFORE UPDATE · ct_dat_dv

```sql
BEGIN
    IF NEW.Ma_DL <> OLD.Ma_DL OR NEW.Ma_TC <> OLD.Ma_TC OR NEW.Ma_DV <> OLD.Ma_DV THEN
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Thu_Cung t ON t.Ma_KH = d.Ma_KH WHERE d.Ma_DL = NEW.Ma_DL AND t.Ma_TC = NEW.Ma_TC AND t.Dang_Hoat_Dong = 1) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thú cưng không thuộc khách hàng hoặc đã ngừng hoạt động';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Dat_Lich d JOIN Dich_Vu_Chi_Nhanh v ON v.Ma_CN = d.Ma_CN JOIN Dich_Vu dv ON dv.Ma_DV = v.Ma_DV WHERE d.Ma_DL = NEW.Ma_DL AND v.Ma_DV = NEW.Ma_DV AND v.Dang_Mo = 1 AND dv.Trang_Thai = 'Hoạt Động') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chi nhánh không cung cấp dịch vụ này';
    END IF;
    END IF;
    IF NEW.Trang_Thai = 'Hoàn Thành' AND OLD.Trang_Thai NOT IN ('Đang Thực Hiện','Hoàn Thành') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Dịch vụ chưa được thực hiện';
    END IF;
END
```

#### Trigger `trg_ct_dat_phong_bi` · BEFORE INSERT · ct_dat_phong

```sql
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Dat_Lich d ON d.Ma_CN=p.Ma_CN WHERE p.Ma_Phong=NEW.Ma_Phong AND d.Ma_DL=NEW.Ma_DL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không thuộc chi nhánh đặt lịch';
    END IF;
    IF NEW.Ma_BG IS NOT NULL THEN
        IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Bang_Gia_Luu_Tru g ON g.Ma_Loai_Phong=p.Ma_Loai_Phong WHERE p.Ma_Phong=NEW.Ma_Phong AND g.Ma_BG=NEW.Ma_BG) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói giá không phù hợp loại phòng';
        END IF;
    ELSEIF NEW.So_Luong_Tinh_Gia<>1 OR NEW.Gia_Gio_Khi_Dat<>0 OR NEW.So_Phut_Ngoai_Goi<>0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Combo dùng một lượt phòng và dòng gói giá, không dùng giờ lẻ cũ';
    END IF;
    IF EXISTS (SELECT 1 FROM Phong WHERE Ma_Phong=NEW.Ma_Phong AND Trang_Thai IN ('Bảo Trì','Ngừng Hoạt Động')) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không nhận đặt lịch';
    END IF;
    IF NEW.Trang_Thai='Đang Lưu Trú' AND NEW.Nhan_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận nhận phòng';
    END IF;
    IF NEW.Trang_Thai='Hoàn Thành' AND NEW.Tra_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận trả phòng';
    END IF;
END
```

#### Trigger `trg_ct_dat_phong_bu` · BEFORE UPDATE · ct_dat_phong

```sql
BEGIN
    IF NOT (NEW.Ma_Phong<=>OLD.Ma_Phong) OR NOT (NEW.Ma_DL<=>OLD.Ma_DL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không đổi phòng hoặc lịch trực tiếp; hãy đặt lại phòng';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Dat_Lich d ON d.Ma_CN=p.Ma_CN WHERE p.Ma_Phong=NEW.Ma_Phong AND d.Ma_DL=NEW.Ma_DL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không thuộc chi nhánh đặt lịch';
    END IF;
    IF NOT (NEW.Ma_BG<=>OLD.Ma_BG) AND (NEW.Ma_BG IS NULL OR OLD.Ma_BG IS NULL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không đổi giữa legacy và combo trên giao dịch đã tạo';
    END IF;
    IF NEW.Ma_BG IS NOT NULL THEN
        IF NOT EXISTS (SELECT 1 FROM Phong p JOIN Bang_Gia_Luu_Tru g ON g.Ma_Loai_Phong=p.Ma_Loai_Phong WHERE p.Ma_Phong=NEW.Ma_Phong AND g.Ma_BG=NEW.Ma_BG) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói giá không phù hợp loại phòng';
        END IF;
    ELSE
        IF NEW.So_Luong_Tinh_Gia<>1 OR NEW.Gia_Gio_Khi_Dat<>0 OR NEW.So_Phut_Ngoai_Goi<>0
            OR NEW.Don_Gia_Khi_Dat<>(SELECT COALESCE(SUM(So_Luong*Don_Gia_Khi_Dat),0) FROM CT_Goi_Gia_Dat_Phong WHERE Ma_CT_DP=NEW.Ma_CT_DP)
            OR NEW.So_Gio_Goi_Khi_Dat<>(SELECT COALESCE(SUM(c.So_Luong*g.So_Gio),0) FROM CT_Goi_Gia_Dat_Phong c JOIN Bang_Gia_Luu_Tru g ON g.Ma_BG=c.Ma_BG WHERE c.Ma_CT_DP=NEW.Ma_CT_DP) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Tổng tiền và giờ combo phải khớp dòng gói giá';
        END IF;
    END IF;
    IF NEW.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ') AND NEW.Trang_Thai<>OLD.Trang_Thai THEN
        IF EXISTS (SELECT 1 FROM Phong WHERE Ma_Phong=NEW.Ma_Phong AND Trang_Thai IN ('Bảo Trì','Ngừng Hoạt Động')) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng không nhận đặt lịch';
        END IF;
    END IF;
    IF NEW.Trang_Thai='Đang Lưu Trú' AND OLD.Trang_Thai NOT IN ('Đã Giữ Chỗ','Đang Lưu Trú') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Lịch chưa được giữ chỗ';
    END IF;
    IF NEW.Trang_Thai='Đang Lưu Trú' AND NEW.Nhan_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận nhận phòng';
    END IF;
    IF NEW.Trang_Thai='Hoàn Thành' AND NEW.Tra_Phong_Thuc_Te IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Chưa ghi nhận trả phòng';
    END IF;
END
```

#### Trigger `trg_ct_goi_gia_dp_ai` · AFTER INSERT · ct_goi_gia_dat_phong

```sql
BEGIN
    UPDATE CT_Dat_Phong SET Don_Gia_Khi_Dat=(SELECT SUM(So_Luong*Don_Gia_Khi_Dat) FROM CT_Goi_Gia_Dat_Phong WHERE Ma_CT_DP=NEW.Ma_CT_DP),
        So_Gio_Goi_Khi_Dat=(SELECT SUM(c.So_Luong*g.So_Gio) FROM CT_Goi_Gia_Dat_Phong c JOIN Bang_Gia_Luu_Tru g ON g.Ma_BG=c.Ma_BG WHERE c.Ma_CT_DP=NEW.Ma_CT_DP)
        WHERE Ma_CT_DP=NEW.Ma_CT_DP;
END
```

#### Trigger `trg_ct_goi_gia_dp_bd` · BEFORE DELETE · ct_goi_gia_dat_phong

```sql
BEGIN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không xóa dòng gói giá lịch sử';
END
```

#### Trigger `trg_ct_goi_gia_dp_bi` · BEFORE INSERT · ct_goi_gia_dat_phong

```sql
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong=c.Ma_Phong JOIN Bang_Gia_Luu_Tru g ON g.Ma_Loai_Phong=p.Ma_Loai_Phong JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL
        WHERE c.Ma_CT_DP=NEW.Ma_CT_DP AND c.Ma_BG IS NULL AND c.Trang_Thai='Chờ Xác Nhận' AND g.Ma_BG=NEW.Ma_BG
        AND g.Dang_Hoat_Dong=1 AND g.So_Gio IN (1,24,72,168) AND g.Don_Gia=NEW.Don_Gia_Khi_Dat
        AND d.Trang_Thai='Chờ Duyệt' AND d.Han_Thanh_Toan IS NULL
        AND NEW.So_Luong*NEW.Don_Gia_Khi_Dat <= d.Tong_Tien
          - COALESCE((SELECT SUM(r.Thanh_Tien) FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL),0)
          - COALESCE((SELECT SUM(v.Don_Gia_Khi_Dat) FROM CT_Dat_DV v WHERE v.Ma_DL=d.Ma_DL),0)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Gói giá không phù hợp giao dịch phòng hoặc giá đã thay đổi';
    END IF;
END
```

#### Trigger `trg_ct_goi_gia_dp_bu` · BEFORE UPDATE · ct_goi_gia_dat_phong

```sql
BEGIN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Không sửa trực tiếp dòng gói giá đã chốt';
END
```

#### Trigger `trg_ct_tc_dat_phong_bi` · BEFORE INSERT · ct_tc_dat_phong

```sql
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Dat_Lich d ON d.Ma_DL = c.Ma_DL JOIN Thu_Cung t ON t.Ma_KH = d.Ma_KH WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND t.Ma_TC = NEW.Ma_TC AND t.Dang_Hoat_Dong = 1) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thú cưng không hợp lệ hoặc không cùng chủ đặt lịch';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong = c.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong JOIN Thu_Cung t ON t.Ma_TC = NEW.Ma_TC WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND ((l.Loai_TC_Tiep_Nhan IS NOT NULL AND l.Loai_TC_Tiep_Nhan <> t.Loai) OR (l.Can_Nang_Toi_Da_Kg IS NOT NULL AND (t.Can_Nang_Kg IS NULL OR t.Can_Nang_Kg > l.Can_Nang_Toi_Da_Kg)) OR (l.Tong_Can_Nang_Toi_Da IS NOT NULL AND t.Can_Nang_Kg IS NULL))) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Loại hoặc cân nặng thú cưng không phù hợp phòng';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong = c.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND (SELECT COUNT(*) FROM CT_TC_Dat_Phong x WHERE x.Ma_CT_DP = NEW.Ma_CT_DP) >= l.Suc_Chua_Toi_Da) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Vượt sức chứa phòng';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong = c.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong JOIN Thu_Cung t ON t.Ma_TC = NEW.Ma_TC WHERE c.Ma_CT_DP = NEW.Ma_CT_DP AND l.Tong_Can_Nang_Toi_Da IS NOT NULL AND (COALESCE((SELECT SUM(s.Can_Nang_Kg) FROM CT_TC_Dat_Phong x JOIN Thu_Cung s ON s.Ma_TC = x.Ma_TC WHERE x.Ma_CT_DP = NEW.Ma_CT_DP), 0) + t.Can_Nang_Kg > l.Tong_Can_Nang_Toi_Da OR EXISTS (SELECT 1 FROM CT_TC_Dat_Phong x JOIN Thu_Cung s ON s.Ma_TC = x.Ma_TC WHERE x.Ma_CT_DP = NEW.Ma_CT_DP AND s.Can_Nang_Kg IS NULL))) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Vượt tổng cân nặng hoặc thiếu cân nặng';
    END IF;
END
```

#### Trigger `trg_ct_tc_dat_phong_bu` · BEFORE UPDATE · ct_tc_dat_phong

```sql
BEGIN
    IF NEW.Ma_CT_DP <> OLD.Ma_CT_DP OR NEW.Ma_TC <> OLD.Ma_TC THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không đổi mã phòng hoặc thú cưng trực tiếp; hãy xóa và thêm lại khi còn được phép';
    END IF;
END
```

#### Trigger `trg_ct_tra_hang_bi` · BEFORE INSERT · ct_tra_hang

```sql
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH = NEW.Ma_DH AND Ma_CT_DH = NEW.Ma_CT_DH AND So_Luong >= NEW.SL_Yeu_Cau) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Số lượng trả vượt số lượng đã mua';
    END IF;
END
```

#### Trigger `trg_ct_tra_hang_bu` · BEFORE UPDATE · ct_tra_hang

```sql
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH = NEW.Ma_DH AND Ma_CT_DH = NEW.Ma_CT_DH AND So_Luong >= NEW.SL_Yeu_Cau) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Số lượng trả vượt số lượng đã mua';
    END IF;
END
```

#### Trigger `trg_cthd_delete` · BEFORE DELETE · cthd

```sql
BEGIN
    IF EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = OLD.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END
```

#### Trigger `trg_cthd_insert` · BEFORE INSERT · cthd

```sql
BEGIN
    IF EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = NEW.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END
```

#### Trigger `trg_cthd_update` · BEFORE UPDATE · cthd

```sql
BEGIN
    IF EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = OLD.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    )
    OR EXISTS(
        SELECT 1
        FROM Hoa_Don
        WHERE Ma_HD = NEW.Ma_HD
        AND Trang_Thai = 'Đã Phát Hành'
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END
```

#### Trigger `trg_don_hang_bu` · BEFORE UPDATE · don_hang

```sql
BEGIN
    IF OLD.Trang_Thai IN ('Đang Giao','Hoàn Thành') AND NEW.Trang_Thai = 'Đã Hủy' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn đã xuất kho; cần xử lý trả hàng hoặc giao thất bại';
    END IF;
END
```

#### Trigger `trg_hoa_don_delete` · BEFORE DELETE · hoa_don

```sql
BEGIN
    IF OLD.Trang_Thai = 'Đã Phát Hành' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END
```

#### Trigger `trg_hoa_don_update` · BEFORE UPDATE · hoa_don

```sql
BEGIN
    IF OLD.Trang_Thai = 'Đã Phát Hành' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Hóa đơn đã phát hành';
    END IF;
END
```

#### Trigger `trg_nhat_ky_luu_tru_bi` · BEFORE INSERT · nhat_ky_luu_tru

```sql
BEGIN
    IF NOT EXISTS (SELECT 1 FROM CT_Dat_Phong WHERE Ma_CT_DP = NEW.Ma_CT_DP AND Trang_Thai = 'Đang Lưu Trú' AND Nhan_Phong_Thuc_Te <= NEW.Thoi_Diem AND (Tra_Phong_Thuc_Te IS NULL OR NEW.Thoi_Diem <= Tra_Phong_Thuc_Te)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Nhật ký phải nằm trong thời gian lưu trú';
    END IF;
END
```

#### Trigger `trg_phong_bu` · BEFORE UPDATE · phong

```sql
BEGIN
    IF NEW.Trang_Thai IN ('Bảo Trì','Ngừng Hoạt Động') AND NEW.Trang_Thai <> OLD.Trang_Thai AND EXISTS (SELECT 1 FROM CT_Dat_Phong WHERE Ma_Phong = OLD.Ma_Phong AND Trang_Thai = 'Đang Lưu Trú') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phòng đang có thú cưng lưu trú';
    END IF;
END
```

#### Trigger `trg_thanh_toan_delete` · BEFORE DELETE · thanh_toan

```sql
BEGIN
    IF OLD.Trang_Thai = 'Thành Công' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Giao dịch đã thành công';
    END IF;
END
```

#### Trigger `trg_thanh_toan_update` · BEFORE UPDATE · thanh_toan

```sql
BEGIN
    IF OLD.Trang_Thai = 'Thành Công' AND (
        NOT (NEW.Ma_TT <=> OLD.Ma_TT) OR
        NOT (NEW.Ma_DH <=> OLD.Ma_DH) OR
        NOT (NEW.Ma_DL <=> OLD.Ma_DL) OR
        NOT (NEW.Ma_QG <=> OLD.Ma_QG) OR
        NOT (NEW.Loai_GD <=> OLD.Loai_GD) OR
        NOT (NEW.Phuong_Thuc_TT <=> OLD.Phuong_Thuc_TT) OR
        NOT (NEW.So_Tien <=> OLD.So_Tien) OR
        NOT (NEW.Cong_Thanh_Toan <=> OLD.Cong_Thanh_Toan) OR
        NOT (NEW.Ma_Tham_Chieu_GD <=> OLD.Ma_Tham_Chieu_GD) OR
        NOT (NEW.Ma_TT_Goc <=> OLD.Ma_TT_Goc) OR
        NOT (NEW.Ma_TH <=> OLD.Ma_TH) OR
        NOT (NEW.Thoi_Diem_TT <=> OLD.Thoi_Diem_TT) OR
        NOT (NEW.Trang_Thai <=> OLD.Trang_Thai) OR
        NOT (NEW.Request_Key <=> OLD.Request_Key)
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không thay đổi nội dung giao dịch thành công';
    END IF;
END
```

#### Routine `fn_tinh_gia_von_binh_quan` · FUNCTION

```sql
RETURN COALESCE(
    (p_SL_Ton * p_Gia_Von + p_SL_Nhap * p_Gia_Nhap)
    / NULLIF(p_SL_Ton + p_SL_Nhap, 0), 
    0
)
```

#### Routine `fn_tinh_phi_giao_hang` · FUNCTION

```sql
RETURN p_Phi_Co_Ban + p_Khoang_Cach * p_Gia_Km
```

#### Routine `fn_tinh_phu_thu_tra_muon` · FUNCTION

```sql
RETURN CASE
    WHEN p_Tra_Thuc_Te <= p_Tra_Du_Kien THEN 0
    ELSE ROUND(p_Gia_Gio * (
        TIMESTAMPDIFF(HOUR, p_Tra_Du_Kien, p_Tra_Thuc_Te) +
        CASE
            WHEN MOD(TIMESTAMPDIFF(MINUTE, p_Tra_Du_Kien, p_Tra_Thuc_Te), 60) >= 45 THEN 0.75
            WHEN MOD(TIMESTAMPDIFF(MINUTE, p_Tra_Du_Kien, p_Tra_Thuc_Te), 60) >= 30 THEN 0.50
            ELSE 0
        END
    ), 0)
END
```

#### Routine `fn_tinh_so_gio_luu_tru` · FUNCTION

```sql
RETURN CASE
    WHEN p_Ket_Thuc <= p_Bat_Dau THEN 0
    ELSE GREATEST(1, -- đảm bảo tối thiểu 1 giờ 
        TIMESTAMPDIFF(HOUR, p_Bat_Dau, p_Ket_Thuc) + -- tính số giờ trọn vẹn 
        CASE
            WHEN MOD(TIMESTAMPDIFF(MINUTE, p_Bat_Dau, p_Ket_Thuc), 60) >= 45 THEN 0.75  -- chia dư ra bao nhiêu phút thì tính thêm bấy nhiêu % 
            WHEN MOD(TIMESTAMPDIFF(MINUTE, p_Bat_Dau, p_Ket_Thuc), 60) >= 30 THEN 0.50
            ELSE 0
        END
    )
END
```

#### Routine `fn_tinh_tien_giam` · FUNCTION

```sql
RETURN ROUND(GREATEST(0, LEAST(
    p_Tong_Tien,                         -- Không giảm vượt tổng tiền
    IF(p_Phan_Tram = 1,                   -- 1: Giảm theo phần trăm
        p_Tong_Tien * p_Gia_Tri / 100,   -- Tính tiền giảm theo %
        p_Gia_Tri                        -- 0: Giảm số tiền cố định
    ),
    COALESCE(p_Giam_Toi_Da, p_Tong_Tien)  -- Giới hạn giảm, nếu NULL thì lấy tổng tiền
)), 0)
```

#### Routine `sp_bien_dong_ton` · PROCEDURE

```sql
BEGIN
    DECLARE v_Gia DECIMAL(15,2);
    DECLARE v_SL_Ton DECIMAL(16,3);
    DECLARE v_Gia_Cu DECIMAL(15,2);
    IF p_SL_Thuc_Te IS NULL OR p_SL_Giu_Cho IS NULL OR (p_SL_Thuc_Te = 0 AND p_SL_Giu_Cho = 0) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Biến động không hợp lệ';
    END IF;
    SELECT SL_Ton_Thuc_Te,Gia_Von_Binh_Quan INTO v_SL_Ton,v_Gia_Cu FROM Ton_Kho WHERE Ma_Kho=p_Ma_Kho AND Ma_SKU=p_Ma_SKU FOR UPDATE;
    IF v_SL_Ton IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không tìm thấy tồn kho';
    END IF;
    IF p_Loai_Bien_Dong='RECEIPT' THEN
        SELECT c.Don_Gia_Nhap INTO v_Gia FROM CT_PNH c JOIN Phieu_NH p USING(Ma_PNH)
        WHERE p.Ma_PNH=p_Ma_Chung_Tu AND p.Ma_Kho=p_Ma_Kho AND p.Trang_Thai='Đã Duyệt' AND c.Ma_SKU=p_Ma_SKU AND c.So_Luong=p_SL_Thuc_Te;
        IF v_Gia IS NULL OR p_SL_Thuc_Te<=0 OR p_SL_Giu_Cho<>0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phiếu nhập không hợp lệ'; END IF;
        UPDATE Ton_Kho SET Gia_Von_Binh_Quan=fn_tinh_gia_von_binh_quan(v_SL_Ton,v_Gia_Cu,p_SL_Thuc_Te,v_Gia) WHERE Ma_Kho=p_Ma_Kho AND Ma_SKU=p_Ma_SKU;
    END IF;
    IF p_Loai_Bien_Dong = 'RETURN_IN' THEN
        SELECT d.Gia_Von_Khi_Ban INTO v_Gia
        FROM CT_Tra_Hang c JOIN CT_Don_Hang d ON d.Ma_CT_DH = c.Ma_CT_DH
        WHERE c.Ma_TH = p_Ma_Chung_Tu AND d.Ma_SKU = p_Ma_SKU;
        IF v_Gia IS NULL OR p_SL_Thuc_Te <= 0 OR p_SL_Giu_Cho <> 0 THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Giá vốn hàng trả không hợp lệ';
        END IF;
        UPDATE Ton_Kho SET Gia_Von_Binh_Quan = fn_tinh_gia_von_binh_quan(v_SL_Ton,v_Gia_Cu,p_SL_Thuc_Te,v_Gia)
        WHERE Ma_Kho=p_Ma_Kho AND Ma_SKU=p_Ma_SKU;
    END IF;
    UPDATE Ton_Kho
    SET SL_Ton_Thuc_Te = SL_Ton_Thuc_Te + p_SL_Thuc_Te, SL_Giu_Cho = SL_Giu_Cho + p_SL_Giu_Cho
    WHERE Ma_Kho = p_Ma_Kho
    AND Ma_SKU = p_Ma_SKU
    AND SL_Ton_Thuc_Te + p_SL_Thuc_Te >= SL_Giu_Cho + p_SL_Giu_Cho
    AND SL_Giu_Cho + p_SL_Giu_Cho >= 0;
    IF ROW_COUNT() <> 1 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Tồn kho không hợp lệ';
    END IF;
    INSERT INTO Bien_Dong_TK (Ma_Kho, Ma_SKU, Ma_NV_Ghi_Nhan, Loai_Bien_Dong, SL_Bien_Dong_Thuc_Te, SL_Bien_Dong_Giu_Cho, Ma_Chung_Tu_Tham_Chieu)
    VALUES (p_Ma_Kho, p_Ma_SKU, p_Ma_NV, p_Loai_Bien_Dong, p_SL_Thuc_Te, p_SL_Giu_Cho, p_Ma_Chung_Tu);
END
```

#### Routine `sp_giu_cho_don_hang` · PROCEDURE

```sql
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU,So_Luong FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT k.Ma_Kho,d.Trang_Thai INTO v_Kho,v_Trang_Thai FROM Don_Hang d JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE d.Ma_DH=p_Ma_DH AND d.Kenh_Ban='Trực Tuyến' FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai NOT IN ('Chờ Thanh Toán','Chờ Xử Lý') OR NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,0,v_SL,'ORDER_HOLD',p_Ma_DH,p_Ma_NV);
    END LOOP;
    CLOSE cur;

END
```

#### Routine `sp_huy_don_hang` · PROCEDURE

```sql
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU,So_Luong FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT k.Ma_Kho,d.Trang_Thai INTO v_Kho,v_Trang_Thai FROM Don_Hang d JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE d.Ma_DH=p_Ma_DH AND d.Kenh_Ban='Trực Tuyến' FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai NOT IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị') OR NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        IF NOT EXISTS (SELECT 1 FROM Bien_Dong_TK WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU AND Ma_Chung_Tu_Tham_Chieu=p_Ma_DH AND Loai_Bien_Dong='ORDER_HOLD' AND SL_Bien_Dong_Giu_Cho=v_SL) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Đơn chưa giữ đủ hàng';
        END IF;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,0,-v_SL,'ORDER_RELEASE',p_Ma_DH,p_Ma_NV);
    END LOOP;
    CLOSE cur;
    UPDATE Don_Hang SET Trang_Thai='Đã Hủy' WHERE Ma_DH=p_Ma_DH;
END
```

#### Routine `sp_kiem_tra_voucher` · PROCEDURE

```sql
BEGIN
    DECLARE l VARCHAR(30); DECLARE pv VARCHAR(30); DECLARE gt, mn, mx DECIMAL(15,2);
    DECLARE sl, gh, used_all, used_kh INT;
    SELECT Loai,Pham_Vi_Ap_Dung,Gia_Tri,Don_Toi_Thieu,Giam_Toi_Da,SL_Phat_Hanh,Gioi_Han_Moi_KH INTO l,pv,gt,mn,mx,sl,gh
    FROM Voucher WHERE Ma_Voucher=v AND Dang_Hoat_Dong=1 AND NOW()>=Bat_Dau AND NOW()<Ket_Thuc FOR UPDATE;
    IF l IS NULL OR pv<>phamvi OR tien<mn OR (l='Phí Giao' AND (kenh<>'Trực Tuyến' OR phi<=0)) OR (kh IS NULL AND gh IS NOT NULL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Voucher không đủ điều kiện';
    END IF;
    SELECT COUNT(*),COALESCE(SUM(Ma_KH=kh),0) INTO used_all,used_kh FROM (
        SELECT Ma_KH FROM Don_Hang WHERE Ma_Voucher=v AND Trang_Thai<>'Đã Hủy'
        UNION ALL SELECT Ma_KH FROM Dat_Lich WHERE Ma_Voucher=v AND Trang_Thai NOT IN ('Đã Hủy','Từ Chối')
    ) x;
    IF (sl IS NOT NULL AND used_all>=sl) OR (gh IS NOT NULL AND used_kh>=gh) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Voucher hết lượt'; END IF;
    SET giam=fn_tinh_tien_giam(IF(l='Phí Giao',phi,tien),gt,l='Phần Trăm',mx);
END
```

#### Routine `sp_lap_hoa_don_dat_lich` · PROCEDURE

```sql
BEGIN
    DECLARE st VARCHAR(30);
    SELECT Trang_Thai
    INTO st
    FROM Dat_Lich
    WHERE Ma_DL = dl FOR UPDATE;
    IF st IS NULL
    OR st NOT IN('Đang Thực Hiện', 'Hoàn Thành')
    OR EXISTS(
        SELECT 1
        FROM CT_Dat_DV
        WHERE Ma_DL = dl
        AND Trang_Thai NOT IN('Hoàn Thành', 'Đã Hủy')
    )
    OR EXISTS(
        SELECT 1
        FROM CT_Dat_Phong
        WHERE Ma_DL = dl
        AND Trang_Thai NOT IN('Hoàn Thành', 'Đã Hủy')
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Dịch vụ chưa hoàn thành';
    END IF;
    IF EXISTS (SELECT 1 FROM Phu_Thu_Dat_Lich WHERE Ma_DL=dl AND Trang_Thai='Chờ Xác Nhận') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Còn phụ thu chưa xử lý';
    END IF;
    INSERT INTO Hoa_Don (Ma_HD, Ma_DL, Tong_Tien)
    VALUES (hd, dl, 0);
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, d.Ten_DV, 1, c.Don_Gia_Khi_Dat, 'Grooming', 'Lần'
    FROM CT_Dat_DV c
    JOIN Dich_Vu d ON d.Ma_DV = c.Ma_DV
    WHERE c.Ma_DL = dl
    AND c.Trang_Thai = 'Hoàn Thành';
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, CONCAT('Lưu trú ', p.Ten_Phong), c.So_Luong_Tinh_Gia, c.Don_Gia_Khi_Dat, 'Lưu Trú', 'Gói'
    FROM CT_Dat_Phong c
    JOIN Phong p ON p.Ma_Phong = c.Ma_Phong
    WHERE c.Ma_DL = dl
    AND c.Trang_Thai = 'Hoàn Thành';
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, 'Thời gian ngoài gói', 1, Tien_Ngoai_Goi, 'Lưu Trú', 'Lần' FROM CT_Dat_Phong WHERE Ma_DL=dl AND Trang_Thai='Hoàn Thành' AND Tien_Ngoai_Goi>0;
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, Noi_Dung, 1, So_Tien, 'Phụ Thu', 'Lần'
    FROM Phu_Thu_Dat_Lich
    WHERE Ma_DL = dl
    AND Trang_Thai = 'Đã Xác Nhận';
    UPDATE Hoa_Don
    SET Tong_Tien = (
        SELECT COALESCE(SUM(Thanh_Tien), 0)
        FROM CTHD
        WHERE Ma_HD = hd
    ) - (SELECT Giam_Gia FROM Dat_Lich WHERE Ma_DL=dl), Giam_Gia=(SELECT Giam_Gia FROM Dat_Lich WHERE Ma_DL=dl), Trang_Thai = 'Đã Phát Hành'
    WHERE Ma_HD = hd;
END
```

#### Routine `sp_lap_hoa_don_don_hang` · PROCEDURE

```sql
BEGIN
    DECLARE st VARCHAR(30);
    SELECT Trang_Thai
    INTO st
    FROM Don_Hang
    WHERE Ma_DH = dh FOR UPDATE;
    IF st IS NULL
    OR st <> 'Hoàn Thành' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Đơn chưa hoàn thành';
    END IF;
    INSERT INTO Hoa_Don (Ma_HD, Ma_DH, Tong_Tien, Giam_Gia)
    SELECT hd, Ma_DH, Tong_Tien, Giam_Tien_Hang + Giam_Phi_Giao
    FROM Don_Hang
    WHERE Ma_DH = dh;
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, Ten_Hang_Khi_Dat, So_Luong, Don_Gia_Khi_Dat, 'Sản Phẩm', 'Cái'
    FROM CT_Don_Hang
    WHERE Ma_DH = dh;
    INSERT INTO CTHD (Ma_HD, Ten_Khoan_Thu, So_Luong, Don_Gia, Loai_Khoan_Thu, Don_Vi_Tinh)
    SELECT hd, 'Phí giao hàng', 1, Phi_Giao, 'Phí Giao Hàng', 'Lần'
    FROM Don_Hang
    WHERE Ma_DH = dh
    AND Phi_Giao > 0;
    UPDATE Hoa_Don
    SET Trang_Thai = 'Đã Phát Hành'
    WHERE Ma_HD = hd;
END
```

#### Routine `sp_xac_nhan_dat_phong` · PROCEDURE

```sql
BEGIN
    DECLARE v_Phong, v_Khoa VARCHAR(20);
    DECLARE v_Bat_Dau,v_Ket_Thuc DATETIME;
    DECLARE v_Trang_Thai VARCHAR(30);
    SELECT Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Trang_Thai INTO v_Phong,v_Bat_Dau,v_Ket_Thuc,v_Trang_Thai FROM CT_Dat_Phong WHERE Ma_CT_DP=p_Ma_CT_DP FOR UPDATE;
    IF v_Phong IS NULL OR v_Trang_Thai<>'Chờ Xác Nhận' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Lịch phòng không hợp lệ';
    END IF;
    SELECT Ma_Phong INTO v_Khoa FROM Phong WHERE Ma_Phong=v_Phong AND Trang_Thai NOT IN ('Bảo Trì','Ngừng Hoạt Động') FOR UPDATE;
    IF v_Khoa IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phòng không khả dụng';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM CT_TC_Dat_Phong WHERE Ma_CT_DP=p_Ma_CT_DP) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chưa chọn thú cưng';
    END IF;
    IF EXISTS (SELECT 1 FROM CT_Dat_Phong WHERE Ma_Phong=v_Phong AND Ma_CT_DP<>p_Ma_CT_DP AND Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND Nhan_Phong_Du_Kien<v_Ket_Thuc AND Tra_Phong_Du_Kien>v_Bat_Dau FOR UPDATE) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Phòng bị trùng lịch';
    END IF;
    UPDATE CT_Dat_Phong SET Trang_Thai='Đã Giữ Chỗ' WHERE Ma_CT_DP=p_Ma_CT_DP;
END
```

#### Routine `sp_xac_nhan_hao_hut` · PROCEDURE

```sql
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    SELECT Ma_Kho,Ma_SKU,So_Luong,Trang_Thai INTO v_Kho,v_SKU,v_SL,v_Trang_Thai FROM Hao_Hut_Vat_Tu WHERE Ma_HH=p_Ma_HH FOR UPDATE;
    IF v_Trang_Thai IS NULL OR v_Trang_Thai<>'Chờ Duyệt' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu hao hụt không hợp lệ';
    END IF;
    CALL sp_bien_dong_ton(v_Kho,v_SKU,-v_SL,0,'WASTE',p_Ma_HH,p_Ma_NV);
    UPDATE Hao_Hut_Vat_Tu SET Trang_Thai='Đã Duyệt',Ma_NV_Duyet=p_Ma_NV,Ngay_Duyet=NOW() WHERE Ma_HH=p_Ma_HH;
END
```

#### Routine `sp_xac_nhan_kiem_ke` · PROCEDURE

```sql
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Ton DECIMAL(16,3);
    DECLARE v_Moc BIGINT UNSIGNED;
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU, SL_Thuc_Te-SL_He_Thong FROM CT_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT Ma_Kho,Trang_Thai INTO v_Kho,v_Trang_Thai FROM Phieu_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK FOR UPDATE;
    IF v_Trang_Thai IS NULL OR v_Trang_Thai<>'Nháp' OR NOT EXISTS (SELECT 1 FROM CT_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu kiểm kê không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        SET v_Ton=NULL;
        SELECT SL_Ton_Thuc_Te INTO v_Ton FROM Ton_Kho WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU FOR UPDATE;
        SELECT COALESCE(MAX(Ma_BD_TK),0) INTO v_Moc FROM Bien_Dong_TK WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU;
        IF v_Ton IS NULL OR NOT EXISTS (SELECT 1 FROM CT_Kiem_Ke WHERE Ma_PKK=p_Ma_PKK AND Ma_SKU=v_SKU AND SL_He_Thong=v_Ton AND Ma_BD_Cuoi=v_Moc) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Tồn kho đã thay đổi, cần kiểm kê lại';
        END IF;
        IF v_SL<>0 THEN CALL sp_bien_dong_ton(v_Kho,v_SKU,v_SL,0,'AUDIT',p_Ma_PKK,p_Ma_NV); END IF;
    END LOOP;
    CLOSE cur;
    UPDATE Phieu_Kiem_Ke SET Trang_Thai='Đã Duyệt',Ma_NV_Duyet=p_Ma_NV,Ngay_Chot=NOW() WHERE Ma_PKK=p_Ma_PKK;
END
```

#### Routine `sp_xac_nhan_nhap_kho` · PROCEDURE

```sql
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU, So_Luong FROM CT_PNH WHERE Ma_PNH=p_Ma_PNH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT Ma_Kho, Trang_Thai INTO v_Kho,v_Trang_Thai FROM Phieu_NH WHERE Ma_PNH=p_Ma_PNH FOR UPDATE;
    IF v_Trang_Thai IS NULL OR v_Trang_Thai <> 'Nháp' OR NOT EXISTS (SELECT 1 FROM CT_PNH WHERE Ma_PNH=p_Ma_PNH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu nhập không hợp lệ';
    END IF;
    UPDATE Phieu_NH SET Trang_Thai='Đã Duyệt',Ma_NV_Duyet=p_Ma_NV,Ngay_Nhap=NOW() WHERE Ma_PNH=p_Ma_PNH;
    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        INSERT INTO Ton_Kho (Ma_Kho,Ma_SKU) VALUES (v_Kho,v_SKU) ON DUPLICATE KEY UPDATE Ma_SKU=v_SKU;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,v_SL,0,'RECEIPT',p_Ma_PNH,p_Ma_NV);
    END LOOP;
    CLOSE cur;

END
```

#### Routine `sp_xac_nhan_quyen_gop` · PROCEDURE

```sql
BEGIN
    DECLARE cd VARCHAR(20);
    DECLARE tien DECIMAL(15, 2);
    DECLARE st VARCHAR(30);
    SELECT Ma_CD_QG, So_Tien, Trang_Thai
    INTO cd, tien, st
    FROM Quyen_Gop
    WHERE Ma_QG = q FOR UPDATE;
    IF st IS NULL
    OR st <> 'Chờ Xác Nhận' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lượt quyên góp không hợp lệ';
    END IF;
    INSERT INTO Thanh_Toan (Ma_TT, Ma_QG, Loai_GD, Phuong_Thuc_TT, So_Tien, Cong_Thanh_Toan, Ma_Tham_Chieu_GD, Ma_NV_Duyet, Trang_Thai, Thoi_Diem_TT)
    VALUES (tt, q, 'Quyên Góp', 'Chuyển Khoản', tien, 'Đối soát thủ công', ref, nv, 'Thành Công', NOW());
    UPDATE Quyen_Gop
    SET Trang_Thai = 'Thành Công', Ma_NV_Xac_Nhan = nv, Ngay_Xac_Nhan = NOW()
    WHERE Ma_QG = q;
    UPDATE Chien_Dich_QG
    SET Tong_Da_Nhan = Tong_Da_Nhan + tien
    WHERE Ma_CD_QG = cd;
END
```

#### Routine `sp_xac_nhan_tra_hang` · PROCEDURE

```sql
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_DH VARCHAR(20);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT d.Ma_SKU,c.SL_Nhap_Lai FROM CT_Tra_Hang c JOIN CT_Don_Hang d ON d.Ma_CT_DH=c.Ma_CT_DH WHERE c.Ma_TH=p_Ma_TH ORDER BY d.Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT t.Ma_DH,k.Ma_Kho,t.Trang_Thai INTO v_DH,v_Kho,v_Trang_Thai FROM Tra_Hang t JOIN Don_Hang d ON d.Ma_DH=t.Ma_DH JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE t.Ma_TH=p_Ma_TH FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai<>'Đã Duyệt' OR NOT EXISTS (SELECT 1 FROM CT_Tra_Hang WHERE Ma_TH=p_Ma_TH) OR EXISTS (SELECT 1 FROM CT_Tra_Hang WHERE Ma_TH=p_Ma_TH AND (SL_Thuc_Nhan IS NULL OR SL_Nhap_Lai IS NULL)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Phiếu trả hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        IF v_SL>0 THEN CALL sp_bien_dong_ton(v_Kho,v_SKU,v_SL,0,'RETURN_IN',p_Ma_TH,p_Ma_NV); END IF;
    END LOOP;
    CLOSE cur;
    UPDATE Tra_Hang SET Trang_Thai='Đã Nhận Hàng',Ma_NV_Nhan=p_Ma_NV,Ngay_Nhan=NOW() WHERE Ma_TH=p_Ma_TH;
END
```

#### Routine `sp_xuat_kho_don_hang` · PROCEDURE

```sql
BEGIN
    DECLARE v_Kho, v_SKU VARCHAR(20);
    DECLARE v_SL DECIMAL(16,3);
    DECLARE v_Trang_Thai VARCHAR(30);
    DECLARE v_Xong BOOLEAN DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT Ma_SKU,So_Luong FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH ORDER BY Ma_SKU;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Xong = TRUE;
    SELECT k.Ma_Kho,d.Trang_Thai INTO v_Kho,v_Trang_Thai FROM Don_Hang d JOIN Kho k ON k.Ma_CN=d.Ma_CN WHERE d.Ma_DH=p_Ma_DH AND d.Kenh_Ban='Trực Tuyến' FOR UPDATE;
    IF v_Kho IS NULL OR v_Trang_Thai<>'Đang Chuẩn Bị' OR NOT EXISTS (SELECT 1 FROM CT_Don_Hang WHERE Ma_DH=p_Ma_DH) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Đơn hàng không hợp lệ';
    END IF;

    SET v_Xong = FALSE;
    OPEN cur;
    lap: LOOP
        FETCH cur INTO v_SKU, v_SL;
        IF v_Xong THEN LEAVE lap; END IF;
        IF NOT EXISTS (SELECT 1 FROM Bien_Dong_TK WHERE Ma_Kho=v_Kho AND Ma_SKU=v_SKU AND Ma_Chung_Tu_Tham_Chieu=p_Ma_DH AND Loai_Bien_Dong='ORDER_HOLD' AND SL_Bien_Dong_Giu_Cho=v_SL) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Đơn chưa giữ đủ hàng';
        END IF;
        UPDATE CT_Don_Hang c JOIN Ton_Kho t ON t.Ma_SKU=c.Ma_SKU AND t.Ma_Kho=v_Kho SET c.Gia_Von_Khi_Ban=t.Gia_Von_Binh_Quan WHERE c.Ma_DH=p_Ma_DH AND c.Ma_SKU=v_SKU;
        CALL sp_bien_dong_ton(v_Kho,v_SKU,-v_SL,-v_SL,'ORDER_OUT',p_Ma_DH,p_Ma_NV);
    END LOOP;
    CLOSE cur;
    UPDATE Don_Hang SET Trang_Thai='Đang Giao' WHERE Ma_DH=p_Ma_DH;
END
```

#### Event `evt_don_dep_gio_hang` · ENABLED · 1 HOUR

```sql
DELETE
    FROM CT_Gio_Hang
    WHERE Han_Luu <= NOW()
```

#### Event `evt_ket_thuc_chien_dich_qg` · ENABLED · 5 MINUTE

```sql
UPDATE Chien_Dich_QG
    SET Trang_Thai = 'Kết Thúc'
    WHERE Ngay_Ket_Thuc <= NOW()
    AND Trang_Thai <> 'Kết Thúc'
```

#### View `vw_bien_loi_nhuan_sku` · VIEW

```sql
select `k`.`Ma_CN` AS `Ma_CN`,`t`.`Ma_SKU` AS `Ma_SKU`,`p`.`Gia_Ban` AS `Gia_Ban`,`t`.`Gia_Von_Binh_Quan` AS `Gia_Von_Binh_Quan`,((100 * (`p`.`Gia_Ban` - `t`.`Gia_Von_Binh_Quan`)) / nullif(`p`.`Gia_Ban`,0)) AS `Bien_Lai_Gop`,`dm`.`Bien_Loi_Nhuan_Muc_Tieu` AS `Bien_Loi_Nhuan_Muc_Tieu` from ((((`paw_nest`.`ton_kho` `t` join `paw_nest`.`kho` `k` on((`t`.`Ma_Kho` = `k`.`Ma_Kho`))) join `paw_nest`.`phien_ban_sp` `p` on((`t`.`Ma_SKU` = `p`.`Ma_SKU`))) join `paw_nest`.`san_pham` `sp` on((`p`.`Ma_SP` = `sp`.`Ma_SP`))) join `paw_nest`.`danh_muc_san_pham` `dm` on((`sp`.`Ma_DM_SP` = `dm`.`Ma_DM_SP`))) where (`t`.`SL_Ton_Thuc_Te` > 0)
```

#### View `vw_canh_bao_ton_kho` · VIEW

```sql
select `paw_nest`.`vw_ton_kho_chi_nhanh`.`Ma_CN` AS `Ma_CN`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Ten_CN` AS `Ten_CN`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Ma_Kho` AS `Ma_Kho`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Ma_SKU` AS `Ma_SKU`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`SL_Ton_Thuc_Te` AS `SL_Ton_Thuc_Te`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`SL_Giu_Cho` AS `SL_Giu_Cho`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Dinh_Muc_Ton_Toi_Thieu` AS `Dinh_Muc_Ton_Toi_Thieu`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`SL_Kha_Dung` AS `SL_Kha_Dung`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Ngay_Cap_Nhat` AS `Ngay_Cap_Nhat`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Gia_Von_Binh_Quan` AS `Gia_Von_Binh_Quan`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Ten_Phan_Loai` AS `Ten_Phan_Loai`,`paw_nest`.`vw_ton_kho_chi_nhanh`.`Ten_SP` AS `Ten_SP` from `paw_nest`.`vw_ton_kho_chi_nhanh` where (`paw_nest`.`vw_ton_kho_chi_nhanh`.`SL_Kha_Dung` <= `paw_nest`.`vw_ton_kho_chi_nhanh`.`Dinh_Muc_Ton_Toi_Thieu`)
```

#### View `vw_doanh_thu_ban_hang` · VIEW

```sql
select `paw_nest`.`don_hang`.`Ma_CN` AS `Ma_CN`,cast(`paw_nest`.`don_hang`.`Ngay_Hoan_Thanh` as date) AS `Ngay`,sum(`paw_nest`.`don_hang`.`Tong_Tien`) AS `Doanh_So` from `paw_nest`.`don_hang` where (`paw_nest`.`don_hang`.`Trang_Thai` = 'Hoàn Thành') group by `paw_nest`.`don_hang`.`Ma_CN`,cast(`paw_nest`.`don_hang`.`Ngay_Hoan_Thanh` as date)
```

#### View `vw_doanh_thu_dich_vu` · VIEW

```sql
select `d`.`Ma_CN` AS `Ma_CN`,cast(`h`.`Ngay_Lap` as date) AS `Ngay`,count(0) AS `So_Hoa_Don`,sum(`h`.`Tong_Tien`) AS `Doanh_So` from (`paw_nest`.`hoa_don` `h` join `paw_nest`.`dat_lich` `d` on((`d`.`Ma_DL` = `h`.`Ma_DL`))) where ((`h`.`Trang_Thai` = 'Đã Phát Hành') and (`d`.`Trang_Thai` = 'Hoàn Thành')) group by `d`.`Ma_CN`,cast(`h`.`Ngay_Lap` as date)
```

#### View `vw_lai_gop_ban_hang` · VIEW

```sql
select `d`.`Ma_CN` AS `Ma_CN`,cast(`d`.`Ngay_Hoan_Thanh` as date) AS `Ngay`,sum((`c`.`Thanh_Tien` - `c`.`Tien_Giam_Phan_Bo`)) AS `Doanh_Thu_Hang`,(case when (count(`c`.`Gia_Von_Khi_Ban`) = count(0)) then sum((`c`.`So_Luong` * `c`.`Gia_Von_Khi_Ban`)) end) AS `Gia_Von`,(case when (count(`c`.`Gia_Von_Khi_Ban`) = count(0)) then sum(((`c`.`Thanh_Tien` - `c`.`Tien_Giam_Phan_Bo`) - (`c`.`So_Luong` * `c`.`Gia_Von_Khi_Ban`))) end) AS `Lai_Gop` from (`paw_nest`.`don_hang` `d` join `paw_nest`.`ct_don_hang` `c` on((`d`.`Ma_DH` = `c`.`Ma_DH`))) where (`d`.`Trang_Thai` = 'Hoàn Thành') group by `d`.`Ma_CN`,cast(`d`.`Ngay_Hoan_Thanh` as date)
```

#### View `vw_luong_hien_tai` · VIEW

```sql
select `paw_nest`.`nhan_vien`.`Ma_CN` AS `Ma_CN`,count(0) AS `So_NV`,sum(`paw_nest`.`nhan_vien`.`Luong_Co_Ban`) AS `Luong_Thang` from `paw_nest`.`nhan_vien` where (`paw_nest`.`nhan_vien`.`Trang_Thai` = 'Đang Làm Việc') group by `paw_nest`.`nhan_vien`.`Ma_CN`
```

#### View `vw_thu_cung_dang_luu_tru` · VIEW

```sql
select `d`.`Ma_CN` AS `Ma_CN`,`c`.`Ma_CT_DP` AS `Ma_CT_DP`,`c`.`Ma_Phong` AS `Ma_Phong`,`t`.`Ma_TC` AS `Ma_TC`,`t`.`Ten_TC` AS `Ten_TC` from (((`paw_nest`.`ct_dat_phong` `c` join `paw_nest`.`dat_lich` `d` on((`c`.`Ma_DL` = `d`.`Ma_DL`))) join `paw_nest`.`ct_tc_dat_phong` `x` on((`c`.`Ma_CT_DP` = `x`.`Ma_CT_DP`))) join `paw_nest`.`thu_cung` `t` on((`x`.`Ma_TC` = `t`.`Ma_TC`))) where (`c`.`Trang_Thai` = 'Đang Lưu Trú')
```

#### View `vw_tien_do_chien_dich_qg` · VIEW

```sql
select `paw_nest`.`chien_dich_qg`.`Ma_CD_QG` AS `Ma_CD_QG`,`paw_nest`.`chien_dich_qg`.`Ten_Chien_Dich` AS `Ten_Chien_Dich`,`paw_nest`.`chien_dich_qg`.`Tong_Da_Nhan` AS `Tong_Da_Nhan`,`paw_nest`.`chien_dich_qg`.`So_Tien_Muc_Tieu` AS `So_Tien_Muc_Tieu`,((100 * `paw_nest`.`chien_dich_qg`.`Tong_Da_Nhan`) / nullif(`paw_nest`.`chien_dich_qg`.`So_Tien_Muc_Tieu`,0)) AS `Tien_Do` from `paw_nest`.`chien_dich_qg`
```

#### View `vw_ton_kho_chi_nhanh` · VIEW

```sql
select `k`.`Ma_CN` AS `Ma_CN`,`c`.`Ten_CN` AS `Ten_CN`,`t`.`Ma_Kho` AS `Ma_Kho`,`t`.`Ma_SKU` AS `Ma_SKU`,`t`.`SL_Ton_Thuc_Te` AS `SL_Ton_Thuc_Te`,`t`.`SL_Giu_Cho` AS `SL_Giu_Cho`,`t`.`Dinh_Muc_Ton_Toi_Thieu` AS `Dinh_Muc_Ton_Toi_Thieu`,`t`.`SL_Kha_Dung` AS `SL_Kha_Dung`,`t`.`Ngay_Cap_Nhat` AS `Ngay_Cap_Nhat`,`t`.`Gia_Von_Binh_Quan` AS `Gia_Von_Binh_Quan`,`p`.`Ten_Phan_Loai` AS `Ten_Phan_Loai`,`s`.`Ten_SP` AS `Ten_SP` from ((((`paw_nest`.`ton_kho` `t` join `paw_nest`.`kho` `k` on((`t`.`Ma_Kho` = `k`.`Ma_Kho`))) join `paw_nest`.`chi_nhanh` `c` on((`k`.`Ma_CN` = `c`.`Ma_CN`))) join `paw_nest`.`phien_ban_sp` `p` on((`t`.`Ma_SKU` = `p`.`Ma_SKU`))) join `paw_nest`.`san_pham` `s` on((`p`.`Ma_SP` = `s`.`Ma_SP`)))
```

#### View `vw_tong_hop_hoa_don` · VIEW

```sql
select `h`.`Ma_HD` AS `Ma_HD`,`h`.`Ma_DL` AS `Ma_DL`,`h`.`Ma_DH` AS `Ma_DH`,`h`.`Ngay_Lap` AS `Ngay_Lap`,`h`.`Tong_Tien` AS `Tong_Tien`,`h`.`Trang_Thai` AS `Trang_Thai`,`h`.`Ngay_Tao` AS `Ngay_Tao`,`h`.`Ngay_Cap_Nhat` AS `Ngay_Cap_Nhat`,`h`.`Giam_Gia` AS `Giam_Gia`,coalesce((select sum(if((`t`.`Loai_GD` = 'Hoàn Tiền'),-(`t`.`So_Tien`),`t`.`So_Tien`)) from `paw_nest`.`thanh_toan` `t` where ((`t`.`Trang_Thai` in ('Thành Công','Đã Hoàn Tiền')) and (`t`.`Thoi_Diem_TT` is not null) and ((`t`.`Ma_DH` = `h`.`Ma_DH`) or (`t`.`Ma_DL` = `h`.`Ma_DL`)))),0) AS `Tien_Da_Thu_Rong` from `paw_nest`.`hoa_don` `h`
```

## C–F. Quan hệ, vòng đời và mapping màn hình

| Luồng | Thứ tự và điều kiện nghiệp vụ | Nguồn quan sát |
|---|---|---|
| Tài khoản và phân quyền | `Vai_Tro → Tai_Khoan → Khach_Hang` hoặc `Nhan_Vien`; nhân viên gắn CN trừ vai trò toàn hệ thống. Tạo qua Auth/nhân viên để dùng hash mật khẩu và guard đúng. `Dia_Chi_KH` và `Thu_Cung` gắn với khách; hồ sơ thú dùng mã chủ để kiểm quyền. | VT01 đăng ký/đăng nhập/hồ sơ/địa chỉ/thú cưng qua `xac-thuc.php`, `khach-hang.php`, `dia-chi.php`, `thu-cung.php`; VT02 hồ sơ khách và VT05/06 danh sách nhân viên qua `nhan-vien.php`. |
| Chi nhánh và ca làm | `Chi_Nhanh → Nhan_Vien → Ca_Lam`, kỹ năng qua `Ky_Nang_Ca_Lam`. `Phan_Ca_Cham_Soc` là nguồn ca riêng cho tiến trình nhiệm vụ lưu trú, PK nhân viên/ngày và ca 08:00–20:00. Kiểm tra chi nhánh và thời gian trước khi dùng ca. | VT02 tab Phân công dùng `dich-vu-dat-lich.php?action=phan-cong-le-tan`; `app/Models/PhanCongLeTan.php` đọc ca, phân công và việc vệ sinh. |
| Catalog và tồn chi nhánh | `Danh_Muc_San_Pham → San_Pham → Phien_Ban_SP`. `Chi_Nhanh → Kho → Ton_Kho` theo SKU. Khả dụng là tồn thực tế trừ giữ chỗ. `Danh_Muc_Dich_Vu → Dich_Vu → Dich_Vu_Chi_Nhanh` xác định danh mục cung cấp và giá. | VT01 trang chủ/danh mục/chi tiết qua `san-pham.php`, `dich-vu.php`, `chi-nhanh.php`. VT04/05/06 kho và hàng hóa qua `kho.php` và danh mục SKU. |
| Loại phòng và giá | `Loai_Phong → Phong` theo chi nhánh; `Bang_Gia_Luu_Tru` là bảng giá theo loại. Đặt phòng dùng điều kiện loài, từng bé, tổng cân nặng, sức chứa và giao khoảng thời gian. `CT_Goi_Gia_Dat_Phong` lưu snapshot đơn giá/thời lượng. | VT01 Lưu trú; VT02 và VT05 Phòng lưu trú qua `phong.php`, `loai-phong.php`, `bang-gia-luu-tru.php`, lịch phòng từ `dich-vu-dat-lich.php`. |
| Đặt Grooming, lưu trú và lịch kết hợp | Sau khi có khách, thú, chi nhánh và tài nguyên, tạo `Dat_Lich` qua `dat-lich.php`; Grooming tạo `CT_Dat_DV` theo thú/dịch vụ, lưu trú tạo `CT_Dat_Phong` và `CT_TC_Dat_Phong`. Một lịch được liên kết nhiều dòng và nhiều thú nếu báo giá và guard chấp nhận. Cọc/thanh toán gắn `Ma_DL`. Khuyến nghị dùng API báo giá/đặt lịch vì procedure và model xác minh chủ thú, slot, dung lượng, voucher và giá. | VT01 đặt lịch, kết quả, lịch của tôi; VT02 lịch hẹn, dịch vụ, phòng; VT05 lịch chi nhánh/dịch vụ qua `dich-vu-dat-lich.php?action=danh-sach` hoặc `chi-tiet`. |
| Từ lịch VT02 sang công việc VT03 | Grooming cần `CT_Dat_DV → PC_DV.Ma_NV_Thuc_Hien`. Phòng cần `CT_Dat_Phong → PC_Luu_Tru.Ma_NV_Thuc_Hien` và thú trong `CT_TC_Dat_Phong`. Nhân viên VT03 được lọc theo Ma_CN và mã được phân công. Muốn có một nhiệm vụ lưu trú cụ thể cần thêm `Nhiem_Vu_Luu_Tru` theo đúng cặp phòng–thú, thời gian nằm trong lưu trú, ca của nhân viên và không trùng công việc. | VT03 `CareWorkspace.js`, API `dich-vu-dat-lich.php`; VT02 chi tiết lịch/phòng/phân công, VT05 lịch và báo cáo. Một dòng phân công lưu trú có thể sinh nhiều nhiệm vụ cho cùng thú theo từng khung giờ. |
| Tiếp nhận, chăm sóc, bàn giao | VT02 check-in theo chi nhánh và điều kiện lịch, lưu `Tiep_Nhan_Dat_Lich`; thời gian nhận/trả thực tế của phòng lấy từ `CT_Dat_Phong.Nhan_Phong_Thuc_Te` và `Tra_Phong_Thuc_Te`. VT03 bắt đầu/hoàn thành theo phân công và quyền; hoàn thành nhiệm vụ lưu trú liên kết `Nhat_Ky_Luu_Tru`. VT02 bàn giao lưu `Ban_Giao_Dat_Lich`, trạng thái vệ sinh đọc `Cong_Viec_Ve_Sinh`. | VT02 phòng dùng lịch phòng và chi tiết lịch để nối khách, các thú và nhân viên. VT03 công việc và nhật ký. Thời gian dự kiến đã qua chỉ tạo cảnh báo, lịch tiếp tục lưu trú cho đến khi bàn giao. |
| Đơn Website và POS | Tạo giỏ `Gio_Hang → CT_Gio_Hang` theo CN; checkout chụp giá/SKU/thông tin nhận vào `Don_Hang → CT_Don_Hang` và giữ tồn. POS tạo đơn tại quầy, xuất kho và phát hành chứng từ theo quy tắc thanh toán. | VT01 giỏ, đặt hàng, thanh toán, đơn của tôi. VT02 đơn tại quầy/online và VT05/06 bán hàng qua `don-hang.php`; VT04 bàn giao qua `kho.php?phan_he=xuat-hang`. |
| Hóa đơn và giao dịch | `Hoa_Don → CTHD` giữ giá snapshot. `Thanh_Toan` phân biệt đặt cọc, thu và hoàn theo đơn/lịch. Phiếu thu VT02 đọc metadata `Thanh_Toan.Ghi_Chu.receipt` của giao dịch thành công đúng CN; QR phiếu chứa `Ma_TT`. QR thanh toán demo dùng tham chiếu riêng. | VT02 `kho.php?phan_he=thanh-toan-le-tan`, VT01 `thanh-toan.php`, báo cáo VT05/06. |
| Kho, kiểm kê và hao hụt | Nhập kho `Phieu_NH → CT_PNH`, tên nhà cung cấp ở `Phieu_NH.Nha_Cung_Cap`. Kiểm kê `Phieu_Kiem_Ke → CT_Kiem_Ke` chốt SKU, SL_He_Thong và Ma_BD_Cuoi khi lập. `Ly_Do IS NULL` là chưa đếm trên schema hiện hữu, chuỗi rỗng với số khớp là đã đếm. Gửi tất cả dòng hợp lệ và lý do cho lệch; 0 hợp lệ. Procedure duyệt so snapshot với tồn/mốc cuối, ghi AUDIT khi chênh lệch. Hao hụt có chứng từ riêng. | VT04 tồn/nhập/kiểm kê/biến động; VT05 hồ sơ và duyệt cùng API `kho.php`. Panel hiển thị `Don_Vi_Tinh` từ SKU → sản phẩm. |
| Trả hàng | `Don_Hang → Tra_Hang → CT_Tra_Hang` với từng CT đơn; duyệt, thực nhận và hoàn tách bước. Xuất hiện theo CN và trạng thái. | VT01 chi tiết đơn gửi yêu cầu, VT04 nhận hàng trả, VT05/06 danh sách và chi tiết qua `don-hang.php?action=van-hanh-danh-sach-tra-hang`. |
| Quyên góp và báo cáo | `Don_Vi_Nhan_QG → Chien_Dich_QG → Quyen_Gop`; đối soát tiền theo giao dịch đã ghi. Doanh thu hàng/dịch vụ dùng kỳ báo cáo và dữ liệu bán/thu/hoàn theo endpoint. Khi đối chiếu công suất phòng, dùng giao khoảng thời gian và năng lực phòng; khi so biến động dịch vụ, dùng số lượt trong hai kỳ, cùng phạm vi CN. | VT01 quyên góp; VT05 tổng quan/báo cáo/dịch vụ; VT06 tổng quan, chi nhánh, nhân sự, hàng hóa qua `bao-cao.php` và các API phân hệ. Xem truy vấn trong `app/Models`, adapter trong `public/js/ReintegrationData.js` và view SQL trong `05_Views.sql`. |

### D. Trạng thái và điểm ghi chính

- `Dat_Lich`: Chờ Duyệt → Đã Xác Nhận → Đang Thực Hiện → Hoàn Thành. Đã Hủy / Từ Chối là nhánh kết thúc theo trạng thái, cọc và quyền. VT01 tạo trong phạm vi khách, VT02 thao tác vòng đời tại chi nhánh, VT03 thao tác chi tiết đã phân công. Khi xác nhận/tiếp nhận kiểm tra tài nguyên, điều kiện cọc và nhận thú; bàn giao kiểm chi tiết và nghĩa vụ tài chính.
- `CT_Dat_DV`: theo trạng thái chi tiết của lịch, cập nhật bắt đầu/kết thúc bởi nhân viên được giao. `Nhiem_Vu_Luu_Tru`: Chưa Thực Hiện → Đang Thực Hiện → Hoàn Thành, hoặc Đã Hủy. Ghi thời gian thực tế và NV thao tác; hoàn thành cần nhật ký duy nhất. `CT_Dat_Phong`: Chờ Xác Nhận → Đã Giữ Chỗ → Đang Lưu Trú → Hoàn Thành, hoặc Đã Hủy. Trạng thái vật lý của `Phong` và công việc vệ sinh là nguồn riêng.
- `Don_Hang`: Chờ Thanh Toán hoặc Chờ Xử Lý → Đang Chuẩn Bị → Đang Giao hoặc Hoàn Thành tại quầy bàn giao. Đã Hủy được kiểm trước khi xuất và có giải phóng giữ hàng/hoàn theo điều kiện. POS hoàn thành theo thu ngân. `Thanh_Toan` ghi loại giao dịch, số tiền, phương thức và thời điểm; trạng thái thành công chỉ sau xác nhận, khoản hoàn có vòng đời riêng và liên kết giao dịch gốc.
- `Phieu_NH`: Nháp → Đã Duyệt hoặc Đã Hủy; nhân viên lập, VT05/06 duyệt bằng routine. Kiểm kê sau migration: Nháp → Chờ Duyệt → Đã Duyệt hoặc Đã Hủy. Người lập gửi toàn bộ kết quả; VT05/06 duyệt nếu dữ liệu đủ và snapshot còn hiệu lực. Phiếu do chính người có quyền duyệt lập có thể dùng luồng duyệt nháp hiện hành khi đã đếm đủ. `Tra_Hang`: Chờ Duyệt → Đã Duyệt → Đã Nhận Hàng → Hoàn Thành, hoặc Từ Chối / Đã Hủy theo điều kiện. Phạm vi và tác giả được kiểm tại API.
- Tra tên chính xác của từng ENUM, default, FK, UNIQUE và CHECK trong DDL dưới đây. Tra action và quy tắc đã triển khai ở [API](../docs/API.md), `VongDoiDichVuController.php`, `TraHangController.php` và `DieuPhoiKho.php`.

### E. Điểm vào và dữ liệu hiển thị theo vai trò

| Vai trò | Màn hình và điểm vào | Mapping và điều kiện hiển thị |
|---|---|---|
| VT01 | Trang chủ, sản phẩm, chi tiết sản phẩm, chi nhánh, chi tiết chi nhánh | Catalog công khai đọc sản phẩm/SKU đang hoạt động và chi nhánh phục vụ. Các thao tác mua xác minh SKU, giá và khả dụng tại kho của CN cụ thể. |
| VT01 | Grooming, lưu trú, chi tiết dịch vụ/phòng, đặt lịch và kết quả | Catalog DV và bảng giá theo CN/loại phòng; phiếu đặt ghép thú và slot từ báo giá. Kết quả và trang lịch của tôi đọc `Dat_Lich` theo `Ma_KH`, các dòng chi tiết và giao dịch cọc. |
| VT01 | Giỏ, thanh toán, kết quả đặt hàng, đơn của tôi, chi tiết đơn | Kho và giỏ theo CN, giao nhận theo `Ma_PTG`. Đơn chi tiết dùng SKU và giá lịch sử từ `CT_Don_Hang`; thanh toán theo `Thanh_Toan`; trả hàng gắn mã đơn gốc. |
| VT01 | Đăng nhập, đăng ký, quên/đặt lại mật khẩu, hồ sơ, địa chỉ, thú cưng, quyên góp | `xac-thuc.php` quản lý phiên/tài khoản. Hồ sơ/địa chỉ/thú chỉ trong phạm vi tài khoản. Chiến dịch và lượt góp nối tổ chức nhận, khách và giao dịch theo luồng quyên góp. |
| VT02 | Tổng quan, Lịch hẹn, chi tiết, tab Dịch vụ/Phòng/Phân công | `dich-vu-dat-lich.php` lấy lịch theo CN; giờ nhận thực tế từ `CT_Dat_Phong`, giờ hẹn từ dòng dịch vụ/phòng, lưới phân công đọc `Ca_Lam` và công việc gắn PC_DV/vệ sinh. Bàn giao và sự kiện đọc mốc vòng đời, tránh lấy `Ngay_Tao` làm giờ nhận. |
| VT02 | Đơn hàng, chi tiết, khách hàng, hồ sơ thú, thanh toán tại quầy và phiếu thu | `don-hang.php?action=chi-tiet-le-tan` dùng mã đơn trong CN phiên; POS và đơn web lấy cùng snapshot nhưng các thao tác dựa theo kênh, trạng thái và quyền. Phiếu thu đọc giao dịch thành công bằng Ma_TT, nhánh thu và metadata phiếu. |
| VT03 | Công việc được giao, Grooming, danh mục phòng/lưu trú, nhật ký và vệ sinh | `CareWorkspace.js` đọc `tong-quan`/chi tiết lịch, chỉ dùng `PC_DV`, `PC_Luu_Tru` và công việc đúng mã nhân viên. Tiến độ dựa trên mốc thực tế; nhật ký khóa theo cặp phòng–thú; phòng vệ sinh có phạm vi riêng. |
| VT04 | Tổng quan kho, tồn/chi tiết, phiếu nhập, kiểm kê, biến động, bàn giao đơn và nhận trả | `kho.php` dựa vào CN phiên, mã SKU và chứng từ; cảnh báo lấy từ tồn thực tế/giữ/định mức. Biến động có mã tham chiếu từ sổ `Bien_Dong_TK`; dữ liệu lịch sử thiếu snapshot trước/sau để trống. Nhận trả chỉ sau duyệt ở `don-hang.php`. |
| VT05 | Tổng quan CN, lịch và dịch vụ, phòng, kho, hàng hóa, đơn/đổi trả, hồ sơ CN, nhân viên, báo cáo | Phạm vi `Ma_CN` phiên, mỗi phân hệ dùng API ở bảng C. Kỳ dịch vụ tính theo thời gian chi tiết DV/phòng của lịch đủ điều kiện, khóa theo nhóm và mã dịch vụ. Chi tiết duyệt kho đọc snapshot kiểm kê và trạng thái từ phiếu, số 0 giữ nguyên. |
| VT06 | Tổng quan hệ thống, chi nhánh/nhân sự, catalog sản phẩm/dịch vụ, phòng/loại/giá, hàng hóa và cung ứng, yêu cầu trả, báo cáo | Tổng hệ thống hoặc CN do bộ lọc cho phép. `ReintegrationData.js` tập hợp vòng đời, hóa đơn và báo cáo theo kỳ. `ReintegrationExecutiveSupply.js` dùng tồn, danh mục, phiếu nhập và số yêu cầu trả đang chờ ở API đơn. Trang trả hàng dùng danh sách phân trang và chỉ truy vấn chi tiết khi mở. |

Điểm vào và các alias điều hướng nằm trong `public/index.php` và `routes/web.php`. Một số alias VT05/VT06 chuyển tới màn vận hành dùng dữ liệu live. Đối chiếu điều kiện role và query của route trước khi xây kịch bản cho từng màn.

### F. Quy tắc tạo bản ghi

- Dùng mã nhận diện ổn định khi chạy lại fixture. Đối chiếu PK, UNIQUE và FK của mọi bảng con trước khi ghi. Tránh tăng bộ đếm thủ công cùng lúc API có thể cấp mã. Không đưa giá trị bí mật vào Markdown hoặc fixture chia sẻ.
- Đặt calendar theo giờ Việt Nam. Dùng khoảng nửa mở cho tài nguyên khi nghiệp vụ quy định, đối chiếu thời gian phục vụ với ca, kiểm tra tồn giữ và voucher tại thời điểm phát sinh. Lưu giá và ngày dữ liệu lịch sử theo snapshot ban đầu.
- Với KPI, dựng đủ kỳ hiện tại và kỳ trước, cùng phạm vi CN. Tạo ca tăng, giảm, bằng nhau, mới phát sinh và cả hai kỳ không dữ liệu. Đối chiếu tổng từ nguồn báo cáo và tránh cộng kép tiền cọc/tiền thu cuối hoặc nhiều mức phân kỳ.
- Với kiểm kê, gửi dữ liệu toàn bộ SKU của phiếu trong một transaction. Dòng khớp lưu lý do rỗng; dòng lệch cần giải trình. Gói và Cái kiểm số nguyên, đơn vị đo dùng độ chính xác DECIMAL(16,3). Mọi thay đổi tồn qua routine duyệt và sổ biến động.

## G. Thống kê chỉ đọc · 24/12/2026

| Bảng | Số dòng | Chi nhánh, vai trò và trạng thái trực tiếp |
|---|---:|---|
| `ban_giao_dat_lich` | 0 |  |
| `bang_gia_luu_tru` | 12 |  |
| `bien_dong_tk` | 213 |  |
| `bo_dem_dinh_danh` | 18 |  |
| `ca_lam` | 60 | Ma_CN CN02 60 |
| `chi_nhanh` | 4 | Ma_CN CN01 1, CN02 1, CN03 1, CN04 1 · Trang_Thai Hoạt Động 4 |
| `chien_dich_qg` | 1 | Trang_Thai Hoạt Động 1 |
| `cong_viec_ve_sinh` | 79 |  |
| `ct_dat_dv` | 135 | Trang_Thai Chờ Xác Nhận 1, Đã Giữ Chỗ 96, Đang Thực Hiện 1, Hoàn Thành 21, Đã Hủy 16 |
| `ct_dat_phong` | 171 | Trang_Thai Đã Giữ Chỗ 62, Đang Lưu Trú 10, Hoàn Thành 33, Đã Hủy 66 |
| `ct_don_hang` | 23 |  |
| `ct_gio_hang` | 2 | Ma_CN CN02 1, CN04 1 |
| `ct_goi_gia_dat_phong` | 181 |  |
| `ct_kiem_ke` | 1 |  |
| `ct_pnh` | 187 |  |
| `ct_tc_dat_phong` | 187 |  |
| `ct_tra_hang` | 1 |  |
| `cthd` | 71 |  |
| `danh_muc_dich_vu` | 3 | Trang_Thai Hoạt Động 3 |
| `danh_muc_san_pham` | 6 |  |
| `dat_lich` | 219 | Ma_CN CN01 21, CN02 168, CN03 10, CN04 20 · Trang_Thai Chờ Duyệt 14, Đã Xác Nhận 70, Đang Thực Hiện 15, Hoàn Thành 43, Đã Hủy 77 |
| `dia_chi_kh` | 21 |  |
| `dich_vu` | 6 | Trang_Thai Hoạt Động 6 |
| `dich_vu_chi_nhanh` | 24 | Ma_CN CN01 6, CN02 6, CN03 6, CN04 6 |
| `dinh_muc_vat_tu_dv` | 0 |  |
| `don_hang` | 17 | Ma_CN CN01 12, CN02 4, CN04 1 · Trang_Thai Chờ Thanh Toán 2, Chờ Xử Lý 2, Đang Chuẩn Bị 2, Đang Giao 1, Hoàn Thành 9, Đã Hủy 1 |
| `don_vi_nhan_qg` | 1 | Trang_Thai Hoạt Động 1 |
| `gio_hang` | 11 | Trang_Thai Hoạt Động 11 |
| `hao_hut_vat_tu` | 0 | Trang_Thai  |
| `hoa_don` | 54 | Trang_Thai Đã Phát Hành 54 |
| `khach_hang` | 17 |  |
| `kho` | 4 | Ma_CN CN01 1, CN02 1, CN03 1, CN04 1 · Trang_Thai Hoạt Động 4 |
| `ky_nang_ca_lam` | 12 |  |
| `loai_phong` | 3 |  |
| `nhan_vien` | 30 | Ma_CN NULL 2, CN01 7, CN02 7, CN03 7, CN04 7 · Trang_Thai Đang Làm Việc 30 |
| `nhat_ky_luu_tru` | 101 |  |
| `pc_dv` | 76 | Trang_Thai Đã Phân Công 45, Đang Thực Hiện 1, Hoàn Thành 21, Đã Hủy 9 |
| `pc_luu_tru` | 41 |  |
| `phien_ban_sp` | 44 | Trang_Thai Hoạt Động 44 |
| `phieu_kiem_ke` | 1 | Trang_Thai Nháp 1 |
| `phieu_nh` | 8 | Trang_Thai Đã Duyệt 8 |
| `phong` | 72 | Ma_CN CN01 18, CN02 18, CN03 18, CN04 18 · Trang_Thai Sẵn Sàng 70, Đang Vệ Sinh 1, Bảo Trì 1 |
| `phu_thu_dat_lich` | 3 | Trang_Thai Đã Xác Nhận 3 |
| `phuong_thuc_giao` | 3 |  |
| `quyen_gop` | 2 | Trang_Thai Chờ Xác Nhận 1, Thành Công 1 |
| `san_pham` | 24 | Trang_Thai Hoạt Động 24 |
| `tai_khoan` | 47 | Ma_VT VT01 17, VT02 4, VT03 16, VT04 4, VT05 4, VT06 2 · Trang_Thai Hoạt Động 47 |
| `thanh_toan` | 333 | Trang_Thai Chờ Xác Nhận 6, Hết Hạn 16, Thành Công 250, Đã Hoàn Tiền 61 |
| `thu_cung` | 45 |  |
| `tiep_nhan_dat_lich` | 3 |  |
| `ton_kho` | 176 |  |
| `tra_hang` | 1 | Trang_Thai Chờ Duyệt 1 |
| `vai_tro` | 6 | Ma_VT VT01 1, VT02 1, VT03 1, VT04 1, VT05 1, VT06 1 |
| `voucher` | 4 |  |

### Đối soát nghiệp vụ

- Lịch đã xác nhận/đang thực hiện có dòng dịch vụ thiếu phân công — 6.
- Lịch đã xác nhận/đang thực hiện có dòng phòng thiếu phân công — 42.
- Lượt lưu trú đã nhận và qua hạn trả nhưng chưa bàn giao — 10.
- Dòng nháp kiểm kê thiếu thực đếm hoặc lý do — 1.
- Phân công Grooming sai chi nhánh — 0.
- Phân công lưu trú sai chi nhánh — 0.
- Tồn âm hoặc giữ vượt tồn — 0.
- Phòng đang lưu trú nhưng thiếu nhận thực tế hoặc có trả thực tế — 0.
- Local chưa có trạng thái kiểm kê Chờ Duyệt. Thiếu hai bảng Phan_Ca_Cham_Soc và Nhiem_Vu_Luu_Tru nên chưa thống kê được nhiệm vụ lưu trú lệch ca hoặc trùng giờ.

### Phân bố gián tiếp theo chi nhánh

- Grooming — CN01 44, CN02 70, CN03 7, CN04 14.
- Lưu trú — CN01 31, CN02 121, CN03 8, CN04 11.
- Tồn SKU — CN01 44, CN02 44, CN03 44, CN04 44.
- Phiếu nhập — CN01 2, CN02 2, CN03 2, CN04 2.
- Kiểm kê — CN03 1.
- Trả hàng — CN01 1.

### Mã định danh và nhãn fixture

- `dat_lich.Ma_DL` — độ dài 4–20.
- `ct_dat_dv.Ma_CT_DV` — độ dài 5–20.
- `ct_dat_phong.Ma_CT_DP` — độ dài 5–20.
- `don_hang.Ma_DH` — độ dài 4–20.
- `thanh_toan.Ma_TT` — độ dài 6–20.
- `hoa_don.Ma_HD` — độ dài 6–20.
- `phieu_kiem_ke.Ma_PKK` — độ dài 20–20.
- `tra_hang.Ma_TH` — độ dài 4–4.
- `tai_khoan.Ho_Ten` — 1 dòng mang nhãn demo/test/fixture hoặc tên kết thúc bằng số. Cần kiểm tra ngữ nghĩa từng trường khi chuẩn bị bộ dữ liệu.
- `thu_cung.Ten_TC` — 16 dòng mang nhãn demo/test/fixture hoặc tên kết thúc bằng số. Cần kiểm tra ngữ nghĩa từng trường khi chuẩn bị bộ dữ liệu.
- `san_pham.Ten_SP` — 0 dòng mang nhãn demo/test/fixture hoặc tên kết thúc bằng số. Cần kiểm tra ngữ nghĩa từng trường khi chuẩn bị bộ dữ liệu.
- `dat_lich.Ghi_Chu` — 0 dòng mang nhãn demo/test/fixture hoặc tên kết thúc bằng số. Cần kiểm tra ngữ nghĩa từng trường khi chuẩn bị bộ dữ liệu.

## H. Thứ tự chuẩn bị và nghiệm thu

1. Chọn một ngày tham chiếu Việt Nam, ghi rõ trong fixture rồi tạo dữ liệu quá khứ, hiện tại và tương lai tương đối với ngày đó. Phân bố trạng thái thực tế trên mỗi CN. Không kéo dài thời gian hoặc đặt hoàn thành chỉ để lấp KPI.
2. Chuẩn bị quyền, CN, nhân viên, ca và kỹ năng trước. Tiếp theo tạo khách, thú, catalog, cấu hình giá và kho. Cấp mã qua `capMaDinhDanh` và `Bo_Dem_Dinh_Danh` nếu luồng đang dùng bộ đếm. Đối chiếu prefix với helper; mã lịch sử có thể dùng quy ước cũ. Dữ liệu FK phải được tạo sau bản ghi cha.
3. Tạo tồn mở đầu qua nghiệp vụ nhập kho, sau đó dùng API/service cho booking, POS/checkout, voucher, cọc, xác nhận, tiếp nhận, xuất kho, bàn giao, hoàn tiền và duyệt. Các luồng này cập nhật đồng thời giữ chỗ, số dư, giá lịch sử, sổ kho và audit.
4. Chuẩn bị ca đủ năng lực tại các thời điểm có lịch. Kịch bản bắt buộc gồm Grooming, lưu trú trong hạn, lưu trú quá giờ, nhiều thú/nhiều dịch vụ, nhân viên không có quyền, nhận tại cửa hàng, giao tận nơi, POS, trả hàng, nhập kho, kiểm kê có lệch và kiểm kê thực đếm 0. Kiểm tra thay đổi ca và chồng lấn trong bản sao cô lập.
5. Đối soát đơn với thanh toán và hóa đơn, kiểm tồn không âm, tồn giữ không vượt tồn thực tế, giao khoảng phòng/nhân viên, mã trùng, chi tiết kiểm kê thiếu và tổng doanh thu theo kỳ. Dùng lại `SERVICE_LIFECYCLE_CHECKS.sql`; các truy vấn minh họa dưới đây chỉ đọc.

```sql
SELECT p.Ma_PKK, COUNT(c.Ma_SKU) AS So_Dong
FROM Phieu_Kiem_Ke p LEFT JOIN CT_Kiem_Ke c USING (Ma_PKK)
WHERE p.Trang_Thai = 'Chờ Duyệt'
GROUP BY p.Ma_PKK
HAVING COUNT(c.Ma_SKU) = 0 OR SUM(c.Ly_Do IS NULL OR
  (c.SL_He_Thong <> c.SL_Thuc_Te AND TRIM(c.Ly_Do) = '')) > 0;

SELECT Ma_DL, Ma_CT_DP, Nhan_Phong_Thuc_Te, Tra_Phong_Du_Kien
FROM CT_Dat_Phong
WHERE Nhan_Phong_Thuc_Te IS NOT NULL AND Tra_Phong_Thuc_Te IS NULL
  AND Tra_Phong_Du_Kien < DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR);

SELECT Ma_Kho, Ma_SKU FROM Ton_Kho
WHERE SL_Ton_Thuc_Te < 0 OR SL_Giu_Cho < 0 OR SL_Giu_Cho > SL_Ton_Thuc_Te;
```


