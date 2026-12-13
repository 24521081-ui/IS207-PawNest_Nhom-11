<?php
declare(strict_types=1);
require_once __DIR__ . '/SanPhamController.php';

function docYeuCauDanhSachSanPhamQuanTri(array $query): array
{
    $q = $query['q'] ?? '';
    if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || str_contains($q, "\0") || mb_strlen(trim($q), 'UTF-8') > 150) {
        throw new AuthError('Tham số q phải là chuỗi UTF-8 tối đa 150 ký tự.', 400);
    }
    $sort = $query['sort'] ?? 'name_asc';
    if (!is_string($sort) || !isset(MANAGED_PRODUCT_SORT[$sort])) {
        throw new AuthError('Thứ tự sắp xếp không hợp lệ.', 400);
    }
    $filters = [
        'q' => trim($q), 'sort' => $sort,
        'category_id' => isset($query['category_id']) ? docMaDanhMucHoacSanPham($query['category_id'], 'category_id') : null,
    ];
    foreach (['type' => PRODUCT_TYPE_VALUES, 'status' => PRODUCT_STATUS_VALUES] as $field => $options) {
        $value = $query[$field] ?? null;
        if ($value !== null && !in_array($value, $options, true)) {
            throw new AuthError("Tham số $field không hợp lệ.", 400);
        }
        $filters[$field] = $value;
    }
    return danhSachSanPhamQuanTri($filters, docPhanTrangSanPham($query['page'] ?? '1', 'page', 10000),
        docPhanTrangSanPham($query['page_size'] ?? '20', 'page_size', 100));
}

function kiemTraDuLieuQuanTriSanPham(string $entity, array $body, bool $create): array
{
    $rules = match ($entity) {
        'category' => ['name' => ['Ten_DM_SP', 100], 'description' => ['Mo_Ta', 65535],
            'target_margin' => ['Bien_Loi_Nhuan_Muc_Tieu', 0]],
        'product' => ['name' => ['Ten_SP', 150], 'category_id' => ['Ma_DM_SP', 20], 'type' => ['Loai_SP', 30],
            'unit' => ['Don_Vi_Tinh', 30], 'description' => ['Mo_Ta', 65535]],
        'sku' => ['name' => ['Ten_Phan_Loai', 100], 'size' => ['Kich_Thuoc', 50], 'color' => ['Mau_Sac', 50],
            'price' => ['Gia_Ban', 0], ...($create ? ['product_id' => ['Ma_SP', 20]] : [])],
    };
    $required = match ($entity) {
        'category' => ['name'],
        'product' => ['name', 'category_id', 'type', 'unit'],
        'sku' => $create ? ['name', 'price', 'product_id'] : ['name', 'price'],
    };
    if (!$body || array_diff(array_keys($body), array_keys($rules)) || ($create && array_diff($required, array_keys($body)))) {
        throw new AuthError('Yêu cầu thiếu dữ liệu hoặc chứa trường không được hỗ trợ.', 400);
    }
    $fields = [];
    foreach ($body as $key => $raw) {
        [$column, $limit] = $rules[$key];
        if ($raw === null && !in_array($key, $required, true)) {
            $fields[$column] = null;
            continue;
        }
        if (!is_string($raw) || !mb_check_encoding($raw, 'UTF-8') || str_contains($raw, "\0")) {
            throw new AuthError("Trường $key không hợp lệ.", 400);
        }
        $value = trim($raw);
        $valid = match ($key) {
            'price' => preg_match('/\A[0-9]{1,13}(?:\.[0-9]{1,2})?\z/', $value) === 1,
            'target_margin' => preg_match('/\A[0-9]{1,2}(?:\.[0-9]{1,2})?\z/', $value) === 1,
            'type' => in_array($value, PRODUCT_TYPE_VALUES, true),
            'category_id', 'product_id' => docMaDanhMucHoacSanPham($value, $key) === $value,
            'description' => $value !== '' && strlen($value) <= $limit,
            default => $value !== '' && mb_strlen($value, 'UTF-8') <= $limit,
        };
        if (!$valid) {
            throw new AuthError("Trường $key không hợp lệ.", 400);
        }
        $fields[$column] = $value;
    }
    return $fields;
}

