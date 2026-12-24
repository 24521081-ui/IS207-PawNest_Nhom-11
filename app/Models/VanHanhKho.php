<?php
declare(strict_types=1);

require_once __DIR__ . '/TonKho.php';

/** SQL kho nội bộ; mọi thay đổi tồn đều do routine chính thức thực hiện. */
final class VanHanhKho
{
    public const CHUNG_TU = [
        'nhap-kho' => ['Phieu_NH', 'Ma_PNH', 'Ma_NV_Lap', 'Nháp', 'sp_xac_nhan_nhap_kho'],
        'kiem-ke' => ['Phieu_Kiem_Ke', 'Ma_PKK', 'Ma_NV_Lap', 'Nháp', 'sp_xac_nhan_kiem_ke'],
        'hao-hut' => ['Hao_Hut_Vat_Tu', 'Ma_HH', 'Ma_NV', 'Chờ Duyệt', 'sp_xac_nhan_hao_hut'],
    ];

    public function __construct(private PDO $pdo) {}

    public function doc(string $sql, array $thamSo = []): array
    {
        $lenh = $this->pdo->prepare($sql);
        foreach (array_values($thamSo) as $i => $giaTri) {
            $lenh->bindValue($i + 1, $giaTri, is_int($giaTri) ? PDO::PARAM_INT : PDO::PARAM_STR);
        }
        $lenh->execute();
        return $lenh->fetchAll();
    }

    public function ghi(string $sql, array $thamSo = []): void
    {
        $this->pdo->prepare($sql)->execute($thamSo);
    }

    public function goi(string $phanHe, string $ma, string $maNV): void
    {
        $thuTuc = self::CHUNG_TU[$phanHe][4] ?? ($phanHe === 'xuat-hang' ? 'sp_xuat_kho_don_hang' : null);
        if ($thuTuc === null) throw new LogicException('Không có routine cho nghiệp vụ.');
        $lenh = $this->pdo->prepare("CALL $thuTuc(?, ?)");
        $lenh->execute([$ma, $maNV]);
        $lenh->closeCursor();
    }

    public function phieu(string $phanHe, string $ma, bool $khoa = false): ?array
    {
        [$bang, $cot] = self::CHUNG_TU[$phanHe];
        return $this->doc("SELECT p.*, k.Ma_CN FROM $bang p JOIN Kho k ON k.Ma_Kho=p.Ma_Kho
            WHERE p.$cot=?" . ($khoa ? ' FOR UPDATE OF p' : ''), [$ma])[0] ?? null;
    }

    public function dongPhieu(string $phanHe, string $ma): array
    {
        if ($phanHe === 'hao-hut') return [];
        $bang = $phanHe === 'nhap-kho' ? 'CT_PNH' : 'CT_Kiem_Ke';
        $cot = self::CHUNG_TU[$phanHe][1];
        return $this->doc("SELECT c.*, s.Ten_Phan_Loai, p.Ten_SP, p.Don_Vi_Tinh FROM $bang c
            JOIN Phien_Ban_SP s ON s.Ma_SKU=c.Ma_SKU JOIN San_Pham p ON p.Ma_SP=s.Ma_SP
            WHERE c.$cot=? ORDER BY c.Ma_SKU", [$ma]);
    }

    public function ton(string $maKho, string $maSKU, bool $khoa = false): ?array
    {
        return $this->doc('SELECT Ma_SKU, SL_Ton_Thuc_Te, SL_Giu_Cho, SL_Kha_Dung FROM Ton_Kho
            WHERE Ma_Kho=? AND Ma_SKU=?' . ($khoa ? ' FOR UPDATE' : ''), [$maKho, $maSKU])[0] ?? null;
    }

    public function moc(string $maKho, string $maSKU): string
    {
        return (string) $this->doc('SELECT COALESCE(MAX(Ma_BD_TK),0) AS Moc FROM Bien_Dong_TK
            WHERE Ma_Kho=? AND Ma_SKU=?', [$maKho, $maSKU])[0]['Moc'];
    }
}
