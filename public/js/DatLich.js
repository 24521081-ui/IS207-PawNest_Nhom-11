'use strict';
// F24: Context trong memory, không tạo lịch hoặc giữ tài nguyên.
booking = { ma_thu_cung: [], hinh_thuc: '', ma_cn: null };
const bookingModes = ['spa', 'luu-tru', 'ket-hop'];
const groomingPolicy = JSON.parse(document.querySelector('#grooming-policy').textContent);
let groomingContext = null, groomingCatalog = [], groomingSelections = Object.create(null), groomingBranch = null;
let groomingQuote = null, groomingRevision = 0, groomingBusy = false, groomingAccepted = false;
let groomingPending = null, groomingResult = null, groomingSubmitting = false;
let stayContext=null,stayTypes=[],stayGroups=[],stayQuote=null,stayBusy=false,stayRevision=0;
let stayAccepted=false,stayPending=null,stayResult=null,staySubmitting=false;
let bookingSelectionTimer=null,bookingQuoteTimer=null,stayAvailabilityTimer=null;
let savedRoomGroups=[],roomEditor=null,groomingSlots=[],groomingSlotRevision=0;
let bookingActiveBranches=[],combinedSlots=[],combinedSlotRevision=0,combinedStart='';
let stayDatesChanged = false;
const bookingDayCache = new Map();
let activeHold=null,holdBusy=false,holdReceivedAt=0,rebookRequested=false;
const bookingQuery = new URLSearchParams(location.search);
const freshMode = bookingQuery.has('dich-vu');
const resumeId = freshMode ? null : bookingQuery.get('tiep-tuc');
const requestedId = freshMode || resumeId ? null : bookingQuery.get('yeu-cau');
const resumeDraft = bookingQuery.get('ban-nhap') === '1' && !freshMode && !resumeId;
let bookingAccount = null, bookingRevision = 0, bookingBranches = [], bookingContext = null;
let bookingBusy = false, bookingReady = false, bookingStep = 1;
let bookingFlow = 0;
let bookingBootstrapBusy = false;
const bookingModeQuery = bookingQuery.get('dich-vu');
let branchFromService = freshMode ? bookingQuery.get('cn') : null;
let groomingFromService = bookingModeQuery === 'spa' ? bookingQuery.get('goi') : null;
if (bookingModes.includes(bookingModeQuery)) booking.hinh_thuc = bookingModeQuery;

