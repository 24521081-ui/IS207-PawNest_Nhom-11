'use strict';
(() => {
    const root=document.getElementById('staff-order-view');
    if(!root)return;
    const params=new URLSearchParams(location.search);
    const route=source.role==='VT02'?'le-tan-don-hang':source.role==='VT05'?'branch-orders':'system-orders';
    const detailRoute=source.role==='VT02'?'le-tan-chi-tiet-don-hang':route;
    let page=1,q='',status='',group=params.get('nhom')||'',revision=0;
    const states=['','Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy'];
    const badge=value=>`<span class="service-badge" data-status="${esc(value)}">${esc(value)}</span>`;
    const amount=value=>esc(money(Number(value)));
    async function load(){
        const current=++revision;
        root.innerHTML='<p role="status">Đang tải đơn hàng…</p>';
        try {
            if(params.has('id')){
                const {data:d}=await P.api('api/don-hang.php?'+new URLSearchParams({action:'chi-tiet-van-hanh',id:params.get('id')}));
                if(current!==revision)return;
                root.innerHTML=`<section class="panel"><a href="${esc(P.url(route))}">← Danh sách đơn</a><h2>Đơn hàng ${P.serviceCode(d.Ma_DH)} ${badge(d.Trang_Thai)}</h2><p>${esc(d.Ma_CN)} · ${P.serviceTime(d.Ngay_Tao)} · ${esc(d.Phuong_Thuc_TT)}</p><p>${esc(d.Ten_Nguoi_Nhan)} · ${esc(d.SDT_Nguoi_Nhan||'')}</p><p>${esc(d.Dia_Chi_Giao_Hang||'')}</p><div class="service-table-wrap"><table class="service-table"><thead><tr><th>Sản phẩm/SKU</th><th>Số lượng</th><th>Đơn giá</th></tr></thead><tbody>${d.items.map(x=>`<tr><td>${esc(x.Ten_Hang_Khi_Dat)}<small>${esc(x.Ma_SKU)}</small></td><td>${esc(x.So_Luong)}</td><td>${amount(x.Don_Gia_Khi_Dat)}</td></tr>`).join('')}</tbody></table></div><div class="service-money"><div><small>Tiền hàng</small><b>${amount(d.Tien_Hang)}</b></div><div><small>Phí giao</small><b>${amount(d.Phi_Giao)}</b></div><div><small>Giảm giá</small><b>${amount(Number(d.Giam_Tien_Hang)+Number(d.Giam_Phi_Giao))}</b></div><div><small>Tổng tiền</small><b>${amount(d.Tong_Tien)}</b></div></div></section>`;
                return;
            }
            const {data}=await P.api('api/don-hang.php?'+new URLSearchParams({action:'danh-sach-van-hanh',page,q,trang_thai:status,nhom:group}));
            if(current!==revision)return;
            root.innerHTML=`<form class="panel service-filter"><input name="q" aria-label="Tìm mã đơn, tên hoặc số điện thoại" placeholder="Tìm mã đơn, tên hoặc số điện thoại" value="${esc(q)}"><label>Trạng thái<select name="status">${states.map(s=>`<option value="${esc(s)}" ${s===status?'selected':''}>${esc(s||'Tất cả')}</option>`).join('')}</select></label><button class="btn">Tìm</button><a href="${esc(P.url(route))}">Tất cả</a><a href="${esc(P.url(route,{nhom:'dang-xu-ly'}))}">Đang xử lý</a></form><p>${data.pagination.total} đơn trực tuyến</p><div class="service-table-wrap"><table class="service-table"><thead><tr><th>Mã đơn</th>${source.role==='VT06'?'<th>Chi nhánh</th>':''}<th>Người nhận</th><th>Ngày tạo</th><th>Trạng thái</th><th>Tổng tiền</th><th>Thao tác</th></tr></thead><tbody>${data.items.map(d=>`<tr><td class="service-code">${P.serviceCode(d.Ma_DH)}</td>${source.role==='VT06'?`<td>${esc(d.Ma_CN)}</td>`:''}<td>${esc(d.Ten_Nguoi_Nhan)}<small>${esc(d.SDT_Nguoi_Nhan||'')}</small></td><td>${P.serviceTime(d.Ngay_Tao)}</td><td>${badge(d.Trang_Thai)}</td><td>${amount(d.Tong_Tien)}</td><td><a href="${esc(P.url(detailRoute,{id:d.Ma_DH}))}">Chi tiết</a></td></tr>`).join('')}</tbody></table>${data.items.length?'':'<p>Chưa có đơn phù hợp.</p>'}</div><nav><button class="btn secondary" data-order-page="${page-1}" ${page<=1?'disabled':''}>Trang trước</button> <span>Trang ${page} / ${Math.max(1,data.pagination.total_pages)}</span> <button class="btn secondary" data-order-page="${page+1}" ${page>=data.pagination.total_pages?'disabled':''}>Trang sau</button></nav>`;
        }catch(error){if(current===revision)root.innerHTML=`<p role="alert">${esc(error.message)}</p><button class="btn" data-order-retry>Thử lại</button>`;}
    }
    root.addEventListener('submit',e=>{e.preventDefault();const form=new FormData(e.target);q=String(form.get('q')||'').trim();status=String(form.get('status')||'');page=1;void load();});
    root.addEventListener('click',e=>{const button=e.target.closest('[data-order-page],[data-order-retry]');if(!button)return;if(button.dataset.orderPage)page=Number(button.dataset.orderPage);void load();});
    P.pageRender=load;
    void load();
})();
