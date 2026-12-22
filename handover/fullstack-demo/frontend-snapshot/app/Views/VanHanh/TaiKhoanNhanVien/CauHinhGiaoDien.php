<?php
// Trường hiển thị dùng chung. Mã chi nhánh và tài khoản đến từ màn gọi.
return static function (array $chiNhanh, array $taiKhoan): array {
    $field = static fn (string $label, string $type = 'text', array $options = []) => compact('label', 'type', 'options');
    return [
        'title' => 'Quản lý nhân viên',
        'fields' => [
            'name' => $field('Tên'),
            'phone' => $field('Điện thoại', 'tel'),
            'role' => $field('Vai trò', 'select', [
                'VT02' => 'Lễ tân', 'VT03' => 'Chăm sóc', 'VT04' => 'Kho', 'VT05' => 'Quản lý chi nhánh',
            ]),
            'branch' => $field('Chi nhánh', 'select', $chiNhanh),
            'account' => $field('Tài khoản liên kết', 'select', $taiKhoan),
            'status' => $field('Trạng thái', 'select', ['active' => 'Đang hoạt động', 'inactive' => 'Ngừng hoạt động']),
        ],
        'columns' => ['name', 'phone', 'role', 'branch', 'status'],
        'filters' => ['branch', 'role', 'status'],
    ];
};