function bookingLoginURL() {
    const params = {next:'dat-lich'};
    const query = new URLSearchParams(location.search);
    for (const key of ['dich-vu','ban-nhap','yeu-cau','tiep-tuc','cn','goi']) {
        if (query.has(key)) params[key] = query.get(key);
    }
    return P.url('dang-nhap', params);
}
function bookingReturnURL() {
    const params = {};
    const query = new URLSearchParams(location.search);
    for (const key of ['dich-vu','ban-nhap','yeu-cau','tiep-tuc','cn','goi']) {
        if (query.has(key)) params[key] = query.get(key);
    }
    return P.url('dat-lich', params);
}
function openBookingAuth(status = 'Vui lòng đăng nhập để tiếp tục đặt lịch.') {
    if (typeof P.openAuthModal === 'function') {
        P.openAuthModal('login', { returnUrl: bookingReturnURL(), status });
    } else {
        location.assign(bookingLoginURL());
    }
}
function bookingError(error) {
    $('#booking-status').textContent = '';
    $('#booking-error').textContent = error.message || 'Chưa kết nối được máy chủ. Vui lòng thử lại.';
    if (error.status === 401 || error.status === 403) {
        invalidateStay(true);
        invalidateGrooming(true);
        bookingReady = false;
        bookingContext = null;
        if (error.status === 401) {
            P.draft();
            openBookingAuth(error.message || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        }
    }
}
function invalidateBooking(keepChoices=true) {
    if(keepChoices&&stayContext)savedRoomGroups=structuredClone(stayGroups);
    if(!keepChoices)savedRoomGroups=[];
    invalidateStay(true);
    invalidateGrooming(true);
    bookingRevision++;
    bookingContext = null;
    bookingBranches = [];
    bookingReady = false;
    bookingBusy = false;
    $('#booking-error').textContent = '';
    $('#booking-status').textContent = '';
    P.draft();
    renderBooking();
}
function validBookingWeight(p){return p.weight!==null&&p.weight!==''&&Number.isFinite(Number(p.weight))&&Number(p.weight)>0&&Number(p.weight)<=999.99;}
function renderBooking() {
    booking.ma_thu_cung=booking.ma_thu_cung.filter(id=>state.pets.some(p=>p.id===id&&validBookingWeight(p)));
    $('#booking-step-one').hidden=!bookingAccount;
    $('#booking-step-two').hidden=!bookingAccount||!booking.ma_thu_cung.length||!bookingModes.includes(booking.hinh_thuc);
    $('#booking-cancel').hidden=true;
    $('#booking-next').disabled=!booking.ma_thu_cung.length||!booking.hinh_thuc;
    $('#booking-continue').disabled=bookingBusy||!bookingReady||!booking.ma_cn;
    $('#booking-reload').disabled=bookingBusy;$('#booking-reload').hidden=!$('#booking-error').textContent;
    const eligible=state.pets.filter(validBookingWeight);
    $('#booking-select-all').hidden=eligible.length<2;$('#booking-select-all').disabled=!eligible.length;
    $('#booking-branches').setAttribute('aria-busy',String(bookingBusy));
    $('#booking-branch-placeholder').hidden=bookingReady||!!bookingBranches.length;
    $('#booking-branch-placeholder').textContent=bookingBusy?'Đang tìm chi nhánh phù hợp…':'Chọn thú cưng và hình thức đặt lịch.\nNếu chưa chọn được, hãy kiểm tra cân nặng trong hồ sơ của bé.';
    P.mount('#booking-pets',state.pets.length?state.pets.map(p=>`<article class="choice booking-pet-card ${booking.ma_thu_cung.includes(p.id)?'active':''} ${validBookingWeight(p)?'':'is-unavailable'}"><label><img src="${esc(P.img(p.img))}" alt="${esc(p.name)}"><span><b>${esc(p.name)}</b><small>${esc(p.species)}${validBookingWeight(p)?` · ${esc(Number(p.weight))} kg`:'<span class="booking-weight-error">Chưa cập nhật cân nặng</span>'}</small></span><input type="checkbox" data-booking-pet="${esc(p.id)}" ${booking.ma_thu_cung.includes(p.id)?'checked':''} ${validBookingWeight(p)?'':'disabled'}></label><button type="button" class="link" data-edit-booking-pet="${esc(p.id)}" aria-label="Chỉnh sửa thú cưng" title="Chỉnh sửa thú cưng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m4 20 4-.8L20 7l-3-3L5 16zM14 7l3 3"/></svg></button></article>`).join(''):'<p>Chưa có thú cưng.</p>');
    document.querySelectorAll('#booking-types input').forEach(input=>input.checked=input.value===booking.hinh_thuc);
    P.mount('#booking-branches',bookingBranches.map(cn=>`<button type="button" class="choice ${booking.ma_cn===cn.Ma_CN?'active':''}" data-booking-branch="${esc(cn.Ma_CN)}" aria-pressed="${booking.ma_cn===cn.Ma_CN}"><b>${esc(cn.Ten_CN.replace(/\bDemo\b/gi,'').trim())}</b><span>${esc([/demo/i.test(cn.Dia_Chi??'')?null:cn.Dia_Chi,cn.Phuong_Xa,cn.Tinh_Thanh].filter(Boolean).join(', '))}</span></button>`).join(''));
    $('#booking-context').hidden=true;
    renderGrooming();renderStay();renderBookingSummary();
}
async function loadBookingBranches() {
    invalidateBooking();
    if (!booking.ma_thu_cung.length || !bookingModes.includes(booking.hinh_thuc)) return;
    const revision = bookingRevision;
    bookingBusy = true;
    $('#booking-status').textContent = 'Đang tải các chi nhánh phù hợp…';
    renderBooking();
    const query = new URLSearchParams({ action: 'chi-nhanh-phu-hop', hinh_thuc: booking.hinh_thuc });
    booking.ma_thu_cung.forEach(id => query.append('ma_thu_cung[]', id));
    try {
        const { data } = await P.api('api/dat-lich.php?' + query);
        if (revision !== bookingRevision) return;
        bookingBranches = data.Chi_Nhanh;
        if (!bookingBranches.some(cn => cn.Ma_CN === booking.ma_cn)) booking.ma_cn = null;
        if (branchFromService && !booking.ma_cn && bookingBranches.some(cn => cn.Ma_CN === branchFromService)) {
            booking.ma_cn = branchFromService;
        }
        const unavailableBranch = branchFromService && !booking.ma_cn;
        branchFromService = null;
        bookingReady = true;
        $('#booking-status').textContent = [bookingBranches.length ? '' : 'Chưa có chi nhánh cung cấp dịch vụ phù hợp cho tất cả thú cưng đã chọn.\nThử đổi nhóm thú cưng hoặc hình thức đặt lịch.',
            unavailableBranch && bookingBranches.length ? 'Chi nhánh trong liên kết chưa phù hợp. Vui lòng chọn chi nhánh khác.' : '',
            ...data.Can_Bo_Sung.map(item => item.Ly_Do)].filter(Boolean).join(' ');
        P.draft();
    } catch (error) {
        if (revision !== bookingRevision) return;
        if (error.status === 404) {
            try {
                const { data } = await P.api('api/thu-cung.php?action=danh-sach');
                if (revision !== bookingRevision) return;
                state.pets = data.map(petFromApi);
                booking.ma_thu_cung = booking.ma_thu_cung.filter(id => state.pets.some(pet => pet.id === id));
                booking.ma_cn = null;
                P.draft();
            } catch { /* Giữ lỗi gốc, không suy là đã kiểm thành công. */ }
        }
        if (revision === bookingRevision) bookingError(error);
    } finally {
        if (revision === bookingRevision) { bookingBusy = false; renderBooking();if(bookingReady&&booking.ma_cn)void continueBooking(); }
    }
}
async function continueBooking() {
    if (bookingBusy || !bookingReady || !booking.ma_cn) return;
    const revision = bookingRevision;
    bookingBusy = true;
    bookingContext = null;
    $('#booking-status').textContent = 'Đang kiểm tra lựa chọn của bạn…';
    renderBooking();
    try {
        const { data } = await P.api('api/dat-lich.php?action=khoi-tao', { method: 'POST',
            body: { ma_thu_cung: [...booking.ma_thu_cung], hinh_thuc: booking.hinh_thuc, ma_cn: booking.ma_cn } });
        if (revision !== bookingRevision) return;
        if (data.Khach_Hang.Ma_KH !== bookingAccount.Ma_KH) throw new Error('Phiên khách hàng đã thay đổi. Vui lòng tải lại trang.');
        bookingContext = data;
        $('#booking-status').textContent = '';
        document.dispatchEvent(new CustomEvent('pawnest:booking-context', { detail: structuredClone(data) }));
    } catch (error) {
        if (revision !== bookingRevision) return;
        bookingError(error);
        if (error.status === 404 || error.status === 409) {
            booking.ma_cn = null;
            bookingReady = false;
            P.draft();
        }
    } finally {
        if (revision === bookingRevision) { bookingBusy = false; renderBooking(); }
    }
}
function editBookingPet(id) {
    const flow = bookingFlow;
    petModal(id, { onSaved: async (row, previous) => {
        // Lưu profile có thể hoàn tất sau Cancel; không hồi sinh Context đã hủy.
        if (flow !== bookingFlow) return;
        if (!previous && Number(row.Can_Nang_Kg)>0 && !booking.ma_thu_cung.includes(row.Ma_TC)) booking.ma_thu_cung.push(row.Ma_TC);
        const affects = !previous || previous.species !== row.Loai || previous.weight !== row.Can_Nang_Kg;
        if (affects && booking.ma_thu_cung.includes(row.Ma_TC)) {
            booking.ma_cn=null; // Thông số thú thay đổi, chi nhánh phải được chọn lại sau khi kiểm tra.
            invalidateBooking();
            scheduleBookingBranches();
        } else {
            if (bookingContext) bookingContext.Thu_Cung = bookingContext.Thu_Cung.map(pet => pet.Ma_TC === row.Ma_TC ? row : pet);
            renderBooking();
        }
    } });
    const form=$('#pet-form');if(form){const weight=form.elements.weight_kg;weight.required=true;form.addEventListener('submit',event=>{if(!weight.value.trim()||!Number.isFinite(Number(weight.value))||Number(weight.value)<=0||!weight.checkValidity()){event.preventDefault();event.stopImmediatePropagation();weight.reportValidity();}},true);}
}
async function initBooking() {
    if (bookingBootstrapBusy) return;
    bookingBootstrapBusy = true;
    $('#booking-auth-retry').hidden = true;
    try {
        const { data: account } = await P.api('api/xac-thuc.php?action=thong-tin-ca-nhan');
        if (account.Ma_VT !== 'VT01' || !account.Ma_KH) throw new Error('Đặt lịch dành cho khách hàng có hồ sơ hợp lệ.');
        if (String(account.Ma_TK) !== String(source.accountId)) throw new Error('Tài khoản đã thay đổi. Vui lòng tải lại trang.');
        bookingAccount = account;
        if (resumeId && /^[a-z0-9-]{1,20}$/i.test(resumeId)) {
            // Biên nhận chỉ cần phiên hiện tại và kết quả xác minh từ BE.
            activeHold = {Dat_Lich:{Ma_DL:resumeId},Trang_Thai_Giu:'DANG_KIEM_TRA'};
            $('#booking-auth').textContent = '';
            renderBookingHold();
            await pollBookingHold();
            if (activeHold) return;
        }
        const branches=await P.api('api/chi-nhanh.php?action=danh-sach-hoat-dong');bookingActiveBranches=branches.data;
        const { data } = await P.api('api/thu-cung.php?action=danh-sach');
        state.pets = data.map(petFromApi);
        try {
            const draft = JSON.parse(sessionStorage.getItem('pawnest-booking-draft'));
            if (resumeDraft && !requestedId && draft?.version === 1 && draft.accountId === String(account.Ma_TK)
                && Array.isArray(draft.ma_thu_cung) && draft.ma_thu_cung.every(id => typeof id === 'string')
                && new Set(draft.ma_thu_cung).size === draft.ma_thu_cung.length) {
                booking.ma_thu_cung = draft.ma_thu_cung.filter(id => state.pets.some(pet => pet.id === id));
                if (bookingModes.includes(draft.hinh_thuc)) booking.hinh_thuc = draft.hinh_thuc;
                booking.ma_cn = typeof draft.ma_cn === 'string' ? draft.ma_cn : null;
                restoreBookingChoices();
            }
        } catch { /* Storage hỏng/bị chặn: dùng memory. */ }
        const pending = requestedId ? P.pendingBookings().find(item => item.body.ma_dl === requestedId) :
            resumeDraft ? P.pendingBookings(true).find(item => item.body.hinh_thuc === booking.hinh_thuc && item.body.ma_cn === booking.ma_cn &&
                JSON.stringify([...item.body.ma_thu_cung].sort()) === JSON.stringify([...booking.ma_thu_cung].sort())) : null;
        if (pending) {
            const body = pending.body;
            booking = { ma_thu_cung: [...body.ma_thu_cung], hinh_thuc: body.hinh_thuc, ma_cn: body.ma_cn };
            if (body.hinh_thuc === 'spa') groomingPending = pending;
            else stayPending = pending;
            P.savePendingBooking(pending);
            history.replaceState(null, '', P.url('dat-lich', {'ban-nhap': 1, 'yeu-cau': body.ma_dl}));
        }
        $('#booking-auth').textContent = '';
        P.draft();
        renderBooking();
        const receiptId = !pending ? requestedId : null;
        if (receiptId && /^[a-z0-9-]{1,20}$/i.test(receiptId)) {
            activeHold = {Dat_Lich:{Ma_DL:receiptId},Trang_Thai_Giu:'DANG_KIEM_TRA'};
            renderBookingHold();
            void pollBookingHold();
        }
        if (!resumeDraft && !receiptId) saveBookingChoices();
        renderBookingHold();
        scheduleBookingBranches();
    } catch (error) {
        bookingAccount = null;
        bookingContext = null;
        invalidateStay(true);
        invalidateGrooming(true);
        $('#booking-auth-retry').hidden = false;
        renderBooking();
        $('#booking-auth').textContent = error.status === 401 ? 'Vui lòng đăng nhập để khởi tạo đặt lịch.' : error.message;
        if (error.status === 401) {
            try { sessionStorage.removeItem('pawnest-booking-draft'); } catch { }
            openBookingAuth('Vui lòng đăng nhập để khởi tạo đặt lịch.');
        }
    } finally {
        bookingBootstrapBusy = false;
    }
}
$('#booking-auth-retry').addEventListener('click', () => { void initBooking(); });
$('#booking-pets').addEventListener('change', event => {
    const id = event.target.dataset.bookingPet;
    if (!id) return;
    booking.ma_thu_cung = event.target.checked ? [...booking.ma_thu_cung, id] : booking.ma_thu_cung.filter(value => value !== id);
    invalidateBooking();scheduleBookingBranches();
});
$('#booking-pets').addEventListener('click', event => {
    const button = event.target.closest('[data-edit-booking-pet]');
    if (button) editBookingPet(button.dataset.editBookingPet);
    else if(!event.target.closest('label,input'))event.target.closest('.choice')?.querySelector('[data-booking-pet]')?.click();
});
$('#booking-add-pet').addEventListener('click', () => editBookingPet());
$('#booking-select-all').addEventListener('click', () => { booking.ma_thu_cung = state.pets.filter(validBookingWeight).map(pet => pet.id); invalidateBooking();scheduleBookingBranches(); });
$('#booking-types').addEventListener('change', () => {const needs=[...document.querySelectorAll('#booking-types input:checked')].map(t=>t.value);booking.hinh_thuc=needs.length===2?'ket-hop':needs[0]??'';invalidateBooking();scheduleBookingBranches();});
$('#booking-branches').addEventListener('click', event => {
    const button = event.target.closest('[data-booking-branch]');
    if (!button || button.disabled) return;
    bookingRevision++;
    bookingBusy = false;
    bookingContext = null;
    booking.ma_cn = button.dataset.bookingBranch;
    invalidateStay(true);
    invalidateGrooming(true);
    P.draft();
    renderBooking();
    if(bookingReady)void continueBooking();
});
$('#booking-next').addEventListener('click', () => { bookingStep = 2; void loadBookingBranches(); });
$('#booking-back').addEventListener('click', () => { bookingStep = 1; invalidateBooking(); });
$('#booking-reload').addEventListener('click', () => { void loadBookingBranches(); });
$('#booking-continue').addEventListener('click', () => { void continueBooking(); });
$('#booking-cancel').addEventListener('click', () => {
    bookingFlow++;
    booking = { ma_thu_cung: [], hinh_thuc: '', ma_cn: null };
    bookingStep = 1;
    invalidateBooking(false);
    try { sessionStorage.removeItem('pawnest-booking-draft'); } catch { }
});
P.pageRender = renderBooking;
renderBooking();
void initBooking();

// Matrix Grooming dùng chung F25/F27; hành động gửi Grooming độc lập chỉ dành F25.
function invalidateGrooming(clearContext = false) {
    groomingSlotRevision++;combinedSlotRevision++;combinedSlots=[];P.mount('#combined-slots','');$('#combined-slot-status').textContent='';
    groomingRevision++;
    groomingQuote = null;
    groomingAccepted = false;
    groomingBusy = groomingSubmitting;
    if (clearContext) { groomingContext = null; groomingCatalog = []; }
    const error = document.querySelector('#grooming-error');
    if (error) error.textContent = '';
    const status = document.querySelector('#grooming-status');
    if (status) status.textContent = '';
    if(stayContext?.Hinh_Thuc==='ket-hop'){stayQuote=null;stayAccepted=false;stayRevision++;renderStay();}
    renderGrooming();
}
function compatibleGrooming(dv, pet) {
    return dv.Loai_TC_Tiep_Nhan === pet.Loai || dv.Loai_TC_Tiep_Nhan === 'Cả Hai';
}
function renderGrooming() {
    renderGroomingRecovery();renderGroomingVisibility();if(!groomingContext)return;
    const combined=groomingContext.Hinh_Thuc==='ket-hop',pets=groomingContext.Thu_Cung;
    $('.booking-grooming-service-number').textContent = combined ? '6' : '4';
    $('.booking-grooming-time-number').textContent = combined ? '7' : '5';
    $('#grooming-standalone').hidden=combined;$('#combined-day-row').hidden=!combined;
    const selected=pets.filter(p=>(groomingSelections[p.Ma_TC]??[]).length);
    $('#grooming-time-stage').hidden=combined?!selected.length:selected.length!==pets.length;
    $('#grooming-matrix').className='booking-service-matrix';
    const input=(dv,p)=>`<input type="checkbox" data-grooming-pet="${esc(p.Ma_TC)}" data-grooming-service="${esc(dv.Ma_DV)}" aria-label="${esc(dv.Ten_DV)} cho ${esc(p.Ten_TC)}" ${compatibleGrooming(dv,p)&&!groomingPending&&!groomingSubmitting?'':'disabled'} ${(groomingSelections[p.Ma_TC]??[]).includes(dv.Ma_DV)?'checked':''}>`;
    P.mount('#grooming-matrix',groomingCatalog.length?`<table><thead><tr><th>Dịch vụ</th>${pets.length>1?'<th>Tất cả</th>':''}${pets.map(p=>`<th>${esc(p.Ten_TC)}</th>`).join('')}</tr></thead><tbody>${groomingCatalog.map(dv=>`<tr><td><b>${esc(dv.Ten_DV)}</b><small>${esc(formatBookingMoney(dv.Gia_DV))} · ${dv.Thoi_Luong_Phut} phút</small></td>${pets.length>1?`<td><input type="checkbox" data-grooming-all="${esc(dv.Ma_DV)}" aria-label="${esc(dv.Ten_DV)} cho tất cả bé phù hợp"></td>`:''}${pets.map(p=>`<td>${input(dv,p)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'');
    document.querySelectorAll('[data-grooming-all]').forEach(box=>{const dv=groomingCatalog.find(d=>d.Ma_DV===box.dataset.groomingAll),eligible=pets.filter(p=>compatibleGrooming(dv,p)),n=eligible.filter(p=>(groomingSelections[p.Ma_TC]??[]).includes(dv.Ma_DV)).length;box.checked=n>0&&n===eligible.length;box.indeterminate=n>0&&n<eligible.length;box.disabled=!eligible.length||!!groomingPending||groomingSubmitting;});
    renderGroomingTotals();
    $('#grooming-propose').disabled=groomingBusy||!!groomingPending||!groomingCatalog.length||selected.length!==pets.length;
    $('#grooming-reload').disabled=groomingBusy;$('#grooming-reload').hidden=!$('#grooming-error').textContent;
    $('#grooming-confirm').disabled=!groomingQuote?.Cho_Phep_Ghi||!groomingAccepted||groomingBusy||!!groomingPending;
    $('#grooming-accept-row').hidden=true;$('#grooming-accept').checked=groomingAccepted;
    $('#grooming-accept').disabled=!!groomingPending||groomingSubmitting;$('#grooming-delivery').disabled=!!groomingPending||groomingSubmitting;
    renderGroomingPlan();renderBookingSummary();
}
function renderGroomingPlan() {
    const q=groomingQuote;if(!q){P.mount('#grooming-plan','');return;}
    P.mount('#grooming-plan',`<div class="booking-schedule"><h3>Lịch chăm sóc dự kiến</h3><p class="booking-schedule-status">${esc(bookingScheduleLabel(q.Ket_Qua))}</p>${q.Gio_Giao_De_Xuat?`<p class="hint">Giao các bé ${esc(formatBookingTime(q.Gio_Giao_De_Xuat))} · Đón ${esc(formatBookingTime(q.Gio_Nhan_Du_Kien))}</p>`:''}${q.Gio_Giao_De_Xuat&&q.Gio_Giao_De_Xuat!==q.Gio_Giao_Mong_Muon?'<p class="hint">Giờ giao được đề xuất khác giờ mong muốn. Hãy kiểm tra và xác nhận lại trước khi đặt cọc.</p>':''}${bookingScheduleCards(q.Lich_De_Xuat,q.Context.Thu_Cung)}${q.Phuong_An_Thay_The?`<div class="booking-recovery-note">Bạn có thể giao ${esc(formatBookingTime(q.Phuong_An_Thay_The.Gio_Giao))}.<button type="button" class="link" data-grooming-alternative>Chọn giờ này và kiểm tra lại</button></div>`:''}</div>`);
}
async function loadGroomingCatalog(context) {
    invalidateGrooming();
    if (!context || !['spa','ket-hop'].includes(context.Hinh_Thuc)) { invalidateGrooming(true); return; }
    groomingBranch=context.Chi_Nhanh.Ma_CN;
    groomingContext=structuredClone(context);
    const revision=groomingRevision;
    groomingBusy=true;
    document.querySelector('#grooming-catalog-status').textContent='Đang tải dịch vụ…';
    renderGrooming();
    try {
        const {data}=await P.api('api/dich-vu.php?'+new URLSearchParams({action:'danh-sach-cong-khai',ma_cn:groomingBranch}));
        if(revision!==groomingRevision)return;
        groomingCatalog=data;
        groomingSelections=Object.assign(Object.create(null),Object.fromEntries(context.Thu_Cung.map(p=>[p.Ma_TC,(groomingSelections[p.Ma_TC]||[]).filter(id=>data.some(d=>d.Ma_DV===id&&compatibleGrooming(d,p)))])));
        let catalogMessage = data.length ? '' : 'Chưa có dịch vụ phù hợp.\nThử chọn thú cưng khác hoặc đổi chi nhánh.';
        if (groomingFromService) {
            const service = data.find(item => item.Ma_DV === groomingFromService);
            const eligiblePets = service ? context.Thu_Cung.filter(pet => compatibleGrooming(service, pet)) : [];
            for (const pet of eligiblePets) {
                groomingSelections[pet.Ma_TC] = [...new Set([...groomingSelections[pet.Ma_TC], service.Ma_DV])];
            }
            catalogMessage = eligiblePets.length
                ? 'Đã chọn ' + service.Ten_DV + ' cho các bé phù hợp. Bạn có thể chỉnh trước khi lấy báo giá.'
                : 'Dịch vụ trong liên kết chưa phù hợp với lựa chọn này. Vui lòng chọn dịch vụ khác.';
            groomingFromService = null;
        }
        document.querySelector('#grooming-catalog-status').textContent = catalogMessage;
    } catch(error) {
        if(revision!==groomingRevision)return;
        groomingCatalog=[];
        document.querySelector('#grooming-catalog-status').textContent='';
        document.querySelector('#grooming-error').textContent=error.status?error.message:'Chưa nhận được phản hồi. Vui lòng thử lại.';
        if(error.status===401)bookingError(error);
    } finally {
        if(revision===groomingRevision){groomingBusy=false;renderGrooming();}
        if(stayContext?.Hinh_Thuc==='ket-hop')renderStay();
    }
}
function groomingBody() {
    if(!groomingContext||!bookingContext)throw new Error('Lựa chọn đã hết hiệu lực. Hãy kiểm tra lại chi nhánh.');
    const value=document.querySelector('#grooming-delivery').value;
    if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value))throw new Error('Chọn ngày và giờ giao mong muốn.');
    return {ma_thu_cung:groomingContext.Thu_Cung.map(p=>p.Ma_TC),ma_cn:groomingBranch,hinh_thuc:'spa',
        lua_chon:groomingContext.Thu_Cung.map(p=>({ma_tc:p.Ma_TC,ma_dv:[...(groomingSelections[p.Ma_TC]||[])]})),
        gio_giao_mong_muon:value+':00'+groomingPolicy.iso_offset};
}
async function previewGrooming() {
    if(groomingPending||stayPending||activeHold){renderGroomingRecovery();return;}
    if(groomingBusy)return;
    groomingResult=null;
    invalidateGrooming();
    const revision=groomingRevision;
    try {
        const body=groomingBody();
        if(rebookRequested)body.dat_lai=true;
        groomingBusy=true;
        document.querySelector('#grooming-status').textContent='Đang kiểm tra lựa chọn, giá và khả năng cung cấp…';
        renderGrooming();
        const {data}=await P.api('api/dat-lich.php?action=de-xuat-grooming',{method:'POST',body});
        if(revision!==groomingRevision)return;
        groomingQuote=data;
        rebookRequested=false;
        if(data.Da_Tao){groomingResult={...data.Ket_Qua_Ghi,accountId:String(source.accountId)};groomingAccepted=false;}
        if(data.Da_Tao)showBookingHold(data.Ket_Qua_Ghi);
        document.querySelector('#grooming-status').textContent='';
    } catch(error) {
        if(revision!==groomingRevision)return;
        document.querySelector('#grooming-status').textContent='';
        document.querySelector('#grooming-error').textContent=error.status?error.message:'Chưa nhận được phản hồi. Vui lòng thử lại.';
        if(error.status===401||error.status===403)bookingError(error);
    } finally {
        if(revision===groomingRevision){groomingBusy=false;renderGrooming();}
    }
}
document.addEventListener('pawnest:booking-context',event=>{void loadGroomingCatalog(event.detail);});
document.querySelector('#grooming-matrix').addEventListener('change',event=>{
    if(!groomingContext)return;
    const target=event.target;
    const service=target.dataset.groomingService||target.dataset.groomingAll;
    const dv=groomingCatalog.find(d=>d.Ma_DV===service);
    if(!dv)return;
    const pets=target.dataset.groomingAll?groomingContext.Thu_Cung:groomingContext.Thu_Cung.filter(p=>p.Ma_TC===target.dataset.groomingPet);
    for(const pet of pets){
        if(!compatibleGrooming(dv,pet))continue;
        const ids=(groomingSelections[pet.Ma_TC]||[]).filter(id=>id!==service);
        groomingSelections[pet.Ma_TC]=target.checked?[...ids,service]:ids;
    }
    invalidateGrooming();
    groomingSlots=[];groomingSlotRevision++;P.mount('#grooming-slots','');saveBookingChoices();scheduleBookingQuote();
});
document.querySelector('#grooming-delivery').addEventListener('change',()=>invalidateGrooming());
document.querySelector('#grooming-propose').addEventListener('click',()=>{void previewGrooming();});
document.querySelector('#grooming-reload').addEventListener('click',()=>{if(bookingContext)void loadGroomingCatalog(bookingContext);});
document.querySelector('#grooming-accept').addEventListener('change',event=>{
    groomingAccepted=event.target.checked&&groomingQuote?.Ket_Qua==='FEASIBLE';
    renderGrooming();
});
document.querySelector('#grooming-plan').addEventListener('click',event=>{
    if(!event.target.closest('[data-grooming-alternative]')||!groomingQuote?.Phuong_An_Thay_The)return;
    document.querySelector('#grooming-delivery').value=groomingQuote.Phuong_An_Thay_The.Gio_Giao.slice(0,16);
    invalidateGrooming();
    document.querySelector('#grooming-status').textContent='Đã chọn giờ thay thế. Hãy tính lại để xem và xác nhận lịch mới.';
});
// Chỉ gửi sau khi khách xác nhận đề xuất do backend cấp mã.
document.querySelector('#grooming-confirm').addEventListener('click',()=>{void submitGrooming();});
document.querySelector('#grooming-retry').addEventListener('click',()=>{void submitGrooming();});

function renderGroomingRecovery() {
    const section=document.querySelector('#grooming-recovery');
    const pending=groomingPending?.accountId===String(source.accountId)?groomingPending:null;
    const result=groomingResult?.accountId===String(source.accountId)?groomingResult:null;
    section.hidden=!pending;
    document.querySelector('#grooming-retry').hidden=!pending;
    document.querySelector('#grooming-retry').disabled=groomingBusy||groomingSubmitting;
    document.querySelector('#grooming-receipt').textContent=pending
        ?`Đang kiểm tra kết quả yêu cầu ${P.shortCode(pending.body.ma_dl)}. Nếu chưa nhận được kết quả, hãy kiểm tra lại bằng nút bên dưới. Không gửi một yêu cầu mới.`
        :result?`Yêu cầu ${P.shortCode(result.Dat_Lich.Ma_DL)} đã được gửi, trạng thái ${result.Dat_Lich.Trang_Thai}. Xem trạng thái giữ chỗ và đặt cọc bên dưới.`:'';
}
function clearGroomingPending() {
    if (groomingPending) P.clearPendingBooking(groomingPending.body.ma_dl);
    groomingPending=null;
    if (!activeHold) history.replaceState(null,'',P.url('dat-lich',{'ban-nhap':1}));
}
async function sendBookingRequest(pending, retry) {
    if (retry) {
        try {
            return (await P.api('api/dat-lich.php?action=trang-thai-dat-coc', {method:'POST', body:{ma_dl:pending.body.ma_dl}})).data;
        } catch (error) {
            // Chỉ gửi lại phương án cũ nếu máy chủ chưa ghi nhận mã lịch này.
            if (error.status !== 404) throw error;
        }
    }
    return (await P.api('api/dat-lich.php?action=xac-nhan-dat-coc', {method:'POST', body:pending.body})).data;
}
async function submitGrooming() {
    if(groomingBusy||groomingSubmitting)return;
    const retry=!!groomingPending;
    if(!groomingPending){
        if(!groomingAccepted||!groomingQuote?.Cho_Phep_Ghi||!groomingQuote?.Ma_DL)return;
        groomingPending={accountId:String(source.accountId),body:{...groomingBody(),ghi_chu:$('#booking-note').value.trim(),ma_dl:groomingQuote.Ma_DL,
            gio_giao_da_chap_nhan:groomingQuote.Gio_Giao_De_Xuat,xac_nhan:true}};
        P.savePendingBooking(groomingPending);
        history.replaceState(null,'',P.url('dat-lich',{'ban-nhap':1,'yeu-cau':groomingPending.body.ma_dl}));
    }
    if(groomingPending.accountId!==String(source.accountId))return;
    groomingBusy=true;groomingSubmitting=true;renderGrooming();renderBookingHold();
    $('#grooming-send-error').textContent='';
    try{
        const data=await sendBookingRequest(groomingPending,retry);
        showBookingHold(data,groomingPending.body);
        groomingResult={...data,accountId:String(source.accountId)};
        clearGroomingPending();groomingAccepted=false;
        if(groomingQuote)groomingQuote.Cho_Phep_Ghi=false;
        document.querySelector('#grooming-error').textContent='';
    }catch(error){
        if(error.data?.Can_De_Xuat_Lai===true){clearGroomingPending();groomingQuote=null;groomingAccepted=false;showBookingConflict(error);}
        const message=error.status?error.message:'Chưa nhận được phản hồi. Vui lòng thử lại.';
        document.querySelector('#grooming-error').textContent=message;
        $('#grooming-send-error').textContent=message;
        if(error.status===401||error.status===403)bookingError(error);
    }finally{
        groomingBusy=false;groomingSubmitting=false;renderGrooming();renderBookingHold();
    }
}

// Khung phòng dùng chung F26/F27; backend quyết định có cho phép gửi hay không.
function invalidateStay(clearContext=false){
    combinedSlotRevision++;combinedSlots=[];P.mount('#combined-slots','');$('#combined-slot-status').textContent='';
    stayRevision++;stayQuote=null;stayAccepted=false;stayTypes=[];stayBusy=staySubmitting;
    if(clearContext){stayContext=null;stayGroups=[];roomEditor=null;}
    document.querySelector('#stay-error').textContent='';
    document.querySelector('#stay-status').textContent='';renderStay();
}
function stayGroupProblem(g,index){
    const type=stayTypes.find(t=>t.Ma_Loai_Phong===g.Ma_Loai_Phong);if(!type)return true;
    const pets=stayContext.Thu_Cung.filter(p=>g.Ma_TC.includes(p.Ma_TC));
    return !pets.length||pets.length!==g.Ma_TC.length||pets.some(p=>!type.Thu_Cung_Phu_Hop.includes(p.Ma_TC))||new Set(pets.map(p=>p.Loai)).size>1||pets.length>type.Suc_Chua_Toi_Da||(type.Tong_Can_Nang_Toi_Da!==null&&pets.reduce((n,p)=>n+Number(p.Can_Nang_Kg),0)>Number(type.Tong_Can_Nang_Toi_Da))||stayGroups.slice(0,index+1).filter(r=>r.Ma_Loai_Phong===g.Ma_Loai_Phong).length>type.So_Phong_Kha_Dung;
}
function renderStay(){
    renderStayRecovery();$('#stay-section').hidden=!stayContext||!['luu-tru','ket-hop'].includes(stayContext.Hinh_Thuc);if(!stayContext)return;
    const combined=stayContext.Hinh_Thuc==='ket-hop',used=new Set(stayGroups.flatMap(g=>g.Ma_TC));
    const missing=stayContext.Thu_Cung.filter(p=>!used.has(p.Ma_TC)),bad=stayGroups.map(stayGroupProblem);
    $('#stay-room-stage').hidden=!stayTypes.length&&!stayGroups.length;
    const editor=$('#stay-room-editor');$('#stay-room-stage').append(editor);
    P.mount('#stay-allocation-progress',`<div class="booking-progress-heading"><b>${used.size}/${stayContext.Thu_Cung.length} bé đã có phòng</b><span>${Math.round(100*used.size/stayContext.Thu_Cung.length)}%</span></div><progress value="${used.size}" max="${stayContext.Thu_Cung.length}"></progress><div class="booking-pet-allocations">${stayContext.Thu_Cung.map(p=>{const g=stayGroups.find(g=>g.Ma_TC.includes(p.Ma_TC));return `<div class="${g?'is-allocated':''}"><b>${esc(p.Ten_TC)}</b><small>${g?esc(stayTypes.find(t=>t.Ma_Loai_Phong===g.Ma_Loai_Phong)?.Ten_Loai_Phong??'Phòng đã chọn'):'Chưa có phòng'}</small></div>`;}).join('')}</div>`);
    const roomPresentation = {
        cozy: 'Nhỏ gọn & riêng tư',
        nest: 'Thoáng rộng & tiện nghi',
        suite: 'Hạng cao cấp nhất'
    };
    P.mount('#stay-types',stayTypes.map(t=>{
        const fits = missing.some(p => t.Thu_Cung_Phu_Hop.includes(p.Ma_TC));
        const free = Math.max(0, t.So_Phong_Kha_Dung - stayGroups.filter(g => g.Ma_Loai_Phong === t.Ma_Loai_Phong).length);
        const availability = free > 0 ? 'Còn ' + free + ' phòng' : t.So_Phong_Chua_Xac_Minh > 0 ? 'Chưa xác minh được phòng trống' : 'Hết phòng';
        const open = roomEditor?.type === t.Ma_Loai_Phong;
        const tier = String(t.Ten_Loai_Phong ?? '').trim().toLowerCase().replace(/^phòng\s+/, '');
        const badge = Object.hasOwn(roomPresentation, tier) ? roomPresentation[tier] : '';
        const media = badge
            ? `<img class="booking-room-photo" src="tainguyen/images/rooms/${tier}.png" alt="" loading="lazy">`
            : `<span class="booking-room-symbol" aria-hidden="true">${icon('home')}</span>`;
        return `<article class="room-type-card ${badge?'booking-room-'+tier:''} ${open?'is-selected':''}" ${roomEditor&&!open?'hidden':''}><div class="booking-room-card-main">${media}<div><h3>${esc(t.Ten_Loai_Phong)}</h3>${badge?`<span class="booking-room-tier">${badge}</span>`:''}<p>Tối đa ${esc(t.Suc_Chua_Toi_Da)} bé${t.Can_Nang_Toi_Da_Kg!==null?` · Mỗi bé ≤ ${esc(t.Can_Nang_Toi_Da_Kg)} kg`:''}</p><small class="${free&&fits?'booking-available':'booking-unavailable'} booking-room-availability">${availability}${!fits?' · Không phù hợp với bé chưa có phòng':''}</small></div><div class="booking-room-card-price"><strong>${t.Gia_Du_Kien.Ket_Qua==='PRICED'?esc(formatBookingMoney(t.Gia_Du_Kien.Thanh_Tien)):'Chưa có giá'}</strong><small>1 phòng · toàn bộ kỳ lưu trú</small><button type="button" class="btn" data-stay-add="${esc(t.Ma_Loai_Phong)}" ${stayBusy||!free||!fits||t.Gia_Du_Kien.Ket_Qua!=='PRICED'?'disabled':''}>Chọn phòng</button></div></div><div data-room-editor-mount="${esc(t.Ma_Loai_Phong)}"></div></article>`;
    }).join(''));
    if(roomEditor)document.querySelector('[data-room-editor-mount="'+roomEditor.type+'"]')?.append(editor);
    const groupsByType=new Map();stayGroups.forEach((g,index)=>{const list=groupsByType.get(g.Ma_Loai_Phong)??[];list.push({g,index});groupsByType.set(g.Ma_Loai_Phong,list);});
    P.mount('#stay-groups',[...groupsByType].map(([typeId,rows])=>`<div class="booking-cart-type"><h3>${esc(stayTypes.find(t=>t.Ma_Loai_Phong===typeId)?.Ten_Loai_Phong??'Phòng đã chọn')} <small>· ${rows.length} phòng</small></h3>${rows.map(({g,index})=>{const type=stayTypes.find(t=>t.Ma_Loai_Phong===typeId),price=(stayQuote?.Luu_Tru??stayQuote)?.Bao_Gia?.Phong[index]?.Gia??type?.Gia_Du_Kien;return `<article class="booking-room-cart-card ${bad[index]?'is-conflict':''}"><div><b>${g.Ma_TC.map(id=>esc(stayContext.Thu_Cung.find(p=>p.Ma_TC===id)?.Ten_TC??'Bé')).join(', ')}</b><small>${g.Ma_TC.length>1?'Ở chung':'Mỗi bé một phòng'}</small></div><div><small>${price?.Goi_Ap_Dung?.map(p=>`${p.So_Luong} × ${p.So_Gio} giờ`).join(' + ')??'Đang tính gói giá'}</small>${bad[index]?'<span class="error">Phòng không còn phù hợp. Vui lòng chọn lại.</span>':''}</div><strong>${esc(formatBookingMoney(price?.Thanh_Tien))}</strong><div class="booking-cart-actions"><button type="button" class="link" data-stay-edit="${index}" ${stayBusy?'disabled':''}>Chỉnh sửa nhóm</button><button type="button" class="link" data-stay-remove="${index}" ${stayBusy?'disabled':''}>Xóa phòng</button></div></article>`;}).join('')}</div>`).join(''));
    $('#stay-unassigned').textContent='';$('#stay-cart-heading').hidden=!stayGroups.length;
    $('#stay-types').hidden=!missing.length&&!roomEditor;$('#stay-load').disabled=stayBusy;$('#stay-load').hidden=!$('#stay-error').textContent;
    $('#stay-preview').disabled=stayBusy||!!stayPending||!stayTypes.length||!stayGroups.length||missing.length>0||bad.some(Boolean)||(combined&&(groomingBusy||!stayContext.Thu_Cung.some(p=>(groomingSelections[p.Ma_TC]??[]).length)));
    $('#stay-confirm').disabled=!stayQuote?.Cho_Phep_Ghi||!stayAccepted||stayBusy||!!stayPending;
    $('#stay-accept-row').hidden=true;$('#stay-accept').checked=stayAccepted;
    for(const id of ['#stay-start','#stay-end','#stay-accept','#stay-start-date','#stay-start-time','#stay-end-date','#stay-end-time'])$(id).disabled=staySubmitting||!!stayPending;
    $('#combined-day-row').hidden=!combined;$('#combined-day').min=$('#stay-start').value.slice(0,10);$('#combined-day').max=$('#stay-end').value.slice(0,10);
    P.mount('#stay-quote','');renderRoomEditor();renderCombinedSchedule();renderGroomingVisibility();renderBookingSummary();
}
function renderGroomingVisibility(){
    const visible=groomingContext&&(groomingContext.Hinh_Thuc==='spa'||(stayContext?.Hinh_Thuc==='ket-hop'&&stayTypes.length&&stayContext.Thu_Cung.every(p=>stayGroups.some(g=>g.Ma_TC.includes(p.Ma_TC)))&&!stayGroups.some(stayGroupProblem)&&!roomEditor));
    $('#grooming-section').hidden=!visible;
}
function stayBody(){
    if(!stayContext||!bookingContext)throw new Error('Vui lòng chọn lại chi nhánh.');
    const values=['#stay-start','#stay-end'].map(id=>document.querySelector(id).value);
    if(values.some(v=>!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)))throw new Error('Chọn đầy đủ ngày giờ nhận và trả phòng.');
    return {ma_thu_cung:stayContext.Thu_Cung.map(p=>p.Ma_TC),hinh_thuc:stayContext.Hinh_Thuc,ma_cn:stayContext.Chi_Nhanh.Ma_CN,
        nhan_phong:values[0]+':00'+groomingPolicy.iso_offset,tra_phong:values[1]+':00'+groomingPolicy.iso_offset};
}
async function requestStay(quote=false){
    if(stayBusy||stayPending||groomingPending||activeHold)return;
    const revision=++stayRevision;stayQuote=null;stayAccepted=false;stayBusy=true;
    document.querySelector('#stay-error').textContent='';document.querySelector('#stay-status').textContent='Đang kiểm tra phòng và chi phí…';renderStay();
    try{
        const body=stayBody();const combined=quote&&body.hinh_thuc==='ket-hop';
        if(quote)body.nhom_phong=structuredClone(stayGroups);
        if(combined)body.lua_chon=stayContext.Thu_Cung.filter(p=>(groomingSelections[p.Ma_TC]||[]).length).map(p=>({ma_tc:p.Ma_TC,ma_dv:[...(groomingSelections[p.Ma_TC]||[])]}));else body.hinh_thuc='luu-tru';
        if(combined&&manualCombined()){if(!combinedStart)throw new Error('Chọn giờ chăm sóc.');body.ngay_grooming=$('#combined-day').value;body.gio_grooming=combinedStart+':00'+groomingPolicy.iso_offset;}
        if(quote&&rebookRequested)body.dat_lai=true;
        const {data}=await P.api('api/dat-lich.php?action='+(combined?'de-xuat-ket-hop':quote?'de-xuat-luu-tru':'phong-luu-tru-phu-hop'),{method:'POST',body});
        if(revision!==stayRevision)return;
        stayTypes=(data.Luu_Tru??data).Loai_Phong;if(quote)stayQuote=data;
        if(quote)rebookRequested=false;
        else if(stayDatesChanged){const before=stayGroups.length,kept=[];for(const g of stayGroups){const t=stayTypes.find(t=>t.Ma_Loai_Phong===g.Ma_Loai_Phong);if(t&&kept.filter(r=>r.Ma_Loai_Phong===g.Ma_Loai_Phong).length<t.So_Phong_Kha_Dung&&g.Ma_TC.every(id=>t.Thu_Cung_Phu_Hop.includes(id)))kept.push(g);}stayGroups=kept;savedRoomGroups=structuredClone(kept);stayDatesChanged=false;saveBookingChoices();if(before!==kept.length)$('#stay-error').textContent='Đã bỏ nhóm phòng không còn phù hợp với thời gian mới.';}
        if(data.Da_Tao)stayResult={...data.Ket_Qua_Ghi,accountId:String(source.accountId)};
        if(data.Da_Tao)showBookingHold(data.Ket_Qua_Ghi);
        const minutes=Math.ceil((new Date(body.tra_phong)-new Date(body.nhan_phong))/60000);
        document.querySelector('#stay-status').textContent=stayTypes.length?`${Math.floor(minutes/60)?Math.floor(minutes/60)+' giờ ':''}${minutes%60?minutes%60+' phút':''} lưu trú`:'Chưa có loại phòng phù hợp.\nThử đổi thời gian lưu trú hoặc chi nhánh.';
    }catch(error){if(revision!==stayRevision)return;document.querySelector('#stay-error').textContent=error.message;document.querySelector('#stay-status').textContent='';if(rebookRequested&&error.status===409)showBookingConflict(error);if(error.status===401||error.status===403)bookingError(error);}
    finally{if(revision===stayRevision){stayBusy=false;renderStay();if(!quote)scheduleBookingQuote();else if(stayContext?.Hinh_Thuc==='ket-hop'&&manualCombined()){void loadCombinedSlots();void renderBookingDays(true);}}}
}
document.addEventListener('pawnest:booking-context',event=>{
    invalidateStay(true);if(['luu-tru','ket-hop'].includes(event.detail?.Hinh_Thuc)){stayContext=structuredClone(event.detail);stayGroups=savedRoomGroups.map(g=>({...g,Ma_TC:g.Ma_TC.filter(id=>stayContext.Thu_Cung.some(p=>p.Ma_TC===id))})).filter(g=>g.Ma_TC.length);renderStay();scheduleStayAvailability();}
});
document.querySelector('#stay-load').addEventListener('click',()=>{void requestStay();});
document.querySelector('#stay-preview').addEventListener('click',()=>{void requestStay(true);});
for(const id of ['#stay-start','#stay-end'])document.querySelector(id).addEventListener('change',()=>{stayDatesChanged=true;roomEditor=null;invalidateStay();syncStayDateFields();const a=$('#stay-start').value,b=$('#stay-end').value;if((a&&new Date(a+':00'+groomingPolicy.iso_offset)<=new Date())||(a&&b&&b<=a))$('#stay-error').textContent='Chọn giờ nhận ở tương lai và giờ trả sau giờ nhận.';renderStay();scheduleStayAvailability();saveBookingChoices();});
document.querySelector('#stay-types').addEventListener('click',event=>{
    const button=event.target.closest('[data-stay-add]');if(!button||stayBusy||roomEditor?.original)return;
    if(button.disabled)return;const type=stayTypes.find(t=>t.Ma_Loai_Phong===button.dataset.stayAdd);
    if(!type||stayGroups.filter(g=>g.Ma_Loai_Phong===type.Ma_Loai_Phong).length>=type.So_Phong_Kha_Dung)return;
    openRoomEditor(type);
});
document.querySelector('#stay-groups').addEventListener('change',event=>{
    const target=event.target;const group=stayGroups[Number(target.dataset.stayGroup)];if(!group||stayBusy)return;
    const id=target.dataset.stayPet;if(!id)return;
    group.Ma_TC=target.checked?[...new Set([...group.Ma_TC,id])]:group.Ma_TC.filter(p=>p!==id);stayQuote=null;stayAccepted=false;stayRevision++;renderStay();
});
document.querySelector('#stay-groups').addEventListener('click',event=>{
    const button=event.target.closest('[data-stay-remove]');if(!button||stayBusy||roomEditor?.original)return;
    stayGroups.splice(Number(button.dataset.stayRemove),1);stayQuote=null;stayAccepted=false;stayRevision++;renderStay();
    saveBookingChoices();scheduleBookingQuote();
});

document.querySelector('#stay-accept').addEventListener('change',event=>{stayAccepted=event.target.checked&&!!stayQuote?.Cho_Phep_Ghi;renderStay();});
document.querySelector('#stay-confirm').addEventListener('click',()=>{void submitStay();});
document.querySelector('#stay-retry').addEventListener('click',()=>{void submitStay();});
function renderStayRecovery(){
    const pending=stayPending?.accountId===String(source.accountId)?stayPending:null;
    const result=stayResult?.accountId===String(source.accountId)?stayResult:null;
    document.querySelector('#stay-recovery').hidden=!pending;
    document.querySelector('#stay-retry').hidden=!pending;
    document.querySelector('#stay-retry').disabled=staySubmitting;
    document.querySelector('#stay-receipt').textContent=pending?`Đang kiểm tra kết quả yêu cầu ${P.shortCode(pending.body.ma_dl)}. Hãy kiểm tra lại cùng mã trước khi gửi yêu cầu khác.`:result?`Yêu cầu ${P.shortCode(result.Dat_Lich.Ma_DL)} đã gửi, trạng thái ${result.Dat_Lich.Trang_Thai}. Xem trạng thái giữ chỗ và đặt cọc bên dưới.`:'';
}
async function submitStay(){
    if(staySubmitting||stayBusy)return;
    const retry=!!stayPending;
    if(!stayPending){
        if(!stayAccepted||!stayQuote?.Cho_Phep_Ghi||!stayQuote?.Ma_DL)return;
        const body={...stayBody(),ghi_chu:$('#booking-note').value.trim(),nhom_phong:structuredClone(stayGroups),ma_dl:stayQuote.Ma_DL,xac_nhan:true};
        if(body.hinh_thuc==='ket-hop'){body.lua_chon=stayContext.Thu_Cung.filter(p=>(groomingSelections[p.Ma_TC]||[]).length).map(p=>({ma_tc:p.Ma_TC,ma_dv:[...groomingSelections[p.Ma_TC]]}));if(manualCombined()){body.ngay_grooming=$('#combined-day').value;body.gio_grooming=combinedStart+':00'+groomingPolicy.iso_offset;}}
        stayPending={accountId:String(source.accountId),body};
        P.savePendingBooking(stayPending);
        history.replaceState(null,'',P.url('dat-lich',{'ban-nhap':1,'yeu-cau':stayPending.body.ma_dl}));
    }
    if(stayPending.accountId!==String(source.accountId))return;
    staySubmitting=true;stayBusy=true;renderStay();renderBookingHold();
    $('#stay-send-error').textContent='';
    try{
        const data=await sendBookingRequest(stayPending,retry);
        showBookingHold(data,stayPending.body);
        stayResult={...data,accountId:String(source.accountId)};clearStayPending();stayAccepted=false;
        if(stayQuote)stayQuote.Cho_Phep_Ghi=false;
        document.querySelector('#stay-send-error').textContent='';
    }catch(error){
        if(error.data?.Can_De_Xuat_Lai===true){clearStayPending();stayQuote=null;stayAccepted=false;showBookingConflict(error);}
        document.querySelector('#stay-send-error').textContent=error.status?error.message:'Chưa nhận được kết quả. Vui lòng kiểm tra lại lịch đã gửi.';
        if(error.status===401||error.status===403)bookingError(error);
    }finally{stayBusy=false;staySubmitting=false;renderStay();renderBookingHold();}
}
function clearStayPending(){if(stayPending)P.clearPendingBooking(stayPending.body.ma_dl);stayPending=null;if(!activeHold)history.replaceState(null,'',P.url('dat-lich',{'ban-nhap':1}));}
function showBookingConflict(error){$('#booking-conflict').hidden=false;$('#booking-conflict-detail').textContent=error.message||'Phòng hoặc lịch chăm sóc vừa thay đổi. Vui lòng kiểm tra lại.';}
$('#booking-conflict-retry').addEventListener('click',()=>{$('#booking-conflict').hidden=true;if(booking.hinh_thuc==='spa')void loadGroomingSlots();else void requestStay();});

function scheduleBookingBranches(){
    clearTimeout(bookingSelectionTimer);
    bookingSelectionTimer=setTimeout(()=>{if(bookingAccount&&!bookingBootstrapBusy&&booking.ma_thu_cung.length&&bookingModes.includes(booking.hinh_thuc))void loadBookingBranches();},200);
}
function formatBookingMoney(value){
    if(value===null||value===undefined)return 'Chưa tính';
    return new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND',maximumFractionDigits:2}).format(value);
}
function formatBookingTime(value){return value?P.serviceTime(value):'Chưa chọn';}
function bookingScheduleLabel(status){return {FEASIBLE:'Đã tìm được lịch chăm sóc phù hợp.',INFEASIBLE:'Chưa có lịch phù hợp với thời gian này. Bạn có thể chọn ngày hoặc giờ khác.',CAPACITY_UNKNOWN:'Chưa kiểm tra được đầy đủ lịch chăm sóc. Vui lòng thử lại.',SEARCH_LIMIT:'Cần kiểm tra thêm để đề xuất lịch phù hợp. Vui lòng thử lại hoặc chọn thời gian khác.',INVALID_INPUT:'Vui lòng kiểm tra lại thời gian và dịch vụ đã chọn.'}[status]??'Đang kiểm tra lịch chăm sóc.';}
function bookingScheduleCards(plan, pets) {
    const openByPet = new Map([...document.querySelectorAll('[data-timeline-pet]')].map(card => [card.dataset.timelinePet, card.open]));
    const clock = value => formatBookingTime(value).slice(-5);
    return plan.map(pet => {
        const name = pets.find(item => item.Ma_TC === pet.Ma_TC)?.Ten_TC ?? 'Bé';
        const services = pet.Dich_Vu.map(service => {
            const title = groomingCatalog.find(item => item.Ma_DV === service.Ma_DV)?.Ten_DV ?? 'Dịch vụ đã chọn';
            return `<li><span class="booking-timeline-service-time">${esc(clock(service.Bat_Dau))}–${esc(clock(service.Ket_Thuc))}</span>
                <span class="booking-timeline-service-name"><strong>${esc(title)}</strong>
                <small>${esc(service.Thoi_Luong_Phut)} phút</small></span></li>`;
        }).join('');
        return `<details class="booking-timeline" data-timeline-pet="${esc(pet.Ma_TC)}" ${(openByPet.get(pet.Ma_TC) ?? true) ? 'open' : ''}>
            <summary><b>${esc(name)}</b><span class="booking-timeline-period">${esc(formatBookingTime(pet.Bat_Dau).slice(0, 10))}
            <strong>${esc(clock(pet.Bat_Dau))} – ${esc(clock(pet.Ket_Thuc))}</strong></span></summary>
            <ol class="booking-timeline-services">${services}</ol>
        </details>`;
    }).join('');
}
function renderGroomingTotals(){
    if(!groomingContext){P.mount('#grooming-pet-totals','');return;}
    let total=0n;
    const cards=groomingContext.Thu_Cung.map(p=>{const selected=groomingCatalog.filter(d=>(groomingSelections[p.Ma_TC]??[]).includes(d.Ma_DV)),cents=selected.reduce((n,d)=>n+BigInt(String(d.Gia_DV).replace('.','')),0n);total+=cents;return `<div><b>${esc(p.Ten_TC)}</b><span>${selected.length?`${selected.reduce((n,d)=>n+d.Thoi_Luong_Phut,0)} phút · ${esc(formatBookingMoney(String(cents/100n)+'.'+String(cents%100n).padStart(2,'0')))}`:groomingContext.Hinh_Thuc==='ket-hop'?'Chỉ lưu trú':'Chưa chọn dịch vụ'}</span></div>`;}).join('');
    P.mount('#grooming-pet-totals',cards+`<div class="booking-grooming-total"><b>Tổng chi phí Grooming</b><strong>${esc(formatBookingMoney(String(total/100n)+'.'+String(total%100n).padStart(2,'0')))}</strong></div>`);
}
function renderCombinedSchedule(){
    const q=stayContext?.Hinh_Thuc==='ket-hop'?stayQuote:null;
    P.mount('#combined-plan',q?`<div class="booking-schedule"><h3>Lịch chăm sóc trong kỳ lưu trú</h3><p class="booking-schedule-status">${esc(bookingScheduleLabel(q.Ket_Qua))}</p><p class="hint">Giao ${esc(formatBookingTime(q.Gio_Giao))} · Đón ${esc(formatBookingTime(q.Gio_Nhan))}</p>${bookingScheduleCards(q.Lich_De_Xuat,q.Context.Thu_Cung)}</div>`:'');
}
function scheduleStayAvailability(){
    clearTimeout(stayAvailabilityTimer);
    stayAvailabilityTimer=setTimeout(()=>{const a=$('#stay-start').value,b=$('#stay-end').value;if(stayContext&&a&&b&&b>a&&new Date(a+':00'+groomingPolicy.iso_offset)>new Date()&&!activeHold&&!stayPending&&!groomingPending)void requestStay();},350);
}
function scheduleBookingQuote(){
    clearTimeout(bookingQuoteTimer);
    bookingQuoteTimer=setTimeout(()=>{
        if(activeHold||groomingPending||stayPending)return;
        if(booking.hinh_thuc==='spa'){if($('#grooming-day').value)void loadGroomingSlots();}
        else if(!$('#stay-preview').disabled){if(manualCombined()&&!combinedStart)void loadCombinedSlots();else void requestStay(true);}
    },350);
}
function roomEditorPets(type){const used=new Set(stayGroups.flatMap(g=>g.Ma_TC));return stayContext.Thu_Cung.filter(p=>!used.has(p.Ma_TC)&&type.Thu_Cung_Phu_Hop.includes(p.Ma_TC));}
function openRoomEditor(type,ids=null){
    const pets=roomEditorPets(type),free=type.So_Phong_Kha_Dung-stayGroups.filter(g=>g.Ma_Loai_Phong===type.Ma_Loai_Phong).length;
    roomEditor={type:type.Ma_Loai_Phong,ids:ids??(pets.length<=free?pets.map(p=>p.Ma_TC):[]),shared:false,consent:false};renderStay();
}
function renderRoomEditor(){
    const panel=$('#stay-room-editor');panel.hidden=!roomEditor||!stayContext;if(panel.hidden)return;
    const type=stayTypes.find(t=>t.Ma_Loai_Phong===roomEditor.type);if(!type){panel.hidden=true;return;}
    const pets=roomEditorPets(type),selected=pets.filter(p=>roomEditor.ids.includes(p.Ma_TC)),free=type.So_Phong_Kha_Dung-stayGroups.filter(g=>g.Ma_Loai_Phong===type.Ma_Loai_Phong).length;
    const canShare=type.Suc_Chua_Toi_Da>=2&&pets.some((p,i)=>pets.some((q,j)=>j>i&&p.Loai===q.Loai&&(type.Tong_Can_Nang_Toi_Da===null||Number(p.Can_Nang_Kg)+Number(q.Can_Nang_Kg)<=Number(type.Tong_Can_Nang_Toi_Da))));
    if(!canShare)roomEditor.shared=false;
    const species=selected[0]?.Loai,total=selected.reduce((s,p)=>s+Number(p.Can_Nang_Kg),0),nRooms=roomEditor.shared?(selected.length?1:0):selected.length;
    const groupValid=!roomEditor.shared||(new Set(selected.map(p=>p.Loai)).size<=1&&selected.length<=type.Suc_Chua_Toi_Da&&(type.Tong_Can_Nang_Toi_Da===null||total<=Number(type.Tong_Can_Nang_Toi_Da))&&(selected.length<2||roomEditor.consent));
    const valid=selected.length>0&&nRooms<=free&&free>0&&groupValid;
    const disabled=p=>!roomEditor.ids.includes(p.Ma_TC)&&(roomEditor.shared?((species&&p.Loai!==species)||selected.length>=type.Suc_Chua_Toi_Da||(type.Tong_Can_Nang_Toi_Da!==null&&total+Number(p.Can_Nang_Kg)>Number(type.Tong_Can_Nang_Toi_Da))):selected.length>=free);
    const allTargets=pets.filter(p=>!roomEditor.shared||!species||p.Loai===species),allCanFit=roomEditor.shared?new Set(allTargets.map(p=>p.Loai)).size===1&&allTargets.length<=type.Suc_Chua_Toi_Da&&(type.Tong_Can_Nang_Toi_Da===null||allTargets.reduce((s,p)=>s+Number(p.Can_Nang_Kg),0)<=Number(type.Tong_Can_Nang_Toi_Da)):pets.length<=free;
    const cents=BigInt(String(type.Gia_Du_Kien.Thanh_Tien??'0.00').replace('.',''))*BigInt(nRooms),amount=String(cents/100n)+'.'+String(cents%100n).padStart(2,'0');
    P.mount('#stay-room-editor',`${canShare?`<div class="booking-sharing"><label><input type="radio" name="room-sharing" value="separate" ${roomEditor.shared?'':'checked'}>Ở riêng</label><label><input type="radio" name="room-sharing" value="shared" ${roomEditor.shared?'checked':''}>Ở chung</label></div>`:'<b>Mỗi bé một phòng</b>'}<div class="booking-room-pets">${pets.map(p=>`<label class="${disabled(p)?'is-unavailable':''}"><input type="checkbox" data-room-pet="${esc(p.Ma_TC)}" ${roomEditor.ids.includes(p.Ma_TC)?'checked':''} ${disabled(p)?'disabled':''}><span><b>${esc(p.Ten_TC)}</b><small>${esc(p.Loai)} · ${esc(Number(p.Can_Nang_Kg))} kg</small></span></label>`).join('')}</div>${pets.length>1?`<div class="booking-room-selection-actions">${allCanFit?'<button type="button" class="link" data-room-all>Chọn tất cả</button>':''}<button type="button" class="link" data-room-none>Bỏ chọn tất cả</button></div>`:''}${roomEditor.shared&&selected.length>1?`<label class="booking-consent"><input type="checkbox" id="room-consent" ${roomEditor.consent?'checked':''}>Tôi đồng ý cho các bé đã chọn ở chung phòng.</label>`:''}<div class="booking-room-confirm"><span>${selected.length} bé · ${nRooms} phòng <b>${esc(formatBookingMoney(amount))}</b></span><div><button type="button" class="link" id="room-cart-close">Hủy lựa chọn</button><button type="button" class="btn" id="room-cart-confirm" ${valid?'':'disabled'}>${roomEditor.original?'Lưu nhóm phòng':`Thêm ${nRooms} phòng ${esc(type.Ten_Loai_Phong)}`}</button></div></div>`);
}
$('#stay-room-editor').addEventListener('change',event=>{
    if(!roomEditor)return;const t=event.target;
    if(t.dataset.roomPet){roomEditor.ids=t.checked?[...new Set([...roomEditor.ids,t.dataset.roomPet])]:roomEditor.ids.filter(id=>id!==t.dataset.roomPet);roomEditor.consent=false;}
    if(t.name==='room-sharing'){
        roomEditor.shared=t.value==='shared';roomEditor.consent=false;
        const type=stayTypes.find(t=>t.Ma_Loai_Phong===roomEditor.type),pets=roomEditorPets(type);
        if(roomEditor.shared){const species=pets.find(p=>roomEditor.ids.includes(p.Ma_TC))?.Loai;roomEditor.ids=roomEditor.ids.filter(id=>pets.some(p=>p.Ma_TC===id&&p.Loai===species));while(roomEditor.ids.length>type.Suc_Chua_Toi_Da||(type.Tong_Can_Nang_Toi_Da!==null&&pets.filter(p=>roomEditor.ids.includes(p.Ma_TC)).reduce((n,p)=>n+Number(p.Can_Nang_Kg),0)>Number(type.Tong_Can_Nang_Toi_Da)))roomEditor.ids.pop();}
        else{const free=type.So_Phong_Kha_Dung-stayGroups.filter(g=>g.Ma_Loai_Phong===type.Ma_Loai_Phong).length;if(pets.length<=free)roomEditor.ids=pets.map(p=>p.Ma_TC);}
    }
    if(t.id==='room-consent')roomEditor.consent=t.checked;
    renderRoomEditor();
});
$('#stay-room-editor').addEventListener('click',event=>{
    if(!roomEditor)return;
    if(event.target.hasAttribute('data-room-none')){roomEditor.ids=[];roomEditor.consent=false;renderRoomEditor();}
    if(event.target.hasAttribute('data-room-all')){const pets=roomEditorPets(stayTypes.find(t=>t.Ma_Loai_Phong===roomEditor.type)),species=pets.find(p=>roomEditor.ids.includes(p.Ma_TC))?.Loai;roomEditor.ids=pets.filter(p=>!roomEditor.shared||!species||p.Loai===species).map(p=>p.Ma_TC);roomEditor.consent=false;renderRoomEditor();}
});
$('#stay-room-editor').addEventListener('click',event=>{
    if(event.target.id==='room-cart-close'){if(roomEditor?.original)stayGroups.splice(roomEditor.original.index,0,roomEditor.original.group);roomEditor=null;renderStay();saveBookingChoices();scheduleBookingQuote();return;}
    if(event.target.id!=='room-cart-confirm'||event.target.disabled||!roomEditor)return;
    if(roomEditor.shared)stayGroups.push({Ma_Loai_Phong:roomEditor.type,Ma_TC:[...roomEditor.ids],Dong_Y_O_Chung:roomEditor.ids.length<2||roomEditor.consent});
    else for(const id of roomEditor.ids)stayGroups.push({Ma_Loai_Phong:roomEditor.type,Ma_TC:[id]});
    roomEditor=null;stayQuote=null;stayAccepted=false;stayRevision++;savedRoomGroups=structuredClone(stayGroups);renderStay();saveBookingChoices();scheduleBookingQuote();
});
$('#stay-groups').addEventListener('click',event=>{
    const button=event.target.closest('[data-stay-edit]');if(!button||stayBusy||roomEditor)return;
    const i=Number(button.dataset.stayEdit),g=stayGroups[i],type=stayTypes.find(t=>t.Ma_Loai_Phong===g?.Ma_Loai_Phong);if(!g||!type)return;
    stayGroups.splice(i,1);stayQuote=null;stayAccepted=false;renderStay();openRoomEditor(type,g.Ma_TC);roomEditor.original={index:i,group:structuredClone(g)};roomEditor.shared=g.Ma_TC.length>1;roomEditor.consent=g.Dong_Y_O_Chung===true;renderRoomEditor();
});

function manualGrooming(){return document.querySelector('[name=grooming-scheduling]:checked')?.value==='manual';}
function manualCombined(){return document.querySelector('[name=combined-scheduling]:checked')?.value==='manual';}
function renderTimeSlots(selector, slots, selected, attribute) {
    P.mount(selector, slots.map(slot => {
        const requested = slot.Gio_Mong_Muon ?? slot.Gio_Giao;
        const state = slot.Ket_Qua === 'FEASIBLE' ? 'available' : slot.Ket_Qua === 'INFEASIBLE' ? 'full' : 'unknown';
        const label = { available: 'Còn chỗ', full: 'Hết chỗ', unknown: 'Chưa xác minh' }[state];
        return `<button type="button" class="choice booking-slot-${state}" ${attribute}="${esc(requested)}"
            aria-pressed="${selected === requested.slice(0, 16)}" title="${label}" ${state === 'available' ? '' : 'disabled'}>
            ${esc(requested.slice(11, 16))}<small>${label}</small></button>`;
    }).join(''));
}
async function loadGroomingSlots(){
    if(!groomingContext||groomingContext.Hinh_Thuc!=='spa'||groomingPending||stayPending||activeHold)return;
    const day=$('#grooming-day').value;if(!day||!groomingContext.Thu_Cung.every(p=>(groomingSelections[p.Ma_TC]||[]).length))return;
    const revision=++groomingSlotRevision;
    groomingSlots=[];P.mount('#grooming-slots','');
    $('#grooming-slots-status').textContent='Đang kiểm tra khung giờ…';$('#grooming-suggest').hidden=true;
    try{
        const body={ma_thu_cung:groomingContext.Thu_Cung.map(p=>p.Ma_TC),ma_cn:groomingBranch,hinh_thuc:'spa',ngay:day,lua_chon:groomingContext.Thu_Cung.map(p=>({ma_tc:p.Ma_TC,ma_dv:[...groomingSelections[p.Ma_TC]]}))};
        const {data}=await P.api('api/dat-lich.php?action=khung-gio-grooming',{method:'POST',body});if(revision!==groomingSlotRevision)return;
        groomingSlots=data.Khung_Gio;
        saveCalendarCheck(false, day, data);
        $('#grooming-slots').hidden=!manualGrooming();
        const feasible=groomingSlots.filter(s=>s.Ket_Qua==='FEASIBLE');
        $('#grooming-slots-status').textContent=feasible.length?'':data.Chua_Ket_Luan?'Chưa kiểm tra được đầy đủ lịch. Vui lòng thử lại.':'Chưa có khung giờ phù hợp trong ngày này.\nThử chọn ngày khác hoặc đổi dịch vụ.';
        const delivery=$('#grooming-delivery');
        if(delivery.value&&!feasible.some(slot=>(slot.Gio_Mong_Muon??slot.Gio_Giao).slice(0,16)===delivery.value)){
            delivery.value='';saveBookingChoices();
        }
        if(!manualGrooming()&&!delivery.value&&feasible.length)delivery.value=(feasible[0].Gio_Mong_Muon??feasible[0].Gio_Giao).slice(0,16);
        renderTimeSlots('#grooming-slots',groomingSlots,delivery.value,'data-grooming-slot');
        if(delivery.value)await previewGrooming();
    }catch(error){if(revision===groomingSlotRevision){$('#grooming-slots-status').textContent=error.message;$('#grooming-suggest').hidden=false;}}
}
$('#grooming-day').addEventListener('change',()=>{invalidateGrooming();$('#grooming-delivery').value='';saveBookingChoices();void loadGroomingSlots();});
$('#grooming-slots').addEventListener('click',event=>{const b=event.target.closest('[data-grooming-slot]');if(!b||b.disabled)return;$('#grooming-delivery').value=b.dataset.groomingSlot.slice(0,16);renderTimeSlots('#grooming-slots',groomingSlots,$('#grooming-delivery').value,'data-grooming-slot');saveBookingChoices();void previewGrooming();});
$('#grooming-suggest').addEventListener('click',()=>{void loadGroomingSlots();});
document.querySelectorAll('[name=grooming-scheduling]').forEach(r=>r.addEventListener('change',()=>{$('#grooming-slots').hidden=!manualGrooming();invalidateGrooming();void loadGroomingSlots();}));
function combinedBody(){
    return {...stayBody(),nhom_phong:structuredClone(stayGroups),lua_chon:stayContext.Thu_Cung.filter(p=>(groomingSelections[p.Ma_TC]||[]).length).map(p=>({ma_tc:p.Ma_TC,ma_dv:[...groomingSelections[p.Ma_TC]]})),ngay_grooming:$('#combined-day').value};
}
async function loadCombinedSlots(){
    if(!stayContext||stayContext.Hinh_Thuc!=='ket-hop'||!manualCombined()||!$('#combined-day').value||!stayGroups.length||!Object.values(groomingSelections).some(ids=>ids.length))return;
    const revision=++combinedSlotRevision;
    combinedSlots=[];P.mount('#combined-slots','');
    $('#combined-slot-status').textContent='Đang kiểm tra khung giờ…';$('#combined-schedule').hidden=true;
    try{
        const {data}=await P.api('api/dat-lich.php?action=khung-gio-ket-hop',{method:'POST',body:combinedBody()});if(revision!==combinedSlotRevision)return;
        combinedSlots=data.Khung_Gio;
        saveCalendarCheck(true, $('#combined-day').value, data);
        if(combinedStart&&!combinedSlots.some(slot=>slot.Ket_Qua==='FEASIBLE'&&(slot.Gio_Mong_Muon??slot.Gio_Giao).slice(0,16)===combinedStart)){
            combinedStart='';saveBookingChoices();
        }
        renderTimeSlots('#combined-slots',combinedSlots,combinedStart,'data-combined-slot');
        $('#combined-slot-status').textContent=combinedSlots.some(s=>s.Ket_Qua==='FEASIBLE')?'':'Chưa có giờ phù hợp. Chọn ngày khác hoặc dùng sắp xếp tự động.';
    }catch(error){if(revision===combinedSlotRevision){$('#combined-slot-status').textContent=error.message;$('#combined-schedule').hidden=false;}}
}
document.querySelectorAll('[name=combined-scheduling]').forEach(r=>r.addEventListener('change',()=>{
    combinedSlotRevision++;combinedSlots=[];P.mount('#combined-slots','');$('#combined-slot-status').textContent='';
    const manual=manualCombined();$('#combined-day-field').hidden=!manual;$('#combined-slots').hidden=!manual;
    if(manual&&stayQuote?.Lich_De_Xuat?.length){const first=stayQuote.Lich_De_Xuat.map(p=>p.Bat_Dau).sort()[0];$('#combined-day').value=first.slice(0,10);combinedStart=first.slice(0,16);}
    stayQuote=null;stayAccepted=false;stayRevision++;renderStay();if(manual)void loadCombinedSlots();else{combinedStart='';scheduleBookingQuote();}
}));
$('#combined-day').addEventListener('change',()=>{combinedSlotRevision++;combinedSlots=[];combinedStart='';stayQuote=null;stayAccepted=false;stayRevision++;renderStay();saveBookingChoices();const field=$('#combined-day');if(!field.value||field.value<field.min||field.value>field.max){$('#combined-slot-status').textContent='Chọn ngày Grooming trong kỳ lưu trú.';P.mount('#combined-slots','');return;}void loadCombinedSlots();});
$('#combined-schedule').addEventListener('click',()=>{void loadCombinedSlots();});
$('#combined-slots').addEventListener('click',event=>{const b=event.target.closest('[data-combined-slot]');if(!b||b.disabled)return;combinedStart=b.dataset.combinedSlot.slice(0,16);stayQuote=null;stayAccepted=false;renderTimeSlots('#combined-slots',combinedSlots,combinedStart,'data-combined-slot');saveBookingChoices();scheduleBookingQuote();});
function bookingAmount(label, value) {
    return `<div class="booking-amount"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;
}
function renderBookingSummary(){
    const q=booking.hinh_thuc==='spa'?groomingQuote:stayQuote;if(!$('#booking-summary'))return;
    $('.booking-summary-panel').hidden=!q||!!activeHold;
    const context=bookingContext,lodging=q?.Luu_Tru??(booking.hinh_thuc==='luu-tru'?q:null),grooming=q?.Grooming??(booking.hinh_thuc==='spa'?q:null),total=q?.Tong_Tien??q?.Bao_Gia?.Tong_Tien;
    const row=(label,value,classes='')=>`<div class="booking-summary-row ${classes}"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;
    const cents=s=>BigInt(String(s??'0.00').replace('.','')),remaining=total&&q?.Dat_Coc?.So_Tien?cents(total)-cents(q.Dat_Coc.So_Tien):null;
    const delivery=lodging?.Nhan_Phong??q?.Gio_Giao_De_Xuat,pickup=lodging?.Tra_Phong??q?.Gio_Nhan_Du_Kien;
    const schedule = context ? [
        row('Thú cưng', context.Thu_Cung.map(p => p.Ten_TC).join(', ')),
        row('Chi nhánh', context.Chi_Nhanh.Ten_CN),
        row('Hình thức', {spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Kết hợp'}[booking.hinh_thuc]),
        row('Giao thú cưng', formatBookingTime(delivery)),
        row('Đón thú cưng', formatBookingTime(pickup)),
        lodging ? row('Lưu trú', `${lodging.Phan_Bo.length} phòng · ${P.serviceDuration(delivery,pickup)} · ${formatBookingMoney(lodging.Bao_Gia.Tong_Tien)}`) : '',
        grooming ? row('Grooming', `${[...new Set((q.Lich_De_Xuat ?? []).map(p => formatBookingTime(p.Bat_Dau).slice(0,10)))].join(', ')} · ${formatBookingMoney(grooming.Tong_Tien)}`) : ''
    ].join('') : '';
    P.mount('#booking-summary', context ? `
        <section class="booking-review-group"><h3>Thông tin lịch</h3>${schedule}</section>
        <section class="booking-review-group"><h3>Chi phí</h3>${row('Tổng chi phí', formatBookingMoney(total), 'booking-summary-total')}</section>` : '');
    P.mount('.booking-confirm-amounts', context && q?.Dat_Coc?.So_Tien
        ? bookingAmount('Tiền cọc cần trả ngay', formatBookingMoney(q.Dat_Coc.So_Tien))
            + bookingAmount('Còn lại thanh toán tại chi nhánh', formatBookingMoney(String(remaining/100n)+'.'+String(remaining%100n).padStart(2,'0')))
        : '');
    document.querySelectorAll('[data-review-mode]').forEach(link => {
        link.hidden = link.dataset.reviewMode === 'grooming' ? booking.hinh_thuc === 'luu-tru' : booking.hinh_thuc === 'spa';
    });
    const accepted=booking.hinh_thuc==='spa'?groomingAccepted:stayAccepted;
    const canSubmit = Boolean(q?.Cho_Phep_Ghi && q?.Ma_DL);
    const lockConfirm = groomingBusy || stayBusy || !!groomingPending || !!stayPending || !!activeHold;
    const confirm = $('#booking-final-accept');
    $('#booking-final-accept-row').hidden = !q || !!activeHold;
    confirm.checked = canSubmit && accepted;
    confirm.disabled = !canSubmit || lockConfirm;
    $('#booking-final-confirm').disabled = !canSubmit || !accepted || lockConfirm;
    $('#booking-final-confirm').hidden = !!activeHold;
    const unavailableNotice = q?.Ket_Qua && q.Ket_Qua !== 'FEASIBLE'
        ? bookingScheduleLabel(q.Ket_Qua)
        : q?.Dat_Coc?.Thu_Nghiem === false
            ? 'Môi trường hiện tại chưa bật chế độ đặt cọc nên chưa thể xác nhận giữ chỗ.'
            : 'Chưa thể xác nhận giữ chỗ cho phương án này (máy chủ chưa cấp mã giữ chỗ hoặc chưa sẵn sàng ghi dữ liệu lưu trú).';
    $('#booking-final-notice').textContent = !q
        ? 'Máy chủ sẽ kiểm tra lại khả dụng khi bạn xác nhận.'
        : !canSubmit
            ? unavailableNotice
            : q?.Dat_Coc?.Thoi_Han_Giu_Giay
                ? ('Thời gian giữ chỗ: ' + Math.ceil(q.Dat_Coc.Thoi_Han_Giu_Giay / 60) + ' phút sau khi xác nhận.')
                : 'Máy chủ sẽ kiểm tra lại khả dụng khi bạn xác nhận.';
}
$('#booking-summary').addEventListener('click',event=>{const id=event.target.closest('[data-booking-focus]')?.dataset.bookingFocus;if(id)document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});});
$('#booking-final-accept').addEventListener('change',event=>{if(booking.hinh_thuc==='spa')groomingAccepted=event.target.checked;else stayAccepted=event.target.checked;renderBookingSummary();});
$('#booking-final-confirm').addEventListener('click',()=>{if(booking.hinh_thuc==='spa')void submitGrooming();else void submitStay();});
function saveBookingChoices(){
    try{sessionStorage.setItem('pawnest-booking-choices',JSON.stringify({accountId:String(source.accountId),groups:stayGroups,selections:groomingSelections,start:$('#stay-start').value,end:$('#stay-end').value,day:$('#grooming-day').value,delivery:$('#grooming-delivery').value,combinedDay:$('#combined-day').value,combinedStart,manualCombined:manualCombined(),manualGrooming:manualGrooming()}));}catch{}
}
function restoreBookingChoices(){
    try{const x=JSON.parse(sessionStorage.getItem('pawnest-booking-choices'));if(x?.accountId===String(source.accountId)){if(Array.isArray(x.groups))savedRoomGroups=x.groups;combinedStart=typeof x.combinedStart==='string'?x.combinedStart:'';document.querySelector('[name=combined-scheduling][value='+(x.manualCombined?'manual':'auto')+']').checked=true;document.querySelector('[name=grooming-scheduling][value='+(x.manualGrooming?'manual':'auto')+']').checked=true;$('#combined-day-field').hidden=!x.manualCombined;$('#combined-slots').hidden=!x.manualCombined;$('#grooming-slots').hidden=!x.manualGrooming;if(x.selections&&typeof x.selections==='object')groomingSelections=x.selections;for(const [id,key] of [['#stay-start','start'],['#stay-end','end'],['#grooming-day','day'],['#grooming-delivery','delivery'],['#combined-day','combinedDay']])if(typeof x[key]==='string')$(id).value=x[key];}

    }catch{}
}
function showBookingHold(data,body=null){
    const firstHold = !activeHold;
    const justPaid = activeHold?.Trang_Thai_Giu === 'DANG_GIU' && data.Trang_Thai_Giu === 'DA_DAT_COC';
    activeHold=data;holdReceivedAt=performance.now();
    if(!body&&P.pendingBookings().some(item=>item.body.ma_dl===data.Dat_Lich.Ma_DL))P.clearPendingBooking(data.Dat_Lich.Ma_DL);
    try{const old=JSON.parse(sessionStorage.getItem('pawnest-booking-hold'));sessionStorage.setItem('pawnest-booking-hold',JSON.stringify({accountId:String(source.accountId),ma_dl:data.Dat_Lich.Ma_DL,body:body??(old?.ma_dl===data.Dat_Lich.Ma_DL?old.body:null)}));}catch{}
    history.replaceState(null,'',P.url('dat-lich',{'tiep-tuc':data.Dat_Lich.Ma_DL}));
    renderBookingHold();renderBookingSummary();
    if (firstHold || justPaid) $('#booking-payment-title').focus();
}
function renderBookingHold(){
    const locked=!!groomingPending||!!stayPending||!!activeHold&&!['HET_HAN','DA_HUY'].includes(activeHold.Trang_Thai_Giu);
    for(const id of ['#booking-step-one','#booking-step-two','#stay-section','#grooming-section'])$(id).inert=locked;
    $('#booking-payment').hidden=!activeHold;if(!activeHold)return;
    const h = activeHold.Dat_Lich;
    const holdState = activeHold.Trang_Thai_Giu;
    const paid = holdState === 'DA_DAT_COC';
    const pendingApproval = h.Trang_Thai === 'Chờ Duyệt';
    const awaitingDeposit = pendingApproval && holdState === 'DANG_GIU';
    const checking = holdState === 'DANG_KIEM_TRA';
    const ended = ['HET_HAN', 'DA_HUY'].includes(holdState);
    const closed = ['Đã Hủy', 'Từ Chối'].includes(h.Trang_Thai);
    const hasServiceStatus = h.Trang_Thai && !pendingApproval && !(closed && ended);
    const labels = {
        DANG_GIU: 'Đang giữ chỗ', DA_DAT_COC: 'Chờ xác nhận', HET_HAN: 'Đã hết hạn giữ chỗ',
        DA_HUY: 'Đã hủy giữ chỗ', DANG_KIEM_TRA: 'Đang kiểm tra lịch đặt'
    };
    const status = hasServiceStatus ? P.bookingStage(h) : (labels[holdState] ?? h.Trang_Thai);
    $('#booking-payment').classList.toggle('is-success', paid && !closed);
    $('#booking-payment').classList.toggle('booking-recovery', ended);
    $('#booking-payment-title').textContent = hasServiceStatus || ended || checking ? status
        : paid ? 'Đã nhận đặt cọc' : 'Giữ chỗ và đặt cọc';
    $('#booking-payment-note').textContent = ended
        ? 'Hãy kiểm tra lại phòng và khung giờ khi đặt lịch mới.'
        : hasServiceStatus ? 'Xem chi tiết lịch để theo dõi dịch vụ và số tiền còn lại.' : '';
    $('#booking-refresh-hold').hidden = false;
    $('#booking-refresh-hold').disabled = holdBusy;
    const received = formatBookingMoney(activeHold.Da_Thanh_Toan ?? '0.00');
    const deposit = formatBookingMoney(h.Tien_Coc_Yeu_Cau);
    const demo = activeHold.Thu_Nghiem && awaitingDeposit;
    const roomRows = activeHold.Phong ?? [];
    const serviceRows = activeHold.Chi_Tiet ?? [];
    const petNames = [...new Set([
        ...roomRows.flatMap(p => p.Thu_Cung.map(t => t.Ten_TC)),
        ...serviceRows.map(p => p.Ten_TC)
    ].filter(Boolean))];
    const paymentRow = (label, value, classes = '') =>
        `<div class="booking-payment-row ${classes}"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
    const reservation = (type, name, pets, start, end, amount, icon) => `
        <li>
            <span class="booking-reservation-icon ${type === 'Lưu trú' ? 'is-room' : ''}" aria-hidden="true">${icon}</span>
            <div class="booking-reservation-info"><div><b>${esc(name)}</b><small>${esc(type)}</small></div>
                <span>${esc([pets, `${formatBookingTime(start)} → ${formatBookingTime(end)}`, P.serviceDuration(start, end)].filter(Boolean).join(' · '))}</span>
            </div>
            <strong class="booking-reservation-price">${esc(formatBookingMoney(amount))}</strong>
        </li>`;
    const roomIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m3 11 9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/></svg>';
    const groomingIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.2 8.2 11.3 11.3M14 10l5.5-5.5M8.2 15.8l3.6-3.6"/></svg>';
    const copy = $('[data-copy-hold]');
    copy.dataset.copyHold = h.Ma_DL;
    copy.setAttribute('aria-label', `Sao chép mã lịch ${P.shortCode(h.Ma_DL)}`);
    P.mount('[data-copy-hold]', `${P.serviceCode(h.Ma_DL)} <span aria-hidden="true">⧉</span>`);
    $('.booking-hold-branch').textContent = h.Ten_CN ?? bookingContext?.Chi_Nhanh.Ten_CN ?? '';
    const reservations = [
        ...roomRows.map(p => reservation('Lưu trú', [p.Ten_Phong, p.Ten_Loai_Phong].filter(Boolean).join(' · ') || 'Phòng của bé', p.Thu_Cung.map(t => t.Ten_TC).join(', '),
            p.Nhan_Phong_Du_Kien, p.Tra_Phong_Du_Kien, p.Don_Gia_Khi_Dat, roomIcon)),
        ...serviceRows.map(p => reservation('Grooming', p.Ten_DV ?? 'Chăm sóc', p.Ten_TC,
            p.Bat_Dau_Du_Kien, p.Ket_Thuc_Du_Kien, p.Don_Gia_Khi_Dat, groomingIcon))
    ];
    P.mount('#booking-payment-detail', `<section class="booking-payment-card booking-reservations">
        <div class="booking-reservation-heading"><h3>Phòng và suất chăm sóc (${reservations.length})</h3>
            ${petNames.length ? `<span>Bé: ${esc(petNames.join(', '))}</span>` : ''}
        </div>
        ${reservations.length ? `<ul>${reservations.join('')}</ul>` : '<p class="hint">Chi tiết suất chăm sóc đang được cập nhật.</p>'}
        ${activeHold.Thanh_Toan?.some(t => t.Trang_Thai === 'Thanh Toán Muộn') ? '<p role="alert">Thanh toán thử đến muộn; lượt giữ cũ không được khôi phục.</p>' : ''}
        ${activeHold.Thanh_Toan?.[0]?.Trang_Thai === 'Thất Bại' ? '<p role="alert">Thanh toán chưa thành công. Bạn có thể thử lại trong thời gian giữ chỗ.</p>' : ''}
    </section>`);
    const afterDiscount = Number(h.Tong_Tien) - Number(h.Giam_Gia ?? 0);
    P.mount('.booking-payment-amounts', h.Tong_Tien ? [
        paymentRow('Tổng cộng dịch vụ', formatBookingMoney(h.Tong_Tien)),
        h.Ma_Voucher ? paymentRow(`Ưu đãi ${h.Ma_Voucher}`, `−${formatBookingMoney(h.Giam_Gia)}`) + paymentRow('Sau giảm', formatBookingMoney(afterDiscount.toFixed(2))) : '',
        paymentRow('Đã đặt cọc', received),
        paymentRow('Còn lại tại quầy', closed || ended ? 'Không thu thêm' : formatBookingMoney(activeHold.Con_Lai), 'booking-payment-balance')
    ].join('') : '');
    const banner = $('.booking-paid-banner');
    banner.hidden = !paid || closed;
    banner.querySelector('p').textContent = `Đã ghi nhận tiền cọc ${received}.${pendingApproval ? ' Lịch đặt đang chờ chi nhánh xác nhận.' : ''}`;
    banner.querySelector('.booking-paid-status').textContent = status;
    $('.booking-voucher-group').hidden = !demo;
    $('#booking-demo-pay').hidden = !demo;
    $('#booking-expired-note').hidden = !ended;
    const rate = afterDiscount > 0 ? Math.round(100 * Number(h.Tien_Coc_Yeu_Cau) / afterDiscount) : 0;
    P.mount('.booking-required-deposit', paymentRow(`Cần đặt cọc ngay${rate > 0 ? ` (${rate}%)` : ''}`, deposit));
    const depositAmount = Number(h.Tien_Coc_Yeu_Cau || 0);
    const remainingSec = Math.max(0, Number(h.Giay_Con_Lai ?? 0) - Math.floor((performance.now() - holdReceivedAt) / 1000));
    const hasValidQr = typeof activeHold.qr === 'string' && /^data:image\/(?:svg\+xml|png);base64,[A-Za-z0-9+/=]+$/.test(activeHold.qr);
    const canShowQr = awaitingDeposit && depositAmount > 0 && remainingSec > 0 && hasValidQr;
    const qrBox = $('#booking-qr-box');
    if (qrBox) {
        qrBox.hidden = !canShowQr;
        if (canShowQr) {
            $('#booking-qr-title').textContent = `Thanh toán chuyển khoản QR · ${h.Ma_DL}`;
            P.mount('#booking-qr-meta', `
                <p>Mã lịch đặt: <strong>${esc(h.Ma_DL)}</strong></p>
                <p>Số tiền đặt cọc: <strong>${esc(formatBookingMoney(h.Tien_Coc_Yeu_Cau))}</strong></p>
                <p>Nội dung chuyển khoản: <strong>${esc('PAWNEST DAT COC ' + h.Ma_DL)}</strong></p>`);
            P.mount('#booking-qr-media', `<img data-booking-qr src="${esc(activeHold.qr)}" alt="Mã QR đặt cọc lịch ${esc(h.Ma_DL)}" width="240" height="240">`);
        } else {
            P.mount('#booking-qr-meta', '');
            P.mount('#booking-qr-media', '');
        }
    }
    $('#booking-pay-demo').textContent = `Xác nhận đã thanh toán (${deposit})`;
    $('#booking-pay-demo').disabled = holdBusy || !awaitingDeposit;
    $('#booking-apply-voucher').disabled = holdBusy || !awaitingDeposit;
    $('#booking-hold-cancel').hidden = !awaitingDeposit;
    $('#booking-hold-cancel').disabled = holdBusy;
    $('#booking-rebook').hidden = !ended;
    $('#booking-view-booking').hidden = !paid && !hasServiceStatus;
    $('#booking-view-booking').href = P.url('tai-khoan-chi-tiet-lich-dat', { id: h.Ma_DL });
    $('#booking-new').hidden = !paid && !hasServiceStatus;
    updateBookingClock();
}

function updateBookingClock(){
    if (!activeHold) return;
    const el = $('#booking-countdown');
    el.hidden = activeHold.Trang_Thai_Giu !== 'DANG_GIU' || activeHold.Dat_Lich.Trang_Thai !== 'Chờ Duyệt';
    if (el.hidden) return;
    const remaining = Math.max(0, Number(activeHold.Dat_Lich.Giay_Con_Lai ?? 0) - Math.floor((performance.now() - holdReceivedAt) / 1000));
    const time = [Math.floor(remaining / 60), remaining % 60].map(n => String(n).padStart(2, '0')).join(':');
    el.querySelector('.booking-clock-value').textContent = time;
    el.querySelector('.booking-clock-track > span').textContent = remaining > 0
        ? 'Thời gian giữ chỗ còn lại' : 'Đang kiểm tra hiệu lực giữ chỗ…';
    el.style.setProperty('--booking-clock-progress', `${Math.min(100, remaining / 300 * 100)}%`);
    el.setAttribute('data-urgency', remaining <= 30 ? '30' : remaining <= 60 ? '60' : 'normal');
    if (remaining === 0) {
        for (const id of ['#booking-pay-demo', '#booking-apply-voucher', '#booking-hold-cancel']) $(id).disabled = true;
        const qrBox = $('#booking-qr-box');
        if (qrBox && !qrBox.hidden) {
            qrBox.hidden = true;
            P.mount('#booking-qr-media', '');
        }
    }
}
async function pollBookingHold(){
    if(!activeHold||holdBusy)return;holdBusy=true;
    $('#booking-refresh-hold').disabled=true;
    try{const {data}=await P.api('api/dat-lich.php?action=trang-thai-dat-coc',{method:'POST',body:{ma_dl:activeHold.Dat_Lich.Ma_DL}});showBookingHold(data);$('#booking-payment-error').textContent='';}
    catch(error){
        if(error.status===401){openBookingAuth('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');}
        else if(error.status===404||error.status===403){activeHold=null;notify(error.message);history.replaceState(null,'',P.url('dat-lich'));renderBookingSummary();}
        else $('#booking-payment-error').textContent=error.message;
    }
    finally{holdBusy=false;renderBookingHold();}
}
async function changeBookingHold(action,extra={}){
    if(!activeHold||holdBusy)return;holdBusy=true;renderBookingHold();
    try{const {data}=await P.api('api/dat-lich.php?action='+action,{method:'POST',body:{ma_dl:activeHold.Dat_Lich.Ma_DL,...extra}});showBookingHold(data);$('#booking-payment-error').textContent='';}
    catch(error){if(error.status===401)openBookingAuth('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');else $('#booking-payment-error').textContent=error.message;}
    finally{holdBusy=false;renderBookingHold();}
}
$('#booking-payment').addEventListener('click',event=>{const button=event.target.closest('[data-copy-hold]');if(button)navigator.clipboard.writeText(button.dataset.copyHold).then(()=>notify('Đã sao chép mã lịch.')).catch(()=>notify('Hãy chọn mã lịch để sao chép.'));});
$('#booking-pay-demo').addEventListener('click',()=>{void changeBookingHold('mo-phong-dat-coc',{kich_ban:$('#booking-payment-scenario').value});});
$('#booking-apply-voucher').addEventListener('click',async()=>{
    if(!activeHold||holdBusy||activeHold.Trang_Thai_Giu!=='DANG_GIU'||activeHold.Dat_Lich.Trang_Thai!=='Chờ Duyệt')return;
    const input=$('#booking-voucher');
    if(!input.value.trim()){
        $('#booking-payment-error').textContent='Nhập mã ưu đãi để áp dụng.';
        input.focus();
        return;
    }
    holdBusy=true;renderBookingHold();
    try{await P.api('api/dich-vu-dat-lich.php?action=ap-dung-voucher',{method:'POST',body:{ma_dl:activeHold.Dat_Lich.Ma_DL,ma_voucher:$('#booking-voucher').value.trim()}});holdBusy=false;await pollBookingHold();}
    catch(error){if(error.status===401)openBookingAuth('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');else $('#booking-payment-error').textContent=error.message;}
    finally{holdBusy=false;renderBookingHold();}
});
$('#booking-hold-cancel').addEventListener('click', () => {
    if (holdBusy || activeHold?.Trang_Thai_Giu !== 'DANG_GIU') return;
    if (confirm('Bạn muốn hủy lượt giữ chỗ chưa đặt cọc này?')) void changeBookingHold('huy-giu-cho');
});
$('#booking-rebook').addEventListener('click',()=>{if(!booking.ma_thu_cung.length){location.assign(P.url('dat-lich'));return;}activeHold=null;rebookRequested=true;history.replaceState(null,'',P.url('dat-lich'));try{sessionStorage.removeItem('pawnest-booking-hold');}catch{}groomingQuote=null;stayQuote=null;groomingAccepted=false;stayAccepted=false;renderBookingHold();renderBookingSummary();if(booking.hinh_thuc==='spa')void previewGrooming();else void requestStay(true);});
$('#booking-new').addEventListener('click',()=>location.assign(P.url('dat-lich')));

setInterval(updateBookingClock,1000);
setInterval(()=>{
    if (document.hidden || !activeHold) return;
    const {Trang_Thai_Giu, Dat_Lich} = activeHold;
    if (Trang_Thai_Giu === 'DANG_KIEM_TRA' ||
        (Dat_Lich.Trang_Thai === 'Chờ Duyệt' && ['DANG_GIU', 'DA_DAT_COC'].includes(Trang_Thai_Giu))) void pollBookingHold();
},15000);
$('#booking-refresh-hold').addEventListener('click',()=>{void pollBookingHold();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&activeHold)void pollBookingHold();});

// Booking-only adapters: keep the existing ISO API/room/price contracts unchanged.
P.dateFields($('#stay-section'));
P.dateFields($('#grooming-section'));
function bookingToday(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:groomingPolicy.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));return `${p.year}-${p.month}-${p.day}`;}
function isStayTimeValid(value){return /^(?:(?:0[89]|1\d):[0-5]\d|20:00)$/.test(value);}
function clampStayTime(value){if(isStayTimeValid(value))return value;return value&&value>'20:00'?'20:00':'08:00';}
function defaultStayRange(){
    const now=new Date(Date.now()+3600000);
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:groomingPolicy.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(now).map(x=>[x.type,x.value]));
    let day=`${p.year}-${p.month}-${p.day}`;
    let total=Number(p.hour)*60+Number(p.minute);
    total=Math.ceil(total/30)*30;
    if(total<480){total=480;}
    else if(total>1200){day=new Date(Date.parse(day+'T00:00:00Z')+86400000).toISOString().slice(0,10);total=480;}
    const hh=String(Math.floor(total/60)).padStart(2,'0'),mm=String(total%60).padStart(2,'0');
    const nextDay=new Date(Date.parse(day+'T00:00:00Z')+86400000).toISOString().slice(0,10);
    return {start:`${day}T${hh}:${mm}`,end:`${nextDay}T${hh}:${mm}`};
}
function syncStayDateFields(){
    if(!$('#stay-start').value||!$('#stay-end').value){
        const def=defaultStayRange();
        if(!$('#stay-start').value)$('#stay-start').value=def.start;
        if(!$('#stay-end').value)$('#stay-end').value=def.end;
    }
    for(const side of ['start','end']){
        const [day='',rawTime='']=$('#stay-'+side).value.split('T');
        if(day){
            const time=clampStayTime(rawTime);
            if(time!==rawTime)$('#stay-'+side).value=`${day}T${time}`;
            const field=$('#stay-'+side+'-date');field.value=day;field.dispatchEvent(new Event('input'));
            const input=$('#stay-'+side+'-time');input.value=time;
            if(input.nextElementSibling?.matches('select'))input.nextElementSibling.value=time;
        }
    }
    $('#stay-start-date').min=bookingToday();$('#stay-end-date').min=$('#stay-start-date').value||bookingToday();
}
for(const side of ['start','end']){
    const day=$('#stay-'+side+'-date'),clock=$('#stay-'+side+'-time'),field=$('#stay-'+side);
    const pick=document.createElement('select');
    pick.setAttribute('aria-label',side==='start'?'Chọn giờ nhận phòng':'Chọn giờ trả phòng');
    pick.innerHTML='<option value="">Giờ</option>'+Array.from($('#stay-clock').options,o=>`<option>${esc(o.value)}</option>`).join('');
    const wrapper=document.createElement('span');wrapper.className='vn-clock';
    clock.before(wrapper);wrapper.append(clock,pick);
    pick.addEventListener('change',()=>{if(pick.value){clock.value=pick.value;sync();}});
    new MutationObserver(()=>{pick.disabled=clock.disabled;}).observe(clock,{attributes:true,attributeFilter:['disabled']});
    const sync=()=>{
        const value=clock.value.trim().replace(/^(\d{1,2})(\d{2})$/,'$1:$2').replace(/^(\d):/,'0$1:');
        const valid=isStayTimeValid(value);
        if(valid)clock.value=value;
        pick.value=valid?value:'';
        const next=day.value&&valid?day.value+'T'+value:'';
        if(next!==field.value){
            field.value=next;
            field.dispatchEvent(new Event('change'));
        }
        if(clock.value&&!valid)$('#stay-error').textContent='Giờ nhận và trả phòng chỉ hỗ trợ từ 08:00 đến 20:00.';
    };
    clock.addEventListener('input',()=>{
        if(clock.value.length===5||/^\d{4}$/.test(clock.value))sync();
        else if(field.value){field.value='';field.dispatchEvent(new Event('change'));}
    });
    clock.addEventListener('change',sync);
    day.addEventListener('change',sync);
}
document.addEventListener('pawnest:booking-context',()=>{syncStayDateFields();for(const id of ['#grooming-day','#combined-day'])$(id).dispatchEvent(new Event('input'));$('#grooming-day').min=bookingToday();});
function bookingDayBody(combined){return combined?combinedBody():{ma_thu_cung:groomingContext.Thu_Cung.map(p=>p.Ma_TC),ma_cn:groomingBranch,hinh_thuc:'spa',lua_chon:groomingContext.Thu_Cung.map(p=>({ma_tc:p.Ma_TC,ma_dv:[...(groomingSelections[p.Ma_TC]??[])]}))};}
function bookingDaySignature(combined){if(!groomingContext||combined&&!stayContext)return '';try{const body=bookingDayBody(combined);delete body.ngay_grooming;return JSON.stringify(body);}catch{return '';}}

