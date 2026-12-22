// Isolated aggregates for renderer/consistency tests. Never imported by runtime.
const heat={slots:['08–10','10–12','12–14','14–16','16–18','18–20'],values:[[2,3,2,4,5,8,9],[4,5,4,5,7,12,14],[5,6,5,7,8,15,16],[3,4,3,5,6,9,11],[6,7,6,8,10,14,15],[4,5,5,6,8,11,12]]};
const grooming=heat.values.flat().reduce((a,b)=>a+b,0);
const products=Array.from({length:12},(_,i)=>({id:'TEST-SKU'+i,name:i===0?'=HYPERLINK("test")':'Sản phẩm thử '+i,quantity:60-i*3,revenue:(12-i)*1000000,cost:(12-i)*700000,stock:{actual:String(8+i*4),reserved:'1',available:String(7+i*4),minimum:'10',unit:'gói'}}));
const sum=f=>products.reduce((s,p)=>s+p[f],0),rev=sum('revenue'),cost=sum('cost');
const activities=[{id:'grooming',name:'Grooming',revenue:74600000,cost:31200000,previousRevenue:65000000},{id:'boarding',name:'Lưu trú',revenue:51800000,cost:23600000,previousRevenue:47000000},{id:'goods',name:'Hàng hóa',revenue:rev,cost,previousRevenue:70000000}];
const total=f=>activities.reduce((s,r)=>s+r[f],0);
const current={
 rangeLabel:'TEST: 01/12–21/12/2026 · +07:00',comparisonLabel:'so với kỳ trước tương ứng',
 business:{status:'ready',complete:true,activities,previous:{revenue:180000000,cost:100000000},series:Array.from({length:6},(_,i)=>({id:'P'+i,label:(i*3+1)+'–'+(i*3+3),revenue:total('revenue')/6,cost:total('cost')/6}))},
 services:{status:'ready',complete:true,grooming,boarding:108,groomingUnit:'lượt dịch vụ',boardingUnit:'lượt lưu trú',usedRoomTime:7240,availableRoomTime:10000,revenue:126400000,previous:{grooming:300,boarding:100,usedRoomTime:6800,availableRoomTime:10000,revenue:112000000},heatmap:heat,rooms:[{id:'LP01',name:'Cozy thử',value:62},{id:'LP02',name:'Nest thử',value:30},{id:'LP03',name:'Suite thử',value:16}],rows:Array.from({length:8},(_,i)=>({id:'DV'+i,name:'Dịch vụ thử '+i,uses:120-i*10,previousUses:100-i*7,revenue:12000000-i*1000000}))},
 goods:{status:'ready',complete:true,stockPolicy:'warehouse-status-v1',stockAsOf:'2026-12-22T18:04:00+07:00',products,categories:[{id:'DM01',name:'Danh mục thử A',value:rev*.5},{id:'DM02',name:'Danh mục thử B',value:rev*.3},{id:'DM03',name:'Danh mục thử C',value:rev*.2}],previous:{revenue:70000000,cost:50000000,quantity:400}},
 customers:{status:'ready',complete:true,total:286,new:74,returning:212,frequency:[126,68,40,28,15,9],previous:{total:259,new:68,returning:191},activities:[{id:'grooming',name:'Grooming',total:164,new:42,returning:122},{id:'boarding',name:'Lưu trú',total:86,new:21,returning:65},{id:'goods',name:'Hàng hóa',total:102,new:30,returning:72}]}
};
// Integer VND buckets with exact sums, no roundoff-dependent reconciliation.
for(const field of ['revenue','cost']){const totalValue=total(field),part=Math.floor(totalValue/6);current.business.series.forEach((p,i)=>p[field]=i===5?totalValue-part*5:part);}
current.services.rows.forEach((r,i)=>{r.uses=[80,60,50,40,30,20,14,10][i];r.revenue=[24000000,18000000,12000000,9000000,6000000,3000000,1600000,1000000][i];});
const previous=JSON.parse(JSON.stringify(current));previous.rangeLabel='TEST: tháng 11/2026';
const quarter=JSON.parse(JSON.stringify(current));quarter.rangeLabel='TEST: quý 4/2026 đến giờ chốt';
const year=JSON.parse(JSON.stringify(current));year.rangeLabel='TEST: năm 2026 đến giờ chốt';
module.exports={status:'ready',branch:'CN01',branchName:'Chi nhánh CN01',exportAuthorized:true,periods:{month:current,previousMonth:previous,quarter,year}};