function xuLyTrangThaiSanPhamHoacSku(PDO $pdo, string $action, string $entity, array $record, array $skus): array
{
    $id = $entity === 'sku' ? $record['Ma_SKU'] : $record['Ma_SP'];
    $maSKU = $entity === 'sku' ? $id : null;
    if ($action === 'restore') {
        if ($maSKU !== null && $record['Trang_Thai_San_Pham'] !== 'Hoạt Động') {
            throw new AuthError('Cần khôi phục sản phẩm trước khi khôi phục SKU.', 409);
        }
        luuBanGhiCatalog($pdo, $entity, $id, ['Trang_Thai' => 'Hoạt Động']);
        return ['disposition' => 'restored'];
    }
    if ($action === 'deactivate' && $record['Trang_Thai'] === 'Ngừng Hoạt Động') {
        return ['disposition' => 'deactivated'];
    }
    if (coRangBuocNgungBan($pdo, $record['Ma_SP'], $maSKU)) {
        throw new AuthError('Còn tồn kho, hàng giữ, nghiệp vụ mở hoặc định mức dịch vụ tham chiếu.', 409);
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
    luuBanGhiCatalog($pdo, $entity, $id, ['Trang_Thai' => 'Ngừng Hoạt Động']);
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
        throw new AuthError('Yêu cầu chỉ nhận JSON object rỗng.', 400);
    }
    $fields = $edit ? kiemTraDuLieuQuanTriSanPham($entity, $body, $create) : [];
    $pdo = database();
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    $pdo->beginTransaction();
    try {
        if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new AuthError('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
        }
        if ($entity === 'category') {
            if ($create) {
                $id = 'DM' . bin2hex(random_bytes(9));
            } else {
                timDanhMucTheoMa($id, true) ?? throw new AuthError('Không tìm thấy danh mục.', 404);
            }
            if ($operation === 'delete') {
                // FK ngăn xóa kể cả khi có sản phẩm được thêm đồng thời.
                $pdo->prepare('DELETE FROM Danh_Muc_San_Pham WHERE Ma_DM_SP = ?')->execute([$id]);
                $result = ['Ma_DM_SP' => $id, 'disposition' => 'deleted'];
            } else {
                luuBanGhiCatalog($pdo, $entity, $id, $fields, $create);
                $result = timDanhMucTheoMa($id);
            }
        } else {
            if ($entity === 'sku') {
                $maSP = $create ? $fields['Ma_SP'] : (timSkuSanPham($pdo, $id)['Ma_SP'] ?? null);
                if ($maSP === null) {
                    throw new AuthError('Không tìm thấy SKU.', 404);
                }
                $product = timSanPhamTheoMa($pdo, $maSP, true) ?? throw new AuthError('Không tìm thấy sản phẩm.', 404);
                $id ??= 'SK' . bin2hex(random_bytes(9));
                $record = $create ? [] : timSkuSanPham($pdo, $id, true) ?? throw new AuthError('Không tìm thấy SKU.', 404);
                $skus = $create ? [] : [$record];
            } else {
                $id ??= 'SP' . bin2hex(random_bytes(9));
                $record = $create ? [] : timSanPhamTheoMa($pdo, $id, true) ?? throw new AuthError('Không tìm thấy sản phẩm.', 404);
                $skus = $create ? [] : danhSachSkuCuaSanPham($pdo, $id, true);
            }
            if ($edit) {
                if (isset($fields['Ma_DM_SP']) && timDanhMucTheoMa($fields['Ma_DM_SP'], true) === null) {
                    throw new AuthError('Danh mục không tồn tại.', 400);
                }
                if ($entity === 'product' && !$create && isset($fields['Loai_SP']) &&
                    $fields['Loai_SP'] !== $record['Loai_SP'] && $skus !== []) {
                    throw new AuthError('Đổi loại sản phẩm đã có SKU cần xác nhận với nghiệp vụ kho và dịch vụ.', 409);
                }
                if ($entity === 'sku') {
                    $variant = ['Ten_Phan_Loai' => true, 'Kich_Thuoc' => true, 'Mau_Sac' => true];
                    if (array_intersect_key($fields, $variant) && trungPhanLoaiSku($pdo, $maSP, $id, $fields + $record)) {
                        throw new AuthError('Tổ hợp phân loại SKU đã tồn tại.', 409);
                    }
                    if ($create && $product['Trang_Thai'] !== 'Hoạt Động') {
                        throw new AuthError('Sản phẩm cần hoạt động để tạo SKU.', 409);
                    }
                }
                luuBanGhiCatalog($pdo, $entity, $id, $fields, $create);
                if ($entity === 'sku' && $create) {
                    $warehouses = danhSachKhoKhoiTaoSku($pdo);
                    if (!$warehouses || array_filter($warehouses, static fn (array $row): bool =>
                        $row['branch_status'] !== 'Hoạt Động' || $row['warehouse_status'] !== 'Hoạt Động')) {
                        throw new AuthError('Chính sách khởi tạo SKU cho chi nhánh thiếu kho hoặc ngừng hoạt động đang chờ xác nhận.', 409);
                    }
                    khoiTaoTonKhoSku($pdo, $id, array_column($warehouses, 'Ma_Kho'));
                }
                $result = $entity === 'sku' ? timSkuSanPham($pdo, $id, true) : timSanPhamTheoMa($pdo, $id, true);
            } else {
                $outcome = xuLyTrangThaiSanPhamHoacSku($pdo, $operation, $entity, $record, $skus);
                $result = $outcome['disposition'] === 'deleted'
                    ? [$entity === 'sku' ? 'Ma_SKU' : 'Ma_SP' => $id]
                    : ($entity === 'sku' ? timSkuSanPham($pdo, $id, true) : timSanPhamTheoMa($pdo, $id, true));
                // Hành động deactivate giữ nguyên DTO hiện tại.
                $result += $operation === 'deactivate' ? [] : $outcome;
            }
        }
        $pdo->commit();
        return $result;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213, 1451, 1452], true)) {
            throw new AuthError('Dữ liệu còn tham chiếu hoặc đang thay đổi. Vui lòng kiểm tra lại.', 409);
        }
        throw $e;
    }
}

