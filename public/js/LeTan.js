'use strict';

const leTanInfo = source.reception || {};
const leTanBranch = leTanInfo.branchCode || '';
const leTanBranchName = leTanInfo.branchName || 'Chi nhánh hiện tại';
const leTanStorageKey = StaffDemo.key;
let leTanSavedSnapshot;
function loadLeTanData() {
    try {
        leTanSavedSnapshot=localStorage.getItem(leTanStorageKey);
        return StaffDemo.read(leTanSavedSnapshot);
    } catch {
        window.leTanStorageWarning='Không thể đọc dữ liệu đã lưu. Đang hiển thị dữ liệu ban đầu.';
        return StaffDemo.initial();
    }
}

let leTanState = loadLeTanData();
let leTanCart = [];

const leTanPages = {};
function leTanTimestamp() { return new Date().toLocaleString('sv-SE', {timeZone:'Asia/Ho_Chi_Minh'}).slice(0,16); }

function saveLeTanData() {
    try {
        if (leTanSavedSnapshot !== localStorage.getItem(leTanStorageKey)) {
            leTanState = loadLeTanData();
            closeModal();
            renderLeTan();
            notify('Dữ liệu đã thay đổi ở tab khác. Đã tải lại số dư, hãy kiểm tra trước khi tiếp tục.');
            return false;
        }
        let previous={};
        if (!window.leTanStorageWarning) previous=StaffDemo.parse(leTanSavedSnapshot);
        for(const x of leTanState.appointments){
            if(x.room && x.roomStatus==='Chờ vệ sinh' && previous.appointments?.some(y=>y.id===x.id&&y.receptionStatus==='Đã tiếp nhận')){
                (previous.cleaning??={})[x.room]={status:'Chờ vệ sinh'};
            }
        }
        const snapshot = StaffDemo.serialize({
            ...previous,
            appointments: leTanState.appointments,
            orders: leTanState.orders,
            posReceipts: leTanState.posReceipts,
        });
        localStorage.setItem(leTanStorageKey, snapshot);
        leTanSavedSnapshot = snapshot; window.leTanStorageWarning=null;
        return true;
    } catch {
        if (!document.querySelector('.staff-billing-form')) leTanState = loadLeTanData();
        notify('Chưa lưu được thay đổi. Vui lòng thử lại.');
        return false;
    }
}

function leTanMoney(value, currency = true) {
    return new Intl.NumberFormat('vi-VN').format(Number(value) || 0) + (currency ? ' ₫' : '');
}
function leTanDate(value) {
    if (!value) return '—';
    const [year, month, day] = String(value).slice(0, 10).split('-');
    return day && month && year ? `${day}/${month}/${year}` : value;
}
function leTanScheduleCell({date, time, end}) {
    const [endDate, endTime] = (end || '').split(/[ T]/);
    const startDay = leTanDate(date);
    const lastDay = leTanDate(endDate);
    const startHour = (time || '').slice(0, 5);
    const lastHour = (endTime || '').slice(0, 5);
    const showYear = endDate && date && endDate.slice(0, 4) !== date.slice(0, 4);
    const dayLabel = day => showYear ? day : day.slice(0, 5);
    const days = endDate && endDate !== date
        ? dayLabel(startDay) + ' – ' + dayLabel(lastDay)
        : dayLabel(startDay);
    const hours = [startHour, lastHour].filter(Boolean).join(' – ');
    const title = [startDay, startHour].filter(Boolean).join(' ')
        + (endDate ? ' – ' + [lastDay, lastHour].filter(Boolean).join(' ') : '');
    return `<td title="${esc(title)}"><div><strong>${esc(days)}</strong><small>${esc(hours)}</small></div></td>`;
}
function leTanDateTime(value) {
    if (!value) return '—';
    const [date, time] = String(value).split(' ');
    return `${leTanDate(date)}${time ? ' · ' + time.slice(0, 5) : ''}`;
}
function leTanStatusClass(status) {
    if (['Đã Xác Nhận', 'Đang Thực Hiện', 'Đang Chuẩn Bị', 'Hoàn Thành', 'Đã bàn giao'].includes(status)) return 'success';
    if (['Chờ Duyệt', 'Chờ Xử Lý', 'Chờ Thanh Toán', 'Đã tiếp nhận', 'Đã Giữ Chỗ'].includes(status)) return 'warning';
    if (['Đã Hủy', 'Từ Chối'].includes(status)) return 'danger';
    if (['Đang Giao', 'Đang Lưu Trú'].includes(status)) return 'info';
    return 'neutral';
}
// Giữ nguyên mã và trạng thái đã lưu để bộ lọc vẫn nhận các phiếu cũ.
function leTanLabel(value) {
    switch (value) {
        case 'Phiếu POS demo': return 'Phiếu POS';
        case 'Đã thu demo': return 'Đã thu';
        case 'Đã quyết toán demo': return 'Đã quyết toán';
        case 'VT02': return 'Lễ tân';
        case 'PREVIEW-NV':
        case 'NV-DEMO': return 'Trần Quốc Bảo';
        default: return value;
    }
}
function leTanBadge(status) { return `<span class="staff-badge is-${leTanStatusClass(status)}">${esc(leTanLabel(status) || 'Chưa cập nhật')}</span>`; }
function leTanCustomer(id) { return leTanState.customers.find(item => item.id === id); }
function leTanPetsForCustomer(id) { const allowedPetIds = new Set(leTanAppointments().filter(item=>item.customerId===id).map(item=>item.petId)); return leTanState.pets.filter(pet=>pet.ownerId===id && allowedPetIds.has(pet.id)); }
function leTanPet(id) { return leTanState.pets.find(item => item.id === id); }
function leTanBookingPets(booking) {
    const ids = new Set([booking.petId, ...(Array.isArray(booking.petIds) ? booking.petIds : [])]);
    return [...ids].map(leTanPet).filter(Boolean);
}
function leTanAppointments() { return leTanState.appointments.filter(item => item.branchCode === leTanBranch); }
function leTanOrders() {
    const orders = leTanState.orders.filter(item => item.branchCode === leTanBranch);
    const receipts = leTanState.posReceipts.filter(b => b.branchCode === leTanBranch && canOpenReceipt(b)
        && !orders.some(order => order.id === b.id));
    return orders.concat(receipts.map(b => ({...b,channel:'POS',status:'Phiếu POS demo',
        paymentStatus:'Đã quyết toán (mẫu)',phone:leTanCustomer(b.customerId)?.phone || '—',shipping:0,cancelReason:''})));
}
function leTanLink(route, params = {}) {
    const list = route.replace('le-tan-chi-tiet-', 'le-tan-');
    const current = source.page.replace('le-tan-chi-tiet-', 'le-tan-');
    if (source.admin.preview && list === current && route !== source.page) {
        const query = new URLSearchParams(location.search);
        query.delete('id');
        params = {...Object.fromEntries(query), ...params};
    }
    return P.staffUrl(route, {tab:null,bill:null,...params});
}
function leTanPageHeading(titleText, action = '') {
    if (!titleText && !action) return '';
    return `<div class="staff-page-heading">${titleText ? `<h2>${esc(titleText)}</h2>` : ''}${action}</div>`;
}
function leTanStat(label, value, note, iconText, tone = '') {
    return `<article class="staff-stat-card ${tone ? 'is-' + tone : ''}"><div class="staff-stat-top"><span>${esc(label)}</span><span class="staff-stat-icon">${iconText}</span></div><strong>${value}</strong><small>${esc(note)}</small></article>`;
}
function leTanEmpty(titleText, detail) {
    return `<div class="staff-empty"><span class="staff-empty-icon">⌕</span><strong>${esc(titleText)}</strong><p>${esc(detail)}</p></div>`;
}
function leTanTable(headers, rows, emptyText = 'Không có dữ liệu phù hợp.', bookingTable = false) {
    if (!rows.length) return leTanEmpty(emptyText, 'Thử thay đổi từ khóa hoặc điều kiện lọc.');
    const key = headers.join('|');
    const pages = Math.ceil(rows.length / 5);
    const page = Math.max(1, Math.min(pages, leTanPages[key] || 1));
    const controls = pages > 1 ? `<nav class="staff-pagination" aria-label="Phân trang"><button class="staff-button staff-button-light" data-page-key="${esc(key)}" data-page="${page-1}" ${page===1?'disabled':''}>Trước</button><span>Trang ${page}/${pages} · ${rows.length} bản ghi</span><button class="staff-button staff-button-light" data-page-key="${esc(key)}" data-page="${page+1}" ${page===pages?'disabled':''}>Sau</button></nav>` : '';
    const tableClass = bookingTable ? 'staff-table staff-booking-table' : 'staff-table';
    return `<div class="staff-table-wrap"><table class="${tableClass}"><thead><tr>${headers.map(item => `<th scope="col">${item || 'Thao tác'}</th>`).join('')}</tr></thead><tbody>${rows.slice((page-1)*5,page*5).join('')}</tbody></table></div>${controls}`;
}

