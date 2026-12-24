<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/MaDinhDanh.php';
require_once __DIR__ . '/SanPhamController.php';

function docYeuCauDanhSachSanPhamQuanTri(array $query): array
{
    $q = $query['q'] ?? '';
    if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || str_contains($q, "\0") || mb_strlen(trim($q), 'UTF-8') > 150) {
        throw new LoiXacThuc('Tham số q phải là chuỗi UTF-8 tối đa 150 ký tự.', 400);
    }
    $sapXep = $query['sort'] ?? 'name_asc';
    if (!is_string($sapXep) || !isset(SAP_XEP_SAN_PHAM_QUAN_TRI[$sapXep])) {
        throw new LoiXacThuc('Thứ tự sắp xếp không hợp lệ.', 400);
    }
    $boLoc = [
        'q' => trim($q), 'sort' => $sapXep,
        'category_id' => isset($query['category_id']) ? docMaDanhMucHoacSanPham($query['category_id'], 'category_id') : null,
    ];
    foreach (['type' => CAC_LOAI_SAN_PHAM, 'status' => CAC_TRANG_THAI_SAN_PHAM] as $truong => $options) {
        $giaTri = $query[$truong] ?? null;
        if ($giaTri !== null && !in_array($giaTri, $options, true)) {
            throw new LoiXacThuc("Tham số $truong không hợp lệ.", 400);
        }
        $boLoc[$truong] = $giaTri;
    }
    return danhSachSanPhamQuanTri($boLoc, docPhanTrangSanPham($query['page'] ?? '1', 'page', 10000),
        docPhanTrangSanPham($query['page_size'] ?? '20', 'page_size', 100));
}

function kiemTraDuLieuQuanTriSanPham(string $entity, array $body, bool $create): array
{
    $rules = match ($entity) {
        'category' => ['name' => ['Ten_DM_SP', 100], 'description' => ['Mo_Ta', 65535],
            'target_margin' => ['Bien_Loi_Nhuan_Muc_Tieu', 0]],
        'product' => ['name' => ['Ten_SP', 150], 'category_id' => ['Ma_DM_SP', 20], 'ma_ncc' => ['Ma_NCC',20], 'type' => ['Loai_SP', 30],
            'unit' => ['Don_Vi_Tinh', 30], 'description' => ['Mo_Ta', 65535]],
        'sku' => ['name' => ['Ten_Phan_Loai', 100], 'size' => ['Kich_Thuoc', 50], 'color' => ['Mau_Sac', 50],
            'price' => ['Gia_Ban', 0], 'don_gia_nhap_mac_dinh' => ['Don_Gia_Nhap_Mac_Dinh',0], ...($create ? ['product_id' => ['Ma_SP', 20]] : [])],
    };
    $required = match ($entity) {
        'category' => ['name'],
        'product' => ['name', 'category_id', 'type', 'unit'],
        'sku' => $create ? ['name', 'price', 'product_id'] : ['name', 'price'],
    };
    if (!$body || array_diff(array_keys($body), array_keys($rules)) || ($create && array_diff($required, array_keys($body)))) {
        throw new LoiXacThuc('Yêu cầu thiếu dữ liệu hoặc chứa trường không được hỗ trợ.', 400);
    }
    $cacTruong = [];
    foreach ($body as $khoa => $raw) {
        [$cot, $gioiHan] = $rules[$khoa];
        if ($raw === null && !in_array($khoa, $required, true)) {
            $cacTruong[$cot] = null;
            continue;
        }
        if (!is_string($raw) || !mb_check_encoding($raw, 'UTF-8') || str_contains($raw, "\0")) {
            throw new LoiXacThuc("Trường $khoa không hợp lệ.", 400);
        }
        $giaTri = trim($raw);
        $hopLe = match ($khoa) {
            'price','don_gia_nhap_mac_dinh' => preg_match('/\A[0-9]{1,13}(?:\.[0-9]{1,2})?\z/', $giaTri) === 1,
            'target_margin' => preg_match('/\A[0-9]{1,2}(?:\.[0-9]{1,2})?\z/', $giaTri) === 1,
            'type' => in_array($giaTri, CAC_LOAI_SAN_PHAM, true),
            'category_id', 'product_id' => docMaDanhMucHoacSanPham($giaTri, $khoa) === $giaTri,
            'description' => $giaTri !== '' && strlen($giaTri) <= $gioiHan,
            default => $giaTri !== '' && mb_strlen($giaTri, 'UTF-8') <= $gioiHan,
        };
        if (!$hopLe) {
            throw new LoiXacThuc("Trường $khoa không hợp lệ.", 400);
        }
        $cacTruong[$cot] = $giaTri;
    }
    return $cacTruong;
}

