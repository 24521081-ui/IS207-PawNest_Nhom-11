'use strict';

async function ganThaoTacDon(actions, feedback, don, refresh) {
    const id = don.Ma_DH;
    const pendingDemo = don.demo === true && don.thanh_toan.some(gd =>
        gd.Loai_GD === 'Thanh Toán' && gd.Cong_Thanh_Toan === 'PAWNEST_DEMO' && gd.Trang_Thai === 'Chờ Xác Nhận');
    const canConfirmDemo = don.Phuong_Thuc_TT === 'Trực Tuyến' && don.Trang_Thai === 'Chờ Thanh Toán' ||
        don.Phuong_Thuc_TT === 'COD' && (don.Trang_Thai === 'Đang Giao' || don.Ma_PTG === 'PTG03' && don.Trang_Thai === 'Đang Chuẩn Bị');
    if (pendingDemo && canConfirmDemo && ['VT02','VT05','VT06'].includes(source.role)) {
        const notice = document.createElement('p');
        notice.textContent = 'Chỉ xác nhận giao dịch mô phỏng. Không chuyển tiền thật.';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'staff-button staff-button-primary';
        button.textContent = 'Xác nhận thanh toán demo';
        actions.append(notice, button);
        button.addEventListener('click', () => {
            if (button.disabled) return;
            modal(`<h2>Xác nhận thanh toán demo</h2><p>Đơn ${esc(id)} · ${money(don.Tong_Tien)}</p>
                <p>Chỉ mô phỏng. Không chuyển tiền thật.</p><p id="demo-order-error" role="alert"></p>
                <button type="button" class="btn" id="demo-order-confirm">Xác nhận demo</button>`);
            $('#demo-order-confirm').addEventListener('click', async event => {
                const confirmButton = event.currentTarget;
                if (confirmButton.disabled) return;
                confirmButton.disabled = button.disabled = true;
                try {
                    const {data} = await P.api('api/thanh-toan.php?' + new URLSearchParams({action:'xac-nhan-demo',id}), {method:'POST',body:{}});
                    closeModal();
                    notify(data.Trang_Thai === 'Thành Công' ? 'Đã xác nhận thanh toán demo.' : data.Trang_Thai_Don + ' · ' + data.Trang_Thai);
                    await refresh();
                } catch (error) {
                    const message = error.message || 'Chưa rõ kết quả. Tải lại đơn trước khi thử xác nhận lại.';
                    feedback.textContent = message;
                    const errorPanel = $('#demo-order-error');
                    if (errorPanel) errorPanel.textContent = message;
                    if (error.status === 401) P.profileError(error);
                    confirmButton.disabled = button.disabled = false;
                }
            });
        });
    }
    if (don.Trang_Thai === 'Chờ Xử Lý') {
        const nut = document.createElement('button');
        nut.className = 'staff-button staff-button-primary';
        nut.textContent = 'Tiếp nhận đơn';
        actions.append(nut);
        nut.addEventListener('click', async () => {
            nut.disabled = true;
            try {
                await P.api('api/don-hang.php?' + new URLSearchParams({action:'tiep-nhan',id}), {method:'POST',body:{}});
                await refresh();
            } catch (error) {
                feedback.textContent = error.message;
                nut.disabled = false;
            }
        });
    }
    if (['Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị'].includes(don.Trang_Thai)
        && !don.lich_su.some(moc => moc.Loai_Bien_Dong === 'ORDER_OUT')) {
        const formHuy = document.createElement('form');
        formHuy.innerHTML = '<label class="field">Lý do hủy<textarea name="reason" required maxlength="1000"></textarea></label>'
            + '<button type="submit" class="staff-button staff-button-danger-outline">Hủy đơn</button>';
        actions.append(formHuy);
        formHuy.addEventListener('submit', async event => {
            event.preventDefault();
            const nut = formHuy.querySelector('button');
            nut.disabled = true;
            try {
                await P.api('api/don-hang.php?' + new URLSearchParams({action:'van-hanh-huy',id}),
                    {method:'POST',body:Object.fromEntries(new FormData(formHuy))});
                await refresh();
            } catch (error) {
                feedback.textContent = error.message;
                nut.disabled = false;
            }
        });
    }
    await hienNutPhieuBanHang(actions, don.Ma_DH, 'staff-button staff-button-primary');
}

