'use strict';
// Real customer history; ownership and prices are checked by the server.
(() => {
    const root = document.getElementById('history-view');
    if (!root) return;
    const notice=document.getElementById('account-notice');
    if(notice)notice.textContent='Lịch đặt và tiến độ được cập nhật từ chi nhánh.';
    let page = 1, sequence = 0, writing = false;
    const tabs = {'':'Tất cả','sap-toi':'Sắp tới','dang-thuc-hien':'Đang thực hiện','hoan-thanh':'Hoàn thành','da-huy':'Đã hủy'};
    const selectedTab=new URLSearchParams(location.search).get('nhom')||'';
    const filters = { q: '', trang_thai: '', tu_ngay: '', den_ngay: '', nhom:(Object.hasOwn(tabs,selectedTab)||selectedTab==='co-voucher')?selectedTab:'' };
    const time = v => P.serviceTime(v);
    const cost = v => esc(money(Number(v || 0)));
    const mode = r => ({spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Lưu trú & Grooming'})[r.Hinh_Thuc]||'Lịch dịch vụ';
    const code = id => P.serviceCode(id)+` <button type="button" class="link" aria-label="Sao chép mã lịch" title="Sao chép mã lịch" data-copy-code="${esc(id)}">⧉</button>`;
    const status = r => r.Trang_Thai==='Chờ Duyệt' ? ({DANG_GIU:'Chờ đặt cọc',DA_DAT_COC:'Chờ xác nhận',HET_HAN:'Hết hạn giữ chỗ',DA_HUY:'Đã hủy'})[r.Trang_Thai_Giu]||r.Trang_Thai : r.Trang_Thai;
    const resume = (id,state) => state==='DANG_GIU' ? `<a class="btn" href="${esc(P.url('dat-lich',{'tiep-tuc':id}))}">Tiếp tục đặt cọc</a> <button type="button" class="btn outline" data-cancel-hold="${esc(id)}">Hủy giữ chỗ</button>` : '';
    const card = r => {
        const closed = P.bookingPaymentClosed(r.Trang_Thai, r.Trang_Thai_Giu);
        const label = r.Trang_Thai === 'Chờ Duyệt' ? status(r) : P.bookingStage(r);
        const [, month, day] = String(r.Gio_Giao || '').slice(0, 10).split('-');
        const rebook = ['Đã Hủy', 'Từ Chối', 'Hoàn Thành'].includes(r.Trang_Thai)
            || (r.Trang_Thai === 'Chờ Duyệt' && r.Trang_Thai_Giu === 'HET_HAN');
        const payment = closed ? 'Không thu thêm' : r.Chi_Phi.Con_Lai === '0.00' && r.Hoa_Don
            ? 'Đã thanh toán đủ' : Number(r.Chi_Phi.Da_Thanh_Toan) > 0 ? 'Đã thu một phần' : 'Chưa thu';
        return `<article class="account-card account-list-row account-appointment account-booking">
            <time class="account-date"><strong>${esc(day || '—')}</strong>${month ? `<small>Tháng ${esc(month)}</small>` : ''}</time>
            <div><h3>${esc(mode(r))}</h3>
                <p>${r.Thu_Cung.map(p => esc(p.Ten_TC)).join(', ')}</p>
                <p>${esc(r.Ten_CN)} · ${time(r.Gio_Giao)} → ${time(r.Gio_Nhan)}</p>
                <small>${code(r.Ma_DL)}</small>
            </div>
            <div class="account-row-end"><span class="service-badge" data-status="${esc(label)}">${esc(label)}</span>
                <a class="btn secondary" data-booking-detail="${esc(r.Ma_DL)}" href="${esc(P.url('tai-khoan-chi-tiet-lich-dat', {id:r.Ma_DL}))}">Xem chi tiết</a>
            </div>
            <div class="account-appointment-more">
                <div class="account-financials"><div><small>Tổng sau giảm</small><b>${cost(r.Chi_Phi.Sau_Giam)}</b></div>
                    <div><small>${Number(r.Da_Coc) > 0 && Number(r.Da_Coc) === Number(r.Chi_Phi.Da_Thanh_Toan) ? 'Đã thanh toán (cọc)' : 'Đã thanh toán'}</small><b>${cost(r.Chi_Phi.Da_Thanh_Toan)}</b></div>
                    <div><small>Còn lại tại quầy</small><b>${closed ? '—' : cost(r.Chi_Phi.Con_Lai)}</b></div></div>
                <p>Thanh toán: <strong>${payment}</strong>${r.Ma_Voucher ? ' · Voucher ' + esc(r.Ma_Voucher) : ''}</p>
                ${r.Trang_Thai === 'Chờ Duyệt' ? resume(r.Ma_DL, r.Trang_Thai_Giu) : ''}
                ${rebook ? `<a class="btn outline" href="${esc(P.url('dat-lich', {'dich-vu':r.Hinh_Thuc}))}">Đặt lại hình thức</a>` : ''}
            </div></article>`;
    };
    function list(data) {
        const states = ['', 'Chờ Duyệt', 'Đã Xác Nhận', 'Đang Thực Hiện', 'Hoàn Thành', 'Đã Hủy', 'Từ Chối'];
        const totalPages = Math.max(1, data.pagination.total_pages);
        const pagination = totalPages > 1 ? `<nav class="account-pagination" aria-label="Phân trang">
            <button class="btn outline" data-history-page="${page-1}" ${page<=1?'disabled':''}>Trang trước</button>
            <span>Trang ${page} / ${totalPages}</span>
            <button class="btn outline" data-history-page="${page+1}" ${page>=totalPages?'disabled':''}>Trang sau</button>
            </nav>` : '<p class="account-pagination">Đã hiển thị tất cả lịch trong bộ lọc này.</p>';
        root.innerHTML = `<div class="account-card account-booking-filter"><nav class="service-tabs" aria-label="Trạng thái lịch">${Object.entries(tabs).map(([key,label])=>`<button type="button" data-history-tab="${key}" aria-pressed="${filters.nhom===key}">${label}</button>`).join('')}</nav><form id="booking-history-filter" class="service-filter"><input aria-label="Tìm mã lịch hoặc tên thú cưng" name="q" maxlength="100" placeholder="Tìm mã lịch hoặc tên thú cưng" value="${esc(filters.q)}"><button class="btn" type="submit">Tìm kiếm</button><details><summary>Bộ lọc</summary><label>Trạng thái<select name="trang_thai">${states.map(s=>`<option value="${esc(s)}" ${filters.trang_thai===s?'selected':''}>${esc(s||'Tất cả')}</option>`).join('')}</select></label><label>Từ ngày tạo<input type="date" name="tu_ngay" value="${esc(filters.tu_ngay)}"></label><label>Đến ngày tạo<input type="date" name="den_ngay" value="${esc(filters.den_ngay)}"></label><button class="btn" type="submit">Áp dụng</button></details></form></div><p class="account-list-count">${data.pagination.total} lịch đặt ${filters.nhom==='co-voucher'?'đã áp voucher':''}</p>${data.items.map(card).join('')||'<div class="panel"><p>Chưa có lịch phù hợp.</p><a href="index.php?trang=dat-lich">Đặt dịch vụ cho thú cưng</a></div>'}${pagination}`;
        P.dateFields(root);
    }
    async function load(quiet = false) {
        if(writing)return;
        const current = ++sequence;
        if (!quiet) root.innerHTML = '<div class="panel"><p>Đang tải lịch đặt…</p></div>';
        const query = new URLSearchParams({action:'danh-sach', page});
        for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
        try {
            const {data} = await P.api('api/dich-vu-dat-lich.php?' + query);
            if (current === sequence) list(data);
        }
        catch (error) { if (current !== sequence) return; root.innerHTML = `<div class="panel" role="alert"><p>${esc(error.message)}</p><button class="btn" data-history-refresh>Thử lại</button></div>`; if (error.status === 401) P.profileError(error); }
    }
    root.addEventListener('submit', e => { if (e.target.id !== 'booking-history-filter') return; e.preventDefault(); const values = new FormData(e.target); for (const key of ['q','trang_thai','tu_ngay','den_ngay']) filters[key] = String(values.get(key) || ''); page = 1; load(); });
    root.addEventListener('click', e => { const button = e.target.closest('[data-history-page],[data-history-refresh]'); if (!button) return; if (button.dataset.historyPage) page = Number(button.dataset.historyPage); load(); });
    root.addEventListener('click',async e=>{
        const cancel=e.target.closest('[data-cancel-hold]');
        if (cancel) {
            if (writing || !confirm('Bạn muốn hủy lượt giữ chỗ chưa đặt cọc này?')) return;
            writing = true;
            cancel.disabled = true;
            try {
                const {data} = await P.api('api/dat-lich.php?action=huy-giu-cho', {
                    method: 'POST', body: {ma_dl: cancel.dataset.cancelHold}
                });
                writing = false;
                await load();
                if (data.Trang_Thai_Giu === 'DA_HUY') notify('Đã hủy giữ chỗ.');
                if (data.Trang_Thai_Giu === 'HET_HAN') notify('Lượt giữ chỗ đã hết hạn.');
            } catch (error) {
                notify(error.message);
                if (error.status === 401) P.profileError(error);
                if (error.status === 409) {
                    writing = false;
                    await load(true);
                }
            } finally {
                writing = false;
                if (cancel.isConnected) cancel.disabled = false;
            }
            return;
        }
        const tab=e.target.closest('[data-history-tab]');
        if(tab){filters.nhom=tab.dataset.historyTab;filters.trang_thai='';page=1;history.replaceState(null,'',P.url(P.page,filters.nhom?{nhom:filters.nhom}:{}));void load();}
        const copy=e.target.closest('[data-copy-code]');
        if(copy){try{await navigator.clipboard.writeText(copy.dataset.copyCode);notify('Đã sao chép mã lịch.');}catch{notify('Hãy chọn mã lịch để sao chép.');}}
    });

    P.pageRender = () => load();
    render();
})();
