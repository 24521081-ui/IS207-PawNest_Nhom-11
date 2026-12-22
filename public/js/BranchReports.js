'use strict';
/* Internal aggregate presentation model, not a confirmed API contract.
 * No database access, business writes, browser storage or runtime fixtures. */
window.BranchReports=(()=>{
 const mounts=new WeakMap(),tabs={business:'Kết quả kinh doanh',services:'Dịch vụ & lưu trú',goods:'Hàng hóa',customers:'Khách hàng'};
 const titles={business:'Kết quả kinh doanh',services:'Hiệu quả dịch vụ & lưu trú',goods:'Hiệu quả hàng hóa',customers:'Thống kê khách hàng'};
 const periods={month:'Tháng này',previousMonth:'Tháng trước',quarter:'Quý này',year:'Năm nay'};
 const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const number=v=>typeof v==='number'&&Number.isFinite(v);
 const count=v=>Number.isSafeInteger(v)&&v>=0;
 const validMoney=v=>Number.isSafeInteger(v);
 const sum=(rows,field)=>Array.isArray(rows)&&rows.every(r=>number(r[field]))?rows.reduce((s,r)=>s+r[field],0):null;
 const growth=(current,previous)=>number(current)&&number(previous)&&previous>0?(current-previous)/previous*100:null;
 const pct=(a,b)=>number(a)&&number(b)&&b>0?a/b*100:null;
 const money=v=>validMoney(v)?new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(v/1e6)+' tr':'—';
 const csvCell=value=>{let s=String(value??'');if(/^[\s]*[=+@-]/.test(s)&&!/^[-+]?\d+(?:[.,]\d+)?$/.test(s.trim()))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 function mount(root,initial={status:'blocked'},{reload=null}={}){
  mounts.get(root)?.destroy();const C=window.BranchReportCharts,S=window.WarehouseStatus,abort=new AbortController(),signal=abort.signal;
  const state={tab:'business',period:'month',criterion:'quantity',page:1,donut:null};
  let model=null,sourceState='blocked',expectedBranch=typeof source==='undefined'?null:source.reception?.branchCode,revision=0,destroyed=false;
  const reason=status=>({blocked:'Chưa kết nối dữ liệu báo cáo.',loading:'Đang tải báo cáo…',error:'Không tải được báo cáo.',offline:'Mất kết nối dữ liệu.',forbidden:'Bạn không có quyền xem báo cáo này.',expired:'Phiên đăng nhập đã hết hạn.',incomplete:'Dữ liệu báo cáo chưa đầy đủ hoặc không khớp.'}[status]||'Chưa đủ dữ liệu báo cáo.');
  const fmt=(v,type)=>number(v)?C.fmt(v,type==='money'):'—';
  const b=(label,action,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
  const paths=typeof source==='undefined'?{}:source.paths||{};
  const icon=name=>paths[name]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${e(paths[name])}"/></svg>`:'';
  function accept(value){
   model=null;sourceState=value?.status||'blocked';if(!['ready','partial'].includes(sourceState))return;
   try{
    const copy=JSON.parse(JSON.stringify(value));
    if(typeof copy.branch!=='string'||!copy.branch||expectedBranch&&expectedBranch!==copy.branch||!copy.periods||typeof copy.periods!=='object')throw Error();
    if(copy.branchName!=null&&typeof copy.branchName!=='string')throw Error();
    const ids=rows=>{if(!Array.isArray(rows))throw Error();const found=new Set();for(const r of rows){if(!r||typeof r.id!=='string'||!r.id||found.has(r.id)||r.branch&&r.branch!==copy.branch)throw Error();found.add(r.id);for(const f of ['revenue','cost','previousRevenue'])if(r[f]!=null&&!validMoney(r[f]))throw Error();for(const f of ['uses','previousUses','quantity','total','new','returning'])if(r[f]!=null&&!count(r[f]))throw Error();}};
    const equal=(a,b)=>{if(number(a)&&number(b)&&a!==b)throw Error();};
    for(const p of Object.values(copy.periods)){
     if(!p||typeof p.rangeLabel!=='string'||typeof p.comparisonLabel!=='string')throw Error();
     for(const tab of Object.keys(tabs)){
      const data=p[tab];if(!data)continue;if(data.branch&&data.branch!==copy.branch)throw Error();
      for(const list of ['activities','rows','products','categories','rooms','series'])if(data[list]!=null)ids(data[list]);
     }
     const business=p.business,goods=p.goods,service=p.services,customers=p.customers;
     if(business){
      const rev=sum(business.activities,'revenue'),cost=sum(business.activities,'cost');
      if(Array.isArray(business.series)){equal(sum(business.series,'revenue'),rev);equal(sum(business.series,'cost'),cost);}
      if(goods){const activity=business.activities?.find(a=>a.id==='goods');if(activity){equal(activity.revenue,sum(goods.products,'revenue'));equal(activity.cost,sum(goods.products,'cost'));}}
      if(service){const activity=business.activities?.filter(a=>['grooming','boarding'].includes(a.id));if(activity?.length===2)equal(sum(activity,'revenue'),service.revenue);const grooming=business.activities?.find(a=>a.id==='grooming');if(grooming&&service.rows)equal(grooming.revenue,sum(service.rows,'revenue'));}
     }
     if(goods&&goods.categories)equal(sum(goods.categories,'value'),sum(goods.products,'revenue'));
     if(service){
      if(service.rows)equal(sum(service.rows,'uses'),service.grooming);
      for(const f of ['grooming','boarding','usedRoomTime','availableRoomTime'])if(service[f]!=null&&!count(service[f]))throw Error();
      if(number(service.usedRoomTime)&&number(service.availableRoomTime)&&service.usedRoomTime>service.availableRoomTime)throw Error();
      if(service.rooms)equal(sum(service.rooms,'value'),service.boarding);
      if(service.heatmap){const h=service.heatmap;if(!Array.isArray(h.slots)||h.slots.length!==6||!Array.isArray(h.values)||h.values.length!==h.slots.length||h.values.some(r=>!Array.isArray(r)||r.length!==7||r.some(v=>!count(v))))throw Error();equal(h.values.flat().reduce((a,b)=>a+b,0),service.grooming);}
     }
     if(customers){
      for(const f of ['total','new','returning'])if(customers[f]!=null&&!count(customers[f]))throw Error();
      equal(customers.total,number(customers.new)&&number(customers.returning)?customers.new+customers.returning:null);
      if(customers.frequency){if(!Array.isArray(customers.frequency)||customers.frequency.length!==6||customers.frequency.some(v=>!count(v)))throw Error();equal(customers.frequency.reduce((a,b)=>a+b,0),customers.total);}
      for(const r of customers.activities||[])equal(r.total,number(r.new)&&number(r.returning)?r.new+r.returning:null);
     }
    }
    expectedBranch=copy.branch;model=copy;
   }catch{sourceState='incomplete';}
  }
  const period=()=>model?.periods[state.period];
  const dataset=()=>period()?.[state.tab];
  const ready=()=>dataset()?.status==='ready';
  function metrics(){
   const d=ready()?dataset():{},old=d?.previous||{},rev=state.tab==='goods'?sum(d.products,'revenue'):sum(d.activities,'revenue'),cost=state.tab==='goods'?sum(d.products,'cost'):sum(d.activities,'cost');
   const profit=number(rev)&&number(cost)?rev-cost:null,margin=pct(profit,rev),oldProfit=number(old.revenue)&&number(old.cost)?old.revenue-old.cost:null;
   if(state.tab==='business')return [['Doanh thu',rev,old.revenue,'money'],['Giá vốn',cost,old.cost,'money','neutral'],['Lợi nhuận gộp',profit,oldProfit,'money'],['Biên lợi nhuận gộp',margin,pct(oldProfit,old.revenue),'ratio']];
   if(state.tab==='goods')return [['Doanh thu',rev,old.revenue,'money'],['Giá vốn',cost,old.cost,'money','neutral'],['Lợi nhuận gộp',profit,oldProfit,'money'],['Sản phẩm đã bán',sum(d.products,'quantity'),old.quantity,'SP']];
   if(state.tab==='services')return [['Lượt Grooming',count(d.grooming)?d.grooming:null,old.grooming,d.groomingUnit||'lượt'],['Lượt lưu trú',count(d.boarding)?d.boarding:null,old.boarding,d.boardingUnit||'lượt'],['Công suất phòng',pct(d.usedRoomTime,d.availableRoomTime),pct(old.usedRoomTime,old.availableRoomTime),'ratio'],['Doanh thu dịch vụ',d.revenue,old.revenue,'money']];
   return [['Khách hàng',d.total,old.total,'khách'],['Khách hàng mới',d.new,old.new,'khách'],['Khách quay lại',d.returning,old.returning,'khách'],['Tỷ lệ quay lại',pct(d.returning,d.total),pct(old.returning,old.total),'ratio']];
  }
  function changes(value,previous,type,neutral=false){
   const diff=type==='ratio'?number(value)&&number(previous)?value-previous:null:growth(value,previous);
   return `<span class="br-change ${neutral||diff===0||diff===null?'br-neutral':diff>0?'br-positive':'br-negative'}">${number(diff)?(diff>0?'+':'')+new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(diff)+(type==='ratio'?' điểm %':'%'):'—'}</span>`;
  }
  const tables={business:{title:'Kết quả theo hoạt động',headers:['Hoạt động','Doanh thu','Giá vốn','LN gộp','Biên LN','Biến động']},services:{title:'Dịch vụ được sử dụng nhiều',headers:['Dịch vụ','Lượt sử dụng','Doanh thu','Biến động']},goods:{title:'Hiệu quả theo sản phẩm',headers:['Sản phẩm','SL bán','Doanh thu','Tồn hiện tại','Tình trạng']},customers:{title:'Khách hàng theo hoạt động',headers:['Hoạt động','Khách hàng','Khách mới','Khách quay lại']}};
  function rows(){
   if(!ready())return [];
   const d=dataset(),list=state.tab==='business'||state.tab==='customers'?d.activities:state.tab==='goods'?d.products:d.rows;
   return Array.isArray(list)?[...list].sort((a,c)=>state.tab==='goods'?(c.revenue??-Infinity)-(a.revenue??-Infinity):state.tab==='services'?(c.uses??-Infinity)-(a.uses??-Infinity):0):[];
  }
  function stock(row){
   const cls=dataset()?.stockPolicy==='warehouse-status-v1'&&row.stock?S.classify(row.stock):null;
   return `<span class="br-stock-status"><i class="br-stock-${e(cls||'unknown')}"></i>${cls?e(S.meta[cls].label):'Chưa xác định'}</span>`;
  }
  function tableValues(row,plain=false){
   if(state.tab==='business')return [row.name,plain?row.revenue:money(row.revenue),plain?row.cost:money(row.cost),plain?C.profit(row):money(C.profit(row)),number(C.margin(row))?fmt(C.margin(row))+'%':'—',plain?growth(row.revenue,row.previousRevenue):changes(row.revenue,row.previousRevenue)];
   if(state.tab==='services')return [row.name,fmt(row.uses),plain?row.revenue:money(row.revenue),plain?growth(row.uses,row.previousUses):changes(row.uses,row.previousUses)];
   if(state.tab==='goods')return [row.name,fmt(row.quantity),plain?row.revenue:money(row.revenue),row.stock?.actual==null?'—':S.quantity(row.stock.actual)!==null?String(row.stock.actual):'—',plain?(dataset()?.stockPolicy==='warehouse-status-v1'&&row.stock?S.meta[S.classify(row.stock)]?.label||'Chưa xác định':'Chưa xác định'):stock(row)];
   return [row.name,fmt(row.total),fmt(row.new),fmt(row.returning)];
  }
  function safeChart(data,fn){return ready()&&data?fn():C.empty(ready()?'Chưa có dữ liệu.':reason(model?dataset()?.status:sourceState));}
  const section=(title,unit,content,control='')=>`<section class="br-chart-section"><div class="br-section-heading"><h3>${e(title)}</h3>${control||`<small>${e(unit||'')}</small>`}</div><div class="br-chart-body">${content}</div></section>`;
  function charts(){
   const d=ready()?dataset():{};
   if(state.tab==='business')return section('Biến động kinh doanh','triệu đồng',safeChart(d.series,()=>C.line(d.series)))+section('Hiệu quả theo hoạt động','triệu đồng',safeChart(d.activities,()=>C.stacked(d.activities)));
   if(state.tab==='services')return section('Mật độ sử dụng Grooming',d.groomingUnit||'lượt',safeChart(d.heatmap,()=>C.heat(d.heatmap)))+section('Tỷ trọng sử dụng loại phòng','',safeChart(d.rooms,()=>C.donut(d.rooms,{id:'rooms',unit:d.boardingUnit||'lượt sử dụng',selected:state.donut})));
   if(state.tab==='goods')return section('Top 5 sản phẩm','',safeChart(d.products,()=>C.rank(d.products,state.criterion)),`<select class="br-criterion" aria-label="Tiêu chí Top 5"><option value="quantity" ${state.criterion==='quantity'?'selected':''}>Số lượng bán</option><option value="revenue" ${state.criterion==='revenue'?'selected':''}>Doanh thu</option></select>`)+section('Doanh thu theo danh mục','',safeChart(d.categories,()=>C.donut(d.categories,{id:'categories',unit:'triệu đồng',money:true,selected:state.donut})));
   const composition=count(d.new)&&count(d.returning)?[{id:'returning',name:'Khách quay lại',value:d.returning},{id:'new',name:'Khách hàng mới',value:d.new}]:null;
   return section('Cơ cấu khách hàng','',safeChart(composition,()=>C.donut(composition,{id:'customers',unit:'khách hàng',fixed:true,selected:state.donut})))+section('Phân bố tần suất sử dụng','khách hàng',safeChart(d.frequency,()=>C.columns(d.frequency)));
  }
  function exportRows(){
   if(!canExport())return null;
   const d=dataset(),m=metrics(),data=[['Báo cáo thống kê PawNest'],['Chi nhánh',model.branchName||model.branch,model.branch],['Tab',tabs[state.tab]],['Kỳ',periods[state.period],period().rangeLabel],['Đối chiếu',period().comparisonLabel],['Đơn vị tiền','VND'],[],['Chỉ tiêu','Giá trị','Đơn vị','Kỳ trước']];
   m.forEach(([label,value,old,type])=>data.push([label,value??'—',type==='money'?'VND':type==='ratio'?'%':type,old??'—']));
   data.push([],tables[state.tab].headers);rows().forEach(r=>data.push(tableValues(r,true)));
   if(state.tab==='business'){data.push([],['Khoảng thời gian','Doanh thu (VND)','Giá vốn (VND)','Lợi nhuận gộp (VND)']);for(const p of d.series||[])data.push([p.label,p.revenue,p.cost,C.profit(p)]);}
   if(state.tab==='services'){
    data.push([],['Loại phòng','Lượt sử dụng']);for(const r of d.rooms||[])data.push([r.name,r.value]);
    data.push([],['Khung giờ','T2','T3','T4','T5','T6','T7','CN']);for(const [i,label] of (d.heatmap?.slots||[]).entries())data.push([label,...d.heatmap.values[i]]);
   }
   if(state.tab==='goods'){data.push([],['Danh mục','Doanh thu (VND)']);for(const c of d.categories||[])data.push([c.name,c.value]);data.push([],['Tồn hiện tại tại thời điểm truy vấn',d.stockAsOf||'Chưa xác nhận thời điểm']);}
   if(state.tab==='customers'){data.push([],['Tần suất','Số khách']);for(const [i,v] of (d.frequency||[]).entries())data.push([i===5?'6+ lần':(i+1)+' lần',v]);}
   return data;
  }
  const canExport=()=>{
   if(!ready()||model?.exportAuthorized!==true||dataset()?.complete!==true||!period()?.rangeLabel||metrics().some(([,v])=>!number(v)))return false;
   const d=dataset();
   if(state.tab==='business')return Array.isArray(d.activities)&&Array.isArray(d.series)&&[...d.activities,...d.series].every(r=>validMoney(r.revenue)&&validMoney(r.cost));
   if(state.tab==='services')return Array.isArray(d.rows)&&Array.isArray(d.rooms)&&!!d.heatmap&&d.rooms.every(r=>count(r.value))&&d.rows.every(r=>count(r.uses)&&validMoney(r.revenue));
   if(state.tab==='goods')return Array.isArray(d.products)&&Array.isArray(d.categories)&&d.products.every(r=>count(r.quantity)&&validMoney(r.revenue)&&validMoney(r.cost))&&d.categories.every(r=>validMoney(r.value));
   return Array.isArray(d.activities)&&Array.isArray(d.frequency);
  };
  root.innerHTML=`<div class="br-tabs" role="tablist" aria-label="Báo cáo thống kê">${Object.entries(tabs).map(([id,label])=>b(e(label),'tab',`role="tab" id="br-tab-${id}" data-tab="${id}" aria-controls="br-tab-content"`)).join('')}<i class="br-indicator" aria-hidden="true"></i></div><div id="br-tab-content" role="tabpanel"><div class="vt05-section-heading br-heading"><h2></h2><div class="br-tools"><label>${icon('clock')}<select aria-label="Kỳ báo cáo">${Object.entries(periods).map(([id,label])=>`<option value="${id}" ${id==='month'?'selected':''}>${label}</option>`).join('')}</select></label>${b('Xuất báo cáo','export','class="br-export" disabled title="Chưa có dữ liệu xuất được xác thực"')}</div></div><div class="br-kpis"></div><div class="br-state" role="status"></div><div class="br-charts"></div><section class="br-table-section"><div class="br-section-heading"><h3></h3><small class="br-range"></small></div><div class="be-table-scroll"><table class="be-table br-table"><thead></thead><tbody></tbody></table><p class="be-empty br-table-empty" role="status"></p></div><footer class="be-footer br-footer"></footer></section></div><div class="br-tooltip" role="tooltip" hidden></div><p class="be-sr br-notice" role="status"></p>`;
  function indicator(){const tab=root.querySelector('[role=tab][aria-selected=true]');if(tab){const line=root.querySelector('.br-indicator');line.style.width=tab.offsetWidth+'px';line.style.transform=`translateX(${tab.offsetLeft}px)`;}}
  function renderCharts(){root.querySelector('.br-charts').innerHTML=charts();}
  function renderTable(){
   const items=rows(),pageSize=5,pages=Math.max(1,Math.ceil(items.length/pageSize));state.page=Math.max(1,Math.min(state.page,pages));
   root.querySelector('.br-table-section h3').textContent=tables[state.tab].title;
   root.querySelector('.br-range').textContent=period()?.rangeLabel||'Chưa xác nhận kỳ báo cáo';
   root.querySelector('.br-table thead').innerHTML='<tr>'+tables[state.tab].headers.map(h=>`<th scope="col">${e(h)}</th>`).join('')+'</tr>';
   root.querySelector('.br-table tbody').innerHTML=items.slice((state.page-1)*pageSize,state.page*pageSize).map(row=>'<tr>'+tableValues(row).map((v,i)=>`<td>${i===0?e(v):v??'—'}</td>`).join('')+'</tr>').join('');
   const msg=root.querySelector('.br-table-empty');msg.hidden=items.length>0;msg.textContent=ready()?'Chưa có dữ liệu trong kỳ.':reason(model?dataset()?.status:sourceState);
   root.querySelector('.br-footer').innerHTML=`<span>${ready()?`${items.length?(state.page-1)*pageSize+1:0}–${Math.min(state.page*pageSize,items.length)} / ${items.length}`:'—/—'}</span><nav aria-label="Phân trang">${b('‹','page',`data-step="-1" aria-label="Trang trước" ${state.page===1?'disabled':''}`)}<span>${state.page} / ${pages}</span>${b('›','page',`data-step="1" aria-label="Trang sau" ${state.page===pages?'disabled':''}`)}</nav>`;
  }
  function draw(){
   root.dataset.state=ready()?'ready':model?dataset()?.status||'blocked':sourceState;root.setAttribute('aria-busy',String(root.dataset.state==='loading'));
   root.querySelector('.br-heading h2').textContent=titles[state.tab];root.querySelector('.br-tools select').value=state.period;
   root.querySelectorAll('[role=tab]').forEach(tab=>{const active=tab.dataset.tab===state.tab;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});root.querySelector('#br-tab-content').setAttribute('aria-labelledby','br-tab-'+state.tab);
   root.querySelector('.br-kpis').innerHTML=metrics().map(([label,value,old,type,tone])=>`<article><h3>${e(label)}</h3><div><strong>${fmt(value,type)}</strong><small>${type==='money'?'tr':type==='ratio'?'%':e(type)}</small></div><p>${changes(value,old,type,tone==='neutral')} <span>${e(period()?.comparisonLabel||'Chưa có kỳ đối chiếu')}</span></p></article>`).join('');
   const status=root.querySelector('.br-state');status.hidden=ready();status.innerHTML=ready()?'':e(reason(root.dataset.state))+(typeof reload==='function'?b('Thử lại','retry',root.dataset.state==='loading'?'disabled':''):'');
   const exporter=root.querySelector('[data-action=export]');exporter.disabled=!canExport();exporter.title=canExport()?'Xuất toàn bộ dữ liệu thống kê của tab':'Chưa có dữ liệu xuất được xác thực';
   root.querySelector('.br-tooltip').hidden=true;renderCharts();renderTable();indicator();
  }
  function hideTip(){root.querySelector('.br-tooltip').hidden=true;}
  function showTip(target){
   const tip=root.querySelector('.br-tooltip');tip.textContent=target.dataset.tip;tip.hidden=false;
   const rect=target.getBoundingClientRect(),bounds=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-bounds.width-8,rect.left+rect.width/2-bounds.width/2))+'px';tip.style.top=Math.max(8,Math.min(innerHeight-bounds.height-8,rect.top-bounds.height-8))+'px';
  }
  root.addEventListener('pointerover',event=>{const target=event.target.closest('[data-tip]');if(target)showTip(target);},{signal});
  root.addEventListener('pointerout',hideTip,{signal});root.addEventListener('focusin',event=>{const target=event.target.closest('[data-tip]');if(target)showTip(target);},{signal});root.addEventListener('focusout',hideTip,{signal});
  root.addEventListener('click',async event=>{
   const donut=event.target.closest('[data-donut]');if(donut){state.donut=state.donut===donut.dataset.id?null:donut.dataset.id;renderCharts();root.querySelector(`[data-donut="${CSS.escape(donut.dataset.donut)}"][data-id="${CSS.escape(donut.dataset.id)}"]`)?.focus({preventScroll:true});hideTip();return;}
   const target=event.target.closest('[data-action]');if(!target)return;
   switch(target.dataset.action){
    case 'tab':state.tab=target.dataset.tab;state.page=1;state.donut=null;draw();break;
    case 'page':state.page+=Number(target.dataset.step);renderTable();break;
    case 'export':{
     const rows=exportRows();if(!rows)return;
     const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
     a.href=url;a.download='PawNest-'+model.branch.replace(/[^\w-]/g,'_')+'-'+state.tab+'-'+state.period+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);root.querySelector('.br-notice').textContent='Đã xuất CSV.';break;
    }
    case 'retry':if(typeof reload==='function'){
     const epoch=++revision;accept({status:'loading'});draw();
     try{const value=await reload();if(!destroyed&&epoch===revision){accept(value);draw();}}catch{if(!destroyed&&epoch===revision){accept({status:'error'});draw();}}break;
    }
   }
  },{signal});
  root.addEventListener('change',event=>{if(event.target.matches('.br-tools select')){state.period=event.target.value;state.page=1;state.donut=null;draw();}else if(event.target.matches('.br-criterion')){state.criterion=event.target.value;renderCharts();}},{signal});
  root.addEventListener('keydown',event=>{
   if(event.key==='Escape'){hideTip();if(state.donut){state.donut=null;renderCharts();}}
   if(event.target.matches('.br-arc')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
   if(event.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const keys=Object.keys(tabs),i=event.key==='Home'?0:event.key==='End'?3:(keys.indexOf(state.tab)+(event.key==='ArrowRight'?1:3))%4;root.querySelector('#br-tab-'+keys[i]).click();root.querySelector('#br-tab-'+keys[i]).focus();}
  },{signal});
  const observer=new ResizeObserver(indicator);observer.observe(root);
  const api={update(value){++revision;state.donut=null;accept(value);draw();},destroy(){destroyed=true;++revision;observer.disconnect();abort.abort();root.replaceChildren();mounts.delete(root);}};mounts.set(root,api);accept(initial);draw();return api;
 }
 document.addEventListener('DOMContentLoaded',()=>{const root=document.getElementById('branch-reports');if(root)mount(root);},{once:true});return {mount,growth};
})();
