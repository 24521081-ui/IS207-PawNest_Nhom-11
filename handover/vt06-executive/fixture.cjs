'use strict';
// Explicitly synthetic UI evidence. Never imported by public/app code.
const pair=(current,previous)=>({current,previous});
const branches=Array.from({length:7},(_,i)=>({id:'TEST-'+(i+1),name:'Chi nhánh thử '+(i+1)}));
function metricRows(keys){return branches.map((b,i)=>({...b,...Object.fromEntries(keys.map((key,j)=>[key,pair(80+i*11+j*7,70+i*9+j*8)]))}));}
function fixture(boot,url){
    const branch=url.searchParams.get('executiveBranch')||'',scope=branches.filter(b=>!branch||branch===b.id),included=rows=>rows.filter(row=>scope.some(b=>b.id===row.id));
    const summary=metricRows(['revenue','cost','profit','orders','pets','margin','revenueChange']);
    summary.forEach((r,i)=>{r.revenue=pair(170+i*36,190+i*18);r.cost=pair(90+i*15,100+i*9);r.profit=pair(r.revenue.current-r.cost.current,r.revenue.previous-r.cost.previous);r.margin=pair(r.profit.current/r.revenue.current*100,r.profit.previous/r.revenue.previous*100);r.revenueChange=pair((r.revenue.current/r.revenue.previous-1)*100,null);});
    const services=metricRows(['grooming','stays','combined','revenue','revenueChange']);
    const goods=metricRows(['sold','revenue','average','share','revenueChange']);
    const customers=metricRows(['customers','new','old','oldShare','customerChange']);customers.forEach((r,i)=>{r.new=pair(30+i*9,40+i*3);r.old=pair(90+i*7,80+i*6);r.customers=pair(r.new.current+r.old.current,r.new.previous+r.old.previous);r.oldShare=pair(r.old.current/r.customers.current*100,r.old.previous/r.customers.previous*100);});
    const totals=(rows,keys)=>Object.fromEntries(keys.map(key=>[key,pair(rows.reduce((s,r)=>s+(r[key]?.current||0),0),rows.reduce((s,r)=>s+(r[key]?.previous||0),0))]));
    const financial=totals(included(summary),['revenue','cost','profit','orders','pets']);financial.margin=pair(financial.profit.current/financial.revenue.current*100,financial.profit.previous/financial.revenue.previous*100);
    const heatmap=Object.fromEntries(['all','grooming','stays','combined'].map((key,k)=>[key,['08–10','10–12','12–14','14–16','16–18','18–20'].flatMap((slot,j)=>['T2','T3','T4','T5','T6','T7','CN'].map((day,i)=>({day,slot,current:4+(i*3+j*5+k*7)%35,previous:2+(i*4+j*3+k*9)%29})))]));
    const rooms=[{name:'Loại phòng thử A',current:124,previous:154},{name:'Loại phòng thử B',current:85,previous:65},{name:'Loại phòng thử C',current:41,previous:35}];
    const products=Array.from({length:8},(_,i)=>({id:'PRODUCT-'+i,name:'Sản phẩm thử '+(i+1),current:130-i*13,previous:150-i*17}));
    const categories=[{id:'food',name:'Danh mục thử A'},{id:'toys',name:'Danh mục thử B'},{id:'care',name:'Danh mục thử C'}];
    const composition=scope.map((b,i)=>({...b,values:Object.fromEntries(categories.map((c,j)=>[c.id,pair(30+i*12+j*10,25+i*10+j*9)]))}));
    const goodsTotals=totals(included(goods),['sold','revenue']);goodsTotals.average=pair(294.3,281.5);goodsTotals.share=pair(34.5,30.2);
    // Unique system customers deliberately differ from branch sum to detect accidental FE aggregation.
    const customerTotals={customers:pair(branch?included(customers)[0].customers.current:884,branch?included(customers)[0].customers.previous:790),new:pair(branch?included(customers)[0].new.current:215,branch?included(customers)[0].new.previous:190)};
    customerTotals.old=pair(customerTotals.customers.current-customerTotals.new.current,customerTotals.customers.previous-customerTotals.new.previous);customerTotals.oldShare=pair(customerTotals.old.current/customerTotals.customers.current*100,customerTotals.old.previous/customerTotals.customers.previous*100);
    return {...boot,fixture:true,preview:true,status:'ready',directoryStatus:'ready',branches,branch,tabs:{
        summary:{kpis:financial,rows:included(summary),totals:financial,charts:{trend:Array.from({length:21},(_,i)=>({label:String(i+1).padStart(2,'0')+'/12',revenue:30+(i*17)%43,profit:8+(i*7)%22,previous:25+(i*13)%38})),comparison:Object.fromEntries(['revenue','profit','orders','pets'].map(key=>[key,included(summary).map(r=>({...r,...r[key]})).sort((a,b)=>b.current-a.current)]))}},
        services:{kpis:totals(included(services),['grooming','stays','combined','revenue']),rows:included(services),totals:totals(included(services),['grooming','stays','combined','revenue']),charts:{heatmap,rooms:{count:rooms,share:rooms.map(r=>({...r,current:r.current/250*100,previous:r.previous/254*100}))}}},
        goods:{kpis:goodsTotals,rows:included(goods),totals:goodsTotals,charts:{products:{revenue:products,quantity:products.map((r,i)=>({...r,current:20+i*9,previous:36+i*4}))},productTotals:{revenue:products.reduce((s,r)=>s+r.current,0),quantity:products.reduce((s,r,i)=>s+20+i*9,0)},categories,composition}},
        customers:{kpis:customerTotals,rows:included(customers),totals:customerTotals,charts:{composition:scope.map(b=>{const r=customers.find(r=>r.id===b.id);return {...b,values:{old:r.old,new:r.new}};}),frequency:[{name:'1 lần',current:432,previous:400},{name:'2 lần',current:231,previous:200},{name:'3 lần',current:124,previous:110},{name:'4 lần',current:61,previous:50},{name:'Từ 5 lần',current:36,previous:30}]}}
    }};
}
module.exports={fixture,pair};
