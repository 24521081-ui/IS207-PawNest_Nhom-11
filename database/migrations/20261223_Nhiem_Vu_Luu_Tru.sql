-- Additive migration. Run against the explicitly selected booking database.
-- Assignment and branch remain authoritative in PC_Luu_Tru / Dat_Lich.
CREATE TABLE IF NOT EXISTS Nhiem_Vu_Luu_Tru (
    Ma_NVLT VARCHAR(40) PRIMARY KEY,
    Ma_CT_DP VARCHAR(20) NOT NULL,
    Ma_TC VARCHAR(20) NOT NULL,
    Ten_Cong_Viec VARCHAR(120) NOT NULL,
    Loai_Hoat_Dong ENUM('Ăn Uống','Vệ Sinh','Vận Động','Nghỉ Ngơi','Sức Khỏe','Khác') NOT NULL,
    Bat_Dau_Du_Kien DATETIME NOT NULL,
    Ket_Thuc_Du_Kien DATETIME NOT NULL,
    Trang_Thai ENUM('Chưa Thực Hiện','Đang Thực Hiện','Hoàn Thành','Đã Hủy') NOT NULL DEFAULT 'Chưa Thực Hiện',
    Bat_Dau_Thuc_Te DATETIME NULL,
    Ket_Thuc_Thuc_Te DATETIME NULL,
    Ma_NV_Bat_Dau VARCHAR(20) NULL,
    Ma_NV_Xac_Nhan VARCHAR(20) NULL,
    Ma_NK BIGINT UNSIGNED NULL UNIQUE,
    Ngay_Tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_nvlt_lich (Ma_CT_DP,Ma_TC,Bat_Dau_Du_Kien,Ten_Cong_Viec),
    INDEX idx_nvlt_ngay (Bat_Dau_Du_Kien,Trang_Thai),
    CONSTRAINT fk_nvlt_phan_cong FOREIGN KEY (Ma_CT_DP) REFERENCES PC_Luu_Tru(Ma_CT_DP),
    CONSTRAINT fk_nvlt_thu_phong FOREIGN KEY (Ma_CT_DP,Ma_TC) REFERENCES CT_TC_Dat_Phong(Ma_CT_DP,Ma_TC),
    CONSTRAINT fk_nvlt_bat_dau FOREIGN KEY (Ma_NV_Bat_Dau) REFERENCES Nhan_Vien(Ma_NV),
    CONSTRAINT fk_nvlt_xac_nhan FOREIGN KEY (Ma_NV_Xac_Nhan) REFERENCES Nhan_Vien(Ma_NV),
    CONSTRAINT fk_nvlt_nhat_ky FOREIGN KEY (Ma_NK) REFERENCES Nhat_Ky_Luu_Tru(Ma_NK),
    CONSTRAINT ck_nvlt_khung CHECK (Ket_Thuc_Du_Kien > Bat_Dau_Du_Kien AND DATE(Ket_Thuc_Du_Kien)=DATE(Bat_Dau_Du_Kien)),
    CONSTRAINT ck_nvlt_thuc_te CHECK (
        (Trang_Thai='Chưa Thực Hiện' AND Bat_Dau_Thuc_Te IS NULL AND Ket_Thuc_Thuc_Te IS NULL AND Ma_NV_Bat_Dau IS NULL AND Ma_NV_Xac_Nhan IS NULL AND Ma_NK IS NULL)
        OR (Trang_Thai='Đang Thực Hiện' AND Bat_Dau_Thuc_Te IS NOT NULL AND Ma_NV_Bat_Dau IS NOT NULL AND Ket_Thuc_Thuc_Te IS NULL AND Ma_NV_Xac_Nhan IS NULL AND Ma_NK IS NULL)
        OR (Trang_Thai='Hoàn Thành' AND Bat_Dau_Thuc_Te IS NOT NULL AND Ket_Thuc_Thuc_Te>=Bat_Dau_Thuc_Te AND Ma_NV_Bat_Dau IS NOT NULL AND Ma_NV_Xac_Nhan IS NOT NULL AND Ma_NK IS NOT NULL)
        OR Trang_Thai='Đã Hủy'
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
