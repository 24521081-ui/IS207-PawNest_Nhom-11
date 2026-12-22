'use strict';

// Giờ SQL của PawNest là giờ Việt Nam. Phiếu kho cũ có thể chỉ có ngày.
P.tableStamp = value => String(value || '').trim()
    .replace(/^(\d{2})\/(\d{2})\/(\d{4})/, '$3-$2-$1').replace('T', ' ');
P.tableNow = () => new Date(Date.now()+7*3600000).toISOString().slice(0,19).replace('T',' ');
P.tableTime = value => {
    const stamp = P.tableStamp(value);
    if (!/^\d{4}-\d\d-\d\d/.test(stamp)) return esc(value || '—');
    const day = stamp.slice(0,10).split('-').reverse().join('/');
    const full = stamp.length > 10 ? P.serviceTime(stamp) : day;
    const [date, hour] = full.split(' ');
    if (!date.includes('/')) return esc(full);
    return `<time class="list-time" title="${esc(full)}" aria-label="${esc(full)}">${hour ? `${hour}<small>${date}</small>` : day}</time>`;
};
P.tableCode = id => `<span class="list-code" title="${esc(id)}">${esc(id)}</span>`;

// Thứ tự cũng quyết định màu nhãn. Màn nghiệp vụ có thể chỉ định nhóm riêng.
P.tableRank = status => {
    const s = String(status || '').toLowerCase();
    if (/hủy|huỷ|từ chối|hết hạn giữ|ngừng|khóa|nghỉ việc|không thu thêm/.test(s)) return 5;
    if (/quá hạn/.test(s)) return 0;
    if (/^chờ|^cần |nháp|hết hàng|sắp hết|bảo trì|chưa rõ|thanh toán muộn|đã đóng gói/.test(s)) return 1;
    if (/^đang (chuẩn bị|giao|thực hiện|lưu trú|grooming|vệ sinh|xử lý)|^lưu trú và|đã tiếp nhận/.test(s)) return 2;
    if (/đã phân công|đã giữ chỗ|chưa đến kỳ|sắp tới/.test(s)) return 3;
    if (/hoàn thành|thành công|đã |hoạt động|đủ|sẵn sàng|đang làm việc|^active$/.test(s)) return 4;
    return 3;
};
P.tableBadge = (label, rank = P.tableRank(label)) =>
    `<span class="service-badge list-badge" data-status="${esc(label)}" data-rank="${rank}"${rank===0 ? ` title="Quá hạn" aria-label="${esc(label)} · Quá hạn"` : ''}>${esc(label)}</span>`;
P.compareTasks = (a,b) => a.rank-b.rank || (a.due || '9999').localeCompare(b.due || '9999');
P.orderTask = (row,now) => {
    const deadline = row.Trang_Thai === 'Chờ Thanh Toán' && row.Han_Thanh_Toan;
    return {row, rank:deadline && deadline<=now ? 0 : P.tableRank(row.Trang_Thai), due:deadline || row.Ngay_Tao};
};

// API phân trang theo ngày tạo. Gom đủ trước khi xếp, rồi chỉ dựng các hàng gần vùng nhìn.
P.scrollTable = async function (wrap, first, {key, fetchPage, active, prepare, render}) {
    const tbody = wrap.querySelector('tbody');
    const notice = document.createElement('div');
    notice.setAttribute('role', 'status');
    wrap.after(notice);
    wrap.tabIndex = 0;
    const records = new Map();
    const current = () => active() && wrap.isConnected;
    let data = first;
    async function collect() {
        wrap.setAttribute('aria-busy','true');
        notice.textContent = 'Đang tải danh sách…';
        while (current()) {
            for (const row of data.items) records.set(row[key], row);
            const page = Number(data.pagination.page);
            if (page >= Number(data.pagination.total_pages)) break;
            try {
                const next = await fetchPage(page+1);
                if (Number(next.pagination.page) !== page+1) throw new Error();
                data = next;
            } catch {
                if (!current()) return;
                wrap.removeAttribute('aria-busy');
                notice.innerHTML = 'Chưa tải được danh sách. <button type="button" class="btn secondary">Thử lại</button>';
                notice.querySelector('button').onclick = collect;
                return;
            }
        }
        if (!current()) return;
        const tasks = prepare([...records.values()], P.tableNow()).sort(P.compareTasks);
        wrap.removeAttribute('aria-busy');
        notice.textContent = tasks.length ? '' : 'Không có công việc trong nhóm này.';
        let cursor = 0;
        const observer = new ResizeObserver(append);
        function append() {
            if (!current() || cursor >= tasks.length) {
                observer.disconnect();
                wrap.removeEventListener('scroll', append);
                return;
            }
            if (cursor && (!wrap.clientHeight || wrap.scrollHeight-wrap.scrollTop-wrap.clientHeight>140)) return;
            if (cursor) wrap.dataset.expanded = 'true';
            tbody.insertAdjacentHTML('beforeend',render(tasks.slice(cursor,cursor+20)));
            cursor += 20;
            requestAnimationFrame(append);
        }
        observer.observe(wrap);
        wrap.addEventListener('scroll',append,{passive:true});
        append();
    }
    await collect();
};