function xuLyTrangThaiSanPhamHoacSku(PDO $pdo, string $action, string $entity, array $record, array $skus): array
{
    $id = $entity === 'sku' ? $record['Ma_SKU'] : $record['Ma_SP'];
    $maSKU = $entity === 'sku' ? $id : null;
    if ($action === 'restore') {
        if ($maSKU !== null && $record['Trang_Thai_San_Pham'] !== 'Hoạt Động') {
            throw new LoiXacThuc('Cần khôi phục sản phẩm trước khi khôi phục SKU.', 409);
        }
        luuBanGhiQuanTriSanPham($pdo, $entity, $id, ['Trang_Thai' => 'Hoạt Động']);
        return ['disposition' => 'restored'];
    }
    if ($action === 'deactivate' && $record['Trang_Thai'] === 'Ngừng Hoạt Động') {
        return ['disposition' => 'deactivated'];
    }
    if (coRangBuocNgungBan($pdo, $record['Ma_SP'], $maSKU)) {
        throw new LoiXacThuc('Còn tồn kho, hàng giữ, nghiệp vụ mở hoặc định mức dịch vụ tham chiếu.', 409);
    }
    if ($action === 'delete') {
        $hasHistory = false;
        foreach ($skus as $sku) {
            if (skuCoLichSuGiaoDich($pdo, $sku['Ma_SKU'])) {
                $hasHistory = true;
                break;
            }
        }
        if (!$hasHistory) {
            foreach ($skus as $sku) {
                xoaSkuChuaSuDung($pdo, $sku['Ma_SKU']);
            }
            if ($entity === 'product') {
                $pdo->prepare('DELETE FROM San_Pham WHERE Ma_SP = ?')->execute([$id]);
            }
            return ['disposition' => 'deleted'];
        }
    }
    luuBanGhiQuanTriSanPham($pdo, $entity, $id, ['Trang_Thai' => 'Ngừng Hoạt Động']);
    return ['disposition' => 'deactivated'];
}

