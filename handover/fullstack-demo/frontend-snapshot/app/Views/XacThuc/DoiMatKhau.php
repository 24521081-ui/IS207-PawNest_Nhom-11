<?php $datLai = $trang === 'dat-lai-mat-khau'; ?>
<div class="container section">
    <form class="panel" id="recovery-form" data-action="<?= h($trang) ?>">
        <h2><?= $datLai ? 'Đặt lại mật khẩu' : 'Quên mật khẩu' ?></h2>
        <?php if ($datLai): ?>
            <label class="field">Mật khẩu mới<input name="password" type="password" required minlength="6" autocomplete="new-password"></label>
            <label class="field">Nhập lại mật khẩu<input name="password_confirmation" type="password" required autocomplete="new-password"></label>
        <?php else: ?>
            <label class="field">Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label>
        <?php endif; ?>
        <p role="status"></p>
        <button class="btn" type="submit"><?= $datLai ? 'Lưu mật khẩu' : 'Gửi liên kết đặt lại' ?></button>
        <a class="btn outline" href="<?= h(url('dang-nhap')) ?>">Quay lại đăng nhập</a>
    </form>
</div>
