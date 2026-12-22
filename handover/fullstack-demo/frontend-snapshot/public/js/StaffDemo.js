'use strict';
// Dữ liệu vận hành giả lập theo chi nhánh. Không dùng thông tin tài khoản làm dữ liệu mẫu.
const StaffDemo = (() => {
const now = () => new Date().toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).slice(0,16);
const today = () => now().slice(0,10);
const day = offset => new Date(Date.parse(today())+offset*86400000).toISOString().slice(0,10);
const branch = source.admin.branchCode;
const storagePrefix = source.admin.preview ? 'pawnest-ops-v3-' : 'pawnest-staff-demo-v3-';
const key = storagePrefix+branch;
const assigned = 'PREVIEW-NV';
const reception = {
    customers: [
        { id: 'KH01', name: 'Minh Anh', phone: '0900000001', email: 'kh01@pawnest.test', address: '11 Đường Demo, TP. Hồ Chí Minh', pets: ['TC01', 'TC11', 'TC21'] },
        { id: 'KH02', name: 'Linh Trần', phone: '0900000002', email: 'kh02@pawnest.test', address: '12 Đường Demo, TP. Hồ Chí Minh', pets: ['TC02', 'TC12', 'TC22'] },
        { id: 'KH03', name: 'Hoàng Nam', phone: '0900000003', email: 'kh03@pawnest.test', address: '13 Đường Demo, TP. Hồ Chí Minh', pets: ['TC13'] },
        { id: 'KH04', name: 'Thanh Trúc', phone: '0900000004', email: 'kh04@pawnest.test', address: '14 Đường Demo, TP. Hồ Chí Minh', pets: ['TC04', 'TC14'] },
        { id: 'KH05', name: 'Bảo Ngọc', phone: '0900000005', email: 'kh05@pawnest.test', address: '15 Đường Demo, TP. Hồ Chí Minh', pets: ['TC05', 'TC15'] },
        { id: 'KH06', name: 'Quang Huy', phone: '0900000006', email: 'kh06@pawnest.test', address: '16 Đường Demo, TP. Hồ Chí Minh', pets: ['TC06', 'TC16'] },
        { id: 'KH07', name: 'Khánh Linh', phone: '0900000007', email: 'kh07@pawnest.test', address: '17 Đường Demo, TP. Hồ Chí Minh', pets: ['TC07', 'TC17'] },
        { id: 'KH08', name: 'Tuấn Kiệt', phone: '0900000008', email: 'kh08@pawnest.test', address: '18 Đường Demo, TP. Hồ Chí Minh', pets: ['TC08', 'TC18'] },
    ],
    pets: [
        { id: 'TC01', ownerId: 'KH01', name: 'Bông', species: 'Chó', breed: 'Poodle', weight: 3.25, note: 'Ăn hạt mềm, thân thiện.' },
        { id: 'TC02', ownerId: 'KH02', name: 'Mây', species: 'Chó', breed: 'Corgi', weight: 12.4, note: 'Đang lưu trú tại phòng S-02 trong dữ liệu mẫu.' },
        { id: 'TC03', ownerId: 'KH03', name: 'Miu', species: 'Mèo', breed: 'Anh lông ngắn', weight: 4.65, note: 'Thích không gian yên tĩnh.' },
        { id: 'TC04', ownerId: 'KH04', name: 'Coco', species: 'Chó', breed: 'Poodle', weight: 3.15, note: 'Đã hoàn tất grooming.' },
        { id: 'TC05', ownerId: 'KH05', name: 'Nâu', species: 'Chó', breed: 'Golden Retriever', weight: 28.5, note: 'Đã hoàn tất lưu trú.' },
        { id: 'TC06', ownerId: 'KH06', name: 'Mochi', species: 'Mèo', breed: 'Ragdoll', weight: 5.35, note: 'Cần kiểm tra thông tin trước khi tiếp nhận.' },
        { id: 'TC07', ownerId: 'KH07', name: 'Bơ', species: 'Chó', breed: 'Shiba Inu', weight: 9.6, note: '' },
        { id: 'TC08', ownerId: 'KH08', name: 'Đậu', species: 'Chó', breed: 'Chihuahua', weight: 1.85, note: '' },
        { id: 'TC11', ownerId: 'KH01', name: 'Kem', species: 'Chó', breed: 'Pomeranian', weight: 2.85, note: '' },
        { id: 'TC12', ownerId: 'KH02', name: 'Mun', species: 'Mèo', breed: 'Ba Tư', weight: 4.2, note: '' },
        { id: 'TC13', ownerId: 'KH03', name: 'Pudding', species: 'Chó', breed: 'Beagle', weight: 15.1, note: '' },
        { id: 'TC14', ownerId: 'KH04', name: 'Sữa', species: 'Chó', breed: 'Pug', weight: 7.45, note: '' },
        { id: 'TC15', ownerId: 'KH05', name: 'Teddy', species: 'Mèo', breed: 'Scottish Fold', weight: 4.95, note: '' },
        { id: 'TC16', ownerId: 'KH06', name: 'Nấm', species: 'Mèo', breed: 'Anh lông dài', weight: 4.5, note: '' },
        { id: 'TC17', ownerId: 'KH07', name: 'Leo', species: 'Mèo', breed: 'Maine Coon', weight: 8.75, note: '' },
        { id: 'TC18', ownerId: 'KH08', name: 'Max', species: 'Chó', breed: 'Alaska', weight: 38.5, note: '' },
    ],
    appointments: [
        { id: 'DL01', branchCode: 'CN01', customerId: 'KH01', petId: 'TC01', kind: 'Grooming', service: 'Tắm & vệ sinh cơ bản', date: today(), time: '09:00', room: '', amount: 180000, depositRequired: 0, depositPaid: 0, status: 'Chờ Duyệt', serviceStatus: 'Chờ Xác Nhận', receptionStatus: 'Chưa tiếp nhận', available: true, note: 'Khách yêu cầu tắm nhẹ nhàng.' },
        { id: 'DL02', branchCode: 'CN01', customerId: 'KH02', petId: 'TC02', kind: 'Lưu trú', service: 'Lưu trú phòng Suite', date: '2026-12-12', time: '08:00', room: 'S-02', amount: 320000, depositRequired: 160000, depositPaid: 160000, status: 'Đang Thực Hiện', serviceStatus: 'Đang Lưu Trú', receptionStatus: 'Đã tiếp nhận', available: true, checkIn: '2026-12-11 10:00', checkOut: '', note: 'Đã ghi nhận tiếp nhận thú cưng.' },
        { id: 'DL04', branchCode: 'CN01', customerId: 'KH04', petId: 'TC04', kind: 'Grooming', service: 'Tắm & cắt tỉa tạo kiểu', date: '2026-12-08', time: '09:00', room: '', amount: 350000, depositRequired: 0, depositPaid: 0, status: 'Hoàn Thành', serviceStatus: 'Hoàn Thành', receptionStatus: 'Đã bàn giao', available: true, note: 'Đã bàn giao cho khách.' },
        { id: 'DL05', branchCode: 'CN01', customerId: 'KH05', petId: 'TC05', kind: 'Lưu trú', service: 'Lưu trú phòng Suite', date: '2026-12-06', time: '09:00', room: 'C001', amount: 1771250, depositRequired: 860625, depositPaid: 860625, status: 'Hoàn Thành', serviceStatus: 'Hoàn Thành', receptionStatus: 'Đã bàn giao', available: true, checkIn: '2026-12-03 09:00', checkOut: '2026-12-06 18:20', note: 'Có phụ thu trả muộn trong dữ liệu mẫu.' },
        { id: 'DL06', branchCode: 'CN01', customerId: 'KH06', petId: 'TC06', kind: 'Kết hợp', service: 'Spa và lưu trú Suite', date: today(), time: '14:00', room: 'S-01', amount: 700000, depositRequired: 100000, depositPaid: 100000, status: 'Đã Xác Nhận', serviceStatus: 'Đã Giữ Chỗ', receptionStatus: 'Chưa tiếp nhận', available: true, note: 'Đã xác nhận cọc trong dữ liệu demo.' },
        { id: 'DL08', branchCode: 'CN01', customerId: 'KH07', petId: 'TC07', kind: 'Grooming', service: 'Tắm & cắt tỉa tạo kiểu', date: '2026-12-12', time: '11:30', room: '', amount: 350000, depositRequired: 0, depositPaid: 0, status: 'Đang Thực Hiện', serviceStatus: 'Hoàn Thành', receptionStatus: 'Đã tiếp nhận', available: true, note: 'Nhân viên chăm sóc đã hoàn thành; chờ lễ tân bàn giao thú cưng.' },
        { id: 'DL07', branchCode: 'CN02', customerId: 'KH03', petId: 'TC03', kind: 'Grooming', service: 'Tắm & cắt tỉa tạo kiểu', date: '2026-12-14', time: '10:00', room: '', amount: 350000, depositRequired: 0, depositPaid: 0, status: 'Đã Xác Nhận', serviceStatus: 'Đã Giữ Chỗ', receptionStatus: 'Chưa tiếp nhận', available: true, note: 'Dữ liệu thuộc chi nhánh khác, không hiển thị cho CN01.' },
    ],
    orders: [
        { id: 'DH01', branchCode: 'CN01', customerId: 'KH01', customerName: 'Minh Anh', phone: '0900000001', channel: 'Trực Tuyến', payment: 'Trực Tuyến', paymentStatus: 'Chờ Xác Nhận', status: 'Chờ Thanh Toán', date: '2026-12-12 08:30', items: [{ name: 'Royal Canin Mini Adult - 2kg', sku: 'SKU012', qty: 1, price: 155000 }], subtotal: 155000, shipping: 25000, total: 180000, cancelReason: '' },
        { id: 'DH02', branchCode: 'CN01', customerId: 'KH02', customerName: 'Linh Trần', phone: '0900000002', channel: 'Trực Tuyến', payment: 'COD', paymentStatus: 'Chưa thanh toán', status: 'Chờ Xử Lý', date: '2026-12-12 09:15', items: [{ name: 'Royal Canin Indoor - 800g', sku: 'SKU021', qty: 1, price: 110000 }], subtotal: 110000, shipping: 25000, total: 135000, cancelReason: '' },
        { id: 'DH03', branchCode: 'CN01', customerId: 'KH03', customerName: 'Hoàng Nam', phone: '0900000003', channel: 'Trực Tuyến', payment: 'COD', paymentStatus: 'Chưa thanh toán', status: 'Đang Chuẩn Bị', date: '2026-12-11 15:10', items: [{ name: 'Royal Canin Indoor - 2kg', sku: 'SKU022', qty: 1, price: 160000 }], subtotal: 160000, shipping: 25000, total: 185000, cancelReason: '' },
        { id: 'DH04', branchCode: 'CN01', customerId: 'KH04', customerName: 'Thanh Trúc', phone: '0900000004', channel: 'Trực Tuyến', payment: 'COD', paymentStatus: 'Chưa thanh toán', status: 'Đang Giao', date: '2026-12-10 13:40', items: [{ name: 'Hạt chó SmartHeart - 800g', sku: 'SKU031', qty: 1, price: 115000 }], subtotal: 115000, shipping: 25000, total: 140000, cancelReason: '' },
        { id: 'DH05', branchCode: 'CN01', customerId: 'KH05', customerName: 'Bảo Ngọc', phone: '0900000005', channel: 'Trực Tuyến', payment: 'COD', paymentStatus: 'Thành Công', status: 'Hoàn Thành', date: '2026-12-08 16:00', items: [{ name: 'Hạt chó SmartHeart - 2kg', sku: 'SKU032', qty: 1, price: 165000 }], subtotal: 165000, shipping: 25000, total: 190000, cancelReason: '' },
        { id: 'DH06', branchCode: 'CN01', customerId: 'KH06', customerName: 'Quang Huy', phone: '0900000006', channel: 'Trực Tuyến', payment: 'COD', paymentStatus: 'Đã hủy', status: 'Đã Hủy', date: '2026-12-07 10:20', items: [{ name: 'Hạt mèo Me-O - 800g', sku: 'SKU041', qty: 1, price: 120000 }], subtotal: 120000, shipping: 25000, total: 145000, cancelReason: 'Khách đổi nhu cầu.' },
        { id: 'DH07', branchCode: 'CN01', customerId: 'KH07', customerName: 'Khánh Linh', phone: '0900000007', channel: 'POS', payment: 'Tiền Mặt', paymentStatus: 'Thành Công', status: 'Hoàn Thành', date: '2026-12-09 10:00', items: [{ name: 'Royal Canin Mini Adult - 2kg', sku: 'SKU012', qty: 2, price: 155000 }], subtotal: 310000, shipping: 0, discount: 31000, total: 279000, cancelReason: '' },
    ],
    posProducts: [
        { sku: 'SKU012', name: 'Royal Canin Mini Adult - 2kg', category: 'Thức ăn', price: 155000, stock: 12 },
        { sku: 'SKU021', name: 'Royal Canin Indoor - 800g', category: 'Thức ăn', price: 110000, stock: 4 },
        { sku: 'SKU022', name: 'Royal Canin Indoor - 2kg', category: 'Thức ăn', price: 160000, stock: 5 },
        { sku: 'SKU031', name: 'Hạt chó SmartHeart - 800g', category: 'Thức ăn', price: 115000, stock: 9 },
        { sku: 'SKU032', name: 'Hạt chó SmartHeart - 2kg', category: 'Thức ăn', price: 165000, stock: 6 },
        { sku: 'SKU041', name: 'Hạt mèo Me-O - 800g', category: 'Thức ăn', price: 120000, stock: 10 },
    ],
    posReceipts: [],
};


for (const x of reception.appointments) {
    const finished = x.serviceStatus === 'Hoàn Thành';
    const combined = x.kind === 'Kết hợp';
    x.end = x.date+' '+(x.room ? '22:00' : x.id==='DL01'?'10:00':'18:00');
    x.details = [];
    const line = (name,price,room=false) => ({
        id:x.id+'-'+(room?'P':'DV'),name,price,qty:1,room,
        employee:assigned,status:finished?'Hoàn thành':'Chờ thực hiện'
    });
    if (x.kind !== 'Lưu trú') x.details.push(line(combined?'Spa thư giãn':x.service,combined?450000:x.amount));
    if (x.room) x.details.push(line(combined?'Lưu trú Suite':x.service,combined?250000:x.amount,true));
    if (x.id==='DL02') {
        x.date=day(-1);
        x.checkIn=x.date+' 08:00';
        x.end=day(1)+' 18:00';
        x.checkedInAt=x.checkIn;
        x.details[0].status='Đang lưu trú';
        x.roomStatus='Đang sử dụng';
        x.fees=[{type:'Vật tư',note:'Khăn',reason:'Bổ sung theo yêu cầu',amount:20000,date:today(),author:'VT02',detail:x.id+'-P',status:'Đồng ý'}];
    }
    if (x.id==='DL08') x.prepaid=x.amount;
    if(x.id==='DL06') x.end=day(1)+' 14:00';
    if (x.status==='Hoàn Thành') x.prepaid=x.amount-x.depositPaid;
}
for (const x of reception.orders) {
    x.address=reception.customers.find(c=>c.id===x.customerId)?.address;
    x.history=[x.date+' · '+x.status];
}
reception.posProducts=reception.posProducts.map(p=>({...p,branchCode:'CN01'}));
const initial = () => structuredClone({...reception,
    appointments:reception.appointments.filter(x=>x.branchCode===branch),
    orders:reception.orders.filter(x=>x.branchCode===branch),
    posProducts:reception.posProducts.filter(x=>x.branchCode===branch)
});
// Ảnh và ghi chú mẫu chỉ hiển thị trong tab nhập liệu.
function serialize(value) {
    const cache=new Map();
    for(let i=0;i<sessionStorage.length;i++){
        const k=sessionStorage.key(i);
        if(k.startsWith(key+'-tab-'))cache.set(sessionStorage.getItem(k),k);
    }
    function tabValue(v){
        if(typeof v!=='string'||!v)return v;
        if(cache.has(v))return cache.get(v);
        const id=key+'-tab-'+(crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'));
        sessionStorage.setItem(id,v);
        cache.set(v,id);
        return id;
    }
    const fields=new Set(['photo','receptionNote','handoverNote','condition','behavior','food','water','note','reason','usage']);
    return JSON.stringify(value,(field,v)=>{
        if(['materials','cleanHistory'].includes(field)&&Array.isArray(v))return v.map(tabValue);
        return fields.has(field)?tabValue(v):v;
    });
}
function parse(snapshot){
    return JSON.parse(snapshot||'{}',(field,v)=>typeof v==='string'&&v.startsWith(key+'-tab-')?sessionStorage.getItem(v)||'':v);
}
function read(snapshot) {
    const data = parse(snapshot);
    const out = initial();
    for(const k of ['appointments','orders','posReceipts']) {
        if(Array.isArray(data[k])) out[k]=data[k].filter(x=>x.branchCode===branch);
    }
    return out;
}
function complete(x) {
    return x.status==='Đang Thực Hiện' && x.receptionStatus==='Đã tiếp nhận' &&
        x.details.length>0 && x.details.every(d=>d.status==='Hoàn thành' || (d.room && d.status==='Đang lưu trú'));
}
function updateProgress(x) {
    x.serviceStatus=complete(x)?(x.room?'Đang Lưu Trú':'Hoàn Thành'):'Đang phục vụ';
}
// Các bản ghi đã lưu vẫn dùng nội dung và mã gốc.
function displayText(value) {
    if (typeof value !== 'string') return value;
    switch (value) {
        case 'Đang lưu trú tại phòng S-02 trong dữ liệu mẫu.': return 'Đang lưu trú tại phòng S-02.';
        case 'Có phụ thu trả muộn trong dữ liệu mẫu.': return 'Có phụ thu trả muộn.';
        case 'Đã xác nhận cọc trong dữ liệu demo.': return 'Đã xác nhận cọc.';
        case 'Dữ liệu thuộc chi nhánh khác, không hiển thị cho CN01.': return 'Lịch tại chi nhánh Phú Nhuận.';
    }
    return value.replace(/^(1[1-8]) Đường Demo, TP\. Hồ Chí Minh$/, '$1 đường Hoa Mai, TP. Hồ Chí Minh')
        .replace(' · VT02 ', ' · Lễ tân ').replace(' · VT04 ', ' · Kho ');
}
// Pending của Use Case chỉ tồn tại trong mock. Đọc cả phiếu cũ đã gửi.
function stocktakeStatus(doc) {
    const status = doc.status.toLowerCase();
    if (status.includes('hủy')) return 'Đã Hủy';
    if (status.includes('từ chối')) return 'Bị từ chối';
    if (status === 'đã duyệt') return 'Đã Duyệt';
    return status.startsWith('chờ') || doc.submittedAt ? 'Chờ duyệt' : 'Nháp';
}
function badge(key,count) {
    document.querySelectorAll('[data-work="'+key+'"]').forEach(link=>{
        link.querySelector('.work-count')?.remove();
        if(!count)return;
        const tag=document.createElement('b');
        tag.className='work-count';
        tag.textContent=count>99?'99+':count;
        tag.setAttribute('aria-label',count+' việc cần xử lý');
        link.append(tag);
    });
}
function pendingApproval(doc){
    if(!doc.lines?.length)return false;
    if(['Kiểm kê','Phiếu kiểm kê'].includes(doc.type))return stocktakeStatus(doc)==='Chờ duyệt';
    return ['Phiếu nhập','Hao hụt'].includes(doc.type) && ['Chờ xem xét demo','Chờ Duyệt'].includes(doc.status);
}
const api = {pendingApproval,badge,stocktakeStatus,key,now,today,day,initial,read,complete,updateProgress,serialize,parse,displayText};
if (['VT05','VT06'].includes(source.admin.roleCode)) {
    api.catalog = code => reception.posProducts.filter(p=>p.branchCode===code);
}
if (source.admin.roleCode==='VT06') {
    api.reportRows = code => {
        const saved = JSON.parse(localStorage.getItem(storagePrefix+code)||'{}');
        const rows = (saved.appointments||reception.appointments).filter(x=>x.branchCode===code);
        return rows.flatMap(x=>x.details.map(d=>({branch:code,date:x.date,room:d.room,name:d.name,status:d.status})));
    };
}
return api;
})();