const bookingMonths = new Map();

function saveCalendarCheck(combined, day, data) {
    const signature = bookingDaySignature(combined);
    if (!signature || !day) return;
    const slots = data.Khung_Gio ?? [];
    const availableCount = slots.filter(slot => slot.Ket_Qua === 'FEASIBLE').length;
    const unknown = data.Chua_Ket_Luan || slots.some(slot => ['CAPACITY_UNKNOWN','SEARCH_LIMIT'].includes(slot.Ket_Qua));
    for (const [key, entry] of bookingDayCache) {
        if (entry.expires <= Date.now()) bookingDayCache.delete(key);
    }
    const limited = !unknown && availableCount > 0 && availableCount <= 3;
    bookingDayCache.set(signature + '|' + day, {
        state: limited ? 'limited' : availableCount ? 'available' : unknown ? 'unknown' : 'full',
        label: limited ? 'Ít khung giờ' : availableCount ? 'Còn chỗ' : unknown ? 'Chưa xác minh' : 'Hết chỗ',
        expires: Date.now() + 30000
    });
    renderBookingDays(combined);
}

function renderBookingDays(combined, anchor = '') {
    const selector = combined ? '#combined-days' : '#grooming-days';
    const container = $(selector);
    const field = $(combined ? '#combined-day' : '#grooming-day');
    const manual = combined ? manualCombined() : manualGrooming();
    container.hidden = !manual;
    if (!manual || !groomingContext || (combined && !stayContext)) return;

    const today = bookingToday();
    const min = combined ? $('#stay-start').value.slice(0, 10) : today;
    const max = combined ? $('#stay-end').value.slice(0, 10)
        : new Date(Date.parse(today) + 30 * 86400000).toISOString().slice(0, 10);
    if (!min || !max || min > max) {
        container.replaceChildren();
        return;
    }
    field.min = min;
    field.max = max;
    let month = (anchor || bookingMonths.get(combined) || field.value || min).slice(0, 7);
    if (month < min.slice(0, 7) || month > max.slice(0, 7)) month = min.slice(0, 7);
    bookingMonths.set(combined, month);
    const first = new Date(month + '-01T00:00:00Z');
    const previous = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() - 1, 1)).toISOString().slice(0, 10);
    const next = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
    const heading = new Intl.DateTimeFormat('vi', { month:'long', year:'numeric', timeZone:'UTC' }).format(first);
    const total = (Date.parse(next) - first.getTime()) / 86400000;
    const signature = bookingDaySignature(combined);
    const focus = container.contains(document.activeElement) ? document.activeElement.dataset.bookingDay : null;
    const dates = [];
    for (let offset = 0; offset < total; offset++) {
        const day = new Date(first.getTime() + offset * 86400000).toISOString().slice(0, 10);
        const found = bookingDayCache.get(signature + '|' + day);
        const state = found?.expires > Date.now() ? found : {state:'unknown',label:'Chưa kiểm tra'};
        const inactive = day < min || day > max;
        const label = inactive ? '' : state.label;
        dates.push(`<button type="button" data-booking-day="${day}" data-availability="${inactive ? 'inactive' : state.state}"
            aria-pressed="${!inactive && field.value === day}" aria-label="${esc(label ? day + ' · ' + label : day)}"
            ${inactive || state.state === 'full' ? 'disabled' : ''}>${Number(day.slice(8))}${label ? `<small>${esc(label)}</small>` : ''}</button>`);
    }
    const arrow = (iso,label,disabled) => '<button type="button" data-day-page="'+iso+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+(iso===previous?'‹':'›')+'</button>';
    const headings = ['T2','T3','T4','T5','T6','T7','CN'].map(day=>'<span>'+day+'</span>').join('');
    P.mount(selector,'<div class="booking-calendar"><div class="booking-calendar-heading">'+arrow(previous,'Tháng trước',previous.slice(0,7)<min.slice(0,7))+'<strong aria-live="polite">'+esc(heading)+'</strong>'+arrow(next,'Tháng sau',next.slice(0,7)>max.slice(0,7))+'</div><div class="booking-calendar-grid">'+headings+'<span aria-hidden="true"></span>'.repeat((first.getUTCDay()+6)%7)+dates.join('')+'</div><p class="hint">Chọn ngày để kiểm tra. Ít khung giờ nghĩa là còn tối đa 3 mốc khả dụng.</p></div>');
    if (focus) container.querySelector('[data-booking-day="'+focus+'"]:not(:disabled)')?.focus({preventScroll:true});
}

for (const combined of [true, false]) {
    const container = $(combined ? '#combined-days' : '#grooming-days');
    document.querySelectorAll('[name='+(combined?'combined-scheduling':'grooming-scheduling')+']')
        .forEach(r=>r.addEventListener('change',()=>renderBookingDays(combined)));
    container.addEventListener('click', event => {
        const page = event.target.closest('[data-day-page]');
        if (page) {
            renderBookingDays(combined, page.dataset.dayPage);
            container.querySelector('[data-booking-day]:not(:disabled)')?.focus({preventScroll:true});
            return;
        }
        const button = event.target.closest('[data-booking-day]:not(:disabled)');
        if (!button) return;
        const field = $(combined ? '#combined-day' : '#grooming-day');
        field.value = button.dataset.bookingDay;
        field.dispatchEvent(new Event('change'));
        renderBookingDays(combined);
    });
}