function leTanBookingRow(item, showReception = false) {
    const customer = leTanCustomer(item.customerId);
    const petNames = leTanBookingPets(item).map(pet => pet.name);
    return `<tr>
        <td><div><strong>${StaffTable.code(item.id)}</strong><small>${esc(item.kind)}</small></div></td>
        <td><strong>${esc(customer?.name || '—')}</strong></td>
        <td><strong>${StaffTable.pets(petNames)}</strong></td>
        ${leTanScheduleCell(item)}<td>${leTanBadge(item.status)}</td>
        ${showReception ? `<td>${leTanBadge(item.receptionStatus)}</td>` : ''}
        <td><a class="staff-table-link" href="${leTanLink('le-tan-chi-tiet-lich-dat',{id:item.id})}">Chi tiết</a></td>
    </tr>`;
}

function renderLeTanDashboard() { return ReceptionDashboard.render(); }
function renderLeTanAppointments() {
    const params=new URLSearchParams(location.search);
    const queue=['receive','handover','fees'].includes(params.get('queue'))?params.get('queue'):'all';
    const search=(params.get('q')||'').trim().toLocaleLowerCase('vi');
    const status=params.get('status')||'all';
    const kind=params.get('kind')||'all';
    const now=leTanTimestamp();
    const scheduled=item=>item.date+(item.time?' '+item.time:'');
    function priority(item){
        if(['Hoàn Thành','Đã Hủy','Từ Chối'].includes(item.status))return 4;
        if(StaffDemo.complete(item) || (item.status!=='Đang Thực Hiện' && scheduled(item)<now))return 0;
        if(item.status==='Đang Thực Hiện')return 1;
        return item.date===now.slice(0,10) ? 2 : 3;
    }
    const appointments=leTanAppointments().filter(item=>{
        const pet=leTanPet(item.petId),customer=leTanCustomer(item.customerId);
        const text=[item.id,pet?.name,customer?.name,customer?.phone,item.service].join(' ').toLocaleLowerCase('vi');
        const queueMatch=queue==='receive'?ReceptionDashboard.canReceive(item):queue==='handover'?ReceptionDashboard.canHandover(item):true;
        return queueMatch&&(!params.get("date")||params.get("date")===item.date)&&(!search||text.includes(search))&&(status==='all'||item.status===status)&&(kind==='all'||item.kind===kind);
    }).sort((a,b)=>{
        const rank=priority(a);
        return rank-priority(b) || (rank===4?-1:1)*scheduled(a).localeCompare(scheduled(b));
    });
    const rows = appointments.map(item => leTanBookingRow(item, true));
    const fees=appointments.flatMap(x=>(x.fees||[]).map(f=>`<tr><td><a class="staff-table-link" href="${leTanLink('le-tan-chi-tiet-lich-dat',{id:x.id})}">${StaffTable.code(x.id)}</a></td><td>${esc(f.type)}<small>${esc(f.note)}</small></td><td>${esc(f.reason)}</td><td>${esc(leTanLabel(f.author))}</td><td>${leTanMoney(f.amount)}</td><td>${leTanBadge(f.status)}</td></tr>`));
    const heading = {receive:'Lịch cần tiếp nhận', handover:'Lịch cần bàn giao'}[queue] || '';
    return `${leTanPageHeading(heading,queue==='fees'?'':`<a class="staff-button staff-button-light" href="${leTanLink('le-tan-lich-dat',{queue:'fees'})}">Danh sách phụ thu</a>`)}
        <section class="staff-card staff-filter-card"><form class="staff-filter-form" id="appointment-filter-form">
            <input type="hidden" name="queue" value="${queue}">
            <input name="date" type="date" aria-label="Ngày hẹn" value="${esc(params.get('date')||'')}">
            <label class="staff-search-field"><span>⌕</span><input type="search" name="q" value="${esc(params.get('q')||'')}" placeholder="Tìm mã lịch, khách hàng, số điện thoại..."></label>
            <select name="status" aria-label="Lọc trạng thái lịch"><option value="all">Tất cả trạng thái</option>${['Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành','Đã Hủy','Từ Chối'].map(item=>`<option value="${esc(item)}" ${status===item?'selected':''}>${esc(item)}</option>`).join('')}</select>
            <select name="kind" aria-label="Lọc loại dịch vụ"><option value="all">Tất cả dịch vụ</option><option value="Grooming" ${kind==='Grooming'?'selected':''}>Grooming</option><option value="Lưu trú" ${kind==='Lưu trú'?'selected':''}>Lưu trú</option><option value="Kết hợp" ${kind==='Kết hợp'?'selected':''}>Kết hợp</option></select>
            <button class="staff-button staff-button-primary" type="submit">Lọc dữ liệu</button>
            ${queue!=='all'?`<a class="staff-button staff-button-light" href="${leTanLink('le-tan-lich-dat')}">Tất cả lịch</a>`:''}
        </form></section>
        ${queue==='fees'?`<section class="staff-card"><h3>Phụ thu theo lịch đã lọc</h3>${leTanTable(['Lịch','Nội dung','Lý do','Người lập','Số tiền','Phản hồi'],fees)}</section>`:`<section class="staff-card"><div class="staff-card-heading"><div><h3>Danh sách lịch</h3><p>${appointments.length} lịch · Chi nhánh ${esc(leTanBranch)}</p></div></div>
            ${leTanTable(['Mã lịch','Khách hàng','Thú cưng','Thời gian','Trạng thái lịch','Tiếp nhận / bàn giao',''],rows,queue==='receive'?'Không có lịch đủ điều kiện tiếp nhận':'Không tìm thấy lịch phù hợp',true)}
        </section>`}`;
}

// VT02 demo — các khoản chờ hoặc bị từ chối không được tính vào số dư.
const leTanMethods = ['Tiền Mặt', 'Chuyển Khoản'];
const leTanFeeTypes = ['Dịch vụ bổ sung', 'Vật tư', 'Trả muộn', 'Khác'];

function leTanCostLine(label, amount, total = false) {
    return `<div class="staff-price-${total ? 'total' : 'line'}"><span>${esc(label)}</span><strong>${leTanMoney(amount || 0)}</strong></div>`;
}

function leTanServiceQuote(item) {
    const fees = item.fees || [];
    const approved = fees.filter(f => f.status === 'Đồng ý');
    const extra = approved.reduce((sum, f) => sum + f.amount, 0);
    const discount = item.discount ?? 0;
    const total = item.amount - discount + extra + (item.billingDraft?.goodsTotal || item.invoice?.goodsTotal || 0);
    const due = total - item.depositPaid - (item.prepaid ?? 0) - (item.billingDraft?.collected || 0);
    const pending = fees.some(f => !['Đồng ý','Từ chối'].includes(f.status));
    const active = item.receptionStatus === 'Đã tiếp nhận' && item.status === 'Đang Thực Hiện';
    const valid = [item.amount, item.depositPaid, discount, extra, total, due].every(n => Number.isSafeInteger(n) && n >= 0)
        && item.details.reduce((s,d)=>s+d.price*d.qty,0)===item.amount
        && Number.isSafeInteger(item.prepaid??0) && (item.prepaid??0)>=0 && discount <= item.amount && fees.every(f => Number.isSafeInteger(f.amount) && f.amount > 0
            && item.details.some(d=>d.id===f.detail && (f.type!=='Trả muộn'||d.room)));
    const canPay = !item.invoice && valid && !pending && StaffDemo.complete(item);
    return {fees, approved, extra, discount, total, due, valid, pending, canPay, editable: active && !item.invoice && !item.billingDraft};
}

