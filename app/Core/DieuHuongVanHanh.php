<?php
declare(strict_types=1);

return [
    'van-hanh-lich-chi-nhanh' => ['ten' => 'Sổ lịch chi nhánh', 'man' => 'lich-chi-nhanh', 'vaiTro' => ['VT02']],
    'van-hanh-viec-cham-soc' => ['ten' => 'Việc chăm sóc được giao', 'man' => 'viec-cham-soc', 'vaiTro' => ['VT03']],
    'van-hanh-ton-kho' => ['ten' => 'Tồn kho chi nhánh', 'man' => 'ton-kho', 'vaiTro' => ['VT04']],
    'van-hanh-tai-khoan' => ['ten' => 'Quản lý tài khoản', 'man' => 'tai-khoan', 'toanHeThong' => true],
    'van-hanh-nhan-vien' => ['ten' => 'Quản lý nhân viên', 'man' => 'nhan-vien', 'toanHeThong' => false],
    'van-hanh-khach-hang' => ['ten' => 'Quản lý khách hàng', 'man' => 'khach-hang', 'vaiTro' => ['VT02', 'VT05', 'VT06']],
    'van-hanh-chi-nhanh' => ['ten' => 'Quản lý chi nhánh', 'man' => 'chi-nhanh', 'toanHeThong' => false],
    'van-hanh-san-pham' => ['ten' => 'Quản lý sản phẩm', 'man' => 'san-pham', 'toanHeThong' => true],
    'van-hanh-danh-muc' => ['ten' => 'Danh mục sản phẩm', 'man' => 'danh-muc-san-pham', 'toanHeThong' => true, 'thuoc' => 'van-hanh-san-pham'],
    'van-hanh-sku' => ['ten' => 'SKU và giá bán', 'man' => 'sku', 'toanHeThong' => true, 'thuoc' => 'van-hanh-san-pham'],
    'van-hanh-grooming' => ['ten' => 'Quản lý Grooming', 'man' => 'grooming', 'toanHeThong' => false],
    'van-hanh-phong' => ['ten' => 'Quản lý phòng', 'man' => 'phong', 'toanHeThong' => false],
    'van-hanh-loai-phong' => ['ten' => 'Loại phòng', 'man' => 'loai-phong', 'toanHeThong' => false, 'thuoc' => 'van-hanh-phong'],
    'van-hanh-gia-phong' => ['ten' => 'Giá lưu trú theo gói', 'man' => 'gia-phong', 'toanHeThong' => false, 'thuoc' => 'van-hanh-phong'],
];
