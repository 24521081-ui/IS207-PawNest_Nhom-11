// Presentation fixture only. These mappings are NOT production lifecycle policy.
const serviceLabels={grooming:'Grooming',boarding:'Lưu trú',combined:'Kết hợp'};
const statuses=['Đã xác nhận','Đang phục vụ','Hoàn thành','Đã hủy'];
const ids=[83,84,86,96,97,...Array.from({length:19},(_,i)=>101+i)];
const customers=['Lê Minh Phương','Phạm Quốc Bảo','Đặng Minh Khang','Võ Ngọc Linh','Nguyễn Thảo An','Trần Thanh Huy'];
const pets=['Bắp','Lucky','Nấm','Luna','Milo','Bông','Kem','Miu'];
const rows=ids.map((id,i)=>{
 const service=i===0?'boarding':i===4?'combined':i>=18&&i<=22?'boarding':i===23?'combined':'grooming';
 const priorityGroup=i>=12?'completed':i<2?'pending':i<8?'serving':'pending';
 const status={completed:'Hoàn thành',pending:'Đã xác nhận',serving:'Đang phục vụ'}[priorityGroup];
 const plannedIntake=`2026-12-21T${i===0?'08:30':i===1?'09:00':i===2?'09:30':i===3?'14:00':i===4?'14:15':String(8+Math.floor(i/3)).padStart(2,'0')+':'+String(i%3*15).padStart(2,'0')}`;
 return {id:'LH'+String(id).padStart(4,'0'),service,status,priorityGroup,plannedIntake,customer:{name:customers[i%customers.length],phone:'090 '+String(1000000+i)},pets:Array.from({length:i<8?2:1},(_,n)=>({id:'TC'+i+'-'+n,name:pets[(i+n)%pets.length],services:[serviceLabels[service]]})),warnings:i<3?[{kind:i<2?'intake':'handover',overdueMinutes:[451,421,31][i],context:'Cảnh báo minh họa từ projection kiểm thử.'}]:[],detail:{status:'ready',actualIntake:priorityGroup==='serving'||priorityGroup==='completed'?plannedIntake:null,plannedHandover:'2026-12-21T15:30',actualHandover:priorityGroup==='completed'?'2026-12-21T15:20':null,contact:null}};
});
function summary(items){return {total:items.length,petVisits:items.reduce((n,row)=>n+row.pets.length,0),completed:items.filter(r=>r.priorityGroup==='completed').length,eligible:items.length,attention:items.filter(r=>r.warnings.length).length};}
function project(items,range){return {status:'ready',range,rows:items,statusOptions:statuses,summary:summary(items),groups:Object.fromEntries(Object.keys(serviceLabels).map(key=>{const data=items.filter(r=>r.service===key);return [key,{total:data.length,completed:data.filter(r=>r.priorityGroup==='completed').length,serving:data.filter(r=>r.priorityGroup==='serving').length,pending:data.filter(r=>r.priorityGroup==='pending').length}];}))};}
const yesterday=rows.slice(0,6).map((r,i)=>({...r,id:'YD'+i,plannedIntake:r.plannedIntake.replace('2026-12-21','2026-12-20'),warnings:[],detail:{...r.detail,actualIntake:null}}));
const week=rows.concat(yesterday.map((r,i)=>({...r,id:'WK'+i,plannedIntake:r.plannedIntake.replace('2026-12-20','2026-12-22')})));
module.exports={today:'2026-12-21',snapshots:{today:project(rows,'21/12/2026'),yesterday:project(yesterday,'20/12/2026'),week:project(week,'21/12 – 27/12/2026'),previousWeek:project([], '14/12 – 20/12/2026'),'date:2026-12-18':project(rows.slice(0,2).map(r=>({...r,plannedIntake:r.plannedIntake.replace('2026-12-21','2026-12-18')})),'18/12/2026')}};
