'use strict';
/* V1.7 presentation only. Source adapters, period policy and approval HTTP contract
 * are blocked in this checkout. No stock writes, storage or simulated success. */
window.BranchGoods=(()=>{
 const mounts=new WeakMap(),tabs={orders:'Đơn hàng',inventory:'Tồn kho',documents:'Phiếu kho'},periods={today:'Hôm nay',week:'Tuần này',month:'Tháng này'};
 const types={receipt:'Nhập kho',issue:'Xuất kho',count:'Kiểm kê'};
 const orderGroups={'Chờ Thanh Toán':'processing','Chờ Xử Lý':'processing','Đang Chuẩn Bị':'processing','Đang Giao':'processing','Hoàn Thành':'completed','Đã Hủy':'cancelled'};
 const channels={'Trực Tuyến':'Trực tuyến',POS:'Tại quầy'};
 const labels={SAFE:'An toàn',WATCH:'Cần theo dõi',NEED_REPLENISHMENT:'Cần bổ sung',pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Từ chối'};
 const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const validDate=v=>typeof v==='string'&&/(Z|[+-]\d\d:\d\d)$/.test(v)&&Number.isFinite(Date.parse(v));
 const date=v=>validDate(v)?new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(v)):'Chưa có thời gian';
 const integer=v=>Number.isSafeInteger(v)&&v>=0;
 const n=v=>integer(v)?v.toLocaleString('vi-VN'):'—';
 function decimal(value,scale=3){
  if(!['string','number'].includes(typeof value)||!new RegExp('^\\d+(?:\\.\\d{1,'+scale+'})?$').test(String(value)))return '—';
  const [a,b='']=String(value).split('.'),fraction=b.replace(/0+$/,'');
  return BigInt(a).toLocaleString('vi-VN')+(fraction?','+fraction:'');
 }
 const signed=q=>q==null?'—':(q<0n?'-':q>0n?'+':'')+decimal((q<0n?-q:q)/1000n+'.'+String((q<0n?-q:q)%1000n).padStart(3,'0'));
 const key=(tab,row)=>tab==='inventory'?row.sku:tab==='documents'?row.type+':'+row.id:row.id;
 const message=state=>({loading:'Đang tải dữ liệu…',error:'Không tải được dữ liệu.',offline:'Mất kết nối dữ liệu.',forbidden:'Bạn không có quyền truy cập dữ liệu này.',expired:'Phiên đăng nhập đã hết hạn.',incomplete:'Dữ liệu chưa đầy đủ.',blocked:'Chưa kết nối dữ liệu hàng hóa.'}[state]||'Chưa có dữ liệu.');
 function mount(root,initial={status:'blocked'}){
  mounts.get(root)?.destroy();const S=window.WarehouseStatus,abort=new AbortController(),signal=abort.signal;
  const state={tab:Object.hasOwn(tabs,root.dataset.tab)?root.dataset.tab:'orders',period:'today',search:'',status:'',extra:'',sort:'default',direction:1,page:1,selected:null,review:null};
  let model=null,sourceState='blocked',pageSize=7,resizeTimer,expectedBranch=typeof source==='undefined'?null:source.reception?.branchCode;
  const paths=typeof source==='undefined'?{}:source.paths||{};
  const icon=name=>paths[name]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${e(paths[name])}"/></svg>`:'';
  const b=(label,action,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
  function accept(value){
   model=null;sourceState=value?.status||'blocked';if(!['ready','incomplete'].includes(sourceState))return;
   try{
    const copy=JSON.parse(JSON.stringify(value));
    if(!copy.branch||typeof copy.branch!=='string'||expectedBranch&&copy.branch!==expectedBranch||!copy.inventory||!copy.periods)throw Error();
    const validate=(rows,tab)=>{
     if(!Array.isArray(rows))throw Error();const ids=new Set();
     for(const row of rows){
      if(!row||row.branch!==copy.branch||typeof key(tab,row)!=='string'||!key(tab,row)||ids.has(key(tab,row)))throw Error();ids.add(key(tab,row));
      if(tab==='inventory'&&(typeof row.name!=='string'||typeof row.sku!=='string'))throw Error();
      if(tab!=='inventory'&&(typeof row.id!=='string'||typeof row.status!=='string'))throw Error();
      if(tab==='documents'&&(!Object.hasOwn(types,row.type)||['Nháp','Đã Hủy'].includes(row.status)&&['pending','rejected'].includes(row.reviewState)))throw Error();
      if(row.lines!=null&&(!Array.isArray(row.lines)||row.lines.some(l=>!l||typeof l.sku!=='string')))throw Error();
      if(row.timeline!=null&&(!Array.isArray(row.timeline)||row.timeline.some(t=>!t||typeof t.label!=='string')))throw Error();
      const people=tab==='inventory'?row.contacts:row.creator?[row.creator]:[];
      if(people!=null&&(!Array.isArray(people)||people.some(p=>!p||p.branch!==copy.branch)))throw Error();
      if(row.suppliers!=null&&(!Array.isArray(row.suppliers)||row.suppliers.some(s=>!s||typeof s.name!=='string')))throw Error();
     }
    };
    validate(copy.inventory.items,'inventory');
    for(const p of Object.values(copy.periods)){if(!p)throw Error();validate(p.orders,'orders');validate(p.documents,'documents');}
    expectedBranch=copy.branch;model=copy;
   }catch{sourceState='incomplete';}
  }
  const period=()=>model?.periods[state.period];
  const sourceSet=()=>state.tab==='inventory'?model?.inventory:period();
  const ready=()=>!!model&&sourceSet()?.status==='ready';
  const all=()=>!ready()?[]:state.tab==='inventory'?model.inventory.items:period()[state.tab];
  const stockClass=row=>model?.inventory.policy==='warehouse-status-v1'?S.classify(row):null;
  const category=row=>state.tab==='inventory'?stockClass(row):state.tab==='orders'?(Object.hasOwn(orderGroups,row.status)?orderGroups[row.status]:null):(['pending','approved','rejected'].includes(row.reviewState)?row.reviewState:row.status==='Đã Duyệt'?'approved':null);
  const stateLabel=row=>state.tab==='inventory'?labels[stockClass(row)]||'Chưa xác định':state.tab==='orders'?row.status:labels[category(row)]||row.status;
  const dot=(label,tone)=>`<span class="bg-status"><i class="bg-${e(['completed','approved','SAFE'].includes(tone)?'green':['pending','WATCH','Chờ Xử Lý','Chờ Thanh Toán'].includes(tone)?'amber':['NEED_REPLENISHMENT','rejected'].includes(tone)?'red':tone==='processing'?'blue':'gray')}" aria-hidden="true"></i>${e(label)}</span>`;
  const rowDot=row=>dot(stateLabel(row),state.tab==='orders'&&['Chờ Xử Lý','Chờ Thanh Toán'].includes(row.status)?row.status:category(row));
  function filtered(){
   const query=S.normalize(state.search);
   return all().filter(row=>{
    const fields=state.tab==='orders'?[row.id,row.customer?.name,row.customer?.phone]:state.tab==='inventory'?[row.sku,row.name]:[row.id,row.creator?.name];
    const match=!state.status||category(row)===state.status||row.status===state.status;
    const extra=!state.extra||(state.tab==='orders'?row.channel:state.tab==='inventory'?row.category:row.type)===state.extra;
    return match&&extra&&S.normalize(fields.filter(Boolean).join(' ')).includes(query);
   }).sort((a,c)=>{
    const code=()=>String(state.tab==='inventory'?a.sku:a.id).localeCompare(String(state.tab==='inventory'?c.sku:c.id),'vi',{numeric:true});
    if(state.sort==='code')return code()*state.direction;
    if(state.sort==='value'){
     const field=state.tab==='orders'?'total':state.tab==='inventory'?'available':'itemCount';
     const av=state.tab==='inventory'?S.quantity(a[field]):a[field]==null?null:Number(a[field]),cv=state.tab==='inventory'?S.quantity(c[field]):c[field]==null?null:Number(c[field]);
     const ak=typeof av==='bigint'||Number.isFinite(av),ck=typeof cv==='bigint'||Number.isFinite(cv);
     if(!ak||!ck)return ak?-1:ck?1:code();return (av<cv?-1:av>cv?1:code())*state.direction;
    }
    if(state.tab==='inventory'){const rank={NEED_REPLENISHMENT:0,WATCH:1,SAFE:2};return (rank[stockClass(a)]??3)-(rank[stockClass(c)]??3)||code();}
    const priority=state.tab==='documents'?Number(category(c)==='pending')-Number(category(a)==='pending'):0;
    return priority||(validDate(c.createdAt)?Date.parse(c.createdAt):0)-(validDate(a.createdAt)?Date.parse(a.createdAt):0)||code();
   });
  }
  root.innerHTML=`<div class="bg-tabs" role="tablist" aria-label="Hàng hóa">${Object.entries(tabs).map(([id,label])=>b(label+(id==='documents'?' <small id="bg-pending-count">—</small>':''),'tab',`role="tab" id="bg-tab-${id}" data-tab="${id}" aria-controls="bg-table-region"`)).join('')}<i class="bg-indicator" aria-hidden="true"></i></div><section class="bg-overview"><div class="vt05-section-heading"><h2></h2><label class="bg-period">${icon('clock')}<select aria-label="Kỳ thống kê">${Object.entries(periods).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label><span class="bg-updated"></span></div><div class="bg-kpis"></div></section><section class="bg-list"><div class="bg-toolbar"><h2></h2><div class="bg-tools"><label class="be-search">${icon('search')}<input type="search" aria-label="Tìm kiếm hàng hóa"></label><details class="be-dropdown bg-filter"><summary aria-label="Bộ lọc hàng hóa">${icon('menu')}<i hidden></i></summary><div class="be-options bg-filter-body"></div></details></div></div><div class="bg-chips"></div><div class="be-table-scroll bg-table-region" id="bg-table-region" role="tabpanel"><table class="be-table bg-table"><colgroup></colgroup><thead></thead><tbody></tbody></table><p class="be-empty bg-message" role="status"></p></div><footer class="be-footer bg-footer"></footer></section><aside class="be-panel bg-panel" role="dialog" aria-modal="false" aria-labelledby="bg-panel-title" hidden><header><span id="bg-panel-title"></span>${b(icon('close'),'close','aria-label="Đóng chi tiết"')}</header><div class="be-panel-body"></div><footer class="bg-panel-actions" hidden></footer></aside><p class="be-sr bg-notice" role="status"></p>`;
  const panel=root.querySelector('.bg-panel'),search=root.querySelector('input[type=search]'),filter=root.querySelector('.bg-filter'),body=root.querySelector('tbody');
  function renderKpis(){
   const keys=state.tab==='orders'?['','processing','completed','cancelled']:state.tab==='inventory'?['','SAFE','WATCH','NEED_REPLENISHMENT']:['','pending','approved','rejected'];
   const titles=state.tab==='orders'?['Tổng đơn hàng','Đang xử lý','Hoàn thành','Đã hủy']:state.tab==='inventory'?['Mặt hàng','An toàn','Cần theo dõi','Cần bổ sung']:['Tổng phiếu','Chờ duyệt','Đã duyệt','Từ chối'];
   const unknown=all().some(r=>!category(r));
   root.querySelector('.bg-kpis').innerHTML=keys.map((id,i)=>b(`<span>${i?dot(titles[i],id):titles[i]}</span><div><strong>${ready()&&(!id||!unknown)?n(id?all().filter(r=>category(r)===id).length:all().length):'—'}</strong><small>${(state.tab==='orders'&&i===2||state.tab==='documents'&&i===2)?'/ '+(ready()?all().length:'—'):state.tab==='inventory'?'SKU':state.tab==='orders'?'đơn':'phiếu'}</small></div>`,'kpi',`data-status="${id}" aria-pressed="${state.status===id}"`)).join('');
  }
  function renderFilters(){
   const options=state.tab==='inventory'?Object.entries(labels).filter(([k])=>S.meta[k]):state.tab==='orders'?[...new Set(all().map(r=>r.status))].map(v=>[v,v]):[...new Set(all().map(r=>r.status))].map(v=>[v,v]);
   if(state.status&&!options.some(([id])=>id===state.status))options.unshift([state.status,labels[state.status]||state.status]);
   const extras=state.tab==='orders'?Object.entries(channels):state.tab==='inventory'?[...new Set(all().map(r=>r.category).filter(Boolean))].map(v=>[v,v]):Object.entries(types);
   const select=(name,label,choices,value)=>`<label>${label}<select data-filter="${name}"><option value="">Tất cả</option>${choices.map(([id,text])=>`<option value="${e(id)}" ${value===id?'selected':''}>${e(text)}</option>`).join('')}</select></label>`;
   root.querySelector('.bg-filter-body').innerHTML=select('status',state.tab==='inventory'?'Tình trạng':'Trạng thái',options,state.status)+select('extra',state.tab==='orders'?'Kênh bán':state.tab==='inventory'?'Nhóm hàng':'Loại phiếu',extras,state.extra)+`<div>${b('Đặt lại','reset')}${b('Áp dụng','apply')}</div>`;
   root.querySelector('.bg-filter summary i').hidden=!(state.status||state.extra);
   root.querySelector('.bg-chips').innerHTML=[['status',labels[state.status]||state.status],['extra',channels[state.extra]||types[state.extra]||state.extra]].filter(([,v])=>v).map(([id,text])=>b(e(text)+' '+icon('close'),'chip',`data-chip="${id}" aria-label="Bỏ lọc ${e(text)}"`)).join('');
  }
  function renderTable(){
   const cols=state.tab==='orders'?['Mã đơn','Khách hàng','Kênh bán','Tổng tiền','Trạng thái']:state.tab==='inventory'?['Sản phẩm','Tồn thực tế','Giữ chỗ','Khả dụng','Định mức','Tình trạng']:['Mã phiếu','Loại phiếu','Người lập','Ngày lập','Mặt hàng','Trạng thái'];
   const widths=state.tab==='orders'?[18,25,17,20,20]:state.tab==='inventory'?[30,13,12,13,12,20]:[15,15,21,18,11,20];
   const valueIndex=state.tab==='orders'?3:state.tab==='inventory'?3:4;
   root.querySelector('colgroup').innerHTML=widths.map(w=>`<col style="width:${w}%">`).join('');
   root.querySelector('thead').innerHTML='<tr>'+cols.map((text,i)=>`<th scope="col" ${i===0||i===valueIndex?`aria-sort="${state.sort===(i===0?'code':'value')?(state.direction===1?'ascending':'descending'):'none'}"`:''}>${i===0||i===valueIndex?b(e(text)+(state.sort===(i===0?'code':'value')?` <span aria-hidden="true">${state.direction===1?'↑':'↓'}</span>`:''),'sort',`data-sort="${i===0?'code':'value'}"`):e(text)}</th>`).join('')+'</tr>';
   const items=filtered(),pages=Math.max(1,Math.ceil(items.length/pageSize));state.page=Math.max(1,Math.min(state.page,pages));const start=(state.page-1)*pageSize;
   body.innerHTML=items.slice(start,start+pageSize).map(row=>{
    const values=state.tab==='orders'?[`${e(row.id)}<small>${e(date(row.createdAt))}</small>`,e(row.customer?.name||'Chưa có thông tin'),e(channels[row.channel]||'Chưa xác định'),decimal(row.total,2)+' đ',rowDot(row)]:state.tab==='inventory'?[`${e(row.name)}<small>${e(row.sku)}</small>`,decimal(row.actual),decimal(row.reserved),decimal(row.available),decimal(row.minimum),rowDot(row)]:[e(row.id),types[row.type],e(row.creator?.name||'Chưa có thông tin'),e(date(row.createdAt)),n(row.itemCount),rowDot(row)];
    return `<tr tabindex="0" data-key="${e(key(state.tab,row))}" aria-selected="${state.selected===key(state.tab,row)}" aria-controls="bg-panel-title" class="${state.selected===key(state.tab,row)?'is-selected':''}">${values.map(v=>`<td>${v}</td>`).join('')}</tr>`;
   }).join('');
   const msg=root.querySelector('.bg-message');msg.hidden=ready()&&items.length>0;msg.textContent=!ready()?message(model?sourceSet()?.status:sourceState):all().length?'Không có kết quả phù hợp.':'Chưa có dữ liệu trong phạm vi này.';
   const nums=[...new Set([1,state.page-1,state.page,state.page+1,pages])].filter(p=>p>0&&p<=pages).sort((a,c)=>a-c);
   root.querySelector('.bg-footer').innerHTML=`<span>${ready()?`${items.length?start+1:0}–${Math.min(start+pageSize,items.length)} / ${items.length}`:'—/—'} ${state.tab==='orders'?'đơn hàng':state.tab==='inventory'?'mặt hàng':'phiếu'}</span><nav aria-label="Phân trang">${b(icon('arrow'),'page',`class="bg-prev" data-page="${state.page-1}" aria-label="Trang trước" ${state.page===1?'disabled':''}`)}${nums.map(p=>b(p,'page',`data-page="${p}" aria-current="${p===state.page?'page':'false'}"`)).join('')}${b(icon('arrow'),'page',`data-page="${state.page+1}" aria-label="Trang sau" ${state.page===pages?'disabled':''}`)}</nav>`;
  }
  const pair=(label,value)=>`<div><dt>${e(label)}</dt><dd>${value}</dd></div>`;
  const section=(title,content)=>`<section class="bg-panel-section"><h3>${title}</h3>${content}</section>`;
  const notice=t=>`<p class="bg-missing">${e(t)}</p>`;
  function contact(person,role){
   if(!person)return notice('Chưa có thông tin liên hệ.');
   const initials=String(person.name||'').split(/\s+/).filter(Boolean).slice(-2).map(v=>v[0]).join('').toLocaleUpperCase('vi');
   return `<div class="be-identity bg-contact"><span class="be-avatar">${e(initials)}</span><div><strong>${e(person.name||'Chưa có thông tin')}</strong><small>${e(role)}</small></div></div>`+contactValues(person);
  }
  function contactValues(person){return [['phone','Điện thoại'],['email','Email']].map(([field,label])=>`<div class="bg-contact-value"><span><small>${label}</small>${e(person[field]||'Chưa có thông tin')}</span>${person[field]&&navigator.clipboard?.writeText?b('Sao chép','copy',`data-copy="${e(person[field])}" aria-label="Sao chép ${label.toLowerCase()}"`):''}</div>`).join('');}
  function stockDetail(row){
   const cls=stockClass(row),a=S.quantity(row.available),minimum=S.quantity(row.minimum),missing=cls&&a<minimum?minimum-a:null;
   const ratio=cls&&minimum>0n?Number(a*10000n/minimum)/100:cls&&a===0n&&minimum===0n?0:null;
   return `<div class="bg-identity"><small>${e(row.sku)}${row.category?' · '+e(row.category):''}</small><h2>${e(row.name)}</h2>${rowDot(row)}</div>`+section('Tình hình tồn kho',`<div class="bg-stock-kpis"><div><small>Khả dụng</small><strong>${decimal(row.available)} <small>${e(row.unit)}</small></strong></div><div><small>Định mức</small><strong>${decimal(row.minimum)} <small>${e(row.unit)}</small></strong></div></div>${ratio!==null?`<div class="bg-stock-track" aria-label="Khả dụng so với định mức ${ratio.toLocaleString('vi-VN')}%"><i class="bg-${cls==='NEED_REPLENISHMENT'?'red':cls==='WATCH'?'amber':'green'}" style="width:${Math.min(100,ratio)}%"></i></div>`:notice('Chưa đủ dữ liệu so sánh định mức.')}<dl>${missing!==null?pair('Thiếu so với định mức',`<span class="bg-negative">${signed(missing).replace(/^\+/,'')} ${e(row.unit)}</span>`):''}${pair('Tồn thực tế',decimal(row.actual)+' '+e(row.unit))}${pair('Đang giữ chỗ',decimal(row.reserved)+' '+e(row.unit))}</dl>`)+section('Thông tin nhà cung cấp',row.suppliers?.length?row.suppliers.map(s=>`<strong>${e(s.name)}</strong>${contactValues(s)}`).join(''):notice('Chưa có thông tin nhà cung cấp được chỉ định.'))+section('Thông tin liên hệ',row.contacts?.length?row.contacts.map(p=>contact(p,'Nhân viên kho')).join(''):notice('Chưa xác định đầu mối liên hệ.'));
  }
  function orderDetail(row){return `<div class="bg-identity"><small>${e(channels[row.channel]||'Chưa xác định kênh bán')}</small><h2>${e(row.id)}</h2>${rowDot(row)}</div>`+section('Thông tin khách hàng',`<dl>${pair('Khách hàng',e(row.customer?.name||'Chưa có thông tin'))}${pair('Điện thoại',e(row.customer?.phone||'Chưa có thông tin'))}</dl>`)+section('Thông tin đơn hàng',`<dl>${pair('Thời điểm đặt',e(date(row.createdAt)))}${pair('Số mặt hàng',n(row.itemCount))}${pair('Tổng tiền đơn hàng',decimal(row.total,2)+' đ')}</dl>`)+section('Tiến trình đơn hàng',Array.isArray(row.timeline)&&row.timeline.length?`<ol class="bg-timeline">${row.timeline.map(t=>`<li>${e(t.label)}<small>${e(date(t.at))}</small></li>`).join('')}</ol>`:notice('Chưa có tiến trình được ghi nhận.'));}
  function docDetail(row){
   const count=row.type==='count';
   const lines=Array.isArray(row.lines)?`<table class="bg-lines"><thead><tr>${(count?['Sản phẩm','Sổ sách','Thực tế','Lệch']:['Sản phẩm','ĐVT','SL']).map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${row.lines.map(line=>{const a=S.quantity(line.actual),book=S.quantity(line.book),diff=a!==null&&book!==null?a-book:null;return `<tr><td>${e(line.name||line.sku)}<small>${e(line.sku)}${count?' · '+e(line.unit||''):''}</small></td>${count?`<td>${decimal(line.book)}</td><td>${decimal(line.actual)}</td><td class="${diff<0n?'bg-negative':diff>0n?'bg-positive':''}">${signed(diff)}</td>`:`<td>${e(line.unit||'—')}</td><td>${decimal(line.quantity)}</td>`}</tr>`;}).join('')}</tbody></table>`:notice('Chưa kết nối chi tiết chứng từ.');
   const info=`<dl>${row.type==='receipt'&&row.sourceKind==='supplier'?pair('Nhà cung cấp',e(row.supplierName||'Chưa có thông tin nhà cung cấp của chứng từ')):''}${row.type==='receipt'&&row.sourceKind==='internal'&&row.sourceName?pair('Nguồn nhập',e(row.sourceName)):''}${pair('Lý do',e(row.reason||'Chưa có thông tin'))}</dl>`;
   const processed=['approved','rejected'].includes(category(row))&&row.processed?section('Thông tin xử lý',`<div class="bg-processing"><div><small>Người xử lý</small>${e(row.processed.name||'Chưa có thông tin')}</div><div><small>Thời điểm xử lý</small>${e(date(row.processed.at))}</div></div>${category(row)==='rejected'?`<p>${e(row.processed.reason||'Chưa có lý do từ chối')}</p>`:''}`):'';
   return `<div class="bg-identity"><small>${types[row.type]}</small><div class="bg-doc-heading"><h2>${e(row.id)}</h2>${rowDot(row)}</div><small>${e(date(row.createdAt))}</small></div>`+section('Thông tin phiếu',info)+section(`Chi tiết hàng hóa <small>${n(row.itemCount)} mặt hàng</small>`,lines)+section('Thông tin liên hệ',contact(row.creator,'Nhân viên kho · Người lập phiếu'))+processed;
  }
  function renderPanel(){
   const row=all().find(r=>key(state.tab,r)===state.selected);panel.hidden=!row;if(!row)return;
   root.querySelector('#bg-panel-title').textContent='Chi tiết '+(state.tab==='orders'?'đơn hàng':state.tab==='inventory'?'tồn kho':'phiếu kho');
   panel.querySelector('.be-panel-body').innerHTML=state.review?`<h2>${state.review==='approve'?'Phê duyệt phiếu':'Từ chối phiếu'} ${e(row.id)}</h2>${state.review==='reject'?'<label class="bg-reason">Lý do từ chối<textarea rows="4" maxlength="2000" required aria-label="Lý do từ chối"></textarea></label>':''}<p class="bg-review-blocker" role="status">Chức năng xử lý phiếu chưa sẵn sàng.</p><p class="bg-reason-error" role="alert" hidden>Nhập lý do hợp lệ, không chỉ chứa khoảng trắng.</p>`:state.tab==='orders'?orderDetail(row):state.tab==='inventory'?stockDetail(row):docDetail(row);
   const actions=panel.querySelector('.bg-panel-actions');
   actions.hidden=!(state.tab==='documents'&&category(row)==='pending'&&row.eligible===true);
   actions.innerHTML=state.review?b('Quay lại','back')+b(state.review==='approve'?'Xác nhận phê duyệt':'Xác nhận từ chối','submit','class="bg-primary" disabled aria-describedby="bg-review-gate"'):b('Từ chối','reject','class="bg-outline"')+b('Phê duyệt','approve','class="bg-primary"');
   if(state.review)panel.querySelector('.bg-review-blocker').id='bg-review-gate';
  }
  function indicator(){const active=root.querySelector('[role=tab][aria-selected=true]');if(active){const i=root.querySelector('.bg-indicator');i.style.width=active.offsetWidth+'px';i.style.transform=`translateX(${active.offsetLeft}px)`;}}
  function draw(){
   if(state.selected&&!filtered().some(r=>key(state.tab,r)===state.selected)){state.selected=null;state.review=null;}
   const title=state.tab==='orders'?'đơn hàng':state.tab==='inventory'?'tồn kho':'phiếu kho';
   root.querySelector('.bg-overview h2').textContent='Tổng quan '+title;root.querySelector('.bg-toolbar h2').textContent='Danh sách '+title;
   root.dataset.tab=state.tab;root.dataset.state=ready()?'ready':model?sourceSet()?.status||'blocked':sourceState;root.setAttribute('aria-busy',String(root.dataset.state==='loading'));
   root.querySelector('.bg-period').hidden=state.tab==='inventory';root.querySelector('.bg-period select').value=state.period;
   root.querySelector('.bg-updated').hidden=state.tab!=='inventory';
   root.querySelector('.bg-updated').textContent=state.tab==='inventory'&&validDate(model?.inventory.updatedAt)?'Cập nhật '+date(model.inventory.updatedAt):'';
   root.querySelector('#bg-pending-count').textContent=n(model?.pendingTotal);
   for(const tab of root.querySelectorAll('[role=tab]')){const active=tab.dataset.tab===state.tab;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;}
   root.querySelector('#bg-table-region').setAttribute('aria-labelledby','bg-tab-'+state.tab);search.value=state.search;search.placeholder=state.tab==='orders'?'Tìm đơn hàng…':state.tab==='inventory'?'Tìm sản phẩm…':'Tìm phiếu kho…';
   renderKpis();renderFilters();renderTable();renderPanel();indicator();
  }
  function closePanel(){const id=state.selected;state.selected=null;state.review=null;draw();if(id)root.querySelector(`[data-key="${CSS.escape(id)}"]`)?.focus({preventScroll:true});}
  function reset(){state.search='';state.status='';state.extra='';state.sort='default';state.direction=1;state.page=1;state.selected=null;state.review=null;}
  root.addEventListener('click',async event=>{
   const target=event.target.closest('[data-action]');
   if(target){
    switch(target.dataset.action){
     case 'tab':if(state.tab!==target.dataset.tab){state.tab=target.dataset.tab;reset();filter.open=false;draw();}break;
     case 'kpi':state.status=state.status===target.dataset.status?'':target.dataset.status;state.page=1;draw();break;
     case 'sort':state.direction=state.sort===target.dataset.sort?-state.direction:1;state.sort=target.dataset.sort;state.page=1;draw();break;
     case 'page':state.page=Number(target.dataset.page);state.selected=null;state.review=null;draw();break;
     case 'apply':state.status=filter.querySelector('[data-filter=status]').value;state.extra=filter.querySelector('[data-filter=extra]').value;state.page=1;filter.open=false;draw();filter.querySelector('summary').focus();break;
     case 'reset':state.status='';state.extra='';state.page=1;filter.open=false;draw();break;
     case 'chip':state[target.dataset.chip]='';state.page=1;draw();break;
     case 'close':closePanel();break;
     case 'approve':case 'reject':state.review=target.dataset.action;renderPanel();panel.querySelector('textarea, [data-action=back]')?.focus();break;
     case 'back':state.review=null;renderPanel();panel.querySelector('[data-action=close]').focus();break;
     case 'copy':try{await navigator.clipboard.writeText(target.dataset.copy);root.querySelector('.bg-notice').textContent='Đã sao chép.';}catch{root.querySelector('.bg-notice').textContent='Không thể sao chép. Bạn có thể chọn nội dung trực tiếp.';}break;
    }return;
   }
   const row=event.target.closest('.bg-table [data-key]');if(!row)return;
   if(state.selected===row.dataset.key){closePanel();return;}state.selected=row.dataset.key;state.review=null;draw();panel.querySelector('[data-action=close]').focus({preventScroll:true});
  },{signal});
  search.addEventListener('input',()=>{state.search=search.value;state.page=1;draw();},{signal});
  root.querySelector('.bg-period select').addEventListener('change',event=>{state.period=event.target.value;state.page=1;state.review=null;draw();},{signal});
  root.addEventListener('input',event=>{if(event.target.matches('.bg-reason textarea')){const invalid=!event.target.value.trim();event.target.setAttribute('aria-invalid',String(invalid));panel.querySelector('.bg-reason-error').hidden=!invalid;}},{signal});
  document.addEventListener('click',event=>{if(filter.open&&!filter.contains(event.target))filter.open=false;},{signal});
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape'){if(filter.open){filter.open=false;filter.querySelector('summary').focus();}else if(state.review){state.review=null;renderPanel();panel.querySelector('[data-action=close]').focus();}else if(state.selected)closePanel();}
   if(!root.contains(event.target))return;
   if(event.target.matches('.bg-table [data-key]')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.click();}
   if(event.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const keys=Object.keys(tabs),index=event.key==='Home'?0:event.key==='End'?2:(keys.indexOf(state.tab)+(event.key==='ArrowRight'?1:2))%3;root.querySelector('#bg-tab-'+keys[index]).click();root.querySelector('#bg-tab-'+keys[index]).focus();}
  },{signal});
  function resize(){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{const region=root.querySelector('.bg-table-region');const size=Math.max(1,Math.floor((region.clientHeight-40)/54));if(size!==pageSize){pageSize=size;state.page=1;renderTable();}indicator();},70);}
  const observer=new ResizeObserver(resize);observer.observe(root.querySelector('.bg-table-region'));
  const api={update(value){accept(value);state.review=null;draw();},destroy(){abort.abort();observer.disconnect();clearTimeout(resizeTimer);root.replaceChildren();mounts.delete(root);}};
  mounts.set(root,api);accept(initial);draw();resize();return api;
 }
 document.addEventListener('DOMContentLoaded',()=>{const root=document.getElementById('branch-goods');if(root)mount(root);},{once:true});return{mount};
})();
