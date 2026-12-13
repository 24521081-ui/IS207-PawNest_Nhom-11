<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';
require_once __DIR__ . '/../Models/DiaChiKhachHang.php';

function docMaDiaChi(mixed $id): string
{
    if (!is_string($id) || !preg_match('/\A[1-9][0-9]{0,19}\z/', $id) ||
        (strlen($id) === 20 && strcmp($id, '18446744073709551615') > 0)) {
        throw new AuthError('Mã địa chỉ không hợp lệ.', 400);
    }
    return $id;
}

function kiemTraDuLieuDiaChi(array $body): array
{
    $limits = ['recipient_name' => 100, 'phone' => 20, 'address' => 255, 'province' => 100, 'ward' => 100];
    if (array_diff(array_keys($body), [...array_keys($limits), 'address_type'])) {
        throw new AuthError('Yêu cầu chứa trường địa chỉ không được hỗ trợ.', 400);
    }
    $fields = [];
    foreach ($limits as $key => $limit) {
        $raw = isset($body[$key]) && is_string($body[$key]) ? $body[$key] : '';
        $value = trim($raw);
        if ($value === '' || str_contains($raw, "\0") || mb_strlen($value, 'UTF-8') > $limit) {
            throw new AuthError("Thiếu hoặc sai dữ liệu trường $key (tối đa $limit ký tự).", 400);
        }
        $fields[$key] = $value;
    }
    if (!preg_match('/\A0[0-9]{9}\z/', $fields['phone'])) {
        throw new AuthError('Số điện thoại gồm 10 chữ số bắt đầu bằng 0.', 400);
    }
    if (array_key_exists('address_type', $body)) {
        if (!in_array($body['address_type'], [null, 'Nhà Riêng', 'Văn Phòng'], true)) {
            throw new AuthError('Loại địa chỉ không hợp lệ.', 400);
        }
        $fields['address_type'] = $body['address_type'];
    }
    return $fields;
}

function xuLyYeuCauDiaChi(string $action, mixed $queryId, array $body): ?array
{
    $user = requireRole(['VT01']);
    $maKH = $user['Ma_KH'];
    if ($maKH === null) {
        throw new AuthError('Tài khoản chưa có hồ sơ khách hàng.', 403);
    }

    if ($action === 'danh-sach') {
        return danhSachDiaChiKhachHang($maKH);
    }
    $maDC = $action === 'them' ? null : docMaDiaChi($queryId);
    if ($action === 'chi-tiet') {
        return timDiaChiCuaKhachHang($maKH, $maDC) ?? throw new AuthError('Không tìm thấy địa chỉ.', 404);
    }
    $fields = [];
    if ($action === 'them' || $action === 'cap-nhat') {
        $fields = kiemTraDuLieuDiaChi($body);
    } elseif ($body !== []) {
        throw new AuthError('Yêu cầu này không nhận trường dữ liệu.', 400);
    }

    $db = database();
    $db->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $db->beginTransaction();
    try {
        // Khóa hàng khách hàng trước để mọi thay đổi địa chỉ của cùng chủ chạy tuần tự.
        if (!khoaHoSoChuDiaChi($maKH, $user['Ma_TK'])) {
            throw new AuthError('Tài khoản chưa có hồ sơ khách hàng.', 403);
        }
        if ($maDC !== null) {
            $address = timDiaChiCuaKhachHang($maKH, $maDC, true)
                ?? throw new AuthError('Không tìm thấy địa chỉ.', 404);
        }

        switch ($action) {
            case 'them':
                $first = !khachHangCoDiaChi($maKH);
                $maDC = themDiaChiKhachHang($maKH, $fields);
                if ($first) {
                    datDiaChiMacDinh($maKH, $maDC);
                }
                break;
            case 'cap-nhat':
                capNhatDiaChiKhachHang($maKH, $maDC, $fields);
                break;
            case 'xoa':
                xoaDiaChiKhachHang($maKH, $maDC);
                $db->commit();
                return null;
            case 'dat-mac-dinh':
                if (!$address['Mac_Dinh']) {
                    datDiaChiMacDinh($maKH, $maDC);
                }
                break;
        }
        $address = timDiaChiCuaKhachHang($maKH, $maDC)
            ?? throw new RuntimeException('Không đọc được địa chỉ sau khi ghi.');
        $db->commit();
        return $address;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}
