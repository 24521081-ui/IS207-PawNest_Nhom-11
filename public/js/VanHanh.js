'use strict';

const vhRole = document.querySelector('[data-vh-role]');
vhRole?.addEventListener('change', () => vhRole.form.requestSubmit());
const vhMenu = document.querySelector('#vh-menu-toggle');
const vhSidebar = document.querySelector('#vh-sidebar');
vhMenu?.addEventListener('click', () => {
    vhSidebar.classList.toggle('is-toggled');
    vhMenu.setAttribute('aria-expanded', String(getComputedStyle(vhSidebar).display !== 'none'));
});
function syncPreviewMenu() {
    vhMenu?.setAttribute('aria-expanded', String(getComputedStyle(vhSidebar).display !== 'none'));
}
syncPreviewMenu();
window.addEventListener('resize', syncPreviewMenu);

const vhConfig = document.querySelector('#vh-data');
if (vhConfig) {
    const { screen, role, preview, config, lookups, skuRows } = JSON.parse(vhConfig.textContent);
    const key = 'pawnest-van-hanh-preview-' + screen;
    const get = id => document.getElementById(id);
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
    const fields = Object.entries(config.fields).filter(([name]) => name !== 'skuPrice');
    const modalBox = get('vh-dialog');
    const form = get('vh-form');
    const search = get('vh-search');
    const filters = [...document.querySelectorAll('[data-vh-filter]')];
    const branchOnly = preview && role === 'VT05' && !!config.fields.branch;
    const canSee = row => !branchOnly || row.branch === 'CN01';
    function storedRows(screenKey, fallback) {
        if (!preview) return fallback;
        try {
            const stored = JSON.parse(localStorage.getItem('pawnest-van-hanh-preview-' + screenKey));
            return Array.isArray(stored) ? stored : fallback;
        } catch { return fallback; }
    }
    let rows = storedRows(screen, config.rows);
    const skus = storedRows('sku', skuRows);
    for (const [name, lookup] of Object.entries(lookups)) {
        const options = storedRows(lookup.screen, lookup.rows).filter(row => name !== 'branch' || !branchOnly || row.id === 'CN01');
        config.fields[name].options = Object.fromEntries(options.map(row => [row.id, row.name]));
        const select = filters.find(filter => filter.dataset.vhFilter === name);
        if (select) select.replaceChildren(new Option('Tất cả', ''), ...options.map(row => new Option(row.name, row.id)));
    }
    let page = 0;
    let editing = null;
    let action = null;
    let toastTimer;
    const pageSize = 5;

    function valueText(name, value) {
        return config.fields[name]?.options?.[value] || value || (value === 0 ? '0' : '—');
    }

    function tableValue(name, row) {
        if (name === 'status') return `<span class="vh-badge" data-status="${escape(row.status)}">${escape(valueText(name, row[name]))}</span>`;
        if (name === 'price') return row[name] === null ? '—' : `${new Intl.NumberFormat('vi-VN').format(row[name])} ₫`;
        if (name === 'skuPrice') {
            const prices = skus.filter(sku => sku.product === row.id && sku.status === 'active').map(sku => Number(sku.price));
            return prices.length ? new Intl.NumberFormat('vi-VN').format(Math.min(...prices)) + ' ₫' : 'Chưa có SKU đang bán';
        }
        if (name === 'image') return `<img src="tainguyen/images/products/${escape(row.image)}" width="36" height="36" alt="">`;
        return escape(valueText(name, row[name]));
    }

    function renderRows() {
        const query = search.value.trim().toLocaleLowerCase('vi');
        const matches = rows.filter(row => canSee(row) &&
            filters.every(select => !select.value || select.value === row[select.dataset.vhFilter]) &&
            [row.id, ...fields.map(([name]) => valueText(name, row[name]))].join(' ').toLocaleLowerCase('vi').includes(query));
        const pages = Math.max(1, Math.ceil(matches.length / pageSize));
        page = Math.min(page, pages - 1);
        get('vh-records').innerHTML = matches.slice(page * pageSize, (page + 1) * pageSize).map(row => `
            <tr><th scope="row" title="${escape(row.id)}">${escape(['khach-hang','nhan-vien'].includes(screen)&&typeof P!=='undefined'?P.shortCode(row.id):row.id)}</th>${config.columns.map(name => `<td data-label="${escape(config.fields[name].label)}">${tableValue(name, row)}</td>`).join('')}
            <td class="vh-actions">${config.detailUrl
                ? `<a class="btn outline sm" href="${escape(config.detailUrl)}&amp;khach=${encodeURIComponent(row.id)}#chi-tiet-khach">Chi tiết</a>`
                : `<button class="btn outline sm" type="button" data-action="detail" data-id="${escape(row.id)}">Chi tiết</button>`}
            ${preview ? `<button class="btn outline sm" type="button" data-action="edit" data-id="${escape(row.id)}">Sửa</button>` : ''}
            ${config.liveEditor ? `<button class="btn outline sm" type="button" data-live-record="${escape(row.id)}">Thao tác</button>` : ''}
            ${preview && config.toggle ? `<button class="btn outline sm vh-danger" type="button" data-action="toggle" data-id="${escape(row.id)}">${escape(config.toggle[row.status === 'active' ? 0 : 1])}</button>` : ''}
            </td></tr>`).join('') || `<tr><td colspan="${config.columns.length + 2}">Không có mục phù hợp.</td></tr>`;
        get('vh-count').textContent = `${matches.length} mục · Trang ${page + 1}/${pages}`;
        get('vh-prev').disabled = page === 0;
        get('vh-next').disabled = page + 1 >= pages;
    }

    function fieldInput(name, field, row) {
        const value = row?.[name] ?? '';
        const label = `<label class="field" for="vh-field-${name}">${escape(field.label)}`;
        const immutable = config.readOnly?.includes(name) ? ' readonly' : '';
        const attrs = `id="vh-field-${name}" name="${name}" required${immutable}`;
        if (field.type === 'select') {
            const options = Object.entries(field.options).filter(([key]) => !branchOnly || name !== 'branch' || key === 'CN01');
            return `${label}<select ${attrs}>${options.map(([key, text]) => `<option value="${escape(key)}"${key === value ? ' selected' : ''}>${escape(text)}</option>`).join('')}</select></label>`;
        }
        if (field.type === 'textarea') return `${label}<textarea ${attrs} maxlength="300">${escape(value)}</textarea></label>`;
        const types = { positive:'number', decimal:'number' };
        const bounds = { number:' min="0" max="1000000000"', positive:' min="1" max="10000"', decimal:' min=".1" max="1000" step=".1"', tel:' pattern="0[0-9]{9}"' };
        return `${label}<input ${attrs} type="${types[field.type] || field.type}"${bounds[field.type] || ' maxlength="150"'} value="${escape(value)}"></label>`;
    }

    function openModal(mode, row = null) {
        action = mode;
        editing = row;
        get('vh-error').textContent = '';
        const toggle = mode === 'toggle';
        const details = mode === 'detail';
        get('vh-dialog-title').textContent = toggle ? config.toggle[row.status === 'active' ? 0 : 1] + '?' : details ? 'Chi tiết ' + row.id : row ? 'Chỉnh sửa ' + row.id : 'Thêm mục mới';
        if (!preview && config.liveEditor) get('vh-save').hidden = true;
        if (preview) {
            get('vh-save').textContent = toggle ? 'Xác nhận' : 'Lưu mẫu';
            get('vh-save').hidden = details;
            get('vh-save').classList.toggle('vh-danger', toggle);
        }
        get('vh-fields').innerHTML = toggle
            ? `<p>${escape(row.name)} · ${escape(row.id)}</p>`
            : details
                ? `<dl class="vh-detail">${fields.map(([name, field]) => `<dt>${escape(field.label)}</dt><dd>${tableValue(name, row)}</dd>`).join('')}</dl>${row.detail ? `<p>${escape(row.detail)}</p>` : ''}`
                : `${row ? '' : '<label class="field">Mã<input name="id" required maxlength="20" pattern="[A-Za-z0-9\\-]+"></label>'}${fields.map(([name, field]) => fieldInput(name, field, row)).join('')}`;
        modalBox.showModal();
    }

    function saveRows(next, message) {
        try { localStorage.setItem(key, JSON.stringify(next)); }
        catch { get('vh-error').textContent = 'Trình duyệt chưa lưu được dữ liệu mẫu.'; return; }
        rows = next;
        modalBox.close();
        renderRows();
        const toast = get('toast');
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!preview) return;
        if (action === 'detail' || (editing && !canSee(editing))) return;
        if (action === 'toggle') {
            saveRows(rows.map(row => row === editing ? { ...row, status: row.status === 'active' ? 'inactive' : 'active' } : row), 'Đã đổi trạng thái trong bản mẫu.');
            return;
        }
        const values = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, value.trim()]));
        const record = { ...editing, ...values, id: editing?.id ?? values.id };
        const duplicate = rows.some(row => row !== editing && (row.id.toLowerCase() === record.id.toLowerCase() ||
            (config.unique && String(row[config.unique]).toLowerCase() === String(record[config.unique]).toLowerCase())));
        const badWeight = screen === 'loai-phong' && Number(record.total) < Number(record.weight);
        if (Object.values(values).includes('') || duplicate || !canSee(record) || badWeight) {
            get('vh-error').textContent = duplicate ? 'Mã hoặc giá trị liên kết đã tồn tại.' : badWeight
                ? 'Tổng cân nặng tối đa phải từ mức cân nặng tối đa của một bé.' : 'Kiểm tra dữ liệu bắt buộc và phạm vi chi nhánh.';
            return;
        }
        saveRows(editing ? rows.map(row => row === editing ? record : row) : [...rows, record], 'Đã lưu vào bản mẫu.');
    });
    get('vh-add')?.addEventListener('click', () => openModal('new'));
    get('vh-cancel').addEventListener('click', () => modalBox.close());
    modalBox.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        modalBox.close();
    });
    get('vh-records').addEventListener('click', event => {
        const button = event.target.closest('[data-action]');
        const record = rows.find(row => row.id === button?.dataset.id);
        if (record && canSee(record) && (preview || button.dataset.action === 'detail')) openModal(button.dataset.action, record);
    });
    search.addEventListener('input', () => { page = 0; renderRows(); });
    filters.forEach(input => input.addEventListener('change', () => { page = 0; renderRows(); }));
    get('vh-prev')?.addEventListener('click', () => { page--; renderRows(); });
    get('vh-next')?.addEventListener('click', () => { page++; renderRows(); });
    renderRows();
}
