'use strict';
/* V1.3 read-only presentation. The snapshot is not a confirmed HTTP contract. */
window.BranchInfo=(()=>{
 const mounts=new WeakMap(),e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const paths={building:'M4 21V3h16v18M9 21v-4h6v4M8 7h2m4 0h2M8 11h2m4 0h2',rooms:'M3 18V6m0 9h18v3M4 10h6v5m0-6h8q3 0 3 3v3',grooming:'M6 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm2 5 13 14M8 11 21 2',warehouse:'m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10',phone:'M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c0 2-2 3-4 2C9 19 5 15 3 7c-1-2 0-4 2-4Z',email:'M3 5h18v14H3Zm0 0 9 8 9-8',copy:'M9 9h12v12H9ZM3 15V3h12'};
 const svg=name=>{const path=typeof source==='undefined'?null:source.paths?.[name];return path||paths[name]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${e(path||paths[name])}"/></svg>`:'';};
 const weekdays=['','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ nhật'];
 const status=value=>value==='Hoạt Động'?'<span class="bi-status"><i></i>Hoạt động</span>':value==='Ngừng Hoạt Động'?'<span class="bi-status bi-inactive"><i></i>Ngừng hoạt động</span>':'<span class="bi-muted">—</span>';
 const num=value=>Number.isSafeInteger(value)&&value>=0?value.toLocaleString('vi-VN'):'—';
 const missing=text=>`<p class="bi-missing">${e(text||'—')}</p>`;
 const openingDate=value=>{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return '—';const parsed=new Date(value+'T00:00:00Z');if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)return '—';return value.split('-').reverse().join('/');};
 function groupHours(hours){
  if(!Array.isArray(hours)||!hours.length)return null;
  const map=new Map();
  for(const row of hours){const key=row.closed?'closed':row.open+' – '+row.close;if(!map.has(key))map.set(key,[]);map.get(key).push(row.day);}
  return [...map].map(([time,days])=>{days.sort((a,b)=>a-b);const segments=[];let start=days[0],last=start;
   const push=()=>segments.push(start===last?weekdays[start]:weekdays[start]+' – '+weekdays[last]);
   for(const day of days.slice(1)){if(day===last+1){last=day;}else{push();start=last=day;}}push();return{time:time==='closed'?'Nghỉ':time,days:segments.join(', ')};
  });
 }
 function mount(root,initial={status:'blocked'}){
  mounts.get(root)?.destroy();const controller=new AbortController(),signal=controller.signal;
  let model=null,sourceState='blocked',panelView=null,expectedBranch=typeof source==='undefined'?null:source.reception?.branchCode,copyEpoch=0;
  const b=(text,action,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${text}</button>`;
  const reason=state=>({blocked:'Chưa kết nối thông tin chi nhánh.',loading:'Đang tải thông tin chi nhánh…',error:'Không tải được thông tin chi nhánh.',offline:'Mất kết nối dữ liệu.',forbidden:'Bạn không có quyền xem chi nhánh này.',expired:'Phiên đăng nhập đã hết hạn.',incomplete:'Thông tin chi nhánh chưa đầy đủ hoặc không hợp lệ.'}[state]||'Chưa có thông tin chi nhánh.');
  function accept(value){
   model=null;sourceState=value?.status||'blocked';if(!['ready','partial'].includes(sourceState))return;
   try{
    const copy=JSON.parse(JSON.stringify(value)),branch=copy.branch;
    if(!branch||typeof branch.id!=='string'||!branch.id||expectedBranch&&branch.id!==expectedBranch)throw Error();
    for(const f of ['name','address','phone','email','openingDate','status'])if(branch[f]!=null&&typeof branch[f]!=='string')throw Error();
    const person=p=>{if(!p||p.branch!==branch.id||!p.id||typeof p.name!=='string')throw Error();for(const f of ['phone','email','image'])if(p[f]!=null&&typeof p[f]!=='string')throw Error();};
    if(copy.managers!=null){if(!Array.isArray(copy.managers))throw Error();copy.managers.forEach(person);}
    for(const f of ['roomTypes','warehouses','activities'])if(copy[f]!=null){if(!Array.isArray(copy[f]))throw Error();const ids=new Set();for(const row of copy[f]){if(!row||typeof row.id!=='string'||!row.id||ids.has(row.id)||typeof row.name!=='string'||row.branch&&row.branch!==branch.id)throw Error();ids.add(row.id);}}
    if(copy.roomTypes){if(copy.roomTypes.some(r=>!Number.isSafeInteger(r.count)||r.count<0))throw Error();const total=copy.roomTypes.reduce((a,r)=>a+r.count,0);if(!Number.isSafeInteger(total)||copy.roomTotal!==total)throw Error();}
    if(copy.warehouses)for(const wh of copy.warehouses){if(wh.branch!==branch.id)throw Error();if(wh.staff!=null){if(!Array.isArray(wh.staff))throw Error();wh.staff.forEach(person);}}
    if(copy.grooming){if(copy.grooming.branch!==branch.id)throw Error();if(copy.grooming.serviceCount!=null&&(!Number.isSafeInteger(copy.grooming.serviceCount)||copy.grooming.serviceCount<0))throw Error();}
    if(copy.hours!=null){if(!Array.isArray(copy.hours))throw Error();const days=new Set();for(const row of copy.hours){if(!row||!Number.isInteger(row.day)||row.day<1||row.day>7||days.has(row.day))throw Error();days.add(row.day);if(row.closed!==true&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(row.open)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(row.close)))throw Error();}}
    expectedBranch=branch.id;model=copy;
   }catch{sourceState='incomplete';panelView=null;}
  }
  const value=v=>v==null||v===''?'—':e(v);
  const contactValue=(v,kind)=>`<span class="bi-contact-value">${kind==='phone'||kind==='email'?svg(kind):''}<span>${value(v)}</span>${v&&navigator.clipboard?.writeText?b(svg('copy'),'copy',`data-copy="${e(v)}" aria-label="Sao chép ${kind==='phone'?'điện thoại':'email'}"`):''}</span>`;
  function avatar(person){
   const initials=person.name.trim().split(/\s+/).filter(Boolean).slice(-2).map(s=>[...s][0]).join('').toLocaleUpperCase('vi');
   const file=person.image;
   return typeof file==='string'&&/^tainguyen\/images\/[\w./-]+$/.test(file)&&!file.includes('..')?`<img class="bi-avatar" src="${e(file)}" alt="${e(person.name)}" data-initials="${e(initials)}">`:`<span class="be-avatar bi-avatar">${e(initials)}</span>`;
  }
  const person=(p,title)=>`<div class="bi-person"><div class="be-identity">${avatar(p)}<div><strong>${e(p.name)}</strong><small>${e(title)}</small></div></div><p>${contactValue(p.phone,'phone')}</p><p>${contactValue(p.email,'email')}</p></div>`;
  const pairs=rows=>`<dl class="bi-pairs">${rows.map(([label,text])=>`<div><dt>${e(label)}</dt><dd>${text}</dd></div>`).join('')}</dl>`;
  const section=(title,html)=>`<section><h2 class="bi-section-title">${e(title)}</h2>${html}</section>`;
  const navLink=(href)=>`<a class="bi-detail-link" href="${e(href)}">Xem chi tiết ${svg('chevron')}</a>`;
  function roomList(){return model?.roomTypes?.length?pairs(model.roomTypes.map(r=>[r.name,num(r.count)])):missing('—');}
  function warehouses(){return model?.warehouses;}
  function managers(){const list=model?.managers;if(!Array.isArray(list)||!list.length)return missing('—');return list.map(m=>person(m,'Quản lý chi nhánh')).join('');}
  function renderPanel(){
   const panel=root.querySelector('.bi-panel');if(!panel)return;panel.hidden=!panelView;if(!panelView)return;
   panel.querySelector('#bi-panel-title').textContent=panelView==='rooms'?'Danh mục phòng lưu trú':'Thông tin kho hàng';
   const content=panel.querySelector('.be-panel-body');
   if(panelView==='rooms')content.innerHTML=roomList()+(model?.roomTypes?`<div class="bi-total">Tổng số phòng <strong>${num(model.roomTotal)} phòng</strong></div>`:'');
   else content.innerHTML=Array.isArray(warehouses())?(warehouses().map(wh=>section('Thông tin kho',pairs([['Mã kho',e(wh.id)],['Tên kho',e(wh.name)]]))+section('Thông tin liên hệ',Array.isArray(wh.staff)&&wh.staff.length?wh.staff.map(p=>person(p,'Nhân viên kho')).join(''):missing('—'))).join('')||missing('—')):missing('—');
  }
  function render(){
   const branch=model?.branch||{},hours=groupHours(model?.hours),wh=warehouses();
   root.dataset.state=model?sourceState:sourceState;root.setAttribute('aria-busy',String(sourceState==='loading'));
   root.innerHTML=`${!model?`<p class="bi-source-state" role="status">${e(reason(sourceState))}</p>`:''}<header class="bi-identity"><div class="bi-branch"><span class="bi-branch-icon">${svg('building')}</span><div><h1>${value(branch.name)}</h1><div class="bi-subtitle"><span>${e(branch.id||expectedBranch||'—')}</span>${status(branch.status)}</div></div></div><div class="bi-hours"><small>Thời gian hoạt động</small>${hours?hours.map(h=>`<div class="bi-hour-group"><strong>${svg('clock')}${e(h.time)}</strong><span>${e(h.days)}</span></div>`).join(''):'<div class="bi-hour-group"><strong>—</strong></div>'}</div></header><div class="bi-administration">${section('Thông tin chung',`<dl class="bi-general"><div class="bi-address"><dt>Địa chỉ</dt><dd>${value(branch.address)}</dd></div><div><dt>Điện thoại</dt><dd>${contactValue(branch.phone,'phone')}</dd></div><div><dt>Ngày hoạt động</dt><dd>${e(openingDate(branch.openingDate))}</dd></div><div class="bi-email"><dt>Email chi nhánh</dt><dd>${contactValue(branch.email,'email')}</dd></div></dl>`)}${section('Quản lý chi nhánh',managers())}</div><section class="bi-facilities"><h2 class="bi-section-title">Cơ sở vật chất</h2><div class="bi-facility-grid"><section><h3>${svg('rooms')}Phòng lưu trú</h3><div class="bi-facility-value">${model?.roomTypes?num(model.roomTotal):'—'} <small>phòng</small></div><div class="bi-facility-details">${roomList()}</div>${navLink('index.php?trang=branch-rooms')}</section><section><h3>${svg('grooming')}Grooming</h3><div class="bi-facility-value">${num(model?.grooming?.serviceCount)} <small>dịch vụ</small></div><div class="bi-facility-details">${pairs([['Trạng thái',status(model?.grooming?.status)]])}</div>${navLink('index.php?trang=branch-dashboard&view=services')}</section><section><h3>${svg('warehouse')}Kho hàng</h3><div class="bi-facility-value">${Array.isArray(wh)?num(wh.length):'—'} <small>kho</small></div><div class="bi-facility-details">${Array.isArray(wh)&&wh.length?wh.map(w=>pairs([['Mã kho',e(w.id)],['Nhân viên kho',Array.isArray(w.staff)&&w.staff.length?w.staff.map(p=>e(p.name)).join(', '):'—']])).join(''):missing('—')}</div>${navLink('index.php?trang=branch-kho')}</section></div></section><aside class="be-panel bi-panel" id="bi-detail-panel" role="dialog" aria-modal="false" aria-labelledby="bi-panel-title" hidden><header><span id="bi-panel-title"></span>${b(svg('close'),'close','aria-label="Đóng chi tiết"')}</header><div class="be-panel-body"></div></aside><p class="bi-notice be-sr" role="status"></p>`;
   renderPanel();
  }
  function close(){const old=panelView;panelView=null;render();if(old)root.querySelector(`[data-view="${old}"]`)?.focus({preventScroll:true});}
  root.addEventListener('click',async event=>{const target=event.target.closest('[data-action]');if(!target)return;
   if(target.dataset.action==='detail'){panelView=panelView===target.dataset.view?null:target.dataset.view;render();if(panelView)root.querySelector('[data-action=close]').focus({preventScroll:true});}
   else if(target.dataset.action==='close')close();
   else if(target.dataset.action==='copy'){const epoch=++copyEpoch;try{await navigator.clipboard.writeText(target.dataset.copy);if(epoch===copyEpoch)root.querySelector('.bi-notice').textContent='Đã sao chép.';}catch{if(epoch===copyEpoch)root.querySelector('.bi-notice').textContent='Không thể sao chép. Bạn có thể chọn nội dung trực tiếp.';}}
  },{signal});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&panelView)close();},{signal});
  root.addEventListener('error',event=>{if(event.target.matches('img.bi-avatar')){const span=document.createElement('span');span.className='be-avatar bi-avatar';span.textContent=event.target.dataset.initials;event.target.replaceWith(span);}},{signal,capture:true});
  const api={update(value){++copyEpoch;accept(value);render();},destroy(){++copyEpoch;controller.abort();root.replaceChildren();mounts.delete(root);}};mounts.set(root,api);accept(initial);render();return api;
 }
 document.addEventListener('DOMContentLoaded',()=>{const root=document.getElementById('branch-info');if(root&&!mounts.has(root))mount(root);},{once:true});return{mount,groupHours};
})();
