<form class="panel" id="profile-form"><h2>Thông tin cá nhân</h2><div class="two"><label class="field">Họ tên<input name="name" required maxlength="100" autocomplete="name"></label><label class="field">Số điện thoại<input name="phone" type="tel" required pattern="0[0-9]{9}" autocomplete="tel"></label></div><label class="field">Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label><button class="btn" type="submit">Lưu thông tin mẫu</button><p class="hint" style="margin:15px 0 0">Thay đổi hồ sơ được lưu trong trình duyệt.</p></form>
<section class="panel">
    <h2>Đổi mật khẩu</h2>
    <?php if (!empty($laBanXemTruoc)): ?>
        <p class="notice">Dữ liệu mẫu · Dùng mật khẩu giả để kiểm tra form.</p>
        <form id="password-preview">
            <label class="field">Mật khẩu hiện tại<input name="current" type="password" required autocomplete="off"></label>
            <label class="field">Mật khẩu mới<input name="next" type="password" required minlength="6" autocomplete="off"></label>
            <label class="field">Nhập lại mật khẩu mới<input name="confirm" type="password" required autocomplete="off"></label>
            <p class="error" id="password-preview-error" role="alert"></p>
            <button class="btn" type="submit">Kiểm tra dữ liệu mẫu</button>
        </form>
    <?php else: ?>
        <p class="notice">Đổi mật khẩu từ trang Tài khoản hiện chưa khả dụng.</p>
        <button class="btn outline" type="button" onclick="logout()">Đăng xuất</button>
    <?php endif; ?>
</section>