// Giữ nguyên các ô và nút khi chuyển giữa bảng và thẻ theo chiều rộng của khung.
(() => {
    const selector = ':is(.vh-table-scroll, .service-table-wrap, .admin-table-wrap, .staff-table-wrap, .mg-scroll, .stock-scroll) > table';
    const tables = new WeakMap();
    const formattedRows = new WeakSet();
    const resize = new ResizeObserver(entries => {
        for (const {target} of entries) {
            if (!target.isConnected) resize.unobserve(target);
            else updateLayout(target.querySelector(':scope > table'));
        }
    });

    function updateLayout(table) {
        const meta = tables.get(table);
        if (!meta) return;
        // Dùng bề rộng khung trước khi trừ thanh cuộn để tránh đổi chế độ qua lại.
        table.toggleAttribute('data-bang-the', table.parentElement.getBoundingClientRect().width < meta.minWidth);
    }

    function formatRow(row, columns) {
        if (formattedRows.has(row)) return;
        formattedRows.add(row);
        row.setAttribute('role', 'row');
        let index = 0;
        for (const cell of row.cells) {
            cell.setAttribute('role', cell.tagName === 'TH' ? 'rowheader' : 'cell');
            const column = columns[index];
            if (cell.colSpan === 1 && column) {
                cell.dataset.bangLabel = column.label;
                if (column.action) cell.setAttribute('data-bang-action', '');
            }
            index += cell.colSpan;
        }
    }

    function prepare(table) {
        if (tables.has(table) || !table.tHead?.rows.length) return;
        const wrap = table.parentElement;
        const cells = Array.from(table.tHead.rows[0].cells);
        const columns = cells.map((cell, index) => {
            const text = cell.textContent.trim();
            const action = /^thao tác$/i.test(text) || (!text && index === cells.length - 1);
            const label = action ? (text || 'Thao tác') : text;
            const weight = action || /^(tiến độ|trạng thái|tình trạng)$/i.test(label) ? 1.35
                : /(?:khách hàng|thú cưng|người nhận|tên|sản phẩm|nội dung|ghi chú|điều kiện|đề xuất|phụ trách)/i.test(label) ? 1.55
                : /^(ảnh|stt|đơn vị)$/i.test(label) ? 0.65 : 1;
            return {cell, action, label, weight};
        });
        const totalWeight = columns.reduce((sum, column) => sum + column.weight, 0);
        for (const {cell, weight, action, label} of columns) {
            cell.setAttribute('role', 'columnheader');
            cell.style.setProperty('--bang-col-width', (weight / totalWeight * 100) + '%');
            if (action) {
                cell.setAttribute('data-bang-action', '');
                if (!cell.textContent.trim()) cell.setAttribute('aria-label', label);
            }
        }
        const title = table.caption?.textContent.trim() || wrap.getAttribute('aria-label')
            || wrap.closest('section, dialog, .modal-box')?.querySelector('h1, h2, h3')?.textContent.trim()
            || document.title.split(' | ')[0];
        tables.set(table, {columns, minWidth: Math.max(360, Math.ceil(76 * totalWeight) + 20)});
        table.setAttribute('role', 'table');
        table.tHead.setAttribute('role', 'rowgroup');
        table.tHead.rows[0].setAttribute('role', 'row');
        if (!table.caption) table.tHead.dataset.bangTitle = title;
        wrap.classList.add('bang-cuon');
        table.classList.add('bang-noi-bo');
        if (!wrap.hasAttribute('tabindex')) wrap.tabIndex = 0;
        if (!wrap.hasAttribute('role')) wrap.setAttribute('role', 'region');
        if (!wrap.hasAttribute('aria-label') && !wrap.hasAttribute('aria-labelledby')) {
            wrap.setAttribute('aria-label', title);
        }
        for (const body of table.tBodies) {
            body.setAttribute('role', 'rowgroup');
            for (const row of body.rows) formatRow(row, columns);
        }
        updateLayout(table);
        resize.observe(wrap);
    }

    document.querySelectorAll(selector).forEach(prepare);
    // Danh sách tạo bằng JS có thể thay cả bảng hoặc chỉ nối thêm các hàng.
    new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (node.nodeType !== Node.ELEMENT_NODE || !node.isConnected) continue;
                if (node.matches(selector)) prepare(node);
                node.querySelectorAll(selector).forEach(prepare);
                const table = node.closest('table.bang-noi-bo');
                if (!table) continue;
                const {columns} = tables.get(table);
                if (node.matches('tbody')) {
                    node.setAttribute('role', 'rowgroup');
                    for (const row of node.rows) formatRow(row, columns);
                } else if (node.matches('tbody > tr')) {
                    formatRow(node, columns);
                }
            }
        }
    }).observe(document.body, {childList: true, subtree: true});
})();
