'use strict';
(() => {
 const host=document.getElementById('warehouse-workspace');if(!host)return;
 const $=id=>document.getElementById('wr-'+id),S=window.WarehouseStatus;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const source=!!window.warehouseOverviewLive?window.warehouseReceiptLive:null;
 const inventory=!!window.warehouseOverviewLive?window.warehouseOverviewLive?.inventory||[]:[];
 const draft=new window.WarehouseReceiptDraft(source,inventory), routes=['warehouse-dashboard','warehouse-inventory','warehouse-inbound','warehouse-stocktake'];
 const titles=['Tổng quan','Tồn kho','Phiếu nhập kho','Kiểm kê'];
 let current=host.dataset.page,form=false,picking=false,query='',supplier='',status='',page=1,active=null,opener=null,confirmAction=null;
 const rows=source?.receipts||[],pageSize=20;
 const supplierName=id=>source?.suppliers.find(s=>s.id===id)?.name||'Chưa có dữ liệu nhà cung cấp';
 const fmt=q=>S.formatQuantity(q);
 const dot=state=>`<span class="wr-dot ${state==='Đã Duyệt'?'approved':state==='Đã Hủy'?'cancelled':''}"></span>${esc(S.label(state))}`;
 const dateParts=value=>{const iso=String(value||'').replace(' ','T');const d=new Date(iso&& !/(?:Z|[+-]\d\d:\d\d)$/.test(iso)?iso+'+07:00':iso);return Number.isNaN(d.getTime())?['Chưa có thời gian','']:[new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short'}).format(d),new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',timeStyle:'short'}).format(d)];};
 const warnBeforeUnload=e=>{e.preventDefault();e.returnValue='';};
 function syncUnloadGuard(){
  if(draft.lines.size)addEventListener('beforeunload',warnBeforeUnload);
  else removeEventListener('beforeunload',warnBeforeUnload);
 }
 function closePanel(){if(active)opener=[...host.querySelectorAll('[data-receipt]')].find(b=>b.dataset.receipt===active)||opener;active=null;$('panel').hidden=true;opener?.focus();host.querySelectorAll('.wr-list-table .is-selected').forEach(e=>e.classList.remove('is-selected'));}
 function navigate(route,params={},push=true){
  if(!routes.includes(route))return;
  window.StocktakeWorkspace?.onNavigate(route);
  current=route;form=false;if(route==='warehouse-inventory'&&draft.lines.size)picking=true;closePanel();document.getElementById('wi-panel').hidden=true;document.getElementById('wo-panel').hidden=true;
  for(const view of host.querySelectorAll('[data-warehouse-page]'))view.hidden=view.dataset.warehousePage!==route;
  $('draft').hidden=true;$('picking').hidden=!(picking&&route==='warehouse-inventory');
  document.querySelector('.staff-heading h1, .desktop-headbar h1').textContent=titles[routes.indexOf(route)];document.title=titles[routes.indexOf(route)]+' | PawNest';
  document.querySelectorAll('.staff-nav a').forEach(a=>{const selected=new URL(a.href).searchParams.get('trang')===route;a.classList.toggle('is-active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(params.inventoryStatus!==undefined)window.dispatchEvent(new CustomEvent('warehouse-inventory-filter',{detail:params.inventoryStatus}));
  if(push){const url=new URL(location.href);['inventoryStatus','receiptStatus','countStatus'].forEach(k=>url.searchParams.delete(k));url.searchParams.set('trang',route);Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));history.pushState({warehouse:route},'',url);}
  if(params.countStatus)window.StocktakeWorkspace?.filter(params.countStatus);
  if(params.receiptStatus){status=['Nháp','Đã Duyệt','Đã Hủy'].includes(params.receiptStatus)?params.receiptStatus:'';renderList();}
  markAdded();
 }
 window.WarehouseWorkspace={navigate,hasSku:sku=>window.StocktakeWorkspace?.picking?window.StocktakeWorkspace.hasSku(sku):draft.lines.has(sku)};
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const url=new URL(a.href);const route=url.searchParams.get('trang');if(url.searchParams.get('backend')==='1')return;if(url.origin===location.origin&&routes.includes(route)){e.preventDefault();navigate(route,Object.fromEntries(['inventoryStatus','receiptStatus','countStatus'].filter(k=>url.searchParams.has(k)).map(k=>[k,url.searchParams.get(k)])));}});
 addEventListener('popstate',()=>{const u=new URL(location.href);navigate(u.searchParams.get('trang'),Object.fromEntries(['inventoryStatus','receiptStatus','countStatus'].filter(k=>u.searchParams.has(k)).map(k=>[k,u.searchParams.get(k)])),false);});
 function filtered(){return rows.filter(r=>(!status||r.status===status)&&(!supplier||r.supplier===supplier)&&S.normalize(r.id+' '+supplierName(r.supplier)).includes(query)).sort((a,b)=>Date.parse(b.created)-Date.parse(a.created)||b.id.localeCompare(a.id));}
 function renderList(){
  $('tabs').innerHTML=[['','Tất cả'],['Đã Duyệt','Đã duyệt'],['Đã Hủy','Đã hủy']].map(([k,label])=>`<button data-receipt-status="${esc(k)}" aria-current="${status===k}">${label}</button>`).join('');
  $('clear').hidden=!$('search').value;$('filter').classList.toggle('is-active',!!supplier);
  if(!source)return;
  const all=filtered(),pages=Math.max(1,Math.ceil(all.length/pageSize));page=Math.min(Math.max(page,1),pages);
  const visible=all;
  $('list-message').textContent=!rows.length?'Chưa có phiếu nhập.':!all.length?'Không có kết quả phù hợp.':'';
  $('list-rows').innerHTML=visible.map(r=>{const [date,time]=dateParts(r.created);return `<tr data-receipt-row="${esc(r.id)}" class="${active===r.id?'is-selected':''}"><td>${esc(r.id)}</td><td>${esc(supplierName(r.supplier))}</td><td>${date}<small>${time}</small></td><td>${esc(r.creator)}</td><td>${new Set(r.lines.map(l=>l.sku)).size}</td><td>${dot(r.status)}</td><td><button data-receipt="${esc(r.id)}" aria-label="Chi tiết ${esc(r.id)}">›</button></td></tr>`;}).join('');
  $('count').textContent='';
  const numbers=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
  $('pages').replaceChildren();
 }
 function panel(id,button){
  if(active===id){closePanel();return;}
  const r=rows.find(r=>r.id===id);if(!r)return;
  active=id;opener=button;$('panel-title').textContent=r.id;
  const fields=[['Nhà cung cấp',r.supplier&&supplierName(r.supplier)],['Người lập',r.creatorName||r.creator],
      ['Thời gian lập',r.created&&dateParts(r.created).filter(Boolean).join(' · ')],['Mặt hàng',r.lines.length],
      ['Thời gian nhập',r.approved&&dateParts(r.approved).filter(Boolean).join(' · ')]];
  const goods=r.lines.map(l=>{
   const item=inventory.find(i=>i.sku===l.sku);
   const sub=[S.text(l.variant||item?.variant),l.sku].filter(Boolean).map(esc).join(' · ');
   return `<tr><td><strong>${esc(S.text(l.name||item?.name||l.sku))}</strong>${sub?`<small>${sub}</small>`:''}</td>
       <td>${fmt(l.quantity)} ${esc(S.unit(l.unit))}</td></tr>`;
  }).join('');
  $('panel-body').innerHTML=`<p>${dot(r.status)}</p><dl class="wr-detail-facts">${fields.filter(([,value])=>value!==''&&value!=null)
      .map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
      ${goods?`<h3>Hàng hóa</h3><table class="wr-detail-lines"><thead><tr><th scope="col">Sản phẩm</th><th scope="col">SL nhập</th></tr></thead><tbody>${goods}</tbody></table>`:''}
      ${S.note(r.note)?`<p>Ghi chú: ${esc(S.note(r.note))}</p>`:''}`;
  $('panel').hidden=false;renderList();
 }
 function pop(open){$('popover').hidden=!open;$('filter').setAttribute('aria-expanded',String(open));}
 $('filter').onclick=()=>pop($('popover').hidden);$('filter-close').onclick=()=>{pop(false);$('filter').focus();};document.addEventListener('click',e=>{if(!e.target.closest('.wi-filter'))pop(false);});
 $('supplier').insertAdjacentHTML('beforeend',(source?.suppliers||[]).filter(s=>s.active).map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join(''));
 $('supplier').onchange=()=>{supplier=$('supplier').value;page=1;closePanel();renderList();};$('reset').onclick=()=>{supplier='';$('supplier').value='';page=1;renderList();};
 $('search').oninput=()=>{query=S.normalize($('search').value);page=1;closePanel();renderList();};$('clear').onclick=()=>{$('search').value='';query='';page=1;renderList();$('search').focus();};$('panel-close').onclick=closePanel;
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.hasAttribute('data-receipt-status')){status=b.dataset.receiptStatus;page=1;closePanel();renderList();}if(b?.dataset.receiptPage){page=Number(b.dataset.receiptPage);renderList();}const row=e.target.closest('[data-receipt-row]');if(row&&(!b||b.hasAttribute('data-receipt')))panel(row.dataset.receiptRow,row.querySelector('button'));});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('popover').hidden){pop(false);$('filter').focus();}else if(!$('panel').hidden)closePanel();}});
 function showDraft(){form=true;picking=false;host.querySelectorAll('[data-warehouse-page]').forEach(v=>v.hidden=true);$('draft').hidden=false;$('picking').hidden=true;document.querySelector('.staff-heading h1, .desktop-headbar h1').textContent='Phiếu nhập kho';document.getElementById('wi-panel').hidden=true;document.getElementById('wo-panel').hidden=true;renderDraft();$('back').focus();}
 function markAdded(){if(window.StocktakeWorkspace?.picking)return;host.querySelectorAll('[data-select]').forEach(box=>{const added=window.WarehouseWorkspace.hasSku(box.dataset.select),item=inventory.find(i=>i.sku===box.dataset.select);box.disabled=added||!item||!S.classify(item);box.title=added?'Đã thêm vào phiếu':'';box.closest('tr')?.classList.toggle('wr-already-added',added);});}
 function pick(){picking=true;navigate('warehouse-inventory');$('return').hidden=!draft.lines.size;document.getElementById('wi-create').textContent='Thêm vào phiếu';markAdded();}
 function start(skus){draft.add(skus);syncUnloadGuard();window.dispatchEvent(new Event('warehouse-selection-clear'));showDraft();markAdded();}
 document.getElementById('wi-create').onclick=()=>start(window.WarehouseInventorySelection?.selected()||[]);
 document.getElementById('wo-create').onclick=()=>start([...host.querySelectorAll('#wo-low [data-select]:checked')].map(b=>b.dataset.select));
 $('create').onclick=pick;$('add').onclick=pick;$('return').onclick=showDraft;$('back').onclick=()=>navigate('warehouse-inbound');
 if (source?.prices) {
  $('review').disabled=false;
  $('submit-state').textContent='Mỗi nhà cung cấp có một phiếu nháp để quản lý duyệt.';
  const requests=new Map();
  $('review').onclick=async()=>{
   const errors=draft.errors();
   if(errors.length){$('submit-state').textContent=errors.join(' ');return;}
   $('review').disabled=true;
   try {
    for(const group of draft.groups()){
     const items=group.lines.map(line=>({ma_sku:line.item.sku,so_luong:String(line.quantity),don_gia:source.prices[line.item.sku]}));
     if(items.some(row=>row.don_gia==null))throw new Error('Thiếu giá nhập mặc định.');
     const key=JSON.stringify([group.id,items,group.note]);
     if(!requests.has(key))requests.set(key,'PN'+crypto.randomUUID().replaceAll('-','').slice(0,16));
     await P.api('api/kho.php?phan_he=nhap-kho&action=tao',{method:'POST',body:{
      ma_phieu:requests.get(key),ma_cn:source.branch,ghi_chu:group.note,nha_cung_cap:group.name,items
     }});
     draft.removeGroup(group.id);
     renderDraft();
    }
    syncUnloadGuard();
    location.reload();
   }catch(error){$('submit-state').textContent=error.message;}
   finally{$('review').disabled=false;}
  };
 }
 function renderDraft(){const scroll=$('form-scroll').scrollTop,groups=draft.groups();$('form-rows').innerHTML=groups.map(g=>`<tr class="wr-group"><td colspan="5"><div><strong>${esc(S.text(g.name))}</strong><small>${g.lines.length} mặt hàng</small><button data-remove-group="${esc(g.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7M14 10v7"/></svg>Xóa phiếu</button></div></td></tr>${g.lines.map(l=>`<tr><td>${esc(S.text(l.item.name))}<small>${esc(S.text(l.item.variant))} · ${esc(l.item.sku)}</small>${!l.supplier?'<small class="wr-quantity-error">Chưa có nhà cung cấp</small>':''}</td><td class="wi-available ${S.classify(l.item)||''}">${fmt(l.item.available)}</td><td>${fmt(l.item.minimum)}</td><td><input inputmode="decimal" autocomplete="off" data-quantity="${esc(l.item.sku)}" value="${esc(l.quantity)}" aria-label="Số lượng nhập ${esc(S.text(l.item.name))}" aria-invalid="${l.quantity!==''&&!window.WarehouseReceiptDraft.validQuantity(l.quantity)}"><span class="wr-unit">${esc(S.unit(l.item.unit))}</span></td><td><button data-remove-sku="${esc(l.item.sku)}" aria-label="Xóa ${esc(S.text(l.item.name))} khỏi bản nháp">×</button></td></tr>`).join('')}<tr class="wr-note"><td colspan="5"><input data-note="${esc(g.id)}" value="${esc(g.note)}" placeholder="Ghi chú (nếu có)" aria-label="Ghi chú ${esc(S.text(g.name))}"></td></tr>`).join('');$('draft-count').textContent=`${draft.lines.size} mặt hàng · ${groups.filter(g=>g.id!=='UNRESOLVED').length} nhóm phiếu${groups.some(g=>g.id==='UNRESOLVED')?' · Có mặt hàng chưa đủ thông tin':''}`;$('empty').hidden=!!draft.lines.size;$('form-scroll').scrollTop=scroll;}
 $('form-rows').addEventListener('input',e=>{if(e.target.dataset.quantity){draft.lines.get(e.target.dataset.quantity).quantity=e.target.value;e.target.setAttribute('aria-invalid',String(!window.WarehouseReceiptDraft.validQuantity(e.target.value)));}if(e.target.dataset.note)draft.notes.set(e.target.dataset.note,e.target.value);});
 function confirm(title,content,actionLabel,action,keep='Giữ lại',blocked=false){$('confirm-title').textContent=title;$('confirm-content').innerHTML=content;$('keep').textContent=keep;$('confirm-action').textContent=actionLabel;$('confirm-action').disabled=blocked;confirmAction=action;$('confirm').showModal();$('keep').focus();}
 $('keep').onclick=()=>$('confirm').close();$('confirm-action').onclick=()=>{const action=confirmAction;$('confirm').close();action?.();};
 $('form-rows').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.removeSku){draft.remove(b.dataset.removeSku);syncUnloadGuard();renderDraft();markAdded();}if(b?.dataset.removeGroup){const g=draft.groups().find(g=>g.id===b.dataset.removeGroup);confirm('Xóa phiếu nhập?',`<p>Xóa toàn bộ ${g.lines.length} mặt hàng và ghi chú của phiếu ${esc(S.text(g.name))}. Các phiếu khác được giữ nguyên.</p>`,'Xóa phiếu',()=>{draft.removeGroup(g.id);syncUnloadGuard();renderDraft();markAdded();});}});
 $('cancel').onclick=()=>{if(!draft.lines.size){navigate('warehouse-inbound');return;}confirm('Hủy toàn bộ phiếu đang lập?','<p>Số lượng và ghi chú chưa gửi sẽ không được lưu.</p>','Xác nhận hủy',()=>{draft.clear();syncUnloadGuard();window.dispatchEvent(new Event('warehouse-selection-clear'));picking=false;markAdded();navigate('warehouse-inbound');},'Tiếp tục lập');};
 document.getElementById('staff-menu-toggle')?.addEventListener('click',()=>{const shell=document.querySelector('.staff-shell'),sidebar=document.getElementById('staff-sidebar');const desktop=matchMedia('(min-width:761px)').matches;if(desktop)shell.classList.toggle('is-collapsed');else{sidebar.classList.toggle('is-open');document.getElementById('staff-sidebar-backdrop').hidden=!sidebar.classList.contains('is-open');}document.getElementById('staff-menu-toggle').setAttribute('aria-expanded',String(desktop?!shell.classList.contains('is-collapsed'):sidebar.classList.contains('is-open')));});
 if(!document.querySelector('.desktop-app'))document.getElementById('staff-sidebar-backdrop').onclick=()=>{document.getElementById('staff-sidebar').classList.remove('is-open');document.getElementById('staff-sidebar-backdrop').hidden=true;};
 new MutationObserver(markAdded).observe(document.getElementById('wi-rows'),{childList:true});
 renderList();navigate(current,Object.fromEntries(['inventoryStatus','receiptStatus','countStatus'].filter(k=>new URL(location.href).searchParams.has(k)).map(k=>[k,new URL(location.href).searchParams.get(k)])),false);
 const sourceDocument=new URL(location.href).searchParams.get('document');if(current==='warehouse-inbound'&&sourceDocument)panel(sourceDocument,null);
})();
