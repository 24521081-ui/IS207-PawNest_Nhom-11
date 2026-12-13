<?php
/**
 * Mục đích: Hiển thị danh sách địa chỉ nhận hàng cá nhân và lựa chọn địa chỉ mặc định.
 * Người dùng: Khách hàng đã đăng nhập, chỉ dữ liệu thuộc tài khoản của mình.
 * Liên quan: app/Views/layouts/KhungTaiKhoan.php; app/Views/TaiKhoan/DiaChi/Them.php; app/Views/CuaHang/DatHang/Forms.php; public/js/TaiKhoan.js.
 * Hiện trạng: Sườn giao diện, chưa có nội dung hoặc xử lý nghiệp vụ.
 */
?>
<section class="panel">
    <div class="row"><h2>Sổ địa chỉ</h2><button class="btn" type="button" id="address-add">Thêm địa chỉ</button></div>
    <p class="notice">Dữ liệu mẫu · Thay đổi chỉ được lưu trong trình duyệt.</p>
    <div id="address-list"></div>
</section>
