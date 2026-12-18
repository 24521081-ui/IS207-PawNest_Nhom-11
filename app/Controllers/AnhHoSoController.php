<?php
declare(strict_types=1);
require_once __DIR__ . '/ThuCungController.php';
require_once __DIR__ . '/QuanTriSanPhamController.php';
require_once __DIR__ . '/../Services/LuuAnh.php';
require_once __DIR__ . '/../Models/DonHang.php';
require_once __DIR__ . '/../Models/TraHang.php';

function xacNhanDichAnh(PDO $pdo, array $actor, string $loai, string $id, bool $khoa): void
{
    if ($loai === 'tra-hang') {
        $phieu = timYeuCauTraHang($pdo, $id, $actor) ?? throw new LoiXacThuc('Không tìm thấy yêu cầu trả hàng.', 404);
        if ($khoa) {
            docDonMuaHang($pdo, 'Ma_DH', $phieu['Ma_DH'], $actor['Ma_KH'], true);
            $phieu = khoaYeuCauTraHang($pdo, $id);
        }
        if ($phieu['Trang_Thai'] !== 'Chờ Duyệt' || traHangDaPhatSinh($pdo, $id)) throw new LoiXacThuc('Chỉ bổ sung minh chứng khi Chờ Duyệt và chưa có nhận hàng/tài chính.', 409);
        return;
    }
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
    $actor = in_array($loai, ['thu-cung','tra-hang'], true) ? yeuCauVaiTro(['VT01']) : yeuCauVaiTroNhanVien(['VT06']);
    $id = $loai === 'thu-cung' ? docMaThuCung($ma) : docMaDanhMucHoacSanPham($ma, 'id');
    $pdo = database();
    if ($pdo->inTransaction()) throw new LogicException('Không mở transaction upload lồng nhau.');
    xacNhanDichAnh($pdo, $actor, $loai, $id, false);
    $ten = luuAnhTaiLen($file);
    $duongDan = 'api/anh.php?ten=' . $ten;
    try {
        if ($loai === 'tra-hang') $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
        $pdo->beginTransaction();
        if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        }
        xacNhanDichAnh($pdo, $actor, $loai, $id, true);
        if ($loai === 'tra-hang') {
            luuMinhChungTraHang($pdo, $id, $duongDan);
        } elseif ($loai === 'thu-cung') {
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
        if ($loai === 'tra-hang' && $e instanceof PDOException && ($e->getCode() === '45000'
            || in_array((int) ($e->errorInfo[1] ?? 0), [1205,1213], true))) {
            throw new LoiXacThuc('Yêu cầu đang thay đổi, kiểm tra lại trước khi bổ sung ảnh.', 409);
        }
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
        $duocDocMinhChung = $actor !== null && coQuyenDocAnhTraHang($pdo, $actor, $duongDan);
        if (!$duocDocMinhChung) {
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
    }
    $thuMuc = realpath(thuMucLuuAnh());
    $file = $thuMuc === false ? false : realpath($thuMuc . DIRECTORY_SEPARATOR . $ten);
    return $file !== false && dirname($file) === $thuMuc && is_file($file) ? $file : null;
}
