'use strict';
(() => {
 const host=document.getElementById('warehouse-workspace');if(!host)return;const $=id=>document.getElementById('wc-'+id),D=window.WarehouseCountDraft,S=window.WarehouseStatus;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const preview=!!window.warehouseOverviewLive,rows=window.warehouseCountLive||[],inventory=preview?window.warehouseOverviewLive.inventory:[],draft=new D();
 let query='',result='',status='',page=1,active=null,opener=null,picking=false;const size=20;
 const delta=l=>{const a=D.quantity(l.count),b=D.quantity(l.system);return a===null||b===null?null:a-b;};
 const diff=r=>r.lines.filter(l=>{const d=delta(l);return d!==null&&d!==0n;}).length;
 const color=d=>d===null||d===0n?'wc-zero':d<0n?'wc-negative':'wc-positive';
 const badge=s=>`<span class="wr-dot ${s==='Đã Duyệt'?'approved':s==='Đã Hủy'?'cancelled':''}"></span>${esc(S.label(s))}`;
 function renderList(){const all=rows.filter(r=>(!status||r.status===status)&&S.normalize(r.id+' '+r.creator).includes(query)&&(!result||(result==='variance'?diff(r)>0:diff(r)===0)));page=Math.max(1,Math.min(page,Math.ceil(all.length/size)));$('tabs').innerHTML=[['','Tất cả'],['Đã Duyệt','Đã duyệt'],['Đã Hủy','Đã hủy']].map(([k,v])=>`<button data-wc-status="${esc(k)}" aria-current="${status===k}">${v}</button>`).join('');$('clear').hidden=!$('search').value;$('filter').classList.toggle('is-active',!!result);$('resume').hidden=!draft.lines.size;if(!preview)return;$('message').textContent=!rows.length?'Chưa có phiếu kiểm kê.':!all.length?'Không có kết quả phù hợp.':'';$('rows').innerHTML=all.map(r=>`<tr data-wc-row="${esc(r.id)}" class="${active===r.id?'is-selected':''}"><td>${esc(r.id)}</td><td>${esc(r.created)}<small>${esc(r.time)}</small></td><td>${esc(r.creator)}</td><td>${new Set(r.lines.map(l=>l.sku)).size}</td><td class="${diff(r)?'wc-variance':'wc-zero'}">${diff(r)}</td><td>${badge(r.status)}</td><td><button data-wc-detail="${esc(r.id)}" aria-label="Chi tiết ${esc(r.id)}">›</button></td></tr>`).join('');$('count').textContent='';const pages=Math.max(1,Math.ceil(all.length/size));$('pages').replaceChildren();}
 function close(){active=null;$('panel').hidden=true;opener?.focus({preventScroll:true});renderList();}
 function panel(id,button){if(active===id){close();return;}const r=rows.find(r=>r.id===id);if(!r)return;active=id;opener=button;$('panel-title').textContent=r.id;$('panel-body').innerHTML=`<p>${esc(r.created)} ${esc(r.time)}</p><p>${badge(r.status)}</p><p>Người lập: ${esc(r.creator)}</p><p>${r.lines.length} mặt hàng · ${diff(r)} mặt hàng chênh lệch</p>${r.lines.map(l=>`<article>${esc(S.text(l.name))}<small>${esc(S.text(l.variant))} · ${esc(l.sku)}</small><p>Hệ thống: ${D.format(D.quantity(String(l.system)))} ${esc(S.unit(l.unit))}</p><p>Thực đếm: ${D.format(D.quantity(String(l.count)))} ${esc(S.unit(l.unit))}</p><p class="${color(delta(l))}">Chênh lệch: ${D.display(delta(l))}</p>${delta(l)!==0n&&S.note(l.reason)?`<p>Lý do: ${esc(S.note(l.reason))}</p>`:''}</article>`).join('')}`;if(r.status==='Nháp' && r.creator===source.admin.employeeId && window.WarehouseOperations){
  const resume=document.createElement('button');resume.type='button';resume.className='desktop-button';resume.textContent='Ghi kết quả kiểm đếm';
  $('panel-body').append(resume);
  resume.onclick=()=>{
   if(count&&count.Ma_PKK!==id){resume.textContent='Hoàn tất hoặc hủy phiếu đang lập trước.';return;}
   if(count){form();return;}
   resume.disabled=true;
   void operations.detail(id).then(record=>{
    if(active!==id||record.Trang_Thai!=='Nháp'||record.Ma_NV_Lap!==source.admin.employeeId)return;
    loadSnapshot(record);
   }).catch(error=>{resume.textContent=message(error);}).finally(()=>{resume.disabled=false;});
  };
 }$('panel').hidden=false;renderList();}
 function pop(open){$('popover').hidden=!open;$('filter').setAttribute('aria-expanded',String(open));}
 $('filter').onclick=()=>pop($('popover').hidden);$('filter-close').onclick=()=>{pop(false);$('filter').focus();};$('result').onchange=()=>{result=$('result').value;page=1;renderList();};$('reset').onclick=()=>{result='';$('result').value='';renderList();};document.addEventListener('click',e=>{if(!e.target.closest('.wi-filter'))pop(false);});$('search').oninput=()=>{query=S.normalize($('search').value);page=1;renderList();};$('clear').onclick=()=>{$('search').value='';query='';renderList();$('search').focus();};$('close').onclick=close;
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.hasAttribute('data-wc-status')){status=b.dataset.wcStatus;page=1;renderList();}if(b?.dataset.wcPage){page=Number(b.dataset.wcPage);renderList();}const row=e.target.closest('[data-wc-row]');if(row&&(!b||b.hasAttribute('data-wc-detail')))panel(row.dataset.wcRow,row.querySelector('button'));});document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('popover').hidden){pop(false);$('filter').focus();}else if(!$('panel').hidden)close();}});

 const operations=window.WarehouseOperations;
 const inventoryView=document.querySelector('[data-warehouse-page="warehouse-inventory"]');
 const inventoryToolbar=inventoryView.querySelector('.wi-toolbar');
 inventoryToolbar.insertAdjacentHTML('beforeend','<button type="button" id="wc-all-warehouse" hidden>Chọn toàn bộ kho</button>');
 inventoryView.insertAdjacentHTML('beforeend','<footer id="wc-selector-footer" class="wr-form-footer" hidden><span id="wc-selected"></span><span id="wc-picker-error" role="alert"></span><div><button type="button" id="wc-picker-back">Hủy</button><button type="button" id="wc-start" class="wr-primary" disabled>Bắt đầu kiểm kê</button></div></footer>');
 let count=null,busy=false,startRequest=null,wholeWarehouse=false,selectedSignature='',unloadGuarded=false,dialogAction=null,openingForm=false;
 const warnBeforeUnload=e=>{e.preventDefault();e.returnValue='';};
 function hasUnsavedChanges(){
  if(!count||!draft.lines.size)return false;
  const saved=new Map((count.items||[]).map(line=>[line.Ma_SKU,line]));
  return [...draft.lines.values()].some(line=>{
   const original=saved.get(line.item.sku);
   const originalQty=original?.SL_Thuc_Te==null?null:D.quantity(String(original.SL_Thuc_Te));
   const previous=original?.Ly_Do==null||originalQty===null?'':D.decimal(originalQty);
   const rawCount=String(line.count??'').trim();
   const actual=D.quantity(rawCount);
   const current=actual===null?rawCount:D.decimal(actual);
   return current!==previous||String(line.reason??'').trim()!==String(original?.Ly_Do??'').trim();
  });
 }
 function syncUnloadGuard(){
  const dirty=hasUnsavedChanges();
  if(dirty&&!unloadGuarded){window.addEventListener('beforeunload',warnBeforeUnload);unloadGuarded=true;}
  else if(!dirty&&unloadGuarded){window.removeEventListener('beforeunload',warnBeforeUnload);unloadGuarded=false;}
 }
 function clearDraftState(){
  count=null;draft.clear();syncUnloadGuard();
 }
 const selected=()=>window.WarehouseInventorySelection?.selected()||[];
 const eligible=()=>inventory.filter(i=>D.quantity(String(i.actual))!==null && i.unit);
 const message=error=>error.status===503||error.status>=400&&error.status<500?error.message:'Không thể xử lý phiếu kiểm kê. Vui lòng thử lại.';

 function syncSelection(){
  const skus=selected(),signature=skus.slice().sort().join(',');
  if(signature!==selectedSignature){wholeWarehouse=false;$('picker-error').textContent='';}
  selectedSignature=signature;
  $('selected').textContent=skus.length+' mặt hàng được chọn';
  $('start').disabled=busy||!operations||!window.warehouseCapabilities?.lap_phieu||!skus.length||skus.length>500;
  $('all-warehouse').disabled=busy||!eligible().length||eligible().length>500;
  $('picker-back').disabled=busy;
  if(skus.length>500)$('picker-error').textContent='Mỗi phiếu kiểm kê tối đa 500 SKU.';
 }
 function leavePicker(){
  picking=false;$('all-warehouse').hidden=true;$('selector-footer').hidden=true;
  window.dispatchEvent(new CustomEvent('warehouse-selector-mode',{detail:'inventory'}));
 }
 function pick(){
  if(count){form();return;}
  window.WarehouseWorkspace.navigate('warehouse-inventory');picking=true;wholeWarehouse=false;
  document.getElementById('wr-picking').hidden=true;
  $('all-warehouse').hidden=false;$('selector-footer').hidden=false;
  window.dispatchEvent(new CustomEvent('warehouse-selector-mode',{detail:'count'}));syncSelection();
 }
 function form(){
  leavePicker();
  openingForm=true;
  try{window.WarehouseWorkspace.navigate('warehouse-stocktake');}finally{openingForm=false;}
  document.getElementById('warehouse-stocktake').hidden=true;$('form').hidden=false;
  $('form-id').textContent=count.Ma_PKK;
  $('creator').textContent=count.Ten_NV_Lap||count.Ma_NV_Lap;
  $('items').textContent=count.items.length+' mặt hàng';
  $('form-error').textContent='';
  renderForm();$('back').focus();
 }
 function updateTotals(){
  const s=draft.summary();
  $('scroll').inert=busy;
  $('progress').textContent='Đã kiểm đếm '+s.counted+'/'+s.total;
  $('summary').textContent=s.variance+' mặt hàng chênh lệch';
  const errors=draft.errors();
  $('save').disabled=$('review').disabled=busy||!count||!!errors.length;
  $('submit-state').textContent=count&&errors.length?errors[0]:'';
  $('cancel').disabled=busy;$('back').disabled=busy;
  $('resume').hidden=!count;
 }
 function renderForm(){
  $('form-rows').innerHTML=[...draft.lines.values()].map(l=>{
   const d=draft.variance(l);
   return '<tr data-wc-sku="'+esc(l.item.sku)+'"><td><strong>'+esc(S.text(l.item.name))+'</strong><small>'+esc([S.text(l.item.variant),l.item.sku].filter(Boolean).join(' · '))+'</small></td>'
       +'<td>'+D.format(D.quantity(l.system))+'</td><td><input inputmode="'+(D.integerUnit(l.item.unit)?'numeric':'decimal')+'" data-wc-count value="'+esc(l.count)+'" aria-label="Kiểm đếm '+esc(l.item.sku)+'"><span class="wr-unit">'+esc(l.item.unit)+'</span></td>'
       +'<td class="'+color(d)+'" data-wc-delta>'+D.display(d)+'</td><td><span data-wc-dash '+(d!==null&&d!==0n?'hidden':'')+'>—</span>'
       +'<input data-wc-reason maxlength="1000" value="'+esc(l.reason)+'" placeholder="Nhập lý do..." aria-label="Lý do chênh lệch '+esc(l.item.sku)+'" '+(d===null||d===0n?'hidden disabled':'')+'></td></tr>';
  }).join('');
  updateTotals();
 }
 function syncCount(record){
  const units=new Map(inventory.map(i=>[i.sku,i.unit]));
  const mapped={id:record.Ma_PKK,created:record.Ngay_Tao?.slice(0,10).split('-').reverse().join('/'),
      time:record.Ngay_Tao?.slice(11,16),creator:record.Ma_NV_Lap,status:record.Trang_Thai,
      lines:record.items.map(l=>({sku:l.Ma_SKU,name:l.Ten_SP,variant:l.Ten_Phan_Loai,unit:l.Don_Vi_Tinh||units.get(l.Ma_SKU),
          system:l.SL_He_Thong,count:l.Ly_Do==null?null:l.SL_Thuc_Te,reason:l.Ly_Do}))};
  const index=rows.findIndex(r=>r.id===mapped.id);
  if(index<0)rows.unshift(mapped);else rows[index]=mapped;
 }
 function loadSnapshot(record){
  const units=new Map(inventory.map(i=>[i.sku,i.unit]));
  draft.clear();
  for(const l of record.items){
   draft.lines.set(l.Ma_SKU,{item:{sku:l.Ma_SKU,name:l.Ten_SP,variant:l.Ten_Phan_Loai,unit:l.Don_Vi_Tinh||units.get(l.Ma_SKU)},
       system:String(l.SL_He_Thong),count:l.Ly_Do==null?'':D.decimal(D.quantity(String(l.SL_Thuc_Te))),reason:l.Ly_Do??''});
  }
  count=record;syncUnloadGuard();syncCount(record);form();
 }
 async function process(fn,report){
  if(busy)return;
  busy=true;syncSelection();updateTotals();
  try{await fn();}catch(error){report.textContent=message(error);}
  finally{busy=false;syncSelection();updateTotals();}
 }
 function listAfter(record){
  syncCount(record);clearDraftState();
  status='';result='';query='';$('search').value='';$('result').value='';
  window.WarehouseWorkspace.navigate('warehouse-stocktake');
 }
 window.StocktakeWorkspace={
  get picking(){return picking;},
  hasSku:()=>false,
  onNavigate(route){
   $('form').hidden=true;close();
   if(!openingForm&&!hasUnsavedChanges())clearDraftState();
   if(route!=='warehouse-inventory'&&picking)leavePicker();
   if(route==='warehouse-stocktake'){document.getElementById('warehouse-stocktake').hidden=false;renderList();}
  },
  filter(value){status=['Nháp','Đã Duyệt','Đã Hủy'].includes(value)?value:'';renderList();}
 };
 window.addEventListener('warehouse-selection-updated',syncSelection);
 $('create').onclick=pick;$('resume').onclick=form;
 $('back').onclick=()=>{
  if(hasUnsavedChanges()){
   openDialog('Bỏ thay đổi chưa lưu?','Các số liệu kiểm đếm bạn vừa nhập chưa được lưu và sẽ mất nếu quay lại danh sách.','Bỏ thay đổi',()=>{
    clearDraftState();
    window.WarehouseWorkspace.navigate('warehouse-stocktake');
   });
   return;
  }
  clearDraftState();
  window.WarehouseWorkspace.navigate('warehouse-stocktake');
 };
 $('picker-back').onclick=()=>{leavePicker();$('back').click();};
 $('all-warehouse').onclick=()=>{
  window.WarehouseInventorySelection.allWarehouse();
  wholeWarehouse=eligible().length===inventory.length;syncSelection();
 };
 $('start').onclick=()=>{
  if($('start').disabled)return;
  const skus=selected(),all=wholeWarehouse;
  void process(async()=>{
   const record=await operations.start(skus,all);
   startRequest=null;loadSnapshot(record);
  },$('picker-error'));
 };
 $('form-rows').oninput=e=>{
  const row=e.target.closest('[data-wc-sku]'),line=draft.lines.get(row?.dataset.wcSku);
  if(!line)return;
  if(e.target.hasAttribute('data-wc-count')){
   line.count=e.target.value;
   const d=draft.variance(line),cell=row.querySelector('[data-wc-delta]'),reason=row.querySelector('[data-wc-reason]');
   cell.textContent=D.display(d);cell.className=color(d);
   reason.hidden=reason.disabled=d===null||d===0n;
   row.querySelector('[data-wc-dash]').hidden=!reason.hidden;
   if(d===0n)reason.value=line.reason='';
   e.target.setAttribute('aria-invalid',String(!draft.validCount(line)));
  }else line.reason=e.target.value;
  const reason=row.querySelector('[data-wc-reason]'),difference=draft.variance(line);
  reason.setAttribute('aria-invalid',String(difference!==null&&difference!==0n&&!line.reason.trim()));
  syncUnloadGuard();
  updateTotals();
 };
 function send(action){
  if(busy||!count||draft.errors().length)return;
  $('form-error').textContent='';
  const items=[...draft.lines.values()].map(l=>({
   ma_sku:l.item.sku,so_thuc_te:D.decimal(D.quantity(l.count)),ly_do:draft.variance(l)===0n?'':l.reason.trim()
  }));
  void process(async()=>listAfter(await operations[action](count,items)),$('form-error'));
 }
 $('save').onclick=()=>send('save');
 $('review').onclick=()=>send('submit');
 function openDialog(title,body,confirmLabel,onConfirm){
  $('dialog-title').textContent=title;
  $('dialog-body').textContent=body;
  $('confirm').textContent=confirmLabel;
  dialogAction=onConfirm;
  $('dialog').showModal();
 }
 $('cancel').onclick=()=>{
  if(!count||busy)return;
  openDialog('Hủy phiếu kiểm kê?','Phiếu sẽ được lưu trong danh sách với trạng thái Đã hủy.','Xác nhận hủy',()=>{
   $('form-error').textContent='';
   void process(async()=>listAfter(await operations.cancel(count)),$('form-error'));
  });
 };
 $('keep').onclick=()=>{dialogAction=null;$('dialog').close();};
 $('confirm').onclick=()=>{
  const action=dialogAction;dialogAction=null;$('dialog').close();
  action?.();
 };
 const initialStatus=new URL(location.href).searchParams.get('countStatus');
 if(['Nháp','Đã Duyệt','Đã Hủy'].includes(initialStatus))status=initialStatus;
 renderList();
 const sourceDocument=new URL(location.href).searchParams.get('document');
 if(new URL(location.href).searchParams.get('trang')==='warehouse-stocktake'&&sourceDocument)panel(sourceDocument,null);
})();
