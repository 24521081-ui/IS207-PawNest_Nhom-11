<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';
require_once __DIR__ . '/../Models/SanPham.php';

function docMaDanhMucHoacSanPham(mixed $id, string $parameter): string
{
    if (!is_string($id) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $id) !== 1) {
        throw new AuthError("Tham số $parameter không hợp lệ.", 400);
    }
    return $id;
}

function docPhanTrangSanPham(mixed $value, string $parameter, int $max): int
{
    if (!is_string($value) || preg_match('/\A[1-9][0-9]{0,4}\z/', $value) !== 1 || (int) $value > $max) {
        throw new AuthError("Tham số $parameter phải là số nguyên từ 1 đến $max.", 400);
    }
    return (int) $value;
}

function xuLyYeuCauCatalog(string $action, array $query): array
{
    $allowed = match ($action) {
        'danh-muc' => ['action'],
        'chi-tiet' => ['action', 'id'],
        'danh-sach' => ['action', 'category_id', 'q', 'price', 'sort', 'page', 'page_size'],
    };
    if (array_diff(array_keys($query), $allowed)) {
        throw new AuthError('Yêu cầu chứa tham số Catalog không được hỗ trợ.', 400);
    }
    if ($action === 'danh-muc') {
        return danhSachDanhMucCongKhai();
    }
    if ($action === 'chi-tiet') {
        return chiTietSanPhamCongKhai(docMaDanhMucHoacSanPham($query['id'] ?? null, 'id'))
            ?? throw new AuthError('Không tìm thấy sản phẩm.', 404);
    }

    $categoryId = isset($query['category_id']) ? docMaDanhMucHoacSanPham($query['category_id'], 'category_id') : null;
    $keyword = $query['q'] ?? '';
    if (!is_string($keyword) || !mb_check_encoding($keyword, 'UTF-8') || str_contains($keyword, "\0") ||
        mb_strlen(trim($keyword), 'UTF-8') > 150) {
        throw new AuthError('Tham số q phải là chuỗi UTF-8 tối đa 150 ký tự.', 400);
    }
    $price = $query['price'] ?? null;
    if ($price !== null && (!is_string($price) || !isset(CATALOG_PRICE[$price]))) {
        throw new AuthError('Khoảng giá không hợp lệ.', 400);
    }
    $sort = $query['sort'] ?? 'name';
    if (!is_string($sort) || !isset(CATALOG_SORT[$sort])) {
        throw new AuthError('Thứ tự sắp xếp không hợp lệ.', 400);
    }
    $page = docPhanTrangSanPham($query['page'] ?? '1', 'page', 10000);
    $pageSize = docPhanTrangSanPham($query['page_size'] ?? '20', 'page_size', 100);
    return danhSachSanPhamCongKhai($categoryId, trim($keyword), $price, $sort, $page, $pageSize);
}
