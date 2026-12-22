'use strict';
(() => {
    const root=document.getElementById('warehouse-overview');
    if(!root)return;
    const $=id=>document.getElementById(id), esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const menu=$('staff-menu-toggle');
    const clock=$('reception-clock');
    if(clock)clock.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
    const data=!!window.warehouseOverviewLive ? window.warehouseOverviewLive : null;
    if(!data){
        $('wo-low').innerHTML='<p class="wo-message">Dữ liệu chưa khả dụng. Chưa có API kho theo chi nhánh được kết nối.</p>';
        $('wo-more').hidden=true;
        return;
    }
    if(window.warehouseReceiptLive){
        const receipts=window.warehouseReceiptLive.receipts.filter(r=>r.status==='Nháp');
        data.documents[0]={title:'Phiếu nhập kho',route:'warehouse-inbound',state:'Nháp',count:receipts.length,rows:receipts.map(r=>[r.id,window.warehouseReceiptLive.suppliers.find(s=>s.id===r.supplier)?.name||'Chưa có nhà cung cấp',new Set(r.lines.map(l=>l.sku)).size+' mặt hàng'])};
    }
    if(window.warehouseCountLive){const counts=window.warehouseCountLive.filter(r=>r.status==='Nháp');data.documents[1]={title:'Phiếu kiểm kê',route:'warehouse-stocktake',state:'Nháp',count:counts.length,rows:counts.map(r=>[r.id,'Kiểm kê mẫu',r.lines.filter(l=>l.system!==l.count).length+' mặt hàng lệch'])};}
    const S=window.WarehouseStatus, keys=Object.keys(S.meta), labels=keys.map(k=>S.meta[k].label);
    const summary=S.summarize(data.inventory);
    data.items=data.inventory.filter(i=>S.classify(i)==='NEED_REPLENISHMENT').sort(S.compare).map(i=>[i.sku,i.name,i.variant,i.actual,i.reserved,i.available,i.minimum,i.unit,2]);
    const inventoryUrl=(key)=>{const u=new URL(document.querySelector('.staff-nav a[href*="warehouse-inventory"]').href);['q','category','page','inventoryStatus'].forEach(k=>u.searchParams.delete(k));u.searchParams.set('inventoryStatus',key);return u.href;};
    $('wo-more').href=inventoryUrl('NEED_REPLENISHMENT');
    $('wo-stock').innerHTML=`<div class="wo-stock-summary"><div class="wo-total">${summary.total}<small>Mặt hàng quản lý</small></div><div class="wo-bars">${keys.map((key,i)=>{const count=summary.counts[key],ratio=summary.total?100*count/summary.total:0;return `<button class="wo-bar" data-filter="${i}" title="${labels[i]}: ${count} SKU · ${ratio.toFixed(1)}%"><span>${labels[i]}</span><span class="wo-track"><i class="wo-tone-${i}" style="width:${ratio}%"></i></span><span>${count}</span></button>`;}).join('')}</div></div>${summary.invalid?`<p>${summary.invalid} SKU có dữ liệu không hợp lệ.</p>`:''}`;
    const chosen=new Set();
    let previewLimit=1;
    const visibleItems=()=>data.items.slice(0,previewLimit);
    function renderRows(){
        $('wo-low').innerHTML=`<table class="wo-table"><thead><tr><th><input id="wo-all" type="checkbox" aria-label="Chọn tất cả mặt hàng đang hiển thị"></th><th>Sản phẩm</th><th>Khả dụng</th><th>Tối thiểu</th><th><span class="wo-sr">Chi tiết</span></th></tr></thead><tbody>${visibleItems().map(item=>`<tr data-sku="${esc(item[0])}"><td><input type="checkbox" data-select="${esc(item[0])}" aria-label="Chọn ${esc(item[1])}" ${chosen.has(item[0])?'checked':''}></td><td><button data-detail="${esc(item[0])}">${esc(item[1])}<small>${esc(item[2])}</small></button></td><td class="wo-value-${item[8]}">${item[5]} ${esc(item[7])}</td><td>${item[6]} ${esc(item[7])}</td><td><button data-detail="${esc(item[0])}" aria-label="Chi tiết ${esc(item[1])}">›</button></td></tr>`).join('')}</tbody></table>`;
        syncSelection();
    }
    function syncSelection(){
        const visible=visibleItems().filter(i=>!window.WarehouseWorkspace?.hasSku(i[0])),count=visible.filter(item=>chosen.has(item[0])).length;
        $('wo-all').checked=count===visible.length && count>0;
        $('wo-all').indeterminate=count>0 && count<visible.length;
        $('wo-create').disabled=chosen.size===0;
        $('wo-create').textContent='＋ Lập phiếu nhập'+(chosen.size?' ('+chosen.size+')':'');
        root.querySelectorAll('[data-select]').forEach(box=>{box.checked=chosen.has(box.dataset.select);box.closest('tr').classList.toggle('is-checked',box.checked);});
    }
    $('wo-low').addEventListener('change',event=>{
        const box=event.target;
        if(box.id==='wo-all')visibleItems().filter(i=>!window.WarehouseWorkspace?.hasSku(i[0])).forEach(item=>box.checked?chosen.add(item[0]):chosen.delete(item[0]));
        else if(box.dataset.select)box.checked?chosen.add(box.dataset.select):chosen.delete(box.dataset.select);
        syncSelection();
    });

    $('wo-docs').innerHTML=data.documents.map((group,index)=>`<div class="wo-document-group"><a class="wo-document-header" href="${esc(document.querySelector(`.staff-nav a[href*="${group.route}"]`).href+(group.state?(group.route==='warehouse-stocktake'?'&countStatus=':'&receiptStatus=')+encodeURIComponent(group.state):''))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM9 11h6M9 15h6"/></svg><span><strong>${esc(group.title)}</strong><small>${esc(group.state||'Chờ duyệt')}</small></span><span class="wo-doc-count" aria-label="${group.count} ${esc(group.title)} ${esc(group.state||'Chờ duyệt')}">${group.count}</span><span>›</span></a><div class="wo-document-list">${group.rows.map((row,i)=>`<button data-document="${index}:${i}"><span>${esc(row[0])}<small>${esc(row[1])}</small></span><small>${esc(row[2])}</small></button>`).join('')}</div></div>`).join('');
    $('wo-activity').innerHTML='<small class="wo-date">Ngày mẫu, 21/12/2026</small><div class="wo-timeline">'+data.events.map((event,i)=>`<button data-event="${i}"><time>${esc(event[0])}</time><span>${esc(event[1])}<small>${esc(event[2])}</small></span></button>`).join('')+'</div>';
    let active=null,opener=null;
    const closePanel=()=>{ $('wo-panel').hidden=true;opener?.classList.remove('is-selected');opener?.setAttribute('aria-expanded','false');active=null;opener?.focus();};
    function panel(key,button,title,rows){
        if(active===key){closePanel();return;}
        opener?.classList.remove('is-selected');opener?.setAttribute('aria-expanded','false');
        active=key;opener=button;button.classList.add('is-selected');button.setAttribute('aria-expanded','true');
        $('wo-panel-title').textContent=title;
        $('wo-panel-content').innerHTML='<p class="wo-preview">Chi tiết mẫu · Chỉ đọc</p><dl>'+rows.map(([label,value])=>`<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`).join('')+'</dl>';
        $('wo-panel').hidden=false;
    }
    root.addEventListener('click',event=>{
        if(event.target.closest('input'))return;
        const button=event.target.closest('button') || event.target.closest('tr[data-sku]')?.querySelector('[data-detail]');if(!button)return;
        if(button.dataset.detail){const item=data.items.find(row=>row[0]===button.dataset.detail);panel(item[0],button,item[1],[['Phiên bản',item[2]],['SKU',item[0]],['Tồn thực tế',`${item[3]} ${item[7]}`],['Giữ chỗ',item[4]],['Khả dụng',item[5]],['Tối thiểu',item[6]],['Tình trạng',S.meta.NEED_REPLENISHMENT.label]]);}
        if(button.dataset.document){const [group,index]=button.dataset.document.split(':').map(Number),row=data.documents[group].rows[index];panel('doc'+button.dataset.document,button,row[0],[['Loại phiếu',data.documents[group].title],['Trạng thái',data.documents[group].state||'Chờ duyệt (mẫu giao diện)'],['Nội dung',row[1]],['Phạm vi',row[2]],['Chi tiết mặt hàng / ngày lập / người lập','Chưa có nguồn dữ liệu; không suy diễn.']]);}
        if(button.dataset.event){const row=data.events[Number(button.dataset.event)];panel('event'+button.dataset.event,button,row[1],[['Thời gian mẫu',`21/12/2026 ${row[0]}`],['Tham chiếu',row[2]],['Người thực hiện / lý do','Chưa có nguồn dữ liệu.']]);}
        if(button.hasAttribute('data-filter'))window.WarehouseWorkspace.navigate('warehouse-inventory',{inventoryStatus:keys[Number(button.dataset.filter)]});
    });
    window.addEventListener('warehouse-selection-clear',()=>{chosen.clear();syncSelection();});
    $('wo-close').addEventListener('click',closePanel);
    document.addEventListener('keydown',event=>{if(event.key==='Escape' && active!==null)closePanel();});
    const resize=()=>{const next=Math.max(1,Math.floor((innerHeight-430)/55));if(next!==previewLimit){previewLimit=next;renderRows();}};
    addEventListener('resize',resize);resize();renderRows();
})();
