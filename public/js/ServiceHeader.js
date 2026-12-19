'use strict';
(() => {
    const count = document.getElementById('service-alert-count');
    const list = document.getElementById('service-alert-list');
    if (!count || !list) return;
    let revision = 0;
    async function refresh() {
        const current = ++revision;
        try {
            const {data} = await P.api('api/dich-vu-dat-lich.php?action=tong-quan');
            if (current !== revision) return;
            const route = ({VT02:'le-tan-chi-tiet-lich-dat',VT03:'care-assignments',VT05:'branch-bookings',VT06:'system-reports'})[source.role];
            count.textContent = data.Chua_Doc;
            count.title='Cập nhật gần đây chưa đọc trong phiên';
            list.innerHTML = '<strong>Cập nhật gần đây</strong><small>Chưa đọc trong phiên</small>' + data.Thong_Bao.map(n =>
                `<a data-notice="${esc(n.Ma_Thong_Bao)}" data-read="${n.Da_Doc}" href="${esc(n.Ma_DH?P.url(({VT02:'le-tan-chi-tiet-don-hang',VT05:'branch-orders',VT06:'system-orders'})[source.role],{id:n.Ma_DH}):P.url(route,{id:n.Ma_DL}))}"><b>${esc(n.Noi_Dung)}</b><small>${P.serviceCode(n.Ma_DL||n.Ma_DH)} · ${P.serviceTime(n.Thoi_Diem)}</small></a>`
            ).join('') + (data.Thong_Bao.length ? '' : '<p>Chưa có cập nhật.</p>');
        } catch (error) {
            if (current !== revision) return;
            count.textContent = '—';
            list.textContent = error.message;
        }
    }
    list.addEventListener('click',async e=>{
        const link=e.target.closest('a[data-notice]');
        if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        try{await P.api('api/dich-vu-dat-lich.php?action=danh-dau-da-doc',{method:'POST',body:{ma_thong_bao:link.dataset.notice}});}catch(error){notify(error.message);}
        location.assign(link.href);
    });
    if(document.getElementById('vh-data')||document.getElementById('staff-order-view')){
        const menu=document.getElementById('staff-menu-toggle'), sidebar=document.getElementById('staff-sidebar'), backdrop=document.getElementById('staff-sidebar-backdrop');
        menu?.addEventListener('click',()=>{
            if(matchMedia('(min-width:901px)').matches){document.querySelector('.staff-shell')?.classList.toggle('is-collapsed');return;}
            const open=sidebar?.classList.toggle('is-open');if(backdrop)backdrop.hidden=!open;menu.setAttribute('aria-expanded',String(!!open));
        });
        backdrop?.addEventListener('click',()=>{sidebar?.classList.remove('is-open');backdrop.hidden=true;menu?.setAttribute('aria-expanded','false');});
    }
    if (document.getElementById('service-workspace') || document.getElementById('vh-data') || document.getElementById('staff-order-view')) {
        document.getElementById('staff-logout')?.addEventListener('click', async event => {
            const button=event.currentTarget;
            button.disabled=true;
            try {
                await P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'});
                location.assign(P.url('trang-chu'));
            } catch(error) { notify(error.message); button.disabled=false; }
        });
        document.querySelector('[data-staff-profile]')?.addEventListener('click', async () => {
            try {
                const {data}=await P.api('api/xac-thuc.php?action=thong-tin-ca-nhan');
                modal(`<h2>Hồ sơ nhân viên</h2><p>${esc(data.Ho_Ten)}</p><p>${esc(data.Email)} · ${esc(data.SDT)}</p><p>${esc(data.Ten_VT)} · ${esc(source.admin.branchName)}</p>`);
            } catch(error) {notify(error.message);}
        });
    }
    document.addEventListener('pawnest:service-changed',refresh);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});

    setInterval(()=>{if(!document.hidden)refresh();},30000);
    void refresh();
})();
