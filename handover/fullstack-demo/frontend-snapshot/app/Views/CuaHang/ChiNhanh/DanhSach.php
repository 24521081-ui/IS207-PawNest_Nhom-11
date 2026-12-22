<div class="container customer-branches">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Chi nhánh</div>
    <div class="customer-branch-heading">
        <h1>Ghé thăm PawNest</h1>
        <p>Xem địa chỉ, giờ hoạt động và thông tin từng chi nhánh.</p>
    </div>

    <div class="layout">
        <div class="branch-grid">
            <?php foreach ($branches as $index => $name): ?>
                <article class="customer-branch-card">
                    <h2><?= h($name) ?></h2>
                    <p><?= icon('pin') ?> <span><?= h($addresses[$index]) ?></span></p>
                    <p><?= icon('clock') ?> <span>09:00–20:00 · Mỗi ngày</span></p>
                    <button class="btn outline" type="button" onclick="branchModal(<?= (int) $index ?>)" aria-label="Xem thông tin <?= h($name) ?>">Xem thông tin <?= icon('arrow') ?></button>
                </article>
            <?php endforeach; ?>
        </div>

<form id="contact-form" class="panel contact-form">
<h2>Gửi liên hệ</h2>
<p class="hint">hello@pawnest.example · Thông tin mẫu</p>
<label class="field">Họ tên<input required placeholder="Nhập họ tên">
</label>
<label class="field">Email<input type="email" required placeholder="ban@example.com">
</label>
<label class="field">Nội dung<textarea required placeholder="Nhập nội dung cần hỗ trợ">
</textarea>
</label>
<button class="btn wide">Gửi lời nhắn demo</button>
<p class="hint" style="margin:15px 0 0">Biểu mẫu minh họa, chưa gửi email thật.</p>
</form>
</div>
</div>