function luuDuLieuQuanTriSanPham(array $actor, string $action, ?string $id, array $body): array
{
    [$operation, $entity] = match ($action) {
        'them-danh-muc' => ['create', 'category'],
        'cap-nhat-danh-muc' => ['update', 'category'],
        'xoa-danh-muc' => ['delete', 'category'],
        'them-san-pham' => ['create', 'product'],
        'cap-nhat-san-pham' => ['update', 'product'],
        'xoa-san-pham' => ['delete', 'product'],
        'ngung-hoat-dong-san-pham' => ['deactivate', 'product'],
        'khoi-phuc-san-pham' => ['restore', 'product'],
        'them-sku' => ['create', 'sku'],
        'cap-nhat-sku' => ['update', 'sku'],
        'xoa-sku' => ['delete', 'sku'],
        'ngung-hoat-dong-sku' => ['deactivate', 'sku'],
        'khoi-phuc-sku' => ['restore', 'sku'],
    };
    $create = $operation === 'create';
    $edit = $create || $operation === 'update';
    if (!$edit && $body !== []) {
        throw new LoiXacThuc('Yêu cầu chỉ nhận JSON object rỗng.', 400);
    }
    $cacTruong = $edit ? kiemTraDuLieuQuanTriSanPham($entity, $body, $create) : [];
    $pdo = database();
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    $pdo->beginTransaction();
    try {
        if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new LoiXacThuc('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
        }
        if ($entity === 'category') {
            if ($create) {
                $id = capMaDinhDanh($pdo,'DM');
            } else {
                timDanhMucTheoMa($id, true) ?? throw new LoiXacThuc('Không tìm thấy danh mục.', 404);
            }
            if ($operation === 'delete') {
                // FK ngăn xóa kể cả khi có sản phẩm được thêm đồng thời.
                $pdo->prepare('DELETE FROM Danh_Muc_San_Pham WHERE Ma_DM_SP = ?')->execute([$id]);
                $ketQua = ['Ma_DM_SP' => $id, 'disposition' => 'deleted'];
            } else {
                luuBanGhiQuanTriSanPham($pdo, $entity, $id, $cacTruong, $create);
                $ketQua = timDanhMucTheoMa($id);
            }
        } else {
            if ($entity === 'sku') {
                $maSP = $create ? $cacTruong['Ma_SP'] : (timSkuSanPham($pdo, $id)['Ma_SP'] ?? null);
                if ($maSP === null) {
                    throw new LoiXacThuc('Không tìm thấy SKU.', 404);
                }
                $sanPham = timSanPhamTheoMa($pdo, $maSP, true) ?? throw new LoiXacThuc('Không tìm thấy sản phẩm.', 404);
                $id ??= capMaDinhDanh($pdo,'SK');
                $record = $create ? [] : timSkuSanPham($pdo, $id, true) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
                $skus = $create ? [] : [$record];
            } else {
                $id ??= capMaDinhDanh($pdo,'SP');
                $record = $create ? [] : timSanPhamTheoMa($pdo, $id, true) ?? throw new LoiXacThuc('Không tìm thấy sản phẩm.', 404);
                $skus = $create ? [] : danhSachSkuCuaSanPham($pdo, $id, true);
            }
            if ($edit) {
                if ($entity === 'product' && ($create || array_key_exists('Ma_NCC',$cacTruong))) {
                    if (!$create && $record['Ma_NCC']!==$cacTruong['Ma_NCC']) {
                        $used = $pdo->prepare('SELECT 1 FROM CT_PNH c JOIN Phien_Ban_SP s USING(Ma_SKU) WHERE s.Ma_SP=? LIMIT 1 FOR SHARE');
                        $used->execute([$id]);
                        if ($used->fetchColumn()) throw new LoiXacThuc('Sản phẩm đã có phiếu nhập, không thể đổi nhãn hàng.',409);
                    }
                    $lookup = $pdo->prepare('SELECT Ma_NCC FROM Nha_Cung_Cap WHERE Ma_NCC=? AND Dang_Hoat_Dong=1 FOR SHARE');
                    $lookup->execute([$cacTruong['Ma_NCC'] ?? null]);
                    if (!$lookup->fetchColumn()) throw new LoiXacThuc('Chọn nhà cung cấp đang hoạt động.',400);
                }
                if (isset($cacTruong['Ma_DM_SP']) && timDanhMucTheoMa($cacTruong['Ma_DM_SP'], true) === null) {
                    throw new LoiXacThuc('Danh mục không tồn tại.', 400);
                }
                if ($entity === 'product' && !$create && isset($cacTruong['Loai_SP']) &&
                    $cacTruong['Loai_SP'] !== $record['Loai_SP'] && $skus !== []) {
                    if (coRangBuocNgungBan($pdo, $id, null)) {
                        throw new LoiXacThuc('Còn tồn, hàng giữ, nghiệp vụ mở hoặc tham chiếu dịch vụ.', 409);
                    }
                    foreach ($skus as $sku) {
                        if (skuCoLichSuGiaoDich($pdo, $sku['Ma_SKU']) || skuConTrongGio($pdo, $sku['Ma_SKU'])) {
                            throw new LoiXacThuc('SKU có lịch sử giao dịch hoặc còn trong giỏ hàng.', 409);
                        }
                    }
                }
                if ($entity === 'sku') {
                    $bienThe = ['Ten_Phan_Loai' => true, 'Kich_Thuoc' => true, 'Mau_Sac' => true];
                    if (array_intersect_key($cacTruong, $bienThe) && trungPhanLoaiSku($pdo, $maSP, $id, $cacTruong + $record)) {
                        throw new LoiXacThuc('Tổ hợp phân loại SKU đã tồn tại.', 409);
                    }
                    if ($create && $sanPham['Trang_Thai'] !== 'Hoạt Động') {
                        throw new LoiXacThuc('Sản phẩm cần hoạt động để tạo SKU.', 409);
                    }
                }
                luuBanGhiQuanTriSanPham($pdo, $entity, $id, $cacTruong, $create);
                if ($entity === 'sku' && $create) {
                    $warehouses = danhSachKhoKhoiTaoSku($pdo);
                    if (!$warehouses || array_filter($warehouses, static fn (array $row): bool =>
                        $row['branch_status'] !== 'Hoạt Động' || $row['warehouse_status'] !== 'Hoạt Động')) {
                        throw new LoiXacThuc('Chính sách khởi tạo SKU cho chi nhánh thiếu kho hoặc ngừng hoạt động đang chờ xác nhận.', 409);
                    }
                    khoiTaoTonKhoSku($pdo, $id, array_column($warehouses, 'Ma_Kho'));
                }
                $ketQua = $entity === 'sku' ? timSkuSanPham($pdo, $id, true) : timSanPhamTheoMa($pdo, $id, true);
            } else {
                $outcome = xuLyTrangThaiSanPhamHoacSku($pdo, $operation, $entity, $record, $skus);
                $ketQua = $outcome['disposition'] === 'deleted'
                    ? [$entity === 'sku' ? 'Ma_SKU' : 'Ma_SP' => $id]
                    : ($entity === 'sku' ? timSkuSanPham($pdo, $id, true) : timSanPhamTheoMa($pdo, $id, true));
                // Hành động deactivate giữ nguyên DTO hiện tại.
                $ketQua += $operation === 'deactivate' ? [] : $outcome;
            }
        }
        $pdo->commit();
        return $ketQua;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213, 1451, 1452], true)) {
            throw new LoiXacThuc('Dữ liệu còn tham chiếu hoặc đang thay đổi. Vui lòng kiểm tra lại.', 409);
        }
        throw $e;
    }
}

