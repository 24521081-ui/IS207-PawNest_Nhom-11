'use strict';
// Real customer history; ownership and prices are checked by the server.
(() => {
    const root = document.getElementById('history-view');
    if (!root) return;
    const notice=document.getElementById('account-notice');
    if(notice)notice.textContent='Lịch đặt và tiến độ được cập nhật từ chi nhánh.';
    const detail = P.page === 'tai-khoan-chi-tiet-lich-dat';
    let page = 1, sequence = 0, writing = false;
    const tabs = {'':'Tất cả','sap-toi':'Sắp tới','dang-thuc-hien':'Đang thực hiện','hoan-thanh':'Hoàn thành','da-huy':'Đã hủy'};
    const selectedTab=new URLSearchParams(location.search).get('nhom')||'';
    const filters = { q: '', trang_thai: '', tu_ngay: '', den_ngay: '', nhom:(Object.hasOwn(tabs,selectedTab)||selectedTab==='co-voucher')?selectedTab:'' };
    const time = v => P.serviceTime(v);
    const cost = v => esc(money(Number(v || 0)));
    const pair = (label, value) => `<p><span>${esc(label)}: </span><strong>${value}</strong></p>`;
    const fee = (c, closed) => `<div class="summary-lines">${pair('Trước giảm', cost(c.Truoc_Giam))}${pair('Giảm giá', cost(c.Giam_Gia))}${pair('Phụ thu đã xác nhận', cost(c.Phu_Thu))}${pair('Tổng sau giảm', cost(c.Sau_Giam))}${pair('Đã thanh toán', cost(c.Da_Thanh_Toan))}${pair('Còn lại', closed ? 'Không thu thêm' : cost(c.Con_Lai))}</div>`;
    const section = (title, content) => `<section class="panel"><h2>${esc(title)}</h2>${content || '<p>Chưa có thông tin.</p>'}</section>`;
    const mode = r => ({spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Lưu trú & Grooming'})[r.Hinh_Thuc]||'Lịch dịch vụ';
    const code = id => P.serviceCode(id)+` <button type="button" class="link" aria-label="Sao chép mã lịch" title="Sao chép mã lịch" data-copy-code="${esc(id)}">⧉</button>`;
    const status = r => r.Trang_Thai==='Chờ Duyệt' ? ({DANG_GIU:'Chờ đặt cọc',DA_DAT_COC:'Chờ xác nhận',HET_HAN:'Hết hạn giữ chỗ',DA_HUY:'Đã hủy'})[r.Trang_Thai_Giu]||r.Trang_Thai : r.Trang_Thai;
    const resume = (id,state) => state==='DANG_GIU' ? `<a class="btn" href="${esc(P.url('dat-lich',{'tiep-tuc':id}))}">Tiếp tục đặt cọc</a> <button type="button" class="btn outline" data-cancel-hold="${esc(id)}">Hủy giữ chỗ</button>` : '';
    const card = r => { const closed = P.bookingPaymentClosed(r.Trang_Thai, r.Trang_Thai_Giu); return `<article class="panel service-history-card"><div class="service-row"><h2>${esc(mode(r))}</h2><span class="service-badge" data-status="${esc(r.Trang_Thai==='Chờ Duyệt'?status(r):P.bookingStage(r))}">${esc(r.Trang_Thai==='Chờ Duyệt'?status(r):P.bookingStage(r))}</span></div><p>${code(r.Ma_DL)}</p><p><strong>${esc(r.Ten_CN)}</strong> · ${r.Thu_Cung.map(p=>esc(p.Ten_TC)).join(', ')}</p><p>${time(r.Gio_Giao)} → ${time(r.Gio_Nhan)}</p><div class="service-money"><div><small>Tổng sau giảm</small><b>${cost(r.Chi_Phi.Sau_Giam)}</b></div><div><small>Đã thanh toán</small><b>${cost(r.Chi_Phi.Da_Thanh_Toan)}</b></div><div><small>Còn lại</small><b>${closed ? "—" : cost(r.Chi_Phi.Con_Lai)}</b></div></div><p>Thanh toán: <strong>${closed?'Không thu thêm':r.Chi_Phi.Con_Lai==='0.00'&&r.Hoa_Don?'Đã thanh toán đủ':Number(r.Chi_Phi.Da_Thanh_Toan)>0?'Đã thu một phần':'Chưa thu'}</strong>${r.Ma_Voucher?' · Voucher '+esc(r.Ma_Voucher):''}</p><div class="button-row">${r.Trang_Thai==='Chờ Duyệt'?resume(r.Ma_DL,r.Trang_Thai_Giu):''}${['Đã Hủy','Từ Chối','Hoàn Thành'].includes(r.Trang_Thai)||(r.Trang_Thai==='Chờ Duyệt'&&r.Trang_Thai_Giu==='HET_HAN')?`<a class="btn outline" href="${esc(P.url('dat-lich',{'dich-vu':r.Hinh_Thuc}))}">Đặt lại hình thức</a>`:''}<a class="btn secondary" href="${esc(P.url('tai-khoan-chi-tiet-lich-dat',{id:r.Ma_DL}))}">Xem chi tiết</a></div></article>`; };
    function list(data) {
        const states = ['', 'Chờ Duyệt', 'Đã Xác Nhận', 'Đang Thực Hiện', 'Hoàn Thành', 'Đã Hủy', 'Từ Chối'];
        root.innerHTML = `<nav class="service-tabs" aria-label="Trạng thái lịch">${Object.entries(tabs).map(([key,label])=>`<button type="button" data-history-tab="${key}" aria-pressed="${filters.nhom===key}">${label}</button>`).join('')}</nav><form id="booking-history-filter" class="panel service-filter"><input aria-label="Tìm mã lịch hoặc tên thú cưng" name="q" maxlength="100" placeholder="Tìm mã lịch hoặc tên thú cưng" value="${esc(filters.q)}"><button class="btn" type="submit">Tìm</button><details><summary>Bộ lọc</summary><label>Trạng thái<select name="trang_thai">${states.map(s=>`<option value="${esc(s)}" ${filters.trang_thai===s?'selected':''}>${esc(s||'Tất cả')}</option>`).join('')}</select></label><label>Từ ngày tạo<input type="date" name="tu_ngay" value="${esc(filters.tu_ngay)}"></label><label>Đến ngày tạo<input type="date" name="den_ngay" value="${esc(filters.den_ngay)}"></label><button class="btn" type="submit">Áp dụng</button></details></form><p>${data.pagination.total} lịch đặt ${filters.nhom==='co-voucher'?'đã áp voucher':''}</p>${data.items.map(card).join('')||'<div class="panel"><p>Chưa có lịch phù hợp.</p><a href="index.php?trang=dat-lich">Đặt dịch vụ cho thú cưng</a></div>'}<nav aria-label="Phân trang"><button class="btn secondary" data-history-page="${page-1}" ${page<=1?'disabled':''}>Trang trước</button> <span>Trang ${page} / ${Math.max(1,data.pagination.total_pages)}</span> <button class="btn secondary" data-history-page="${page+1}" ${page>=data.pagination.total_pages?'disabled':''}>Trang sau</button></nav>`;
        P.dateFields(root);
    }
    function show(data) {
        const h = data.Dat_Lich;
        const holdStatus = data.Trang_Thai_Giu;
        const bookingStatus = h.Trang_Thai === 'Chờ Duyệt' ? status({...h,Trang_Thai_Giu:holdStatus}) : P.bookingStage({
            ...h,
            Dang_Luu_Tru: data.Phong.some(room=>room.Trang_Thai==='Đang Lưu Trú'),
            Dang_Grooming: data.Chi_Tiet.some(service=>service.Trang_Thai==='Đang Thực Hiện'),
            Da_Xong: [...data.Phong,...data.Chi_Tiet].every(item=>item.Trang_Thai==='Hoàn Thành'),
            Hoa_Don: data.Hoa_Don,
            Chi_Phi: data.Chi_Phi
        });
        const resolvedFees = data.Phu_Thu.filter(fee=>fee.Trang_Thai!=='Chờ Xác Nhận');
        const refunds = data.Thanh_Toan.filter(transaction => transaction.Loai_GD === 'Hoàn Tiền');
        const refundInfo = refunds.length ? section('Hoàn tiền', refunds.map(transaction =>
            pair(transaction.Trang_Thai, cost(transaction.So_Tien)) +
            (transaction.Thoi_Diem_TT ? pair('Thời điểm ghi nhận', time(transaction.Thoi_Diem_TT)) : '')
        ).join('')) : '';
        const grooming = data.Chi_Tiet.map(s => `<article><h3>${esc(s.Ten_TC)} · ${esc(s.Ten_DV)}</h3><p>${time(s.Bat_Dau_Du_Kien)} → ${time(s.Ket_Thuc_Du_Kien)}</p><p>${esc(s.Trang_Thai)} · ${cost(s.Don_Gia_Khi_Dat)}</p>${data.Phan_Cong.filter(p => p.Ma_CT_DV === s.Ma_CT_DV).map(p => `<p>Tiến độ: ${esc(p.Trang_Thai)} · Bắt đầu: ${time(p.Bat_Dau_Thuc_Te)} · Kết thúc: ${time(p.Ket_Thuc_Thuc_Te)}</p>`).join('')}</article>`).join('');
        const rooms = data.Phong.map(r => `<article><h3>${esc(r.Ten_Phong || r.Ma_Phong)} · ${esc(r.Ten_Loai_Phong)}</h3><p>${r.Thu_Cung.map(p => esc(p.Ten_TC)).join(', ')} · ${esc(r.Trang_Thai)}</p><p>${time(r.Nhan_Phong_Du_Kien)} → ${time(r.Tra_Phong_Du_Kien)} · ${P.serviceDuration(r.Nhan_Phong_Du_Kien,r.Tra_Phong_Du_Kien)}</p><p>Nhận thực tế: ${time(r.Nhan_Phong_Thuc_Te)} · Trả thực tế: ${time(r.Tra_Phong_Thuc_Te)}</p><ul>${r.Goi_Gia.map(g => `<li>${g.So_Luong} × ${g.So_Gio} giờ · ${cost(g.Don_Gia_Khi_Dat)}/gói</li>`).join('')}</ul>${pair('Tiền phòng đã chốt', cost(r.Thanh_Tien))}</article>`).join('');
        const journals = data.Nhat_Ky.map(j => `<article class="care-log"><b>${esc(j.Ten_TC)} · ${esc(j.Loai_Hoat_Dong)}</b> · <time>${time(j.Thoi_Diem)}</time><p style="white-space:pre-wrap">${esc(j.Noi_Dung)}</p>${/^api\/anh\.php\?ten=[a-f0-9]{48}\.(jpg|png|webp)$/.test(j.Duong_Dan_Anh || '') ? `<img width="240" alt="Nhật ký chăm sóc" src="${esc(j.Duong_Dan_Anh)}">` : ''}</article>`).join('');
        const invoice = data.Hoa_Don;
        root.innerHTML = `<a href="index.php?trang=tai-khoan-lich-dat">← Lịch đặt</a><h2>${esc(data.Phong.length&&data.Chi_Tiet.length?'Lưu trú & Grooming':data.Phong.length?'Lưu trú':'Grooming')}</h2><p>${code(h.Ma_DL)}</p>${section('Thông tin lịch', `<p>${esc(h.Ten_CN)} · <strong>${esc(bookingStatus)}</strong></p>${h.Ghi_Chu?pair('Ghi chú',esc(h.Ghi_Chu)):''}${h.Trang_Thai==='Chờ Duyệt'?resume(h.Ma_DL,data.Trang_Thai_Giu):''}${h.Ma_Voucher ? pair('Voucher', esc(h.Ma_Voucher)) : ''}${section('Thông tin thú cưng', [...new Map([...data.Chi_Tiet,...data.Phong.flatMap(r=>r.Thu_Cung)].map(p=>[p.Ma_TC,p])).values()].map(p=>`<p>${esc(p.Ten_TC)} · ${esc(p.Loai)} · ${p.Can_Nang_Kg==null?'Chưa cập nhật cân nặng':esc(p.Can_Nang_Kg)+' kg'}</p>`).join(''))}${fee(data.Chi_Phi, P.bookingPaymentClosed(h.Trang_Thai, data.Trang_Thai_Giu))}${data.Trang_Thai_Giu === 'DANG_GIU' ? `<p>Đang chờ đặt cọc, còn ${Math.max(0, Number(data.Giay_Con_Lai))} giây.</p>` : ''}<button type="button" class="btn secondary" data-history-refresh>Làm mới tiến độ</button>`)}${section('Grooming', grooming)}${section('Phòng lưu trú', rooms)}${section('Nhật ký chăm sóc', journals)}${section('Phản hồi phụ thu', resolvedFees.map(x => `<p>${esc(x.Noi_Dung)} · ${cost(x.So_Tien)} · ${esc(x.Trang_Thai)}${x.Ngay_Phan_Hoi ? ' · ' + time(x.Ngay_Phan_Hoi) : ''}</p>`).join(''))}${refundInfo}${section('Hóa đơn', invoice ? `<h3>${P.serviceCode(invoice.Ma_HD)} · ${esc(invoice.Trang_Thai)}</h3>${invoice.Chi_Tiet.map(x => `<p>${esc(x.Ten_Khoan_Thu)} · ${esc(x.So_Luong)} × ${cost(x.Don_Gia)} = ${cost(x.Thanh_Tien)}</p>`).join('')}${pair('Giảm giá', cost(invoice.Giam_Gia))}${pair('Tổng phải thanh toán', cost(invoice.Tong_Tien))}` : '')}${section('Lịch sử thanh toán', data.Thanh_Toan.map(t => `<article><h3>${esc(t.Loai_GD)} · ${cost(t.So_Tien)}</h3><p>${esc(t.Trang_Thai)} · ${time(t.Thoi_Diem_TT || t.Ngay_Tao)}</p><p>${P.serviceCode(t.Ma_TT)}${t.Cong_Thanh_Toan === 'PAWNEST_DEMO' ? ' · Thanh toán thử nghiệm, không phải giao dịch ngân hàng' : ''}</p></article>`).join(''))}`;
    }
    async function load(quiet = false) {
        if(writing)return;
        const current = ++sequence;
        if (!quiet) root.innerHTML = '<div class="panel"><p>Đang tải lịch đặt…</p></div>';
        const query = new URLSearchParams({ action: detail ? 'chi-tiet' : 'danh-sach' });
        if (detail) query.set('id', new URLSearchParams(location.search).get('id') || '');
        else { query.set('page', page); for (const [k, v] of Object.entries(filters)) if (v) query.set(k, v); }
        try { const { data } = await P.api('api/dich-vu-dat-lich.php?' + query); if (current === sequence) {
            (detail ? show : list)(data);
            if(detail){
                const pending=data.Phu_Thu.filter(p=>p.Trang_Thai==='Chờ Xác Nhận');
                if(pending.length)root.insertAdjacentHTML('beforeend',section('Phụ thu cần bạn phản hồi',pending.map(p=>`<article><p>${esc(p.Noi_Dung)} · ${cost(p.So_Tien)}</p><button class="btn" data-fee-id="${esc(p.Ma_PT)}" data-accept="true">Đồng ý</button> <button class="btn secondary" data-fee-id="${esc(p.Ma_PT)}" data-accept="false">Từ chối</button></article>`).join('')));
            }
        } }
        catch (error) { if (current !== sequence) return; root.innerHTML = `<div class="panel" role="alert"><p>${esc(error.message)}</p><button class="btn" data-history-refresh>Thử lại</button></div>`; if (error.status === 401) P.profileError(error); }
    }
    root.addEventListener('submit', e => { if (e.target.id !== 'booking-history-filter') return; e.preventDefault(); const values = new FormData(e.target); for (const key of ['q','trang_thai','tu_ngay','den_ngay']) filters[key] = String(values.get(key) || ''); page = 1; load(); });
    root.addEventListener('click',async e=>{
        const b=e.target.closest('[data-fee-id]');if(!b||writing)return;
        writing=true;root.querySelectorAll('[data-fee-id]').forEach(x=>x.disabled=true);
        try{await P.api('api/dich-vu-dat-lich.php?action=phan-hoi-phu-thu',{method:'POST',body:{ma_dl:new URLSearchParams(location.search).get('id'),ma_pt:b.dataset.feeId,dong_y:b.dataset.accept==='true'}});writing=false;await load();}
        catch(error){notify(error.message);}
        finally{writing=false;root.querySelectorAll('[data-fee-id]').forEach(x=>x.disabled=false);}
    });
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
    if (detail) setInterval(() => { if (!document.hidden) load(true); }, 30000);
})();
