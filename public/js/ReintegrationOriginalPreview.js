'use strict';
// Original handover models are only loaded by PHP's existing development preview guard.
(() => {
 const f=window.ReintegrationOriginalFixtures;
 const query=new URL(location.href).searchParams;
 if(!source.admin?.preview || !(query.get('restoreSource')==='fixture'||query.get('sampleData')==='1') || !f)return;
 const sample=query.get('sampleData')==='1',extra=window.PawNestRoleSamples;
 // Preview is an isolated UI session: no business API request can reach the server.
 P.api=async()=>{throw Object.assign(new Error('Demo: thao tác chỉ dùng dữ liệu mẫu, không gửi lên Backend.'),{status:409});};
 const realFetch=window.fetch.bind(window);
 window.fetch=(input,options)=>{
  const url=new URL(typeof input==='string'?input:input.url,location.href);
  if(url.origin===location.origin && /\/api\//.test(url.pathname))return Promise.reject(new Error('Demo: đã chặn API vận hành.'));
  return realFetch(input,options);
 };
 if(sample){
  const realUrl=P.url.bind(P);
  P.url=(page,params={})=>realUrl(page,{...params,previewRole:source.role,sampleData:'1',...(source.role==='VT03'?{backend:'1'}:{}),...(source.role==='VT02'&&page==='le-tan-lich-dat'&&!params.tab&&!params.queue?{calendarSource:'fixture'}:{})});
 }
 window.warehouseOverviewLive=structuredClone(f.warehouseOverview);
 window.warehouseReceiptLive=structuredClone(f.warehouseReceipt);
 window.warehouseCountLive=structuredClone(f.warehouseCount);
 const exec=document.getElementById('executive-data');
 if(exec){const boot=JSON.parse(exec.textContent);exec.textContent=JSON.stringify({...boot,...f.executive,ranges:boot.ranges,message:'Dữ liệu mẫu từ gói bàn giao gốc · Không phải số liệu vận hành.'});}
 const workforce=document.getElementById('workforce-data');
 if(workforce){
  const boot=JSON.parse(workforce.textContent);
  boot.api='original-handover-fixture';boot.overview={status:'ready',...f.workforce,asOf:'2026-12-22T10:00:00+07:00'};
  workforce.textContent=JSON.stringify(boot);
  window.ReintegrationData={...window.ReintegrationData,async workforce(action,p={}){
   if(action==='overview')return boot.overview;
   if(action==='employee')return f.workforce.employees.find(row=>row.id===p.id);
   const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
   const rows=f.workforce.employees.filter(row=>(!p.branch||row.branchId===p.branch)&&(!p.role||row.roleId===p.role)&&(!p.q||fold(row.id+' '+row.name).includes(fold(p.q))));
   const size=Number(p.size||7),page=Number(p.page||1);
   return {rows:rows.slice((page-1)*size,page*size),total:rows.length,page,size};
  }};
 }
 window.addEventListener('load',()=>{
  function originalRoot(id){const old=document.getElementById(id);if(!old)return;const node=old.cloneNode(false);node.removeAttribute('data-mounted');old.replaceWith(node);return node;}
  let node=originalRoot('branch-employees');if(node)BranchEmployees.mount(node,f.employees);
  node=originalRoot('branch-bookings');if(node)window.branchBookingsView=BranchBookings.mount(node,f.bookings);
  for(const [id,name,data] of [['branch-services','BranchServices',f.services],['branch-goods','BranchGoods',f.goods],['branch-reports','BranchReports',f.reports],['branch-info','BranchInfo',f.info]]){
   node=document.getElementById(id);if(node)window[name].mount(node,structuredClone(data));
  }
  node=document.getElementById('branch-rooms');if(node)BranchRooms.mount(node,{snapshot:f.rooms,now:()=>new Date('2026-12-22T09:00:00+07:00')});
  if(sample && extra){
   node=document.getElementById('reception-assignment');if(node)ReceptionAssignment.mount(node,{snapshot:extra.assignment,now:()=>new Date('2026-12-20T11:05:00+07:00')});
   node=document.getElementById('reception-rooms');if(node)ReceptionRoomMonitor.mount(node,{snapshot:extra.rooms,now:()=>new Date('2026-12-20T11:05:00+07:00')});
   node=document.getElementById('reception-payment');if(node)ReceptionPayment.mount(node,{snapshot:extra.payment,branchCode:'CN01',branchName:source.reception.branchName,staffName:source.reception.staffName,checkout:false});
   window.dispatchEvent(new CustomEvent('pawnest:sample-ready',{detail:extra}));
  }
 },{once:true});
})();
