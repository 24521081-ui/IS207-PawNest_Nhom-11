'use strict';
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
        async function refresh(){
            content.textContent='Đang tải đơn hàng…';
            try {
                const {data:d}=await P.api('api/don-hang.php?'+new URLSearchParams({action:'chi-tiet-van-hanh',id}));
                content.innerHTML=ChiTiet.fields([
                    ['Mã đơn',d.Ma_DH],['Trạng thái',d.Trang_Thai],['Chi nhánh',d.Ma_CN],
                    ['Ngày tạo',P.serviceTime(d.Ngay_Tao)],['Thanh toán',d.Phuong_Thuc_TT],
                    ['Người nhận',d.Ten_Nguoi_Nhan],['Điện thoại',d.SDT_Nguoi_Nhan],['Địa chỉ giao hàng',d.Dia_Chi_Giao_Hang]
                ])+`<h3>Sản phẩm</h3><div class="service-table-wrap"><table class="service-table"><thead><tr><th>Sản phẩm/SKU</th><th>Số lượng</th><th>Đơn giá</th></tr></thead><tbody>${d.items.map(x=>`<tr><td>${esc(x.Ten_Hang_Khi_Dat)}<small>${esc(x.Ma_SKU)}</small></td><td>${esc(x.So_Luong)}</td><td>${amount(x.Don_Gia_Khi_Dat)}</td></tr>`).join('')}</tbody></table></div><div class="service-money"><div><small>Tiền hàng</small><b>${amount(d.Tien_Hang)}</b></div><div><small>Phí giao</small><b>${amount(d.Phi_Giao)}</b></div><div><small>Giảm giá</small><b>${amount(Number(d.Giam_Tien_Hang)+Number(d.Giam_Phi_Giao))}</b></div><div><small>Tổng tiền</small><b>${amount(d.Tong_Tien)}</b></div></div>`;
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
