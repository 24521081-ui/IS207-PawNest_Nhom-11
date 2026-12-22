<section class="vh-card">
    <form class="vh-toolbar" id="vh-search-form">
        <label class="field">Tìm trong danh sách<input id="vh-search" type="search" autocomplete="off" maxlength="254" value="<?= h($screenData['serverQuery']['q'] ?? '') ?>"></label>
        <?php foreach ($screenData['filters'] as $key): ?>
            <label class="field"><?= h($screenData['fields'][$key]['label']) ?>
                <select data-vh-filter="<?= h($key) ?>">
                    <option value="">Tất cả</option>
                    <?php foreach ($screenData['fields'][$key]['options'] as $value => $label): ?>
                        <?php if ($laBanXemTruoc && $role === 'VT05' && $key === 'branch' && $value !== 'CN01') continue; ?>
                        <option value="<?= h($value) ?>"<?= ($screenData['serverQuery'][$key] ?? null) === $value ? ' selected' : '' ?>><?= h($label) ?></option>
                    <?php endforeach; ?>
                </select>
            </label>
        <?php endforeach; ?>
        <?php if (isset($screenData['serverPage'])): ?><button class="btn outline" type="submit">Tìm</button><?php endif; ?>
        <?php if (!$laBanXemTruoc && $screen === 'tai-khoan'): ?>
            <a class="btn" href="<?= h(url('van-hanh-nhan-vien', ['tao' => '1'])) ?>">Thêm tài khoản nhân viên</a>
        <?php endif; ?>
        <?php if (empty($screenData['noCreate']) && ($laBanXemTruoc || !empty($screenData['liveEditor']))): ?>
            <button class="btn" type="button" id="<?= $laBanXemTruoc ? 'vh-add' : 'vh-live-add' ?>">Thêm mới</button>
        <?php endif; ?>
    </form>
    <?php if (!empty($screenData['related'])): ?>
        <div class="button-row vh-related">
            <?php foreach ($screenData['related'] as $key => $text): ?>
                <a class="btn outline sm" href="<?= h($laBanXemTruoc ? xemTruoc($key, $role) : url($key)) ?>"><?= h($text) ?></a>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
    <div class="vh-table-scroll" tabindex="0" role="region" aria-label="<?= h($pageTitle) ?>">
        <table class="vh-table" role="table">
            <thead><tr><th scope="col">Mã</th>
                <?php foreach ($screenData['columns'] as $key): ?><th scope="col"><?= h($screenData['fields'][$key]['label']) ?></th><?php endforeach; ?>
                <th scope="col">Thao tác</th>
            </tr></thead>
            <tbody id="vh-records"></tbody>
        </table>
    </div>
    <div class="vh-pagination">
        <span id="vh-count" role="status"></span>
        <button type="button" class="btn outline sm" id="vh-prev">Trang trước</button>
        <button type="button" class="btn outline sm" id="vh-next">Trang sau</button>
    </div>
</section>
<dialog id="vh-dialog" aria-labelledby="vh-dialog-title">
    <form id="vh-form">
        <h2 id="vh-dialog-title"></h2>
        <div id="vh-fields"></div>
        <p class="error" id="vh-error" role="alert"></p>
        <div class="button-row">
            <button type="button" class="btn outline" id="vh-cancel"<?= $laBanXemTruoc ? '' : ' autofocus' ?>>Đóng</button>
            <?php if ($laBanXemTruoc || !empty($screenData['liveEditor'])): ?>
                <button type="submit" class="btn" id="vh-save"<?= $laBanXemTruoc ? '' : ' hidden' ?>><?= $laBanXemTruoc ? 'Lưu mẫu' : 'Lưu' ?></button>
            <?php endif; ?>
        </div>
    </form>
</dialog>
<script id="vh-data" type="application/json"><?= json_encode(['screen'=>$screen,'role'=>$role,'preview'=>$laBanXemTruoc,'config'=>$screenData,'lookups'=>$lookupRows,'skuRows'=>$skuRows], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>

