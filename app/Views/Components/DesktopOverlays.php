<dialog class="desktop-drawer" id="desktop-profile" aria-labelledby="desktop-profile-title">
    <header>
        <h2 id="desktop-profile-title">Thông tin tài khoản</h2>
        <button type="button" class="desktop-icon-button" data-desktop-close aria-label="Đóng thông tin tài khoản" autofocus><?= desktopIcon('close') ?></button>
    </header>
    <div class="desktop-drawer-body">
        <span class="desktop-avatar" aria-hidden="true"><?= h($initials) ?></span>
        <h3><?= h($staffName) ?></h3>
        <dl>
            <?php foreach (['Vai trò' => $roleTitle, 'Mã nhân viên' => $user['Ma_NV'] ?? '', 'Chi nhánh' => $branchName,
                'Số điện thoại' => $staffProfile['phone'] ?? '', 'Email' => $staffProfile['email'] ?? ''] as $label => $value): ?>
                <?php if ($value !== ''): ?><dt><?= h($label) ?></dt><dd><?= h($value) ?></dd><?php endif; ?>
            <?php endforeach; ?>
        </dl>
    </div>
</dialog>
<?php if (empty($adminPreview)): ?>
    <dialog class="desktop-confirmation" id="desktop-logout" aria-labelledby="desktop-logout-title" aria-describedby="desktop-logout-message">
        <h2 id="desktop-logout-title">Đăng xuất</h2>
        <p id="desktop-logout-message">Bạn có muốn đăng xuất khỏi PawNest?</p>
        <p data-desktop-logout-error role="alert" hidden></p>
        <div class="desktop-confirmation-actions">
            <button type="button" class="desktop-button" data-desktop-close autofocus>Quay lại</button>
            <button type="button" class="desktop-button desktop-primary-button" data-desktop-logout>Đăng xuất</button>
        </div>
    </dialog>
<?php endif; ?>
<div hidden data-desktop-event-icons>
    <?php foreach (['calendar','receive','handover','check','payment','alert','orders','search','filter','close','left'] as $name): ?>
        <template data-icon="<?= h($name) ?>"><?= desktopIcon($name) ?></template>
    <?php endforeach; ?>
</div>