function leTanFeesCard(item) {
    const q = leTanServiceQuote(item);
    if (!q.editable && !q.fees.length) return '';
    return `<section class="staff-card"><div class="staff-card-heading"><div>
        <h3>Phụ thu</h3></div>
        ${q.editable ? '<button class="staff-button staff-button-light" data-action="new-fee">Thêm phụ thu</button>' : ''}</div>
        <p class="staff-help-text">Chỉ tính các khoản phụ thu khách hàng đã đồng ý.</p>
        ${q.fees.map((fee, i) => `<div class="staff-fee">
            <div><strong>${esc(fee.type)} · ${leTanMoney(fee.amount)}</strong>
            <p>${esc(fee.note)} · ${esc(fee.reason)}</p><small>${esc(fee.detail)} · ${esc(leTanLabel(fee.author))} · ${esc(fee.date)}</small></div>
            ${leTanBadge(fee.status)}
        </div>`).join('') || '<p class="staff-help-text">Chưa có khoản phát sinh.</p>'}</section>`;
}

function leTanServiceCard(item) {
    const q = leTanServiceQuote(item);
    const bill = item.invoice;
    return `<section class="staff-card"><h3>Chi phí lịch đặt</h3>
        ${leTanCostLine('Dịch vụ', item.amount)}
        ${leTanCostLine('Sản phẩm sau ưu đãi', (bill || item.billingDraft)?.goodsTotal)}
        ${item.billingDraft ? leTanCostLine('Đã thu từng lần', item.billingDraft.collected) : ''}
        ${leTanCostLine('Giảm giá', -q.discount)}
        ${leTanCostLine('Phụ thu đã đồng ý', q.extra)}
        ${leTanCostLine('Tổng cộng', q.total)}
        ${leTanCostLine('Tiền cọc yêu cầu', item.depositRequired)}
        ${leTanCostLine('Tiền cọc đã xác nhận', item.depositPaid)}
        ${leTanCostLine('Đã trả ngoài cọc',item.prepaid||0)}
        ${bill ? leTanCostLine('Đã thu thêm', bill.collected) : ''}
        ${q.valid ? leTanCostLine('Còn phải thu', bill ? bill.remaining : q.due, true) : '<p role="alert">Kiểm tra lại số tiền và tiền cọc.</p>'}
        ${q.pending ? '<p class="staff-help-text">Cần phản hồi hết phụ thu trước khi chốt hóa đơn.</p>' : ''}
        ${q.canPay ? '<button class="staff-button staff-button-primary staff-wide-button" data-action="service-pay">Chi tiết thanh toán</button>' : ''}
        ${bill || item.status==='Hoàn Thành' ? counterLink(item) : ''}
        ${bill && canOpenReceipt(bill) ? '<button class="staff-button staff-button-light staff-wide-button" data-action="service-invoice">Xem hóa đơn mẫu</button>' : ''}
        <small>${paymentSimulationLabel}</small></section>`;
}

function leTanFeeDialog(item) {
    const q=leTanServiceQuote(item);
    if (!q.editable) return;
    modal(`<h2>Đề xuất phụ thu · ${esc(item.id)}</h2>
        <form id="staff-fee" class="staff-billing-form admin-form">
        <label>Chi tiết<select name="detail">${item.details.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}</select></label>
        <label>Loại phụ thu<select name="kind">${leTanFeeTypes.filter(t=>item.room||t!=='Trả muộn').map(t=>`<option>${t}</option>`).join('')}</select></label>
        <label>Nội dung<input required name="note" maxlength="300"></label>
        <label>Lý do<textarea required name="reason" maxlength="300"></textarea></label>
        <label>Số tiền (₫)<input required name="amount" type="number" min="1" step="1"></label>
        <span role="alert"></span><p class="staff-help-text">Khoản phụ thu mô phỏng này sẽ không được gửi cho khách.</p>
        <button class="staff-button staff-button-primary">Lưu đề xuất</button></form>`);
    const form=document.querySelector('#staff-fee');
    form.onsubmit=e=>{
        e.preventDefault();
        if(!form.isConnected || !leTanServiceQuote(item).editable) return;
        const v=Object.fromEntries(new FormData(form)), amount=Number(v.amount);
        const line=item.details.find(d=>d.id===v.detail);
        if (!line || !v.reason.trim() || !v.note.trim() || !leTanFeeTypes.includes(v.kind)
            || (v.kind==='Trả muộn' && (!line.room || leTanTimestamp()<=item.end))
            || !Number.isSafeInteger(amount) || amount<=0 || !Number.isSafeInteger(q.fees.reduce((s,f)=>s+f.amount,item.amount)+amount)) {
            form.querySelector('[role=alert]').textContent='Kiểm tra nội dung, lý do và số tiền. Trả muộn chỉ áp dụng cho phòng đã quá giờ.';
            return;
        }
        (item.fees??=[]).push({type:v.kind,note:v.note.trim(),reason:v.reason.trim(),detail:v.detail,amount,author:'VT02',status:'Chờ phản hồi',date:leTanTimestamp()});
        if(!saveLeTanData()) { item.fees.pop(); return; }
        closeModal(); renderLeTan(); notify('Đã lưu đề xuất phụ thu.');
    };
}

