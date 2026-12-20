<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/XacThuc.php';
require_once __DIR__ . '/../Models/DiaChiKhachHang.php';
require_once __DIR__ . '/../Services/DiaChiHanhChinh.php';

function docMaDiaChi(mixed $id): string
{
    if (!is_string($id) || !preg_match('/\A[1-9][0-9]{0,19}\z/', $id) ||
        (strlen($id) === 20 && strcmp($id, '18446744073709551615') > 0)) {
        throw new LoiXacThuc('Mã địa chỉ không hợp lệ.', 400);
    }
    return $id;
}

function kiemTraDuLieuDiaChi(array $body): array
{
    $limits = ['recipient_name' => 100, 'phone' => 20, 'address' => 255, 'province' => 100, 'ward' => 100];
    if (array_diff(array_keys($body), [...array_keys($limits), 'address_type'])) {
        throw new LoiXacThuc('Yêu cầu chứa trường địa chỉ không được hỗ trợ.', 400);
    }
    $cacTruong = [];
    foreach ($limits as $khoa => $gioiHan) {
        $raw = isset($body[$khoa]) && is_string($body[$khoa]) ? $body[$khoa] : '';
        $giaTri = trim($raw);
        if ($giaTri === '' || str_contains($raw, "\0") || mb_strlen($giaTri, 'UTF-8') > $gioiHan) {
            throw new LoiXacThuc("Thiếu hoặc sai dữ liệu trường $khoa (tối đa $gioiHan ký tự).", 400);
        }
        $cacTruong[$khoa] = $giaTri;
    }
    if (!preg_match('/\A0[0-9]{9}\z/', $cacTruong['phone'])) {
        throw new LoiXacThuc('Số điện thoại gồm 10 chữ số bắt đầu bằng 0.', 400);
    }
    if (array_key_exists('address_type', $body)) {
        if (!in_array($body['address_type'], [null, 'Nhà Riêng', 'Văn Phòng'], true)) {
            throw new LoiXacThuc('Loại địa chỉ không hợp lệ.', 400);
        }
        $cacTruong['address_type'] = $body['address_type'];
    }
    $diaChiChuan = kiemTraDiaChiHanhChinh($cacTruong['province'], $cacTruong['ward'], $cacTruong['address']);
    return array_replace($cacTruong, ['province' => $diaChiChuan['Tinh_Thanh'],
        'ward' => $diaChiChuan['Phuong_Xa'], 'address' => $diaChiChuan['Dia_Chi']]);
}

function xuLyYeuCauDiaChi(string $action, mixed $queryId, array $body): ?array
{
    $nguoiDung = yeuCauVaiTro(['VT01']);
    $maKH = $nguoiDung['Ma_KH'];
    if ($maKH === null) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.', 403);
    }

    if ($action === 'danh-sach') {
        return danhSachDiaChiKhachHang($maKH);
    }
    if ($action === 'goi-y-thanh-toan') {
        return goiYDiaChiThanhToan($maKH);
    }
    if ($action === 'bo-mac-dinh' && $queryId !== null) {
        throw new LoiXacThuc('Yêu cầu này không nhận mã địa chỉ.', 400);
    }
    $maDC = in_array($action, ['them', 'bo-mac-dinh'], true) ? null : docMaDiaChi($queryId);
    if ($action === 'chi-tiet') {
        return timDiaChiCuaKhachHang($maKH, $maDC) ?? throw new LoiXacThuc('Không tìm thấy địa chỉ.', 404);
    }
    $cacTruong = [];
    if ($action === 'them' || $action === 'cap-nhat') {
        $cacTruong = kiemTraDuLieuDiaChi($body);
    } elseif ($body !== []) {
        throw new LoiXacThuc('Yêu cầu này không nhận trường dữ liệu.', 400);
    }

    $db = database();
    $db->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $db->beginTransaction();
    try {
        // Khóa hàng khách hàng trước để mọi thay đổi địa chỉ của cùng chủ chạy tuần tự.
        if (timTaiKhoanTheoMa($nguoiDung['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        }
        if (!khoaHoSoChuDiaChi($maKH, $nguoiDung['Ma_TK'])) {
            throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.', 403);
        }
        if ($maDC !== null) {
            $diaChi = timDiaChiCuaKhachHang($maKH, $maDC, true)
                ?? throw new LoiXacThuc('Không tìm thấy địa chỉ.', 404);
        }

        switch ($action) {
            case 'them':
                $maDC = themDiaChiKhachHang($maKH, $cacTruong);
                break;
            case 'bo-mac-dinh':
                boDiaChiMacDinh($maKH);
                $db->commit();
                return null;
            case 'cap-nhat':
                capNhatDiaChiKhachHang($maKH, $maDC, $cacTruong);
                break;
            case 'xoa':
                xoaDiaChiKhachHang($maKH, $maDC);
                $db->commit();
                return null;
            case 'dat-mac-dinh':
                if (!$diaChi['Mac_Dinh']) {
                    datDiaChiMacDinh($maKH, $maDC);
                }
                break;
        }
        $diaChi = timDiaChiCuaKhachHang($maKH, $maDC)
            ?? throw new RuntimeException('Không đọc được địa chỉ sau khi ghi.');
        $db->commit();
        return $diaChi;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}
