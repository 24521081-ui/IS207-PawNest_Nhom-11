(() => {
'use strict';
/* Original AdminConsole presentation retained for disconnected portals.
 * Empty in-memory collections, no browser persistence, no business writes.
 * Connected pages keep their existing team renderers and API adapters.
 */
const StaffDemo={today:()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}),now:()=>new Date().toISOString(),displayText:v=>String(v??''),badge:()=>{}};
const adminRoot=document.querySelector('#admin-console'), admin=source.admin||{}, role=admin.roleCode||source.role, page=admin.page||'dashboard', branch=admin.branchCode||'', account=source.accountId||'preview';
if(!adminRoot)return;
const ops=false;
const params=new URLSearchParams(location.search);
const losses=role==='VT04' && page==='outbound' && params.get('tab')==='loss';
const receiving=role==='VT04' && page==='orders' && params.get('tab')==='returns';
const stages={
    'Đang Xử Lý':['Bắt đầu chuẩn bị','Đang Chuẩn Bị'],
    'Đang Chuẩn Bị':['Xác nhận đóng gói','Đã Đóng Gói'],
    'Đã Đóng Gói':['Bàn giao shipper','Đang Giao']
};
const storageKey=ops?StaffDemo.key:'pawnest-ops-demo-v1-'+[account,role,branch||'all'].join('-');
const branches=[['CN01','PawNest Thảo Điền'],['CN02','PawNest Phú Nhuận'],['CN03','PawNest Quận 7']];
const employee=role==='VT03' ? admin.employeeId :
    ops ? (admin.preview?'PREVIEW-NV':'NV-DEMO') : (admin.employeeId||'NV-DEMO');