function xuLyYeuCauQuanTriSanPham(string $action, array $query, array $body = []): array
{
    $actor = yeuCauVaiTro(['VT06']);
    if ($actor['Ma_NV'] === null) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ nhân viên phù hợp.', 403);
    }
    $duocPhep = match ($action) {
        'nha-cung-cap', 'danh-muc', 'them-danh-muc', 'them-san-pham', 'them-sku' => ['action'],
        'danh-sach' => ['action', 'category_id', 'q', 'type', 'status', 'sort', 'page', 'page_size'],
        default => ['action', 'id'],
    };
    if (array_diff(array_keys($query), $duocPhep)) {
        throw new LoiXacThuc('Yêu cầu chứa tham số ngoài hợp đồng quản trị sản phẩm.', 400);
    }
    if ($action === 'nha-cung-cap') {
        return database()->query('SELECT Ma_NCC,Ten_NCC,Lien_He FROM Nha_Cung_Cap WHERE Dang_Hoat_Dong=1 ORDER BY Ten_NCC')->fetchAll();
    }
    if ($action === 'danh-muc') {
        return danhSachDanhMucQuanTri();
    }
    if ($action === 'danh-sach') {
        return docYeuCauDanhSachSanPhamQuanTri($query);
    }

    $id = str_starts_with($action, 'them-') ? null : docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
    if ($action === 'chi-tiet-danh-muc') {
        return timDanhMucTheoMa($id) ?? throw new LoiXacThuc('Không tìm thấy danh mục.', 404);
    }
    if (!in_array($action, ['chi-tiet', 'chi-tiet-sku'], true)) {
        return luuDuLieuQuanTriSanPham($actor, $action, $id, $body);
    }
    $pdo = database();
    if ($action === 'chi-tiet-sku') {
        return timSkuSanPham($pdo, $id) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
    }
    $sanPham = timSanPhamTheoMa($pdo, $id) ?? throw new LoiXacThuc('Không tìm thấy sản phẩm.', 404);
    $sanPham['skus'] = danhSachSkuCuaSanPham($pdo, $sanPham['Ma_SP']);
    return $sanPham;
}
