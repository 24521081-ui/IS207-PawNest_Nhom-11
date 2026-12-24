<?php
/**
 * Mục đích: Hiển thị danh sách địa chỉ nhận hàng cá nhân và lựa chọn địa chỉ mặc định.
 * Người dùng: Khách hàng đã đăng nhập, chỉ dữ liệu thuộc tài khoản của mình.
 * Liên quan: app/Views/layouts/KhungTaiKhoan.php; app/Views/TaiKhoan/DiaChi/Them.php; app/Views/CuaHang/DatHang/Forms.php; public/js/TaiKhoan.js.
 */
?>
<section class="panel">
    <div class="account-section-head"><h2>Sổ địa chỉ</h2><button class="btn" type="button" id="address-add">+ Thêm địa chỉ</button></div>
    <p class="hint" id="address-status" role="status"></p>
    <div id="address-list"></div>
</section>