async function hienDonVanHanh() {
    const vung = document.querySelector('#staff-orders');
    if (!vung) return;
    const quanLy = source.role === 'VT05';
    const trangDanhSach = quanLy ? 'quan-ly-don-mua' : 'le-tan-don-hang';
    const trangChiTiet = quanLy ? 'quan-ly-chi-tiet-don-mua' : 'le-tan-chi-tiet-don-hang';
    const query = new URLSearchParams(location.search);
    const id = query.get('id') || '';
    try {
        if (vung.dataset.view === 'order-detail') {
            const {data: don} = await P.api('api/don-hang.php?' + new URLSearchParams({action:'van-hanh-chi-tiet',id}));
            vung.innerHTML = '<section class="staff-card"><a class="staff-table-link" href="' + esc(P.url(trangDanhSach))
                + '">← Danh sách</a><h2>' + esc(don.Ma_DH) + '</h2><p>' + esc(don.Ma_CN + ' · ' + don.Trang_Thai)
                + '</p><p>' + esc(don.Ten_Nguoi_Nhan + ' · ' + (don.SDT_Nguoi_Nhan ?? '') + ' · ' + don.Dia_Chi_Giao_Hang)
                + '</p><div class="staff-order-items">' + don.items.map(dong => '<p>' + esc(dong.Ten_Hang_Khi_Dat)
                    + ' × ' + dong.So_Luong + ' · ' + money(dong.Don_Gia_Khi_Dat) + '</p>').join('')
                + '</div><p>Phí giao ' + money(don.Phi_Giao) + ' · Voucher ' + esc(don.Ma_Voucher ?? 'Không áp dụng')
                + '</p><p>' + esc(don.Phuong_Thuc_TT + ' · ' + (don.thanh_toan.find(gd => gd.Trang_Thai === 'Cần Hoàn Tiền')?.Trang_Thai ?? don.thanh_toan.at(-1)?.Trang_Thai ?? 'Chưa ghi nhận'))
                + '</p><p>' + esc(don.tai_chinh?.thong_bao || '') + '</p><strong>' + money(don.Tong_Tien) + '</strong><div class="staff-action-stack"></div>'
                + '<p role="status"></p></section>';
            await ganThaoTacDon(vung.querySelector('.staff-action-stack'), vung.querySelector('[role=status]'), don, hienDonVanHanh);
            return;
        }
        const loc = {q: query.get('q') || '', status: query.get('status') || '', nhom: query.get('nhom') || ''};
        const {data} = await P.api('api/don-hang.php?' + new URLSearchParams({
            action:'van-hanh-danh-sach', page:query.get('page') || '1', ...loc
        }));
        vung.innerHTML = '<section class="staff-card staff-filter-card"><h2>Đơn hàng sản phẩm</h2>'
            + '<form class="staff-filter-form"><label>Mã đơn<input name="q" maxlength="100"></label>'
            + '<label>Trạng thái<select name="status"><option value="">Tất cả</option></select></label>'
            + '<button class="staff-button staff-button-primary">Lọc dữ liệu</button></form></section>'
            + '<section class="staff-card">' + (data.items.length ? '<table class="staff-table"><thead><tr>'
                + '<th>Mã đơn</th><th>Người nhận</th><th>Trạng thái</th><th>Tổng tiền</th></tr></thead><tbody>'
                + data.items.map(don => '<tr><td data-label="Mã đơn"><a class="staff-table-link" href="'
                    + esc(P.url(trangChiTiet,{id:don.Ma_DH})) + '">' + esc(don.Ma_DH) + '</a></td>'
                    + '<td data-label="Người nhận">' + esc(don.Ten_Nguoi_Nhan ?? '') + '</td>'
                    + '<td data-label="Trạng thái">' + esc(don.Trang_Thai) + '</td>'
                    + '<td data-label="Tổng tiền">' + money(don.Tong_Tien) + '</td></tr>').join('') + '</tbody></table>'
                : '<p>Không tìm thấy đơn.</p>') + '<div class="staff-action-stack"></div></section>';
        const form = vung.querySelector('form');
        form.elements.q.value = loc.q;
        form.elements.status.append(...['Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy']
            .map(s => new Option(s,s)));
        form.elements.status.value = loc.status;
        form.addEventListener('submit', event => {
            event.preventDefault();
            location.assign(P.url(trangDanhSach, Object.fromEntries(new FormData(form))));
        });
        for (const [co, page, label] of [[data.page > 1, data.page - 1,'Trang trước'],[data.has_more,data.page + 1,'Trang sau']]) {
            if (!co) continue;
            const a = document.createElement('a');
            a.className = 'staff-button';
            a.textContent = label;
            a.href = P.url(trangDanhSach,{page,...loc});
            vung.querySelector('.staff-action-stack').append(a);
        }
    } catch (error) {
        vung.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    }
}