function xuLyYeuCauQuanTriSanPham(string $action, array $query, array $body = []): array
{
    $actor = requireRole(['VT06']);
    if ($actor['Ma_NV'] === null) {
        throw new AuthError('Tài khoản chưa có hồ sơ nhân viên phù hợp.', 403);
    }
    $allowed = match ($action) {
        'danh-muc', 'them-danh-muc', 'them-san-pham', 'them-sku' => ['action'],
        'danh-sach' => ['action', 'category_id', 'q', 'type', 'status', 'sort', 'page', 'page_size'],
        default => ['action', 'id'],
    };
    if (array_diff(array_keys($query), $allowed)) {
        throw new AuthError('Yêu cầu chứa tham số ngoài hợp đồng quản trị sản phẩm.', 400);
    }
    if ($action === 'danh-muc') {
        return danhSachDanhMucQuanTri();
    }
    if ($action === 'danh-sach') {
        return docYeuCauDanhSachSanPhamQuanTri($query);
    }

    $id = str_starts_with($action, 'them-') ? null : docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
    if ($action === 'chi-tiet-danh-muc') {
        return timDanhMucTheoMa($id) ?? throw new AuthError('Không tìm thấy danh mục.', 404);
    }
    if (!in_array($action, ['chi-tiet', 'chi-tiet-sku'], true)) {
        return luuDuLieuQuanTriSanPham($actor, $action, $id, $body);
    }
    $pdo = database();
    if ($action === 'chi-tiet-sku') {
        return timSkuSanPham($pdo, $id) ?? throw new AuthError('Không tìm thấy SKU.', 404);
    }
    $product = timSanPhamTheoMa($pdo, $id) ?? throw new AuthError('Không tìm thấy sản phẩm.', 404);
    $product['skus'] = danhSachSkuCuaSanPham($pdo, $product['Ma_SP']);
    return $product;
}