const seed={
 care:[{id:'DL-2401',Ma_DV:'DV-01',branch:'CN01',pet:'Milo',owner:'Hà My',service:'Tắm & cắt tỉa',time:'08:30',status:'Chờ thực hiện',employee},{id:'DL-2402',branch:'CN01',pet:'Bông',owner:'Minh Anh',service:'Spa thư giãn',time:'10:00',status:'Đang thực hiện',employee},{id:'DL-2403',branch:'CN02',pet:'Đậu',owner:'Gia Hân',service:'Vệ sinh cơ bản',time:'11:30',status:'Chờ thực hiện',employee:'NV-KHAC'}],
 careLogs:[{id:'CS-2402-01',careId:'DL-2402',branch:'CN01',employee,pet:'Bông',step:'Kiểm tra ban đầu',condition:'Ổn định theo quan sát',behavior:'Hợp tác tốt',note:'Đã kiểm tra lông và da trước khi bắt đầu.',createdAt:'13/12/2026 10:05'}],stayLogs:[],
 pets:[{id:'TC-1101',Loai_TC:'Chó',weight:5,branch:'CN01',pet:'Milo',owner:'Hà My',breed:'Poodle',age:'3 tuổi',phone:'0900000101',note:'Da nhạy cảm'},{id:'TC-1102',branch:'CN01',pet:'Bông',owner:'Minh Anh',breed:'Mèo Anh lông ngắn',age:'2 tuổi',phone:'0900000102',note:'Ăn hạt mềm'},{id:'TC-1103',branch:'CN02',pet:'Đậu',owner:'Gia Hân',breed:'Corgi',age:'4 tuổi',phone:'0900000103',note:'Mẫu chi nhánh khác'}],
 stays:[{id:'LT-031',branch:'CN01',pet:'Mây',owner:'Linh Trần',room:'S-02',checkin:'12/12/2026',checkout:'14/12/2026',status:'Đang lưu trú'},{id:'LT-032',branch:'CN01',pet:'Bắp',owner:'Quốc Bảo',room:'M-04',checkin:'12/12/2026',checkout:'15/12/2026',status:'Đang lưu trú'}],
 rooms:[{id:'S-01',branch:'CN01',title:'Suite 01',pet:'Trống',capacity:'1 thú cưng',status:'Sẵn sàng'},{id:'S-02',branch:'CN01',title:'Suite 02',pet:'Mây',capacity:'1 thú cưng',status:'Đang sử dụng'},{id:'M-08',branch:'CN01',employee:admin.preview?'PREVIEW-NV':null,title:'Tiêu chuẩn 08',pet:'Trống',capacity:'1 thú cưng',status:'Chờ vệ sinh'},{id:'S-09',branch:'CN02',title:'Suite 09',pet:'Trống',capacity:'1 thú cưng',status:'Sẵn sàng'}],
 inventory:[{id:'SKU-012',branch:'CN01',title:'Royal Canin Mini Adult',category:'Thức ăn',qty:12,status:'Đủ hàng'},{id:'SKU-021',branch:'CN01',title:'Royal Canin Indoor',category:'Thức ăn',qty:4,status:'Sắp hết'},{id:'SKU-031',branch:'CN01',title:'SmartHeart vị gà',category:'Thức ăn',qty:9,status:'Đủ hàng'},{id:'SKU-044',branch:'CN01',title:'Cát vệ sinh 5kg',category:'Vệ sinh',qty:2,status:'Sắp hết'},{id:'SKU-099',branch:'CN02',title:'Pate mèo cá ngừ',category:'Thức ăn',qty:20,status:'Đủ hàng'},{id:'SKU-045',branch:'CN01',title:'Khăn lau thú cưng',category:'Vệ sinh',qty:14,status:'Đủ hàng'},{id:'SKU-046',branch:'CN01',title:'Sữa tắm dịu nhẹ',category:'Grooming',qty:7,status:'Đủ hàng'},{id:'SKU-047',branch:'CN01',title:'Lược chải lông',category:'Grooming',qty:6,status:'Đủ hàng'},{id:'SKU-048',branch:'CN01',title:'Túi vệ sinh',category:'Vệ sinh',qty:2,status:'Sắp hết'}],
 products:[{id:'SP-012',branch:'CN01',title:'Royal Canin Mini Adult',category:'Thức ăn',qty:12,status:'Đang kinh doanh'},{id:'SP-021',branch:'CN01',title:'Royal Canin Indoor',category:'Thức ăn',qty:4,status:'Đang kinh doanh'},{id:'SP-031',branch:'CN02',title:'SmartHeart vị gà',category:'Thức ăn',qty:20,status:'Đang kinh doanh'}],
 docs:[{id:'PN-040',branch:'CN01',type:'Phiếu nhập',title:'Bổ sung thức ăn',items:3,date:'12/12/2026',status:'Chờ xem xét demo'},{id:'PX-022',branch:'CN01',type:'Phiếu xuất',title:'Vật tư chăm sóc',items:2,date:'11/12/2026',status:'Bản nháp demo'}],
 orders:[{id:'DH-120',branch:'CN01',title:'Đơn hàng trực tuyến',customer:'Minh Anh',date:'12/12/2026',total:280000,status:'Chờ xử lý'},{id:'DH-121',branch:'CN01',title:'Đơn thức ăn thú cưng',customer:'Hà My',date:'12/12/2026',total:155000,status:'Đang chuẩn bị'},{id:'DH-122',branch:'CN02',title:'Đơn hàng trực tuyến',customer:'Gia Hân',date:'11/12/2026',total:360000,status:'Chờ xử lý'}],
 staff:[{id:'NV-021',branch:'CN01',title:'Nguyễn Minh Anh',role:'VT02 · Lễ tân',email:'minh.anh@example.local',status:'Đang làm việc'},{id:'NV-022',branch:'CN01',title:'Trần Quốc Bảo',role:'VT03 · Chăm sóc',email:'quoc.bao@example.local',status:'Đang làm việc'},{id:'NV-023',branch:'CN01',title:'Lê Hà My',role:'VT04 · Kho',email:'ha.my@example.local',status:'Đang làm việc'},{id:'NV-031',branch:'CN02',title:'Phạm Gia Hân',role:'VT03 · Chăm sóc',email:'gia.han@example.local',status:'Đang làm việc'}],
 approvals:[{id:'PN-040',branch:'CN01',type:'Phiếu nhập',title:'Bổ sung thức ăn',employee:'Lê Hà My',items:3,date:'12/12/2026',status:'Chờ xử lý'},{id:'KK-009',branch:'CN01',type:'Kiểm kê',title:'Kiểm kê kho tuần',employee:'Lê Hà My',items:2,date:'11/12/2026',status:'Chờ xử lý'},{id:'PX-021',branch:'CN02',type:'Phiếu xuất',title:'Vật tư grooming',employee:'Phạm Gia Hân',items:4,date:'10/12/2026',status:'Chờ xử lý'}],
 customers:[{id:'KH-101',branch:'CN01',title:'Hà My',phone:'0900000101',pets:'Milo',visits:4,status:'Đang hoạt động'},{id:'KH-102',branch:'CN01',title:'Minh Anh',phone:'0900000102',pets:'Bông',visits:2,status:'Đang hoạt động'},{id:'KH-103',branch:'CN02',title:'Gia Hân',phone:'0900000103',pets:'Đậu',visits:3,status:'Đang hoạt động'},{id:'KH-104',branch:'CN01',title:'Quốc Bảo',phone:'0900000104',pets:'Bắp',visits:5,status:'Đang hoạt động'},{id:'KH-105',branch:'CN01',title:'Linh Trần',phone:'0900000105',pets:'Mây',visits:1,status:'Đang hoạt động'},{id:'KH-106',branch:'CN01',title:'Thanh Trúc',phone:'0900000106',pets:'Lu',visits:3,status:'Đang hoạt động'},{id:'KH-107',branch:'CN01',title:'Ngọc Mai',phone:'0900000107',pets:'Bơ',visits:2,status:'Đang hoạt động'}],
 branchRows:[{id:'CN01',branch:'CN01',title:'PawNest Thảo Điền',manager:'Nguyễn An',address:'TP. Hồ Chí Minh',status:'Đang hoạt động'},{id:'CN02',branch:'CN02',title:'PawNest Phú Nhuận',manager:'Trần Bình',address:'TP. Hồ Chí Minh',status:'Đang hoạt động'},{id:'CN03',branch:'CN03',title:'PawNest Quận 7',manager:'Chưa phân công',address:'TP. Hồ Chí Minh',status:'Đang hoạt động'}],
 dinh_muc_vat_tu_dv:admin.preview?[{Ma_DV:'DV-01',Ma_SKU:'SKU-045',Loai_TC:'Chó',Can_Nang_Tu:0,Can_Nang_Den:10,Luong_Tieu_Hao:1,Don_Vi_Tinh:'cái'}]:[],
 services:[{id:'DV-01',branch:'CN01',title:'Tắm & cắt tỉa tạo kiểu',category:'Grooming',duration:'90 phút',price:350000,status:'Đang hoạt động'},{id:'DV-02',branch:'CN01',title:'Spa thư giãn toàn diện',category:'Spa',duration:'120 phút',price:450000,status:'Đang hoạt động'}],
 roomTypes:[{id:'LP-01',branch:'CN01',title:'Phòng tiêu chuẩn',capacity:'1 thú cưng',price:250000,status:'Đang hoạt động'},{id:'LP-02',branch:'CN01',title:'Phòng Suite',capacity:'1 thú cưng',price:450000,status:'Đang hoạt động'}],
 donations:[{id:'QG-016',branch:'CN01',title:'Chung tay cứu trợ thú cưng',organization:'Mái ấm PawNest',date:'01/12/2026',total:4500000,status:'Đang diễn ra'}],
 returns:[{id:'TH-010',branch:'CN01',title:'Yêu cầu trả hàng DH-118',customer:'Minh Anh',reason:'Đổi sản phẩm',amount:155000,status:'Chờ tiếp nhận'},{id:'TH-011',branch:'CN02',title:'Yêu cầu trả hàng DH-111',customer:'Gia Hân',reason:'Sai kích cỡ',amount:240000,status:'Chờ tiếp nhận'}],
 reports:[{id:'12/12/2026',branch:'CN01',title:'Hôm nay',revenue:12850000,orders:18,bookings:12,occupancy:'72%'},{id:'11/12/2026',branch:'CN01',title:'Hôm qua',revenue:11400000,orders:15,bookings:10,occupancy:'68%'},{id:'12/12/2026',branch:'CN02',title:'Hôm nay',revenue:9650000,orders:13,bookings:9,occupancy:'61%'}],
 permissions:[{id:'VT02',title:'Nhân viên lễ tân',scope:'Tiếp nhận, lịch đặt, tra cứu',status:'Ma trận giao diện'},{id:'VT03',title:'Nhân viên chăm sóc',scope:'Công việc được phân công',status:'Ma trận giao diện'},{id:'VT04',title:'Nhân viên kho',scope:'Kho chi nhánh',status:'Ma trận giao diện'},{id:'VT05',title:'Quản lý chi nhánh',scope:'Chi nhánh của tài khoản',status:'Ma trận giao diện'},{id:'VT06',title:'Tổng quản lý',scope:'Toàn hệ thống',status:'Ma trận giao diện'}], accountDrafts:[], drafts:[]
};
// Preserve the original controls and tables without treating fixtures as live data.
const sampleMode=source.admin?.preview && new URL(location.href).searchParams.get('sampleData')==='1';
if(!sampleMode)for(const key of Object.keys(seed))if(Array.isArray(seed[key]))seed[key]=[];
if(sampleMode){for(const row of [...seed.care,...seed.stays,...seed.rooms]){row.employee=employee;row.date=StaffDemo.today();}seed.stayLogs=[{id:'SAMPLE-LOG01',branch,employee,pet:seed.stays[0]?.pet,stayId:seed.stays[0]?.id,note:'Sample care diary',createdAt:StaffDemo.now()}];}
seed.shared={posProducts:[],appointments:[],orders:[]};
// VT02 chỉ đọc danh mục phòng mẫu tại chi nhánh, không khởi tạo màn quản trị.
if(role==='VT02'){
    const map=document.querySelector('#reception-rooms');
    if(map && branch)map.roomCatalog={
        rooms:seed.rooms.filter(r=>r.branch===branch),
        types:seed.roomTypes.filter(t=>t.branch===branch)
    };
    return;
}
let saved;
const dateVN = d=>d.slice(0,10).split('-').reverse().join('/');
function loadOperations(fallback=false,key=storageKey){return structuredClone(seed);
    saved=fallback?null:localStorage.getItem(key);
    const shared=StaffDemo.read(saved), snapshot=StaffDemo.parse(saved);
    const data=structuredClone(seed);
    data.shared=shared;
    data.docs=snapshot.docs||data.docs;
    data.inventory=data.inventory.filter(x=>x.branch===branch);
    const products=shared.posProducts;
    const stock=products.map(p=>({branch,id:p.sku.replace('SKU','SKU-'),title:p.name,category:p.category,qty:p.stock}));
    data.inventory=[...stock,...data.inventory.filter(x=>['SKU-045','SKU-046'].includes(x.id))];
    for(const x of data.inventory){
        x.reserved=['SKU-012','SKU-021','SKU-022'].includes(x.id)?1:0;
        x.physical=x.qty+x.reserved;
        x.minimum=5;
        x.status=x.qty===0?'Hết hàng':x.qty<=x.minimum?'Sắp hết':'Đủ hàng';
    }
    data.products=data.inventory;
    data.orders=shared.orders.filter(x=>x.channel==='Trực Tuyến' && (stages[x.status]||['Đang Giao','Hoàn Thành'].includes(x.status)))
        .map(x=>({id:x.id,branch,title:'Đơn trực tuyến',customer:x.customerName,date:dateVN(x.date),createdAt:x.date,total:x.total,
            address:x.address,status:x.status,lines:x.items,history:x.history}));
    const original=shared.orders.find(x=>x.id==='DH000005'&&x.status==='Hoàn Thành');
    data.returns=snapshot.returns||(original?[{id:'TH-010',branch,order:original.id,customer:original.customerName,
        reason:'Bao bì hỏng',amount:original.subtotal,lines:original.items,approved:true,status:'Đã duyệt',refund:'Chờ xử lý'}]:[]);
    if(!snapshot.docs){
        data.docs=data.docs.filter(x=>x.branch===branch);
        for(const doc of data.docs){
            doc.createdBy='NV-KHO';
            doc.lines=data.inventory.slice(0,doc.items).map(x=>({sku:x.id,product:x.title,quantity:1,available:x.qty,
                unitPrice:doc.type==='Phiếu nhập'?90000:0,total:doc.type==='Phiếu nhập'?90000:0}));
            doc.total=doc.lines.reduce((s,x)=>s+x.total,0);
        }
    }
    data.cleaning=snapshot.cleaning||{};
    // Lịch, phòng và đơn trong demo lấy cùng bản ghi với quầy.
    data.care=data.care.filter(x=>x.branch===branch && admin.preview).map(x=>({...x,date:dateVN(StaffDemo.today()),intake:'Đã tiếp nhận',request:'Gọi chủ nuôi sau khi xong',start:x.status==='Đang thực hiện'?x.time:''}));
    data.stays=[];
    data.rooms=data.rooms.filter(x=>x.branch===branch);
    if(role==='VT03'){
        // Phòng có thể chưa có tên trong danh mục, ưu tiên tình trạng của lượt trả mới nhất.
        const handedOver=shared.appointments.filter(x=>x.room && x.receptionStatus==='Đã bàn giao' && x.roomStatus)
            .sort((a,b)=>(a.checkOut||a.handedOverAt||'').localeCompare(b.checkOut||b.handedOverAt||''));
        for(const x of handedOver){
            let room=data.rooms.find(r=>r.id===x.room);
            if(!room){
                room={id:x.room,branch,title:x.roomName||x.room,type:x.roomType,pet:'Trống'};
                data.rooms.push(room);
            }
            Object.assign(room,{status:x.roomStatus,pet:'Trống'});
        }
    }
    data.rooms.forEach(x=>{
        if(role!=='VT03'&&x.id==='S-02'){ x.pet='Trống'; x.status='Chờ vệ sinh'; }
        if(data.cleaning[x.id]) Object.assign(x,data.cleaning[x.id]);
    });
    data.care=snapshot.tasks||data.care;
    data.careLogs=snapshot.logs||(admin.preview?data.careLogs:[]);
    data.stayLogs=[];
    for(const x of shared.appointments){
        const pet=shared.pets.find(p=>p.id===x.petId), owner=shared.customers.find(c=>c.id===x.customerId);
        if(!pet || !owner)continue;
        const closed=x.status==='Hoàn Thành'&&x.receptionStatus==='Đã bàn giao';
        if(closed && role!=='VT03'){
            for(const d of x.details.filter(d=>d.employee===employee && d.logs?.length)){
                if(d.room)data.stayLogs.push(...d.logs);
                else data.careLogs.push(...d.logs);
                if(d.room)data.stays.push({id:d.id,branch,employee,pet:pet.name,owner:owner.name,room:x.room,
                    date:dateVN(x.date),checkin:x.checkIn,checkout:x.checkOut,status:'Đã trả phòng'});
                else data.care.push({id:d.id,booking:x.id,branch,employee,pet:pet.name,owner:owner.name,
                    service:d.name,date:dateVN(x.date),time:x.time,status:d.status,start:d.start,finish:d.finish});
            }
            continue;
        }
        const scheduled=role==='VT03' && x.status==='Đã Xác Nhận'
            && x.receptionStatus==='Chưa tiếp nhận';
        if(!closed&&!scheduled && (x.receptionStatus!=='Đã tiếp nhận'||x.status!=='Đang Thực Hiện'))continue;
        for(const d of x.details){
            const row={id:d.id,booking:x.id,branch,pet:pet.name,owner:owner.name,breed:pet.breed,employee:d.employee,request:x.note,
                intake:[x.intakeCondition,x.receptionNote].filter(Boolean).join(' · ')||'Đã tiếp nhận',
                date:dateVN(x.date),time:x.time,service:d.name,status:d.status,start:d.start,finish:d.finish};
            if(closed)row.status=d.room?'Đã trả phòng':'Hoàn thành';
            if(scheduled)Object.assign(row,{intake:'',status:'Chờ thực hiện',scheduled:true});
            if(!d.room){
                data.care.push(row);
                data.careLogs.push(...(d.logs||[]));
            }else{
                const room=data.rooms.find(r=>r.id===x.room);
                if(!room && role!=='VT03')continue;
                const checkin=scheduled?x.date+' '+x.time:x.checkIn||x.checkedInAt;
                if(room&&!closed&&!scheduled)Object.assign(room,{status:'Đang sử dụng',booking:x.id,pet:pet.name,checkin,checkout:x.end});
                data.stays.push({...row,room:x.room,checkin,checkout:closed?x.checkOut:x.end});
                data.stayLogs.push(...(d.logs||[]));
            }
            if(d.employee===employee && !data.pets.some(p=>p.id===pet.id))data.pets.push({...pet,pet:pet.name,owner:owner.name,branch,phone:owner.phone});
        }
    }
    return data;
}
window.addEventListener('storage',e=>{
    if(role==='VT05' && e.key===StaffDemo.key){
        const open=adminRoot.querySelector('dialog[open]');
        if(open){
            updateWork();
            if(open)open.addEventListener('close',render,{once:true});
        }else render();
        return;
    }
    if(ops && e.key===storageKey){
        if(document.querySelector('.modal-box')){
            // Refresh counts immediately, then refresh the list after the dialog closes.
            const current=db, snapshot=saved;
            db=loadAdmin();
            updateWork();
            db=current;saved=snapshot;
            const observer=new MutationObserver(()=>{
                if(document.querySelector('.modal-box'))return;
                observer.disconnect();
                db=loadAdmin();render();
            });
            observer.observe(document.querySelector('#modal'),{childList:true});
            return;
        }
        if(role==='VT04' && page==='stocktake' && adminRoot.querySelector('#count-form')){
            adminRoot.querySelector('#count-conflict').hidden=false;
            return;
        }
        db=loadAdmin();
        render();
    }
});
// Ảnh, ghi chú và vật tư của tab khác chỉ có mã tham chiếu.
// Không ghi chuỗi trống lên các mã đó khi lưu tiến độ từ tab hiện tại.
function keepCareReferences(before,after){
    const prefix=storageKey+'-tab-';
    function restore(old,value){
        if(value==='' && typeof old==='string' && old.startsWith(prefix))return old;
        if(!value || !old || typeof value!=='object')return value;
        if(Array.isArray(value)&&Array.isArray(old)){
            const byId=new Map(old.filter(x=>x?.id).map(x=>[x.id,x]));
            return value.map((x,i)=>restore(x?.id?byId.get(x.id):old[i],x));
        }
        for(const k of Object.keys(value))value[k]=restore(old[k],value[k]);
        return value;
    }
    return JSON.stringify(restore(JSON.parse(before),JSON.parse(after)));
}
function saveOperations(){
    if(saved!==localStorage.getItem(storageKey)) throw Error('conflict');
    const {appointments,orders,posReceipts}=db.shared;
    const prior=StaffDemo.parse(saved);
    const changes=role==='VT04'?{orders,docs:db.docs,returns:db.returns}:{
        appointments,cleaning:db.cleaning,tasks:db.care.filter(x=>!x.booking),
        logs:db.careLogs.filter(x=>db.care.some(y=>!y.booking&&y.id===x.careId))
    };
    let next=StaffDemo.serialize({appointments,orders,posReceipts,...prior,...changes});
    if(role==='VT03' && saved)next=keepCareReferences(saved,next);
    localStorage.setItem(storageKey,next);
    saved=next;
    return true;
}
function loadAdmin(){return structuredClone(seed);try{if(ops)return loadOperations();const s=JSON.parse(localStorage.getItem(storageKey)||'{}'),d=structuredClone(seed);for(const k of Object.keys(d))if(Array.isArray(s[k]))d[k]=s[k];return d}catch{window.adminStorageWarning='Không đọc được dữ liệu đã lưu. Đang hiển thị dữ liệu ban đầu.';return ops?loadOperations(true):structuredClone(seed)}}
let db=loadAdmin(), filters={q:'',status:'',branch:'',date:''};
const pageMeta={
assignments:{key:'care',cols:[['Chi tiết','id'],['Thú cưng','pet'],['Dịch vụ','service'],['Ngày','date'],['Giờ','time'],['Trạng thái','status']],action:'progress'},'service-tasks':{key:'care',cols:[['Mã lịch','id'],['Thú cưng','pet'],['Chủ nuôi','owner'],['Dịch vụ','service'],['Trạng thái','status']],action:'progress'},pets:{key:'pets',cols:[['Mã hồ sơ','id'],['Thú cưng','pet'],['Giống','breed'],['Chủ nuôi','owner'],['Liên hệ','phone']]},stays:{key:'stays',cols:[['Mã lưu trú','id'],['Thú cưng','pet'],['Phòng','room'],['Ngày nhận','checkin'],['Dự kiến trả','checkout'],['Trạng thái','status']],action:'stay-log'},rooms:{key:'rooms',cols:[['Mã phòng','id'],['Phòng','title'],['Thú cưng','pet'],['Sức chứa','capacity'],['Trạng thái','status']],action:'clean'},inventory:{key:'inventory',cols:[['Mã SKU','id'],['Sản phẩm','title'],['Danh mục','category'],['Tồn kho','qty'],['Trạng thái','status']]},products:{key:'products',cols:[['Mã sản phẩm','id'],['Sản phẩm','title'],['Danh mục','category'],['Tồn kho','qty'],['Trạng thái','status']],create:'product'},inbound:{key:'docs',type:'Phiếu nhập',cols:[['Mã phiếu','id'],['Nội dung','title'],['Số dòng','items'],['Ngày lập','date'],['Trạng thái','status']],create:'inbound'},outbound:{key:'docs',type:'Phiếu xuất',cols:[['Mã phiếu','id'],['Nội dung','title'],['Số dòng','items'],['Ngày lập','date'],['Trạng thái','status']],create:'outbound'},stocktake:{key:'docs',type:'Phiếu kiểm kê',cols:[['Mã phiếu','id'],['Nội dung','title'],['Số dòng','items'],['Ngày lập','date'],['Trạng thái','status']],create:'stocktake'},movements:{key:'docs',movement:true,cols:[['Mã SKU','sku'],['Sản phẩm','title'],['Biến động dự kiến','movement'],['Số lượng','quantity'],['Mã chứng từ','id'],['Ngày lập','date'],['Trạng thái','status']]},orders:{key:'orders',cols:[['Mã đơn','id'],['Đơn hàng','title'],['Khách hàng','customer'],['Ngày tạo','date'],['Tổng tiền','total'],['Trạng thái','status']],action:role==='VT04'?'prepare':''},bookings:{key:'care',cols:[['Chi tiết','id'],['Thú cưng','pet'],['Dịch vụ','service'],['Ngày','date'],['Giờ','time'],['Trạng thái','status']]},employees:{key:'staff',cols:[['Mã NV','id'],['Nhân viên','title'],['Vai trò','role'],['Email','email'],['Trạng thái','status']]},'account-drafts':{key:'accountDrafts',cols:[['Mã nháp','id'],['Tên hiển thị','title'],['Vai trò dự kiến','role'],['Chi nhánh','branch'],['Trạng thái','status']],create:'account'},approvals:{key:'approvals',cols:[['Mã phiếu','id'],['Loại phiếu','type'],['Người lập','employee'],['Số dòng','items'],['Ngày lập','date'],['Trạng thái','status']],action:'decision'},customers:{key:'customers',cols:[['Mã KH','id'],['Khách hàng','title'],['Liên hệ','phone'],['Thú cưng','pets'],['Lượt ghé','visits']]},reports:{key:'reports',cols:[['Kỳ báo cáo','id'],['Phạm vi','title'],['Doanh thu','revenue'],['Đơn','orders'],['Lịch','bookings'],['Công suất','occupancy']]},branches:{key:'branchRows',cols:[['Mã chi nhánh','id'],['Chi nhánh','title'],['Quản lý','manager'],['Địa chỉ','address'],['Trạng thái','status']],create:'branch'},permissions:{key:'permissions',cols:[['Vai trò','title'],['Phạm vi công việc','scope'],['Chế độ','status']]},services:{key:'services',cols:[['Mã dịch vụ','id'],['Dịch vụ','title'],['Nhóm','category'],['Thời lượng','duration'],['Giá','price'],['Trạng thái','status']],create:'service'},'room-types':{key:'roomTypes',cols:[['Mã loại','id'],['Loại phòng','title'],['Sức chứa','capacity'],['Giá/đêm','price'],['Trạng thái','status']],create:'roomType'},donations:{key:'donations',cols:[['Mã chương trình','id'],['Chương trình','title'],['Tổ chức','organization'],['Thời gian','date'],['Tổng quyên góp','total'],['Trạng thái','status']],create:'donation'},returns:{key:'returns',cols:[['Mã yêu cầu','id'],['Yêu cầu','title'],['Khách hàng','customer'],['Lý do','reason'],['Số tiền tham khảo','amount'],['Trạng thái','status']]}};
if(role==='VT04'){
    pageMeta.inventory.cols.splice(3,1,['Thực tế','physical'],['Giữ chỗ','reserved'],['Khả dụng','qty'],['Định mức','minimum']);
    delete pageMeta.products.create;
    pageMeta.movements.cols.push(['Người lập','createdBy']);
    pageMeta.orders.cols.splice(1,1,['Địa chỉ','address']);
    if(losses)pageMeta.outbound={...pageMeta.outbound,type:'Hao hụt',create:'loss',
        cols:[['Mã','id'],['Ngày','date'],['SKU','sku'],['Số lượng','quantity'],['Lý do','title'],['Trạng thái','status']]};
    if(receiving)pageMeta.orders={key:'returns',cols:[['Yêu cầu','id'],['Đơn','order'],['Lý do','reason'],['Trạng thái','status'],['Hoàn tiền','refund']],action:'receive'};
}
function warehouseTabs(){
    if(role!=='VT04')return '';
    if(page==='inventory')return '<button class="admin-button secondary" onclick="location.reload()">Tải lại dữ liệu</button>';
    const choices=page==='orders'?[['','Chuẩn bị và giao hàng'],['returns','Nhận hàng trả']]:
        page==='outbound'?[['','Xuất kho'],['loss','Hao hụt']]:[];
    return choices.map(([tab,label])=>{
        const url=P.staffUrl(params.get('trang')||'warehouse-orders',{tab});
        return `<a class="admin-button ${tab===(params.get('tab')||'')?'':'secondary'}" href="${escAdmin(url)}">${label}</a>`;
    }).join(' ');
}
function stockFor(line){
    return scopeRows({key:'inventory'}).find(x=>x.id.replace('-','')===line.sku);
}
function fulfillmentDetail(x, panel=false){
    return `<h2>${escAdmin(x.id)} · ${escAdmin(x.order||x.customer)}</h2>
        ${panel ? ChiTiet.fields([[x.order?'Mã trả hàng':'Mã đơn',x.id],[x.order?'Đơn hàng':'Khách hàng',x.order||x.customer],
            [x.order?'Lý do':'Địa chỉ',x.address||x.reason],['Trạng thái',x.status]])+'<h3>Sản phẩm</h3>'
            : `<p>${fmtAdmin(x.address||x.reason,'address')} · ${fmtAdmin(x.status,'status')}</p>`}
        ${x.lines.map(l=>`<p>${escAdmin(l.sku)} · ${escAdmin(l.name)} × ${escAdmin(l.qty)} · Khả dụng ${escAdmin(stockFor(l)?.qty)}</p>`).join('')}
        ${x.order?`<p>Giá trị đề nghị ${fmtAdmin(x.amount,'amount')} · Hoàn tiền ${escAdmin(x.refund)}</p>
            ${(x.received||[]).map(l=>`<p>${escAdmin(l.sku)} · Thực nhận ${escAdmin(l.qty)} · ${escAdmin(l.condition)}</p>`).join('')}
            ${x.note ? `<p>${escAdmin(x.note)}</p>` : ''}`:''}
        ${panel && x.history?.length?'<h3>Lịch sử</h3>':''}
        ${(x.history||[]).map(h=>`<p>${escAdmin(StaffDemo.displayText(h))}</p>`).join('')}`;
}
function prepareOrder(x){
    const stage=stages[x.status];
    if(!stage)return;
    modal(fulfillmentDetail(x)+`<p>Xử lý đơn mô phỏng. Hàng sẽ không được xuất kho hay giao cho khách.</p><button class="admin-button" id="admin-confirm">${stage[0]}</button>`);
    document.querySelector('#admin-confirm').onclick=e=>{
        const order=db.shared.orders.find(y=>y.id===x.id&&y.branchCode===branch&&y.status===x.status);
        if(!order||!order.items.length||order.items.some(l=>!Number.isInteger(l.qty)||l.qty<1||l.qty>(stockFor(l)?.qty??0)))
            return notify('Đơn đã thay đổi hoặc không đủ tồn khả dụng.');
        e.target.disabled=true;
        order.status=x.status=stage[1];
        order.history.push(StaffDemo.now()+' · VT04 · '+stage[0]);
        closeModal();
        if(save()){render();notify('Đã cập nhật trạng thái đơn mô phỏng.');}
    };
}
function receiveReturn(x){
    if(!x.approved||x.status!=='Đã duyệt')return;
    modal(fulfillmentDetail(x)+`<form id="return-form" class="admin-form">
        ${x.lines.map((l,i)=>`<label>Thực nhận ${escAdmin(l.sku)}<input type="number" required min="0" max="${escAdmin(l.qty)}" step="1" name="qty${i}"></label>
        <label>Tình trạng<select name="state${i}" required><option value="">Chọn</option><option>Nguyên vẹn</option><option>Hư hỏng</option><option>Không nhận</option></select></label>`).join('')}
        <label>Ghi chú<textarea name="note" maxlength="500"></textarea></label>
        <p>Nhận hàng trả mô phỏng. Tồn kho không thay đổi và khách hàng sẽ không nhận tiền hoàn.</p>
        <button class="admin-button">Xác nhận nhận hàng</button></form>`);
    const form=document.querySelector('#return-form');
    form.onsubmit=e=>{
        e.preventDefault();
        if(!form.isConnected||x.status!=='Đã duyệt'||!x.approved||!scopeRows({key:'returns'}).includes(x))return;
        const v=Object.fromEntries(new FormData(form));
        const received=x.lines.map((l,i)=>({sku:l.sku,qty:Number(v['qty'+i]),condition:v['state'+i]}));
        if(!received.some(l=>l.qty>0)||received.some((l,i)=>!Number.isSafeInteger(l.qty)||l.qty<0||l.qty>x.lines[i].qty||
            (l.qty===0)!==(l.condition==='Không nhận')))return notify('Kiểm tra số lượng và tình trạng thực nhận.');
        Object.assign(x,{received,note:v.note.trim(),status:'Đã nhận mẫu',history:[StaffDemo.now()+' · VT04 nhận hàng']});
        closeModal();
        if(save()){render();notify('Đã ghi nhận hàng trả. Tồn kho và số tiền hoàn không thay đổi.');}
    };
}
function formFields(kind){const fields={account:[['Họ tên hiển thị','name','text'],['Email','email','email'],['Vai trò dự kiến','role','role'],['Ghi chú','note','textarea']],branch:[['Tên chi nhánh','name','text'],['Địa chỉ','address','text'],['Quản lý phụ trách','manager','text']],product:[['Tên sản phẩm','name','text'],['Danh mục','category','text']],service:[['Tên dịch vụ','name','text'],['Thời lượng','duration','text'],['Giá tham khảo','price','number']],roomType:[['Tên loại phòng','name','text'],['Sức chứa','capacity','number'],['Giá tham khảo/đêm','price','number']],donation:[['Tên chương trình','name','text'],['Đơn vị tổ chức','organization','text'],['Mô tả','note','textarea']]};return fields[kind]||[]}function openCreate(kind){if(['inbound','outbound','stocktake','loss'].includes(kind))return openWarehouseDocForm(kind);const title={account:'Tài khoản nhân viên · bản nháp',branch:'Chi nhánh',product:'Sản phẩm',service:'Dịch vụ grooming',roomType:'Loại phòng',donation:'Chương trình quyên góp'}[kind]||'Bản nháp';const fields=formFields(kind).map(([label,name,type])=>{if(type==='textarea')return `<label>${escAdmin(label)}<textarea name="${name}"></textarea></label>`;if(type==='role'){const rs=[['VT02','Lễ tân'],['VT03','Chăm sóc'],['VT04','Kho'],['VT05','Quản lý chi nhánh']];return `<label>${escAdmin(label)}<select name="role" required>${rs.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>`}const num=type==='number';return `<label>${escAdmin(label)}<input name="${name}" type="${num?'number':type}" ${num?'min="1" step="1"':''} ${['name','email'].includes(name)?'required':''}></label>`}).join('');modal(`<h2>${escAdmin(title)}</h2><form id="admin-form" class="admin-form" data-kind="${escAdmin(kind)}">${fields}<div class="admin-form-actions"><button class="admin-button secondary" type="button" onclick="closeModal()">Đóng</button><button class="admin-button" type="submit">Lưu bản nháp</button></div></form>`)}
function warehouseSkus(){return scopeRows({key:'inventory'}).map(x=>({sku:x.id,title:x.title,category:x.category,physical:x.physical,reserved:x.reserved,stock:Number(x.qty)||0}))}
function docLineHtml(kind,index,selected=''){const all=warehouseSkus(),item=all.find(x=>x.sku===selected)||all[0],options=all.map(x=>`<option value="${escAdmin(x.sku)}" ${x.sku===item?.sku?'selected':''}>${escAdmin(x.sku)} · ${escAdmin(x.title)}</option>`).join(''),quantity=kind==='stocktake'?`<label>Số lượng thực tế<input data-field="actual" name="actual" type="number" min="0" step="1" value="${item?.physical??0}" required></label>`:`<label>Số lượng<input data-field="quantity" name="quantity" type="number" min="1" step="1" value="1" required></label>`,price=kind==='inbound'?`<label>Đơn giá tham khảo<input data-field="price" name="price" type="number" min="0" step="1000" value="0" required></label>`:'';return `<div class="admin-doc-line" data-doc-line><label>Sản phẩm / SKU<select data-field="sku" name="sku" required>${options}</select></label>${quantity}${price}<div class="admin-doc-line-summary"><span data-summary></span><button class="admin-button secondary small" type="button" data-remove-line aria-label="Xóa dòng ${index+1}">Xóa dòng</button></div></div>`}
function openWarehouseDocForm(kind){const titles={inbound:'Phiếu nhập kho',outbound:'Phiếu xuất kho',loss:'Hao hụt',stocktake:'Phiếu kiểm kê'};if(!warehouseSkus().length){notify('Chi nhánh này chưa có SKU.');return}const prompt=kind==='inbound'?'Nhà cung cấp / nội dung nhập':'Ghi chú';modal(`<h2>${titles[kind]}</h2><p class="admin-form-help">Phiếu kho mô phỏng. Việc lưu hoặc gửi phiếu không làm thay đổi tồn kho.</p><form id="admin-form" class="admin-form" data-kind="${kind}"><label>${kind==='loss'?'Nguyên nhân hao hụt':kind==='outbound'?'Lý do xuất':kind==='stocktake'?'Nội dung / lý do chênh lệch':'Nội dung phiếu'}<input name="title"  type="text" maxlength="120" required></label><label>${prompt}<textarea name="note" rows="2" maxlength="500" placeholder="Thông tin tham khảo (không bắt buộc)"></textarea></label><div class="admin-doc-lines-heading"><strong>Sản phẩm trong phiếu</strong><button class="admin-button secondary small" id="add-doc-line" type="button">＋ Thêm sản phẩm</button></div><label>Tìm và thêm SKU<input id="doc-search" type="search" placeholder="Tên hoặc mã"></label><div id="doc-results"></div><div id="doc-lines" class="admin-doc-lines">${docLineHtml(kind,0)}</div><div class="admin-doc-total" id="doc-total" aria-live="polite"></div><div class="admin-form-actions"><button class="admin-button secondary" type="button" onclick="closeModal()">Hủy</button><button class="admin-button" type="submit">Lưu phiếu nháp</button></div></form>`);bindDocForm(kind)}
function bindDocForm(kind){const form=document.querySelector('#admin-form'),box=document.querySelector('#doc-lines');const search=form.querySelector('#doc-search'),results=form.querySelector('#doc-results');
search.oninput=()=>{
    const q=search.value.trim().toLowerCase();
    const matches=warehouseSkus().filter(x=>(x.sku+' '+x.title).toLowerCase().includes(q));
    results.innerHTML=q?matches.map(x=>`<button class="admin-button secondary" type="button" data-add="${escAdmin(x.sku)}">${escAdmin(x.title)} · ${escAdmin(x.sku)}</button>`).join('')||'Không có SKU phù hợp.':'';
};
results.onclick=e=>{
    const sku=e.target.dataset.add;
    if(!sku)return;
    if([...box.querySelectorAll('select')].some(el=>el.value===sku))return notify('Mỗi SKU chỉ được thêm một lần.');
    box.insertAdjacentHTML('beforeend',docLineHtml(kind,box.children.length,sku));
    search.value=results.textContent='';
    syncDocForm(kind);
};
form?.addEventListener('input',()=>syncDocForm(kind));form?.addEventListener('change',()=>syncDocForm(kind));document.querySelector('#add-doc-line')?.addEventListener('click',()=>{const used=new Set([...box.querySelectorAll('[data-field="sku"]')].map(x=>x.value)),next=warehouseSkus().find(x=>!used.has(x.sku));if(!next){notify('Mỗi SKU chỉ được thêm một lần trong phiếu.');return}box.insertAdjacentHTML('beforeend',docLineHtml(kind,box.querySelectorAll('[data-doc-line]').length,next.sku));syncDocForm(kind)});box?.addEventListener('click',e=>{if(!e.target.closest('[data-remove-line]'))return;const rows=box.querySelectorAll('[data-doc-line]');if(rows.length<2){notify('Phiếu cần ít nhất một dòng.');return}e.target.closest('[data-doc-line]').remove();syncDocForm(kind)});syncDocForm(kind)}
function syncDocForm(kind){const form=document.querySelector('#admin-form');if(!form||form.dataset.kind!==kind)return;let total=0;form.querySelectorAll('[data-doc-line]').forEach(row=>{const sku=row.querySelector('[data-field="sku"]').value,stock=warehouseSkus().find(x=>x.sku===sku),qty=row.querySelector('[data-field="quantity"]'),actual=row.querySelector('[data-field="actual"]'),price=row.querySelector('[data-field="price"]'),label=row.querySelector('[data-summary]');if(qty){const n=Number(qty.value)||0;qty.max=['outbound','loss'].includes(kind)?String(stock?.stock||0):'';qty.setCustomValidity(['outbound','loss'].includes(kind)&&n>(stock?.stock||0)?'Số lượng vượt tồn khả dụng.':'');label.textContent=`Tồn khả dụng: ${stock?.stock||0}`}if(actual){
if(actual.dataset.sku!==sku){actual.value=stock.physical;actual.dataset.sku=sku}
actual.min=stock.reserved;
const delta=(Number(actual.value)||0)-stock.physical;actual.dataset.expected=String(stock.physical);label.textContent=`Tồn thực tế ${stock.physical} · Chênh lệch ${delta>=0?'+':''}${delta} · Giữ chỗ ${stock.reserved}${Number(actual.value)<stock.reserved?' · Dưới mức giữ chỗ!':''}`}if(price){const line=(Number(qty.value)||0)*(Number(price.value)||0);total+=line;label.textContent=`Tạm tính ${new Intl.NumberFormat('vi-VN').format(line)} ₫`}});document.querySelector('#doc-total').textContent=kind==='inbound'?`Tổng tham khảo ${new Intl.NumberFormat('vi-VN').format(total)} ₫ · không ghi sổ`:['outbound','loss'].includes(kind)?'Phiếu nháp không giữ chỗ hoặc trừ tồn kho.':'Chênh lệch được lưu để đối chiếu.'}
function collectDocLines(kind,form){const lines=[...form.querySelectorAll('[data-doc-line]')].map(row=>{const sku=row.querySelector('[data-field="sku"]').value,product=warehouseSkus().find(x=>x.sku===sku);if(!product)throw Error('SKU ngoài phạm vi chi nhánh.');const quantity=Number(row.querySelector('[data-field="quantity"]')?.value)||0,actual=Number(row.querySelector('[data-field="actual"]')?.value)||0,unitPrice=Number(row.querySelector('[data-field="price"]')?.value)||0;return {sku,product:product.title,category:product.category,available:product.stock,quantity:kind==='stocktake'?actual:quantity,expected:kind==='stocktake'?product.physical:null,actual:kind==='stocktake'?actual:null,variance:kind==='stocktake'?actual-product.physical:null,unitPrice,total:kind==='inbound'?quantity*unitPrice:0}});if(!lines.length||new Set(lines.map(x=>x.sku)).size!==lines.length)throw Error('Mỗi SKU cần một dòng riêng.');if(['outbound','loss'].includes(kind)&&lines.some(x=>x.quantity>x.available))throw Error('Số lượng xuất vượt tồn khả dụng.');return lines}function save(){notify('Chưa có nguồn ghi được kết nối. Bản nháp được giữ trên giao diện.');return false;try{if(ops)return saveOperations();localStorage.setItem(storageKey,JSON.stringify(db));return true}catch(err){if(ops)db=loadAdmin();const form=document.querySelector('#admin-form,#care-log-form,#stay-log-form');const message=err.message==='conflict'?'Dữ liệu đã đổi. Tải lại trước khi tiếp tục.':'Không thể lưu thay đổi. Hãy kiểm tra dung lượng trống và thử lại.';if(form){let e=form.querySelector('[data-form-error]');if(!e){e=document.createElement('p');e.dataset.formError='';e.className='admin-error';e.setAttribute('role','alert');form.prepend(e)}e.textContent=message}else adminRoot.insertAdjacentHTML('afterbegin',`<p class="admin-error" role="alert">${escAdmin(message)}</p>`);return false}}function createDraft(kind,form){const v=Object.fromEntries(new FormData(form)),id='DEMO-'+Date.now().toString().slice(-7),b=role==='VT06'?(v.branch||'CN01'):branch,status='Bản nháp demo';if(['inbound','outbound','stocktake','loss'].includes(kind)){if(!v.title.trim())return notify('Nhập nội dung hoặc lý do.');
let lines;try{lines=collectDocLines(kind,form);
if(lines.some(x=>!Number.isSafeInteger(x.quantity)||!Number.isSafeInteger(x.total)||x.quantity<(kind==='stocktake'?0:1)||x.unitPrice<0)
    || !Number.isSafeInteger(lines.reduce((s,x)=>s+x.total,0)))throw Error('Kiểm tra số lượng và giá.');
}catch(e){notify(e.message);return}const type={inbound:'Phiếu nhập',outbound:'Phiếu xuất',loss:'Hao hụt',stocktake:'Phiếu kiểm kê'}[kind];db.docs.unshift({id,branch:b,type,sku:lines.map(l=>l.sku).join(', '),quantity:lines.map(l=>l.quantity).join(', '),title:v.title.trim(),items:lines.length,lines,total:lines.reduce((sum,x)=>sum+x.total,0),date:dateVN(StaffDemo.today()),status,note:v.note.trim(),createdBy:employee})}else if(kind==='account')db.accountDrafts.unshift({id,branch:b,title:v.name,role:v.role,email:v.email,status});else if(kind==='branch')db.branchRows.unshift({id,branch:id,title:v.name,manager:v.manager,address:v.address,status});else if(kind==='product')db.products.unshift({id,branch:b,title:v.name,category:v.category,qty:0,status});else if(kind==='service')db.services.unshift({id,branch:b,title:v.name,category:'Grooming',duration:v.duration,price:Number(v.price)||0,status});else if(kind==='roomType')db.roomTypes.unshift({id,branch:b,title:v.name,capacity:v.capacity+' thú cưng',price:Number(v.price)||0,status});else if(kind==='donation')db.donations.unshift({id,branch:b,title:v.name,organization:v.organization,date:new Date().toLocaleDateString('vi-VN'),total:0,status});if(save()){closeModal();render();notify('Đã lưu bản nháp.')}}document.addEventListener('change',e=>{
    if(e.target.id==='log-date') document.querySelectorAll('#modal li[data-day]').forEach(el=>el.hidden=!!e.target.value&&e.target.value!==el.dataset.day);
});
function logTimeline(title,logs){return `<section class="admin-panel admin-log-panel"><div class="admin-doc-lines-heading"><h3>${escAdmin(title)}</h3></div>${logs.length?`<label>Lọc nhật ký theo ngày<input type="date" id="log-date"></label><ol class="admin-log-list">${logs.map(x=>`<li data-day="${escAdmin(x.day||(x.createdAt||'').split(' ')[0].split('/').reverse().join('-'))}">${x.day?escAdmin(x.day):''}<div class="admin-log-meta"><strong>${escAdmin(x.step||x.activity||'Cập nhật')}</strong><time>${fmtAdmin(x.employee,'employee')} · ${escAdmin(x.createdAt||'')}</time></div><p>${escAdmin(x.note||'Không có ghi chú')}</p>${x.condition?`<small>Tình trạng · ${escAdmin(x.condition)}</small>`:''}${x.behavior?`<small>Hành vi · ${escAdmin(x.behavior)}</small>`:''}${x.food?`<small>Thức ăn · ${escAdmin(x.food)}</small>`:''}${x.water?`<small>Nước uống · ${escAdmin(x.water)}</small>`:''}${(x.materials||[]).map(m=>`<small>${escAdmin(m)}</small>`).join('')}${/^data:image\/(jpeg|png|webp);base64,/.test(x.photo)?`<img class="admin-log-photo" src="${escAdmin(x.photo)}" alt="Ảnh nhật ký chăm sóc" loading="lazy">`:''}</li>`).join('')}</ol>`:'<p class="admin-empty">Chưa có nhật ký.</p>'}</section>`}
function docDetail(x){const lines=x.lines||[],rows=lines.map(a=>`<tr><td>${escAdmin(a.sku)}</td><td>${escAdmin(a.product)} · Khả dụng ${escAdmin(a.available)}</td><td>${escAdmin(a.quantity)}</td><td>${x.type==='Phiếu kiểm kê'?`${escAdmin(a.expected)} → ${escAdmin(a.actual)} (${a.variance>=0?'+':''}${escAdmin(a.variance)})`:x.type==='Phiếu nhập'?fmtAdmin(a.unitPrice,'price'):'—'}</td><td>${x.type==='Phiếu nhập'?fmtAdmin(a.total,'total'):'—'}</td></tr>`).join('');return `<h2>${escAdmin(x.title||x.type)}</h2><p>${fmtAdmin(x.id,'id')} · ${escAdmin(x.branch||branch)} · ${statusAdmin(x.status)}</p><p>Lập bởi ${fmtAdmin(x.createdBy,'createdBy')} · ${escAdmin(x.submittedAt||'Chưa có mốc gửi')}</p><div class="admin-profile-grid"><div class="admin-profile-field"><small>Ngày lập</small><strong>${escAdmin(x.date)}</strong></div><div class="admin-profile-field"><small>Số SKU</small><strong>${escAdmin(x.items)}</strong></div></div><div class="admin-table-wrap admin-doc-detail-table"><table class="admin-table"><thead><tr><th>SKU</th><th>Sản phẩm</th><th>Số lượng</th><th>Đơn giá / chênh lệch</th><th>Tạm tính</th></tr></thead><tbody>${rows||'<tr><td colspan="5">Phiếu này chưa có chi tiết SKU.</td></tr>'}</tbody></table></div>${x.note?`<p class="admin-form-help">${escAdmin(x.note)}</p>`:''}<p class="admin-doc-total">${x.type==='Phiếu nhập'?`Tổng tham khảo ${fmtAdmin(x.total,'total')}`:'Phiếu mô phỏng không làm thay đổi tồn kho.'}</p>${page!=='movements'&&x.status==='Bản nháp demo'?`<div class="admin-form-actions"><button id="submit-doc-modal" class="admin-button" type="button">Gửi xem xét</button></div>`:''}`}
function detail(id,m=pageMeta[page]){const x=scopeRows(m).find(z=>String(z.id)===String(id));if(!x)return;if(role==='VT04' && ['orders','returns'].includes(m.key))return ChiTiet.show(fulfillmentDetail(x,true),x.order?'Chi tiết trả hàng':'Chi tiết đơn hàng');
if(role==='VT04' && m.key==='inventory'){
    const moves=movementRows().filter(y=>y.sku===x.id);
    return ChiTiet.show(`<h2>${escAdmin(x.id)} · ${escAdmin(x.title)}</h2>${ChiTiet.fields([
        ['Thực tế',x.physical],['Giữ chỗ',x.reserved],['Khả dụng',x.qty],['Định mức',x.minimum],['Trạng thái',x.status]
    ])}
        <h3>Biến động dự kiến</h3>${moves.map(y=>`<p>${escAdmin(y.date)} · ${fmtAdmin(y.id,'id')} · ${escAdmin(y.quantity)}</p>`).join('')||'Chưa có chứng từ.'}`,'Chi tiết tồn kho');
}
if(role==='VT04'&&m.key==='docs'){ChiTiet.show(docDetail(x),x.type || 'Chi tiết phiếu kho');document.querySelector('#submit-doc-modal')?.addEventListener('click',()=>submitDoc(x.id),{once:true});return}let ids=m.key==='care'?[x.id]:m.key==='pets'?scopeRows({key:'care'}).filter(y=>y.pet===x.pet&&y.owner===x.owner).map(y=>y.id):[];let logs=ids.length?scopeRows({key:'careLogs'}).filter(y=>ids.includes(y.careId)&&y.branch===branch):[];if(m.key==='stays')logs=scopeRows({key:'stayLogs'}).filter(y=>y.stayId===x.id&&y.branch===branch);const html=`<h2>${escAdmin(x.title||x.pet||x.id)}</h2><p>${fmtAdmin(x.branch||branch||'Toàn hệ thống','branch')}</p><div class="admin-profile-grid">${Object.entries(x).filter(([k])=>m.key!=='permissions'||k!=='id').map(([k,v])=>`<div class="admin-profile-field"><small>${escAdmin(m.key==='permissions'&&k==='status'?'Chế độ':labelAdmin(k))}</small><strong>${fmtAdmin(v,k)}</strong></div>`).join('')}</div>`;ChiTiet.show(html+(['care','pets','stays'].includes(m.key)?logTimeline(m.key==='stays'?'Nhật ký lưu trú':m.key==='pets'?'Nhật ký chăm sóc liên quan':'Nhật ký chăm sóc',logs):''))}function runAction(action,id){const m=pageMeta[page],x=scopeRows(m).find(z=>String(z.id)===String(id));if(!x)return;if(action==='detail')return detail(id);if(ops&&action!==m.action)return;if(role==='VT04'&&action==='prepare')return prepareOrder(x);
if(role==='VT04'&&action==='receive')return receiveReturn(x);
if(action==='progress')return openCareUpdate(x);if(action==='stay-log')return openStayLog(x);if(action==='clean')return openRoomWorkflow(x);const title=action==='decision'?'Ghi nhận xử lý phiếu kho?':action==='prepare'?'Cập nhật tiến độ chuẩn bị đơn?':'Cập nhật trạng thái?';modal(`<h2>${title}</h2><p>Thao tác mô phỏng này không làm thay đổi tồn kho.</p><div class="admin-form-actions"><button class="admin-button secondary" onclick="closeModal()">Quay lại</button><button id="admin-confirm" class="admin-button">Ghi nhận</button></div>`);document.querySelector('#admin-confirm').addEventListener('click',()=>{if(action==='prepare')x.status='Đang chuẩn bị (demo)';else if(action==='decision')x.status='Đã chọn xử lý trong demo';closeModal();if(save()){render();notify('Đã ghi nhận lựa chọn. Tồn kho không thay đổi.')}},{once:true})}
function roomChoices(x){if(role==='VT03' && x.status==='Sẵn sàng')return [];if(x.pet&&x.pet!=='Trống')return [];return ({'Sẵn sàng':['Chờ vệ sinh'],'Chờ vệ sinh':['Đang vệ sinh'],'Đang vệ sinh':['Sẵn sàng']})[x.status]||[]}
function roomActionLabel(x){if(role==='VT03'&&x.status==='Sẵn sàng')return 'Đã vệ sinh';return ({'Sẵn sàng':'Đánh dấu chờ vệ sinh','Chờ vệ sinh':'Bắt đầu vệ sinh','Đang vệ sinh':'Hoàn tất vệ sinh'})[x.status]||'Cập nhật vệ sinh'}
function openRoomWorkflow(x){const choices=roomChoices(x);if(!choices.length){notify(x.pet&&x.pet!=='Trống'?'Phòng có thú cưng, không thể cập nhật vệ sinh.':'Trạng thái phòng hiện không cho phép thay đổi.');return}modal(`<h2>${roomActionLabel(x)}</h2><p>${escAdmin(x.title||x.id)}</p><label class="admin-form-label">Trạng thái tiếp theo<select id="room-next">${choices.map(y=>`<option>${escAdmin(y)}</option>`)}</select></label><label class="admin-form-label">Ghi chú vệ sinh<textarea class="staff-modal-textarea" id="clean-note" maxlength="300"></textarea></label><div class="admin-form-actions"><button class="admin-button secondary" onclick="closeModal()">Hủy</button><button id="room-save" class="admin-button">Lưu trạng thái</button></div>`);document.querySelector('#room-save')?.addEventListener('click',()=>{const latest=scopeRows(pageMeta[page]).find(y=>y.id===x.id);if(!latest||!roomChoices(latest).length){closeModal();notify('Trạng thái phòng đã thay đổi.');return}const next=document.querySelector('#room-next').value;
if(!roomChoices(latest).includes(next))return notify('Bước không hợp lệ.');
latest.status=next;
if(role==='VT03'){
    const history=[...(latest.cleanHistory||[]),StaffDemo.now()+' · '+employee+' · '+next+' · '+document.querySelector('#clean-note').value.trim()];
    db.cleaning[x.id]={status:next,cleanHistory:history};
    latest.cleanHistory=history;
    const previous=db.shared.appointments.find(a=>a.room===x.id&&a.receptionStatus==='Đã bàn giao');
    if(previous)previous.roomStatus=next;
}if(save()){closeModal();render();notify('Đã cập nhật trạng thái phòng.')}},{once:true})}
function careChoices(x){
    if(role!=='VT03'||!x||x.employee!==employee||x.branch!==branch||!x.intake)return [];
    if(x.status==='Chờ thực hiện')return ['Đang thực hiện'];
    return x.status==='Đang thực hiện'?['Đang thực hiện','Hoàn thành']:[];
}
function activeStay(x) {
    const now=StaffDemo.now();
    return !!employee && x.employee===employee && x.branch===branch && x.status==='Đang lưu trú'
        && now>=x.checkin && now<=x.checkout
        && db.rooms.some(r=>r.id===x.room && r.booking===x.booking && r.pet===x.pet);
}
function addMaterial(){
    const options=scopeRows({key:'inventory'}).filter(y=>['SKU-045','SKU-046'].includes(y.id));
    document.querySelector('#materials').insertAdjacentHTML('beforeend',`<div class="admin-doc-line">
        <label>Vật tư<select name="material">${options.map(y=>`<option value="${escAdmin(y.id)}">${escAdmin(y.title)} (${y.id==='SKU-046'?'ml':'cái'})</option>`).join('')}</select></label>
        <label>Số lượng<input required type="number" min="0.01" step="0.01" name="used"></label>
        <label>Ghi chú<input name="usage" maxlength="100"></label>
        <button type="button" class="admin-button secondary" onclick="this.parentElement.remove()">Xóa</button></div>`);
}
function materials(form){
    return [...form.querySelectorAll('#materials .admin-doc-line')].map(el=>{
        const sku=el.querySelector('select').value, n=Number(el.querySelector('[name=used]').value);
        const x=scopeRows({key:'inventory'}).find(y=>y.id===sku);
        if(!x||!['SKU-045','SKU-046'].includes(sku)||!Number.isFinite(n)||n<=0||(sku==='SKU-045'&&!Number.isInteger(n))) throw Error('Kiểm tra vật tư và số lượng.');
        return x.title+' · '+n+(sku==='SKU-046'?' ml':' cái')+' · '+el.querySelector('[name=usage]').value.trim();
    });
}
function openCareUpdate(x){if(!careChoices(x).length)return;const options=carePage?['Đang thực hiện']:careChoices(x),steps=['Chuẩn bị','Tắm / vệ sinh','Cắt tỉa / chăm sóc','Kiểm tra sau dịch vụ','Bàn giao cho lễ tân'];modal(`<h2>Nhật ký chăm sóc · ${escAdmin(x.id)}</h2><p>${escAdmin(x.pet)} · ${escAdmin(x.service)} · ${escAdmin(x.status)}</p><form id="care-log-form" class="admin-form" data-id="${escAdmin(x.id)}"><label>Bước chăm sóc<select name="step">${steps.map(y=>`<option>${escAdmin(y)}</option>`)}</select></label>${carePage?'<input type="hidden" name="status" value="Đang thực hiện">':`<label>Trạng thái tiếp theo<select name="status">${options.map(y=>`<option>${escAdmin(y)}</option>`).join('')}</select></label>`}<label>Tình trạng<input name="condition" maxlength="120"></label><label>Hành vi / hợp tác<input name="behavior" maxlength="120"></label><div class="admin-care-observations"><label>Thức ăn<input name="food" maxlength="120"></label><label>Nước uống<input name="water" maxlength="120"></label></div><label>Ghi chú<textarea name="note" rows="3" required minlength="5" maxlength="1000"></textarea></label><div class="admin-doc-lines" id="materials"></div><button type="button" class="admin-button secondary" id="add-material">Thêm vật tư · không trừ kho</button><label>Ảnh đính kèm<input id="care-photo" type="file" accept="image/*"><small>Dung lượng tối đa 8 MB.</small></label><div id="care-photo-preview" class="admin-photo-preview" aria-live="polite"></div><div class="admin-form-actions"><button class="admin-button secondary" type="button" onclick="closeModal()">Hủy</button><button class="admin-button" type="submit">Lưu nhật ký</button></div></form>`);bindPhoto('care-photo','care-photo-preview');document.querySelector('#add-material').onclick=addMaterial}
function openStayLog(x){if(!activeStay(x))return notify("Ngoài kỳ lưu trú.");modal(`<h2>Nhật ký lưu trú · ${escAdmin(x.id)}</h2><p>${escAdmin(x.pet)} · phòng ${escAdmin(x.room)}. Không thay đổi trạng thái nhận/trả.</p><form id="stay-log-form" class="admin-form" data-id="${escAdmin(x.id)}"><label>Ngày ghi nhận<input type="date" name="day" required min="${escAdmin(x.checkin.slice(0,10))}" max="${StaffDemo.today()}" value="${StaffDemo.today()}"></label><label>Hoạt động<select name="activity"><option>Cho ăn</option><option>Uống nước</option><option>Vệ sinh phòng</option><option>Theo dõi sức khỏe</option><option>Vận động</option><option>Khác</option></select></label><label>Tình trạng<input name="condition" maxlength="120"></label><label>Thức ăn<input name="food" maxlength="120"></label><label>Nước uống<input name="water" maxlength="120"></label><label>Ghi chú<textarea name="note" rows="3" required minlength="5" maxlength="1000"></textarea></label><label>Ảnh đính kèm<input id="stay-photo" type="file" accept="image/*"></label><div id="stay-photo-preview" class="admin-photo-preview" aria-live="polite"></div><div class="admin-form-actions"><button class="admin-button secondary" type="button" onclick="closeModal()">Hủy</button><button class="admin-button" type="submit">Lưu nhật ký</button></div></form>`);bindPhoto('stay-photo','stay-photo-preview')}
function bindPhoto(id,preview){document.getElementById(id)?.addEventListener('change',e=>{const f=e.target.files?.[0],node=document.getElementById(preview);if(!f){node.replaceChildren();return}if(!f.type.startsWith('image/')||f.size>8*1024*1024){e.target.value='';node.textContent='Chọn ảnh hợp lệ có dung lượng dưới 8 MB.';return}node.textContent=`Đã chọn ${f.name}. Ảnh sẽ được nén trước khi lưu.`})}
async function photoData(file){if(!file)return null;if(!file.type.startsWith('image/')||file.size>8*1024*1024)throw Error('Ảnh không hợp lệ hoặc vượt quá 8 MB.');const bitmap=await createImageBitmap(file),scale=Math.min(1,800/bitmap.width,800/bitmap.height),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.7));if(!blob)throw Error('Không thể xử lý ảnh.');return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Không thể đọc ảnh.'));r.readAsDataURL(blob)})}
async function submitCareLog(form,stay=false){const key=stay?'stays':'care',row=scopeRows({key}).find(x=>x.id===form.dataset.id);if(!form.isConnected||form.querySelector('[type=submit]').disabled)return;if(!row){notify('Bản ghi không còn trong phạm vi.');return}const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent='Đang lưu…';try{const v=Object.fromEntries(new FormData(form)),photo=await photoData(form.querySelector('input[type=file]')?.files?.[0]);if(!form.isConnected)return;
if(v.note.trim().length<5)throw Error('Nhập ít nhất 5 ký tự ghi chú.');
if(stay && (!activeStay(row)||!v.day||v.day<row.checkin.slice(0,10)||v.day>StaffDemo.today()))throw Error('Ngoài kỳ lưu trú.');
let entry;
if(stay)entry={day:v.day,id:'LTLOG-'+Date.now(),stayId:row.id,branch,employee,pet:row.pet,activity:v.activity,condition:v.condition.trim(),food:v.food.trim(),water:v.water.trim(),note:v.note.trim(),photo,createdAt:StaffDemo.now()};else{const latest=scopeRows({key:'care'}).find(x=>x.id===row.id);if(!latest||!careChoices(latest).includes(v.status))throw Error('Trạng thái công việc đã đổi, vui lòng kiểm tra lại.');entry={materials:materials(form),day:StaffDemo.today(),id:'CS-'+Date.now(),careId:row.id,branch,employee,pet:row.pet,step:v.step,status:v.status,condition:v.condition.trim(),behavior:v.behavior.trim(),food:v.food.trim(),water:v.water.trim(),note:v.note.trim(),photo,createdAt:StaffDemo.now()};latest.start ||= StaffDemo.now();
if(v.status==='Hoàn thành')latest.finish=StaffDemo.now();
latest.status=v.status}
recordCareLog(row,entry,stay);
if(save()){closeModal();render();notify(stay?'Đã lưu nhật ký lưu trú.':'Đã lưu nhật ký chăm sóc.')}}catch(e){notify(e.message||'Không thể lưu. Dữ liệu vẫn còn trong biểu mẫu.')}finally{if(button.isConnected){button.disabled=false;button.textContent='Lưu nhật ký'}}}
function submitDoc(id){
if(role!=='VT04'||!pageMeta[page]?.create||pageMeta[page].key!=='docs')return;
const x=scopeRows(pageMeta[page]).find(y=>y.id===id);if(!x||x.status!=='Bản nháp demo'){closeModal();notify('Phiếu không còn ở trạng thái bản nháp.');return}if(!x.lines?.length || x.lines.some(l=>{
    const sku=warehouseSkus().find(y=>y.sku===l.sku);
    return !sku||!Number.isSafeInteger(l.quantity)||l.quantity<(page==='stocktake'?0:1)||
        (page==='outbound'&&l.quantity>sku.stock)||(page==='stocktake'&&(l.quantity<sku.reserved||l.expected!==sku.physical));
}))return notify('Kiểm tra tồn khả dụng và lượng giữ chỗ trước khi gửi.');
x.status='Chờ xem xét demo';x.submittedAt=new Date().toLocaleString('vi-VN');if(save()){closeModal();render();notify('Phiếu đã chuyển sang chờ xem xét. Tồn kho không đổi.')}}function drawRows(){const m=pageMeta[page],tbody=document.querySelector('#admin-body');if(!m||!tbody)return;const rows=getRows(m);tbody.closest('.admin-table-wrap').scrollTop=0;tbody.innerHTML=rows.map(x=>{const actions=[`<button class="admin-button secondary small" data-action="detail" data-id="${escAdmin(x.id)}">Chi tiết</button>`];if(role==='VT04'&&m.key==='docs'&&!m.movement&&x.status==='Bản nháp demo')actions.push(`<button class="admin-button small" data-action="submit-doc" data-id="${escAdmin(x.id)}">Gửi xem xét</button>`);else if(m.action && (m.action!=='prepare'||stages[x.status]) && (m.action!=='receive'||x.approved&&x.status==='Đã duyệt') && (m.action!=='progress'||careChoices(x).length) && (m.action!=='stay-log'||activeStay(x)))actions.push(`<button class="admin-button small" data-action="${m.action}" data-id="${escAdmin(x.id)}">${m.action==='decision'?'Xem xét':m.action==='clean'?roomActionLabel(x):m.action==='stay-log'?'Ghi nhật ký':m.action==='prepare'?stages[x.status][0]:m.action==='receive'?'Nhận hàng':'Cập nhật tiến độ'}</button>`);return `<tr>${m.cols.map(([,k],i)=>`<td class="${i?'':'primary-cell'}">${role==='VT04'?warehouseCell(x,k):k==='status'?statusAdmin(x[k]):fmtAdmin(x[k],k)}</td>`).join('')}<td><div class="admin-row-actions">${actions.join('')}</div></td></tr>`}).join('');tbody.querySelectorAll('tr').forEach(tr=>tr.querySelectorAll('td').forEach((td,i)=>td.dataset.label=i<m.cols.length?labelAdmin(m.cols[i][0]):'Thao tác'));document.querySelector('#admin-empty').hidden=rows.length>0;document.querySelector('.admin-table').hidden=!rows.length;}function filterRoomCards(){if(page!=='rooms')return false;const q=filters.q.trim().toLocaleLowerCase('vi'),cards=[...adminRoot.querySelectorAll('.admin-room-card')];let count=0;cards.forEach(card=>{const show=(!q||card.textContent.toLocaleLowerCase('vi').includes(q))&&(!filters.status||card.dataset.status===filters.status);card.hidden=!show;if(show)count++});const empty=adminRoot.querySelector('#room-empty');if(empty)empty.hidden=count>0;return true}
adminRoot.addEventListener('input',e=>{if(e.target.id==='admin-search'){filters.q=e.target.value;if(!filterRoomCards())drawRows()}});adminRoot.addEventListener('change',e=>{if(e.target.id==='admin-status'){filters.status=e.target.value;if(!filterRoomCards())drawRows()}if(e.target.id==='move-type'){filters.type=e.target.value;drawRows()}if(e.target.id==='admin-date'){filters.date=e.target.value;drawRows()}if(e.target.id==='admin-branch'){filters.branch=e.target.value;drawRows()}});adminRoot.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action;if((a==='create'||a==='empty-create')&&pageMeta[page]?.create)return openCreate(pageMeta[page].create);if(a==='submit-doc'&&role==='VT04'&&pageMeta[page]?.create)return submitDoc(b.dataset.id);if(a==='clear-filters'){filters={q:'',status:'',branch:'',date:''};for(const id of ['admin-search','admin-status','admin-date','admin-branch','move-type']){const el=adminRoot.querySelector('#'+id);if(el)el.value=''}if(page==='rooms'){filterRoomCards();return}return drawRows()}if(a==='clear-room-filters'){filters.q='';filters.status='';const search=adminRoot.querySelector('#admin-search'),status=adminRoot.querySelector('#admin-status');if(search)search.value='';if(status)status.value='';return filterRoomCards()}runAction(a,b.dataset.id)});document.addEventListener('submit',async e=>{const f=e.target;if(!['admin-form','care-log-form','stay-log-form'].includes(f.id))return;e.preventDefault();if(!f.reportValidity())return;if(ops && (f.id==='admin-form'?role!=='VT04'||pageMeta[page]?.create!==f.dataset.kind:role!=='VT03'))return;if(f.id==='admin-form')createDraft(f.dataset.kind,f);else await submitCareLog(f,f.id==='stay-log-form')});
async function adminLogout(){if(admin.preview)return;const b=document.querySelector('#staff-logout');if(b)b.disabled=true;try{await P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'});location.assign(P.url('trang-chu'))}catch(e){notify(e.message||'Không thể đăng xuất.');if(b)b.disabled=false}}document.querySelector('#staff-logout')?.addEventListener('click',adminLogout);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(['VT03','VT04'].includes(role)&&document.querySelector('.desktop-app')&&document.querySelector('.desktop-app dialog[open],.desktop-popover:not([hidden]),#staff-sidebar.is-open'))return;e.stopImmediatePropagation();closeModal();}},true);
function scopeRows(m){let a=[...(db[m.key]||[])];
if(role==='VT03'&&!employee)return [];
if(role==='VT03' && m.key==='pets')a=a.filter(x=>[...db.care,...db.stays].some(y=>y.branch===branch&&y.employee===employee&&y.owner===x.owner&&y.pet===x.pet));if(m.type)a=a.filter(x=>x.type===m.type);if(role==='VT03'&&['care','careLogs','stayLogs'].includes(m.key))a=a.filter(x=>x.employee===employee);if(ops) a=a.filter(x=>branch && x.branch===branch);
if(role==='VT03'&&m.key==='stays') a=a.filter(x=>x.employee===employee);
if(role!=='VT06')a=a.filter(x=>!x.branch||x.branch===branch);if(role==='VT06'&&filters.branch)a=a.filter(x=>!x.branch||x.branch===filters.branch);return a}
function movementRows(){return scopeRows({key:'docs'}).filter(x=>Array.isArray(x.lines)&&x.lines.length).flatMap(x=>x.lines.map(line=>({id:x.id,sourceId:x.id,createdAt:x.createdAt,createdBy:x.createdBy,sku:line.sku,title:x.title,product:line.product,movement:x.status==='Đã xác nhận'?x.type+' · đã xác nhận':x.type==='Phiếu kiểm kê'?'Kiểm kê · chênh lệch dự kiến':`${x.type} · số lượng dự kiến`,quantity:x.type==='Phiếu kiểm kê'?line.variance:['Phiếu xuất','Hao hụt'].includes(x.type)?-line.quantity:line.quantity,date:x.date,status:x.status,branch:x.branch,type:x.type,items:x.items,lines:x.lines,total:x.total,note:x.note,reference:x.id}))) }function getRows(m){let q=filters.q.trim().toLocaleLowerCase('vi'),a=m.movement?movementRows():scopeRows(m),day=filters.date?filters.date.split('-').reverse().join('/'):'',dateOk=x=>!day||(page==='stays'?x.checkin.slice(0,10)<=filters.date&&x.checkout.slice(0,10)>=filters.date:String(x.date||x.id||'').includes(day));if(role==='VT04')a.sort((x,y)=>P.compareTasks(warehouseTask(x),warehouseTask(y)));
return a.filter(x=>(!q||(ops?JSON.stringify(Object.values(x)):Object.values(x).join(' ')).toLocaleLowerCase('vi').includes(q))&&(!filters.status||x.status===filters.status)&&(!filters.type||x.type===filters.type)&&dateOk(x))}
function escAdmin(v){return String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function labelAdmin(k){return ({booking:'Mã lịch',request:'Yêu cầu',intake:'Tiếp nhận',start:'Bắt đầu',finish:'Kết thúc',cleanHistory:'Nhật ký vệ sinh',physical:'Tồn thực tế',reserved:'Giữ chỗ',minimum:'Định mức',id:'Mã',sourceId:'Mã chứng từ',branch:'Chi nhánh',owner:'Chủ nuôi',breed:'Giống',employee:'Nhân viên',status:'Trạng thái',sku:'SKU',movement:'Biến động dự kiến',quantity:'Số lượng',qty:'Tồn khả dụng',price:'Đơn giá',total:'Tổng tiền',note:'Ghi chú',date:'Ngày',checkin:'Ngày nhận',checkout:'Ngày dự kiến trả',phone:'Điện thoại',email:'Email',role:'Vai trò',title:'Tên',product:'Sản phẩm',category:'Danh mục',items:'Số mặt hàng',capacity:'Sức chứa',destination:'Chi nhánh nhận',manager:'Quản lý',address:'Địa chỉ',customer:'Khách hàng',pet:'Thú cưng',service:'Dịch vụ',time:'Thời gian',reason:'Lý do',amount:'Số tiền tham khảo',revenue:'Doanh thu',orders:'Số đơn',bookings:'Số lịch',occupancy:'Công suất',visits:'Lượt ghé',organization:'Đơn vị tổ chức',duration:'Thời lượng',scope:'Phạm vi công việc',room:'Phòng',type:'Loại phiếu',weight:'Cân nặng (kg)',name:'Tên thú cưng',ownerId:'Mã chủ nuôi',species:'Loài',age:'Tuổi',pets:'Thú cưng'})[k]||k}
// Đổi nhãn khi hiển thị, giữ mã gốc cho bộ lọc, phân công và thao tác trên phiếu.
function fmtAdmin(v,k){
    if(['revenue','total','price','amount'].includes(k))
        return new Intl.NumberFormat('vi-VN').format(Number(v)||0)+' ₫';
    if(k==='status'){
        switch(v){
            case 'Chờ xem xét demo': return 'Chờ xem xét';
            case 'Bản nháp demo': return 'Bản nháp';
            case 'Đã nhận mẫu': return 'Đã nhận hàng';
            case 'Đang chuẩn bị (demo)': return 'Đang chuẩn bị';
            case 'Đã chọn xử lý trong demo': return 'Đã ghi nhận xử lý';
            case 'Ma trận giao diện': return 'Chỉ xem';
        }
    }
    if(k==='role'){
        const code=String(v).split(' · ')[0];
        return escAdmin(seed.permissions.find(item=>item.id===code)?.title||v);
    }
    if(role==='VT03' && k==='employee' && employee && v===employee)return escAdmin(source.initial.profile.name);
    if(['createdBy','employee'].includes(k)&&['PREVIEW-NV','NV-DEMO'].includes(v))
        return escAdmin(k==='createdBy'?'Lê Hà My':'Trần Quốc Bảo');
    if((k==='id'||k==='branch')&&/^DEMO-\d+$/.test(v))return escAdmin(v.slice(5));
    if(k==='cleanHistory'&&Array.isArray(v))
        return v.map(line=>escAdmin(line.replace(/ · (PREVIEW-NV|NV-DEMO) · /,' · Trần Quốc Bảo · '))).join('<br>');
    if(k==='note'&&v==='Mẫu chi nhánh khác')return 'Chi nhánh Phú Nhuận';
    if(ops&&['address','request','note'].includes(k))return escAdmin(StaffDemo.displayText(v));
    return escAdmin(v);
}
function statusAdmin(v){let s=String(v||'').toLowerCase(),c=ops && s.startsWith('đang')?'info':s.includes('đủ')||s.includes('hoạt động')||s.includes('sẵn sàng')?'good':s.includes('chờ')||s.includes('demo')||s.includes('đang')||s.includes('sắp hết')?'warn':s.includes('hủy')||s.includes('ngừng')?'bad':'';return `<span class="admin-status ${c}">${fmtAdmin(v,'status')}</span>`}
function adminPageActions(action){return action ? '<div class="admin-page-heading">'+action+'</div>' : ''}

// VT03 · Mỗi thẻ tham chiếu bản ghi đã lọc theo chi nhánh và nhân viên.
const carePage = role==='VT03' && ['assignments','dashboard','rooms'].includes(page);
const cleaningPage = page==='rooms';
const careLabels = cleaningPage
    ? ['Tất cả','Chưa vệ sinh','Đang vệ sinh','Đã hoàn thành']
    : ['Tất cả','Chưa thực hiện','Đang thực hiện','Đã hoàn thành'];
let careFilter=0, careSearch='';

function careTime(value){
    if(!value)return '—';
    if(!/^\d{4}-\d\d-\d\d/.test(value))return value;
    return [value.slice(11,16),dateVN(value)].filter(Boolean).join(' · ');
}
function careStamp(day,time){
    return /^\d\d:\d\d/.test(time) ? day+' '+time : time;
}
function careJobs(cleaningPage = page==='rooms'){
    const jobs=[];
    if(cleaningPage){
        for(const row of scopeRows({key:'rooms'})){
            const job=cleaningJob(row);
            if(job)jobs.push(job);
        }
    }else{
        const logs=scopeRows({key:'careLogs'}), stayLogs=scopeRows({key:'stayLogs'});
        for(const row of scopeRows({key:'care'})){
            const entries=logs.filter(l=>l.careId===row.id);
            const day=row.date.includes('/')?row.date.split('/').reverse().join('-'):row.date;
            const state={'Chờ thực hiện':1,'Đang thực hiện':2,'Hoàn thành':3}[row.status];
            if(!state)continue;
            const done=entries.find(l=>l.status==='Hoàn thành');
            jobs.push({row,state,entries,day,at:careStamp(day,row.time)||day,start:careStamp(day,row.start),
                finish:careStamp(day,row.finish)||done?.createdAt,service:row.service});
        }
        for(const row of scopeRows({key:'stays'})){
            const entries=stayLogs.filter(l=>l.stayId===row.id);
            // Mỗi ngày có nhật ký là một công việc. Không tự tạo việc cho ngày trống trong quá khứ.
            const days=new Set(entries.map(l=>l.day).filter(Boolean));
            const closed=row.status==='Đã trả phòng';
            if(!closed && activeStay(row))days.add(StaffDemo.today());
            if(!days.size)days.add((closed?row.checkout:row.checkin||row.checkout)?.slice(0,10)||'');
            for(const day of days){
                const daily=entries.filter(l=>l.day===day);
                const started=daily.find(l=>l.status==='Đang thực hiện');
                const done=daily.find(l=>l.status==='Hoàn thành');
                const legacy=!started && daily.length ? daily[0] : null;
                const state=closed||done||legacy ? 3 : started ? 2 : 1;
                const at=day===row.checkin?.slice(0,10) ? row.checkin : day;
                jobs.push({row,state,day,at,entries:daily,start:started?.createdAt,
                    finish:done?.createdAt||legacy?.createdAt||(closed?row.checkout:null),
                    service:'Chăm sóc lưu trú · '+row.room});
            }
        }
    }
    // StaffDemo.now() có độ chính xác đến phút. Mã nhật ký dùng mili giây.
    const sortTime=j=>j.state===3 ? j.finish||j.at||'' : j.at||'9999';
    const sequence=j=>{
        const id=j.entries?.find(l=>l.status==='Hoàn thành')?.id;
        return Number(id?.match(/-(\d{13})$/)?.[1]||0);
    };
    const now=StaffDemo.now();
    const priority=job=>job.state===3?4:job.state===2?1:
        !cleaningPage && job.at && job.at<(job.at.length===10?now.slice(0,10):now)?0:2;
    return jobs.sort((a,b)=>priority(a)-priority(b) ||
        (a.state===3?-1:1)*sortTime(a).localeCompare(sortTime(b)) ||
        (a.state===3 && sequence(b)-sequence(a)) || a.row.id.localeCompare(b.row.id));
}

function cleaningJob(row){
    const state={'Chờ vệ sinh':1,'Đang vệ sinh':2,'Sẵn sàng':3}[row.status];
    if(!state || (row.pet&&row.pet!=='Trống'))return;
    const history=(row.cleanHistory||[]).filter(Boolean).map(line=>{
        const [at,by,status,...notes]=line.split(' · ');
        return {at,by,status,note:notes.join(' · ')};
    });
    const latest=history.at(-1);
    const actor=row.employee||(state!==1&&latest?.by);
    if(!employee || actor!==employee)return;
    if(state===2&&!actor&&row.cleanHistory?.length)return;
    if(state===3&&!row.finish&&latest?.status!=='Sẵn sàng')return;
    const bookings=db.shared.appointments.filter(x=>x.room===row.id);
    if(bookings.some(x=>x.receptionStatus==='Đã tiếp nhận'||x.roomStatus==='Đang sử dụng'))return;
    const previous=bookings.filter(x=>x.receptionStatus==='Đã bàn giao')
        .sort((a,b)=>(b.checkOut||b.handedOverAt||'').localeCompare(a.checkOut||a.handedOverAt||''))[0];
    if(previous?.roomStatus && previous.roomStatus!==row.status && state!==3)return;
    const at=previous?.checkOut||previous?.handedOverAt||row.checkout;
    const start=state!==1 ? row.start||history.findLast(x=>x.status==='Đang vệ sinh')?.at : '';
    const finish=state===3 ? row.finish||latest?.at : '';
    const service=row.type||(row.title!==row.id && row.title?.replace(/\s+\d+$/,''))||'Chưa cập nhật';
    return {row,state,at,previous,actor,start,finish,history,service};
}

function careInfo(job){
    const {row}=job;
    const booking=db.shared.appointments.find(x=>x.id===row.booking);
    const pet=booking ? db.shared.pets.find(p=>p.id===booking.petId) :
        scopeRows({key:'pets'}).find(p=>p.pet===row.pet&&p.owner===row.owner);
    const customer=booking && db.shared.customers.find(c=>c.id===booking.customerId);
    return {pet:pet||{},customer,booking};
}
function carePortrait(job){
    if(cleaningPage)return `<span class="care-portrait">${icon('home')}</span>`;
    const {pet}=careInfo(job);
    const photo=pet.photo||pet.img||job.entries.find(l=>l.photo)?.photo;
    const image=photo&&/^(tainguyen\/images\/|data:image\/(jpeg|png|webp);base64,)/.test(photo);
    const kind=(pet.species||pet.breed||'').includes('Mèo')?'cat':'dog';
    return `<img class="care-portrait" alt="${image?escAdmin(job.row.pet):'Hình minh họa thú cưng'}"
        src="${image?escAdmin(photo):'tainguyen/images/logo/'+kind+'.svg'}">`;
}
function careBadge(state){
    return `<span class="admin-status ${['','warn','info','good'][state]}">${careLabels[state]}</span>`;
}
function careSchedule(job){
    if(cleaningPage)return job.at?'Trả phòng '+careTime(job.at):'Chưa có giờ trả phòng';
    return job.at?.length===10 ? 'Trong ngày · '+dateVN(job.at) : careTime(job.at);
}
function careBoard(){
    const jobs=careJobs();
    const query=careSearch.trim().toLocaleLowerCase('vi');
    const columns=cleaningPage?['Phòng','Loại phòng','Thời gian','Trạng thái','Thao tác']
        : ['Khách hàng','Thú cưng','Dịch vụ','Thời gian','Trạng thái','Thao tác'];
    const rows=jobs.filter(job=>(!careFilter||job.state===careFilter) &&
        [job.row.id,job.row.booking,job.row.owner,job.row.pet,job.row.title,job.service].join(' ').toLocaleLowerCase('vi').includes(query))
        .map(job=>{
            const {row,state,day}=job;
            const title=cleaningPage?row.title:row.pet;
            return `<tr>${cleaningPage?'':`<td>${escAdmin(row.owner)}</td>`}
                <td><strong>${escAdmin(title)}</strong><small>${P.tableCode(row.booking||row.id)}</small></td>
                <td>${escAdmin(job.service)}</td>
                <td>${escAdmin(careSchedule(job))}${row.scheduled?' · Chờ tiếp nhận':''}</td>
                <td>${careBadge(state)}</td>
                <td><button type="button" class="admin-button secondary small" data-care-id="${escAdmin(row.id)}" data-day="${escAdmin(day||'')}">Xem chi tiết</button></td>
            </tr>`;
        }).join('');
    return `<section class="admin-panel care-list">
        <form class="admin-toolbar admin-filters" id="care-list-filter">
            <label class="admin-search"><input type="search" name="q" aria-label="Tìm công việc" placeholder="Mã lịch, tên khách hoặc thú cưng" value="${escAdmin(careSearch)}"></label>
            <select name="status" aria-label="Trạng thái">${careLabels.map((label,i)=>
                `<option value="${i}" ${i===careFilter?'selected':''}>${label}</option>`).join('')}</select>
            <button type="submit" class="admin-button">Tìm</button>
        </form>
        ${rows?`<div class="admin-table-wrap"><table class="admin-table"><thead><tr>${columns.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`
            : '<p class="service-empty">Không có công việc phù hợp.</p>'}
    </section>`;
}

function careFields(fields){
    return `<dl class="care-fields">${fields.map(([name,value])=>
        `<div><dt>${name}</dt><dd>${escAdmin(StaffDemo.displayText(value??'')||'Chưa cập nhật')}</dd></div>`).join('')}</dl>`;
}
function careServiceText(row,pet,booking){
    const title=row.service||booking?.service||'Chưa cập nhật';
    if(row.room||!admin.preview)return title;
    const norms=db.dinh_muc_vat_tu_dv.filter(n=>n.Ma_DV===row.Ma_DV && n.Loai_TC===pet.Loai_TC &&
        Number.isFinite(pet.weight) && pet.weight>=n.Can_Nang_Tu && pet.weight<n.Can_Nang_Den);
    const items=norms.map(n=>[n.Ma_SKU,n.Luong_Tieu_Hao,n.Don_Vi_Tinh].join(' '));
    return title+' · Định mức mẫu: '+(items.join(', ')||'Chưa có dữ liệu');
}
function careBody(job,editable){
    const {row,entries,service,start,finish}=job;
    if(cleaningPage){
        return careFields([
            ['Mã phòng',row.id],['Loại phòng',service],['Sức chứa',row.capacity],['Chi nhánh',admin.branchName],
            ['Trả phòng',careTime(job.at)],['Nhân viên phụ trách',job.actor?source.initial.profile.name:'Chưa phân công'],
            ['Bắt đầu',careTime(start)],['Hoàn thành',careTime(finish)],
            ['Yêu cầu vệ sinh',row.request||job.previous?.cleaningRequest||'Vệ sinh phòng sau khi trả'],
            ['Ghi chú',[row.note,...job.history.map(x=>x.note)].filter(Boolean).join(' · ')||'Không có']
        ])+(job.state===2||row.proofKey?proofPanel(job.state===2&&editable):'')+(editable?`<label class="admin-form-label">Ghi chú vệ sinh (nếu có)
            <textarea id="clean-note" rows="2" maxlength="300"></textarea></label>`:'');
    }
    const {pet,customer,booking}=careInfo(job);
    const note=[row.intake==='Đã tiếp nhận'?'':row.intake, row.request].filter(Boolean).map(StaffDemo.displayText).join(' · ');
    const staff=source.initial.profile.name;
    return careFields([
        ['Mã công việc',row.id],['Mã lịch đặt',row.booking||row.id],
        ['Dịch vụ đã đặt',careServiceText(row,pet,booking)],['Thời gian thực hiện',careSchedule(job)],
        ['Nhân viên phụ trách',staff],['Chi nhánh',admin.branchName],
        ['Bắt đầu',careTime(start)],['Hoàn thành',careTime(finish)],
        ...(row.room?[[row.scheduled?'Dự kiến nhận phòng':'Nhận phòng',careTime(row.checkin)],[row.status==='Đã trả phòng'?'Trả phòng':'Dự kiến trả phòng',careTime(row.checkout)]]:[])
    ])+`<h3>Thông tin thú cưng</h3>`+careFields([
        ['Mã thú cưng',pet.id],['Giống',pet.breed||row.breed],['Tuổi',pet.age],['Giới tính',pet.gender||pet.sex],
        ['Khách hàng',row.owner],['Điện thoại',row.scheduled?'Có sau khi tiếp nhận':customer?.phone||pet.phone],
        ['Lưu ý sức khỏe',pet.healthNote||pet.note||'Chưa ghi nhận'],['Yêu cầu đặc biệt',note||'Không có']
    ])+(entries.length?logTimeline(row.room?'Nhật ký lưu trú':'Nhật ký chăm sóc',entries):'')+
    (editable&&job.state===2?`<button type="button" id="care-add-log" class="admin-button secondary">
        ${row.room?'Ghi nhật ký lưu trú':'Ghi nhật ký, vật tư và ảnh'}</button>`:'');
}
function nextCareAction(job){
    const {row,state,day}=job;
    if(state===3||row.scheduled)return;
    if(cleaningPage)return roomChoices(row)[0];
    const next=state===1?'Đang thực hiện':'Hoàn thành';
    if(row.room)return day===StaffDemo.today() && activeStay(row)?next:null;
    return careChoices(row).includes(next)?next:null;
}
function showCareJob(job){
    const {row,state}=job;
    const next=nextCareAction(job);
    const label=cleaningPage ? state===1?'Xác nhận bắt đầu vệ sinh':'Xác nhận hoàn thành vệ sinh'
        :state===1?'Xác nhận thực hiện':'Xác nhận hoàn thành';
    ChiTiet.show(`<div class="care-detail"><header>${carePortrait(job)}
        <div>${careBadge(state)}<h2>${escAdmin(cleaningPage?row.title:row.pet)}</h2></div></header>
        ${careBody(job,!!next)}
        ${next?`<footer><button class="admin-button" type="button" id="care-confirm">${icon('check')}${label}</button></footer>`:
            state===3?'':row.scheduled?'<p>Chờ lễ tân tiếp nhận thú cưng trước khi bắt đầu.</p>':'<p>Chưa đủ điều kiện thực hiện công việc này.</p>'}</div>`);
    const proof=cleaningPage && bindProof(row, StaffDemo.key+'-proof-'+employee+'-'+row.id+'-');
    document.querySelector('#care-add-log')?.addEventListener('click',()=>row.room?openStayLog(row):openCareUpdate(row));
    document.querySelector('#care-confirm')?.addEventListener('click',async event=>{
        if(cleaningPage && state===2 && !proof?.ready())return;
        const detail=event.currentTarget.closest('.care-detail');
        event.currentTarget.disabled=true;
        const current=careJobs().find(j=>j.row===row && j.day===job.day);
        if(!current||nextCareAction(current)!==next){
            closeModal();render();notify('Công việc đã thay đổi. Vui lòng kiểm tra lại.');return;
        }
        try{
            if(cleaningPage){
                const note=document.querySelector('#clean-note').value.trim();
                const proofKey=proof ? await proof.store() : undefined;
                if(!detail.isConnected)return;
                recordCleaning(current,next,note,proofKey);
            }
            else recordCareStep(current,next);
            if(!save()){
                const message=adminRoot.querySelector('.admin-error')?.textContent;
                closeModal();render();notify(message||'Chưa lưu được công việc.');
                return;
            }
            closeModal();
            render();
            adminRoot.querySelector('#care-list-filter input')?.focus({preventScroll:true});
            notify(state===1?'Đã bắt đầu công việc.':'Đã hoàn thành công việc.');
        }catch(error){
            db=loadAdmin();closeModal();render();notify(error.message);
        }
    });
}

function recordCleaning(job,next,note,proofKey){
    const {row,previous}=job, now=StaffDemo.now();
    const cleanHistory=[...(row.cleanHistory||[]),[now,employee,next,note].join(' · ')];
    const change={...db.cleaning[row.id],status:next,employee,cleanHistory,proofKey,
        start:job.state===1?now:job.start,finish:job.state===2?now:''};
    db.cleaning[row.id]=change;
    Object.assign(row,change);
    if(previous)previous.roomStatus=next;
}
function recordCareStep(job,next){
    const {row}=job, now=StaffDemo.now(), stay=!!row.room;
    const entry={day:StaffDemo.today(),branch,employee,pet:row.pet,status:next,createdAt:now,
        note:job.state===1?'Bắt đầu chăm sóc.':'Hoàn thành chăm sóc.'};
    if(stay){
        // Giờ chăm sóc thuộc nhật ký ngày, không ghi đè giờ nhận/trả phòng.
        Object.assign(entry,{id:'LTLOG-'+Date.now(),stayId:row.id,activity:next});
    }else{
        Object.assign(entry,{id:'CS-'+Date.now(),careId:row.id,step:next});
        row.start ||= now;
        if(job.state===2)row.finish=now;
        row.status=next;
    }
    recordCareLog(row,entry,stay);
}
function recordCareLog(row,entry,stay){
    if(row.booking){
        const booking=db.shared.appointments.find(x=>x.id===row.booking && x.branchCode===branch
            && x.status==='Đang Thực Hiện' && x.receptionStatus==='Đã tiếp nhận');
        const detail=booking?.details.find(d=>d.id===row.id && d.employee===employee);
        if(!detail)throw Error('Lịch không còn được phân công.');
        (detail.logs??=[]).unshift(entry);
        if(!stay){
            Object.assign(detail,{status:row.status,start:row.start,finish:row.finish});
            StaffDemo.updateProgress(booking);
        }
    }
    (stay?db.stayLogs:db.careLogs).unshift(entry);
}

if(carePage)adminRoot.addEventListener('submit',event=>{
    if(event.target.id!=='care-list-filter')return;
    event.preventDefault();
    const data=new FormData(event.target);
    careSearch=String(data.get('q')||'');
    careFilter=Number(data.get('status'));
    render();
    adminRoot.querySelector('#care-list-filter input')?.focus({preventScroll:true});
});
if(carePage)adminRoot.addEventListener('click',event=>{
    const button=event.target.closest('[data-care-id]');
    if(!button)return;
    const job=careJobs().find(j=>j.row.id===button.dataset.careId && (j.day||'')===button.dataset.day);
    if(job)showCareJob(job);
});

function dashboard(){
 if(role==='VT03')return careBoard();
 if(role==='VT04') return warehouseDashboard();
 const task=role==='VT03'?scopeRows({key:'care'}).filter(x=>x.date===dateVN(StaffDemo.today())):role==='VT04'?scopeRows({key:'docs'}):role==='VT05'?scopeRows({key:'approvals'}):scopeRows({key:'returns'});
 const vals=role==='VT03'?[['Việc hôm nay',task.length,task.filter(x=>x.status==='Chờ thực hiện').length+' chờ · '+task.filter(x=>x.status==='Hoàn thành').length+' hoàn thành','▦'],['Đang thực hiện',task.filter(x=>x.status.includes('Đang')).length,'Trong ca','◷'],['Thú cưng lưu trú',scopeRows({key:'stays'}).filter(x=>x.status==='Đang lưu trú').length,'Đang theo dõi','⌂'],['Phòng cần vệ sinh',scopeRows({key:'rooms'}).filter(x=>x.status.includes('vệ sinh')).length,'Cần vệ sinh','!']]:role==='VT04'?[['SKU tại chi nhánh',scopeRows({key:'inventory'}).length,'Trong danh mục','◈'],['SKU thấp hoặc hết',scopeRows({key:'inventory'}).filter(x=>x.qty<=x.minimum).length,'Khả dụng '+scopeRows({key:'inventory'}).reduce((s,x)=>s+x.qty,0),'!'],['Phiếu kho',scopeRows({key:'docs'}).length,movementRows().length+' biến động dự kiến','▤'],['Đơn cần chuẩn bị',scopeRows({key:'orders'}).filter(x=>stages[x.status]).length,scopeRows({key:'returns'}).filter(x=>x.status==='Đã duyệt').length+' chờ nhận trả','▧']]:role==='VT05'?[['Lịch chăm sóc',scopeRows({key:'care'}).length,'Tại chi nhánh','▦'],['Đang lưu trú',scopeRows({key:'stays'}).length,'Thú cưng tại chi nhánh','⌂'],['Đơn hàng',scopeRows({key:'orders'}).length,'Tại chi nhánh','▧'],['Phiếu kho',scopeRows({key:'approvals'}).filter(x=>x.status==='Chờ xử lý').length,'Chờ xem xét','✓']]:[['Chi nhánh',scopeRows({key:'branchRows'}).length,'Toàn hệ thống','⌂'],['Đơn hàng',scopeRows({key:'orders'}).length,'Tất cả chi nhánh','▧'],['Lịch chăm sóc',scopeRows({key:'care'}).length,'Toàn hệ thống','▦'],['Yêu cầu trả hàng',scopeRows({key:'returns'}).length,'Tất cả chi nhánh','↩']];
 const taskRows=task.slice(0,4).map(x=>'<div class="admin-task"><span class="admin-task-dot '+(String(x.status).includes('Chờ')?'warning':'')+'"></span><div class="admin-task-copy"><strong>'+escAdmin(x.title||x.pet||x.id)+'</strong><small>'+fmtAdmin(x.status||'Chưa cập nhật','status')+' · '+escAdmin(x.branch||'Toàn hệ thống')+'</small></div></div>').join('')||'<p class="admin-dashboard-empty">Chưa có công việc cần chú ý.</p>';
 const cta={VT03:'care-assignments',VT04:'warehouse-inventory',VT05:'branch-bookings',VT06:'system-branches'}[role];
 const stats=vals.map(v=>'<article class="admin-stat"><div class="admin-stat-top"><span>'+escAdmin(v[0])+'</span><span class="admin-stat-icon" aria-hidden="true">'+v[3]+'</span></div><strong class="admin-stat-value">'+escAdmin(v[1])+'</strong><span class="admin-stat-note">'+escAdmin(v[2])+'</span></article>').join('');
 const bars=[42,57,49,73,63,88,70].map((n,i)=>'<span class="admin-chart-col"><i style="--bar-height:'+n+'%"></i>'+['T2','T3','T4','T5','T6','T7','CN'][i]+'</span>').join('');
 return adminPageActions('<a class="admin-button" href="'+escAdmin(P.staffUrl(cta))+'">Mở công việc <span aria-hidden="true">→</span></a>')+'<div class="admin-stat-grid">'+stats+'</div><div class="admin-grid-two"><section class="admin-panel"><h3>Cần chú ý</h3><p class="admin-panel-subtitle">'+(role==='VT05'?'Phiếu kho cần xem xét.':'Yêu cầu trả hàng tại các chi nhánh.')+'</p><div class="admin-task-list">'+taskRows+'</div></section><section class="admin-panel admin-activity-panel"><h3>Tổng quan hoạt động</h3><div class="admin-chart" role="img" aria-label="Biểu đồ hoạt động trong tuần">'+bars+'</div></section></div>';
}
document.addEventListener('click', event => {
    const id=event.target.closest('[data-stock-detail]')?.dataset.stockDetail;
    if(id)detail(id,{key:'inventory'});
});
function warehouseDashboard(){
 const inventory=scopeRows({key:'inventory'}), docs=scopeRows({key:'docs'}), orders=scopeRows({key:'orders'}), returns=scopeRows({key:'returns'});
 const total=inventory.reduce((sum,x)=>sum+(Number(x.physical)||0),0), low=inventory.filter(x=>x.qty>0&&x.qty<=x.minimum).length, out=inventory.filter(x=>Number(x.qty)===0).length;
 const openDocs=docs.filter(x=>/chờ|pending/i.test(x.status||'')), pendingMovements=openDocs.filter(x=>['Phiếu nhập','Phiếu xuất','Hao hụt'].includes(x.type));
 const prep=orders.filter(x=>['Đang Xử Lý','Đang Chuẩn Bị'].includes(x.status)), handoff=orders.filter(x=>x.status==='Đã Đóng Gói');
 const stockUrl=escAdmin(P.staffUrl('warehouse-inventory'));
 const productUrl=escAdmin(P.staffUrl('warehouse-products'));
 const tasks=[['Phiếu nhập/xuất chờ xử lý',openDocs.filter(x=>['Phiếu nhập','Phiếu xuất'].includes(x.type)),'warehouse-inbound'],['Đơn cần chuẩn bị',prep,'warehouse-orders'],['Đơn cần bàn giao shipper',handoff,'warehouse-orders'],['Phiếu kiểm kê',docs.filter(x=>x.type==='Phiếu kiểm kê'&&!/hoàn thành|đã xác nhận/i.test(x.status||'')),'warehouse-stocktake'],['Hao hụt',docs.filter(x=>x.type==='Hao hụt'),'warehouse-outbound',{tab:'loss'}],['Yêu cầu nhận hàng trả',returns.filter(x=>x.approved&&x.status!=='Đã nhận'),'warehouse-orders',{tab:'returns'}]];
 const cards=[['Tổng số SKU',inventory.length,'Danh mục tại chi nhánh','◈',productUrl],['Tổng tồn thực tế',total,'Đã gồm số lượng giữ chỗ','▤',stockUrl],['Sản phẩm tồn thấp',low,'Trên 0 và chạm định mức','↘',escAdmin(P.staffUrl('warehouse-inventory',{filter:'low'}))],['Sản phẩm hết hàng',out,'Tồn khả dụng bằng 0','!',escAdmin(P.staffUrl('warehouse-inventory',{filter:'out'}))]];
 const stats=cards.map(([title,value,note,icon,url])=>`<a class="admin-stat warehouse-stat" href="${url}"><span class="admin-stat-top">${title}<span class="admin-stat-icon" aria-hidden="true">${icon}</span></span><strong class="admin-stat-value">${value}</strong><span class="admin-stat-note">${note} <span aria-hidden="true">→</span></span></a>`).join('');
 const bars=inventory.slice(0,7), max=Math.max(1,...bars.map(x=>Number(x.physical)||0));
 const grouped=bars.map(x=>`<div class="warehouse-bar-group" title="${escAdmin(x.title)} · Khả dụng ${x.qty} · Giữ chỗ ${x.reserved}"><span class="warehouse-bar-pair"><i class="warehouse-bar-available" style="--bar:${(Number(x.qty)||0)/max*100}%"></i><i class="warehouse-bar-reserved" style="--bar:${(Number(x.reserved)||0)/max*100}%"></i></span><span class="warehouse-axis-label">${escAdmin(x.id)}</span></div>`).join('');
 const expected=pendingMovements.flatMap(d=>(d.lines||[]).map(line=>({name:line.product||line.sku,type:d.type,qty:Number(line.quantity)||0})));
 const forecast=expected.length?expected.slice(0,6).map(x=>`<div class="warehouse-forecast-row"><span>${escAdmin(x.name)}<small>${escAdmin(x.type)} · dự kiến</small></span><strong class="${x.type==='Phiếu nhập'?'is-in':'is-out'}">${x.type==='Phiếu nhập'?'+':'−'}${x.qty}</strong></div>`).join(''):'<p class="admin-dashboard-empty">Chưa có phiếu chờ tạo biến động dự kiến.</p>';
 const confirmed=docs.filter(d=>d.status==='Đã xác nhận'&&['Phiếu nhập','Phiếu xuất'].includes(d.type));
 const realMovement=confirmed.length?confirmed.slice(0,6).map(x=>`<div class="warehouse-forecast-row"><span>${escAdmin(x.date)}<small>${escAdmin(x.type)} · ${fmtAdmin(x.id,'id')}</small></span><strong>${x.type==='Phiếu nhập'?'+':'−'}${(x.lines||[]).reduce((sum,l)=>sum+(Number(l.quantity)||0),0)}</strong></div>`).join(''):'<p class="admin-dashboard-empty">Chưa có phiếu nhập hoặc xuất đã xác nhận.</p>';
 const rows=inventory.filter(x=>x.qty<=x.minimum).slice(0,6).map(x=>`<tr><td>${escAdmin(x.id)}</td><td><img class="warehouse-product-image" src="tainguyen/images/products/${/cát|vệ sinh/i.test(x.title)?'litter.jpg':/pate|mèo/i.test(x.title)?'pate.jpg':'food-dog.jpg'}" alt=""></td><td><strong>${escAdmin(x.title)}</strong></td><td>${x.physical}</td><td>${x.reserved}</td><td>${x.qty}</td><td>${x.minimum}</td><td>${statusAdmin(x.status)}</td><td><button class="admin-button secondary small" data-stock-detail="${escAdmin(x.id)}">Chi tiết</button></td></tr>`).join('')||'<tr><td colspan="9">Không có SKU dưới định mức tại chi nhánh này.</td></tr>';
 const taskHtml=tasks.map(([title,list,route,query])=>`<a class="warehouse-task" href="${escAdmin(P.staffUrl(route,query))}"><span>${title}</span><strong>${list.length}</strong><span aria-hidden="true">→</span></a>`).join('');
 return `<section class="warehouse-dashboard"><header class="warehouse-heading"><a class="admin-button" href="${stockUrl}">Xem tồn kho <span aria-hidden="true">→</span></a></header><div class="admin-stat-grid warehouse-stats">${stats}</div><section class="admin-panel warehouse-main-chart"><div class="warehouse-panel-heading"><div><h3>Tồn kho theo sản phẩm</h3></div><div class="warehouse-legend"><span><i></i>Tồn khả dụng</span><span><i></i>Số lượng giữ chỗ</span></div></div>${bars.length?`<div class="warehouse-chart" role="img" aria-label="Biểu đồ cột nhóm tồn khả dụng và số lượng giữ chỗ theo SKU"><div class="warehouse-y-axis"><span>${max}</span><span>${Math.ceil(max/2)}</span><span>0</span></div><div class="warehouse-plot">${grouped}</div></div>`:'<p class="admin-dashboard-empty">Chưa có SKU tại chi nhánh này.</p>'}<div class="warehouse-chart-axis-caption">Số lượng (sản phẩm) <span>Mã SKU</span></div></section><div class="warehouse-secondary-charts"><section class="admin-panel"><h3>Nhập và xuất kho</h3><p class="admin-panel-subtitle">Số lượng theo phiếu đã xác nhận</p><div class="warehouse-forecast-list">${realMovement}</div></section><section class="admin-panel"><h3>Biến động dự kiến</h3><p class="admin-panel-subtitle">Chỉ từ phiếu đang chờ · chưa thay đổi tồn kho</p><div class="warehouse-forecast-list">${forecast}</div></section></div><section class="admin-panel warehouse-attention"><div class="warehouse-panel-heading"><div><h3>Sản phẩm cần chú ý</h3></div><a class="admin-table-link" href="${stockUrl}">Tất cả sản phẩm →</a></div><div class="admin-table-wrap"><table class="admin-table warehouse-products-table"><thead><tr><th>SKU</th><th>Ảnh</th><th>Sản phẩm</th><th>Tồn thực tế</th><th>Giữ chỗ</th><th>Khả dụng</th><th>Định mức</th><th>Trạng thái</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section><section class="admin-panel warehouse-work"><h3>Công việc kho cần xử lý</h3><div class="warehouse-task-grid">${taskHtml}</div></section></section>`;
}
function roomBoard(){const m=pageMeta[page],rows=scopeRows(m),cards=rows.map(x=>`<article class="admin-room-card" data-status="${escAdmin(x.status)}"><div class="admin-room-card-top"><span class="admin-room-icon" aria-hidden="true">⌂</span>${statusAdmin(x.status)}</div><h3>${escAdmin(x.title||x.id)}</h3><p>${escAdmin(x.id)} · ${escAdmin(x.capacity||'')}</p><div class="admin-room-pet"><span>Thú cưng</span><strong>${escAdmin(x.pet||'Trống')}</strong></div>${x.booking?`<p>${escAdmin(x.booking)} · ${escAdmin(x.checkin)} → ${escAdmin(x.checkout)}</p>`:''}<div class="admin-room-actions"><button class="admin-button secondary small" data-action="detail" data-id="${escAdmin(x.id)}">Chi tiết</button><button class="admin-button small" data-action="clean" data-id="${escAdmin(x.id)}" ${roomChoices(x).length?'':'disabled'}>${roomActionLabel(x)}</button></div></article>`).join('');return `<section class="admin-panel"><div class="admin-toolbar"><div class="admin-filters"><label class="admin-search"><input id="admin-search" type="search" placeholder="Tìm theo mã hoặc tên phòng…" aria-label="Tìm kiếm" value="${escAdmin(filters.q)}"></label><select id="admin-status" class="admin-filter-select" aria-label="Lọc trạng thái"><option value="">Tất cả trạng thái</option>${[...new Set(rows.map(x=>x.status))].map(x=>`<option value="${escAdmin(x)}" ${filters.status===x?'selected':''}>${fmtAdmin(x,'status')}</option>`).join('')}</select></div></div><div class="admin-room-grid">${cards}</div><div class="admin-empty" id="room-empty" hidden><strong>Không tìm thấy phòng phù hợp</strong><button class="admin-button secondary" type="button" data-action="clear-room-filters">Xóa bộ lọc</button></div></section>`}function listing(){const m=pageMeta[page];if(!m)return '<p class="admin-error" role="alert">Trang này chưa có dữ liệu.</p>';const statuses=[...new Set(scopeRows(m).map(x=>x.status).filter(Boolean))],create=m.create?`<button class="admin-button" data-action="create">${m.create==='loss'?'Lập chứng từ hao hụt':m.create==='inbound'?'Tạo phiếu nhập':m.create==='outbound'?'Tạo phiếu xuất':m.create==='stocktake'?'Tạo phiếu kiểm kê':m.create==='account'?'Tạo tài khoản · bản nháp':m.create==='branch'?'Thêm chi nhánh':'Thêm mục'}</button>`:'',branchFilter=role==='VT06'?`<select id="admin-branch" aria-label="Lọc chi nhánh"><option value="">Tất cả chi nhánh</option>${branches.map(([id,n])=>`<option value="${id}" ${filters.branch===id?'selected':''}>${id} · ${escAdmin(n)}</option>`).join('')}</select>`:'',dateFilter=['orders','reports','stays','donations','assignments','service-tasks','movements','inbound','outbound','stocktake'].includes(page)?`<input id="admin-date" type="date" aria-label="Lọc theo ngày" value="${escAdmin(filters.date)}">`:'';return `${warehouseTabs()}${adminPageActions(create)}<section class="admin-panel"><div class="admin-toolbar"><div class="admin-filters"><label class="admin-search"><input id="admin-search" type="search" placeholder="Tìm theo mã, tên hoặc trạng thái…" aria-label="Tìm kiếm" value="${escAdmin(filters.q)}"></label><select id="admin-status" class="admin-filter-select" aria-label="Lọc trạng thái"><option value="">Tất cả trạng thái</option>${statuses.map(x=>`<option value="${escAdmin(x)}" ${filters.status===x?'selected':''}>${fmtAdmin(x,'status')}</option>`).join('')}</select>${branchFilter}${dateFilter}${page==='movements'?`<select class="admin-filter-select" aria-label="Loại biến động" id="move-type"><option value="">Mọi loại</option>${[...new Set(movementRows().map(y=>y.type))].map(t=>`<option>${escAdmin(t)}</option>`).join('')}</select>`:''}<button class="admin-button secondary" type="button" data-action="clear-filters">Xóa bộ lọc</button></div></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr>${m.cols.map(([label])=>`<th scope="col">${escAdmin(label)}</th>`).join('')}<th>Thao tác</th></tr></thead><tbody id="admin-body"></tbody></table><div class="admin-empty" id="admin-empty" hidden><span class="admin-empty-icon" aria-hidden="true">⌕</span><strong>Không tìm thấy dữ liệu phù hợp</strong><button class="admin-button secondary" type="button" data-action="clear-filters">Xóa bộ lọc</button>${m.create?`<button class="admin-button" type="button" data-action="empty-create">Tạo bản nháp</button>`:''}</div></div></section>`}function profile(){const u=source.initial?.profile||{};return `<div class="admin-profile-grid">${[['Họ tên',u.name],['Email',u.email],['Điện thoại',u.phone],['Vai trò',admin.roleTitle],...(admin.preview?[]:[['Mã nhân viên',admin.employeeId]]),['Chi nhánh',admin.branchName||'Toàn hệ thống']].map(([a,b])=>`<div class="admin-profile-field"><small>${escAdmin(a)}</small><strong>${escAdmin(b)}</strong></div>`).join('')}</div>${ops?'<button class="admin-button" data-staff-profile>Chỉnh sửa hồ sơ</button> <button class="admin-button secondary" data-staff-profile="password">Đổi mật khẩu</button>':''}`}
function warehouseTask(x){
    const rank=warehouseWork(x)&&x.status!=='Đang Chuẩn Bị'?1:P.tableRank(x.status);
    return {rank,due:P.tableStamp(x.createdAt||x.date)};
}
function warehouseCell(x,k){
    if(k==='status')return P.tableBadge(fmtAdmin(x.status,k),warehouseTask(x).rank);
    if(k==='date')return P.tableTime(x.createdAt||x.date);
    if(['id','sku','sourceId','order'].includes(k))return P.tableCode(x[k]);
    return fmtAdmin(x[k],k);
}
function warehouseWork(x){
    if(x.type==='Kiểm kê'||x.type==='Phiếu kiểm kê')return StaffDemo.stocktakeStatus(x)==='Nháp';
    if(x.type)return x.status==='Bản nháp demo';
    return !!stages[x.status] || (x.approved && x.status==='Đã duyệt') || false;
}
function updateWork(){
    if(role==='VT03'){
        const pending=j=>j.state<3;
        StaffDemo.badge('care-assignments',careJobs(false).filter(pending).length);
        StaffDemo.badge('care-rooms',careJobs(true).filter(j=>pending(j)&&j.actor===employee).length);
    }
    if(role==='VT05'){
        const docs=loadOperations(false,StaffDemo.key).docs;
        StaffDemo.badge('approvals',docs.filter(x=>x.branch===branch && StaffDemo.pendingApproval(x)).length);
    }
    if(role==='VT04'){
        const docs=scopeRows({key:'docs'}).filter(warehouseWork);
        StaffDemo.badge('warehouse-inbound',docs.filter(x=>['Phiếu nhập','Phiếu xuất','Hao hụt'].includes(x.type)).length);

        StaffDemo.badge('warehouse-stocktake',docs.filter(x=>['Kiểm kê','Phiếu kiểm kê'].includes(x.type)).length);
        StaffDemo.badge('warehouse-orders',['orders','returns'].flatMap(key=>scopeRows({key})).filter(warehouseWork).length);
    }
}
function render(){try{
    // No unread counters are inferred from disconnected collections.
    if (false) {
        return window.renderManagement({root:adminRoot,admin,db,esc:escAdmin,operations:loadOperations});
    }
    if(role==='VT04' && page==='stocktake'){
        return window.renderStocktake({
            root:adminRoot, esc:escAdmin, branch, branchName:admin.branchName,
            employee:admin.employeeId || (admin.preview ? employee : ''),
            name:source.initial?.profile?.name, notify,
            inventory:scopeRows({key:'inventory'}).map(item=>{
                const product=db.shared.posProducts.find(p=>p.sku.replace('SKU','SKU-')===item.id);
                return {...item,unit:product?.unit ?? item.unit,image:product?.image ?? item.image,
                    allowFraction:product?.allowFraction ?? item.allowFraction};
            }),
            docs:scopeRows(pageMeta.stocktake),
            submit(doc, fromDraft=false){
                try {
                    if(saved!==localStorage.getItem(storageKey)) return 'conflict';
                    const snapshot=JSON.parse(saved || '{}');
                    snapshot.docs ??= db.docs.slice();
                    const index=snapshot.docs.findIndex(x=>x.id===doc.id && x.branch===branch && x.type===doc.type);
                    if (fromDraft) {
                        if (index<0 || StaffDemo.stocktakeStatus(snapshot.docs[index])!=='Nháp') return 'conflict';
                        // Giữ nguyên tham chiếu ghi chú của tab lập phiếu.
                        Object.assign(snapshot.docs[index],{status:doc.status,submittedAt:doc.submittedAt});
                    } else {
                        if (index>=0) return 'conflict';
                        snapshot.docs.unshift(JSON.parse(StaffDemo.serialize(doc)));
                    }
                    const next=JSON.stringify(snapshot);
                    localStorage.setItem(storageKey,next);
                    saved=next;
                    if (fromDraft) db.docs[index]=doc;
                    else db.docs.unshift(doc);
                    updateWork();
                    return 'saved';
                } catch {
                    return 'error';
                }
            }
        });
    }
    if(carePage){adminRoot.innerHTML=careBoard();return}if(page==='dashboard'){adminRoot.innerHTML=dashboard();return}if(page==='rooms'){adminRoot.innerHTML=roomBoard();return}if(page==='profile'){adminRoot.innerHTML=profile();return}adminRoot.innerHTML=listing();drawRows()}catch(e){adminRoot.innerHTML=`<p class="admin-error" role="alert">Không thể tải nội dung. Vui lòng tải lại trang.</p>`}}
setTimeout(()=>{
    render();
    const id=params.get('careDetail');
    if(carePage&&id){
        const job=careJobs().find(item=>item.row.id===id);
        if(job)showCareJob(job);
    }else if(role==='VT03'&&page==='stays'&&id)detail(id);
},80);if(window.adminStorageWarning)notify(window.adminStorageWarning);
})();
