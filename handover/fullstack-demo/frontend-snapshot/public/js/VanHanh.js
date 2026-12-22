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
    const receptionCustomers = !preview && role === 'VT02' && screen === 'khach-hang';
    if (receptionCustomers) search.closest('.vh-card').classList.add('reception-customers');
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
    const serverPage = config.serverPage;
    let page = serverPage ? serverPage.page - 1 : 0;
    let editing = null;
    let action = null;
    let toastTimer;

    function valueText(name, value) {
        return config.fields[name]?.options?.[value] || value || (value === 0 ? '0' : '—');
    }

    const sharedTable = typeof P !== 'undefined' && P.tableRank;
    function tableValue(name, row) {
        if (sharedTable && ['created','start','date'].includes(name)) return P.tableTime(row[name]);
        if (sharedTable && ['status','work','offering'].includes(name)) return P.tableBadge(valueText(name,row[name]) || '—');
        if (receptionCustomers && name === 'pets') {
            // DocVanHanh ghép "Tên (Mã), Tên (Mã)". Giữ nguyên row.pets cho tìm kiếm.
            const names = (row.pets || '').split(/ \([^()]+\)(?:, |$)/).filter(Boolean);
            return escape(names.join(', ') || '—');
        }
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
        const matches = serverPage ? rows : rows.filter(row => canSee(row) &&
            filters.every(select => !select.value || select.value === row[select.dataset.vhFilter]) &&
            [row.id, ...fields.map(([name]) => valueText(name, row[name]))].join(' ').toLocaleLowerCase('vi').includes(query));
        if (!serverPage && sharedTable && config.columns.includes('status')) {
            const priority = row => ({rank:P.tableRank(row.status),due:row.start || row.created});
            matches.sort((a,b)=>P.compareTasks(priority(a),priority(b)));
        }
        const pages = Math.max(1, serverPage?.total_pages ?? Math.ceil(matches.length / pageSize));
        if (!serverPage) page = Math.min(page, pages - 1);
        const visible = serverPage ? matches : matches.slice(page * pageSize, (page + 1) * pageSize);
        get('vh-records').innerHTML = visible.map(row => `
            <tr><th scope="row" title="${escape(row.id)}">${escape(['khach-hang','nhan-vien'].includes(screen)&&typeof P!=='undefined'?P.shortCode(row.id):row.id)}</th>${config.columns.map(name => `<td data-label="${escape(config.fields[name].label)}">${tableValue(name, row)}</td>`).join('')}
            <td class="vh-actions">${config.liveEditor
                ? `<button class="btn outline sm" type="button" data-live-record="${escape(row.id)}" aria-haspopup="dialog" aria-controls="vh-dialog">Chi tiết</button>`
                : `<button class="btn outline sm" type="button" data-action="detail" data-id="${escape(row.id)}">Chi tiết</button>`}
            ${preview ? `<button class="btn outline sm" type="button" data-action="edit" data-id="${escape(row.id)}">Sửa</button>` : ''}
            ${config.liveEditor && !receptionCustomers ? `<button class="btn outline sm" type="button" data-live-record="${escape(row.id)}">Thao tác</button>` : ''}
            ${preview && config.toggle ? `<button class="btn outline sm vh-danger" type="button" data-action="toggle" data-id="${escape(row.id)}">${escape(config.toggle[row.status === 'active' ? 0 : 1])}</button>` : ''}
            </td></tr>`).join('') || `<tr><td colspan="${config.columns.length + 2}">Không có mục phù hợp.</td></tr>`;
        get('vh-count').textContent = `${serverPage?.total_items ?? matches.length} mục · Trang ${page + 1}/${pages}`;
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
            : details ? ChiTiet.fields(fields.map(([key,field]) => [field.label,valueText(key,row[key])]))
                + (row.detail ? `<p>${escape(row.detail)}</p>` : '')
                : `${row ? '' : '<label class="field">Mã<input name="id" required maxlength="20" pattern="[A-Za-z0-9\\-]+"></label>'}${fields.map(([name, field]) => fieldInput(name, field, row)).join('')}`;
        if (details) {
            ChiTiet.attach(modalBox, get('vh-dialog-title').textContent);
            get('vh-dialog-title').hidden = true;
            modalBox.addEventListener('close', () => {
                modalBox.querySelector('.ct-head').remove();
                modalBox.classList.remove('ct-panel');
                get('vh-dialog-title').hidden = false;
            }, {once:true});
        }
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
    function refreshRows(id) {
        const table = get('vh-records').closest('.vh-table-scroll');
        const {scrollTop,scrollLeft} = table;
        renderRows();
        table.scrollTo(scrollLeft,scrollTop);
        const buttons = get('vh-records').querySelectorAll('[data-live-record]');
        (Array.from(buttons).find(button => button.dataset.liveRecord === id) || search).focus({preventScroll:true});
    }
    modalBox.addEventListener('records-saved', ({detail}) => {
        rows = detail.rows;
        refreshRows(detail.id);
    });
    if (receptionCustomers) {
        modalBox.addEventListener('customer-saved', ({detail}) => {
            const row = rows.find(item => item.id === detail.Ma_KH);
            if (!row) return;
            row.name = detail.Ho_Ten;
            row.phone = detail.SDT;
            refreshRows(row.id);
        });
    }
    get('vh-cancel').addEventListener('click', () => { if (!modalBox.matches('.ct-panel[aria-busy=true]')) modalBox.close(); });
    modalBox.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        if (!modalBox.matches('.ct-panel[aria-busy=true]')) modalBox.close();
    });
    get('vh-records').addEventListener('click', async event => {
        const button = event.target.closest('[data-action]');
        const record = rows.find(row => row.id === button?.dataset.id);
        if (!record || !canSee(record) || (!preview && button.dataset.action !== 'detail')) return;
        openModal(button.dataset.action, record);
        if (screen !== 'tai-khoan' || preview) return;
        try {
            const { data } = await P.api('api/xac-thuc.php?' + new URLSearchParams({ action: 'chi-tiet-tai-khoan', id: record.id }));
            if (!modalBox.open || editing !== record) return;
            const safeRow = { name: data.Ho_Ten, email: data.Email, phone: data.SDT, role: data.Ma_VT, status: data.Trang_Thai };
            get('vh-fields').innerHTML = `<dl class="vh-detail">${fields.map(([name, field]) => `<dt>${escape(field.label)}</dt><dd>${tableValue(name, safeRow)}</dd>`).join('')}</dl>`;
            const target = data.Ma_VT === 'VT01' && data.Ma_KH ? ['van-hanh-khach-hang', data.Ma_KH]
                : ['VT02', 'VT03', 'VT04', 'VT05'].includes(data.Ma_VT) && data.Ma_NV ? ['van-hanh-nhan-vien', data.Ma_NV] : null;
            if (target) {
                const link = document.createElement('a');
                link.className = 'btn outline sm';
                link.href = P.url(target[0], { 'thao-tac': target[1] });
                link.textContent = 'Quản lý tài khoản';
                get('vh-fields').append(link);
            }
        } catch (error) {
            if (error.status === 401) P.profileError(error);
            if (modalBox.open && editing === record) get('vh-error').textContent = error.message;
        }
    });
    function openPage(next) {
        if (!serverPage) {
            page = next;
            renderRows();
            return;
        }
        const url = new URL(location.href);
        url.hash = '';
        url.searchParams.delete('khach');
        url.searchParams.delete('thao-tac');
        url.searchParams.set('page', String(next + 1));
        for (const [key, value] of [['q', search.value.trim()], ...filters.map(el => [el.dataset.vhFilter, el.value])]) {
            if (value) url.searchParams.set(key, value);
            else url.searchParams.delete(key);
        }
        location.assign(url);
    }
    get('vh-search-form').addEventListener('submit', event => { event.preventDefault(); openPage(0); });
    if (!serverPage) search.addEventListener('input', () => openPage(0));
    filters.forEach(input => input.addEventListener('change', () => openPage(0)));
    get('vh-prev')?.addEventListener('click', () => openPage(page - 1));
    get('vh-next')?.addEventListener('click', () => openPage(page + 1));
    renderRows();
}