function approvalError(x) {
    if(!x.available || !x.details.length || x.capacity<=0 || x.details.some(d=>d.available===false)) return 'Hết suất phục vụ.';
    if(![x.depositPaid,x.depositRequired].every(n=>Number.isSafeInteger(n)&&n>=0)||x.depositPaid<x.depositRequired) return 'Chưa đủ cọc.';
    if(x.details.some(d=>d.room) && (!x.room||x.roomAvailable===false||leTanAppointments().some(y=>y.id!==x.id && y.room===x.room && ['Chờ vệ sinh','Đang vệ sinh'].includes(y.roomStatus)))) return 'Hết phòng.';
    const start=y=>y.date+' '+y.time;
    for(const y of leTanAppointments()) {
        if(x.id===y.id||!['Đã Xác Nhận','Đang Thực Hiện'].includes(y.status)) continue;
        if(start(x)>=y.end || start(y)>=x.end) continue;
        if(x.petId===y.petId) return 'Trùng lịch thú cưng.';
        if(x.room && x.room===y.room) return 'Trùng phòng.';
        if(x.details.some(d=>!d.room && d.employee && y.details.some(t=>!t.room && d.employee===t.employee))) return 'Nhân viên đã có lịch.';
    }
    return '';
}
function renderLeTanAppointmentDetail() {
    const id = new URLSearchParams(location.search).get('id');
    const item = leTanAppointments().find(record => record.id === id);
    if (!item) return `${leTanEmpty('Không tìm thấy lịch đặt', 'Lịch không tồn tại hoặc không thuộc chi nhánh của bạn.')}`;
    const customer = leTanCustomer(item.customerId);
    const pets = leTanBookingPets(item);
    const canApprove = item.status === 'Chờ Duyệt' && !approvalError(item);
    const canReceive = item.date===StaffDemo.today() && item.status==='Đã Xác Nhận' && item.receptionStatus === 'Chưa tiếp nhận';
    const canHandover = StaffDemo.complete(item);
    const actions = `<div class="staff-action-stack">
        ${item.status === 'Chờ Duyệt' ? `<button class="staff-button staff-button-primary" data-action="approve-booking" data-id="${esc(item.id)}" ${canApprove?'':'disabled'}>Duyệt lịch đặt</button><button class="staff-button staff-button-danger-outline" data-action="reject-booking" data-id="${esc(item.id)}">Từ chối lịch</button>${!canApprove?'<p class="staff-help-text">Chưa đủ điều kiện duyệt: cần kiểm tra tiền cọc và khả năng phục vụ.</p>':''}` : ''}
        ${canReceive ? `<button class="staff-button staff-button-primary" data-action="receive-pet" data-id="${esc(item.id)}">Ghi nhận tiếp nhận thú cưng</button>` : ''}
        ${canHandover ? `<button class="staff-button staff-button-primary" data-action="handover-pet" data-id="${esc(item.id)}">Xác nhận bàn giao thú cưng</button>` : ''}
        ${item.receptionStatus === 'Đã tiếp nhận' && !StaffDemo.complete(item) ? '<p class="staff-help-text">Chờ nhân viên chăm sóc cập nhật dịch vụ hoàn thành trước khi lễ tân bàn giao thú cưng.</p>' : ''}
        ${!canApprove && !canReceive && !canHandover && item.status !== 'Chờ Duyệt' ? '<p class="staff-help-text">Không có thao tác lễ tân khả dụng ở trạng thái hiện tại.</p>' : ''}
    </div>`;
    return `${leTanPageHeading(item.id, `<a class="staff-button staff-button-light" href="${leTanLink('le-tan-lich-dat')}">← Quay lại</a>`)}
        <div class="staff-detail-grid"><div class="staff-detail-main">
            <section class="staff-card"><div class="staff-card-heading"><div><span class="staff-section-kicker">THÔNG TIN LỊCH</span><h3>${esc(item.service)}</h3></div>${leTanBadge(item.status)}</div>
                <div class="staff-detail-facts"><div><small>Mã lịch</small><strong>${esc(item.id)}</strong></div><div><small>Loại dịch vụ</small><strong>${esc(item.kind)}</strong></div><div><small>Ngày sử dụng</small><strong>${leTanDate(item.date)}</strong></div><div><small>Giờ dự kiến</small><strong>${esc(item.time)}</strong></div><div><small>Chi nhánh</small><strong>${esc(leTanBranchName)}</strong></div><div><small>Phòng</small><strong>${esc(item.room || 'Không áp dụng')}</strong></div></div>
            </section>
            <section class="staff-card"><div class="staff-card-heading"><div><h3>Người đặt lịch</h3></div><a class="staff-text-link" href="${leTanLink('le-tan-chi-tiet-khach-hang',{id:customer?.id || ''})}">Hồ sơ khách →</a></div>
                <div class="staff-person-row"><span class="staff-person-avatar">${esc((customer?.name || 'K').slice(0,1))}</span><div><strong>${esc(customer?.name || 'Khách hàng')}</strong><small>${esc(customer?.id || '—')}</small><small>Điện thoại: ${esc(customer?.phone || '—')}</small></div></div>
            </section>
            ${pets.map(pet => `<section class="staff-card"><div class="staff-card-heading"><div><span class="staff-section-kicker">THÚ CƯNG</span><h3>${esc(pet.name)}</h3></div><span class="staff-pet-tag">${esc(pet.species || '')}</span></div>
                <div class="staff-detail-facts"><div><small>Giống</small><strong>${esc(pet.breed || '—')}</strong></div><div><small>Cân nặng</small><strong>${pet.weight ? esc(pet.weight) + ' kg' : '—'}</strong></div><div><small>Ghi chú sức khỏe</small><strong>${esc(StaffDemo.displayText(pet.note || '') || 'Chưa có ghi chú')}</strong></div></div>
            </section>`).join('') || '<section class="staff-card"><h3>Thú cưng</h3><p>Chưa có thông tin thú cưng.</p></section>'}
            <section class="staff-card"><div class="staff-card-heading"><div><h3>Tiếp nhận và phục vụ</h3></div></div>
                <div class="staff-progress-list"><div><span>Trạng thái dịch vụ</span>${leTanBadge(item.serviceStatus)}</div><div><span>Tiếp nhận / bàn giao</span>${leTanBadge(item.receptionStatus)}</div>${item.room?`<div><span>Nhận phòng thực tế</span><strong>${leTanDateTime(item.checkIn)}</strong></div><div><span>Trả phòng thực tế</span><strong>${leTanDateTime(item.checkOut)}</strong></div>`:''}</div>
            </section>
            <section class="staff-card"><h3>Chi tiết và nhật ký</h3>
            <p>Trả dự kiến · ${esc(item.end)} · Thực tế · ${esc(item.handedOverAt||item.checkOut||'—')}</p>
            <p>${esc(item.roomStatus||'')}</p>
            ${item.status==='Chờ Duyệt'?`<p>${esc(approvalError(item)||'Đã đủ tiền cọc và có lịch trống')}</p>`:''}
            ${item.details.map(d=>`<h4>${esc(d.name)} · ${esc(leTanLabel(d.employee)||'Chưa phân công')}</h4>
                <p>${esc(d.status)} · ${leTanMoney(d.price)} · ${esc(d.start||'—')} → ${esc(d.finish||'—')}</p>
                ${(d.logs||[]).map(l=>`<p>${esc(l.createdAt)} · ${esc(leTanLabel(l.employee))} · ${esc(l.step||l.activity)} · ${esc(l.note)}</p>`).join('')}`).join('')}</section>
            ${leTanFeesCard(item)}
        </div><aside class="staff-detail-side">${leTanServiceCard(item)}
            <section class="staff-card"><h3>Xử lý lịch đặt</h3>${actions}</section>
            <section class="staff-card staff-note-card"><strong>Ghi chú của khách</strong><p>${esc(StaffDemo.displayText(item.note || '') || 'Không có ghi chú.')}</p></section>
            ${[['Từ chối',item.rejectReason,item.rejectedAt],['Tiếp nhận',[item.intakeCondition,item.receptionNote].filter(Boolean).join(' · '),item.checkedInAt],['Bàn giao',item.handoverNote,item.handedOverAt]].filter(([,note,time])=>note||time).map(([title,note,time])=>`<section class="staff-card staff-note-card"><strong>${title} · ${esc(time)}</strong><p>${esc(note||'—')}</p></section>`).join('')}
        </aside></div>`;
}

function renderLeTanOrders() {
    const params = new URLSearchParams(location.search);
    const search = (params.get('q') || '').trim().toLowerCase();
    const status = params.get('status') || 'all';
    const priority = {'Chờ Xử Lý':0,'Đang Xử Lý':1,'Đang Chuẩn Bị':1,'Đã Đóng Gói':1,'Đang Giao':2,'Chờ Thanh Toán':2};
    const rank = item => priority[item.status] ?? 3;
    const orders = leTanOrders().filter(item => {
        const text = [item.id, item.customerName, item.phone, item.items.map(x=>x.name).join(' ')].join(' ').toLowerCase();
        return (!search || text.includes(search)) && (status === 'all' || item.status === status);
    }).sort((a,b)=>rank(a)-rank(b) || b.date.localeCompare(a.date));
    const rows = orders.map(item => `<tr><td><strong>${StaffTable.code(item.id)}</strong><small>${esc(item.channel)}</small></td><td><strong>${esc(item.customerName)}</strong><small>${esc(item.phone)}</small></td><td>${esc(item.items.length)} sản phẩm<small>${esc(item.items.map(x=>x.name).join(', '))}</small></td><td>${leTanDateTime(item.date)}</td><td>${leTanBadge(item.status)}</td><td><strong>${leTanMoney(item.total)}</strong></td><td><a class="staff-table-link" href="${leTanLink('le-tan-chi-tiet-don-hang',{id:item.id})}">Chi tiết</a></td></tr>`);
    return `<section class="staff-card staff-filter-card"><form class="staff-filter-form" id="order-filter-form"><label class="staff-search-field"><span>⌕</span><input type="search" name="q" value="${esc(params.get('q')||'')}" placeholder="Mã đơn, tên khách hàng, số điện thoại..."></label>
            <select name="status" aria-label="Lọc trạng thái"><option value="all">Tất cả trạng thái</option>${['Chờ Thanh Toán','Chờ Xử Lý','Đang Xử Lý','Đang Chuẩn Bị','Đã Đóng Gói','Đang Giao','Hoàn Thành','Đã Hủy','Phiếu POS demo'].map(item=>`<option value="${esc(item)}" ${status===item?'selected':''}>${esc(leTanLabel(item))}</option>`).join('')}</select><button class="staff-button staff-button-primary" type="submit">Lọc dữ liệu</button></form></section>
        <section class="staff-card"><div class="staff-card-heading"><div><h3>${orders.length} đơn hàng</h3></div><span class="staff-muted-label">${esc(leTanBranch)}</span></div>${leTanTable(['Mã đơn','Khách hàng','Sản phẩm','Ngày tạo','Trạng thái','Tổng tiền',''],rows,'Không tìm thấy đơn hàng')}</section>`;
}

