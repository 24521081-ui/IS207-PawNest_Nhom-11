<?php
declare(strict_types=1);

/** Các phép đọc tổng hợp dùng chung cho tổng quan và báo cáo bán hàng/kho. */
final class BaoCaoBanHang
{
    public function __construct(private PDO $pdo) {}

    private function doc(string $sql, array $thamSo = []): array
    {
        $lenh = $this->pdo->prepare($sql);
        $lenh->execute($thamSo);
        return $lenh->fetchAll();
    }

    public function thoiDiemDoc(): array
    {
        return $this->doc('SELECT CURRENT_DATE AS Ngay, NOW() AS Thoi_Diem')[0];
    }

    public function chiNhanh(?string $maCN): array
    {
        return $this->doc('SELECT Ma_CN, Ten_CN, Trang_Thai FROM Chi_Nhanh'
            . ($maCN === null ? '' : ' WHERE Ma_CN=?') . ' ORDER BY Ma_CN',
            $maCN === null ? [] : [$maCN]);
    }

    /** Tên cột chỉ do các truy vấn cố định bên dưới cung cấp. */
    private function boLoc(array $loc, string $cotCN, ?string $cotNgay = null): array
    {
        $dieuKien = '1=1';
        $thamSo = [];
        if ($loc['ma_cn'] !== null) {
            $dieuKien .= " AND $cotCN=?";
            $thamSo[] = $loc['ma_cn'];
        }
        if ($cotNgay !== null) {
            $dieuKien .= " AND $cotNgay>=? AND $cotNgay<=?";
            $thamSo[] = $loc['tu_ngay'] . ' 00:00:00';
            $thamSo[] = $loc['den_ngay'] . ' 23:59:59';
        }
        return [$dieuKien, $thamSo];
    }

    /** Tổng và nhóm CN/ngày dùng cùng biểu thức SQL; mỗi CN vẫn có dòng khi không phát sinh. */
    private function tongHop(string $nguon, array $thamSo, string $chiSo, ?string $maCN, bool $coNgay = true): array
    {
        $tong = $this->doc("SELECT $chiSo FROM ($nguon) d", $thamSo)[0];
        $locCN = $maCN === null ? '' : ' WHERE cn.Ma_CN=?';
        $theoCN = $this->doc("SELECT cn.Ma_CN, cn.Ten_CN, $chiSo FROM Chi_Nhanh cn
            LEFT JOIN ($nguon) d ON d.Ma_CN=cn.Ma_CN $locCN
            GROUP BY cn.Ma_CN, cn.Ten_CN ORDER BY cn.Ma_CN",
            $maCN === null ? $thamSo : [...$thamSo, $maCN]);
        $ketQua = ['tong'=>$tong, 'theo_chi_nhanh'=>$theoCN];
        if ($coNgay) {
            $ketQua['theo_ngay'] = $this->doc("SELECT d.Ngay, $chiSo FROM ($nguon) d
                GROUP BY d.Ngay ORDER BY d.Ngay", $thamSo);
        }
        return $ketQua;
    }

    public function banHang(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'dh.Ma_CN', 'dh.Ngay_Hoan_Thanh');
        // Mỗi đơn chỉ xuất hiện một lần trước khi tổng hợp. Giá vốn lấy từ snapshot dòng đơn.
        $nguon = "SELECT v.Ma_CN, v.Ngay, v.Doanh_So, h.So_Don, h.Tien_Hang_Rong, h.Phi_Giao_Rong,
                h.Doanh_So_Truc_Tuyen, h.Doanh_So_POS, h.So_Don_Thieu_Gia_Von, h.Gia_Von
            FROM (
                SELECT dh.Ma_CN, DATE(dh.Ngay_Hoan_Thanh) AS Ngay, COUNT(*) AS So_Don,
                    SUM(dh.Tien_Hang-dh.Giam_Tien_Hang) AS Tien_Hang_Rong,
                    SUM(dh.Phi_Giao-dh.Giam_Phi_Giao) AS Phi_Giao_Rong,
                    SUM(IF(dh.Kenh_Ban='Trực Tuyến',dh.Tong_Tien,0)) AS Doanh_So_Truc_Tuyen,
                    SUM(IF(dh.Kenh_Ban='POS',dh.Tong_Tien,0)) AS Doanh_So_POS,
                    SUM(ct.Ma_DH IS NULL OR ct.Thieu_Gia_Von>0 OR ct.Tien_Hang<>dh.Tien_Hang) AS So_Don_Thieu_Gia_Von,
                    SUM(ct.Gia_Von) AS Gia_Von
                FROM Don_Hang dh LEFT JOIN (
                    SELECT Ma_DH, SUM(Thanh_Tien) AS Tien_Hang,
                        SUM(Gia_Von_Khi_Ban IS NULL OR Gia_Von_Khi_Ban<0) AS Thieu_Gia_Von,
                        SUM(So_Luong*Gia_Von_Khi_Ban) AS Gia_Von
                    FROM CT_Don_Hang GROUP BY Ma_DH
                ) ct ON ct.Ma_DH=dh.Ma_DH
                WHERE dh.Trang_Thai='Hoàn Thành' AND $dieuKien
                GROUP BY dh.Ma_CN, DATE(dh.Ngay_Hoan_Thanh)
            ) h JOIN vw_doanh_thu_ban_hang v ON v.Ma_CN=h.Ma_CN AND v.Ngay=h.Ngay";
        $chiSo = 'CAST(COALESCE(SUM(d.So_Don),0) AS UNSIGNED) AS so_don_hoan_thanh,
            CAST(COALESCE(SUM(d.Doanh_So),0) AS DECIMAL(30,2)) AS doanh_so_truoc_hoan,
            CAST(COALESCE(SUM(d.Doanh_So_Truc_Tuyen),0) AS DECIMAL(30,2)) AS doanh_so_truc_tuyen,
            CAST(COALESCE(SUM(d.Doanh_So_POS),0) AS DECIMAL(30,2)) AS doanh_so_pos,
            CAST(COALESCE(SUM(d.Tien_Hang_Rong),0) AS DECIMAL(30,2)) AS tien_hang_sau_giam,
            CAST(COALESCE(SUM(d.Phi_Giao_Rong),0) AS DECIMAL(30,2)) AS phi_giao_sau_giam,
            CAST(COALESCE(SUM(d.So_Don_Thieu_Gia_Von),0) AS UNSIGNED) AS so_don_thieu_gia_von,
            CASE WHEN COALESCE(SUM(d.So_Don_Thieu_Gia_Von),0)=0
                THEN CAST(COALESCE(SUM(d.Gia_Von),0) AS DECIMAL(30,2)) ELSE NULL END AS gia_von,
            CASE WHEN COALESCE(SUM(d.So_Don_Thieu_Gia_Von),0)=0
                THEN CAST(COALESCE(SUM(d.Tien_Hang_Rong-d.Gia_Von),0) AS DECIMAL(30,2)) ELSE NULL END AS lai_gop_hang_truoc_hoan';
        return $this->tongHop($nguon, $thamSo, $chiSo, $loc['ma_cn']);
    }

