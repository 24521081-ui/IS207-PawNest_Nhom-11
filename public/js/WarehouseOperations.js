'use strict';
// Uses the existing stocktake snapshot/version contract. No inventory adjustment or approval.
(() => {
 const host=document.getElementById('warehouse-workspace');if(!host)return;
 const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const api=(action,query={},body)=>(P.api('api/kho.php?'+new URLSearchParams({phan_he:'kiem-ke',action,...query}),body?{method:'POST',body}:{})).then(r=>r.data);
 function syncCount(r){const units=new Map(window.warehouseOverviewLive.inventory.map(i=>[i.sku,i.unit]));const mapped={id:r.Ma_PKK,created:r.Ngay_Tao?.slice(0,10).split('-').reverse().join('/'),time:r.Ngay_Tao?.slice(11,16),creator:r.Ma_NV_Lap,status:r.Trang_Thai,lines:r.items.map(l=>({sku:l.Ma_SKU,name:l.Ten_SP,variant:l.Ten_Phan_Loai,unit:units.get(l.Ma_SKU),system:l.SL_He_Thong,count:l.Ly_Do==null?null:l.SL_Thuc_Te,reason:l.Ly_Do}))};const rows=window.warehouseCountLive,index=rows.findIndex(c=>c.id===mapped.id);if(index<0)rows.unshift(mapped);else rows[index]=mapped;window.StocktakeWorkspace?.filter('');}
 let busy=false,dialog;
 function close(){if(!busy)dialog.close();}
 function open(title,content,actions=''){
  dialog=document.createElement('dialog');dialog.className='desktop-drawer';dialog.setAttribute('aria-label',title);
  dialog.innerHTML=`<header><h2>${escape(title)}</h2><button type="button" class="desktop-icon-button" aria-label="Đóng">×</button></header><div class="desktop-drawer-body">${content}<p role="alert" data-operation-error></p></div><footer class="business-form-actions">${actions}</footer>`;
  document.querySelector('.desktop-app').append(dialog);const openedDialog=dialog;dialog.querySelector('header button').onclick=close;dialog.oncancel=e=>{if(busy)e.preventDefault();};dialog.addEventListener('close',()=>openedDialog.remove(),{once:true});dialog.showModal();return dialog;
 }
 function fail(error){dialog.querySelector('[data-operation-error]').textContent=error.message;}
 async function save(fn){if(busy)return;busy=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn();}catch(e){fail(e);}finally{busy=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}}
 function createCount(){
  const rows=window.warehouseOverviewLive?.inventory||[];
  const d=open('Lập phiếu kiểm kê',`<form id="warehouse-count-start"><label>Ghi chú<input name="note" maxlength="1000"></label><p>Chọn mặt hàng để bắt đầu kiểm đếm. Số lượng tồn kho được ghi nhận khi bắt đầu kiểm kê.</p><label><input type="checkbox" data-count-all> Chọn tất cả mặt hàng</label>${rows.map(r=>`<label><span><input type="checkbox" name="sku" value="${escape(r.sku)}"> ${escape(window.WarehouseStatus.text(r.name))}</span><small>${escape(r.sku+' · '+r.variant+' · '+r.actual+' '+r.unit)}</small></label>`).join('')}</form>`,`<button type="button" class="desktop-button" data-cancel>Hủy</button><button type="submit" form="warehouse-count-start" class="desktop-button desktop-primary-button">Bắt đầu kiểm kê</button>`);
  d.querySelector('[data-cancel]').onclick=close;
  d.querySelector('[data-count-all]').onchange=e=>d.querySelectorAll('[name=sku]').forEach(b=>b.checked=e.target.checked);
  d.querySelector('form').onsubmit=e=>{e.preventDefault();void save(async()=>{
   const values=new FormData(e.target),skus=values.getAll('sku');if(!skus.length)throw Error('Chọn ít nhất một mặt hàng.');
   const id='KK'+crypto.randomUUID().replaceAll('-','').slice(0,18);
   const result=await api('tao',{}, {ma_cn:window.warehouseCapabilities.ma_cn,ma_phieu:id,ma_skus:skus,ghi_chu:String(values.get('note')||'')});
   const count=result.Ma_PKK?result:await api('chi-tiet',{id});
   syncCount(count);busy=false;d.close();editCount(count);
  });};
 }
 function editCount(count){
  const d=open('Kiểm kê · '+count.Ma_PKK,`<form id="warehouse-count-edit"><p><span class="wr-dot"></span>${escape(window.WarehouseStatus.label(count.Trang_Thai))} · ${escape(count.items.length)} mặt hàng</p>${count.items.map(r=>`<fieldset data-sku="${escape(r.Ma_SKU)}"><legend>${escape(window.WarehouseStatus.text(r.Ten_SP||r.Ma_SKU))}</legend><small>${escape(r.Ma_SKU)} · Tồn hệ thống ${escape(r.SL_He_Thong)}</small><label>Thực đếm<input name="count" required type="number" min="0" step="0.001" value="${r.Ly_Do===null?'':escape(r.SL_Thuc_Te)}"></label><label>Ghi chú kiểm đếm<input name="reason" required maxlength="1000" value="${escape(r.Ly_Do||'')}"></label></fieldset>`).join('')}<p>Kết quả kiểm đếm chưa làm thay đổi tồn kho.</p></form>`,`<button class="desktop-button" data-cancel>Đóng</button><button class="desktop-button desktop-primary-button" type="submit" form="warehouse-count-edit">Lưu kết quả</button>`);
  d.querySelector('[data-cancel]').onclick=close;
  const D=window.WarehouseCountDraft;
  for(const row of d.querySelectorAll('[data-sku]')){
   const source=count.items.find(r=>r.Ma_SKU===row.dataset.sku),input=row.querySelector('[name=count]'),output=document.createElement('p');output.setAttribute('aria-live','polite');row.append(output);
   const update=()=>{const actual=D.quantity(input.value),system=D.quantity(source.SL_He_Thong);output.textContent=actual===null?'Chưa đếm':'Chênh lệch: '+D.display(actual-system);};input.addEventListener('input',update);update();
  }
  d.querySelector('form').onsubmit=e=>{e.preventDefault();void save(async()=>{
   const items=[...d.querySelectorAll('[data-sku]')].map(row=>({ma_sku:row.dataset.sku,so_thuc_te:row.querySelector('[name=count]').value,ly_do:row.querySelector('[name=reason]').value}));
   await api('ghi-ket-qua',{id:count.Ma_PKK},{phien:count.phien,items});syncCount(await api('chi-tiet',{id:count.Ma_PKK}));busy=false;d.close();
  });};
 }
 function configure(){
  // The contract has no SKU -> assigned supplier mapping. Never offer a free supplier picker.
  for(const id of ['wr-create','wi-create','wo-create']){
   const b=document.getElementById(id);if(!b)continue;b.disabled=true;b.title='Cần chỉ định nhà cung cấp cho mặt hàng trước khi lập phiếu.';
  }
  const b=document.getElementById('wr-create');
  if(b&&!host.querySelector('[data-supplier-blocker]')){const p=document.createElement('p');p.dataset.supplierBlocker='';p.className='wr-disclosure';p.textContent='Cần chỉ định nhà cung cấp cho từng mặt hàng trước khi lập phiếu. Vui lòng liên hệ quản lý.';document.getElementById('warehouse-receipts').insertBefore(p,document.getElementById('wr-tabs'));}
 }
 host.addEventListener('click',e=>{
  const inventoryRow=e.target.closest('#wi-rows [data-row]');
  if(inventoryRow&&!e.target.closest('input')){
   e.preventDefault();e.stopImmediatePropagation();
   const item=window.warehouseOverviewLive.inventory.find(i=>i.sku===inventoryRow.dataset.row);
   const d=open('Chi tiết tồn kho',`<h3>${escape(window.WarehouseStatus.text(item.name))}</h3><small>${escape(item.sku+' · '+item.variant)}</small><dl>${[['Nhóm hàng',item.category],['Đơn vị tính',item.unit],['Tồn thực tế',item.actual],['Giữ chỗ',item.reserved],['Khả dụng',item.available],['Tối thiểu',item.minimum],['Tình trạng',window.WarehouseStatus.meta[window.WarehouseStatus.classify(item)]?.label]].map(([k,v])=>`<dt>${escape(k)}</dt><dd>${k==='Tình trạng'?`<span class="wi-dot ${escape(window.WarehouseStatus.classify(item)||'')}"></span>`:''}${escape(v)}</dd>`).join('')}</dl><p>Chưa có nhà cung cấp được chỉ định.</p><h3>Lịch sử nhập kho</h3>${window.warehouseReceiptLive.receipts.filter(r=>r.lines.some(l=>l.sku===item.sku)).map(r=>`<p>${escape(r.id)} · <span class="wr-dot ${r.status==='Đã Duyệt'?'approved':r.status==='Đã Hủy'?'cancelled':''}"></span>${escape(window.WarehouseStatus.label(r.status))}<br>${escape(r.supplier)}</p>`).join('')||'<p>Chưa có phiếu nhập.</p>'}<a href="${escape('index.php?'+new URLSearchParams({trang:'warehouse-movements',sku:item.sku}))}">Xem lịch sử biến động</a>`);
   return;
  }
  const b=e.target.closest('button');if(!b)return;
  if(['wr-create','wi-create','wo-create'].includes(b.id)){e.preventDefault();e.stopImmediatePropagation();configure();}
  if(b.id==='wc-create'){e.preventDefault();e.stopImmediatePropagation();createCount();}
 },true);
 // Selection renderers can re-enable their buttons; keep the capability restriction authoritative.
 new MutationObserver(()=>{for(const id of ['wr-create','wi-create','wo-create']){const b=document.getElementById(id);if(b&&!b.disabled)b.disabled=true;}}).observe(host,{subtree:true,attributes:true,attributeFilter:['disabled']});
 window.addEventListener('warehouse-ready',configure);
 host.addEventListener('click',e=>{
  const row=e.target.closest('[data-wc-row]');if(!row)return;
  setTimeout(()=>{
  const panel=document.getElementById('wc-panel-body');if(!panel||panel.querySelector('[data-edit-stocktake]'))return;
  const data=window.warehouseCountLive?.find(r=>r.id===row.dataset.wcRow);if(data?.status!=='Nháp')return;
  const b=document.createElement('button');b.className='desktop-button';b.dataset.editStocktake='';b.textContent='Ghi kết quả kiểm đếm';panel.append(b);
  b.onclick=async()=>{b.disabled=true;try{const count=await api('chi-tiet',{id:data.id});document.getElementById('wc-close').click();editCount(count);}catch(err){b.textContent=err.message;}finally{b.disabled=false;}};
  });
 });
})();