function renderLeTanOrderDetail() {
    const id = new URLSearchParams(location.search).get('id');
    const item = leTanOrders().find(record => record.id === id);
    if (!item) return `${leTanEmpty('Không tìm thấy đơn hàng', 'Đơn hàng không tồn tại hoặc không thuộc chi nhánh của bạn.')}`;
    const actionHtml = item.status==='Chờ Xử Lý' && item.channel==='Trực Tuyến'
        ? `<button class="staff-button staff-button-primary" data-action="approve-order" data-id="${esc(id)}">Duyệt đơn</button><button class="staff-button staff-button-danger-outline" data-action="cancel-order" data-id="${esc(item.id)}">Hủy đơn</button>`
        : leTanState.posReceipts.some(x=>x.branchCode===leTanBranch&&x.id===id)
            ? `<button class="staff-button staff-button-primary" data-action="receipt" data-id="${esc(id)}">Xem lại phiếu POS</button>`
            : '<p>Đơn ở trạng thái chỉ xem.</p>';
    return `${leTanPageHeading(item.id, `<a class="staff-button staff-button-light" href="${leTanLink('le-tan-don-hang')}">← Quay lại</a>`)}
        <div class="staff-detail-grid"><div class="staff-detail-main"><section class="staff-card"><div class="staff-card-heading"><div><h3>${esc(item.channel === 'POS' ? 'Đơn bán tại quầy' : 'Đơn mua trực tuyến')}</h3></div>${leTanBadge(item.status)}</div>
            <div class="staff-detail-facts"><div><small>Mã đơn</small><strong>${esc(item.id)}</strong></div><div><small>Ngày tạo</small><strong>${leTanDateTime(item.date)}</strong></div><div><small>Kênh bán</small><strong>${esc(item.channel)}</strong></div><div><small>Chi nhánh</small><strong>${esc(leTanBranchName)}</strong></div></div></section>
            <section class="staff-card"><div class="staff-card-heading"><div><h3>Chi tiết sản phẩm</h3></div></div><div class="staff-order-items">${item.items.map(product=>`<div class="staff-order-item"><div><strong>${esc(product.name)}</strong><small>${esc(product.sku)} · SL ${esc(product.qty)}</small></div><strong>${leTanMoney(product.price*product.qty)}</strong></div>`).join('')}</div></section>
            <section class="staff-card"><div class="staff-card-heading"><div><span class="staff-section-kicker">NGƯỜI NHẬN</span><h3>${esc(item.customerName)}</h3></div></div><div class="staff-detail-facts"><div><small>Số điện thoại</small><strong>${esc(item.phone)}</strong></div><div><small>Mã khách hàng</small><strong>${esc(item.customerId || 'Khách tại quầy')}</strong></div></div></section>
        </div><aside class="staff-detail-side"><section class="staff-card"><h3>Giá trị đơn hàng</h3><div class="staff-price-line"><span>Tiền hàng</span><strong>${leTanMoney(item.subtotal)}</strong></div><div class="staff-price-line"><span>Phí giao hàng</span><strong>${leTanMoney(item.shipping)}</strong></div><div class="staff-price-line"><span>Giảm giá</span><strong>− ${leTanMoney(item.discount || 0)}</strong></div><div class="staff-price-total"><span>Tổng cộng</span><strong>${leTanMoney(item.total)}</strong></div><div class="staff-payment-note">Thanh toán: <strong>${esc(item.payment)}</strong><br>Trạng thái: ${esc(leTanLabel(item.paymentStatus))}</div>${item.channel === 'POS' || ['Đã thu demo','Đã quyết toán demo'].includes(item.paymentStatus) ? `<small>${paymentSimulationLabel}</small>` : ''}</section>
            <section class="staff-card"><h3>Xử lý đơn</h3><div class="staff-action-stack">${actionHtml}</div></section>
            <section class="staff-card"><strong>${esc(StaffDemo.displayText(item.address || '') ||'Tại quầy')}</strong>${(item.history||[]).map(h=>`<p>${esc(StaffDemo.displayText(h))}</p>`).join('')}</section>
            ${item.cancelReason?`<section class="staff-card staff-note-card"><strong>Lý do hủy</strong><p>${esc(item.cancelReason)}</p></section>`:''}
        </aside></div>`;
}

function renderLeTanCustomers() {
    const params = new URLSearchParams(location.search);
    const search = (params.get('q') || '').trim().toLowerCase();
    const customers = leTanState.customers.filter(customer => {
        const hasBranchTransaction = leTanAppointments().some(item=>item.customerId===customer.id) || leTanOrders().some(item=>item.customerId===customer.id);
        const text = [customer.id, customer.name, customer.phone, ...leTanPetsForCustomer(customer.id).flatMap(p=>[p.id,p.name,p.species,p.breed])].join(' ').toLowerCase();
        return hasBranchTransaction && (!search || text.includes(search));
    });
    const rows = customers.map(customer => `<tr><td><strong>${StaffTable.code(customer.id)}</strong></td><td><strong>${esc(customer.name)}</strong></td><td>${esc(customer.phone)}</td><td>${StaffTable.pets(leTanPetsForCustomer(customer.id).map(p=>p.name))}</td><td>${leTanAppointments().filter(item=>item.customerId===customer.id).length} lịch đặt</td><td><a class="staff-table-link" href="${leTanLink('le-tan-chi-tiet-khach-hang',{id:customer.id})}">Chi tiết</a></td></tr>`);
    return `<section class="staff-card staff-filter-card"><form class="staff-filter-form" id="customer-filter-form"><label class="staff-search-field"><span>⌕</span><input type="search" name="q" value="${esc(params.get('q')||'')}" placeholder="Tìm theo tên, mã khách hàng hoặc số điện thoại..."></label><button class="staff-button staff-button-primary" type="submit">Tìm kiếm</button></form></section>
        <section class="staff-card">${leTanTable(['Mã khách','Họ tên','Số điện thoại','Thú cưng','Lịch đặt',''],rows,'Không tìm thấy khách hàng')}</section>`;
}

function renderLeTanCustomerDetail() {
    const id = new URLSearchParams(location.search).get('id');
    const customer = leTanState.customers.find(item=>item.id===id);
    const allowed = customer && (leTanAppointments().some(item=>item.customerId===id) || leTanOrders().some(item=>item.customerId===id));
    if (!allowed) return `${leTanEmpty('Không tìm thấy khách hàng', 'Khách hàng không thuộc phạm vi tra cứu của chi nhánh.')}`;
    const pets = leTanPetsForCustomer(customer.id);
    const appointments = leTanAppointments().filter(item=>item.customerId===id);
    const orders = leTanOrders().filter(item=>item.customerId===id);
    return `${leTanPageHeading('', `<a class="staff-button staff-button-light" href="${leTanLink('le-tan-khach-hang')}">← Quay lại</a>`)}
        <div class="staff-detail-grid"><div class="staff-detail-main"><section class="staff-card"><div class="staff-person-row"><span class="staff-person-avatar is-large">${esc(customer.name.slice(0,1))}</span><div><span class="staff-section-kicker">KHÁCH HÀNG ${esc(customer.id)}</span><h3>${esc(customer.name)}</h3></div></div><div class="staff-detail-facts"><div><small>Số điện thoại</small><strong>${esc(customer.phone)}</strong></div><div><small>Email</small><strong>${esc(customer.email)}</strong></div><div><small>Địa chỉ</small><strong>${esc(StaffDemo.displayText(customer.address))}</strong></div></div></section>
            <section class="staff-card"><div class="staff-card-heading"><div><h3>${pets.length} thú cưng</h3></div></div><div class="staff-pet-grid">${pets.map(pet=>`<article class="staff-pet-card"><span class="staff-pet-avatar">${pet.species==='Mèo'?'🐱':'🐶'}</span><div><strong>${esc(pet.name)}</strong><small>${esc(pet.species)} · ${esc(pet.breed)}</small><small>${esc(pet.weight)} kg</small><p>${esc(StaffDemo.displayText(pet.note || '') || 'Chưa có ghi chú sức khỏe.')}</p></div></article>`).join('')}</div></section>
            <section class="staff-card"><div class="staff-card-heading"><div><h3>Các lần sử dụng dịch vụ</h3></div></div>${leTanTable(['Mã lịch','Thú cưng','Dịch vụ','Thời gian','Trạng thái'],appointments.map(item=>`<tr><td>${StaffTable.code(item.id)}</td><td>${StaffTable.pets(leTanBookingPets(item).map(pet => pet.name))}</td><td>${esc(item.service)}</td>${leTanScheduleCell(item)}<td>${leTanBadge(item.status)}</td></tr>`),'Chưa có lịch đặt tại chi nhánh',true)}</section>
        </div><aside class="staff-detail-side"><section class="staff-card"><h3>Lịch sử mua hàng (${orders.length})</h3>${orders.length?orders.map(item=>`<div class="staff-history-row"><div><strong>${esc(item.id)}</strong><small>${leTanDateTime(item.date)}</small></div><div>${leTanBadge(item.status)}<strong>${leTanMoney(item.total)}</strong></div></div>`).join(''):leTanEmpty('Chưa có đơn hàng','Khách chưa có đơn tại chi nhánh này.')}</section><section class="staff-card staff-note-card"><strong>Lưu ý quyền truy cập</strong><p>Thông tin được hiển thị ở mức cần thiết để hỗ trợ khách hàng. Không chỉnh sửa hồ sơ hoặc xem dữ liệu ngoài chi nhánh.</p></section></aside></div>`;
}

