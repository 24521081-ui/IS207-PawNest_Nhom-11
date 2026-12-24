<?php
declare(strict_types=1);

require_once __DIR__ . '/../Core/XacThuc.php';
require_once __DIR__ . '/../Models/VanHanhKho.php';
require_once __DIR__ . '/../Models/DonHang.php';
require_once __DIR__ . '/../Models/ThanhToanDonHang.php';
require_once __DIR__ . '/../Models/ThanhToanLeTan.php';

/** Caller sở hữu một transaction ngắn READ COMMITTED; Model/routine không commit. */
final class DieuPhoiKho
{
    private VanHanhKho $kho;

    public function __construct(private PDO $pdo, private array $nguoiDung)
    {
        $this->kho = new VanHanhKho($pdo);
    }

    public static function soThapPhan(mixed $giaTri, int $le, bool $duong = false): string
    {
        if ((!is_string($giaTri) && !is_int($giaTri))
            || !preg_match('/\A(0|[1-9][0-9]{0,12})(?:\.([0-9]{1,' . $le . '}))?\z/', (string) $giaTri, $phan)) {
            throw new LoiXacThuc('Số lượng hoặc số tiền không đúng định dạng thập phân.', 400);
        }
        $so = $phan[1] . '.' . str_pad($phan[2] ?? '', $le, '0');
        if ($duong && (int) str_replace('.', '', $so) === 0) {
            throw new LoiXacThuc('Số lượng phải lớn hơn không.', 400);
        }
        return $so;
    }