    /** Phạm vi ngay=dich-vu. Mỗi lịch chỉ đóng góp một lần, kể cả lịch kết hợp. */
    public function dienBienChiNhanh(array $loc): array
    {
        $tu=$loc['tu_ngay'].' 00:00:00';
        $den=$loc['den_ngay'].' 23:59:59';
        $cn=$loc['ma_cn'];
        $hang=$this->doc("SELECT DATE_FORMAT(Ngay_Hoan_Thanh,'%Y-%m-%d %H') moc,SUM(Tong_Tien) tien
            FROM Don_Hang WHERE Ma_CN=? AND Trang_Thai='Hoàn Thành' AND Ngay_Hoan_Thanh BETWEEN ? AND ?
            AND Ngay_Hoan_Thanh<=? GROUP BY moc ORDER BY moc",[$cn,$tu,$den,$loc['thoi_diem_doc']]);
        // Ưu tiên giờ lập hóa đơn trong kỳ. Với lịch xuyên kỳ chỉ dùng mốc dịch vụ có thật.
        $dichVu=$this->doc("WITH dong AS (
                SELECT Ma_DL,Ma_TC,Bat_Dau_Du_Kien bat_dau,Ket_Thuc_Du_Kien ket_thuc,0 phong,Trang_Thai tt FROM CT_Dat_DV
                UNION ALL
                SELECT p.Ma_DL,x.Ma_TC,p.Nhan_Phong_Du_Kien,p.Tra_Phong_Du_Kien,1,p.Trang_Thai
                FROM CT_Dat_Phong p LEFT JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP)
            ), lich AS (
                SELECT d.Ma_DL,GREATEST(1,COUNT(DISTINCT IF(x.tt<>'Đã Hủy',x.Ma_TC,NULL))) thu,
                    MAX(x.phong=0 AND x.tt<>'Đã Hủy') spa,MAX(x.phong=1 AND x.tt<>'Đã Hủy') phong,
                    MIN(IF(x.tt<>'Đã Hủy' AND x.bat_dau BETWEEN ? AND ?,x.bat_dau,NULL)) bat_dau,
                    MAX(IF(x.tt<>'Đã Hủy' AND x.ket_thuc BETWEEN ? AND ?,x.ket_thuc,NULL)) ket_thuc
                FROM Dat_Lich d JOIN dong x USING(Ma_DL)
                WHERE d.Ma_CN=? AND d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối')
                    AND NOT (d.Trang_Thai='Chờ Duyệt' AND d.Han_Thanh_Toan IS NOT NULL AND d.Han_Thanh_Toan<=NOW()
                        AND (d.Tien_Coc_Yeu_Cau<=0 OR COALESCE((SELECT SUM(t.So_Tien) FROM Thanh_Toan t
                            WHERE t.Ma_DL=d.Ma_DL AND t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công'),0)<d.Tien_Coc_Yeu_Cau))
                GROUP BY d.Ma_DL HAVING MAX(x.ket_thuc>=? AND x.bat_dau<=?)
            )
            SELECT DATE_FORMAT(COALESCE(IF(h.Ngay_Lap BETWEEN ? AND ?,h.Ngay_Lap,NULL),l.bat_dau,l.ket_thuc),'%Y-%m-%d %H') moc,
                SUM(l.thu) thu,SUM(IF(l.spa,COALESCE(h.Tong_Tien,0)/(1+l.phong),0)) grooming,
                SUM(IF(l.phong,COALESCE(h.Tong_Tien,0)/(1+l.spa),0)) luu_tru
            FROM lich l LEFT JOIN Hoa_Don h ON h.Ma_DL=l.Ma_DL AND h.Trang_Thai='Đã Phát Hành' AND h.Ngay_Lap<=?
            GROUP BY moc ORDER BY moc",[$tu,$den,$tu,$den,$cn,$tu,$den,$tu,$den,$loc['thoi_diem_doc']]);
        return ['hang'=>$hang,'dich_vu'=>$dichVu];
    }

    public function hangHoa(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'dh.Ma_CN', 'dh.Ngay_Hoan_Thanh');
        $nguon = "SELECT dh.Ma_CN, DATE(dh.Ngay_Hoan_Thanh) AS Ngay, sp.Ma_SP, sp.Ten_SP,
                sp.Ma_DM_SP, dm.Ten_DM_SP, ct.So_Luong,
                (ct.Thanh_Tien - ct.Tien_Giam_Phan_Bo) AS Tien_Hang_Rong
            FROM Don_Hang dh
            JOIN CT_Don_Hang ct ON ct.Ma_DH=dh.Ma_DH
            JOIN Phien_Ban_SP sku ON sku.Ma_SKU=ct.Ma_SKU
            JOIN San_Pham sp ON sp.Ma_SP=sku.Ma_SP
            JOIN Danh_Muc_San_Pham dm ON dm.Ma_DM_SP=sp.Ma_DM_SP
            WHERE dh.Trang_Thai='Hoàn Thành' AND $dieuKien";
        $chiSo = 'CAST(COALESCE(SUM(d.So_Luong),0) AS UNSIGNED) AS so_san_pham_ban,
            CAST(COALESCE(SUM(d.Tien_Hang_Rong),0) AS DECIMAL(30,2)) AS doanh_so_hang_hoa';
        $ketQua = $this->tongHop($nguon, $thamSo, $chiSo, $loc['ma_cn'], false);
        $ketQua['theo_san_pham'] = $this->doc("SELECT d.Ma_SP, d.Ten_SP,
                CAST(COALESCE(SUM(d.So_Luong),0) AS UNSIGNED) AS so_luong_ban,
                CAST(COALESCE(SUM(d.Tien_Hang_Rong),0) AS DECIMAL(30,2)) AS doanh_so_hang_hoa
            FROM ($nguon) d
            GROUP BY d.Ma_SP, d.Ten_SP
            ORDER BY doanh_so_hang_hoa DESC, so_luong_ban DESC, d.Ma_SP", $thamSo);
        $ketQua['danh_muc'] = $this->doc("SELECT Ma_DM_SP, Ten_DM_SP FROM Danh_Muc_San_Pham
            WHERE EXISTS (SELECT 1 FROM San_Pham sp WHERE sp.Ma_DM_SP=Danh_Muc_San_Pham.Ma_DM_SP
                AND sp.Loai_SP IN ('Bán Hàng','Cả Hai'))
            ORDER BY Ma_DM_SP");
        $ketQua['theo_chi_nhanh_va_danh_muc'] = $this->doc("SELECT d.Ma_CN, d.Ma_DM_SP, d.Ten_DM_SP,
                CAST(COALESCE(SUM(d.So_Luong),0) AS UNSIGNED) AS so_luong_ban,
                CAST(COALESCE(SUM(d.Tien_Hang_Rong),0) AS DECIMAL(30,2)) AS doanh_so_hang_hoa
            FROM ($nguon) d
            GROUP BY d.Ma_CN, d.Ma_DM_SP, d.Ten_DM_SP
            ORDER BY d.Ma_CN, d.Ma_DM_SP", $thamSo);
        return $ketQua;
    }

    public function donHang(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'Ma_CN', 'Ngay_Tao');
        $nguon = "SELECT Ma_CN, DATE(Ngay_Tao) AS Ngay, Ma_DH, Ma_KH, Ma_NV_Ho_Tro, Kenh_Ban, Trang_Thai
            FROM Don_Hang WHERE $dieuKien";
        $chiSo = "COUNT(d.Ma_DH) AS so_don_tao, COUNT(DISTINCT d.Ma_KH) AS so_khach_co_don,
            COUNT(DISTINCT d.Ma_NV_Ho_Tro) AS so_nhan_vien_co_don,
            COUNT(IF(d.Kenh_Ban='Trực Tuyến',1,NULL)) AS so_don_truc_tuyen,
            COUNT(IF(d.Kenh_Ban='POS',1,NULL)) AS so_don_pos,
            COUNT(IF(d.Trang_Thai='Chờ Thanh Toán',1,NULL)) AS cho_thanh_toan,
            COUNT(IF(d.Trang_Thai='Chờ Xử Lý',1,NULL)) AS cho_xu_ly,
            COUNT(IF(d.Trang_Thai='Đang Chuẩn Bị',1,NULL)) AS dang_chuan_bi,
            COUNT(IF(d.Trang_Thai='Đang Giao',1,NULL)) AS dang_giao,
            COUNT(IF(d.Trang_Thai='Hoàn Thành',1,NULL)) AS hoan_thanh,
            COUNT(IF(d.Trang_Thai='Đã Hủy',1,NULL)) AS da_huy";
        return $this->tongHop($nguon, $thamSo, $chiSo, $loc['ma_cn']);
    }

    public function traHang(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'dh.Ma_CN', 'th.Ngay_Tao');
        $nguon = "SELECT dh.Ma_CN, DATE(th.Ngay_Tao) AS Ngay, th.Ma_TH, th.Ma_DH, th.Trang_Thai
            FROM Tra_Hang th JOIN Don_Hang dh ON dh.Ma_DH=th.Ma_DH WHERE $dieuKien";
        $chiSo = "COUNT(d.Ma_TH) AS so_yeu_cau, COUNT(DISTINCT d.Ma_DH) AS so_don_co_yeu_cau,
            COUNT(IF(d.Trang_Thai='Chờ Duyệt',1,NULL)) AS cho_duyet,
            COUNT(IF(d.Trang_Thai='Đã Duyệt',1,NULL)) AS da_duyet,
            COUNT(IF(d.Trang_Thai='Từ Chối',1,NULL)) AS tu_choi,
            COUNT(IF(d.Trang_Thai='Đã Nhận Hàng',1,NULL)) AS da_nhan_hang,
            COUNT(IF(d.Trang_Thai='Hoàn Thành',1,NULL)) AS hoan_thanh,
            COUNT(IF(d.Trang_Thai='Đã Hủy',1,NULL)) AS da_huy";
        return $this->tongHop($nguon, $thamSo, $chiSo, $loc['ma_cn']);
    }

    public function nhanTra(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'dh.Ma_CN', 'th.Ngay_Nhan');
        $nguon = "SELECT dh.Ma_CN, DATE(th.Ngay_Nhan) AS Ngay, th.Ma_TH,
                (ct.Ma_TH IS NULL OR ct.Thieu_So_Luong>0) AS Thieu_So_Luong
            FROM Tra_Hang th JOIN Don_Hang dh ON dh.Ma_DH=th.Ma_DH
            LEFT JOIN (SELECT Ma_TH, SUM(SL_Thuc_Nhan IS NULL) AS Thieu_So_Luong
                FROM CT_Tra_Hang GROUP BY Ma_TH) ct ON ct.Ma_TH=th.Ma_TH
            WHERE th.Trang_Thai IN ('Đã Nhận Hàng','Hoàn Thành') AND $dieuKien";
        $ketQua = $this->tongHop($nguon, $thamSo, 'COUNT(d.Ma_TH) AS so_phieu_da_nhan,
            COUNT(IF(d.Thieu_So_Luong,1,NULL)) AS so_phieu_thieu_so_luong_nhan', $loc['ma_cn']);
        // Số thực nhận khác số nhập lại bán được. Đơn vị theo sản phẩm hiện tại, không gộp nhiều đơn vị.
        $nguonDong = "SELECT dh.Ma_CN, DATE(th.Ngay_Nhan) AS Ngay, sp.Don_Vi_Tinh, ct.SL_Thuc_Nhan
            FROM Tra_Hang th JOIN Don_Hang dh ON dh.Ma_DH=th.Ma_DH
            JOIN CT_Tra_Hang ct ON ct.Ma_TH=th.Ma_TH AND ct.Ma_DH=th.Ma_DH
            JOIN CT_Don_Hang c ON c.Ma_DH=ct.Ma_DH AND c.Ma_CT_DH=ct.Ma_CT_DH
            JOIN Phien_Ban_SP sku ON sku.Ma_SKU=c.Ma_SKU JOIN San_Pham sp ON sp.Ma_SP=sku.Ma_SP
            WHERE th.Trang_Thai IN ('Đã Nhận Hàng','Hoàn Thành') AND $dieuKien";
        $chiSo = 'COUNT(*) AS so_dong, COUNT(IF(d.SL_Thuc_Nhan IS NULL,1,NULL)) AS so_dong_thieu_so_luong,
            CASE WHEN COUNT(IF(d.SL_Thuc_Nhan IS NULL,1,NULL))=0
                THEN CAST(SUM(d.SL_Thuc_Nhan) AS DECIMAL(30,3)) ELSE NULL END AS sl_thuc_nhan';
        foreach (['theo_don_vi'=>'', 'theo_chi_nhanh_va_don_vi'=>'d.Ma_CN,', 'theo_ngay_va_don_vi'=>'d.Ngay,'] as $khoa=>$nhom) {
            $cotNhom = $nhom . 'd.Don_Vi_Tinh';
            $ketQua[$khoa] = $this->doc("SELECT $cotNhom,$chiSo FROM ($nguonDong) d
                GROUP BY $cotNhom ORDER BY $cotNhom", $thamSo);
        }
        return $ketQua;
    }

    public function hoanTra(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'dh.Ma_CN', 't.Thoi_Diem_TT');
        // Chỉ đọc hoàn tiền do trả hàng, kiểm cùng nguồn đơn/thu gốc và mốc thực chi.
        $nguon = "SELECT dh.Ma_CN, DATE(t.Thoi_Diem_TT) AS Ngay, t.Ma_TT, t.So_Tien,
            COALESCE(g.Ma_DH=t.Ma_DH AND g.Loai_GD='Thanh Toán' AND g.Trang_Thai='Thành Công'
                AND g.Thoi_Diem_TT IS NOT NULL AND g.Thoi_Diem_TT<=t.Thoi_Diem_TT
                AND r.Ma_DH=t.Ma_DH AND t.Phuong_Thuc_TT=g.Phuong_Thuc_TT
                AND t.Thoi_Diem_TT<=? AND t.So_Tien>0
                AND (SELECT COALESCE(SUM(h.So_Tien),0) FROM Thanh_Toan h WHERE h.Ma_DH=t.Ma_DH
                    AND h.Loai_GD='Hoàn Tiền' AND h.Ma_TH IS NOT NULL
                    AND h.Trang_Thai IN ('Cần Hoàn Tiền','Đã Hoàn Tiền'))<=dh.Tong_Tien
                AND (SELECT COALESCE(SUM(h.So_Tien),0) FROM Thanh_Toan h WHERE h.Ma_TT_Goc=g.Ma_TT
                    AND h.Loai_GD='Hoàn Tiền' AND h.Ma_TH IS NOT NULL
                    AND h.Trang_Thai IN ('Cần Hoàn Tiền','Đã Hoàn Tiền'))<=g.So_Tien,0) AS Hop_Le
            FROM Thanh_Toan t JOIN Don_Hang dh ON dh.Ma_DH=t.Ma_DH
            LEFT JOIN Thanh_Toan g ON g.Ma_TT=t.Ma_TT_Goc LEFT JOIN Tra_Hang r ON r.Ma_TH=t.Ma_TH
            WHERE t.Loai_GD='Hoàn Tiền' AND t.Ma_TH IS NOT NULL AND t.Trang_Thai='Đã Hoàn Tiền' AND $dieuKien";
        $chiSo = 'COUNT(d.Ma_TT) AS so_giao_dich_da_hoan,
            COUNT(IF(d.Hop_Le=0,1,NULL)) AS so_giao_dich_can_doi_soat,
            CASE WHEN COUNT(IF(d.Hop_Le=0,1,NULL))=0 THEN CAST(COALESCE(SUM(d.So_Tien),0) AS DECIMAL(30,2))
                ELSE NULL END AS tien_hoan_da_xac_nhan';
        return $this->tongHop($nguon, [$loc['thoi_diem_doc'], ...$thamSo], $chiSo, $loc['ma_cn']);
    }

    public function haoHut(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'k.Ma_CN', 'h.Ngay_Tao');
        $nguon = "SELECT k.Ma_CN, DATE(h.Ngay_Tao) AS Ngay, h.Ma_HH, h.Trang_Thai
            FROM Hao_Hut_Vat_Tu h JOIN Kho k ON k.Ma_Kho=h.Ma_Kho WHERE $dieuKien";
        $chiSo = "COUNT(d.Ma_HH) AS so_phieu_tao,
            COUNT(IF(d.Trang_Thai='Chờ Duyệt',1,NULL)) AS cho_duyet,
            COUNT(IF(d.Trang_Thai='Đã Duyệt',1,NULL)) AS da_duyet,
            COUNT(IF(d.Trang_Thai='Từ Chối',1,NULL)) AS tu_choi";
        return $this->tongHop($nguon, $thamSo, $chiSo, $loc['ma_cn']);
    }

    public function thanhToanDemo(array $loc, string $provider = 'PAWNEST_DEMO'): array
    {
        if (!in_array($provider,['PAWNEST_DEMO','POS_CASH'],true)) throw new LogicException('Nguồn thu không hợp lệ.');
        $duoi = $provider==='PAWNEST_DEMO' ? 'mo_phong' : 'pos_tien_mat';
        $cotNgay = "CASE WHEN t.Trang_Thai='Cần Hoàn Tiền' THEN t.Ngay_Tao ELSE t.Thoi_Diem_TT END";
        [$dieuKien,$thamSo] = $this->boLoc($loc,'dh.Ma_CN',$cotNgay);
        $nguon = "SELECT dh.Ma_CN, DATE($cotNgay) AS Ngay,t.So_Tien,t.Trang_Thai,t.Loai_GD
            FROM Thanh_Toan t JOIN Don_Hang dh ON dh.Ma_DH=t.Ma_DH
            LEFT JOIN Thanh_Toan g ON g.Ma_TT=t.Ma_TT_Goc
            WHERE $dieuKien AND ($cotNgay)<=? AND (
                (t.Cong_Thanh_Toan=? AND t.Loai_GD='Thanh Toán' AND t.Trang_Thai='Thành Công'
                    AND t.So_Tien=dh.Tong_Tien AND t.Phuong_Thuc_TT=dh.Phuong_Thuc_TT
                    AND (SELECT COUNT(*) FROM Thanh_Toan x WHERE x.Ma_DH=dh.Ma_DH AND x.Loai_GD<>'Hoàn Tiền')=1)
                OR (t.Loai_GD='Hoàn Tiền' AND t.Trang_Thai IN ('Cần Hoàn Tiền','Đã Hoàn Tiền')
                    AND g.Cong_Thanh_Toan=? AND g.Loai_GD='Thanh Toán' AND g.Trang_Thai='Thành Công'
                    AND g.Ma_DH=t.Ma_DH AND g.Phuong_Thuc_TT=t.Phuong_Thuc_TT
                    AND g.So_Tien=dh.Tong_Tien AND g.Phuong_Thuc_TT=dh.Phuong_Thuc_TT AND g.Thoi_Diem_TT IS NOT NULL
                    AND (SELECT COUNT(*) FROM Thanh_Toan x WHERE x.Ma_DH=dh.Ma_DH AND x.Loai_GD<>'Hoàn Tiền')=1
                    AND (SELECT COALESCE(SUM(h.So_Tien),0) FROM Thanh_Toan h WHERE h.Ma_TT_Goc=g.Ma_TT
                         AND h.Loai_GD='Hoàn Tiền' AND h.Trang_Thai IN ('Cần Hoàn Tiền','Đã Hoàn Tiền'))<=g.So_Tien))";
        $chiSo = "CAST(COALESCE(SUM(IF(d.Loai_GD='Thanh Toán',d.So_Tien,0)),0) AS DECIMAL(30,2)) AS thu_$duoi,
            CAST(COALESCE(SUM(IF(d.Trang_Thai='Cần Hoàn Tiền',d.So_Tien,0)),0) AS DECIMAL(30,2)) AS cho_hoan_$duoi,
            CAST(COALESCE(SUM(IF(d.Trang_Thai='Đã Hoàn Tiền',d.So_Tien,0)),0) AS DECIMAL(30,2)) AS da_hoan_$duoi,
            CAST(COALESCE(SUM(CASE WHEN d.Loai_GD='Thanh Toán' THEN d.So_Tien WHEN d.Trang_Thai='Đã Hoàn Tiền' THEN -d.So_Tien ELSE 0 END),0) AS DECIMAL(30,2)) AS thu_rong_$duoi";
        return $this->tongHop($nguon,[...$thamSo,$loc['thoi_diem_doc'],$provider,$provider],$chiSo,$loc['ma_cn']);
    }

    public function doanhSoSauHoan(array $loc,string $provider): array
    {
        [$dieuKien,$thamSo]=$this->boLoc($loc,'dh.Ma_CN','dh.Ngay_Hoan_Thanh');
        // Cohort đơn hoàn thành trong kỳ; chỉ các nguồn đã xác nhận, hoàn thực chi tính đến snapshot.
        $nguon="SELECT dh.Ma_CN,DATE(dh.Ngay_Hoan_Thanh) AS Ngay,dh.Ma_DH,dh.Tong_Tien,
            COALESCE((SELECT SUM(h.So_Tien) FROM Thanh_Toan h JOIN Tra_Hang r ON r.Ma_TH=h.Ma_TH AND r.Ma_DH=dh.Ma_DH
                WHERE h.Ma_TT_Goc=g.Ma_TT AND h.Ma_DH=dh.Ma_DH AND h.Phuong_Thuc_TT=g.Phuong_Thuc_TT
                    AND h.Loai_GD='Hoàn Tiền' AND h.Trang_Thai='Đã Hoàn Tiền' AND h.Thoi_Diem_TT<=?),0) AS Da_Hoan,
            COALESCE((SELECT SUM(h.So_Tien) FROM Thanh_Toan h WHERE h.Ma_DH=dh.Ma_DH
                AND h.Loai_GD='Hoàn Tiền' AND h.Trang_Thai='Đã Hoàn Tiền'),0) AS Tong_Hoan_Da_Ghi
            FROM Don_Hang dh JOIN Thanh_Toan g ON g.Ma_DH=dh.Ma_DH AND g.Loai_GD='Thanh Toán'
            WHERE dh.Trang_Thai='Hoàn Thành' AND g.Cong_Thanh_Toan=? AND g.Trang_Thai='Thành Công'
                AND g.So_Tien=dh.Tong_Tien AND g.Phuong_Thuc_TT=dh.Phuong_Thuc_TT AND g.Thoi_Diem_TT<=?
                AND (SELECT COUNT(*) FROM Thanh_Toan t WHERE t.Ma_DH=dh.Ma_DH AND t.Loai_GD<>'Hoàn Tiền')=1 AND $dieuKien";
        $chiSo='COUNT(d.Ma_DH) AS so_don_du_nguon,
            CAST(COALESCE(SUM(d.Tong_Tien),0) AS DECIMAL(30,2)) AS doanh_so_goc,
            COUNT(IF(d.Da_Hoan<>d.Tong_Hoan_Da_Ghi OR d.Da_Hoan>d.Tong_Tien,1,NULL)) AS so_don_can_doi_soat,
            CASE WHEN COUNT(IF(d.Da_Hoan<>d.Tong_Hoan_Da_Ghi OR d.Da_Hoan>d.Tong_Tien,1,NULL))=0
                THEN CAST(COALESCE(SUM(d.Tong_Tien-d.Da_Hoan),0) AS DECIMAL(30,2)) ELSE NULL END AS doanh_so_sau_hoan';
        return $this->tongHop($nguon,[$loc['thoi_diem_doc'],$provider,$loc['thoi_diem_doc'],...$thamSo],$chiSo,$loc['ma_cn']);
    }

    public function tonKho(array $loc): array
    {
        // Tồn là snapshot hiện tại, không lọc theo Ngay_Cap_Nhat để giả tồn tại một kỳ lịch sử.
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'v.Ma_CN');
        $nguon = "SELECT v.Ma_CN, v.Ma_Kho, v.Ma_SKU, v.SL_Ton_Thuc_Te, v.SL_Giu_Cho, v.SL_Kha_Dung,
                (cb.Ma_SKU IS NOT NULL) AS Canh_Bao, sp.Don_Vi_Tinh
            FROM vw_ton_kho_chi_nhanh v LEFT JOIN vw_canh_bao_ton_kho cb ON cb.Ma_Kho=v.Ma_Kho AND cb.Ma_SKU=v.Ma_SKU
            JOIN Phien_Ban_SP s ON s.Ma_SKU=v.Ma_SKU JOIN San_Pham sp ON sp.Ma_SP=s.Ma_SP WHERE $dieuKien";
        $chiSo = 'COUNT(d.Ma_SKU) AS so_dong_ton, COUNT(DISTINCT d.Ma_SKU) AS so_sku,
            COUNT(IF(d.Canh_Bao,1,NULL)) AS so_dong_ton_thap,
            COUNT(IF(d.SL_Kha_Dung=0,1,NULL)) AS so_dong_het_hang';
        $ketQua = $this->tongHop($nguon, $thamSo, $chiSo, $loc['ma_cn'], false);
        $soLuong = 'CAST(SUM(d.SL_Ton_Thuc_Te) AS DECIMAL(30,3)) AS sl_ton_thuc_te,
            CAST(SUM(d.SL_Giu_Cho) AS DECIMAL(30,3)) AS sl_giu_cho,
            CAST(SUM(d.SL_Kha_Dung) AS DECIMAL(30,3)) AS sl_kha_dung';
        $ketQua['theo_don_vi'] = $this->doc("SELECT d.Don_Vi_Tinh, $soLuong FROM ($nguon) d
            GROUP BY d.Don_Vi_Tinh ORDER BY d.Don_Vi_Tinh", $thamSo);
        $ketQua['theo_chi_nhanh_va_don_vi'] = $this->doc("SELECT d.Ma_CN, d.Don_Vi_Tinh, $soLuong FROM ($nguon) d
            GROUP BY d.Ma_CN,d.Don_Vi_Tinh ORDER BY d.Ma_CN,d.Don_Vi_Tinh", $thamSo);
        return $ketQua;
    }

    public function bienDong(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'k.Ma_CN', 'b.Thoi_Diem_Phat_Sinh');
        $nguon = "SELECT k.Ma_CN, DATE(b.Thoi_Diem_Phat_Sinh) AS Ngay, b.Ma_BD_TK,
                b.Ma_Chung_Tu_Tham_Chieu, b.Loai_Bien_Dong, sp.Don_Vi_Tinh,
                b.SL_Bien_Dong_Thuc_Te, b.SL_Bien_Dong_Giu_Cho
            FROM Bien_Dong_TK b JOIN Kho k ON k.Ma_Kho=b.Ma_Kho
            JOIN Phien_Ban_SP s ON s.Ma_SKU=b.Ma_SKU JOIN San_Pham sp ON sp.Ma_SP=s.Ma_SP WHERE $dieuKien";
        $chiSo = 'COUNT(*) AS so_but_toan,
            COUNT(DISTINCT d.Ma_CN,d.Ma_Chung_Tu_Tham_Chieu) AS so_chung_tu_trong_nhom,
            CAST(SUM(GREATEST(d.SL_Bien_Dong_Thuc_Te,0)) AS DECIMAL(30,3)) AS sl_nhap_thuc_te,
            CAST(SUM(GREATEST(-d.SL_Bien_Dong_Thuc_Te,0)) AS DECIMAL(30,3)) AS sl_xuat_thuc_te,
            CAST(SUM(GREATEST(d.SL_Bien_Dong_Giu_Cho,0)) AS DECIMAL(30,3)) AS sl_tang_giu_cho,
            CAST(SUM(GREATEST(-d.SL_Bien_Dong_Giu_Cho,0)) AS DECIMAL(30,3)) AS sl_giam_giu_cho';
        $ketQua = [];
        foreach (['tong'=>'', 'theo_chi_nhanh'=>'d.Ma_CN,', 'theo_ngay'=>'d.Ngay,'] as $khoa => $nhom) {
            $cotNhom = $nhom . 'd.Loai_Bien_Dong,d.Don_Vi_Tinh';
            $ketQua[$khoa] = $this->doc("SELECT $cotNhom,$chiSo FROM ($nguon) d GROUP BY $cotNhom ORDER BY $cotNhom", $thamSo);
        }
        return $ketQua;
    }

    public function nhanVien(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'Ma_CN');
        $nguon = "SELECT Ma_CN,Ma_NV FROM Nhan_Vien WHERE Trang_Thai='Đang Làm Việc' AND Ma_CN IS NOT NULL AND $dieuKien";
        return $this->tongHop($nguon, $thamSo, 'COUNT(d.Ma_NV) AS so_nhan_vien_dang_lam_viec', $loc['ma_cn'], false);
    }

    public function thieuMoc(array $loc): array
    {
        [$dieuKien, $thamSo] = $this->boLoc($loc, 'dh.Ma_CN');
        $don = $this->doc("SELECT COUNT(*) AS so_don_hoan_thanh_thieu_moc FROM Don_Hang dh
            WHERE dh.Trang_Thai='Hoàn Thành' AND dh.Ngay_Hoan_Thanh IS NULL AND $dieuKien", $thamSo)[0];
        $hoan = $this->doc("SELECT COUNT(*) AS so_hoan_tra_thieu_moc FROM Thanh_Toan t JOIN Don_Hang dh ON dh.Ma_DH=t.Ma_DH
            WHERE t.Loai_GD='Hoàn Tiền' AND t.Ma_TH IS NOT NULL AND t.Trang_Thai='Đã Hoàn Tiền'
            AND t.Thoi_Diem_TT IS NULL AND $dieuKien", $thamSo)[0];
        $nhan = $this->doc("SELECT COUNT(*) AS so_phieu_nhan_tra_thieu_moc FROM Tra_Hang th JOIN Don_Hang dh ON dh.Ma_DH=th.Ma_DH
            WHERE th.Trang_Thai IN ('Đã Nhận Hàng','Hoàn Thành') AND th.Ngay_Nhan IS NULL AND $dieuKien", $thamSo)[0];
        return $don + $hoan + $nhan;
    }
}