function renderLeTanPOS() {
    const x = selectedBooking();
    const service = bookingChoice === 'yes';
    const q = leTanPOSQuote();
    const products = availableProducts();
    const bill = x && serviceInvoiceReady(x) ? serviceBill(x) : null;
    const due = q.total + (bill?.remaining || 0);
    return `<div class="counter">
        <div class="counter-main">
            <section class="counter-box">
                <div class="counter-switch" id="booking-workflow" role="radiogroup" aria-label="Loại giao dịch">
                    ${[['no','Chỉ mua hàng','bag'],['yes','Có sử dụng dịch vụ','calendar']].map(([key,title,icon]) =>
                        `<label><input type="radio" name="booking-choice" value="${key}" ${bookingChoice===key?'checked':''}>${posIcon(icon)}${title}</label>`).join('')}
                </div>
                ${service ? x ? bookingDetails(x) : bookingSelector() : leTanPOSFields()}
            </section>
            <section class="counter-box">
                <h2>${posIcon('box')} Chọn sản phẩm <small>${products.length} SKU</small></h2>
                <div class="counter-tools">
                    <label>${posIcon('search')}<input type="search" id="pos-search" aria-label="Tìm sản phẩm" placeholder="Tên sản phẩm hoặc SKU" value="${esc(productQuery)}"></label>
                    <select id="pos-category" aria-label="Danh mục"><option value="">Tất cả danh mục</option>
                        ${[...new Set(products.map(p=>p.category))].map(c=>`<option ${category===c?'selected':''}>${esc(c)}</option>`).join('')}
                    </select>
                </div>
                <div class="counter-grid">${productTiles(products)}</div>
            </section>
        </div>
        <button class="counter-mobile" aria-controls="counter-panel">${posIcon('bag')} Chi tiết thanh toán · ${leTanMoney(due)}</button>
        <aside id="counter-panel" class="counter-box">
            <h2>${posIcon('receipt')} Chi tiết thanh toán <button class="counter-close" aria-label="Đóng thanh toán">×</button></h2>
            ${cartTotals(q,bill,due,products)}
        </aside>
    </div>`;
}

function renderLeTan() {
    const root = document.querySelector('#staff-app');
    if (!root) return;
    const view = root.dataset.view;
    const renderers = {
        dashboard: renderLeTanDashboard,
        billing: renderBilling,
        appointments: renderLeTanAppointments,
        'appointment-detail': renderLeTanAppointmentDetail,
        orders: renderLeTanOrders,
        'order-detail': renderLeTanOrderDetail,
        customers: renderLeTanCustomers,
        'customer-detail': renderLeTanCustomerDetail,
        pos: renderLeTanPOS,
    };
    const renderer = renderers[view];
    if (!renderer) {
        root.innerHTML = leTanEmpty('Chức năng chưa sẵn sàng','Vui lòng chọn một mục khác trong menu.');
        return;
    }
    if (!leTanBranch || source.role !== 'VT02') { root.innerHTML = leTanEmpty('Không có quyền', 'Cần tài khoản lễ tân có chi nhánh hợp lệ.'); return; }
    const previous = root.querySelector('#counter-panel');
    const scroll = previous?.scrollTop;
    const active = root.contains(document.activeElement) ? document.activeElement : null;
    try { root.innerHTML = P.html(renderer()); } catch { root.innerHTML = leTanEmpty('Không thể tải dữ liệu', 'Vui lòng tải lại trang. Nếu lỗi vẫn tiếp diễn, hãy liên hệ quản lý chi nhánh.'); return; }
    root.querySelectorAll('.staff-table').forEach(table=>{const labels=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim());table.querySelectorAll('tbody tr').forEach(row=>row.querySelectorAll('td').forEach((cell,i)=>cell.dataset.label=labels[i]||''));});
    bindBilling(root);
    for (const id of ['pos-customer','pos-voucher']) {
        root.querySelector('#' + id)?.addEventListener('change', event => {
            if (id === 'pos-customer') leTanPOSCustomer = event.target.value;
            else leTanVoucher = event.target.value;
            renderLeTan();
            document.getElementById(id)?.focus();
        });
    }
    root.querySelectorAll('[data-page-key]').forEach(button=>button.addEventListener('click',()=>{leTanPages[button.dataset.pageKey]=Number(button.dataset.page);renderLeTan();}));
    root.querySelectorAll('form:not(#bill-filter)').forEach(form=>form.addEventListener('submit',event=>{
        event.preventDefault();
        const data = new FormData(form);
        const params = new URLSearchParams();
        for (const [key,value] of data.entries()) if (String(value).trim()) params.set(key,String(value));
        const route = view === 'appointments' ? 'le-tan-lich-dat' : view === 'orders' ? 'le-tan-don-hang' : 'le-tan-khach-hang';
        location.assign(leTanLink(route,Object.fromEntries(params.entries())));
    }));
    if (view === 'pos') {
        bindCounter(root);
        if (scroll) root.querySelector('#counter-panel').scrollTop = scroll;
        if (active?.dataset.sku) {
            const same = [...root.querySelectorAll('[data-sku]')].find(el =>
                el.dataset.action===active.dataset.action && el.dataset.sku===active.dataset.sku);
            same?.focus({preventScroll:true});
        }
    }
}