    private function chuoi(mixed $giaTri, int $dai = 1000): string
    {
        if (!is_string($giaTri) || !mb_check_encoding($giaTri, 'UTF-8') || mb_strlen($giaTri) > $dai
            || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $giaTri)) {
            throw new LoiXacThuc('Nội dung văn bản không hợp lệ.', 400);
        }
        return trim($giaTri);
    }

    private function truong(array $duLieu, array $choPhep): void
    {
        if (array_diff(array_keys($duLieu), $choPhep)) {
            throw new LoiXacThuc('Yêu cầu chứa trường chưa được hỗ trợ.', 400);
        }
    }

    private function vaiTro(array $choPhep): void
    {
        if (!in_array($this->nguoiDung['Ma_VT'], $choPhep, true)) {
            throw new LoiXacThuc('Bạn không có quyền thực hiện nghiệp vụ này.', 403);
        }
    }

    public function chiNhanh(mixed $yeuCau = null, bool $batBuoc = false): ?string
    {
        $maCN = $yeuCau === null || $yeuCau === '' ? null : maTonKho($yeuCau);
        if ($this->nguoiDung['Ma_VT'] !== 'VT06') {
            $tuPhien = $this->nguoiDung['Ma_CN'] ?? null;
            if (!$tuPhien || ($maCN !== null && $maCN !== $tuPhien)) {
                throw new LoiXacThuc('Chi nhánh ngoài phạm vi được cấp.', 403);
            }
            return $tuPhien;
        }
        if ($batBuoc && $maCN === null) throw new LoiXacThuc('Hãy chọn chi nhánh.', 400);
        return $maCN;
    }

    private function phamVi(array $phieu): void
    {
        $this->chiNhanh($phieu['Ma_CN'], true);
    }

    private function giaoDich(callable $xuLy): array
    {
        if ($this->pdo->inTransaction()) throw new LogicException('Không mở transaction lồng.');
        $this->pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
        $this->pdo->beginTransaction();
        try {
            $hienTai = timTaiKhoanTheoMa($this->nguoiDung['Ma_TK'], $_SESSION['credential_stamp'] ?? '', true);
            if ($hienTai === null || $hienTai['Ma_VT'] !== $this->nguoiDung['Ma_VT']
                || $hienTai['Ma_CN'] !== $this->nguoiDung['Ma_CN'] || $hienTai['Ma_NV'] !== $this->nguoiDung['Ma_NV']) {
                throw new LoiXacThuc('Phiên hoặc quyền đã thay đổi. Vui lòng đăng nhập lại.', 401);
            }
            $ketQua = $xuLy();
            $this->pdo->commit();
            return $ketQua;
        } catch (Throwable $loi) {
            if ($this->pdo->inTransaction()) $this->pdo->rollBack();
            if ($loi instanceof PDOException && ($loi->getCode() === '45000'
                || in_array((int) ($loi->errorInfo[1] ?? 0), [1062, 1205, 1213, 3819], true))) {
                throw new LoiXacThuc('Chứng từ hoặc tồn đã thay đổi, không đủ tồn khả dụng hoặc snapshot kiểm kê đã cũ. Tải lại và kiểm tra trước khi thử lại.', 409);
            }
            throw $loi;
        }
    }

    public function khaNang(): array
    {
        return ['vai_tro' => $this->nguoiDung['Ma_VT'], 'ma_cn' => $this->chiNhanh(),
            'chi_nhanh' => $this->kho->doc('SELECT Ma_CN, Ten_CN FROM Chi_Nhanh'
                . ($this->nguoiDung['Ma_VT'] === 'VT06' ? '' : ' WHERE Ma_CN=?') . ' ORDER BY Ma_CN',
                $this->nguoiDung['Ma_VT'] === 'VT06' ? [] : [$this->chiNhanh()]),
            'danh_muc' => $this->kho->doc('SELECT Ma_DM_SP, Ten_DM_SP FROM Danh_Muc_San_Pham ORDER BY Ten_DM_SP'),
            'lap_phieu' => in_array($this->nguoiDung['Ma_VT'], ['VT04','VT05','VT06'], true),
            'duyet_phieu' => in_array($this->nguoiDung['Ma_VT'], ['VT05','VT06'], true),
            'pos' => ['trang_thai' => 'SAN_SANG', 'demo'=>moiTruongDemo()],
            'pos_payos' => ['trang_thai' => 'BLOCKED', 'ly_do' => 'Kênh payOS đã ngừng.'],
            'pos_qr_demo' => ['trang_thai' => moiTruongDemo() ? 'SAN_SANG' : 'BLOCKED', 'ly_do' => 'Chỉ dùng trong môi trường demo.'],
            'giam_thu_cong' => ['trang_thai' => 'PENDING', 'ly_do' => 'Chưa có giới hạn, thứ tự voucher và cấu trúc lưu người duyệt/lý do.'],
            'gui_duyet_kiem_ke' => true, 'tu_choi_kiem_ke' => true, 'huy_hao_hut' => false,
            'da_chuan_bi' => false, 'lien_ket_hao_hut_kiem_ke' => false];
    }

    public function traCuuSKU(array $loc): array
    {
        $this->vaiTro(['VT04','VT05','VT06']);
        $this->chiNhanh($loc['ma_cn'] ?? null);
        $tuKhoa = '%' . strtr($this->chuoi($loc['q'] ?? '',100),['!'=>'!!','%'=>'!%','_'=>'!_']) . '%';
        return ['items'=>$this->kho->doc("SELECT s.Ma_SKU,s.Ten_Phan_Loai,p.Ma_SP,p.Ten_SP FROM Phien_Ban_SP s
            JOIN San_Pham p ON p.Ma_SP=s.Ma_SP WHERE s.Trang_Thai='Hoạt Động' AND p.Trang_Thai='Hoạt Động'
            AND (s.Ma_SKU LIKE ? ESCAPE '!' OR p.Ten_SP LIKE ? ESCAPE '!' OR p.Ma_SP LIKE ? ESCAPE '!')
            ORDER BY s.Ma_SKU LIMIT 50",[$tuKhoa,$tuKhoa,$tuKhoa])];
    }

    public function danhSach(string $phanHe, array $loc): array
    {
        $maCN = $this->chiNhanh($loc['ma_cn'] ?? null);
        $trang = $loc['page'] ?? '1';
        if (!is_string($trang) || !preg_match('/\A[1-9][0-9]{0,3}\z/', $trang)) {
            throw new LoiXacThuc('Trang không hợp lệ.', 400);
        }
        $tuKhoa = $this->chuoi($loc['q'] ?? '', 100);
        $thamSo = [];
        if ($phanHe === 'ton-kho') {
            $nguonCung = in_array($this->nguoiDung['Ma_VT'], ['VT04','VT05','VT06'], true)
                ? 'p.Ma_NCC, n.Ten_NCC, n.Lien_He, s.Don_Gia_Nhap_Mac_Dinh,' : '';
            $sql = 'SELECT t.Ma_Kho, k.Ma_CN, cn.Ten_CN, t.Ma_SKU, s.Ma_SP, p.Ten_SP, s.Ten_Phan_Loai,
                p.Ma_DM_SP, p.Don_Vi_Tinh, ' . $nguonCung . ' p.Trang_Thai AS Trang_Thai_SP, s.Trang_Thai AS Trang_Thai_SKU,
                t.SL_Ton_Thuc_Te, t.SL_Giu_Cho, t.SL_Kha_Dung, t.Dinh_Muc_Ton_Toi_Thieu,
                (t.SL_Kha_Dung<=t.Dinh_Muc_Ton_Toi_Thieu) AS Canh_Bao, s.Gia_Ban
                FROM Ton_Kho t JOIN Kho k ON k.Ma_Kho=t.Ma_Kho JOIN Chi_Nhanh cn ON cn.Ma_CN=k.Ma_CN
                JOIN Phien_Ban_SP s ON s.Ma_SKU=t.Ma_SKU JOIN San_Pham p ON p.Ma_SP=s.Ma_SP JOIN Nha_Cung_Cap n ON n.Ma_NCC=p.Ma_NCC WHERE 1=1';
            if ($tuKhoa !== '') {
                $sql .= " AND (p.Ten_SP LIKE ? ESCAPE '!' OR s.Ma_SP LIKE ? ESCAPE '!' OR t.Ma_SKU LIKE ? ESCAPE '!')";
                $tuKhoa = '%' . strtr($tuKhoa, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
                array_push($thamSo, $tuKhoa, $tuKhoa, $tuKhoa);
            }
            if (($loc['ma_dm'] ?? '') !== '') { $sql .= ' AND p.Ma_DM_SP=?'; $thamSo[] = maTonKho($loc['ma_dm']); }
            $tinhTrang = $loc['tinh_trang'] ?? '';
            $dieuKien = ['' => '', 'het-hang' => ' AND t.SL_Kha_Dung=0', 'con-hang' => ' AND t.SL_Kha_Dung>0',
                'ton-thap' => ' AND t.SL_Kha_Dung<=t.Dinh_Muc_Ton_Toi_Thieu'];
            if (!is_string($tinhTrang) || !isset($dieuKien[$tinhTrang])) throw new LoiXacThuc('Lọc tồn không hợp lệ.', 400);
            $sql .= $dieuKien[$tinhTrang];
            $sapXep = 'k.Ma_CN,t.Ma_SKU';
        } elseif (isset(VanHanhKho::CHUNG_TU[$phanHe])) {
            $this->vaiTro(['VT04','VT05','VT06']);
            [$bang, $cot] = VanHanhKho::CHUNG_TU[$phanHe];
            $sql = "SELECT p.*, k.Ma_CN FROM $bang p JOIN Kho k ON k.Ma_Kho=p.Ma_Kho WHERE 1=1";
            if ($tuKhoa !== '') { $sql .= " AND p.$cot LIKE ? ESCAPE '!'"; $thamSo[] = '%' . strtr($tuKhoa, ['!' => '!!','%' => '!%','_' => '!_']) . '%'; }
            $trangThai = $loc['trang_thai'] ?? '';
            $hopLe = $phanHe === 'hao-hut' ? ['Chờ Duyệt','Đã Duyệt','Từ Chối'] : ['Nháp','Đã Duyệt','Đã Hủy'];
            if ($phanHe === 'kiem-ke') $hopLe[] = 'Chờ Duyệt';
            if (!is_string($trangThai) || ($trangThai !== '' && !in_array($trangThai, $hopLe, true))) throw new LoiXacThuc('Trạng thái không hợp lệ.', 400);
            if ($trangThai !== '') { $sql .= ' AND p.Trang_Thai=?'; $thamSo[] = $trangThai; }
            $sapXep = "p.Ngay_Tao DESC,p.$cot DESC";
        } elseif ($phanHe === 'xuat-hang') {
            $this->vaiTro(['VT04','VT05','VT06']);
            $sql = "SELECT d.Ma_DH, d.Ma_CN, d.Ma_NV_Ho_Tro, d.Trang_Thai, d.Phuong_Thuc_TT, d.Ma_PTG,
                d.Ten_Nguoi_Nhan, d.Tong_Tien, d.Ngay_Tao FROM Don_Hang d JOIN Kho k ON k.Ma_CN=d.Ma_CN
                WHERE d.Kenh_Ban='Trực Tuyến' AND d.Trang_Thai IN ('Đang Chuẩn Bị','Đang Giao','Hoàn Thành')";
            if ($tuKhoa !== '') { $sql .= " AND d.Ma_DH LIKE ? ESCAPE '!'"; $thamSo[] = '%' . strtr($tuKhoa, ['!' => '!!','%' => '!%','_' => '!_']) . '%'; }
            $sapXep = 'd.Ngay_Tao DESC,d.Ma_DH';
        } elseif ($phanHe === 'bien-dong') {
            // Tính trên cả sổ trước khi lọc ngày, chứng từ hoặc phân trang.
            $scope = $maCN === null ? '' : ' WHERE kho.Ma_CN=?';
            if ($maCN !== null) $thamSo[] = $maCN;
            $sql = "SELECT b.Ma_BD_TK,b.Ma_Kho,k.Ma_CN,b.Ma_SKU,b.Loai_Bien_Dong,b.Ma_NV_Ghi_Nhan,
                b.SL_Bien_Dong_Thuc_Te,b.SL_Bien_Dong_Giu_Cho,b.Thoi_Diem_Phat_Sinh,b.Ma_Chung_Tu_Tham_Chieu,b.Ly_Do,
                p.Ten_SP,s.Ten_Phan_Loai,p.Don_Vi_Tinh,COUNT(*) OVER() AS Tong_Dong,
                IF(b.tong=t.SL_Ton_Thuc_Te AND b.giu=t.SL_Giu_Cho,b.ton_sau,NULL) AS Ton_Sau,
                IF(b.tong=t.SL_Ton_Thuc_Te AND b.giu=t.SL_Giu_Cho,b.giu_sau,NULL) AS Giu_Sau
                FROM (SELECT l.*,SUM(l.SL_Bien_Dong_Thuc_Te) OVER so AS tong,
                    SUM(l.SL_Bien_Dong_Giu_Cho) OVER so AS giu,
                    SUM(l.SL_Bien_Dong_Thuc_Te) OVER moc AS ton_sau,
                    SUM(l.SL_Bien_Dong_Giu_Cho) OVER moc AS giu_sau
                    FROM Bien_Dong_TK l JOIN Kho kho USING(Ma_Kho) $scope
                    WINDOW so AS (PARTITION BY l.Ma_Kho,l.Ma_SKU),
                    moc AS (so ORDER BY l.Thoi_Diem_Phat_Sinh,l.Ma_BD_TK ROWS UNBOUNDED PRECEDING)) b
                JOIN Kho k ON k.Ma_Kho=b.Ma_Kho LEFT JOIN Ton_Kho t ON t.Ma_Kho=b.Ma_Kho AND t.Ma_SKU=b.Ma_SKU
                JOIN Phien_Ban_SP s ON s.Ma_SKU=b.Ma_SKU JOIN San_Pham p ON p.Ma_SP=s.Ma_SP WHERE 1=1";
            if ($tuKhoa !== '') {
                $sql .= " AND (b.Ma_SKU LIKE ? ESCAPE '!' OR p.Ten_SP LIKE ? ESCAPE '!' OR s.Ten_Phan_Loai LIKE ? ESCAPE '!' OR b.Ma_Chung_Tu_Tham_Chieu LIKE ? ESCAPE '!')";
                $term = '%' . strtr($tuKhoa, ['!'=>'!!','%'=>'!%','_'=>'!_']) . '%';
                array_push($thamSo,$term,$term,$term,$term);
            }
            $sql .= match ($loc['nhom'] ?? '') {
                'increase'=>' AND b.SL_Bien_Dong_Thuc_Te>0',
                'decrease'=>' AND b.SL_Bien_Dong_Thuc_Te<0',
                'reservation'=>" AND b.Loai_Bien_Dong IN ('ORDER_HOLD','ORDER_RELEASE')",
                ''=>'', default=>throw new LoiXacThuc('Nhóm biến động không hợp lệ.',400),
            };
            foreach (['ma_sku' => 'b.Ma_SKU','chung_tu' => 'b.Ma_Chung_Tu_Tham_Chieu','loai' => 'b.Loai_Bien_Dong'] as $truong => $cot) {
                if (($loc[$truong] ?? '') !== '') { $sql .= " AND $cot=?"; $thamSo[] = $this->chuoi($loc[$truong], 40); }
            }
            foreach (['tu_ngay' => '>=', 'den_ngay' => '<'] as $truong => $dau) {
                if (($loc[$truong] ?? '') === '') continue;
                $ngay = $loc[$truong];
                if (!is_string($ngay) || !preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $ngay)
                    || !checkdate((int) substr($ngay, 5, 2), (int) substr($ngay, 8, 2), (int) substr($ngay, 0, 4))) throw new LoiXacThuc('Ngày lọc không hợp lệ.', 400);
                $sql .= " AND b.Thoi_Diem_Phat_Sinh $dau " . ($truong === 'den_ngay' ? 'DATE_ADD(?, INTERVAL 1 DAY)' : '?');
                $thamSo[] = $ngay;
            }
            $dir = ($loc['thu_tu'] ?? '') === 'tang' ? 'ASC' : 'DESC';
            $sapXep = "b.Thoi_Diem_Phat_Sinh $dir,b.Ma_BD_TK $dir";
        } else {
            throw new LoiXacThuc('Không tìm thấy phân hệ.', 404);
        }
        if ($maCN !== null) { $sql .= ' AND k.Ma_CN=?'; $thamSo[] = $maCN; }
        $size = ($loc['page_size'] ?? null) === '100' ? 100 : 20;
        $limit = $size + 1;
        $cacDong = $this->kho->doc($sql . " ORDER BY $sapXep LIMIT $limit OFFSET ?", [...$thamSo, ((int) $trang - 1) * $size]);
        $items=array_slice($cacDong,0,$size);
        if ($items && ($loc['kem_dong']??'')==='1' && $this->nguoiDung['Ma_VT']==='VT04'
            && in_array($phanHe,['nhap-kho','kiem-ke'],true)) {
            // Các mã phiếu đều lấy từ trang đã lọc theo chi nhánh của phiên.
            $key=VanHanhKho::CHUNG_TU[$phanHe][1];
            $table=$phanHe==='nhap-kho'?'CT_PNH':'CT_Kiem_Ke';
            $cols=$phanHe==='nhap-kho'?'c.So_Luong':'c.SL_He_Thong,c.SL_Thuc_Te,c.Ly_Do';
            $marks=implode(',',array_fill(0,count($items),'?'));
            $lines=$this->kho->doc("SELECT c.$key,c.Ma_SKU,$cols,s.Ten_Phan_Loai,p.Ten_SP
                FROM $table c JOIN Phien_Ban_SP s USING(Ma_SKU) JOIN San_Pham p ON p.Ma_SP=s.Ma_SP
                WHERE c.$key IN ($marks) ORDER BY c.$key,c.Ma_SKU",array_column($items,$key));
            $byDocument=[];
            foreach ($lines as $line) $byDocument[$line[$key]][]=$line;
            $names=$this->kho->doc("SELECT n.Ma_NV,t.Ho_Ten FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
                WHERE n.Ma_NV IN ($marks)",array_column($items,'Ma_NV_Lap'));
            $names=array_column($names,'Ho_Ten','Ma_NV');
            foreach ($items as &$item) {
                $item['items']=$byDocument[$item[$key]]??[];
                $item['Ten_NV_Lap']=$names[$item['Ma_NV_Lap']]??null;
            }
            unset($item);
        }
        return ['items'=>$items,'has_more'=>count($cacDong)>$size,'page'=>(int)$trang];
    }

    public function chiTiet(string $phanHe, string $ma, ?string $chiNhanh = null): array
    {
        if ($phanHe === 'xuat-hang') return $this->chiTietXuat($ma);
        if ($phanHe === 'ton-kho') {
            $maCN = $this->chiNhanh($chiNhanh, true);
            $maKho = $this->kho->doc('SELECT Ma_Kho FROM Kho WHERE Ma_CN=?', [$maCN])[0]['Ma_Kho'] ?? null;
            $ton = $maKho ? $this->kho->ton($maKho, $ma) : null;
            if (!$ton) throw new LoiXacThuc('Không tìm thấy tồn SKU tại chi nhánh.', 404);
            return $ton + ['Ma_CN' => $maCN, 'Ma_Kho' => $maKho,
                'lich_su' => $this->danhSach('bien-dong', ['ma_cn' => $maCN,'ma_sku' => $ma])];
        }
        $this->vaiTro(['VT04','VT05','VT06']);
        $phieu = $this->kho->phieu($phanHe, $ma) ?? throw new LoiXacThuc('Không tìm thấy chứng từ.', 404);
        $this->phamVi($phieu);
        $cacDong = $this->kho->dongPhieu($phanHe, $ma);
        $phieu['phien'] = hash('sha256', json_encode([$phieu, $cacDong], JSON_THROW_ON_ERROR));
        if ($phanHe === 'kiem-ke' || ($this->nguoiDung['Ma_VT'] === 'VT04' && $phanHe === 'nhap-kho')) {
            $nguoiLap = $this->kho->doc('SELECT t.Ho_Ten FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK WHERE n.Ma_NV=?',[$phieu['Ma_NV_Lap']])[0] ?? [];
            $phieu['Ten_NV_Lap'] = $nguoiLap['Ho_Ten'] ?? null;
        }
        if ($phanHe === 'kiem-ke') {
            $phieu['du_ket_qua'] = $cacDong !== [];
            foreach ($cacDong as $dong) {
                if ($dong['Ly_Do'] === null || $dong['SL_Thuc_Te'] === null
                    || ($dong['SL_Thuc_Te'] !== $dong['SL_He_Thong'] && trim($dong['Ly_Do']) === '')
                    || (self::donViDemNguyen($dong) && !str_ends_with($dong['SL_Thuc_Te'], '.000'))) {
                    $phieu['du_ket_qua'] = false;
                    break;
                }
            }
        }
        return $phieu + ['items' => $cacDong,
            'lich_su' => $this->danhSach('bien-dong', ['ma_cn' => $phieu['Ma_CN'],'chung_tu' => $ma])];
    }

    private function phien(array $duLieu, array $phieu): void
    {
        if (!is_string($duLieu['phien'] ?? null) || !hash_equals($phieu['phien'], $duLieu['phien'])) {
            throw new LoiXacThuc('Phiếu đã thay đổi. Tải lại trước khi sửa hoặc duyệt.', 409);
        }
    }

    private function kiemTraSKU(string $maSKU, bool $dangHoatDong): void
    {
        $dong = $this->kho->doc('SELECT s.Trang_Thai, p.Trang_Thai AS Trang_Thai_SP FROM Phien_Ban_SP s
            JOIN San_Pham p ON p.Ma_SP=s.Ma_SP WHERE s.Ma_SKU=? FOR SHARE OF s,p', [$maSKU])[0] ?? null;
        if (!$dong) throw new LoiXacThuc('Không tìm thấy SKU.', 404);
        if ($dangHoatDong && ($dong['Trang_Thai'] !== 'Hoạt Động' || $dong['Trang_Thai_SP'] !== 'Hoạt Động')) {
            throw new LoiXacThuc('Không nhập thông thường SKU hoặc sản phẩm ngừng hoạt động.', 409);
        }
    }

    private function dongNhap(array $duLieu): array
    {
        $cacDong = $duLieu['items'] ?? null;
        if (!is_array($cacDong) || !array_is_list($cacDong) || count($cacDong) < 1 || count($cacDong) > 50) {
            throw new LoiXacThuc('Phiếu cần từ 1 đến 50 dòng SKU.', 400);
        }
        $ketQua = [];
        foreach ($cacDong as $dong) {
            if (!is_array($dong)) throw new LoiXacThuc('Dòng nhập không hợp lệ.', 400);
            $this->truong($dong, ['ma_sku','so_luong','don_gia']);
            $maSKU = maTonKho($dong['ma_sku'] ?? null);
            // So trùng không phân biệt hoa/thường trước khi dùng mã canonical từ DB.
            $chuan = $this->kho->doc('SELECT Ma_SKU FROM Phien_Ban_SP WHERE Ma_SKU=?', [$maSKU])[0]['Ma_SKU'] ?? $maSKU;
            if (isset($ketQua[$chuan])) throw new LoiXacThuc('Mỗi SKU chỉ có một dòng.', 400);
            $ketQua[$chuan] = [self::soThapPhan($dong['so_luong'] ?? null, 3, true), self::soThapPhan($dong['don_gia'] ?? null, 2)];
        }
        ksort($ketQua, SORT_STRING);
        foreach ($ketQua as $maSKU => $_) $this->kiemTraSKU($maSKU, true);
        return $ketQua;
    }

    private function nguonNhap(array $lines): array
    {
        $marks = implode(',',array_fill(0,count($lines),'?'));
        $rows = $this->kho->doc("SELECT n.Ma_NCC,n.Ten_NCC,n.Dang_Hoat_Dong
            FROM Phien_Ban_SP s JOIN San_Pham p USING(Ma_SP) JOIN Nha_Cung_Cap n USING(Ma_NCC)
            WHERE s.Ma_SKU IN ($marks) FOR SHARE",array_keys($lines));
        if (count($rows)!==count($lines) || count(array_unique(array_column($rows,'Ma_NCC')))!==1 || !$rows[0]['Dang_Hoat_Dong']) {
            throw new LoiXacThuc('Phiếu nhập phải thuộc một nhà cung cấp đang hoạt động.',409);
        }
        return $rows[0];
    }

    public function tao(string $phanHe, array $duLieu): array
    {
        $this->vaiTro(['VT04','VT05','VT06']);
        return $this->giaoDich(function () use ($phanHe, $duLieu): array {
            $maCN = $this->chiNhanh($duLieu['ma_cn'] ?? null, true);
            $kho = khoBanHangTonKho($maCN, $this->pdo);
            $tienTo = match ($phanHe) {
                'nhap-kho' => 'PN',
                'kiem-ke' => 'KK',
                'hao-hut' => 'HH',
                default => throw new LoiXacThuc('Không tìm thấy phân hệ.', 404),
            };
            $maTuDong = !isset($duLieu['ma_phieu']) || $duLieu['ma_phieu'] === '';
            $ma = $maTuDong ? capMaDinhDanh($this->pdo, $tienTo) : maTonKho($duLieu['ma_phieu']);
            if (!preg_match('/\A[A-Za-z0-9_-]{1,20}\z/', $ma)) throw new LoiXacThuc('Mã phiếu không hợp lệ.', 400);
            if ($phanHe === 'nhap-kho') {
                $this->truong($duLieu, ['ma_cn','ma_phieu','ghi_chu','nha_cung_cap','items']);
                $cacDong = $this->dongNhap($duLieu);
                $nguon = $this->nguonNhap($cacDong);
                $existing = $this->kho->phieu('nhap-kho',$ma,true);
                if ($existing) {
                    $this->phamVi($existing);
                    $saved = $this->kho->dongPhieu('nhap-kho',$ma);
                    $same = $existing['Ma_NV_Lap']===$this->nguoiDung['Ma_NV'] && $existing['Ma_Kho']===$kho['Ma_Kho']
                        && $existing['Ma_NCC']===$nguon['Ma_NCC'] && $existing['Ghi_Chu']===$this->chuoi($duLieu['ghi_chu'] ?? '')
                        && count($saved)===count($cacDong);
                    foreach ($saved as $item) {
                        $line = $cacDong[$item['Ma_SKU']] ?? null;
                        $same = $same && $line && $item['So_Luong']===$line[0] && $item['Don_Gia_Nhap']===$line[1];
                    }
                    if (!$same) throw new LoiXacThuc('Mã phiếu đã được dùng cho yêu cầu khác.',409);
                    return $this->chiTiet($phanHe,$ma);
                }
                $this->kho->ghi('INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Ma_NCC,Nha_Cung_Cap,Ghi_Chu) VALUES (?,?,?,?,?,?)',
                    [$ma,$kho['Ma_Kho'],$this->nguoiDung['Ma_NV'],$nguon['Ma_NCC'],$nguon['Ten_NCC'],$this->chuoi($duLieu['ghi_chu'] ?? '')]);
                $this->ghiDongNhap($ma, $cacDong);
            } elseif ($phanHe === 'kiem-ke') {
                $this->truong($duLieu, ['ma_cn','ma_phieu','ghi_chu','ma_skus','toan_kho']);
                if (isset($duLieu['toan_kho']) && !is_bool($duLieu['toan_kho'])) throw new LoiXacThuc('toan_kho phải là boolean.',400);
                $toanKho = $duLieu['toan_kho'] ?? false;
                if ($toanKho && isset($duLieu['ma_skus'])) throw new LoiXacThuc('Chọn toàn kho hoặc danh sách SKU.',400);
                if (!$toanKho && !is_array($duLieu['ma_skus'] ?? null)) throw new LoiXacThuc('ma_skus phải là danh sách SKU.',400);
                $maSKUs = $toanKho ? array_column($this->kho->doc('SELECT Ma_SKU FROM Ton_Kho WHERE Ma_Kho=? ORDER BY Ma_SKU',[$kho['Ma_Kho']]), 'Ma_SKU')
                    : danhSachMaTonKho($duLieu['ma_skus'] ?? []);
                if (!$maSKUs || count($maSKUs)>500) throw new LoiXacThuc('Kiểm kê cần 1–500 SKU có tồn được thiết lập.',400);
                $this->kho->ghi('INSERT INTO Phieu_Kiem_Ke (Ma_PKK,Ma_Kho,Ma_NV_Lap,Ghi_Chu) VALUES (?,?,?,?)',
                    [$ma,$kho['Ma_Kho'],$this->nguoiDung['Ma_NV'],$this->chuoi($duLieu['ghi_chu'] ?? '')]);
                foreach ($maSKUs as $maSKU) {
                    $ton = $this->kho->ton($kho['Ma_Kho'], $maSKU, true) ?? throw new LoiXacThuc('SKU chưa được thiết lập trong kho.',409);
                    // Chưa đếm: Ly_Do NULL. Ghi kết quả bắt buộc giải trình từng dòng trước duyệt.
                    $this->kho->ghi('INSERT INTO CT_Kiem_Ke (Ma_PKK,Ma_SKU,SL_He_Thong,SL_Thuc_Te,Ma_BD_Cuoi) VALUES (?,?,?,NULL,?)',
                        [$ma,$ton['Ma_SKU'],$ton['SL_Ton_Thuc_Te'],$this->kho->moc($kho['Ma_Kho'],$ton['Ma_SKU'])]);
                }
            } elseif ($phanHe === 'hao-hut') {
                $this->truong($duLieu, ['ma_cn','ma_phieu','ma_sku','so_luong','nguyen_nhan','giai_trinh']);
                $maSKU = maTonKho($duLieu['ma_sku'] ?? null);
                $soLuong = self::soThapPhan($duLieu['so_luong'] ?? null,3,true);
                $lyDo = $this->lyDoHaoHut($duLieu);
                if (!$this->kho->ton($kho['Ma_Kho'],$maSKU)) throw new LoiXacThuc('SKU chưa được thiết lập trong kho.',409);
                $this->kho->ghi('INSERT INTO Hao_Hut_Vat_Tu (Ma_HH,Ma_Kho,Ma_SKU,Ma_NV,So_Luong,Ly_Do) VALUES (?,?,?,?,?,?)',
                    [$ma,$kho['Ma_Kho'],$maSKU,$this->nguoiDung['Ma_NV'],$soLuong,$lyDo]);
            } else throw new LoiXacThuc('Không tìm thấy phân hệ.',404);
            return $this->chiTiet($phanHe,$ma);
        });
    }

    private function ghiDongNhap(string $ma, array $cacDong): void
    {
        foreach ($cacDong as $maSKU => [$soLuong,$gia]) {
            $this->kho->ghi('INSERT INTO CT_PNH (Ma_CT_PNH,Ma_PNH,Ma_SKU,So_Luong,Don_Gia_Nhap) VALUES (?,?,?,?,?)',
                [capMaDinhDanh($this->pdo,'DN'),$ma,$maSKU,$soLuong,$gia]);
        }
    }

    private function lyDoHaoHut(array $duLieu): string
    {
        $nguyenNhan = $duLieu['nguyen_nhan'] ?? '';
        if (!in_array($nguyenNhan,['Hư hỏng','Mất mát','Hết hạn','Khác'],true)) throw new LoiXacThuc('Nguyên nhân hao hụt không hợp lệ.',400);
        $giaiTrinh = $this->chuoi($duLieu['giai_trinh'] ?? '');
        if ($giaiTrinh === '') throw new LoiXacThuc('Cần giải trình hao hụt.',400);
        return $nguyenNhan . ': ' . $giaiTrinh;
    }

    private static function donViDemNguyen(array $dong): bool
    {
        return in_array(mb_strtolower(trim($dong['Don_Vi_Tinh'] ?? ''), 'UTF-8'), ['gói', 'cái'], true);
    }

    public function capNhat(string $phanHe, string $ma, string $hanhDong, array $duLieu): array
    {
        $this->vaiTro(in_array($hanhDong,['duyet','tu-choi'],true) ? ['VT05','VT06'] : ['VT04','VT05','VT06']);
        return $this->giaoDich(function () use ($phanHe,$ma,$hanhDong,$duLieu): array {
            $phieu = $this->kho->phieu($phanHe,$ma,true) ?? throw new LoiXacThuc('Không tìm thấy chứng từ.',404);
            $this->phamVi($phieu);
            if ($phanHe === 'nhap-kho' && $this->nguoiDung['Ma_VT'] === 'VT04' && $phieu['Ma_NV_Lap'] !== $this->nguoiDung['Ma_NV']) {
                throw new LoiXacThuc('Chỉ người lập được sửa phiếu nhập.',403);
            }
            $hienTai = $this->chiTiet($phanHe,$ma);
            $trangThai = $phieu['Trang_Thai'];
            $kiemKe = $phanHe === 'kiem-ke';
            $chuPhieu = $kiemKe && $phieu['Ma_NV_Lap'] === $this->nguoiDung['Ma_NV'];
            if ($kiemKe && (in_array($hanhDong, ['ghi-ket-qua','gui-duyet'], true)
                || ($hanhDong === 'huy' && $this->nguoiDung['Ma_VT'] === 'VT04')) && !$chuPhieu) {
                throw new LoiXacThuc('Chỉ người lập mới được sửa hoặc gửi phiếu kiểm kê.',403);
            }
            if ($hanhDong === 'duyet') {
                $this->truong($duLieu,['phien']);
                if ($trangThai === 'Đã Duyệt') return $hienTai;
            } elseif ($hanhDong === 'huy' || $hanhDong === 'tu-choi') {
                $this->truong($duLieu,['phien']);
                $dich = $hanhDong === 'huy' ? 'Đã Hủy' : 'Từ Chối';
                if ($trangThai === $dich) return $hienTai;
                if (($phanHe === 'hao-hut' && $hanhDong === 'huy') || ($phanHe !== 'hao-hut' && $hanhDong === 'tu-choi')) {
                    throw new LoiXacThuc('BLOCKED: V3 không có trạng thái này cho loại phiếu.',409);
                }
            }
            $xuLyChoDuyet = $kiemKe && $trangThai === 'Chờ Duyệt'
                && ($hanhDong === 'duyet' || ($hanhDong === 'huy' && $this->nguoiDung['Ma_VT'] !== 'VT04'));
            if ($trangThai !== VanHanhKho::CHUNG_TU[$phanHe][3] && !$xuLyChoDuyet) {
                throw new LoiXacThuc('Chứng từ đã chốt, không thể sửa hoặc xử lý lại.',409);
            }
            $this->phien($duLieu,$hienTai);
            khoBanHangTonKho($phieu['Ma_CN'],$this->pdo);
            if ($hanhDong === 'duyet') {
                if ($phanHe === 'nhap-kho') {
                    foreach ($hienTai['items'] as $dong) $this->kiemTraSKU($dong['Ma_SKU'],true);
                } elseif ($kiemKe) {
                    if (!$xuLyChoDuyet && !$chuPhieu) {
                        throw new LoiXacThuc('Phiếu kiểm kê chưa được người lập gửi duyệt.',409);
                    }
                    if (!$hienTai['du_ket_qua']) {
                        throw new LoiXacThuc('Phải ghi đủ kết quả và lý do cho các dòng chênh lệch trước khi duyệt.',409);
                    }
                }
                $this->kho->goi($phanHe,$ma,$this->nguoiDung['Ma_NV']);
            } elseif ($hanhDong === 'huy' || $hanhDong === 'tu-choi') {
                [$bang,$cot] = VanHanhKho::CHUNG_TU[$phanHe];
                $this->kho->ghi("UPDATE $bang SET Trang_Thai=?" . ($phanHe === 'hao-hut' ? ',Ma_NV_Duyet=?,Ngay_Duyet=NOW()' : '') . " WHERE $cot=?",
                    $phanHe === 'hao-hut' ? ['Từ Chối',$this->nguoiDung['Ma_NV'],$ma] : ['Đã Hủy',$ma]);
            } elseif ($hanhDong === 'cap-nhat' && $phanHe === 'nhap-kho') {
                $this->truong($duLieu,['phien','ghi_chu','nha_cung_cap','items']);
                $cacDong = $this->dongNhap($duLieu);
                $nguon = $this->nguonNhap($cacDong);
                $this->kho->ghi('DELETE FROM CT_PNH WHERE Ma_PNH=?',[$ma]);
                $this->ghiDongNhap($ma,$cacDong);
                $this->kho->ghi('UPDATE Phieu_NH SET Ma_NCC=?,Nha_Cung_Cap=?,Ghi_Chu=? WHERE Ma_PNH=?',
                    [$nguon['Ma_NCC'],$nguon['Ten_NCC'],$this->chuoi($duLieu['ghi_chu'] ?? ''),$ma]);
            } elseif ($hanhDong === 'cap-nhat' && $phanHe === 'hao-hut') {
                $this->truong($duLieu,['phien','so_luong','nguyen_nhan','giai_trinh']);
                $this->kho->ghi('UPDATE Hao_Hut_Vat_Tu SET So_Luong=?,Ly_Do=? WHERE Ma_HH=?',
                    [self::soThapPhan($duLieu['so_luong'] ?? null,3,true),$this->lyDoHaoHut($duLieu),$ma]);
            } elseif ($kiemKe && in_array($hanhDong, ['ghi-ket-qua','gui-duyet'], true)) {
                $this->truong($duLieu,['phien','items']);
                $cacDong = $duLieu['items'] ?? null;
                if (!is_array($cacDong) || !array_is_list($cacDong) || !$cacDong || count($cacDong)>500) throw new LoiXacThuc('Danh sách kết quả không hợp lệ.',400);
                $choPhep = array_column($hienTai['items'],null,'Ma_SKU');
                if ($hanhDong === 'gui-duyet' && count($cacDong) !== count($choPhep)) {
                    throw new LoiXacThuc('Phải gửi đủ kết quả cho mọi SKU trong phiếu kiểm kê.',400);
                }
                $daGhi = [];
                foreach ($cacDong as $dong) {
                    if (!is_array($dong)) throw new LoiXacThuc('Kết quả không hợp lệ.',400);
                    $this->truong($dong,['ma_sku','so_thuc_te','ly_do']);
                    $maSKU = maTonKho($dong['ma_sku'] ?? null);
                    if (!isset($choPhep[$maSKU]) || isset($daGhi[$maSKU])) throw new LoiXacThuc('SKU trùng hoặc ngoài phiếu kiểm kê.',400);
                    $daGhi[$maSKU] = true;
                    $lyDo = $this->chuoi($dong['ly_do'] ?? '');
                    $soThucTe = self::soThapPhan($dong['so_thuc_te'] ?? null,3);
                    if (self::donViDemNguyen($choPhep[$maSKU]) && !str_ends_with($soThucTe, '.000')) {
                        throw new LoiXacThuc("SKU $maSKU yêu cầu số lượng thực đếm nguyên.",400);
                    }
                    if ($soThucTe !== $choPhep[$maSKU]['SL_He_Thong'] && $lyDo === '') {
                        throw new LoiXacThuc('Cần nhập lý do cho SKU có chênh lệch.',400);
                    }
                    $this->kho->ghi('UPDATE CT_Kiem_Ke SET SL_Thuc_Te=?,Ly_Do=? WHERE Ma_PKK=? AND Ma_SKU=?',
                        [$soThucTe,$lyDo,$ma,$maSKU]);
                }
                if ($hanhDong === 'gui-duyet') {
                    $schema = $this->kho->doc("SELECT COLUMN_TYPE FROM information_schema.COLUMNS
                        WHERE TABLE_SCHEMA=DATABASE() AND LOWER(TABLE_NAME)='phieu_kiem_ke' AND COLUMN_NAME='Trang_Thai'");
                    if (!str_contains($schema[0]['COLUMN_TYPE'] ?? '', "'Chờ Duyệt'")) {
                        throw new LoiXacThuc('Database chưa được cập nhật để gửi duyệt phiếu kiểm kê.',503);
                    }
                    $this->kho->ghi("UPDATE Phieu_Kiem_Ke SET Trang_Thai='Chờ Duyệt' WHERE Ma_PKK=?",[$ma]);
                }
            } else throw new LoiXacThuc('BLOCKED: Hành động chưa được schema hỗ trợ.',409);
            return $this->chiTiet($phanHe,$ma);
        });
    }

    private function donXuat(string $ma, bool $khoa = false): array
    {
        $this->vaiTro(['VT04','VT05','VT06']);
        $don = docDonMuaHang($this->pdo,'Ma_DH',$ma,null,$khoa) ?? throw new LoiXacThuc('Không tìm thấy đơn online.',404);
        $this->phamVi($don);
        return $don;
    }

    private function chiTietXuat(string $ma): array
    {
        $don = $this->donXuat($ma);
        $duTon = donConGiuDuTon($this->pdo,$don);
        return $don + ['items' => docCacDongDonHang($this->pdo,$ma), 'du_giu_ton' => $duTon,
            'bat_thuong' => $don['Trang_Thai'] === 'Đang Chuẩn Bị' && !$duTon ? 'Tồn giữ không khớp. Chặn xuất và báo quản lý xử lý.' : null,
            'lich_su' => $this->danhSach('bien-dong',['ma_cn'=>$don['Ma_CN'],'chung_tu'=>$ma]),
            'tai_chinh' => dieuKienTaiChinhDon($this->pdo, $don, false, true)];
    }

    public function xuat(string $ma, array $duLieu): array
    {
        $this->truong($duLieu,['ban_giao','hang_nguyen_ven']);
        if (($duLieu['hang_nguyen_ven'] ?? null) !== true) throw new LoiXacThuc('Thiếu hoặc hỏng hàng: chặn xuất, báo quản lý xử lý.',409);
        return $this->giaoDich(function () use ($ma,$duLieu): array {
            $don = $this->donXuat($ma,true);
            $cachGiao = $don['Ma_PTG'] === 'PTG03' ? 'khach' : 'van-chuyen';
            if (($duLieu['ban_giao'] ?? '') !== $cachGiao) throw new LoiXacThuc('Hình thức bàn giao không khớp đơn.',400);
            if (in_array($don['Trang_Thai'],['Đang Giao','Hoàn Thành'],true)) {
                $cacDong = docCacDongDonHang($this->pdo,$ma);
                $daXuat = $this->kho->doc("SELECT COUNT(*) AS So_Dong FROM Bien_Dong_TK WHERE Ma_Chung_Tu_Tham_Chieu=? AND Loai_Bien_Dong='ORDER_OUT'",[$ma])[0]['So_Dong'];
                if (!$cacDong || (int) $daXuat !== count($cacDong)) throw new LoiXacThuc('Đơn có dữ liệu xuất không đầy đủ. Cần quản lý đối soát.',409);
                return $this->chiTietXuat($ma);
            }
            if ($don['Trang_Thai'] !== 'Đang Chuẩn Bị' || !donConGiuDuTon($this->pdo,$don)) throw new LoiXacThuc('Đơn chưa được tiếp nhận hoặc tồn giữ không khớp.',409);
            $khoDon = khoBanHangTonKho($don['Ma_CN'],$this->pdo);
            $taiChinh = dieuKienTaiChinhDon($this->pdo, $don, true, true);
            if (!$taiChinh['du_dieu_kien']) throw new LoiXacThuc($taiChinh['thong_bao'], 409);
            // Routine đơn khóa cả Kho trong JOIN trước Ton_Kho. Giữ đúng thứ tự đó;
            // khóa tồn trước CALL để snapshot giá vốn không xen với một phiếu nhập.
            $this->kho->doc('SELECT Ma_Kho FROM Kho WHERE Ma_Kho=? FOR UPDATE',[$khoDon['Ma_Kho']]);
            foreach (docCacDongDonHang($this->pdo,$ma) as $dong) {
                $ton = $this->kho->ton($khoDon['Ma_Kho'],$dong['Ma_SKU'],true);
                $can = (int) $dong['So_Luong'] * 1000;
                if (!$ton || (int) str_replace('.','',$ton['SL_Ton_Thuc_Te']) < $can
                    || (int) str_replace('.','',$ton['SL_Giu_Cho']) < $can) {
                    throw new LoiXacThuc('Thiếu hàng hoặc tồn giữ không khớp. Báo quản lý xử lý.',409);
                }
            }
            $this->kho->goi('xuat-hang',$ma,$this->nguoiDung['Ma_NV']);
            if ($cachGiao === 'khach') $this->kho->ghi("UPDATE Don_Hang SET Trang_Thai='Hoàn Thành',Ngay_Hoan_Thanh=NOW() WHERE Ma_DH=?",[$ma]);
            return $this->chiTietXuat($ma);
        });
    }

    public function danhMucThanhToanLeTan(): array
    {
        $this->vaiTro(['VT02']);
        $cn = $this->chiNhanh(null,true);
        $kho = khoBanHangTonKho($cn,$this->pdo);
        $products = $this->kho->doc("SELECT s.Ma_SKU AS id,p.Ten_SP AS name,s.Ten_Phan_Loai AS variant,s.Gia_Ban AS price,
            dm.Ten_DM_SP AS category,FLOOR(t.SL_Kha_Dung) AS available
            FROM Ton_Kho t JOIN Phien_Ban_SP s USING(Ma_SKU) JOIN San_Pham p USING(Ma_SP)
            JOIN Danh_Muc_San_Pham dm USING(Ma_DM_SP)
            WHERE t.Ma_Kho=? AND s.Trang_Thai='Hoạt Động' AND p.Trang_Thai='Hoạt Động' AND p.Loai_SP IN ('Bán Hàng','Cả Hai')
            ORDER BY p.Ten_SP,s.Ten_Phan_Loai,s.Ma_SKU",[$kho['Ma_Kho']]);
        foreach ($products as &$product) {
            $product['available'] = max(0,(int)$product['available']);
            $product['branchCode'] = $cn;
        }
        unset($product);
        $appointments = [];
        $issues = [];
        $this->pdo->exec("SET time_zone='+07:00'");
        $scope = dieuKienNhomLichDichVu('cho-thanh-toan');
        foreach ($this->kho->doc("SELECT d.Ma_DL FROM Dat_Lich d WHERE d.Ma_CN=? AND $scope ORDER BY d.Ngay_Tao DESC,d.Ma_DL",[$cn]) as $row) {
            try {
                $booking = docKhoanThuLichLeTan($this->pdo,$this->nguoiDung,$row['Ma_DL']);
                if ($booking['eligible']) $appointments[] = $booking;
                else $issues[] = $row['Ma_DL'] . ' đang chờ đối soát.';
            } catch (LoiXacThuc $e) {
                if ($e->getCode() !== 404) $issues[] = $row['Ma_DL'] . ' · ' . $e->getMessage();
            }
        }
        return ['branchCode'=>$cn,'products'=>$products,'appointments'=>$appointments,'issues'=>$issues];
    }

    public function baoGiaThanhToanLeTan(array $body): array
    {
        $this->vaiTro(['VT02']);
        $this->truong($body,['ma_dl','items','ma_voucher','phuong_thuc']);
        return $this->giaoDich(function () use ($body): array {
            $q = $this->tinhThanhToanLeTan($body,false);
            unset($q['pos']);
            if ($q['phuong_thuc']==='Chuyển Khoản' && choPhepThanhToanDemo() && $q['can_thu']>0) {
                $ref=substr($q['quote_key'],0,20);
                $q['qr']=taoQrDoiSoat("PAWNEST_DEMO|$ref|".$q['can_thu']."|VND");
            }
            return $q;
        });
    }

    private function tinhThanhToanLeTan(array $body, bool $khoa): array
    {
        $pt = $body['phuong_thuc'] ?? null;
        if (!in_array($pt,['Tiền Mặt','Chuyển Khoản'],true)) throw new LoiXacThuc('Phương thức thanh toán không hợp lệ.',400);
        if (getenv('PAWNEST_DEMO') === '1' && !moiTruongDemo()) throw new LoiXacThuc('Cấu hình demo không hợp lệ.',503);
        if (!moiTruongDemo() && $this->kho->doc("SELECT 1 FROM Thanh_Toan WHERE Cong_Thanh_Toan='PAWNEST_DEMO' LIMIT 1")) {
            throw new LoiXacThuc('Database chứa giao dịch demo, cần tách môi trường bán hàng.',409);
        }
        $rows = $body['items'] ?? [];
        if (!is_array($rows) || !array_is_list($rows)) throw new LoiXacThuc('Danh sách sản phẩm không hợp lệ.',400);
        $voucher = $body['ma_voucher'] ?? null;
        if ($voucher !== null && !$rows) throw new LoiXacThuc('Mã voucher áp dụng cho sản phẩm. Giảm giá của lịch lấy từ hóa đơn đã phát hành.',409);
        $id = isset($body['ma_dl']) ? maTonKho($body['ma_dl']) : null;
        $booking = $id === null ? null : docKhoanThuLichLeTan($this->pdo,$this->nguoiDung,$id,$khoa);
        if (!$booking && !$rows) throw new LoiXacThuc('Chọn sản phẩm hoặc lịch hẹn để thanh toán.',400);
        if ($booking && !$booking['eligible']) throw new LoiXacThuc('Lịch có giao dịch cần đối soát.',409);
        if ($booking && moiTruongDemo() && !duLieuDemoChoPhep($booking['customerId'])) {
            throw new LoiXacThuc('Khách hàng chưa được cấp cho môi trường demo.',409);
        }
        $pos = $rows ? $this->tinhPOS(['ma_kh'=>$booking['customerId'] ?? null,'ma_voucher'=>$voucher,
            'phuong_thuc'=>$pt,'items'=>$rows],$khoa,true) : null;
        $total = (int)str_replace('.','',$pos['Can_Thu'] ?? '0.00') + (int)str_replace('.','',$booking['due'] ?? '0.00');
        $giam = $pos['Giam_Gia'] ?? '0.00';
        $gia = $pos['Tien_Hang'] ?? '0.00';
        $quoteKey = hash('sha256',json_encode([$this->nguoiDung['Ma_CN'],$pt,$pos['quote_key'] ?? null,$booking],JSON_THROW_ON_ERROR));
        return ['pos'=>$pos,'booking'=>$booking,'tien_hang'=>$gia,'giam_san_pham'=>$giam,
            'can_thu'=>tienBookingTuDonVi($total),'phuong_thuc'=>$pt,'quote_key'=>$quoteKey];
    }

    public function hoanTatThanhToanLeTan(array $body): array
    {
        $this->vaiTro(['VT02']);
        $this->truong($body,['ma_dl','items','ma_voucher','phuong_thuc','tien_khach_dua','request_key','quote_key','xac_nhan']);
        $key = $body['request_key'] ?? null;
        if (!is_string($key) || !preg_match('/\A[a-zA-Z0-9_-]{16,64}\z/',$key)
            || !is_string($body['quote_key'] ?? null) || ($body['xac_nhan'] ?? false) !== true) {
            throw new LoiXacThuc('Thiếu báo giá, mã yêu cầu hoặc xác nhận thanh toán.',400);
        }
        ksort($body);
        $cn = $this->chiNhanh(null,true);
        $khoaThu = hash('sha256','thanh-toan-le-tan:'.$cn.':'.$key);
        $finger = hash('sha256',json_encode($body,JSON_THROW_ON_ERROR));
        $this->pdo->exec("SET time_zone='+07:00'");
        return $this->giaoDich(function () use ($body,$cn,$khoaThu,$finger): array {
            $branch = chiTietChiNhanh($cn,$this->pdo,true);
            if (($branch['Trang_Thai'] ?? null) !== 'Hoạt Động') throw new LoiXacThuc('Chi nhánh không hoạt động.',409);
            $old = $this->kho->doc("SELECT t.Ghi_Chu FROM Thanh_Toan t
                LEFT JOIN Don_Hang h ON h.Ma_DH=t.Ma_DH LEFT JOIN Dat_Lich d ON d.Ma_DL=t.Ma_DL
                WHERE t.Request_Key=? AND COALESCE(h.Ma_CN,d.Ma_CN)=?",[$khoaThu,$cn])[0] ?? null;
            if ($old) {
                $meta = json_decode($old['Ghi_Chu'],true,32,JSON_THROW_ON_ERROR);
                if ($meta['finger'] !== $finger) throw new LoiXacThuc('Mã yêu cầu đã dùng cho dữ liệu khác.',409);
                return chuanHoaPhieuLeTan($meta['receipt']) + ['co_lap_lai'=>true];
            }
            $q = $this->tinhThanhToanLeTan($body,true);
            if ($q['quote_key'] !== $body['quote_key']) throw new LoiXacThuc('Báo giá đã thay đổi. Kiểm tra lại trước khi xác nhận.',409);
            $cash = $q['phuong_thuc'] === 'Tiền Mặt';
            $dua = $cash ? self::soThapPhan($body['tien_khach_dua'] ?? null,2) : null;
            $thua = $cash ? (int)str_replace('.','',$dua) - (int)str_replace('.','',$q['can_thu']) : null;
            if ($thua !== null && $thua < 0) throw new LoiXacThuc('Số tiền khách đưa chưa đủ.',400);
            if (!$cash && isset($body['tien_khach_dua'])) throw new LoiXacThuc('Chuyển khoản không nhận tiền khách đưa.',400);

            $booking = $q['booking'];
            $order = null;
            $maHoaDon = null;
            if ($q['pos']) {
                $kho = khoBanHangTonKho($cn,$this->pdo);
                $pos = $q['pos'];
                if ($cash) {
                    // Với hóa đơn kết hợp, khoản cấn cho dịch vụ nằm ở chứng từ riêng.
                    $pos['tien_khach_dua'] = $booking
                        ? tienBookingTuDonVi((int)str_replace('.','',$dua)-(int)str_replace('.','',$booking['due'])) : $dua;
                    $pos['Tien_Thua'] = tienBookingTuDonVi($thua);
                }
                $order = $this->ghiPOS($pos,$kho,hash('sha256','don:'.$khoaThu),$booking ? null : $khoaThu);
                $lenh = $this->pdo->prepare('CALL sp_lap_hoa_don_don_hang(?,?)');
                $maHoaDon = capMaDinhDanh($this->pdo,'HD');
                $lenh->execute([$maHoaDon,$order['Ma_DH']]);
                $lenh->closeCursor();
            }
            if ($booking) {
                $this->kho->ghi("INSERT INTO Thanh_Toan(Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,
                    Ma_Tham_Chieu_GD,Ma_NV_Duyet,Trang_Thai,Thoi_Diem_TT,Request_Key)
                    VALUES(?,?,'Thanh Toán',?,?,?,?,?,'Thành Công',NOW(),?)",
                    [capMaDinhDanh($this->pdo,'TT'),$booking['id'],$q['phuong_thuc'],$booking['due'],
                        moiTruongDemo() ? 'PAWNEST_DEMO' : 'QUAY_DICH_VU',$khoaThu,$this->nguoiDung['Ma_NV'],$khoaThu]);
            }
            $payment = $this->kho->doc('SELECT Ma_TT, Thoi_Diem_TT, Ghi_Chu FROM Thanh_Toan WHERE Request_Key=?',[$khoaThu])[0];
            $receipt = chuanHoaPhieuLeTan(['ma_thanh_toan'=>$payment['Ma_TT'],'ma_don'=>$order['Ma_DH'] ?? null,
                'ma_hoa_don'=>$maHoaDon,
                'gio_thanh_toan'=>$payment['Thoi_Diem_TT'],'booking'=>$booking,'items'=>$order['items'] ?? [],
                'giam_san_pham'=>$q['giam_san_pham'],'tien_hang'=>$q['tien_hang'],'can_thu'=>$q['can_thu'],
                'phuong_thuc'=>$q['phuong_thuc'],'tien_khach_dua'=>$dua,'tien_thua'=>$cash ? tienBookingTuDonVi($thua) : null,
                'ma_chi_nhanh'=>$cn,'ten_chi_nhanh'=>$branch['Ten_CN'],
                'ten_thu_ngan'=>$this->nguoiDung['Ho_Ten'] ?? null,'demo'=>moiTruongDemo()]);
            $meta = (json_decode($payment['Ghi_Chu'] ?? '{}',true) ?: []) + ['finger'=>$finger,'receipt'=>$receipt];
            $this->kho->ghi('UPDATE Thanh_Toan SET Ghi_Chu=? WHERE Ma_TT=?', [json_encode($meta,JSON_THROW_ON_ERROR),$payment['Ma_TT']]);
            return $receipt + ['co_lap_lai'=>false];
        });
    }

    public function docPhieuThanhToanLeTan(string $maThanhToan): array
    {
        $this->vaiTro(['VT02']);
        $cn = $this->chiNhanh(null,true);
        $row = $this->kho->doc("SELECT t.Ghi_Chu,h.Ma_HD,tk.Ho_Ten AS Ten_Thu_Ngan FROM Thanh_Toan t
            LEFT JOIN Don_Hang d ON d.Ma_DH=t.Ma_DH LEFT JOIN Dat_Lich l ON l.Ma_DL=t.Ma_DL
            LEFT JOIN Hoa_Don h ON h.Ma_DH=d.Ma_DH AND h.Trang_Thai='Đã Phát Hành'
            LEFT JOIN Nhan_Vien nv ON nv.Ma_NV=t.Ma_NV_Duyet LEFT JOIN Tai_Khoan tk ON tk.Ma_TK=nv.Ma_TK
            WHERE t.Ma_TT=? AND COALESCE(d.Ma_CN,l.Ma_CN)=?
              AND t.Loai_GD='Thanh Toán' AND t.Trang_Thai='Thành Công'",[$maThanhToan,$cn])[0] ?? null;
        $meta = json_decode($row['Ghi_Chu'] ?? '{}',true);
        $receipt = is_array($meta) ? ($meta['receipt'] ?? null) : null;
        if (!is_array($receipt) || ($receipt['ma_chi_nhanh'] ?? null) !== $cn
            || ($receipt['ma_thanh_toan'] ?? null) !== $maThanhToan) {
            throw new LoiXacThuc('Không tìm thấy phiếu thanh toán trong chi nhánh.',404);
        }
        return chuanHoaPhieuLeTan($receipt + ['ma_hoa_don'=>$row['Ma_HD'],'ten_thu_ngan'=>$row['Ten_Thu_Ngan']])
            + ['qr'=>taoQrDoiSoat($maThanhToan)];
    }

    public function baoGiaPOS(array $duLieu): array
    {
        $this->vaiTro(['VT02','VT05','VT06']);
        $this->truong($duLieu,['ma_cn','ma_kh','ma_voucher','items','tien_khach_dua','phuong_thuc']);
        return $this->giaoDich(fn(): array => $this->tinhPOS($duLieu,false));
    }

    private function tinhPOS(array $duLieu, bool $khoa, bool $taiQuay = false): array
    {
        $cn = $this->chiNhanh($duLieu['ma_cn'] ?? null,true);
        $kho = khoBanHangTonKho($cn,$this->pdo);
        $cn = $kho['Ma_CN'];
        $maKH = $duLieu['ma_kh'] ?? null;
        if ($maKH !== null) {
            $maKH = maTonKho($maKH);
            if (!$this->kho->doc('SELECT Ma_KH FROM Khach_Hang WHERE Ma_KH=?' . ($khoa ? ' FOR UPDATE' : ''),[$maKH])) throw new LoiXacThuc('Không tìm thấy khách hàng.',404);
        }
        $pt = $duLieu['phuong_thuc'] ?? 'Tiền Mặt';
        if (!in_array($pt,['Tiền Mặt','Chuyển Khoản'],true)) throw new LoiXacThuc('Phương thức POS không hợp lệ.',400);
        if (getenv('PAWNEST_DEMO') === '1' && !moiTruongDemo()) throw new LoiXacThuc('Cấu hình demo không hợp lệ.',503);
        if (!moiTruongDemo() && $this->kho->doc("SELECT 1 FROM Thanh_Toan WHERE Cong_Thanh_Toan='PAWNEST_DEMO' LIMIT 1")) throw new LoiXacThuc('Database chứa giao dịch demo, cần tách môi trường bán hàng.',409);
        if (((!$taiQuay && $pt === 'Chuyển Khoản') || moiTruongDemo())
            && (!moiTruongDemo() || ($maKH !== null && !duLieuDemoChoPhep($maKH)))) {
            throw new LoiXacThuc('Dữ liệu demo hoặc phương thức POS chưa được cấp.',409);
        }
        $rows = $duLieu['items'] ?? null;
        if (!is_array($rows) || !array_is_list($rows) || !$rows || count($rows)>50) throw new LoiXacThuc('Giỏ POS cần 1–50 dòng.',400);
        $gio = [];
        foreach ($rows as $row) {
            if (!is_array($row)) throw new LoiXacThuc('Dòng POS không hợp lệ.',400);
            $this->truong($row,['ma_sku','so_luong']);
            $sku = maTonKho($row['ma_sku'] ?? null); $key = strtoupper($sku);
            if (isset($gio[$key])) throw new LoiXacThuc('SKU POS không được trùng.',400);
            $gio[$key] = ['ma_sku'=>$sku,'so_luong'=>soLuongMuaTonKho($row['so_luong'] ?? null)];
        }
        ksort($gio,SORT_STRING);
        if ($khoa) $this->kho->doc('SELECT Ma_Kho FROM Kho WHERE Ma_Kho=? FOR UPDATE',[$kho['Ma_Kho']]);
        $tong = 0; $chiTiet=[];
        foreach ($gio as $row) {
            $sku = $this->kho->doc('SELECT s.Ma_SKU,s.Gia_Ban,p.Ten_SP,s.Ten_Phan_Loai,s.Trang_Thai,p.Trang_Thai AS Trang_Thai_SP,p.Loai_SP FROM Phien_Ban_SP s JOIN San_Pham p ON p.Ma_SP=s.Ma_SP WHERE s.Ma_SKU=?' . ($khoa ? ' FOR UPDATE' : ''),[$row['ma_sku']])[0] ?? null;
            if (!$sku || $sku['Trang_Thai']!=='Hoạt Động' || $sku['Trang_Thai_SP']!=='Hoạt Động' || !in_array($sku['Loai_SP'],['Bán Hàng','Cả Hai'],true)) throw new LoiXacThuc('SKU không được bán.',409);
            $ton = $this->kho->doc('SELECT SL_Kha_Dung,Gia_Von_Binh_Quan FROM Ton_Kho WHERE Ma_Kho=? AND Ma_SKU=?' . ($khoa ? ' FOR UPDATE' : ''),[$kho['Ma_Kho'],$sku['Ma_SKU']])[0] ?? null;
            if (!$ton || !duSoLuongTonKho($ton['SL_Kha_Dung'],$row['so_luong'])) throw new LoiXacThuc('SKU vượt tồn khả dụng.',409);
            $gia=(int)str_replace('.','',$sku['Gia_Ban']);
            if ($gia > intdiv(999999999999999-$tong,$row['so_luong'])) throw new LoiXacThuc('Tổng tiền vượt giới hạn.',400);
            $tong+=$gia*$row['so_luong'];
            $chiTiet[]=['Ma_SKU'=>$sku['Ma_SKU'],'Ten_SP'=>$sku['Ten_SP'],'Ten_Phan_Loai'=>$sku['Ten_Phan_Loai'],'Gia_Ban'=>$sku['Gia_Ban'],'So_Luong'=>$row['so_luong']] + ($khoa ? ['Gia_Von'=>$ton['Gia_Von_Binh_Quan']] : []);
        }
        $tien = static fn(int $so): string => intdiv($so,100) . '.' . str_pad((string) ($so%100),2,'0',STR_PAD_LEFT);
        $giam='0.00'; $voucher=$duLieu['ma_voucher'] ?? null;
        if ($voucher !== null && $voucher !== '') {
            $voucher=$this->chuoi($voucher,30);
            $lenh=$this->pdo->prepare("CALL sp_kiem_tra_voucher(?,?,'Sản Phẩm','POS',?,0,@giam_pos)");
            try {
                $lenh->execute([$voucher,$maKH,$tien($tong)]);
            } catch (PDOException $e) {
                if ($e->getCode() !== '45000') throw $e;
                throw new LoiXacThuc('Voucher hết hạn, hết lượt hoặc không đủ điều kiện cho sản phẩm đã chọn.',409);
            } finally {
                $lenh->closeCursor();
            }
            $giam=(string)$this->pdo->query('SELECT @giam_pos')->fetchColumn();
        } else $voucher=null;
        $can=$tong-(int)str_replace('.','',$giam);
        if ($can<=0) throw new LoiXacThuc('Tổng thanh toán POS phải lớn hơn 0.',409);
        $dua=isset($duLieu['tien_khach_dua']) ? self::soThapPhan($duLieu['tien_khach_dua'],2) : null;
        if ($pt==='Tiền Mặt' && $dua!==null && (int)str_replace('.','',$dua)<$can) throw new LoiXacThuc('Số tiền khách đưa chưa đủ.',400);
        $congKhai=array_map(static function(array $r):array {unset($r['Gia_Von']);return $r;},$chiTiet);
        $finger=hash('sha256',json_encode([$cn,$maKH,$voucher,$pt,$congKhai,$giam,$tien($can)],JSON_THROW_ON_ERROR));
        return ['Ma_CN'=>$cn,'Ma_KH'=>$maKH,'Ma_Voucher'=>$voucher,'Phuong_Thuc_TT'=>$pt,'items'=>$chiTiet,'Tien_Hang'=>$tien($tong),'Giam_Gia'=>$giam,'Can_Thu'=>$tien($can),'Tien_Thua'=>$pt==='Tiền Mặt' && $dua!==null ? $tien((int)str_replace('.','',$dua)-$can) : null,'tien_khach_dua'=>$dua,'quote_key'=>$finger,'co_the_hoan_tat'=>true,'trang_thai'=>'SAN_SANG','demo'=>moiTruongDemo()];
    }

    public function hoanTatPOS(array $duLieu): array
    {
        $this->vaiTro(['VT02','VT05','VT06']);
        $this->truong($duLieu,['ma_cn','ma_kh','ma_voucher','items','tien_khach_dua','phuong_thuc','request_key','quote_key','xac_nhan']);
        $key=$duLieu['request_key'] ?? null;
        if (!is_string($key) || !preg_match('/\A[a-zA-Z0-9_-]{16,64}\z/',$key) || !is_string($duLieu['quote_key'] ?? null) || ($duLieu['xac_nhan'] ?? false)!==true) throw new LoiXacThuc('Thiếu mã yêu cầu, báo giá hoặc xác nhận thanh toán.',400);
        return $this->giaoDich(function() use($duLieu,$key):array {
            $cn=$this->chiNhanh($duLieu['ma_cn'] ?? null,true);
            $kho=khoBanHangTonKho($cn,$this->pdo);
            $cn=$kho['Ma_CN'];
            if (($duLieu['ma_kh'] ?? null) !== null) {
                $maKH=maTonKho($duLieu['ma_kh']);
                if (!$this->kho->doc('SELECT Ma_KH FROM Khach_Hang WHERE Ma_KH=? FOR UPDATE',[$maKH])) throw new LoiXacThuc('Không tìm thấy khách hàng.',404);
            }
            $kho=khoaChiNhanhHoatDong($cn,$this->pdo)['Kho'];
            $prefix=substr(hash('sha256','pos:'.$cn.':'.$key),0,32);
            $requestKey=$prefix.substr(hash('sha256',json_encode($duLieu,JSON_THROW_ON_ERROR)),0,32);
            $old=$this->kho->doc('SELECT Ma_DH,Request_Key,Tong_Tien,Trang_Thai FROM Don_Hang WHERE Request_Key LIKE ? AND Kenh_Ban=\'POS\' AND Ma_CN=?',[$prefix.'%',$cn])[0] ?? null;
            if ($old) {
                if ($old['Request_Key']!==$requestKey) throw new LoiXacThuc('Mã yêu cầu POS đã dùng với dữ liệu khác.',409);
                unset($old['Request_Key']);
                return $old+['co_lap_lai'=>true];
            }
            $q=$this->tinhPOS($duLieu,true);
            if ($q['quote_key']!==$duLieu['quote_key']) throw new LoiXacThuc('Báo giá thay đổi, xác nhận lại.',409);
            if ($q['Phuong_Thuc_TT']==='Tiền Mặt' && $q['tien_khach_dua']===null) throw new LoiXacThuc('Cần số tiền khách đưa.',400);
            return $this->ghiPOS($q,$kho,$requestKey);
        });
    }

    /** Caller đã khóa chi nhánh, SKU và kiểm báo giá trong transaction. */
    private function ghiPOS(array $q, array $kho, string $requestKey, ?string $khoaThu = null): array
    {
            $cn = $q['Ma_CN'];
            $id=capMaDinhDanh($this->pdo,'DH');
            $this->kho->ghi("INSERT INTO Don_Hang(Ma_DH,Ma_KH,Ma_CN,Ma_NV_Ho_Tro,Ma_Voucher,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Tien_Hang,Giam_Tien_Hang,Request_Key) VALUES (?,?,?,?,?,'POS',?,'Chờ Xử Lý',?,?,?)",[$id,$q['Ma_KH'],$cn,$this->nguoiDung['Ma_NV'],$q['Ma_Voucher'],$q['Phuong_Thuc_TT'],$q['Tien_Hang'],$q['Giam_Gia'],$requestKey]);
            $tong = (int)str_replace('.','',$q['Tien_Hang']);
            $giam = (int)str_replace('.','',$q['Giam_Gia']);
            $luyKe=0; $daChia=0;
            foreach ($q['items'] as $row) {
                $luyKe+=(int)str_replace('.','',$row['Gia_Ban'])*$row['So_Luong'];
                $phan = (int)$this->kho->doc('SELECT (CAST(? AS DECIMAL(30,0))*CAST(? AS DECIMAL(30,0))) DIV ? AS Giam',[$luyKe,$giam,$tong])[0]['Giam'];
                $giamDong = intdiv($phan-$daChia,100).'.'.str_pad((string)(($phan-$daChia)%100),2,'0',STR_PAD_LEFT);
                $daChia=$phan;
                $this->kho->ghi('INSERT INTO CT_Don_Hang(Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,Gia_Von_Khi_Ban,Tien_Giam_Phan_Bo) VALUES (?,?,?,?,?,?,?)',[$id,$row['Ma_SKU'],mb_substr($row['Ten_SP'].' · '.$row['Ten_Phan_Loai'],0,260),$row['So_Luong'],$row['Gia_Ban'],$row['Gia_Von'],$giamDong]);
                $lenh=$this->pdo->prepare("CALL sp_bien_dong_ton(?,?,?,0,'POS_OUT',?,?)");$lenh->execute([$kho['Ma_Kho'],$row['Ma_SKU'],-$row['So_Luong'],$id,$this->nguoiDung['Ma_NV']]);$lenh->closeCursor();
            }
            $meta=json_encode(['demo'=>$q['demo'],'tien_khach_dua'=>$q['tien_khach_dua'],'tien_thua'=>$q['Tien_Thua']],JSON_THROW_ON_ERROR);
            $cong = $q['demo'] ? 'PAWNEST_DEMO' : ($q['Phuong_Thuc_TT'] === 'Chuyển Khoản' ? 'POS_TRANSFER' : 'POS_CASH');
            $this->kho->ghi("INSERT INTO Thanh_Toan(Ma_TT,Ma_DH,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,Ma_Tham_Chieu_GD,Ma_NV_Duyet,Trang_Thai,Thoi_Diem_TT,Request_Key,Ghi_Chu) VALUES (?,?,'Thanh Toán',?,?,?,?,?,'Thành Công',NOW(),?,?)",[capMaDinhDanh($this->pdo,'TT'),$id,$q['Phuong_Thuc_TT'],$q['Can_Thu'],$cong,$id,$this->nguoiDung['Ma_NV'],$khoaThu ?? hash('sha256','pos-thu:'.$id),$meta]);
            ghiHoanThanhGiaoHang($this->pdo,$id);
            foreach ($q['items'] as &$row) unset($row['Gia_Von']); unset($row);
            return ['Ma_DH'=>$id,'Trang_Thai'=>'Hoàn Thành','co_lap_lai'=>false,'Tong_Tien'=>$q['Can_Thu']]+$q;
    }
}
