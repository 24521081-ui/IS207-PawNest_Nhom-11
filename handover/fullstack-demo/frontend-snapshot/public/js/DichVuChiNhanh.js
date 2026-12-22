'use strict';

(() => {
    const root = document.getElementById('branch-service-catalog');
    if (!root || source.role !== 'VT05' || source.admin.preview) return;

    const api = 'api/dich-vu.php?action=';
    const search = root.querySelector('input[type=search]');
    const filter = root.querySelector('select');
    const notice = root.querySelector('.catalog-count');
    const error = root.querySelector('[data-catalog-error]');
    const retry = root.querySelector('[data-catalog-retry]');
    const scroll = root.querySelector('.catalog-scroll');
    const tbody = scroll.querySelector('tbody');
    const prices = new Intl.NumberFormat('vi-VN', {style: 'currency', currency: 'VND'});
    const statusLabels = {
        available: ['Đang nhận đặt', 4],
        hidden: ['Đã ẩn', 5],
        unavailable: ['Tạm ngừng nhận đặt', 1]
    };
    let branch;
    let services = [];
    let loaded = false;

    const normalized = value => String(value ?? '').toLowerCase().normalize('NFD')
        .replace(/\p{M}/gu, '').replace(/đ/g, 'd');
    const status = row => row.Du_Dieu_Kien_Cung_Cap ? 'available' : row.Dang_Mo ? 'unavailable' : 'hidden';
    const badge = row => P.tableBadge(...statusLabels[status(row)]);
    const pets = row => row.Loai_TC_Tiep_Nhan === 'Cả Hai' ? 'Chó và mèo' : row.Loai_TC_Tiep_Nhan || '—';
    const openAllowed = row => [row.Trang_Thai, row.Danh_Muc_Trang_Thai, row.Chi_Nhanh_Trang_Thai]
        .every(value => value === 'Hoạt Động');

    function render() {
        if (!loaded) return;
        const term = normalized(search.value.trim());
        const visible = services.filter(row => (!filter.value || filter.value === status(row))
            && [row.Ma_DV, row.Ten_DV, row.Ten_DM_DV].some(value => normalized(value).includes(term)));
        notice.textContent = visible.length ? visible.length + ' dịch vụ' : 'Không tìm thấy dịch vụ phù hợp';
        scroll.hidden = !visible.length;
        tbody.innerHTML = visible.map(row => `<tr>
            <td>${P.tableCode(row.Ma_DV)}</td>
            <th scope="row">${esc(row.Ten_DV)}</th>
            <td>${esc(row.Ten_DM_DV)}</td>
            <td class="catalog-price">${prices.format(row.Gia_DV)}</td>
            <td>${esc(pets(row))}</td>
            <td>${badge(row)}</td>
            <td><button type="button" class="staff-button staff-button-light" data-service="${esc(row.Ma_DV)}"
                aria-label="Chi tiết ${esc(row.Ten_DV)}">Chi tiết</button></td>
        </tr>`).join('');
    }

    async function load() {
        retry.hidden = error.hidden = true;
        notice.textContent = 'Đang tải danh sách dịch vụ…';
        try {
            const {data} = await P.api(api + 'theo-chi-nhanh');
            branch = data.Ma_CN;
            services = data.Danh_Sach_Dich_Vu;
            loaded = true;
            render();
        } catch (failure) {
            notice.textContent = '';
            error.textContent = failure.message;
            error.hidden = retry.hidden = false;
        }
    }

    function detail(row) {
        const dialog = ChiTiet.open(root, 'Chi tiết dịch vụ', `
            <div class="catalog-detail-title">
                <h3>${esc(row.Ten_DV)}</h3>
                <div data-branch-status>${badge(row)}</div>
            </div>
            ${ChiTiet.fields([
                ['Mã dịch vụ', row.Ma_DV],
                ['Danh mục', row.Ten_DM_DV],
                ['Giá', prices.format(row.Gia_DV)],
                ['Điều kiện áp dụng', pets(row)],
                ['Thời lượng', row.Thoi_Luong_Phut + ' phút'],
                ['Trạng thái toàn hệ thống', row.Trang_Thai]
            ])}
            ${row.Mo_Ta ? `<p class="catalog-description">${esc(row.Mo_Ta)}</p>` : ''}
            <form class="catalog-settings">
                <label>Hiển thị dịch vụ<select name="visibility">
                    <option value="open"${row.Dang_Mo ? ' selected' : ''}
                        ${!row.Dang_Mo && !openAllowed(row) ? ' disabled' : ''}>Hiện</option>
                    <option value="hidden"${!row.Dang_Mo ? ' selected' : ''}>Ẩn</option>
                </select></label>
                ${openAllowed(row) ? '' : '<p>Chi nhánh, danh mục hoặc dịch vụ đang ngừng hoạt động. Chỉ có thể ẩn dịch vụ.</p>'}
                <div><button class="staff-button" type="submit" disabled>Lưu thay đổi</button></div>
                <p role="status"></p>
                <p role="alert"></p>
            </form>`);
        const form = dialog.querySelector('form');
        const select = form.elements.visibility;
        const save = form.querySelector('button');
        const close = dialog.querySelector('.ct-close');
        const feedback = form.querySelector('[role=status]');
        const failure = form.querySelector('[role=alert]');
        const wantsOpen = () => select.value === 'open';
        select.addEventListener('change', () => {
            save.disabled = wantsOpen() === row.Dang_Mo;
            feedback.textContent = failure.textContent = '';
        });
        dialog.addEventListener('cancel', event => {
            if (close.disabled) event.preventDefault();
        });
        dialog.addEventListener('close', () => {
            const button = [...tbody.querySelectorAll('[data-service]')].find(el => el.dataset.service === row.Ma_DV);
            (button || search).focus({preventScroll: true});
        });
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (save.disabled) return;
            const next = wantsOpen();
            save.disabled = select.disabled = close.disabled = true;
            feedback.textContent = 'Đang lưu…';
            failure.textContent = '';
            try {
                const {data} = await P.api(api + 'cap-nhat-dich-vu-chi-nhanh', {
                    method: 'POST',
                    body: {Ma_CN: branch, Ma_DV: row.Ma_DV, Dang_Mo: next}
                });
                Object.assign(row, data);
                select.value = row.Dang_Mo ? 'open' : 'hidden';
                select.options[0].disabled = !row.Dang_Mo && !openAllowed(row);
                dialog.querySelector('[data-branch-status]').innerHTML = badge(row);
                feedback.textContent = row.Dang_Mo ? 'Đã hiện dịch vụ tại chi nhánh' : 'Đã ẩn dịch vụ tại chi nhánh';
                render();
            } catch (problem) {
                feedback.textContent = '';
                failure.textContent = problem.message;
            } finally {
                close.disabled = select.disabled = false;
                save.disabled = wantsOpen() === row.Dang_Mo;
                if (save.disabled) close.focus();
            }
        });
    }

    search.addEventListener('input', () => {scroll.scrollTop = 0; render();});
    filter.addEventListener('change', () => {scroll.scrollTop = 0; render();});
    retry.addEventListener('click', load);
    tbody.addEventListener('click', event => {
        const button = event.target.closest('[data-service]');
        if (button) detail(services.find(row => row.Ma_DV === button.dataset.service));
    });
    load();
})();