function leTanOpenReasonModal(type,id) {
    const cancel=type==='order';
    modal(`<h2>${cancel?'Hủy đơn':'Từ chối lịch'} · ${esc(id)}</h2><p>Nhập lý do có ít nhất 5 ký tự. Thao tác mô phỏng này sẽ không gửi thông báo cho khách.</p><label class="staff-form-label" for="staff-action-reason">Lý do <span>*</span></label><textarea id="staff-action-reason" class="staff-modal-textarea" rows="4" maxlength="500" required placeholder="Nhập lý do cụ thể..."></textarea><div class="staff-modal-actions"><button class="staff-button staff-button-light" type="button" onclick="closeModal()">Quay lại</button><button id="staff-reject-booking" class="staff-button staff-button-danger" type="button">${cancel?'Hủy đơn':'Từ chối lịch'}</button></div>`);
    document.querySelector('#staff-reject-booking')?.addEventListener('click',()=>{
        if(!cancel) return leTanConfirmReason(id);
        const input=document.querySelector('#staff-action-reason');
        const order=leTanOrders().find(x=>x.id===id && x.channel==='Trực Tuyến');
        if(!order||order.status!=='Chờ Xử Lý') return notify('Đơn không thể hủy.');
        if(input.value.trim().length<5){input.focus();return notify('Nhập ít nhất 5 ký tự.')}
        order.cancelReason=input.value.trim();
        order.status='Đã Hủy';order.history.push(leTanTimestamp()+' · VT02 hủy đơn');
        if(saveLeTanData()){closeModal();renderLeTan();notify('Đã hủy đơn.')}
    });
}
function leTanConfirmReason(id) {
    const input=document.querySelector('#staff-action-reason'),reason=input?.value.trim()||'';
    if(reason.length<5){input?.focus();notify('Vui lòng nhập lý do ít nhất 5 ký tự.');return;}
    const item=leTanAppointments().find(record=>record.id===id);
    if(!item||item.status!=='Chờ Duyệt'){closeModal();notify('Lịch đã thay đổi trạng thái, vui lòng tải lại.');return;}
    item.status='Từ Chối';item.rejectReason=reason;item.rejectedAt=leTanTimestamp();
    if(!saveLeTanData())return;closeModal();renderLeTan();notify('Đã từ chối lịch đặt.');
}function leTanApproveBooking(id) {
    const item = leTanAppointments().find(record=>record.id===id);
    if (!item || item.status !== 'Chờ Duyệt') { notify('Lịch không còn ở trạng thái chờ duyệt.'); return; }
    if (approvalError(item)) { notify('Lịch chưa đủ điều kiện về khả năng phục vụ hoặc tiền cọc.'); return; }
    modal(`<h2>Xác nhận duyệt lịch?</h2><p>Bạn đang duyệt lịch <strong>${esc(id)}</strong> tại ${esc(leTanBranchName)}. Hãy kiểm tra dịch vụ, thời gian và tiền cọc. Lịch mô phỏng này không giữ chỗ thật.</p><div class="staff-modal-actions"><button class="staff-button staff-button-light" onclick="closeModal()">Kiểm tra lại</button><button class="staff-button staff-button-primary" onclick="leTanConfirmApproveBooking('${esc(id)}')">Xác nhận duyệt</button></div>`);
}
function leTanConfirmApproveBooking(id) {
    const item = leTanAppointments().find(record=>record.id===id);
    if (!item || item.status !== 'Chờ Duyệt' || approvalError(item)) { closeModal(); notify('Lịch không còn đủ điều kiện duyệt.'); return; }
    item.status='Đã Xác Nhận'; item.approvedBy='VT02'; item.approvedAt=new Date().toLocaleString('vi-VN');
    if (!saveLeTanData()) return; closeModal(); renderLeTan(); notify('Đã duyệt lịch đặt.');
}
function leTanReceivePet(id) {
    const item=leTanAppointments().find(record=>record.id===id);
    if(!item||item.date!==StaffDemo.today()||approvalError(item)||item.status!=='Đã Xác Nhận'||item.receptionStatus!=='Chưa tiếp nhận'){notify('Không thể tiếp nhận lịch ở trạng thái hiện tại.');return;}
    const pet=leTanPet(item.petId);
    modal(`<h2>Tiếp nhận thú cưng</h2><p>${esc(pet?.name||'Thú cưng')} · lịch ${esc(item.id)} · ${esc(leTanBranchName)}</p><label class="staff-form-label" for="staff-intake-condition">Tình trạng ban đầu <span>*</span></label><select id="staff-intake-condition" class="staff-modal-select" required><option value="">Chọn tình trạng</option><option>Ổn định theo quan sát</option><option>Cần theo dõi thêm</option><option>Cần báo nhân viên chăm sóc</option></select><label class="staff-form-label" for="staff-intake-note">Ghi chú tiếp nhận</label><textarea id="staff-intake-note" class="staff-modal-textarea" rows="3" maxlength="500" placeholder="Thông tin khách bàn giao, vật dụng kèm theo..."></textarea><div class="staff-modal-actions"><button class="staff-button staff-button-light" type="button" onclick="closeModal()">Quay lại</button><button id="staff-confirm-intake" class="staff-button staff-button-primary" type="button">Xác nhận tiếp nhận</button></div>`);
    document.querySelector('#staff-confirm-intake')?.addEventListener('click',()=>{
        const condition=document.querySelector('#staff-intake-condition')?.value||'',note=document.querySelector('#staff-intake-note')?.value.trim()||'';
        if(!condition){document.querySelector('#staff-intake-condition')?.focus();notify('Hãy chọn tình trạng ban đầu.');return;}
        const latest=leTanAppointments().find(record=>record.id===id);
        if(!latest||latest.date!==StaffDemo.today()||approvalError(latest)||latest.status!=='Đã Xác Nhận'||latest.receptionStatus!=='Chưa tiếp nhận'){closeModal();notify('Lịch không còn đủ điều kiện tiếp nhận.');return;}
        latest.receptionStatus='Đã tiếp nhận';latest.intakeCondition=condition;latest.receptionNote=note;latest.checkedInAt=leTanTimestamp();
        latest.status='Đang Thực Hiện';
        if(latest.room){
            latest.checkIn=leTanTimestamp(); latest.roomStatus='Đang sử dụng';
            latest.details.find(d=>d.room).status='Đang lưu trú';
        }
        StaffDemo.updateProgress(latest);
        if(!saveLeTanData())return;closeModal();renderLeTan();notify('Đã tiếp nhận thú cưng.');
    });
}
function leTanHandoverPet(id) {
    const item=leTanAppointments().find(record=>record.id===id);
    if(!item||!StaffDemo.complete(item)){notify('Chỉ bàn giao khi đã tiếp nhận và dịch vụ hoàn thành.');return;}
    const quote = leTanServiceQuote(item);
    if (!quote.valid || quote.pending) return notify('Kiểm tra số tiền và phản hồi phụ thu trước khi bàn giao.');
    const pet = leTanPet(item.petId), remaining = item.invoice?.remaining ?? quote.due;
    if(item.billingDraft || remaining!==0) return notify('Cần thu đủ số dư trước khi bàn giao.');
    modal(`<h2>Bàn giao thú cưng</h2><p>${esc(pet?.name||'Thú cưng')} · lịch ${esc(item.id)} · dịch vụ ${esc(item.serviceStatus)}</p><div class="staff-price-line"><span>Số tiền còn lại</span><strong>${leTanMoney(remaining)}</strong></div><p class="staff-help-text">Bàn giao không tự ghi nhận thanh toán. Có thể xem lại số dư trong chi tiết lịch.</p><label class="staff-form-label" for="staff-handover-note">Ghi chú bàn giao</label><textarea id="staff-handover-note" class="staff-modal-textarea" rows="3" maxlength="500" placeholder="Người nhận, vật dụng hoặc lưu ý..."></textarea><div class="staff-modal-actions"><button class="staff-button staff-button-light" type="button" onclick="closeModal()">Quay lại</button><button id="staff-confirm-handover" class="staff-button staff-button-primary" type="button">Xác nhận bàn giao</button></div>`);
    document.querySelector('#staff-confirm-handover')?.addEventListener('click',()=>{
        const latest=leTanAppointments().find(record=>record.id===id);
        if(!latest||!StaffDemo.complete(latest)||leTanServiceQuote(latest).pending||(latest.invoice?.remaining??leTanServiceQuote(latest).due)!==0){closeModal();notify('Lịch không còn đủ điều kiện bàn giao.');return;}
        latest.receptionStatus='Đã bàn giao';latest.handoverNote=document.querySelector('#staff-handover-note')?.value.trim()||'';latest.handedOverAt=leTanTimestamp();latest.status='Hoàn Thành';latest.serviceStatus='Hoàn Thành';
        if(latest.room){
            latest.checkOut=leTanTimestamp();latest.roomStatus='Chờ vệ sinh';
            const room=latest.details.find(d=>d.room);
            room.status='Đã trả phòng';room.finish=latest.checkOut;
        }
        if(!saveLeTanData())return;closeModal();renderLeTan();notify('Đã bàn giao thú cưng.');
    });
}function leTanAddPOS(sku) {
    const product = availableProducts().find(item=>item.sku===sku&&item.branchCode===leTanBranch);
    if (!product || product.stock<=0) return;
    const item = leTanCart.find(row=>row.sku===sku);
    if (item) {
        if (item.qty >= product.stock) { notify('Đã đạt số lượng tối đa hiện có tại chi nhánh.'); return; }
        item.qty += 1;
    } else leTanCart.push({...product,qty:1});
    renderLeTan();
}
function leTanChangePOS(sku,delta) {
    const item = leTanCart.find(row=>row.sku===sku);
    if (!item) return;
    const product = availableProducts().find(row=>row.sku===sku&&row.branchCode===leTanBranch);
    item.qty = Math.max(1,Math.min(product?.stock || 1,item.qty+delta));
    renderLeTan();
}
function leTanRemovePOS(sku) { leTanCart=leTanCart.filter(item=>item.sku!==sku); renderLeTan(); }
let leTanPOSCustomer = '';
let leTanVoucher = '';
const leTanPOSCustomers = () => leTanState.customers.filter(customer =>
    leTanAppointments().some(x => x.customerId === customer.id) || leTanOrders().some(x => x.customerId === customer.id));

function leTanPOSQuote() {
    const customer = leTanPOSCustomers().find(c => c.id === leTanPOSCustomer);
    const subtotal = leTanCart.reduce((sum, line) => sum + line.qty * line.price, 0);
    const discount = leTanVoucher === 'DEMO10' ? Math.floor(subtotal / 10) : 0;
    const total = subtotal - discount;
    if (!leTanCart.length && selectedBooking() && serviceInvoiceReady(selectedBooking())) {
        return {customer, subtotal, discount, total, valid: customer?.id === selectedBooking().customerId};
    }
    const valid = leTanCart.length > 0 && (!leTanPOSCustomer || customer)
        && ['', 'DEMO10'].includes(leTanVoucher)
        && Number.isSafeInteger(total) && total > 0
        && leTanCart.every(line => availableProducts().some(p => p.branchCode === leTanBranch
            && p.sku === line.sku && p.price === line.price && Number.isSafeInteger(p.price) && p.price > 0
            && Number.isSafeInteger(line.qty) && line.qty > 0 && line.qty <= p.stock));
    return {customer, subtotal, discount, total, valid};
}

function leTanPOSFields() {
    return `<label class="counter-row">Khách hàng
        <select id="pos-customer" ${selectedBooking() ? "disabled" : ""}><option value="">Khách tại quầy</option>
        ${leTanPOSCustomers().map(c => `<option value="${esc(c.id)}" ${leTanPOSCustomer === c.id ? 'selected' : ''}>${esc(c.name)} · ${esc(c.id)}</option>`).join('')}</select></label>`;
}
function voucherField() {
    return `<label class="counter-row">Giảm giá
        <select id="pos-voucher"><option value="">Không áp dụng</option>
        <option value="DEMO10" ${leTanVoucher === 'DEMO10' ? 'selected' : ''}>Giảm 10% tiền hàng (demo)</option></select></label>`;
}

