<?php
// Dữ liệu tổng hợp, chỉ dùng bởi xem-truoc-fe.php.
$branches = ['CN01' => 'PawNest Thảo Điền', 'CN02' => 'PawNest Phú Nhuận'];
$roles = ['VT01' => 'Khách hàng', 'VT02' => 'Lễ tân', 'VT03' => 'Chăm sóc', 'VT04' => 'Kho', 'VT05' => 'Quản lý chi nhánh', 'VT06' => 'Tổng quản lý'];
$field = static fn ($label, $type = 'text', $options = []) => compact('label', 'type', 'options');
$status = $field('Trạng thái', 'select', ['active' => 'Đang hoạt động', 'inactive' => 'Ngừng hoạt động']);
$name = $field('Tên');
$branch = $field('Chi nhánh', 'select', $branches);
$price = $field('Giá (₫)', 'number');
$memo = $field('Mô tả', 'textarea');
$nhanVien = require __DIR__ . '/TaiKhoanNhanVien/CauHinhGiaoDien.php';

return [
    'tai-khoan' => ['title' => 'Quản lý tài khoản', 'fields' => ['name' => $name, 'email' => $field('Email', 'email'), 'role' => $field('Vai trò', 'select', $roles), 'status' => $status], 'columns' => ['name','email','role','status'], 'filters' => ['role','status'], 'rows' => [
        ['id'=>'TK-01','name'=>'Tài khoản lễ tân mẫu','email'=>'le-tan@example.invalid','role'=>'VT02','status'=>'active'],
        ['id'=>'TK-02','name'=>'Tài khoản chăm sóc mẫu','email'=>'cham-soc@example.invalid','role'=>'VT03','status'=>'active'],
    ], 'unique' => 'email', 'toggle' => ['Khóa', 'Mở khóa']],
    'nhan-vien' => $nhanVien($branches, ['TK-01'=>'TK-01 · Lễ tân','TK-02'=>'TK-02 · Chăm sóc']) + ['rows'=>[
        ['id'=>'NV-01','name'=>'Nhân viên lễ tân mẫu','phone'=>'0900000001','role'=>'VT02','branch'=>'CN01','account'=>'TK-01','status'=>'active'],
        ['id'=>'NV-02','name'=>'Nhân viên chăm sóc mẫu','phone'=>'0900000002','role'=>'VT03','branch'=>'CN02','account'=>'TK-02','status'=>'active'],
    ], 'unique'=>'account', 'toggle'=>['Ngừng hoạt động','Mở lại']],
    'khach-hang' => ['title'=>'Quản lý khách hàng','fields'=>['name'=>$name,'email'=>$field('Email','email'),'phone'=>$field('Điện thoại','tel')], 'columns'=>['name','email','phone'], 'filters'=>[], 'readOnly'=>['email'], 'noCreate'=>true, 'rows'=>[
        ['id'=>'KH-01','name'=>'Khách hàng mẫu A','email'=>'kh-a@example.invalid','phone'=>'0900000003','detail'=>'Địa chỉ: Đường Demo, Thảo Điền · Thú cưng: Mít (chó)'],
        ['id'=>'KH-02','name'=>'Khách hàng mẫu B','email'=>'kh-b@example.invalid','phone'=>'0900000004','detail'=>'Địa chỉ: Đường Demo, Phú Nhuận · Thú cưng: Mun (mèo)'],
        ['id'=>'KH-03','name'=>'Khách hàng mẫu C','email'=>'kh-c@example.invalid','phone'=>'0900000005','detail'=>'Chưa có địa chỉ hoặc thú cưng.'],
        ['id'=>'KH-04','name'=>'Khách hàng mẫu D','email'=>'kh-d@example.invalid','phone'=>'0900000006','detail'=>'Thú cưng: Bơ (mèo).'],
        ['id'=>'KH-05','name'=>'Khách hàng mẫu E','email'=>'kh-e@example.invalid','phone'=>'0900000007','detail'=>'Chưa có địa chỉ hoặc thú cưng.'],
        ['id'=>'KH-06','name'=>'Khách hàng mẫu F','email'=>'kh-f@example.invalid','phone'=>'0900000008','detail'=>'Chưa có địa chỉ hoặc thú cưng.'],
    ]],
    'chi-nhanh' => ['title'=>'Quản lý chi nhánh','fields'=>['name'=>$name,'address'=>$field('Địa chỉ'),'phone'=>$field('Liên hệ','tel'),'stock'=>$field('Kho liên kết'),'status'=>$status],'columns'=>['name','address','phone','status'],'filters'=>['status'],'rows'=>[
        ['id'=>'CN01','name'=>$branches['CN01'],'address'=>'101 Đường Demo','phone'=>'0900000001','stock'=>'K01 · Kho Thảo Điền','status'=>'active'],
        ['id'=>'CN02','name'=>$branches['CN02'],'address'=>'102 Đường Demo','phone'=>'0900000002','stock'=>'K02 · Kho Phú Nhuận','status'=>'active'],
    ],'toggle'=>['Ngừng hoạt động','Mở lại']],
    'san-pham' => ['title'=>'Quản lý sản phẩm','fields'=>['name'=>$name,'category'=>$field('Danh mục','select',['food'=>'Thức ăn','accessory'=>'Phụ kiện']),'image'=>$field('Ảnh mẫu','select',['food-dog.jpg'=>'Thức ăn cho chó','collar.jpg'=>'Vòng cổ']),'note'=>$memo,'skuPrice'=>$field('Giá SKU từ (₫)'),'status'=>$status],'columns'=>['image','name','category','skuPrice','status'],'filters'=>['category','status'],'related'=>['sku'=>'Quản lý SKU và giá'],'rows'=>[
        ['id'=>'SP-01','name'=>'Hạt cho chó','category'=>'food','image'=>'food-dog.jpg','note'=>'Sản phẩm mẫu có hai SKU.','status'=>'active'],
        ['id'=>'SP-02','name'=>'Vòng cổ','category'=>'accessory','image'=>'collar.jpg','note'=>'Phụ kiện mẫu.','status'=>'active'],
    ],'toggle'=>['Ngừng bán','Mở bán']],
    'sku' => ['title'=>'SKU và giá bán','fields'=>['product'=>$field('Sản phẩm','select',['SP-01'=>'SP-01 · Hạt cho chó','SP-02'=>'SP-02 · Vòng cổ']),'name'=>$field('Phân loại'),'price'=>$price,'status'=>$status],'columns'=>['product','name','price','status'],'filters'=>['product','status'],'related'=>['san-pham'=>'Danh sách sản phẩm'],'rows'=>[
        ['id'=>'SKU-01','product'=>'SP-01','name'=>'800 g','price'=>105000,'status'=>'active'],
        ['id'=>'SKU-02','product'=>'SP-01','name'=>'2 kg','price'=>155000,'status'=>'active'],
    ],'toggle'=>['Ngừng bán','Mở bán']],
    'grooming' => ['title'=>'Quản lý Grooming','fields'=>['name'=>$name,'category'=>$field('Danh mục','select',['bath'=>'Tắm và vệ sinh','cut'=>'Cắt tỉa']),'price'=>$price,'duration'=>$field('Thời lượng (phút)','positive'),'branch'=>$branch,'note'=>$memo,'status'=>$status],'columns'=>['name','category','price','branch','status'],'filters'=>['branch','category','status'],'rows'=>[
        ['id'=>'DV-01','name'=>'Tắm và vệ sinh','category'=>'bath','price'=>180000,'duration'=>60,'branch'=>'CN01','note'=>'Dịch vụ mẫu.','status'=>'active'],
        ['id'=>'DV-02','name'=>'Tắm và cắt tỉa','category'=>'cut','price'=>350000,'duration'=>90,'branch'=>'CN02','note'=>'Dịch vụ mẫu.','status'=>'active'],
    ],'toggle'=>['Ngừng cung cấp','Mở lại']],
    'phong' => ['title'=>'Quản lý phòng','fields'=>['name'=>$name,'branch'=>$branch,'type'=>$field('Loại phòng','select',['LP01'=>'Cozy','LP02'=>'Nest']),'status'=>$status],'columns'=>['name','branch','type','status'],'filters'=>['branch','type','status'],'related'=>['loai-phong'=>'Loại phòng','gia-phong'=>'Bảng giá gói'],'rows'=>[
        ['id'=>'P-01','name'=>'Cozy 01','branch'=>'CN01','type'=>'LP01','status'=>'active'],
        ['id'=>'P-02','name'=>'Nest 01','branch'=>'CN02','type'=>'LP02','status'=>'inactive'],
    ],'toggle'=>['Ngừng sử dụng','Mở lại']],
    'loai-phong' => ['title'=>'Loại phòng','fields'=>['name'=>$name,'capacity'=>$field('Sức chứa tối đa','positive'),'weight'=>$field('Cân nặng tối đa mỗi bé (kg)','decimal'),'total'=>$field('Tổng cân nặng tối đa (kg)','decimal')],'columns'=>['name','capacity','weight','total'],'filters'=>[],'related'=>['phong'=>'Danh sách phòng','gia-phong'=>'Bảng giá gói'],'rows'=>[
        ['id'=>'LP01','name'=>'Cozy','capacity'=>1,'weight'=>5,'total'=>5], ['id'=>'LP02','name'=>'Nest','capacity'=>2,'weight'=>15,'total'=>20],
    ]],
    'gia-phong' => ['title'=>'Bảng giá lưu trú theo gói','fields'=>['name'=>$field('Tên gói'),'type'=>$field('Loại phòng','select',['LP01'=>'Cozy','LP02'=>'Nest']),'hours'=>$field('Số giờ','positive'),'price'=>$price],'columns'=>['name','type','hours','price'],'filters'=>['type'],'related'=>['phong'=>'Danh sách phòng','loai-phong'=>'Loại phòng'],'rows'=>[
        ['id'=>'BG-01','name'=>'1 ngày','type'=>'LP01','hours'=>24,'price'=>250000], ['id'=>'BG-02','name'=>'3 ngày','type'=>'LP02','hours'=>72,'price'=>920000],
    ]],
];
