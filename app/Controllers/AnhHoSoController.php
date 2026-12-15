<?php
declare(strict_types=1);
require_once __DIR__ . '/ThuCungController.php';
require_once __DIR__ . '/QuanTriSanPhamController.php';
require_once __DIR__ . '/../Services/LuuAnh.php';

function xacNhanDichAnh(PDO $pdo, array $actor, string $loai, string $id, bool $khoa): void
{
    $dong = match ($loai) {
        'thu-cung' => $actor['Ma_KH'] === null ? null : timThuCungCuaKhachHang($actor['Ma_KH'], $id, $khoa),
        'san-pham' => timSanPhamTheoMa($pdo, $id, $khoa),
        'sku' => timSkuSanPham($pdo, $id, $khoa),
    };
    if ($dong === null || ($loai === 'thu-cung' && !$dong['Dang_Hoat_Dong'])) {
        throw new LoiXacThuc('Không tìm thấy hồ sơ để lưu ảnh.', 404);
    }
}

function taiAnhHoSo(string $loai, mixed $ma, array $file): array
{
    $actor = $loai === 'thu-cung' ? yeuCauVaiTro(['VT01']) : yeuCauVaiTroNhanVien(['VT06']);
    $id = $loai === 'thu-cung' ? docMaThuCung($ma) : docMaDanhMucHoacSanPham($ma, 'id');
    $pdo = database();
    xacNhanDichAnh($pdo, $actor, $loai, $id, false);
    $ten = luuAnhTaiLen($file);
    $duongDan = 'api/anh.php?ten=' . $ten;
    try {
        $pdo->beginTransaction();
        if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        }
        xacNhanDichAnh($pdo, $actor, $loai, $id, true);
        if ($loai === 'thu-cung') {
            $cauLenh = $pdo->prepare('UPDATE Thu_Cung SET Duong_Dan_Anh = ? WHERE Ma_TC = ? AND Ma_KH = ?');
            $cauLenh->execute([$duongDan, $id, $actor['Ma_KH']]);
        } else {
            luuBanGhiQuanTriSanPham($pdo, $loai === 'sku' ? 'sku' : 'product', $id, ['Duong_Dan_Anh' => $duongDan]);
        }
        $pdo->commit();
        return ['Duong_Dan_Anh' => $duongDan];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        @unlink(thuMucLuuAnh() . DIRECTORY_SEPARATOR . $ten);
        throw $e;
    }
}

function docAnhHoSo(mixed $ten): ?string
{
    if (!tenAnhHopLe($ten)) {
        return null;
    }
    $duongDan = 'api/anh.php?ten=' . $ten;
    $pdo = database();
    $cauLenh = $pdo->prepare("SELECT EXISTS (
        SELECT 1 FROM San_Pham p JOIN Phien_Ban_SP s ON s.Ma_SP = p.Ma_SP
        WHERE (p.Duong_Dan_Anh = ? OR s.Duong_Dan_Anh = ?) AND p.Trang_Thai = 'Hoạt Động'
          AND s.Trang_Thai = 'Hoạt Động' AND p.Loai_SP IN ('Bán Hàng','Cả Hai')
    )");
    $cauLenh->execute([$duongDan, $duongDan]);
    $congKhai = (bool) $cauLenh->fetchColumn();
    if (!$congKhai) {
        $actor = nguoiDungHienTai();
        if (($actor['Ma_VT'] ?? null) === 'VT01' && $actor['Ma_KH'] !== null) {
            $cauLenh = $pdo->prepare('SELECT 1 FROM Thu_Cung WHERE Duong_Dan_Anh = ? AND Ma_KH = ? LIMIT 1');
            $cauLenh->execute([$duongDan, $actor['Ma_KH']]);
        } elseif (($actor['Ma_VT'] ?? null) === 'VT06' && $actor['Ma_NV'] !== null) {
            $cauLenh = $pdo->prepare('SELECT 1 FROM San_Pham WHERE Duong_Dan_Anh = ?
                UNION ALL SELECT 1 FROM Phien_Ban_SP WHERE Duong_Dan_Anh = ? LIMIT 1');
            $cauLenh->execute([$duongDan, $duongDan]);
        } else {
            return null;
        }
        if ($cauLenh->fetchColumn() === false) {
            return null;
        }
    }
    $thuMuc = realpath(thuMucLuuAnh());
    $file = $thuMuc === false ? false : realpath($thuMuc . DIRECTORY_SEPARATOR . $ten);
    return $file !== false && dirname($file) === $thuMuc && is_file($file) ? $file : null;
}