function leTanShowReceipt(receipt) {
    if (receipt.branchCode !== leTanBranch || !canOpenReceipt(receipt)) return;
    const branch = receipt.branchName?.replace(/^PawNest\s+/i, 'Chi nhánh ') || receipt.branchCode;
    const customer = receipt.customerName || leTanCustomer(receipt.customerId)?.name;
    const transactions = receipt.transactions || [];
    const lastPayment = transactions.at(-1);
    const cashier = receipt.employeeName || lastPayment?.employeeName || receipt.employeeId || lastPayment?.employeeId;
    const date = receipt.date || lastPayment?.date;
    const methods = [...new Set(transactions.map(t => t.method).filter(Boolean))];
    const method = methods.join(', ') || receipt.payment;
    const amount = receipt.total - (receipt.deposit ?? 0) - (receipt.prepaid ?? 0);
    const field = (label, value) => value ? `<div>${label}: ${esc(value)}</div>` : '';
    const cost = (label, value) => `<div class="bill-cost"><span>${esc(label)}</span><span>${leTanMoney(value)}</span></div>`;
    modal(`<article class="staff-receipt">
        <header class="bill-brand">
            <strong>PawNest</strong>
            <div>${esc(branch)}</div>
        </header>
        <div class="bill-heading">
            <h2 id="bill-title">HÓA ĐƠN THANH TOÁN</h2>
            ${field('Số hóa đơn', receipt.id)}
            <div class="bill-sample">${paymentSimulationLabel}</div>
        </div>
        <div class="bill-metadata">
            ${field('Ngày tạo', date && leTanDateTime(date))}
            ${field('Thu ngân', cashier)}
            ${field('Khách hàng', customer)}
        </div>
        ${billItemTable(receipt.items, true)}
        <section class="bill-summary" aria-label="Tổng tiền">
            ${(receipt.fees || []).map(fee => cost('Phụ thu · ' + fee.type, fee.amount)).join('')}
            ${receipt.discount ? cost('Giảm giá', -receipt.discount) : ''}
            ${cost('Thành tiền', receipt.total)}
            ${receipt.deposit ? cost('Tiền cọc', receipt.deposit) : ''}
            ${receipt.prepaid ? cost('Đã trả trước', receipt.prepaid) : ''}
            <div class="bill-cost bill-total"><strong>Tổng thanh toán</strong><strong>${leTanMoney(amount)}</strong></div>
        </section>
        <div class="bill-payment">
            ${field('Phương thức', method)}
            <div>Trạng thái: Đã thanh toán</div>
        </div>
        <footer class="bill-footer">Cảm ơn quý khách đã tin tưởng PawNest!</footer>
        <div class="bill-print-actions">
            <button type="button" class="staff-button staff-button-primary" data-print-bill>In hóa đơn</button>
            <button type="button" class="staff-button staff-button-light" data-close-bill>Đóng</button>
        </div>
    </article>`);
    const view = document.querySelector('.staff-receipt');
    const dialog = view.closest('.modal-box');
    dialog.removeAttribute('aria-label');
    dialog.setAttribute('aria-labelledby', 'bill-title');
    const printStyle = document.createElement('style');
    printStyle.textContent = '@page { margin: 0; }';
    document.head.append(printStyle);
    modalCleanup = () => printStyle.remove();
    view.querySelector('[data-close-bill]').onclick = closeModal;
    view.querySelector('[data-print-bill]').onclick = () => window.print();
}

window.addEventListener('storage',e=>{
    if(e.key===leTanStorageKey && !document.querySelector('.modal-box')){
        leTanState=loadLeTanData();
        renderLeTan();
    }
});
document.addEventListener('click', event=>{
    const button = event.target.closest('[data-action]');
    if (button) {
        const action = button.dataset.action;
        const id = button.dataset.id;
        const sku = button.dataset.sku;
        if (['new-fee','service-pay','service-invoice'].includes(action)) {
            const currentId = new URLSearchParams(location.search).get('id');
            const item = leTanAppointments().find(row => row.id === currentId);
            if (!item || source.role !== 'VT02') return;
            if (action === 'new-fee') leTanFeeDialog(item);

            if (action === 'service-pay') openBill(serviceBill(item));
            if (action === 'service-invoice' && item.invoice) leTanShowReceipt(item.invoice);
        }
        if (action==='approve-order') leTanConfirmAction('Duyệt '+id+' và chuyển kho đóng gói?',()=>{
            const order=leTanOrders().find(x=>x.id===id&&x.channel==='Trực Tuyến'&&x.status==='Chờ Xử Lý');
            if(!order) return notify('Trạng thái đơn đã thay đổi.');
            order.status='Đang Xử Lý';
            order.history.push(leTanTimestamp()+' · VT02 duyệt đơn');
            if(saveLeTanData()){closeModal();renderLeTan();notify('Đã chuyển đơn cho kho.');}
        });
        if (action==='cancel-order') leTanOpenReasonModal('order',id);
        if (action==='receipt') {
            const receipt=leTanState.posReceipts.find(x=>x.branchCode===leTanBranch&&x.id===id);
            if(receipt) leTanShowReceipt(receipt);
        }
        if (action==='approve-booking') leTanApproveBooking(id);
        if (action==='reject-booking') leTanOpenReasonModal('booking',id);
        if (action==='receive-pet') leTanReceivePet(id);
        if (action==='handover-pet') leTanHandoverPet(id);
        if (action==='pos-add') leTanAddPOS(sku);
        if (action==='pos-qty-up') leTanChangePOS(sku,1);
        if (action==='pos-qty-down') leTanChangePOS(sku,-1);
        if (action==='pos-remove') leTanRemovePOS(sku);
    }
});

async function leTanLogout() {
    if (source.admin?.preview) return;
    const button = document.querySelector('#staff-logout');
    if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
    try {
        await P.api('api/auth.php?action=logout', { method: 'POST' });
        location.assign(P.url('trang-chu'));
    } catch (error) {
        notify(error.message || 'Không thể đăng xuất.');
        if (button) { button.disabled = false; button.removeAttribute('aria-busy'); }
    }
}
document.querySelector('#staff-logout')?.addEventListener('click', leTanLogout);

const menuToggle = document.querySelector('#staff-menu-toggle');
const sidebar = document.querySelector('#staff-sidebar');
const sidebarBackdrop = document.querySelector('#staff-sidebar-backdrop');
function toggleStaffMenu(open) {
    sidebar?.classList.toggle('is-open',open);
    if (sidebarBackdrop) sidebarBackdrop.hidden=!open;
    menuToggle?.setAttribute('aria-expanded',String(open));
}
menuToggle?.addEventListener('click',()=>{if(matchMedia('(min-width:761px)').matches){const collapsed=document.querySelector('.staff-shell')?.classList.toggle('is-collapsed');menuToggle.setAttribute('aria-expanded',String(!collapsed));return}toggleStaffMenu(!sidebar?.classList.contains('is-open'))});
sidebarBackdrop?.addEventListener('click',()=>toggleStaffMenu(false));
sidebar?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>toggleStaffMenu(false)));
document.addEventListener('keydown',event=>{if(event.key==='Escape')toggleStaffMenu(false);});

function leTanConfirmAction(title, action) {
    modal(`<h2>${esc(title)}</h2><p>Thao tác mô phỏng này không tạo yêu cầu xuất kho thật.</p><div class="staff-modal-actions"><button class="staff-button staff-button-light" onclick="closeModal()">Quay lại</button><button id="staff-confirm-action" class="staff-button staff-button-primary">Xác nhận</button></div>`);
    document.querySelector('#staff-confirm-action').addEventListener('click',action);
}
bookingQuery = new URLSearchParams(location.search).get('bill') || '';
if (document.querySelector('[data-view="pos"]')) {
    setupCounter();
    const linked = bookingById(bookingQuery);
    if (linked && bookingCanLink(linked) && finalized(serviceBill(linked))) {
        selectBooking(linked.id);
        restoreCounter(linked.id);
    }
    else if (bookingQuery) {
        bookingChoice = 'yes';
        restoreCounter(bookingQuery);
    } else restoreCounter();
}
P.pageRender = renderLeTan;
render();
if (window.leTanStorageWarning) notify(window.leTanStorageWarning);
