-- Explicit migration only; HTTP requests never create shift data.
CREATE TABLE IF NOT EXISTS Phan_Ca_Cham_Soc (
    Ma_NV VARCHAR(20) NOT NULL,
    Ngay DATE NOT NULL,
    Ma_CN VARCHAR(20) NOT NULL,
    Bat_Dau TIME NOT NULL,
    Ket_Thuc TIME NOT NULL,
    PRIMARY KEY (Ma_NV, Ngay),
    CONSTRAINT fk_ca_cs_nv FOREIGN KEY (Ma_NV) REFERENCES Nhan_Vien(Ma_NV),
    CONSTRAINT fk_ca_cs_cn FOREIGN KEY (Ma_CN) REFERENCES Chi_Nhanh(Ma_CN),
    CONSTRAINT ck_ca_cs_gio CHECK (Bat_Dau >= '08:00:00' AND Ket_Thuc <= '20:00:00' AND Bat_Dau < Ket_Thuc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