document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-staff-profile]');
    if(!trigger) return;
    const password=trigger.dataset.staffProfile==='password', u=source.initial.profile||{};
    modal(`<h2>${password?'Đổi mật khẩu':'Hồ sơ cá nhân'}</h2>
        <p>${esc(source.admin.roleTitle)} · ${esc(source.admin.branchName)}</p>
        <p>${password ? 'Không nhập mật khẩu thật. Mật khẩu sẽ không thay đổi.' : 'Bạn có thể kiểm tra thông tin nhưng chưa thể lưu thay đổi.'}</p>
        <form class="admin-form" id="staff-profile" autocomplete="off">
        ${password?`<label>Mật khẩu hiện tại<input type="password" name="current" required autocomplete="off"></label>
        <label>Mật khẩu mới<input type="password" name="next" required minlength="8" autocomplete="new-password"></label>
        <label>Nhập lại mật khẩu<input type="password" name="again" required autocomplete="new-password"></label>`:
        `<label>Họ tên<input name="fullName" maxlength="100" required value="${esc(u.name)}"></label>
        <label>Email<input type="email" name="email" required value="${esc(u.email)}"></label>
        <label>Điện thoại<input type="tel" name="phone" required pattern="0[0-9]{9}" value="${esc(u.phone)}"></label>
        <button type="button" class="admin-button secondary" data-staff-profile="password">Đổi mật khẩu</button>`}
        <p role="status"></p><div class="admin-form-actions"><button type="button" class="admin-button secondary" onclick="closeModal()">Hủy</button>
        <button class="admin-button">Kiểm tra thông tin</button></div></form>`);
    const form=document.querySelector('#staff-profile');
    form.onsubmit=e=>{
        e.preventDefault();
        const fields=Object.fromEntries(new FormData(form));
        const problem=password?(fields.next!==fields.again?'Xác nhận chưa khớp.':fields.current===fields.next || !fields.next.trim()?'Nhập mật khẩu mới khác mật khẩu cũ.':''):!fields.fullName.trim()?'Nhập họ tên.':'';
        form.querySelector('[role=status]').textContent=problem||'Thông tin hợp lệ. Chưa có thay đổi nào được lưu.';
        if(password&&!problem) form.reset();
    };
});

if (source.role === 'VT02' && location.hash === '#staff-profile') {
    document.querySelector('.account-menu [data-staff-profile]')?.click();
}
