'use strict';
// Presentation adapters over the team's existing, session-scoped read contracts.
window.ReintegrationData=(()=>{
 const get=async url=>(await P.api('api/'+url)).data;
 async function all(url){let rows=[];for(let page=1;page<=10000;page++){const result=await get(url+'&page='+page+'&page_size=100');if(!Array.isArray(result.items)||!result.pagination)throw Error('Danh sách không hợp lệ.');rows.push(...result.items);if(page>=result.pagination.total_pages)return rows;}throw Error('Danh sách quá lớn.');}
 const person=r=>({id:r.Ma_NV,name:r.Ho_Ten,branchId:r.Ma_CN,branchName:r.Ten_CN,roleId:r.Ma_VT,roleName:r.Ten_VT,status:r.Trang_Thai_Lam_Viec,phone:r.SDT,email:r.Email,joined:r.Ngay_Vao_Lam});
 async function workforce(action,p={}){
  if(action==='employee')return person(await get('nhan-vien.php?action=chi-tiet&id='+encodeURIComponent(p.id)));
  if(action==='directory'){
   const query=new URLSearchParams({action:'danh-sach',page:p.page||'1',page_size:p.size||'7'});if(p.q)query.set('q',p.q);if(p.branch)query.set('branch_id',p.branch);if(p.role)query.set('role',p.role);
   const result=await get('nhan-vien.php?'+query);return {rows:result.items.map(person),total:result.pagination.total_items,page:result.pagination.page,size:result.pagination.page_size};
  }
  // APIs are separate reads; this is a roster view, not a transactional reporting snapshot.
  const [directory,employees]=await Promise.all([get('chi-nhanh.php?action=danh-sach'),all('nhan-vien.php?action=danh-sach&work_status='+encodeURIComponent('Đang Làm Việc'))]);
  const ids=['VT05','VT02','VT03','VT04'],empty=()=>Object.fromEntries(ids.map(id=>[id,0]));
  const branches=directory.map(b=>({id:b.Ma_CN,name:b.Ten_CN,counts:empty(),total:0,managers:[]}));const totals=empty();
  for(const r of employees){const b=branches.find(b=>b.id===r.Ma_CN);if(!b||!ids.includes(r.Ma_VT))continue;b.counts[r.Ma_VT]++;b.total++;totals[r.Ma_VT]++;if(r.Ma_VT==='VT05')b.managers.push({id:r.Ma_NV,name:r.Ho_Ten});}
  return {status:'ready',branches,totals:{total:Object.values(totals).reduce((a,b)=>a+b,0),roles:totals,branches:branches.length}};
 }

 function parseYmd(ymd){const [y,m,d]=ymd.split('-').map(Number);return {y,m,d};}
 function formatYmd(y,m,d){const dt=new Date(Date.UTC(y,m-1,d));return dt.toISOString().slice(0,10);}
 function addDays(ymd,delta){const {y,m,d}=parseYmd(ymd);return formatYmd(y,m,d+delta);}
 function daysInMonth(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate();}
 function listDays(start,end){const out=[];for(let d=start;d<=end;d=addDays(d,1))out.push(d);return out;}
 function executiveRanges(period){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const {y,m,d}=parseYmd(today);
  let curStart=today,curEnd=today,prevStart=today,prevEnd=today;
  if(period==='today'){
   prevStart=prevEnd=addDays(today,-1);
  }else if(period==='last7'){
   curStart=addDays(today,-6);curEnd=today;
   prevStart=addDays(today,-13);prevEnd=addDays(today,-7);
  }else if(period==='previousMonth'){
   const py=m===1?y-1:y,pm=m===1?12:m-1;
   const p2y=pm===1?py-1:py,p2m=pm===1?12:pm-1;
   curStart=formatYmd(py,pm,1);curEnd=formatYmd(py,pm,daysInMonth(py,pm));
   prevStart=formatYmd(p2y,p2m,1);prevEnd=formatYmd(p2y,p2m,daysInMonth(p2y,p2m));
  }else if(period==='quarter'){
   const qMonth=Math.floor((m-1)/3)*3+1;
   curStart=formatYmd(y,qMonth,1);curEnd=today;
   const span=Math.max(0,Math.round((Date.parse(curEnd)-Date.parse(curStart))/86400000));
   const pqy=qMonth===1?y-1:y,pqm=qMonth===1?10:qMonth-3;
   const pqMaxEnd=formatYmd(pqy,pqm+2,daysInMonth(pqy,pqm+2));
   prevStart=formatYmd(pqy,pqm,1);
   const candidate=addDays(prevStart,span);
   prevEnd=candidate<pqMaxEnd?candidate:pqMaxEnd;
  }else if(period==='year'){
   curStart=formatYmd(y,1,1);curEnd=today;
   prevStart=formatYmd(y-1,1,1);
   prevEnd=formatYmd(y-1,m,Math.min(d,daysInMonth(y-1,m)));
  }else{
   curStart=formatYmd(y,m,1);curEnd=today;
   const py=m===1?y-1:y,pm=m===1?12:m-1;
   prevStart=formatYmd(py,pm,1);
   prevEnd=formatYmd(py,pm,Math.min(d,daysInMonth(py,pm)));
  }
  const displayCurrentEnd=period==='previousMonth'?addDays(curEnd,1)+'T00:00:00+07:00':curEnd+'T23:59:59+07:00';
  return {
   curStart,curEnd,prevStart,prevEnd,
   ranges:{
    current:[curStart+'T00:00:00+07:00',displayCurrentEnd],
    previous:[prevStart+'T00:00:00+07:00',prevEnd+'T23:59:59+07:00']
   }
  };
 }

 async function executive({branch='',period='month'}={}){
  const validPeriods=['today','last7','month','previousMonth','quarter','year'];
  if(!validPeriods.includes(period))period='month';
  const r=executiveRanges(period);
  const directory=await get('chi-nhanh.php?action=danh-sach');
  const branches=Array.isArray(directory)?directory.map(b=>({id:b.Ma_CN,name:b.Ten_CN,status:b.Trang_Thai})):[];
  const activeBranch=branches.some(b=>b.id===branch)?branch:'';
  const reportUrl=(tu,den)=>{const q=new URLSearchParams({action:'tong-quan-he-thong',tu_ngay:tu,den_ngay:den});if(activeBranch)q.set('ma_cn',activeBranch);return 'bao-cao.php?'+q;};
  const serviceUrl=(tu,den)=>{const q=new URLSearchParams({action:'danh-sach',ngay:'dich-vu',tu_ngay:tu,den_ngay:den});if(activeBranch)q.set('ma_cn',activeBranch);return 'dich-vu-dat-lich.php?'+q;};

  const [curReport,prevReport,curBookings,prevBookings,roomsData,roomTypesData]=await Promise.all([
   get(reportUrl(r.curStart,r.curEnd)),
   get(reportUrl(r.prevStart,r.prevEnd)),
   all(serviceUrl(r.curStart,r.curEnd)).catch(()=>null),
   all(serviceUrl(r.prevStart,r.prevEnd)).catch(()=>null),
   get('dich-vu-dat-lich.php?action=phong').catch(()=>null),
   get('loai-phong.php?action=danh-sach').catch(()=>null)
  ]);

  const toMillions=v=>v===null||v===undefined?null:Number(v)/1e6;
  const pctChange=(cur,prev)=>{
   if(typeof cur!=='number'||!Number.isFinite(cur)||typeof prev!=='number'||!Number.isFinite(prev))return null;
   if(prev>0)return (cur-prev)/prev*100;
   if(cur===0&&prev===0)return 0;
   return null;
  };
  const pair=(cur,prev)=>({current:cur,previous:prev});
  const calcMargin=b=>{
   if(!b||b.gia_von===null||b.gia_von===undefined)return null;
   const netGoods=Number(b.tien_hang_sau_giam);
   if(!(netGoods>0))return null;
   return Number(b.lai_gop_hang_truoc_hoan)/netGoods*100;
  };
  const calcAvgThousand=b=>{
   if(!b)return null;
   const count=Number(b.so_don_hoan_thanh);
   if(!(count>0))return null;
   return Number(b.doanh_so_truoc_hoan)/count/1000;
  };

  const scopedBranches=activeBranch?branches.filter(b=>b.id===activeBranch):branches;
  const slots=['08–10h','10–12h','12–14h','14–16h','16–18h','18h+'];
  const days=['T2','T3','T4','T5','T6','T7','CN'];
  const slotOf=dt=>{
   if(typeof dt!=='string'||dt.length<13)return null;
   const iso=dt.replace(' ','T')+'+07:00',parsed=new Date(iso);
   if(!Number.isFinite(parsed.getTime()))return null;
   const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Ho_Chi_Minh',weekday:'short',hour:'2-digit',hourCycle:'h23'}).formatToParts(parsed).map(p=>[p.type,p.value]));
   const dayMap={Mon:'T2',Tue:'T3',Wed:'T4',Thu:'T5',Fri:'T6',Sat:'T7',Sun:'CN'};
   const day=dayMap[parts.weekday],h=Number(parts.hour);
   const slot=h<10?'08–10h':h<12?'10–12h':h<14?'12–14h':h<16?'14–16h':h<18?'16–18h':'18h+';
   return day?{day,slot}:null;
  };
  function summarizeBookings(items){
   const byBranch=new Map(scopedBranches.map(b=>[b.id,{pets:0,grooming:0,stays:0,combined:0,revenueVnd:0}]));
   const heat={all:new Map(),grooming:new Map(),stays:new Map(),combined:new Map()};
   for(const mode of Object.keys(heat))for(const slot of slots)for(const day of days)heat[mode].set(day+'|'+slot,0);
   if(!Array.isArray(items))return {ok:false,totalPets:null,grooming:null,stays:null,combined:null,revenueVnd:null,byBranch,heat};
   let totalPets=0,grooming=0,stays=0,combined=0,revenueVnd=0;
   for(const row of items){
    if(['Đã Hủy','Từ Chối'].includes(row.Trang_Thai))continue;
    if(row.Trang_Thai==='Chờ Duyệt'&&row.Trang_Thai_Giu==='HET_HAN')continue;
    if(activeBranch&&row.Ma_CN!==activeBranch)continue;
    const bStat=byBranch.get(row.Ma_CN)||{pets:0,grooming:0,stays:0,combined:0,revenueVnd:0};
    const petCount=Array.isArray(row.Thu_Cung)&&row.Thu_Cung.length?row.Thu_Cung.length:1;
    totalPets+=petCount;bStat.pets+=petCount;
    const kind=row.Hinh_Thuc==='spa'?'grooming':row.Hinh_Thuc==='luu-tru'?'stays':row.Hinh_Thuc==='ket-hop'?'combined':null;
    if(kind==='grooming'){grooming++;bStat.grooming++;}
    else if(kind==='stays'){stays++;bStat.stays++;}
    else if(kind==='combined'){combined++;bStat.combined++;}
    if(row.Hoa_Don?.Trang_Thai==='Đã Phát Hành'){
     const inv=Number(row.Hoa_Don.Tong_Tien)||0;
     revenueVnd+=inv;bStat.revenueVnd+=inv;
    }
    const cell=slotOf(row.Gio_Giao||row.Ngay_Tao);
    if(cell){
     const k=cell.day+'|'+cell.slot;
     heat.all.set(k,(heat.all.get(k)||0)+1);
     if(kind)heat[kind].set(k,(heat[kind].get(k)||0)+1);
    }
    byBranch.set(row.Ma_CN,bStat);
   }
   return {ok:true,totalPets,grooming,stays,combined,revenueVnd,byBranch,heat};
  }
  const curSvc=summarizeBookings(curBookings),prevSvc=summarizeBookings(prevBookings);

  const curBanByCn=new Map((curReport.ban_hang?.theo_chi_nhanh||[]).map(x=>[x.Ma_CN,x]));
  const prevBanByCn=new Map((prevReport.ban_hang?.theo_chi_nhanh||[]).map(x=>[x.Ma_CN,x]));
  const curHangByCn=new Map((curReport.hang_hoa?.theo_chi_nhanh||[]).map(x=>[x.Ma_CN,x]));
  const prevHangByCn=new Map((prevReport.hang_hoa?.theo_chi_nhanh||[]).map(x=>[x.Ma_CN,x]));
  const curDonByCn=new Map((curReport.don_hang?.theo_chi_nhanh||[]).map(x=>[x.Ma_CN,x]));
  const prevDonByCn=new Map((prevReport.don_hang?.theo_chi_nhanh||[]).map(x=>[x.Ma_CN,x]));

  // Trend series (daily for <=35 days, monthly for quarter/year)
  const curDayList=listDays(r.curStart,r.curEnd),prevDayList=listDays(r.prevStart,r.prevEnd);
  const monthlyBucket=curDayList.length>35;
  const curDailyMap=new Map((curReport.ban_hang?.theo_ngay||[]).map(x=>[x.Ngay,x]));
  const prevDailyMap=new Map((prevReport.ban_hang?.theo_ngay||[]).map(x=>[x.Ngay,x]));
  let trend=[];
  if(!monthlyBucket){
   const curAllCostOk=Number(curReport.ban_hang?.tong?.so_don_thieu_gia_von||0)===0;
   trend=curDayList.map((ymd,idx)=>{
    const curRow=curDailyMap.get(ymd),prevYmd=prevDayList[idx],prevRow=prevYmd?prevDailyMap.get(prevYmd):null;
    return {
     label:ymd.slice(8,10)+'/'+ymd.slice(5,7),
     revenue:curRow?toMillions(curRow.doanh_so_truoc_hoan):0,
     profit:curRow?toMillions(curRow.lai_gop_hang_truoc_hoan):(curAllCostOk?0:null),
     previous:prevYmd?(prevRow?toMillions(prevRow.doanh_so_truoc_hoan):0):null
    };
   });
  }else{
   const curMonths=[],prevMonths=[];
   for(const ymd of curDayList){const ym=ymd.slice(0,7);if(!curMonths.includes(ym))curMonths.push(ym);}
   for(const ymd of prevDayList){const ym=ymd.slice(0,7);if(!prevMonths.includes(ym))prevMonths.push(ym);}
   const sumMonth=(map,ym)=>{
    let rev=0,prof=0,missingCost=false;
    for(const [k,v] of map.entries()){
     if(!k.startsWith(ym))continue;
     rev+=Number(v.doanh_so_truoc_hoan)||0;
     if(v.lai_gop_hang_truoc_hoan===null)missingCost=true;
     else prof+=Number(v.lai_gop_hang_truoc_hoan)||0;
    }
    return {rev:rev/1e6,prof:missingCost?null:prof/1e6};
   };
   trend=curMonths.map((ym,idx)=>{
    const c=sumMonth(curDailyMap,ym),pm=prevMonths[idx],p=pm?sumMonth(prevDailyMap,pm):null;
    return {label:ym.slice(5,7)+'/'+ym.slice(0,4),revenue:c.rev,profit:c.prof,previous:p?p.rev:null};
   });
  }

  // Summary Tab
  const curBanTong=curReport.ban_hang?.tong||{},prevBanTong=prevReport.ban_hang?.tong||{};
  const summaryRows=scopedBranches.map(b=>{
   const cb=curBanByCn.get(b.id)||{},pb=prevBanByCn.get(b.id)||{};
   const cs=curSvc.byBranch.get(b.id),ps=prevSvc.byBranch.get(b.id);
   const cRev=toMillions(cb.doanh_so_truoc_hoan),pRev=toMillions(pb.doanh_so_truoc_hoan);
   return {
    id:b.id,name:b.name,
    revenue:pair(cRev,pRev),
    cost:pair(toMillions(cb.gia_von),toMillions(pb.gia_von)),
    profit:pair(toMillions(cb.lai_gop_hang_truoc_hoan),toMillions(pb.lai_gop_hang_truoc_hoan)),
    margin:pair(calcMargin(cb),calcMargin(pb)),
    orders:pair(Number(cb.so_don_hoan_thanh??0),Number(pb.so_don_hoan_thanh??0)),
    pets:pair(curSvc.ok?(cs?.pets??0):null,prevSvc.ok?(ps?.pets??0):null),
    revenueChange:pair(pctChange(Number(cb.doanh_so_truoc_hoan??0),Number(pb.doanh_so_truoc_hoan??0)),null)
   };
  });
  const summaryTotals={
   revenue:pair(toMillions(curBanTong.doanh_so_truoc_hoan),toMillions(prevBanTong.doanh_so_truoc_hoan)),
   cost:pair(toMillions(curBanTong.gia_von),toMillions(prevBanTong.gia_von)),
   profit:pair(toMillions(curBanTong.lai_gop_hang_truoc_hoan),toMillions(prevBanTong.lai_gop_hang_truoc_hoan)),
   margin:pair(calcMargin(curBanTong),calcMargin(prevBanTong)),
   orders:pair(Number(curBanTong.so_don_hoan_thanh??0),Number(prevBanTong.so_don_hoan_thanh??0)),
   pets:pair(curSvc.totalPets,prevSvc.totalPets),
   revenueChange:pair(pctChange(Number(curBanTong.doanh_so_truoc_hoan??0),Number(prevBanTong.doanh_so_truoc_hoan??0)),null)
  };
  const summaryComparison={
   revenue:summaryRows.map(x=>({id:x.id,name:x.name,...x.revenue})),
   profit:summaryRows.map(x=>({id:x.id,name:x.name,...x.profit})),
   orders:summaryRows.map(x=>({id:x.id,name:x.name,...x.orders})),
   pets:curSvc.ok?summaryRows.map(x=>({id:x.id,name:x.name,...x.pets})):[]
  };

  // Services Tab
  const serviceRows=scopedBranches.map(b=>{
   const cs=curSvc.byBranch.get(b.id),ps=prevSvc.byBranch.get(b.id);
   const cRev=curSvc.ok?(cs?.revenueVnd??0)/1e6:null,pRev=prevSvc.ok?(ps?.revenueVnd??0)/1e6:null;
   return {
    id:b.id,name:b.name,
    grooming:pair(curSvc.ok?(cs?.grooming??0):null,prevSvc.ok?(ps?.grooming??0):null),
    stays:pair(curSvc.ok?(cs?.stays??0):null,prevSvc.ok?(ps?.stays??0):null),
    combined:pair(curSvc.ok?(cs?.combined??0):null,prevSvc.ok?(ps?.combined??0):null),
    revenue:pair(cRev,pRev),
    revenueChange:pair(curSvc.ok&&prevSvc.ok?pctChange(cs?.revenueVnd??0,ps?.revenueVnd??0):null,null)
   };
  });
  const serviceTotals={
   grooming:pair(curSvc.grooming,prevSvc.grooming),
   stays:pair(curSvc.stays,prevSvc.stays),
   combined:pair(curSvc.combined,prevSvc.combined),
   revenue:pair(curSvc.ok?curSvc.revenueVnd/1e6:null,prevSvc.ok?prevSvc.revenueVnd/1e6:null),
   revenueChange:pair(curSvc.ok&&prevSvc.ok?pctChange(curSvc.revenueVnd,prevSvc.revenueVnd):null,null)
  };
  const heatmap={};
  for(const mode of ['all','grooming','stays','combined']){
   const cells=[];
   let hasAny=false;
   if(curSvc.ok){
    for(const slot of slots)for(const day of days){
     const k=day+'|'+slot,cVal=curSvc.heat[mode].get(k)||0,pVal=prevSvc.ok?(prevSvc.heat[mode].get(k)||0):null;
     if(cVal>0||(pVal??0)>0)hasAny=true;
     cells.push({day,slot,current:cVal,previous:pVal});
    }
   }
   heatmap[mode]=hasAny?cells:[];
  }
  let roomCharts={count:[],share:[]};
  if(Array.isArray(roomsData)){
   const typeNames=Array.isArray(roomTypesData)&&roomTypesData.length
    ?roomTypesData.map(t=>t.Ten_Loai_Phong).filter(Boolean)
    :[...new Set(roomsData.map(rm=>rm.Ten_Loai_Phong).filter(Boolean))];
   const curCounts=new Map(typeNames.map(n=>[n,0])),prevCounts=new Map(typeNames.map(n=>[n,0]));
   const overlaps=(aStart,aEnd,bStart,bEnd)=>aStart<=bEnd&&aEnd>=bStart;
   for(const rm of roomsData){
    if(activeBranch&&rm.Ma_CN!==activeBranch)continue;
    const tName=rm.Ten_Loai_Phong;
    if(!curCounts.has(tName)){curCounts.set(tName,0);prevCounts.set(tName,0);}
    for(const stay of rm.Lich||[]){
     const sStart=String(stay.Nhan_Phong_Du_Kien||'').slice(0,10),sEnd=String(stay.Tra_Phong_Du_Kien||sStart).slice(0,10);
     if(!sStart)continue;
     if(overlaps(sStart,sEnd,r.curStart,r.curEnd))curCounts.set(tName,(curCounts.get(tName)||0)+1);
     if(overlaps(sStart,sEnd,r.prevStart,r.prevEnd))prevCounts.set(tName,(prevCounts.get(tName)||0)+1);
    }
   }
   const totalCurRoom=[...curCounts.values()].reduce((a,b)=>a+b,0),totalPrevRoom=[...prevCounts.values()].reduce((a,b)=>a+b,0);
   if(totalCurRoom>0||totalPrevRoom>0){
    const names=[...curCounts.keys()];
    roomCharts={
     count:names.map(name=>({name,current:curCounts.get(name)||0,previous:prevCounts.get(name)||0})),
     share:names.map(name=>({
      name,
      current:totalCurRoom>0?(curCounts.get(name)||0)/totalCurRoom*100:0,
      previous:totalPrevRoom>0?(prevCounts.get(name)||0)/totalPrevRoom*100:0
     }))
    };
   }
  }

  // Goods Tab
  const curHangTong=curReport.hang_hoa?.tong||{},prevHangTong=prevReport.hang_hoa?.tong||{};
  const goodsShare=(goodsVnd,svcOk,svcVnd)=>{
   if(!svcOk)return null;
   const g=Number(goodsVnd)||0,tot=g+(Number(svcVnd)||0);
   return tot>0?g/tot*100:null;
  };
  const goodsRows=scopedBranches.map(b=>{
   const cb=curBanByCn.get(b.id)||{},pb=prevBanByCn.get(b.id)||{};
   const ch=curHangByCn.get(b.id)||{},ph=prevHangByCn.get(b.id)||{};
   const cs=curSvc.byBranch.get(b.id),ps=prevSvc.byBranch.get(b.id);
   return {
    id:b.id,name:b.name,
    sold:pair(Number(ch.so_san_pham_ban??0),Number(ph.so_san_pham_ban??0)),
    revenue:pair(toMillions(cb.tien_hang_sau_giam),toMillions(pb.tien_hang_sau_giam)),
    average:pair(calcAvgThousand(cb),calcAvgThousand(pb)),
    share:pair(goodsShare(cb.doanh_so_truoc_hoan,curSvc.ok,cs?.revenueVnd??0),goodsShare(pb.doanh_so_truoc_hoan,prevSvc.ok,ps?.revenueVnd??0)),
    revenueChange:pair(pctChange(Number(cb.tien_hang_sau_giam??0),Number(pb.tien_hang_sau_giam??0)),null)
   };
  });
  const goodsTotals={
   revenue:pair(toMillions(curBanTong.tien_hang_sau_giam),toMillions(prevBanTong.tien_hang_sau_giam)),
   sold:pair(Number(curHangTong.so_san_pham_ban??0),Number(prevHangTong.so_san_pham_ban??0)),
   average:pair(calcAvgThousand(curBanTong),calcAvgThousand(prevBanTong)),
   share:pair(goodsShare(curBanTong.doanh_so_truoc_hoan,curSvc.ok,curSvc.revenueVnd),goodsShare(prevBanTong.doanh_so_truoc_hoan,prevSvc.ok,prevSvc.revenueVnd)),
   revenueChange:pair(pctChange(Number(curBanTong.tien_hang_sau_giam??0),Number(prevBanTong.tien_hang_sau_giam??0)),null)
  };
  const prodMap=new Map();
  for(const row of curReport.hang_hoa?.theo_san_pham||[])prodMap.set(row.Ma_SP,{id:row.Ma_SP,name:row.Ten_SP,curRev:toMillions(row.doanh_so_hang_hoa)||0,prevRev:0,curQty:Number(row.so_luong_ban)||0,prevQty:0});
  for(const row of prevReport.hang_hoa?.theo_san_pham||[]){
   const item=prodMap.get(row.Ma_SP)||{id:row.Ma_SP,name:row.Ten_SP,curRev:0,prevRev:0,curQty:0,prevQty:0};
   item.prevRev=toMillions(row.doanh_so_hang_hoa)||0;item.prevQty=Number(row.so_luong_ban)||0;
   prodMap.set(row.Ma_SP,item);
  }
  const prodList=[...prodMap.values()];
  const categories=(curReport.hang_hoa?.danh_muc||[]).map(c=>({id:c.Ma_DM_SP,name:c.Ten_DM_SP}));
  const curCatMap=new Map((curReport.hang_hoa?.theo_chi_nhanh_va_danh_muc||[]).map(x=>[x.Ma_CN+'|'+x.Ma_DM_SP,toMillions(x.doanh_so_hang_hoa)||0]));
  const prevCatMap=new Map((prevReport.hang_hoa?.theo_chi_nhanh_va_danh_muc||[]).map(x=>[x.Ma_CN+'|'+x.Ma_DM_SP,toMillions(x.doanh_so_hang_hoa)||0]));
  const hasCategorySales=curCatMap.size>0||prevCatMap.size>0;
  const goodsComposition=hasCategorySales?scopedBranches.map(b=>({
   id:b.id,name:b.name,
   values:Object.fromEntries(categories.map(c=>[c.id,{current:curCatMap.get(b.id+'|'+c.id)||0,previous:prevCatMap.get(b.id+'|'+c.id)||0}]))
  })):[];

  // Customers Tab (only distinct order customers currently provided by bao-cao.php; new/old cohort & frequency remain null/PENDING)
  const curDonTong=curReport.don_hang?.tong||{},prevDonTong=prevReport.don_hang?.tong||{};
  const nullPair=pair(null,null);
  const customerRows=scopedBranches.map(b=>{
   const cd=curDonByCn.get(b.id)||{},pd=prevDonByCn.get(b.id)||{};
   const cCust=Number(cd.so_khach_co_don??0),pCust=Number(pd.so_khach_co_don??0);
   return {
    id:b.id,name:b.name,
    customers:pair(cCust,pCust),
    new:nullPair,old:nullPair,oldShare:nullPair,
    customerChange:pair(pctChange(cCust,pCust),null)
   };
  });
  const customerTotals={
   customers:pair(Number(curDonTong.so_khach_co_don??0),Number(prevDonTong.so_khach_co_don??0)),
   new:nullPair,old:nullPair,oldShare:nullPair,
   customerChange:pair(pctChange(Number(curDonTong.so_khach_co_don??0),Number(prevDonTong.so_khach_co_don??0)),null)
  };

  return {
   status:'ready',
   directoryStatus:'ready',
   branches:branches.map(b=>({id:b.id,name:b.name})),
   branch:activeBranch,
   period,
   ranges:r.ranges,
   granularity:monthlyBucket?'month':'day',
   reference:curReport.bo_loc?.thoi_diem_doc||new Date().toISOString(),
   tabs:{
    summary:{exportable:true,kpis:{revenue:summaryTotals.revenue,profit:summaryTotals.profit,orders:summaryTotals.orders,pets:summaryTotals.pets},totals:summaryTotals,rows:summaryRows,charts:{trend,comparison:summaryComparison}},
    services:{exportable:curSvc.ok,kpis:{grooming:serviceTotals.grooming,stays:serviceTotals.stays,combined:serviceTotals.combined,revenue:serviceTotals.revenue},totals:serviceTotals,rows:serviceRows,charts:{heatmap,rooms:roomCharts}},
    goods:{exportable:true,kpis:{revenue:goodsTotals.revenue,sold:goodsTotals.sold,average:goodsTotals.average,share:goodsTotals.share},totals:goodsTotals,rows:goodsRows,charts:{products:{revenue:prodList.map(p=>({id:p.id,name:p.name,current:p.curRev,previous:p.prevRev})),quantity:prodList.map(p=>({id:p.id,name:p.name,current:p.curQty,previous:p.prevQty}))},productTotals:{revenue:goodsTotals.revenue.current,quantity:goodsTotals.sold.current},categories,composition:goodsComposition}},
    customers:{exportable:false,kpis:{customers:customerTotals.customers,new:nullPair,old:nullPair,oldShare:nullPair},totals:customerTotals,rows:customerRows,charts:{composition:[],frequency:[]}}
   },
   message:'Đã kết nối dữ liệu thực tế từ api/bao-cao.php, api/chi-nhanh.php và api/dich-vu-dat-lich.php. Tab Tổng hợp phản ánh doanh số & lãi gộp hàng hóa đã đối soát (giá vốn dịch vụ và phân nhóm khách mới/cũ đang chờ chốt hợp đồng BE).'
  };
 }

 async function giaoTra(){
  const root=document.getElementById('giao-tra');if(!root)return;
  const phanHe=root.dataset.phanHe||'tra-hang';
  const laChiTiet=root.dataset.chiTiet==='1';
  const tienTo=root.dataset.tienTo||'tong-quan-ly';
  const routeList=tienTo+'-'+phanHe,routeDetail=tienTo+'-chi-tiet-'+phanHe;
  const params=new URLSearchParams(location.search);
  let page=Number(params.get('page')||'1')||1,q=params.get('q')||'',status=params.get('status')||'';
  const statuses=phanHe==='tra-hang'?['','Chờ Duyệt','Đã Duyệt','Từ Chối','Đã Nhận Hàng','Hoàn Thành','Đã Hủy']:['Đang Giao','Hoàn Thành'];
  if(phanHe==='giao-hang'&&!statuses.includes(status))status='Đang Giao';

  async function renderDetail(id){
   root.innerHTML='<p role="status">Đang tải chi tiết…</p>';
   try{
    const action=phanHe==='tra-hang'?'van-hanh-chi-tiet-tra-hang':'giao-hang-chi-tiet';
    const d=await get('don-hang.php?'+new URLSearchParams({action,id}));
    if(phanHe==='tra-hang'){
     const canApprove=d.quyen?.duyet,canReject=d.quyen?.tu_choi,canRefund=d.quyen?.ghi_hoan;
     const pendingDemoRefund=(d.thanh_toan||[]).find(gd=>gd.Loai_GD==='Hoàn Tiền'&&gd.Trang_Thai==='Cần Hoàn Tiền');
     root.innerHTML=`<div class="van-hanh"><section class="vh-card"><div class="vh-related"><a class="btn outline sm" href="${esc(P.url(routeList))}">← Danh sách trả hàng</a></div>
      <h2>Phiếu trả hàng ${esc(d.Ma_TH)}</h2>
      <p class="notice">Đơn gốc: <strong>${esc(d.Ma_DH)}</strong> · Chi nhánh: <strong>${esc(d.Ma_CN)}</strong> · Trạng thái: <strong>${esc(d.Trang_Thai)}</strong></p>
      <p>Lý do trả: ${esc(d.Ly_Do||'—')}${d.Ly_Do_Tu_Choi?' · Lý do từ chối: '+esc(d.Ly_Do_Tu_Choi):''}</p>
      <p>Tiền hoàn hàng: <strong>${money(d.Tien_Hoan_Hang||0)}</strong> · Hoàn phí giao: <strong>${money(d.Tien_Hoan_Phi_Giao||0)}</strong> · Tổng hoàn: <strong>${money(d.Tong_Tien_Hoan||0)}</strong></p>
      <div class="vh-table-scroll"><table class="vh-table"><thead><tr><th>SKU</th><th>Sản phẩm</th><th>SL yêu cầu</th><th>SL thực nhận</th><th>SL nhập lại</th><th>Tiền hoàn</th></tr></thead>
      <tbody>${(d.items||[]).map(it=>`<tr><td>${esc(it.Ma_SKU)}</td><td>${esc(it.Ten_Hang_Khi_Dat)}</td><td>${esc(it.SL_Yeu_Cau)}</td><td>${esc(it.SL_Thuc_Nhan??'—')}</td><td>${esc(it.SL_Nhap_Lai??'—')}</td><td>${money(it.Tien_Hoan||0)}</td></tr>`).join('')||'<tr><td colspan="6">Chưa có dòng sản phẩm.</td></tr>'}</tbody></table></div>
      <div class="vh-related" style="margin-top:14px" data-return-actions>
       ${canApprove?'<button type="button" class="btn" data-act="duyet">Duyệt yêu cầu</button>':''}
       ${canReject?'<button type="button" class="btn outline" data-act="tu-choi">Từ chối</button>':''}
       ${canRefund?'<button type="button" class="btn" data-act="ghi-hoan-khach">Ghi nhận hoàn (không hoàn phí giao)</button><button type="button" class="btn outline" data-act="ghi-hoan-shop">Ghi nhận hoàn (lỗi cửa hàng)</button>':''}
       ${pendingDemoRefund&&['VT05','VT06'].includes(source.role)?'<button type="button" class="btn" data-act="xac-nhan-hoan">Xác nhận hoàn tiền demo</button>':''}
      </div><p class="error" data-return-msg role="status"></p></section></div>`;
     root.querySelector('[data-return-actions]')?.addEventListener('click',async ev=>{
      const btn=ev.target.closest('[data-act]');if(!btn||btn.disabled)return;
      const msg=root.querySelector('[data-return-msg]');msg.textContent='';
      let act='',body={};
      if(btn.dataset.act==='duyet'){act='duyet-tra-hang';}
      else if(btn.dataset.act==='tu-choi'){const reason=prompt('Nhập lý do từ chối yêu cầu trả hàng:');if(!reason||!reason.trim())return;act='tu-choi-tra-hang';body={reason:reason.trim()};}
      else if(btn.dataset.act==='ghi-hoan-khach'){act='ghi-nhan-hoan-tien';body={loi_cua_hang:false};}
      else if(btn.dataset.act==='ghi-hoan-shop'){act='ghi-nhan-hoan-tien';body={loi_cua_hang:true};}
      else if(btn.dataset.act==='xac-nhan-hoan'){act='xac-nhan-hoan-tien';}
      if(!act)return;
      btn.disabled=true;
      try{
       const res=await P.api('api/don-hang.php?'+new URLSearchParams({action:act,id:d.Ma_TH}),{method:'POST',body});
       if(typeof notify==='function')notify(res.message||'Đã cập nhật phiếu trả hàng.');
       await renderDetail(id);
      }catch(err){msg.textContent=err.message;btn.disabled=false;}
     });
    }else{
     root.innerHTML=`<div class="van-hanh"><section class="vh-card"><div class="vh-related"><a class="btn outline sm" href="${esc(P.url(routeList))}">← Danh sách giao hàng</a></div>
      <h2>Đơn giao hàng ${esc(d.Ma_DH)}</h2>
      <p class="notice">Chi nhánh: <strong>${esc(d.Ma_CN)}</strong> · Trạng thái: <strong>${esc(d.Trang_Thai)}</strong> · Tổng tiền: <strong>${money(d.Tong_Tien)}</strong></p>
      <p>Người nhận: ${esc(d.Ten_Nguoi_Nhan)} · ${esc(d.SDT_Nguoi_Nhan||'')} · ${esc(d.Dia_Chi_Giao_Hang||'')}</p>
      <p>${esc(d.giao_hang?.hoan_thanh?.ly_do||'')}</p></section></div>`;
    }
   }catch(err){
    root.innerHTML=`<div class="van-hanh"><section class="vh-card"><p class="error" role="alert">${esc(err.message)}</p><a class="btn outline sm" href="${esc(P.url(routeList))}">Quay lại danh sách</a></section></div>`;
   }
  }

  async function renderList(){
   root.innerHTML='<p role="status">Đang tải danh sách…</p>';
   try{
    const action=phanHe==='tra-hang'?'van-hanh-danh-sach-tra-hang':'giao-hang-danh-sach';
    const query=new URLSearchParams({action,page:String(page)});
    if(q)query.set('q',q);if(status)query.set('status',status);
    const data=await get('don-hang.php?'+query);
    const items=Array.isArray(data.items)?data.items:[];
    root.innerHTML=`<div class="van-hanh"><p class="notice">Phạm vi: ${source.role==='VT06'?'Toàn hệ thống':esc('Chi nhánh '+(source.admin?.branchCode||''))}.</p>
     <section class="vh-card">
      <form class="vh-toolbar" data-gt-filter>
       <label class="field">Tìm mã phiếu / mã đơn<input name="q" type="search" maxlength="100" value="${esc(q)}" placeholder="Nhập mã TH hoặc mã DH…"></label>
       <label class="field">Trạng thái<select name="status">${statuses.map(s=>`<option value="${esc(s)}" ${s===status?'selected':''}>${esc(s||'Tất cả')}</option>`).join('')}</select></label>
       <button class="btn outline" type="submit">Lọc</button>
      </form>
      <div class="vh-table-scroll"><table class="vh-table">
       <thead><tr>${phanHe==='tra-hang'?'<th>Mã trả hàng</th><th>Mã đơn</th><th>Chi nhánh</th><th>Lý do</th><th>Ngày tạo</th><th>Trạng thái</th><th>Thao tác</th>':'<th>Mã đơn</th><th>Chi nhánh</th><th>Người nhận</th><th>Tổng tiền</th><th>Trạng thái</th><th>Thao tác</th>'}</tr></thead>
       <tbody>${items.length?items.map(it=>phanHe==='tra-hang'
        ?`<tr><td><strong>${esc(it.Ma_TH)}</strong></td><td>${esc(it.Ma_DH)}</td><td>${esc(it.Ma_CN)}</td><td>${esc(it.Ly_Do||'—')}</td><td>${esc(it.Ngay_Tao||'—')}</td><td>${esc(it.Trang_Thai)}</td><td class="vh-actions"><a class="btn outline sm" href="${esc(P.url(routeDetail,{id:it.Ma_TH}))}">Chi tiết</a></td></tr>`
        :`<tr><td><strong>${esc(it.Ma_DH)}</strong></td><td>${esc(it.Ma_CN)}</td><td>${esc(it.Ten_Nguoi_Nhan||'')}</td><td>${money(it.Tong_Tien)}</td><td>${esc(it.Trang_Thai)}</td><td class="vh-actions"><a class="btn outline sm" href="${esc(P.url(routeDetail,{id:it.Ma_DH}))}">Chi tiết</a></td></tr>`
       ).join(''):`<tr><td colspan="${phanHe==='tra-hang'?7:6}">Không có bản ghi phù hợp.</td></tr>`}</tbody>
      </table></div>
      <div class="vh-pagination"><span id="vh-count">Trang ${esc(data.page||page)}</span>
       <button type="button" class="btn outline sm" data-gt-page="${page-1}" ${page<=1?'disabled':''}>Trang trước</button>
       <button type="button" class="btn outline sm" data-gt-page="${page+1}" ${!data.has_more?'disabled':''}>Trang sau</button>
      </div>
     </section></div>`;
    root.querySelector('[data-gt-filter]')?.addEventListener('submit',ev=>{
     ev.preventDefault();const fd=new FormData(ev.currentTarget);
     q=String(fd.get('q')||'').trim();status=String(fd.get('status')||'');page=1;
     void renderList();
    });
    root.querySelectorAll('[data-gt-page]').forEach(btn=>btn.addEventListener('click',()=>{
     if(btn.disabled)return;page=Number(btn.dataset.gtPage)||1;void renderList();
    }));
   }catch(err){
    root.innerHTML=`<div class="van-hanh"><section class="vh-card"><p class="error" role="alert">${esc(err.message)}</p></section></div>`;
   }
  }

  if(laChiTiet&&params.get('id'))await renderDetail(params.get('id'));
  else await renderList();
 }

 async function branchEmployees(){const root=document.getElementById('branch-employees');if(!root)return;try{const rows=await all('nhan-vien.php?action=danh-sach');window.BranchEmployees.mount(root,{directory:{status:'ready'},staff:rows.map(r=>({id:r.Ma_NV,name:r.Ho_Ten,role:r.Ma_VT,status:r.Trang_Thai_Lam_Viec,phone:r.SDT,email:r.Email,joined:r.Ngay_Vao_Lam}))});}catch(error){window.BranchEmployees.mount(root,{directory:{status:error.status===403?'forbidden':'error'}});}}
 async function branchInfo(){
  const root=document.getElementById('branch-info');if(!root)return;
  try{
   const branch=source.admin?.branchCode||source.reception?.branchCode||'';
   const [b,staffRows,roomRows,svcData]=await Promise.all([
    get('chi-nhanh.php?action=chi-nhanh-cua-toi'),
    all('nhan-vien.php?action=danh-sach').catch(()=>[]),
    get('phong.php?action=danh-sach').catch(()=>[]),
    get('dich-vu.php?action=theo-chi-nhanh').catch(()=>null),
   ]);
   const bid=b.Ma_CN||branch;
   const branchStaff=staffRows.filter(r=>(!bid||r.Ma_CN===bid)&&r.Trang_Thai_Lam_Viec==='Đang Làm Việc');
   const toPerson=r=>({id:r.Ma_NV,name:r.Ho_Ten,branch:bid,phone:r.SDT||'',email:r.Email||''});
   const managers=branchStaff.filter(r=>r.Ma_VT==='VT05').map(toPerson);
   const whStaff=branchStaff.filter(r=>r.Ma_VT==='VT04').map(toPerson);

   const branchRooms=Array.isArray(roomRows)?roomRows.filter(r=>!bid||r.Ma_CN===bid):[];
   const typeCounts=new Map();
   for(const rm of branchRooms){
    const tid=rm.Ma_Loai_Phong||rm.Ten_Loai_Phong||'khac';
    const tname=rm.Ten_Loai_Phong||tid;
    const prev=typeCounts.get(tid)||{id:String(tid),name:String(tname),count:0,branch:bid};
    prev.count++;
    typeCounts.set(tid,prev);
   }
   const roomTypes=[...typeCounts.values()];
   const roomTotal=roomTypes.reduce((s,r)=>s+r.count,0);

   const svcList=Array.isArray(svcData?.Danh_Sach_Dich_Vu)?svcData.Danh_Sach_Dich_Vu:[];
   const activeSvcCount=svcList.filter(s=>s.Du_Dieu_Kien_Cung_Cap===true||s.Du_Dieu_Kien_Cung_Cap===1||s.Trang_Thai==='Hoạt Động').length;

   const openDate=typeof b.Ngay_Tao==='string'&&b.Ngay_Tao.length>=10?b.Ngay_Tao.slice(0,10):null;
   window.BranchInfo.mount(root,{
    status:'ready',
    branch:{id:bid,name:b.Ten_CN,address:[b.Dia_Chi,b.Phuong_Xa,b.Tinh_Thanh].filter(Boolean).join(', '),phone:b.SDT,email:b.Email,openingDate:openDate,status:b.Trang_Thai},
    managers,
    roomTypes,
    roomTotal,
    grooming:{branch:bid,serviceCount:activeSvcCount,status:activeSvcCount>0?'Hoạt Động':'Ngừng Hoạt Động'},
    warehouses:b.Kho?[{id:b.Kho.Ma_Kho,name:b.Kho.Ten_Kho,branch:bid,status:b.Kho.Trang_Thai,staff:whStaff}]:[],
   });
  }catch(error){window.BranchInfo.mount(root,{status:error.status===403?'forbidden':'error'});}
 }

 async function branchReports(){
  const root=document.getElementById('branch-reports');if(!root||!window.BranchReports)return;
  const branch=source.admin?.branchCode||source.reception?.branchCode||'';
  const branchName=source.admin?.branchName||source.reception?.branchName||branch;
  const periodsCache={};
  let staticData=null;

  async function loadStatic(){
   if(staticData)return staticData;
   const [stock,roomsData,roomTypesData,svcCatalog,allOrders]=await Promise.all([
    paged('kho.php?phan_he=ton-kho&action=danh-sach').catch(()=>[]),
    get('dich-vu-dat-lich.php?action=phong').catch(()=>[]),
    get('loai-phong.php?action=danh-sach').catch(()=>[]),
    get('dich-vu.php?action=theo-chi-nhanh').catch(()=>null),
    paged('don-hang.php?action=danh-sach-van-hanh').catch(()=>[]),
   ]);
   staticData={stock,roomsData,roomTypesData,svcCatalog,allOrders};
   return staticData;
  }

  function validBookings(items){
   if(!Array.isArray(items))return [];
   return items.filter(r=>{
    if(branch&&r.Ma_CN&&r.Ma_CN!==branch)return false;
    if(['Đã Hủy','Từ Chối'].includes(r.Trang_Thai))return false;
    if(r.Trang_Thai==='Chờ Duyệt'&&r.Trang_Thai_Giu==='HET_HAN')return false;
    return true;
   });
  }

  async function loadPeriod(periodKey){
   if(periodsCache[periodKey])return periodsCache[periodKey];
   const r=executiveRanges(periodKey);
   const fmtVi=ymd=>ymd.split('-').reverse().join('/');
   const compLabels={month:'so với tháng trước',previousMonth:'so với tháng liền trước',quarter:'so với quý trước',year:'so với năm trước'};
   const reportUrl=(tu,den)=>'bao-cao.php?'+new URLSearchParams({action:'tong-quan-chi-nhanh',tu_ngay:tu,den_ngay:den,...(branch?{ma_cn:branch}:{})});
   const svcUrl=(tu,den)=>'dich-vu-dat-lich.php?'+new URLSearchParams({action:'danh-sach',ngay:'dich-vu',tu_ngay:tu,den_ngay:den,...(branch?{ma_cn:branch}:{})});

   const [st,curRep,prevRep,curBkRaw,prevBkRaw]=await Promise.all([
    loadStatic(),
    get(reportUrl(r.curStart,r.curEnd)),
    get(reportUrl(r.prevStart,r.prevEnd)),
    all(svcUrl(r.curStart,r.curEnd)).catch(()=>[]),
    all(svcUrl(r.prevStart,r.prevEnd)).catch(()=>[]),
   ]);

   const curBk=validBookings(curBkRaw),prevBk=validBookings(prevBkRaw);
   const curBan=curRep.ban_hang?.tong||{},prevBan=prevRep.ban_hang?.tong||{};
   const goodsRev=Math.round(Number(curBan.tien_hang_sau_giam??curBan.doanh_so_truoc_hoan??0));
   const prevGoodsRev=Math.round(Number(prevBan.tien_hang_sau_giam??prevBan.doanh_so_truoc_hoan??0));
   const goodsCost=curBan.gia_von!=null?Math.round(Number(curBan.gia_von)):0;
   const prevGoodsCost=prevBan.gia_von!=null?Math.round(Number(prevBan.gia_von)):0;

   // Summarize bookings for current & previous
   const slots=['08–10h','10–12h','12–14h','14–16h','16–18h','18h+'];
   const days=['T2','T3','T4','T5','T6','T7','CN'];
   const slotOf=dt=>{
    if(typeof dt!=='string'||dt.length<13)return null;
    const parsed=new Date(dt.replace(' ','T')+'+07:00');
    if(!Number.isFinite(parsed.getTime()))return null;
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Ho_Chi_Minh',weekday:'short',hour:'2-digit',hourCycle:'h23'}).formatToParts(parsed).map(p=>[p.type,p.value]));
    const dIdx={Mon:0,Tue:1,Wed:2,Thu:3,Fri:4,Sat:5,Sun:6}[parts.weekday];
    if(dIdx===undefined)return null;
    const h=Number(parts.hour);
    const sIdx=h<10?0:h<12?1:h<14?2:h<16?3:h<18?4:5;
    return {dIdx,sIdx};
   };

   const summarize=(list)=>{
    let groomingCnt=0,boardingCnt=0,groomingRev=0,boardingRev=0;
    const dailySvc=new Map();
    const heatVals=slots.map(()=>days.map(()=>0));
    for(const row of list){
     const isG=row.Hinh_Thuc==='spa'||row.Hinh_Thuc==='ket-hop';
     const isB=row.Hinh_Thuc==='luu-tru'||row.Hinh_Thuc==='ket-hop';
     if(isG){
      groomingCnt++;
      const cell=slotOf(row.Gio_Giao||row.Ngay_Tao);
      if(cell)heatVals[cell.sIdx][cell.dIdx]++;
     }
     if(isB)boardingCnt++;
     if(row.Hoa_Don?.Trang_Thai==='Đã Phát Hành'){
      const inv=Math.round(Number(row.Hoa_Don.Tong_Tien)||0);
      const ymd=String(row.Gio_Giao||row.Ngay_Tao||'').slice(0,10);
      if(ymd)dailySvc.set(ymd,(dailySvc.get(ymd)||0)+inv);
      if(row.Hinh_Thuc==='spa')groomingRev+=inv;
      else if(row.Hinh_Thuc==='luu-tru')boardingRev+=inv;
      else if(row.Hinh_Thuc==='ket-hop'){const half=Math.round(inv/2);groomingRev+=half;boardingRev+=inv-half;}
     }
    }
    return {groomingCnt,boardingCnt,groomingRev,boardingRev,svcRev:groomingRev+boardingRev,dailySvc,heatVals};
   };
   const curS=summarize(curBk),prevS=summarize(prevBk);

   // Tab 1: Series (daily or monthly)
   const curDayList=listDays(r.curStart,r.curEnd);
   const monthly=curDayList.length>35;
   const curDailyGoods=new Map((curRep.ban_hang?.theo_ngay||[]).map(x=>[x.Ngay,{rev:Math.round(Number(x.tien_hang_sau_giam??x.doanh_so_truoc_hoan??0)),cost:Math.round(Number(x.gia_von??0))}]));
   let series=[];
   if(!monthly){
    series=curDayList.map(ymd=>{
     const g=curDailyGoods.get(ymd)||{rev:0,cost:0};
     const sRev=curS.dailySvc.get(ymd)||0;
     return {id:ymd,label:ymd.slice(8,10)+'/'+ymd.slice(5,7),revenue:g.rev+sRev,cost:g.cost};
    });
   }else{
    const months=[];for(const ymd of curDayList){const ym=ymd.slice(0,7);if(!months.includes(ym))months.push(ym);}
    series=months.map(ym=>{
     let rev=0,cost=0;
     for(const [k,v] of curDailyGoods.entries())if(k.startsWith(ym)){rev+=v.rev;cost+=v.cost;}
     for(const [k,v] of curS.dailySvc.entries())if(k.startsWith(ym))rev+=v;
     return {id:ym,label:ym.slice(5,7)+'/'+ym.slice(0,4),revenue:rev,cost};
    });
   }

   // Tab 2: Room occupancy & type breakdown + top services used
   const branchRooms=Array.isArray(st.roomsData)?st.roomsData.filter(rm=>!branch||rm.Ma_CN===branch):[];
   const typeNames=Array.isArray(st.roomTypesData)&&st.roomTypesData.length
    ?st.roomTypesData.map(t=>({id:t.Ma_Loai_Phong||t.Ten_Loai_Phong,name:t.Ten_Loai_Phong}))
    :[...new Map(branchRooms.map(rm=>[rm.Ma_Loai_Phong||rm.Ten_Loai_Phong,{id:rm.Ma_Loai_Phong||rm.Ten_Loai_Phong,name:rm.Ten_Loai_Phong}])).values()];
   const roomTypeCounts=new Map(typeNames.map(t=>[t.name,{id:String(t.id),name:t.name,value:0}]));
   const overlaps=(aS,aE,bS,bE)=>aS<=bE&&aE>=bS;
   const overlapDays=(aS,aE,bS,bE)=>{
    const s=aS>bS?aS:bS,e=aE<bE?aE:bE;
    if(s>e)return 0;
    return Math.max(1,Math.round((Date.parse(e)-Date.parse(s))/86400000)+1);
   };
   let usedRoomDays=0,prevUsedRoomDays=0;
   for(const rm of branchRooms){
    const tn=rm.Ten_Loai_Phong||'Khác';
    if(!roomTypeCounts.has(tn))roomTypeCounts.set(tn,{id:rm.Ma_Loai_Phong||tn,name:tn,value:0});
    for(const stay of rm.Lich||[]){
     const sS=String(stay.Nhan_Phong_Du_Kien||'').slice(0,10),sE=String(stay.Tra_Phong_Du_Kien||sS).slice(0,10);
     if(!sS)continue;
     if(overlaps(sS,sE,r.curStart,r.curEnd)){
      roomTypeCounts.get(tn).value++;
      usedRoomDays+=overlapDays(sS,sE,r.curStart,r.curEnd);
     }
     if(overlaps(sS,sE,r.prevStart,r.prevEnd))prevUsedRoomDays+=overlapDays(sS,sE,r.prevStart,r.prevEnd);
    }
   }
   const totalRoomDays=Math.max(1,branchRooms.length*curDayList.length);
   const prevDayList=listDays(r.prevStart,r.prevEnd);
   const prevTotalRoomDays=Math.max(1,branchRooms.length*prevDayList.length);

   // Top grooming services from booking details (cap 25 details to stay fast)
   const svcUsage=new Map();
   const prevSvcUsage=new Map();
   const gCurBk=curBk.filter(b=>b.Hinh_Thuc==='spa'||b.Hinh_Thuc==='ket-hop').slice(0,25);
   const gPrevBk=prevBk.filter(b=>b.Hinh_Thuc==='spa'||b.Hinh_Thuc==='ket-hop').slice(0,25);
   const [curDetails,prevDetails]=await Promise.all([
    Promise.all(gCurBk.map(b=>get('dich-vu-dat-lich.php?action=chi-tiet&id='+encodeURIComponent(b.Ma_DL)).catch(()=>null))),
    Promise.all(gPrevBk.map(b=>get('dich-vu-dat-lich.php?action=chi-tiet&id='+encodeURIComponent(b.Ma_DL)).catch(()=>null))),
   ]);
   for(const d of curDetails){
    for(const ct of d?.Chi_Tiet||[]){
     if(['Đã Hủy','Từ Chối'].includes(ct.Trang_Thai))continue;
     const id=ct.Ma_DV||ct.Ten_DV;
     const cur=svcUsage.get(id)||{id:String(id),name:ct.Ten_DV||String(id),uses:0,previousUses:0,revenue:0};
     cur.uses++;cur.revenue+=Math.round(Number(ct.Thanh_Tien??ct.Don_Gia??0));
     svcUsage.set(id,cur);
    }
   }
   for(const d of prevDetails){
    for(const ct of d?.Chi_Tiet||[]){
     if(['Đã Hủy','Từ Chối'].includes(ct.Trang_Thai))continue;
     const id=ct.Ma_DV||ct.Ten_DV;
     prevSvcUsage.set(id,(prevSvcUsage.get(id)||0)+1);
    }
   }
   for(const [id,row] of svcUsage.entries())row.previousUses=prevSvcUsage.get(id)||0;
   const svcRows=[...svcUsage.values()];

   // Tab 3: Goods products + live stock
   const stockBySp=new Map();
   for(const s of st.stock){
    if(branch&&s.Ma_CN&&s.Ma_CN!==branch)continue;
    const cur=stockBySp.get(s.Ma_SP)||{actual:0,reserved:0,available:0,minimum:0};
    cur.actual+=Number(s.SL_Ton_Thuc_Te)||0;
    cur.reserved+=Number(s.SL_Giu_Cho)||0;
    cur.available+=Number(s.SL_Kha_Dung)||0;
    cur.minimum+=Number(s.Dinh_Muc_Ton_Toi_Thieu)||0;
    stockBySp.set(s.Ma_SP,cur);
   }
   const products=(curRep.hang_hoa?.theo_san_pham||[]).map(p=>({
    id:String(p.Ma_SP),
    name:p.Ten_SP||String(p.Ma_SP),
    quantity:Math.round(Number(p.so_luong_ban)||0),
    revenue:Math.round(Number(p.doanh_so_hang_hoa)||0),
    stock:stockBySp.get(p.Ma_SP)||null,
   }));
   const categories=(curRep.hang_hoa?.theo_chi_nhanh_va_danh_muc||[])
    .filter(c=>!branch||c.Ma_CN===branch)
    .map(c=>({id:String(c.Ma_DM_SP),name:c.Ten_DM_SP||String(c.Ma_DM_SP),value:Math.round(Number(c.doanh_so_hang_hoa)||0)}))
    .filter(c=>c.value>0);

   // Tab 4: Customers cohort & frequency from orders + bookings
   const validOrders=(st.allOrders||[]).filter(o=>(!branch||!o.Ma_CN||o.Ma_CN===branch)&&!['Đã Hủy','Từ Chối'].includes(o.Trang_Thai));
   const firstSeen=new Map();
   const recordFirst=(cid,ymd)=>{if(!cid||!ymd)return;const prev=firstSeen.get(cid);if(!prev||ymd<prev)firstSeen.set(cid,ymd);};
   for(const o of validOrders)recordFirst(o.Ma_KH,String(o.Ngay_Tao||'').slice(0,10));
   for(const b of [...prevBk,...curBk])recordFirst(b.Ma_KH,String(b.Gio_Giao||b.Ngay_Tao||'').slice(0,10));

   const buildCustStats=(start,end,bkList)=>{
    const freq=new Map();
    const byAct={grooming:new Set(),boarding:new Set(),goods:new Set()};
    for(const o of validOrders){
     const ymd=String(o.Ngay_Tao||'').slice(0,10);
     if(ymd>=start&&ymd<=end&&o.Ma_KH){
      freq.set(o.Ma_KH,(freq.get(o.Ma_KH)||0)+1);
      byAct.goods.add(o.Ma_KH);
     }
    }
    for(const b of bkList){
     const cid=b.Ma_KH;if(!cid)continue;
     freq.set(cid,(freq.get(cid)||0)+1);
     if(b.Hinh_Thuc==='spa'||b.Hinh_Thuc==='ket-hop')byAct.grooming.add(cid);
     if(b.Hinh_Thuc==='luu-tru'||b.Hinh_Thuc==='ket-hop')byAct.boarding.add(cid);
    }
    let total=0,newC=0,retC=0;
    const buckets=[0,0,0,0,0,0];
    for(const [cid,cnt] of freq.entries()){
     total++;
     const isRet=(firstSeen.get(cid)&&firstSeen.get(cid)<start)||cnt>1;
     if(isRet)retC++;else newC++;
     buckets[Math.min(5,cnt-1)]++;
    }
    const actRow=(id,name,set)=>{
     let n=0,rt=0;
     for(const cid of set){if((firstSeen.get(cid)&&firstSeen.get(cid)<start)||(freq.get(cid)||0)>1)rt++;else n++;}
     return {id,name,total:set.size,new:n,returning:rt};
    };
    return {
     total,new:newC,returning:retC,frequency:buckets,
     activities:[actRow('grooming','Grooming',byAct.grooming),actRow('boarding','Lưu trú',byAct.boarding),actRow('goods','Hàng hóa',byAct.goods)],
    };
   };
   const curCust=buildCustStats(r.curStart,r.curEnd,curBk);
   const prevCust=buildCustStats(r.prevStart,r.prevEnd,prevBk);

   const periodData={
    rangeLabel:`${fmtVi(r.curStart)} – ${fmtVi(r.curEnd)}`,
    comparisonLabel:compLabels[periodKey]||'so với kỳ trước',
    business:{
     status:'ready',complete:true,branch,
     activities:[
      {id:'grooming',name:'Grooming',revenue:curS.groomingRev,cost:0,previousRevenue:prevS.groomingRev},
      {id:'boarding',name:'Lưu trú',revenue:curS.boardingRev,cost:0,previousRevenue:prevS.boardingRev},
      {id:'goods',name:'Hàng hóa',revenue:goodsRev,cost:goodsCost,previousRevenue:prevGoodsRev},
     ],
     series,
     previous:{revenue:prevGoodsRev+prevS.svcRev,cost:prevGoodsCost},
    },
    services:{
     status:'ready',complete:true,branch,
     grooming:curS.groomingCnt,boarding:curS.boardingCnt,
     groomingUnit:'lượt',boardingUnit:'lượt',
     usedRoomTime:Math.min(usedRoomDays,totalRoomDays),availableRoomTime:totalRoomDays,
     revenue:curS.svcRev,
     heatmap:{slots,values:curS.heatVals},
     rooms:[...roomTypeCounts.values()],
     rows:svcRows,
     previous:{grooming:prevS.groomingCnt,boarding:prevS.boardingCnt,usedRoomTime:Math.min(prevUsedRoomDays,prevTotalRoomDays),availableRoomTime:prevTotalRoomDays,revenue:prevS.svcRev},
    },
    goods:{
     status:'ready',complete:true,branch,
     revenue:goodsRev,cost:goodsCost,
     quantity:Math.round(Number(curRep.hang_hoa?.tong?.so_san_pham_ban??0)),
     products,categories,
     stockPolicy:'warehouse-status-v1',
     stockAsOf:new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}),
     previous:{revenue:prevGoodsRev,cost:prevGoodsCost,quantity:Math.round(Number(prevRep.hang_hoa?.tong?.so_san_pham_ban??0))},
    },
    customers:{
     status:'ready',complete:true,branch,
     ...curCust,
     previous:{total:prevCust.total,new:prevCust.new,returning:prevCust.returning},
    },
   };
   periodsCache[periodKey]=periodData;
   return periodData;
  }

  let api=null;
  async function syncPeriod(periodKey){
   api.update({status:'loading'});
   try{
    await loadPeriod(periodKey);
    api.update({status:'ready',branch,branchName,exportAuthorized:true,periods:{...periodsCache}});
   }catch(err){
    api.update({status:err?.status===403?'forbidden':'error'});
   }
  }
  api=window.BranchReports.mount(root,{status:'loading'},{
   reload:async()=>{await loadPeriod('month');return {status:'ready',branch,branchName,exportAuthorized:true,periods:{...periodsCache}};},
   onPeriodChange:p=>void syncPeriod(p),
  });
  await syncPeriod('month');
 }
 async function paged(url){let rows=[];for(let page=1;page<=10000;page++){const result=await get(url+'&page='+page+'&page_size=100');rows.push(...result.items);if(!(result.has_more||page<(result.pagination?.total_pages||1)))return rows;}throw Error('Danh sách quá lớn.');}
 let catalogPromise;
 const catalog=()=>catalogPromise??=(all('san-pham.php?action=danh-sach').catch(error=>{catalogPromise=null;throw error;}));
 async function payment(){const root=document.getElementById('reception-payment');if(!root)return;try{const [rows,sale]=await Promise.all([paged('kho.php?phan_he=ton-kho&action=danh-sach'),catalog()]);const branch=source.reception.branchCode;if(rows.some(r=>r.Ma_CN!==branch))throw Error('Dữ liệu khác chi nhánh.');const products=rows.filter(r=>r.Trang_Thai_SP==='Hoạt Động'&&r.Trang_Thai_SKU==='Hoạt Động'&&sale.some(p=>p.Ma_SP===r.Ma_SP)).map(r=>({id:r.Ma_SKU,name:r.Ten_SP,variant:r.Ten_Phan_Loai,category:r.Ma_DM_SP,price:r.Gia_Ban,available:Number(r.SL_Kha_Dung),branchCode:branch}));window.ReceptionPayment.mount(root,{branchCode:branch,branchName:source.reception.branchName,staffName:source.reception.staffName,snapshot:{branchCode:branch,products,appointments:[]},checkout:true});}catch(error){const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='Không tải được danh mục thanh toán: '+error.message;root.prepend(p);}}
 async function branchGoods(){const root=document.getElementById('branch-goods');if(!root)return;try{const [stock,sale]=await Promise.all([paged('kho.php?phan_he=ton-kho&action=danh-sach'),catalog()]);const branch=source.reception.branchCode;if(stock.some(r=>r.Ma_CN!==branch))throw Error('Dữ liệu khác chi nhánh.');window.BranchGoods.mount(root,{status:'ready',branch,inventory:{status:'ready',policy:'warehouse-status-v1',items:stock.map(r=>({branch,sku:r.Ma_SKU,name:r.Ten_SP,variant:r.Ten_Phan_Loai,actual:r.SL_Ton_Thuc_Te,reserved:r.SL_Giu_Cho,available:r.SL_Kha_Dung,minimum:r.Dinh_Muc_Ton_Toi_Thieu,unit:sale.find(p=>p.Ma_SP===r.Ma_SP)?.Don_Vi_Tinh,category:r.Ma_DM_SP}))},periods:{}});}catch(error){window.BranchGoods.mount(root,{status:error.status===403?'forbidden':'error'});}}
 async function branchServices(){const root=document.getElementById('branch-services');if(!root)return;try{const data=await get('dich-vu.php?action=theo-chi-nhanh');const branch=source.reception.branchCode;if(data.Ma_CN!==branch)throw Error('Dữ liệu khác chi nhánh.');window.BranchServices.mount(root,{status:'incomplete',branch,services:data.Danh_Sach_Dich_Vu.map(r=>({id:r.Ma_DV,name:r.Ten_DV,branch,group:'grooming',offering:r.Du_Dieu_Kien_Cung_Cap===true||r.Du_Dieu_Kien_Cung_Cap===1?'active':'paused'})),periods:{}});}catch(error){window.BranchServices.mount(root,{status:error.status===403?'forbidden':'error'});}}
 async function branchRooms(){const root=document.getElementById('branch-rooms');if(!root)return;try{const branch=source.reception.branchCode;const [catalog,physical,rows]=await Promise.all([get('phong.php?action=danh-sach'),get('dich-vu-dat-lich.php?action=phong'),paged('dich-vu-dat-lich.php?action=danh-sach')]);if([...catalog,...physical,...rows].some(r=>r.Ma_CN!==branch))throw Error('Dữ liệu khác chi nhánh.');const details=new Map(),failures=new Set(),ids=[...new Set(physical.flatMap(r=>(r.Lich||[]).map(v=>v.Ma_DL)))];for(const id of ids){try{const d=await get('dich-vu-dat-lich.php?action=chi-tiet&id='+encodeURIComponent(id));if(d.Dat_Lich.Ma_CN!==branch)throw Error('Dữ liệu khác chi nhánh.');details.set(id,d);}catch{failures.add(id);}}window.BranchRooms.mount(root,{snapshot:window.ReceptionLive.roomModel(branch,catalog,physical,rows,details,failures),loadState:'ready'});}catch(error){window.BranchRooms.mount(root,{loadState:error.status===403?'forbidden':'error'});}}
 document.addEventListener('DOMContentLoaded',()=>{if(source.admin?.preview)return;branchEmployees();branchInfo();branchReports();payment();branchGoods();branchServices();branchRooms();giaoTra();},{once:true});
 return {get,all,paged,catalog,workforce,executive};
})();