void hienDonVanHanh();

(() => {
    const root=document.getElementById('staff-order-view');
    if(!root)return;
    const params=new URLSearchParams(location.search);
    const customerDirectory = source.managementUrls?.customers;
    let q='',status='',group=params.get('nhom')||'',revision=0;
    const states=['','Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy'];
    const badge=value=>`<span class="service-badge" data-status="${esc(value)}">${esc(value)}</span>`;
    const amount=value=>esc(money(Number(value)));
    async function load(){
        const current=++revision;
        root.innerHTML='<p role="status">Đang tải đơn hàng…</p>';
        try {
            const query={action:'danh-sach-van-hanh',q,trang_thai:status,nhom:group};
            const fetchPage=async page=>(await P.api('api/don-hang.php?'+new URLSearchParams({...query,page}))).data;
            const data=await fetchPage(1);
            if(current!==revision)return;
            const row=({row:d,rank})=>`<tr><td class="service-code">${P.tableCode(d.Ma_DH)}</td>${source.role==='VT06'?`<td>${esc(d.Ma_CN)}</td>`:''}<td>${esc(d.Ten_Nguoi_Nhan)}</td><td>${P.tableTime(d.Ngay_Tao)}</td><td>${P.tableBadge(d.Trang_Thai,rank)}</td><td>${amount(d.Tong_Tien)}</td><td><button class="btn secondary" data-order-id="${esc(d.Ma_DH)}">Chi tiết</button></td></tr>`;
            root.innerHTML=`<form class="panel service-filter"><input name="q" aria-label="Tìm mã đơn, tên hoặc số điện thoại" placeholder="Tìm mã đơn, tên hoặc số điện thoại" value="${esc(q)}"><label>Trạng thái<select name="status">${states.map(s=>`<option value="${esc(s)}" ${s===status?'selected':''}>${esc(s||'Tất cả')}</option>`).join('')}</select></label><label>Nhóm đơn<select name="nhom"><option value="" ${group?"":"selected"}>Tất cả</option><option value="dang-xu-ly" ${group==="dang-xu-ly"?"selected":""}>Đang xử lý</option></select></label><button class="btn">Tìm</button>${customerDirectory?`<a href="${esc(customerDirectory)}">Tra cứu khách hàng</a>`:''}</form><div class="service-table-wrap"><table class="service-table"><thead><tr><th>Mã đơn</th>${source.role==='VT06'?'<th>Chi nhánh</th>':''}<th>Người nhận</th><th>Ngày tạo</th><th>Trạng thái</th><th>Tổng tiền</th><th>Thao tác</th></tr></thead><tbody></tbody></table>${data.items.length?'':'<p>Chưa có đơn phù hợp.</p>'}</div>`;
            await P.scrollTable(root.querySelector('.service-table-wrap'),data,{
                key:'Ma_DH',fetchPage,active:()=>current===revision,
                prepare:(items,now)=>items.map(d=>P.orderTask(d,now)),
                render:items=>items.map(row).join('')
            });
        }catch(error){if(current===revision)root.innerHTML=`<p role="alert">${esc(error.message)}</p><button class="btn" data-order-retry>Thử lại</button>`;}
    }
    function orderDetail(id) {
        const dialog=ChiTiet.open(root,'Chi tiết đơn hàng','');
        const content=dialog.querySelector('.ct-content');
        const canManage = ['VT02','VT05'].includes(source.role);
        let changed = false;
        dialog.addEventListener('close', () => { if(changed) void load(); }, {once:true});
        async function refresh(){
            content.textContent='Đang tải đơn hàng…';
            try {
                const {data:d}=await P.api('api/don-hang.php?'+new URLSearchParams({action:canManage ? 'van-hanh-chi-tiet' : 'chi-tiet-van-hanh',id}));
                content.innerHTML=ChiTiet.fields([
                    ['Mã đơn',d.Ma_DH],['Trạng thái',d.Trang_Thai],['Chi nhánh',d.Ma_CN],
                    ['Ngày tạo',P.serviceTime(d.Ngay_Tao)],['Thanh toán',d.Phuong_Thuc_TT],
                    ['Người nhận',d.Ten_Nguoi_Nhan],['Điện thoại',d.SDT_Nguoi_Nhan],['Địa chỉ giao hàng',d.Dia_Chi_Giao_Hang]
                ])+`<h3>Sản phẩm</h3><div class="service-table-wrap"><table class="service-table"><thead><tr><th>Sản phẩm/SKU</th><th>Số lượng</th><th>Đơn giá</th></tr></thead><tbody>${d.items.map(x=>`<tr><td>${esc(x.Ten_Hang_Khi_Dat)}<small>${esc(x.Ma_SKU)}</small></td><td>${esc(x.So_Luong)}</td><td>${amount(x.Don_Gia_Khi_Dat)}</td></tr>`).join('')}</tbody></table></div><div class="service-money"><div><small>Tiền hàng</small><b>${amount(d.Tien_Hang)}</b></div><div><small>Phí giao</small><b>${amount(d.Phi_Giao)}</b></div><div><small>Giảm giá</small><b>${amount(Number(d.Giam_Tien_Hang)+Number(d.Giam_Phi_Giao))}</b></div><div><small>Tổng tiền</small><b>${amount(d.Tong_Tien)}</b></div></div>`;
                if(canManage){
                    content.insertAdjacentHTML('beforeend','<div class="staff-action-stack"></div><p role="status"></p>');
                    await ganThaoTacDon(content.querySelector('.staff-action-stack'), content.querySelector('[role=status]'), d, async () => {
                        changed = true;
                        if(dialog.open) await refresh();
                    });
                }
            } catch(error) {
                content.innerHTML=`<p role="alert">${esc(error.message)}</p><button class="btn">Thử lại</button>`;
                content.querySelector('button').onclick=refresh;
            }
        }
        void refresh();
    }
    root.addEventListener('click',e=>{
        const id=e.target.closest('[data-order-id]')?.dataset.orderId;
        if(id)orderDetail(id);
    });
    root.addEventListener('submit',e=>{e.preventDefault();const form=new FormData(e.target);q=String(form.get('q')||'').trim();status=String(form.get('status')||'');group=String(form.get('nhom')||'');void load();});
    root.addEventListener('click',e=>{if(e.target.closest('[data-order-retry]'))void load();});
    P.pageRender=load;
    void load().then(()=>{if(params.get('id'))orderDetail(params.get('id'));});
})();
