'use strict';
// Synthetic presentation/API test data only. Not imported by the application.
const roles=[{id:'VT05',name:'Quản lý chi nhánh'},{id:'VT02',name:'Lễ tân'},{id:'VT03',name:'Chăm sóc'},{id:'VT04',name:'Nhân viên kho'}];
const branches=[{id:'TEST01',name:'Thảo Điền (thử)',counts:{VT05:1,VT02:4,VT03:11,VT04:2}},{id:'TEST02',name:'Chi nhánh 02 (thử)',counts:{VT05:1,VT02:4,VT03:9,VT04:2}},{id:'TEST03',name:'Chi nhánh 03 (thử)',counts:{VT05:1,VT02:3,VT03:8,VT04:2}},{id:'TEST04',name:'Chi nhánh 04 (thử)',counts:{VT05:1,VT02:3,VT03:7,VT04:1}}];
const employees=[];let index=0;
const names=['Trần Hoàng Anh','Đỗ Gia An','Nguyễn Thành Nam','Trần Thành Duy','Lê Thanh Hân','Phạm Thanh Nhi','Võ Thanh Khang'];
for(const branch of branches){for(const role of roles){for(let i=0;i<branch.counts[role.id];i++){index++;employees.push({id:'TEST-NV'+String(index).padStart(3,'0'),name:names[(index-1)%names.length]+' '+index,branchId:branch.id,branchName:branch.name,roleId:role.id,roleName:role.name,status:'Đang Làm Việc',phone:'0901234567',email:('nhan-vien-thu-nghiem-rat-dai-'+index+'-'.repeat(10)+'@example.invalid')});}}}
employees.push({id:'TEST-LEFT',name:'Đặng Ánh Nghỉ',branchId:'TEST02',branchName:branches[1].name,roleId:'VT03',roleName:'Chăm sóc',status:'Nghỉ Việc',phone:null,email:'nghi@example.invalid'});
employees.push({id:'TEST-UNASSIGNED',name:'Chưa Phân Chi Nhánh',branchId:null,branchName:null,roleId:'VT02',roleName:'Lễ tân',status:'Đang Làm Việc',phone:null,email:'unassigned@example.invalid'});
employees[1].name='Đỗ Gia An';
employees[2].name='<img src=x onerror=alert(1)> Nguyễn';
branches.forEach(branch=>{branch.total=Object.values(branch.counts).reduce((a,b)=>a+b,0);branch.managers=employees.filter(e=>e.branchId===branch.id&&e.roleId==='VT05').map(({id,name})=>({id,name}));});
const totals={total:60,roles:{VT05:4,VT02:14,VT03:35,VT04:7},branches:4};
function fold(value){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().trim();}
function response(url){const action=url.searchParams.get('action');if(action==='overview')return {status:'ready',branches,totals,asOf:'2026-12-22T10:00:00+07:00'};if(action==='employee')return employees.find(e=>e.id===url.searchParams.get('id'));
    const q=fold(url.searchParams.get('q')||''),branch=url.searchParams.get('branch'),role=url.searchParams.get('role'),size=Number(url.searchParams.get('size')||7);const rows=employees.filter(e=>(!q||fold(e.id+' '+e.name).includes(q))&&(!branch||e.branchId===branch)&&(!role||e.roleId===role)).sort((a,b)=>a.name.localeCompare(b.name,'vi')||a.id.localeCompare(b.id));const page=Math.min(Number(url.searchParams.get('page')||1),Math.max(1,Math.ceil(rows.length/size)));return {rows:rows.slice((page-1)*size,page*size).map(({phone,email,...row})=>row),total:rows.length,page,size};
}
module.exports={branches,employees,totals,response};
