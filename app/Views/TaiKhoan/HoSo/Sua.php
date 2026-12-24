<section class="panel">
    <div class="account-section-head"><h2>Hồ sơ cá nhân</h2><button class="btn outline" id="profile-edit" type="button">Chỉnh sửa</button></div>
    <div class="account-profile-identity">
        <span id="profile-initial" class="account-profile-initial" aria-hidden="true"></span>
        <strong data-profile-name></strong>
    </div>
    <dl id="profile-values" class="account-fields">
        <div><dt>Họ và tên</dt><dd data-profile-value="name"></dd></div>
        <div><dt>Số điện thoại</dt><dd data-profile-value="phone"></dd></div>
        <div><dt>Email</dt><dd data-profile-value="email"></dd></div>
    </dl>
    <form id="profile-form" hidden>
        <div class="account-fields">
            <label class="field">Họ và tên<input name="name" required maxlength="100" autocomplete="name"></label>
            <label class="field">Số điện thoại<input name="phone" type="tel" required pattern="0[0-9]{9}" autocomplete="tel"></label>
            <label class="field">Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label>
        </div>
        <div class="button-row">
            <button class="btn outline" id="profile-cancel" type="button">Hủy</button>
            <button class="btn" type="submit">Lưu thay đổi</button>
        </div>
        <p class="hint" role="status"></p>
    </form>
    <p id="profile-saved" role="status"></p>
</section>
<section class="panel account-security">
        <h2>Bảo mật tài khoản</h2>
    <p>Để đổi mật khẩu, nhập mật khẩu hiện tại và xác nhận mật khẩu mới.</p>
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
            <button class="btn" type="submit">Cập nhật mật khẩu</button>
        </form>
    <?php endif; ?>
</section>
