'use strict';
// Additional presentation-only records. Loaded before demo consumers, only on :60938.
(() => {
const context=JSON.parse(document.getElementById('pawnest-data').textContent);
if(!context.admin?.preview)return;
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const day=offset=>new Date(Date.parse(today+'T12:00:00+07:00')+offset*86400000).toISOString().slice(0,10);
const vn=value=>value.split('-').reverse().join('/');
const pets=['Bắp','Mochi','Bông','Milo','Lucky','Mây','Đậu','Kem','Miu','Bơ','Gạo','Bim'];
const owners=['Nguyễn Hà Anh','Trần Minh Thư','Lê Hoàng Nam','Phạm Ngọc Mai','Võ Gia Hân','Đặng Thanh Hà'];
window.extendRoleData=db=>{
 const {roleCode,branchCode,employeeId}=context.admin;
 if(roleCode==='VT03'){
   for(let i=0;i<18;i++){
     const id='CARE-SAMPLE-'+String(i+1).padStart(3,'0');
     if(db.care.some(row=>row.id===id))continue;
     const status=['Chờ thực hiện','Đang thực hiện','Hoàn thành'][i%3],hour=String(8+Math.floor(i/2)%10).padStart(2,'0'),minute=i%2?'30':'00';
     db.care.push({id,branch:branchCode,employee:employeeId,booking:'BOOK-SAMPLE-'+i,pet:pets[i%pets.length],owner:owners[i%owners.length],breed:i%2?'Poodle':'Mèo Anh lông ngắn',service:['Tắm, sấy và vệ sinh tai','Cắt tỉa tạo kiểu','Chải lông và vệ sinh móng'][i%3],date:vn(today),time:hour+':'+minute,status,intake:'Đã tiếp nhận',request:'Tình huống mẫu bổ sung · '+(i%2?'Da nhạy cảm, thao tác nhẹ.':'Chải kỹ vùng lông rối.'),start:status==='Chờ thực hiện'?'':hour+':'+minute,finish:status==='Hoàn thành'?String(Number(hour)+1).padStart(2,'0')+':'+minute:''});
     if(status!=='Chờ thực hiện')db.careLogs.push({id:'LOG-SAMPLE-'+i,careId:id,branch:branchCode,employee:employeeId,day:today,status,step:'Chăm sóc mẫu',note:'Nhật ký giao diện bổ sung.',condition:'Ổn định theo tình huống mẫu',createdAt:today+' '+hour+':'+minute});
   }
   for(let i=0;i<8;i++)db.rooms.push({id:'ROOM-SAMPLE-'+(i+1),branch:branchCode,employee:employeeId,title:'Phòng mẫu '+(i+1),pet:'Trống',status:i%2?'Đang vệ sinh':'Chờ vệ sinh',start:i%2?today+' 09:00':'',checkout:today+' 08:30'});
 }
 if(roleCode==='VT06'){
   // Deterministic daily report fixtures for all existing branches, including CN03.
   const branches=db.branchRows.map(b=>b.id);
   db.reports=branches.flatMap((branch,index)=>Array.from({length:45},(_,i)=>({id:vn(day(-i)),branch,title:'Báo cáo mẫu '+vn(day(-i)),revenue:6800000+index*2150000+((i*7+index*3)%13)*425000,orders:14+index*5+i%12,bookings:9+index*3+i%8,occupancy:(55+(i*3+index*7)%36)+'%'})));
 }
 return db;
};
window.extendWarehouseSamples=()=>{
 const inventory=window.warehouseOverviewFixture?.inventory;
 if(inventory&&!inventory.some(row=>row.sku==='SKU-EXTRA-001'))for(let i=0;i<60;i++){
   const available=[0,2,5,9,22,40][i%6],reserved=i%4,minimum=[5,5,8,10,10,12][i%6];
   inventory.push({sku:'SKU-EXTRA-'+String(i+1).padStart(3,'0'),name:['Hạt cho chó trưởng thành','Pate cá ngừ cho mèo','Dầu tắm dịu nhẹ','Cát vệ sinh đậu nành','Dây dắt phản quang','Bàn chải gỡ rối','Snack thưởng vị gà','Khăn lau thú cưng'][i%8]+' · mẫu '+(i+1),variant:['500 g','1 kg','250 ml','6 L','Size M','Size S'][i%6],actual:available+reserved,reserved,available,minimum,unit:['gói','hộp','chai','túi','cái','cái'][i%6],category:['Thức ăn mẫu','Chăm sóc mẫu','Phụ kiện mẫu'][i%3]});
 }
 const receipt=window.warehouseReceiptFixture;
 if(receipt&&!receipt.receipts.some(row=>row.id==='PNH-EXTRA-001')){
   for(let i=0;i<18;i++){
     const status=['Nháp','Đã Duyệt','Đã Hủy'][i%3];
     receipt.receipts.push({id:'PNH-EXTRA-'+String(i+1).padStart(3,'0'),branch:receipt.branch,warehouse:receipt.warehouse,supplier:i%2?'SUP-DEMO-A':'SUP-DEMO-B',created:day(-Math.floor(i/3))+'T09:00:00+07:00',...(status==='Đã Duyệt'?{approved:day(-Math.floor(i/3))+'T10:00:00+07:00'}:{}),creator:'Nhân viên kho mẫu '+(i%3+1),status,note:'Phiếu mẫu bổ sung để thử lọc và phân trang.',lines:[{sku:'SKU-DEMO-'+String(i%24+1).padStart(2,'0'),quantity:String(10+i),unit:'gói'}]});
   }
 }
 if(receipt&&inventory)for(const row of inventory)receipt.assignments[row.sku]??=row.sku.endsWith('1')?'SUP-DEMO-A':'SUP-DEMO-B';
 const counts=window.warehouseCountFixture;
 if(counts&&!counts.some(row=>row.id==='PKK-EXTRA-001'))for(let i=0;i<12;i++)counts.push({id:'PKK-EXTRA-'+String(i+1).padStart(3,'0'),created:vn(day(-Math.floor(i/2))),time:'15:30',creator:'Nhân viên kiểm kê mẫu '+(i%3+1),status:['Nháp','Đã Duyệt','Đã Hủy'][i%3],lines:[{sku:'SKU-DEMO-'+String(i%6+1).padStart(2,'0'),name:'Sản phẩm kiểm kê mẫu '+(i+1),variant:'Phiên bản mẫu',unit:'gói',system:String(20+i),count:String(20+i+(i%3-1)),reason:i%3===1?'':'Chênh lệch minh họa, không điều chỉnh tồn thật.'}]});
};
})();
