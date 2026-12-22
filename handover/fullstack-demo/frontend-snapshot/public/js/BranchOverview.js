'use strict';
// Server-rendered read snapshot is optional. No business data from StaffDemo or browser storage.
(() => {
    const root = document.getElementById('vt05-overview');
    if (!root) return;
    const menu = document.getElementById('staff-menu-toggle');
    if (menu && matchMedia('(min-width:761px)').matches) menu.setAttribute('aria-expanded','true');
    const panel = root.querySelector('#vt05-panel');
    const title = root.querySelector('#vt05-panel-title');
    const body = root.querySelector('.vt05-panel-body');
    const snapshotNode = document.getElementById('vt05-snapshot');
    const snapshot = snapshotNode ? JSON.parse(snapshotNode.textContent) : null;
    let detailRevision = 0;
    const labels = {receipts:'Phiếu nhập kho', counts:'Phiếu kiểm kê', late:'Lịch hẹn quá giờ', stock:'Sản phẩm dưới định mức'};
    const reasons = {
        receipts:'Chưa kết nối danh sách phiếu nhập chờ duyệt. Cần xác nhận lifecycle phiếu và quyền xem của quản lý chi nhánh.',
        counts:'Chưa kết nối danh sách phiếu kiểm kê chờ duyệt. Chưa có căn cứ chuyển trạng thái Nháp thành Chờ duyệt.',
        late:'Chưa kết nối thời gian tiếp nhận dự kiến và trạng thái tiếp nhận thực tế.',
        stock:'Chưa kết nối tồn khả dụng và định mức tối thiểu trong phạm vi chi nhánh.',
    };
    let active = null, opener = null;
    function closePanel() {
        detailRevision++;
        panel.hidden = true;
        root.querySelectorAll('[data-panel]').forEach(button => button.setAttribute('aria-expanded','false'));
        active = null;
        if (opener?.isConnected) opener.focus();
        opener = null;
    }
    root.querySelectorAll('[data-panel]').forEach(button => button.addEventListener('click', () => {
        const key = button.dataset.panel;
        if (active === key) return closePanel();
        const wasOpen = !panel.hidden;
        active = key; opener = root.querySelector('.vt05-action[data-panel="'+key+'"]');
        root.querySelectorAll('[data-panel]').forEach(item => item.setAttribute('aria-expanded',String(item.dataset.panel === key)));
        title.textContent = labels[key];
        body.replaceChildren();
        const state = document.createElement('p');
        state.textContent = 'Chưa có dữ liệu';
        const explanation = document.createElement('p');
        explanation.textContent = reasons[key];
        body.append(state, explanation);
        panel.hidden = false;
        if (!wasOpen) body.focus();
        if (key === 'stock' && snapshot?.state === 'PARTIAL_DATA') loadStock();
    }));
    root.querySelector('#vt05-panel-close').addEventListener('click',closePanel);
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        if (!panel.hidden) { event.preventDefault(); closePanel(); }
        root.querySelectorAll('.vt05-tip-anchor').forEach(anchor => anchor.classList.add('is-dismissed'));
    });
    root.querySelectorAll('.vt05-tip-anchor').forEach(anchor => {
        for (const event of ['focus','mouseenter']) anchor.addEventListener(event,()=>anchor.classList.remove('is-dismissed'));
    });
    root.querySelector('#vt05-period').addEventListener('change', event => {
        const label = event.target.selectedOptions[0].textContent;
        root.querySelector('#vt05-range').textContent = label + ' · Chưa xác nhận múi giờ và mốc đối chiếu.';
        root.querySelector('.vt05-status').textContent = label + ' · Chưa kết nối nguồn dữ liệu Tổng quan. Các chỉ số chưa xác định được hiển thị bằng dấu —.';
        // Business panels/today snapshots remain independent of the reporting period.
        root.querySelectorAll('[data-source]').forEach(button=>button.setAttribute('aria-pressed','false'));
        if (snapshot) renderSnapshot();
    });
    function renderSnapshot() {
        if (snapshot.state === 'ERROR') {
            root.dataset.state='ERROR';
            root.querySelector('.vt05-status').textContent=snapshot.message;
            return;
        }
        const period=snapshot.periods[root.querySelector('#vt05-period').value];
        const stamp=value=>new Intl.DateTimeFormat('vi-VN',{timeZone:snapshot.timezone,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value));
        root.querySelector('#vt05-range').textContent=stamp(period.ranges.current[0])+' – '+stamp(period.ranges.current[1])+' · So với '+stamp(period.ranges.previous[0])+' – '+stamp(period.ranges.previous[1]);
        const node=root.querySelector('[data-kpi="orders"]');
        node.querySelector('.vt05-value').textContent=period.orders.current.toLocaleString('vi-VN');
        const anchor=node.querySelector('.vt05-tip-anchor'),growth=period.orders.growth;
        anchor.firstChild.textContent=growth==null?'Chưa có tỷ lệ đối chiếu':(growth>0?'↗ +':growth<0?'↘ ':'→ ')+growth.toLocaleString('vi-VN',{maximumFractionDigits:1})+'%';
        anchor.style.color=growth>0?'#159b78':growth<0?'#d34f60':'#526176';
        anchor.querySelector('[role=tooltip]').textContent='Đơn sản phẩm Hoàn Thành (POS và trực tuyến), theo Ngay_Hoan_Thanh.\nKỳ hiện tại: '+stamp(period.ranges.current[0])+' – '+stamp(period.ranges.current[1])+'\nGiá trị: '+period.orders.current+'\nKỳ đối chiếu: '+stamp(period.ranges.previous[0])+' – '+stamp(period.ranges.previous[1])+'\nGiá trị: '+period.orders.previous+'\nChênh lệch: '+(period.orders.current-period.orders.previous)+(growth==null?'\nKhông tính tỷ lệ khi kỳ trước bằng 0.':'');
        root.querySelector('.vt05-action[data-panel="stock"] .vt05-count').textContent=snapshot.stockCount;
        const rooms=snapshot.rooms,roomNode=root.querySelectorAll('.vt05-operations>div')[1];
        if (rooms.total>0 && !rooms.unknown) {
            const value=roomNode.querySelector('.vt05-operation-value');value.replaceChildren();
            value.append(document.createTextNode((100*rooms.occupied/rooms.total).toLocaleString('vi-VN',{maximumFractionDigits:1})+'% '));
            const small=document.createElement('small');small.textContent=rooms.occupied+'/'+rooms.total+' phòng';value.append(small);
            roomNode.querySelectorAll('dd').forEach((node,i)=>node.textContent=[rooms.occupied,rooms.ready,rooms.cleaning][i]);
            const track=roomNode.querySelector('.vt05-track');track.replaceChildren();
            [rooms.occupied,rooms.ready,rooms.cleaning].forEach((count,i)=>{const bar=document.createElement('span');bar.style.width=(100*count/rooms.total)+'%';bar.style.background=['#a38aeb','#c9ede1','#f5b969'][i];track.append(bar);});
            track.setAttribute('aria-label','Phân bố '+rooms.total+' phòng: '+rooms.occupied+' đang sử dụng, '+rooms.ready+' sẵn sàng, '+rooms.cleaning+' chờ vệ sinh.');
        } else if (!rooms.total) {
            roomNode.querySelector('.vt05-operation-value').textContent='Chưa có phòng trong phạm vi thống kê.';
        } else {
            roomNode.querySelector('.vt05-operation-value').title='Có phòng bảo trì hoặc ngừng hoạt động; mẫu số sử dụng chưa được xác nhận.';
        }
        root.dataset.state='PARTIAL_DATA';
        root.querySelector('.vt05-status').textContent='Cập nhật '+stamp(snapshot.reference)+'. Đã kết nối đơn hàng, tồn và phòng; các chỉ số chưa đủ nguồn hiển thị —.';
    }
    async function loadStock() {
        const version=++detailRevision;
        body.textContent='Đang tải sản phẩm dưới định mức…';
        try {
            const response=await P.api('api/kho.php?phan_he=ton-kho&action=danh-sach&tinh_trang=ton-thap&page=1');
            if (version!==detailRevision || active!=='stock' || panel.hidden) return;
            const data=response.data;body.replaceChildren();
            const note=document.createElement('p');note.textContent='Snapshot đếm: '+snapshot.stockCount+' SKU · '+new Date(snapshot.reference).toLocaleString('vi-VN',{timeZone:snapshot.timezone})+'. Danh sách dưới đây được tải tại thời điểm mở panel.';body.append(note);
            for(const row of data.items){const article=document.createElement('article'),name=document.createElement('p'),quantity=document.createElement('p');name.textContent=row.Ma_SKU+' · '+row.Ten_SP+' · '+row.Ten_Phan_Loai;quantity.textContent='Khả dụng '+row.SL_Kha_Dung+' / tối thiểu '+row.Dinh_Muc_Ton_Toi_Thieu;article.append(name,quantity);body.append(article);}
            if(!data.items.length){const empty=document.createElement('p');empty.textContent='Không có sản phẩm dưới định mức tại thời điểm tải.';body.append(empty);}
            const link=document.createElement('a');link.href='index.php?'+new URLSearchParams({trang:'branch-kho',tinh_trang:'ton-thap'});link.textContent=data.has_more?'Xem toàn bộ sản phẩm trong Kho hàng →':'Mở Kho hàng →';body.append(link);
        } catch(error) { if(version===detailRevision && active==='stock' && !panel.hidden){body.textContent='Không tải được danh sách: '+error.message;} }
    }
    if (snapshot) renderSnapshot();
})();
