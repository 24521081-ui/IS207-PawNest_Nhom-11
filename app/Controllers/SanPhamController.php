<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/XacThuc.php';
require_once __DIR__ . '/../Models/SanPham.php';

function docMaDanhMucHoacSanPham(mixed $id, string $parameter): string
{
    if (!is_string($id) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $id) !== 1) {
        throw new LoiXacThuc("Tham số $parameter không hợp lệ.", 400);
    }
    return $id;
}

function docPhanTrangSanPham(mixed $value, string $parameter, int $max): int
{
    if (!is_string($value) || preg_match('/\A[1-9][0-9]{0,4}\z/', $value) !== 1 || (int) $value > $max) {
        throw new LoiXacThuc("Tham số $parameter phải là số nguyên từ 1 đến $max.", 400);
    }
    return (int) $value;
}

function xuLyYeuCauDanhMucSanPham(string $action, array $query): array
{
    $duocPhep = match ($action) {
        'danh-muc' => ['action'],
        'chi-tiet' => ['action', 'id'],
        'danh-sach' => ['action', 'category_id', 'q', 'price', 'sort', 'page', 'page_size'],
    };
    if (array_diff(array_keys($query), $duocPhep)) {
        throw new LoiXacThuc('Yêu cầu chứa tham số Catalog không được hỗ trợ.', 400);
    }
    if ($action === 'danh-muc') {
        return danhSachDanhMucCongKhai();
    }
    if ($action === 'chi-tiet') {
        return chiTietSanPhamCongKhai(docMaDanhMucHoacSanPham($query['id'] ?? null, 'id'))
            ?? throw new LoiXacThuc('Không tìm thấy sản phẩm.', 404);
    }

    $categoryId = isset($query['category_id']) ? docMaDanhMucHoacSanPham($query['category_id'], 'category_id') : null;
    $keyword = $query['q'] ?? '';
    if (!is_string($keyword) || !mb_check_encoding($keyword, 'UTF-8') || str_contains($keyword, "\0") ||
        mb_strlen(trim($keyword), 'UTF-8') > 150) {
        throw new LoiXacThuc('Tham số q phải là chuỗi UTF-8 tối đa 150 ký tự.', 400);
    }
    $gia = $query['price'] ?? null;
    if ($gia !== null && (!is_string($gia) || !isset(LOC_GIA_SAN_PHAM_CONG_KHAI[$gia]))) {
        throw new LoiXacThuc('Khoảng giá không hợp lệ.', 400);
    }
    $sapXep = $query['sort'] ?? 'name';
    if (!is_string($sapXep) || !isset(SAP_XEP_SAN_PHAM_CONG_KHAI[$sapXep])) {
        throw new LoiXacThuc('Thứ tự sắp xếp không hợp lệ.', 400);
    }
    $trang = docPhanTrangSanPham($query['page'] ?? '1', 'page', 10000);
    $soMucMoiTrang = docPhanTrangSanPham($query['page_size'] ?? '20', 'page_size', 100);
    return danhSachSanPhamCongKhai($categoryId, trim($keyword), $gia, $sapXep, $trang, $soMucMoiTrang);
}
