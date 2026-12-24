<?php
declare(strict_types=1);

require_once __DIR__ . '/../Core/XacThuc.php';
require_once __DIR__ . '/ThanhToanDemo.php';
require_once __DIR__ . '/../Models/BaoCaoBanHang.php';

/** Một snapshot đọc cho cả ba điểm vào, không gọi procedure ghi hoặc dịch vụ bên ngoài. */
final class ThongKeBanHang
{
    public function __construct(private PDO $pdo) {}

    public function layBaoCao(array $loc, string $rutGon=''): array
    {
        if (getenv('PAWNEST_DEMO') === '1' && !moiTruongDemo()) {
            throw new LoiXacThuc('Cấu hình database demo không hợp lệ.', 503);
        }
        if ($this->pdo->inTransaction()) {
            throw new LogicException('Báo cáo cần transaction đọc riêng.');
        }
        $this->pdo->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
        $this->pdo->beginTransaction();
        try {
            if (!moiTruongDemo() && $this->pdo->query("SELECT 1 FROM Thanh_Toan WHERE Cong_Thanh_Toan='PAWNEST_DEMO' LIMIT 1")->fetchColumn()) throw new LoiXacThuc('Database chứa giao dịch demo, cần tách môi trường báo cáo.',409);
            $model = new BaoCaoBanHang($this->pdo);
            $thoiDiem = $model->thoiDiemDoc();
            $loc['tu_ngay'] ??= $loc['den_ngay'] ?? $thoiDiem['Ngay'];
            $loc['den_ngay'] ??= $loc['tu_ngay'];
            $loc['thoi_diem_doc'] = $thoiDiem['Thoi_Diem'];
            $chiNhanh = $model->chiNhanh($loc['ma_cn']);
            if ($loc['ma_cn'] !== null) {
                if (!$chiNhanh) {
                    throw new LoiXacThuc('Không tìm thấy chi nhánh.', 404);
                }
                $loc['ma_cn'] = $chiNhanh[0]['Ma_CN'];
            }
            if ($rutGon==='tong-hop') {
                $ketQua=['bo_loc'=>$loc,'ban_hang'=>$model->banHang($loc),
                    'hang_hoa'=>$model->hangHoa($loc),'don_hang'=>$model->donHang($loc)];
                $this->pdo->commit();
                return $ketQua;
            }
            if ($rutGon==='bieu-do') {
                $ketQua = ['bo_loc'=>$loc,'ban_hang'=>$model->banHang($loc),
                    'dien_bien'=>$model->dienBienChiNhanh($loc)];
                $this->pdo->commit();
                return $ketQua;
            }
            $ketQua = [
                'bo_loc'=>$loc,
                'demo'=>moiTruongDemo(),
                'chi_nhanh'=>$chiNhanh,
                'ban_hang'=>$model->banHang($loc),
                'hang_hoa'=>$model->hangHoa($loc),
                'don_hang'=>$model->donHang($loc),
                'tra_hang'=>$model->traHang($loc),
                'nhan_tra'=>$model->nhanTra($loc),
                'hoan_tra'=>$model->hoanTra($loc),
                'thanh_toan_demo'=>moiTruongDemo() ? $model->thanhToanDemo($loc) : null,
                'thanh_toan_pos_tien_mat'=>$model->thanhToanDemo($loc,'POS_CASH'),
                'doanh_so_sau_hoan_demo'=>moiTruongDemo() ? $model->doanhSoSauHoan($loc,'PAWNEST_DEMO') : null,
                'doanh_so_sau_hoan_pos_tien_mat'=>$model->doanhSoSauHoan($loc,'POS_CASH'),
                'hao_hut'=>$model->haoHut($loc),
                'ton_kho'=>$model->tonKho($loc),
                'bien_dong'=>$model->bienDong($loc),
                'nhan_vien'=>$model->nhanVien($loc),
                'canh_bao_du_lieu'=>$model->thieuMoc($loc),
                'chi_so_chua_ho_tro'=>[
                    'doanh_thu_sau_hoan'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Đã có chỉ số riêng cho demo và POS tiền mặt; tổng mọi nguồn còn thiếu đối soát giao dịch legacy và COD thật.'],
                    'tien_thuc_thu'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Đã tính thu ròng theo từng nguồn đã xác minh; tổng mọi nguồn còn thiếu đối soát legacy và COD thật.'],
                    'gia_von_sau_tra'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Chưa có chính sách ghi nhận giá vốn sau trả đối với hàng không nhập lại và dữ liệu lịch sử.'],
                    'lai_gop_sau_tra'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Chưa xác định được giá vốn sau trả cho toàn bộ kỳ báo cáo.'],
                    'loi_nhuan_rong'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Chưa có nguồn đầy đủ về chi phí và giá trị hoàn trả.'],
                    'gia_tri_hao_hut'=>['gia_tri'=>null,'trang_thai'=>'BLOCKED','ly_do'=>'Chưa có snapshot giá vốn và chính sách định giá hao hụt/kiểm kê của Minh.'],
                    'ton_kho_lich_su'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Chưa có hợp đồng snapshot tồn và giá vốn lịch sử theo kỳ.'],
                    'lich_dat_va_doanh_thu_dich_vu'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Chờ hợp đồng thống kê dịch vụ và tài chính của Minh.'],
                    'quyen_gop'=>['gia_tri'=>null,'trang_thai'=>'PENDING','ly_do'=>'Chưa có hợp đồng báo cáo quyên góp trong phạm vi này.'],
                ],
            ];
            $this->pdo->commit();
            return $ketQua;
        } catch (Throwable $loi) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $loi;
        }
    }
}
