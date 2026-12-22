<form class="panel" id="profile-form"><h2>Thông tin cá nhân</h2><div class="two"><label class="field">Họ tên<input name="name" required maxlength="100" autocomplete="name"></label><label class="field">Số điện thoại<input name="phone" type="tel" required pattern="0[0-9]{9}" autocomplete="tel"></label></div><label class="field">Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label><button class="btn" type="submit">Lưu thông tin</button><p class="hint" role="status"></p></form>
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
        <form id="change-password-form">
            <label class="field">Mật khẩu hiện tại<input name="current_password" type="password" required autocomplete="current-password"></label>
            <label class="field">Mật khẩu mới<input name="password" type="password" required minlength="6" autocomplete="new-password"></label>
            <label class="field">Nhập lại mật khẩu mới<input name="password_confirmation" type="password" required autocomplete="new-password"></label>
            <p class="error" role="status"></p>
            <button class="btn" type="submit">Đổi mật khẩu</button>
        </form>
    <?php endif; ?>
</section>
