'use strict';

// Only VT02 reads these projections. StaffDemo remains the single source of fixtures.
const billingRoute = 'le-tan-tong-quan';
const paymentSimulationLabel = 'Mô phỏng – Không thu tiền thật';
const paymentUnavailable = 'Chưa có API xác nhận thanh toán và phát hành hóa đơn. Không thể ghi nhận giao dịch.';
const canSimulatePayment = () => source.admin?.preview === true && source.role === 'VT02' && !!leTanBranch;
let bookingId = '';
let bookingChoice = 'no';
let bookingQuery = '';
const bookingById = id => leTanAppointments().find(x => x.id === id);
const selectedBooking = () => {
    const x = bookingById(bookingId);
    return x && bookingCanLink(x) ? x : null;
};
const finalized = b => b.status === 'Đã Phát Hành' || ['Đã quyết toán demo','Đã thu demo'].includes(b.status);
const canOpenReceipt = b => finalized(b) && b.remaining === 0;
const billUrl = (route, params = {}) => leTanLink(route, {tab:null, bill:null, q:null, id:null, ...params});

function bookingCanLink(x) {
    if (!x || x.branchCode !== leTanBranch || !['Đang Thực Hiện','Hoàn Thành'].includes(x.status)) return false;
    const bill = x.invoice || x.billingDraft;
    if (bill && (bill.appointment !== x.id || bill.branchCode !== leTanBranch)) return false;
    if (bill && finalized(bill)) return true;
    const quote = leTanServiceQuote(x);
    return quote.valid && !quote.pending && (StaffDemo.complete(x) || x.status === 'Hoàn Thành');
}

function serviceInvoiceReady(x) {
    const bill = x?.invoice || x?.billingDraft;
    return bookingCanLink(x) && (!bill || !finalized(bill));
}

function bookingInvoiceStatus(x) {
    const bill = x.invoice || x.billingDraft;
    return bill ? (finalized(bill) ? 'Đã chốt' : 'Chưa chốt') : 'Chưa có hóa đơn';
}

let bookingFilter = '';
let category = '';
let productQuery = '';
let tendered = '';
let transfer = false;

function posIcon(key) {
    const paths = {
        calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
        bag:'M4 7h16l1 14H3zM8 10V6a4 4 0 018 0v4',
        receipt:'M5 22V2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2zM9 9h6m-6 5h6',
        box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M8 5l9 4',
        search:'M17 10a7 7 0 11-14 0 7 7 0 0114 0zm-2 5 6 6',
        bell:'M4 17h16l-2-4V9a6 6 0 00-12 0v4zM10 20q2 3 4 0',
        home:'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7',
        user:'M16 8a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 6 0 0116 0',
        history:'M3 11a9 9 0 119 10 9 9 0 01-8-5M3 4v7h6m3-4v6l4 2',
        cash:'M2 5h20v14H2zM15 12a3 3 0 11-6 0 3 3 0 016 0zM5 12h1m12 0h1',
        bank:'M2 9l10-6 10 6zM3 21h18M6 12v6m6-6v6m6-6v6'
    };
    return `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`;
}

function setupCounter() {
    document.body.classList.add('counter-page');
    document.querySelectorAll('.staff-nav-icon').forEach((el,i)=>{
        const link = el.closest('a');
        link.title = el.nextElementSibling.textContent.trim();
        link.setAttribute('aria-label',link.title);
        el.innerHTML = posIcon(['calendar','home','receipt','bag','user','history'][i]);
    });
    const account = document.querySelector('.staff-account');
    account.insertAdjacentHTML('afterbegin',`<button class="counter-bell" aria-label="Thông báo">${posIcon('bell')}</button>`);
    account.querySelector('.counter-bell').onclick = () => {
        const count = branchBills().filter(b=>!finalized(b) && b.remaining>0).length;
        modal(`<h2>Thông báo</h2><p>${count} hóa đơn còn phải thu tại ${esc(leTanBranchName)}.</p><p><small>${paymentSimulationLabel}</small></p>
            <a href="${billUrl(billingRoute)}">Xem hóa đơn</a>`);
    };
}

function bookingDetails(x) {
    const b = serviceBill(x);
    return `<div class="counter-booking">
        <div class="counter-row"><strong>${esc(x.id)} · ${esc(leTanCustomer(x.customerId)?.name)} · ${esc(leTanPet(x.petId)?.name)}</strong>
        <button data-action="pos-change-booking">Thay đổi lịch</button></div>
        ${esc(x.details.map(d=>d.name).join(', '))} · ${esc(x.date)} ${esc(x.time)}
        <small>${esc(x.status)} · ${bookingInvoiceStatus(x)} · Đã cọc ${leTanMoney(b.deposit)}</small>
        ${finalized(b)?'Phiếu mới chỉ tính sản phẩm, không liên kết lại lịch đã chốt.':''}</div>`;
}

function bookingSearchResults() {
    const query = bookingQuery.trim().toLocaleLowerCase('vi');
    const rows = [];
    for (const x of leTanAppointments().filter(bookingCanLink)) {
        const customer = leTanCustomer(x.customerId);
        const pet = leTanPet(x.petId);
        const services = x.details.map(d=>d.name).join(', ');
        if (![x.id,customer?.name,customer?.phone,pet?.name,x.service,services].join(' ').toLocaleLowerCase('vi').includes(query)) continue;
        const b = serviceBill(x);
        const paid = b.total - b.remaining;
        if (finalized(b) || b.remaining<=0 || (bookingFilter==='today' && x.date!==leTanTimestamp().slice(0,10))
            || (bookingFilter==='partial' && !paid) || (bookingFilter==='unpaid' && paid)) continue;
        rows.push(`<article class="counter-booking">
            <div class="counter-row"><strong>${esc(x.id)} · ${esc(customer?.name)} · ${esc(pet?.name)}</strong>
            <small>${paid?'Thanh toán một phần':'Chưa thanh toán'}</small></div>
            ${esc(services)} · ${esc(x.date)} ${esc(x.time)}
            <small>Tổng ${leTanMoney(b.total)} · Đã trả ${leTanMoney(paid)}</small>
            <div class="counter-row"><b>Còn thu ${leTanMoney(b.remaining)}</b>
            <button data-select-booking="${esc(x.id)}">Chọn lịch</button></div></article>`);
    }
    return rows.join('') || '<p>Không tìm thấy lịch còn công nợ phù hợp.</p>';
}

function productTiles(products) {
    return products.filter(p=>(!category || category===p.category) &&
        (p.name+' '+p.sku).toLowerCase().includes(productQuery.trim().toLowerCase())).map(p=>{
        const left = p.stock - (leTanCart.find(l=>l.sku===p.sku)?.qty || 0);
        const image = p.name.includes('Royal Canin Indoor')
            ? `<img src="tainguyen/images/products/food-cat.jpg" alt="${esc(p.name)}">`
            : `<span title="Chưa có ảnh sản phẩm">${posIcon('box')}</span>`;
        return `<article><div class="counter-art">${image}</div>
            <small>${esc(p.sku)} · Còn ${Math.max(left,0)}</small>
            <strong>${esc(p.name)}</strong>
            <div class="counter-row"><b>${leTanMoney(p.price)}</b>
                <button aria-label="Thêm ${esc(p.name)}" data-action="pos-add" data-sku="${esc(p.sku)}" ${left>0?'':'disabled'}>+</button>
            </div></article>`;
    }).join('') || '<p>Không có sản phẩm phù hợp.</p>';
}

function serviceBill(x) {
    const existing = x.invoice || x.billingDraft;
    if (existing) {
        if (finalized(existing)) return existing;
        // Dòng demo không có mã chi tiết. Đối chiếu từng dòng một lần, giữ giá đã chốt.
        const unmatched = existing.items.filter(line => !line.sku);
        const missing = [];
        for (const {name,qty,price} of x.details) {
            const index = unmatched.findIndex(line => line.name === name);
            if (index < 0) missing.push({name,qty,price});
            else unmatched.splice(index,1);
        }
        if (!missing.length) return existing;
        const extra = missing.reduce((sum,line)=>sum+line.qty*line.price,0);
        return {...existing,items:[...existing.items,...missing],subtotal:existing.subtotal+extra,
            total:existing.total+extra,remaining:existing.remaining+extra};
    }
    const q = leTanServiceQuote(x);
    return {
        id:'HD-' + x.id, appointment:x.id, branchCode:leTanBranch, branchName:leTanBranchName,
        customerId:x.customerId, customerName:leTanCustomer(x.customerId)?.name,
        items:x.details.map(({name,qty,price}) => ({name,qty,price})),
        fees:q.approved, subtotal:x.amount, discount:q.discount, total:q.total,
        deposit:x.depositPaid, prepaid:x.prepaid || 0, remaining:q.due, collected:0,
        status:'Nháp', transactions:[]
    };
}

function branchBills() {
    return [...leTanAppointments().filter(x => x.invoice || x.billingDraft || StaffDemo.complete(x)).map(serviceBill),
        ...leTanState.posReceipts.filter(b => b.branchCode === leTanBranch)];
}

function availableProducts() {
    const used = new Map();
    for (const b of branchBills()) {
        for (const line of b.items) {
            if (line.sku) used.set(line.sku, (used.get(line.sku) || 0) + line.qty);
        }
    }
    return leTanState.posProducts.filter(p => p.branchCode === leTanBranch)
        .map(p => ({...p, stock:Math.max(0, Math.floor(p.stock - (used.get(p.sku) || 0)))}));
}

function billInfo(b) {
    const x = bookingById(b.appointment || b.reference);
    const c = leTanCustomer(b.customerId || x?.customerId);
    let payment = 'Chưa xác nhận qua API';
    if (canOpenReceipt(b)) payment = 'Đã quyết toán (mẫu)';
    else if (canSimulatePayment()) payment = b.transactions?.length ? 'Đã thu một phần (mẫu)' : 'Chờ thanh toán mô phỏng';
    return {x, phone:c?.phone || '—', pet:leTanPet(x?.petId)?.name || '—',
        name:b.customerName || c?.name || 'Khách tại quầy', payment};
}

function transactionLines(b) {
    return (b.transactions || []).map(t => leTanCostLine(t.date + ' · ' + t.method + ' · ' + t.status,t.amount)).join('');
}

function billItemTable(items, receipt = false) {
    return `<table class="bill-items">
        <thead><tr><th scope="col">${receipt ? 'Tên' : 'Khoản thu'}</th><th scope="col">SL</th><th scope="col">${receipt ? 'Giá' : 'Đơn giá'}</th><th scope="col">${receipt ? 'Tổng' : 'Thành tiền'}</th></tr></thead>
        <tbody>${items.map(({name, sku, qty, price}) => `<tr>
            <td>${esc(name)}${sku && !receipt ? `<small>${esc(sku)}</small>` : ''}</td>
            <td>${esc(qty)}</td><td>${leTanMoney(price, !receipt)}</td><td>${leTanMoney(qty * price, !receipt)}</td>
        </tr>`).join('')}</tbody>
    </table>`;
}

function renderBilling() {
    const params = new URLSearchParams(location.search);
    const history = params.get('tab') === 'history';
    const filter = params.get('q') || '';
    const priority = bill => finalized(bill) ? 2 : Number(bill.remaining<=0);
    const bills = branchBills().filter(b => {
        const {x,name,phone,pet} = billInfo(b);
        return (!history || b.transactions?.length || finalized(b))
            && [b.id,x?.id,phone,pet,name].join(' ').toLowerCase().includes(filter.trim().toLowerCase());
    }).sort((a,b) => history ? (b.date||'').localeCompare(a.date||'') :
        priority(a)-priority(b) || b.remaining-a.remaining);
    const rows = bills.map(b => {
        const {x,name,phone,pet,payment} = billInfo(b);
        const services = b.items.filter(l=>!l.sku).map(l=>l.name).join(', ');
        const detail = `<button type="button" class="staff-button staff-button-light" data-detail="${esc(b.id)}">Chi tiết</button>`;
        const actions = canOpenReceipt(b)
            ? StaffTable.actions(`<button type="button" class="staff-button staff-button-primary" data-receipt="${esc(b.id)}" aria-label="Xem hóa đơn mẫu">Hóa đơn</button>`, detail)
            : StaffTable.actions(detail);
        return `<tr><td><strong>${StaffTable.code(b.id)}</strong><small>${x ? `<a class="staff-table-link" href="${billUrl('le-tan-chi-tiet-lich-dat',{id:x.id})}">${StaffTable.code(x.id)}</a>` : 'Không có lịch'}</small></td>
            <td>${esc(name)}<small>${esc(phone)}</small></td><td>${esc(pet)}<small>${esc(services || 'Bán tại quầy')}</small></td>
            <td>${leTanMoney(b.total)}<small>Cọc ${leTanMoney(b.deposit)}</small></td>
            <td><strong>${leTanMoney(b.remaining)}</strong><small>${payment}</small></td>
            <td>${actions}</td></tr>`;
    });
    return `<section class="staff-card bill-table">
        <div class="bill-table-heading">
            <small>${paymentSimulationLabel}</small>
            ${history ? `<a class="staff-button staff-button-light" href="${billUrl('le-tan-don-hang')}">Đơn hàng sản phẩm →</a>` : ''}
        </div>
        ${canSimulatePayment() ? '' : `<p class="bill-unavailable" role="status">${history ? 'Chưa có API tải hóa đơn đã thanh toán. Danh sách chỉ hiển thị dữ liệu mẫu đã lưu.' : paymentUnavailable}</p>`}
        <form id="bill-filter"><input type="search" aria-label="Tìm hóa đơn" placeholder="Mã hóa đơn, mã lịch, điện thoại hoặc tên thú cưng" value="${esc(filter)}"><button class="staff-button staff-button-primary">Tìm kiếm</button></form>
        ${leTanTable(['Hóa đơn / Lịch','Khách hàng','Thú cưng / Dịch vụ','Tổng / Cọc','Còn thu / Trạng thái','Thao tác'],rows,'Không có hóa đơn phù hợp')}</section>`;
}

function bindBilling(root) {
    const filter = root.querySelector('#bill-filter');
    if (filter) filter.onsubmit = event => {
        event.preventDefault();
        const history = new URLSearchParams(location.search).get('tab') === 'history';
        location.assign(billUrl(billingRoute,{tab:history?'history':null,q:filter.querySelector('input').value.trim() || null}));
    };
    root.querySelectorAll('[data-detail],[data-receipt]').forEach(button => button.onclick = () => {
        const bill = branchBills().find(b => b.id === (button.dataset.detail || button.dataset.receipt));
        if (!bill) return;
        if (button.hasAttribute('data-receipt')) leTanShowReceipt(bill);
        else openBill(bill);
    });
    root.querySelectorAll('[data-select-booking]').forEach(button => button.onclick = () => {
        selectBooking(button.dataset.selectBooking);
        if (!selectedBooking()) return;
        window.history.replaceState(null,'',billUrl('le-tan-pos',{bill:bookingId}));
        renderLeTan();
    });
    root.querySelectorAll('#booking-workflow input[name="booking-choice"]').forEach(input => input.onchange = () => {
        bookingChoice = input.value;
        tendered = '';
        bookingId = '';
        leTanPOSCustomer = '';
        window.history.replaceState(null,'',billUrl('le-tan-pos'));
        renderLeTan();
    });
    root.querySelectorAll('[data-action="pos-change-booking"]').forEach(button => button.onclick = () => {
        bookingId = '';
        bookingChoice = 'yes';
        tendered = '';
        leTanPOSCustomer = '';
        window.history.replaceState(null,'',billUrl('le-tan-pos'));
        renderLeTan();
    });
    const searchBooking = root.querySelector('#booking-search');
    if (searchBooking) searchBooking.oninput = () => {
        bookingQuery = searchBooking.value;
        const caret = searchBooking.selectionStart;
        renderLeTan();
        const next = root.querySelector('#booking-search');
        if (next) { next.focus(); next.setSelectionRange(caret,caret); }
    };
}

function selectBooking(id) {
    const x = bookingById(id);
    if (id && (!bookingCanLink(x) || (!finalized(serviceBill(x)) && serviceBill(x).remaining<=0))) return notify('Lịch không còn đủ điều kiện.');
    bookingId = id;
    bookingChoice = id ? 'yes' : 'no';
    leTanPOSCustomer = x?.customerId || '';
    if (!id) bookingQuery = '';
}

function counterLink(x) {
    return bookingCanLink(x) && (finalized(serviceBill(x)) || serviceBill(x).remaining>0) ? `<a class="staff-button staff-button-light" href="${billUrl('le-tan-pos',{bill:x.id})}">Thêm sản phẩm</a>` : '';
}

function bookingSelector() {
    return `<div class="counter-tools">
        <label>${posIcon('search')}<input type="search" id="booking-search" aria-label="Mã lịch, khách, điện thoại hoặc thú cưng" placeholder="Mã lịch, tên khách, SĐT, thú cưng" value="${esc(bookingQuery)}"></label>
        <select id="booking-filter" aria-label="Lọc lịch">${[['','Tất cả lịch còn công nợ'],['unpaid','Chưa thanh toán'],['partial','Thanh toán một phần'],['today','Hôm nay']]
            .map(([key,label])=>`<option value="${key}" ${key===bookingFilter?'selected':''}>${label}</option>`).join('')}</select>
        </div><div id="booking-results">${bookingSearchResults()}</div>`;
}

function cartTotals(q,b,due,products) {
    const lines = b?.items || [];
    const services = lines.filter(l=>!l.sku);
    const goods = lines.filter(l=>l.sku);
    const row = (l,editable=false) => {
        const control = (action,label,text,disabled=false)=>`<button data-action="pos-${action}" data-sku="${esc(l.sku)}" aria-label="${label}" ${disabled?'disabled':''}>${text}</button>`;
        return `<div class="counter-row counter-line">
            <div>${esc(l.name)}<small>${l.qty} × ${leTanMoney(l.price)}</small></div>
            ${editable?`<div class="counter-qty">${control('qty-down','Giảm','−',l.qty===1)}${l.qty}${control('qty-up','Tăng','+',l.qty>=products.find(p=>p.sku===l.sku)?.stock)}</div>`:''}
            <strong>${leTanMoney(l.price*l.qty)}</strong>${editable?control('remove','Xóa','×'):''}</div>`;
    };
    const cost = (label,value)=>`<div class="counter-row"><span>${label}</span><span>${leTanMoney(value)}</span></div>`;
    const fees = b?.fees || [];
    const ready = q.valid && (bookingChoice==='no'||selectedBooking());
    return `${services.length?`<h3>Dịch vụ</h3>${services.map(l=>row(l)).join('')}`:''}
        <h3>Sản phẩm</h3>${goods.map(l=>row(l)).join('')}${leTanCart.map(l=>row(l,true)).join('')}
        ${goods.length || leTanCart.length?'':'<small>Chưa có sản phẩm trong giỏ.</small>'}
        <h3>Điều chỉnh</h3>${fees.map(f=>cost(esc(f.type),f.amount)).join('')}${voucherField()}
        <div class="counter-total">
            ${cost('Tạm tính',(b?.subtotal||0)+q.subtotal)}
            ${cost('Tổng phụ thu',fees.reduce((sum,f)=>sum+f.amount,0))}
            ${cost('Giảm giá',-((b?.discount||0)+q.discount)||0)}
            ${cost('Tiền cọc đã nhận',b?.deposit)}
            ${cost('Đã thanh toán khác',(b?.prepaid||0)+(b?.collected||0))}
            ${b ? cost('Tổng cộng', b.total + q.total) : ''}
            <div class="counter-row"><strong>${b ? 'Còn phải trả' : 'Tổng tiền'}</strong><b>${leTanMoney(due)}</b></div>
        </div>
        <h3>Phương thức thanh toán</h3>
        <div class="counter-switch">
            <label><input type="radio" name="payment" value="cash" ${transfer?'':'checked'}>${posIcon('cash')}Tiền mặt</label>
            <label><input type="radio" name="payment" value="bank" ${transfer?'checked':''}>${posIcon('bank')}Chuyển khoản</label>
        </div>
        ${transfer?'<p>Chưa có xác nhận từ ngân hàng.</p>':
            `<label class="counter-row">Tiền khách đưa<input type="number" inputmode="numeric" id="counter-cash" min="0" placeholder="0 ₫" value="${esc(tendered)}"></label>
            <output class="counter-row" data-due="${due}"></output>`}
        <small>${paymentSimulationLabel}</small>
        ${canSimulatePayment() ? '' : `<p class="bill-unavailable" id="pos-payment-unavailable" role="status">${paymentUnavailable}</p>`}
        <div class="counter-actions"><button id="counter-save" ${ready?'':'disabled'}>Lưu tạm</button>
        ${canSimulatePayment()
            ? `<button type="button" id="counter-pay" ${ready && !transfer ? '' : 'disabled'}>Thanh toán mô phỏng</button>`
            : '<button type="button" disabled aria-describedby="pos-payment-unavailable">Thanh toán</button>'}</div>`;
}

const counterKey = () => 'pawnest:pos:'+leTanBranch+':'+(source.user?.Ma_TK || document.querySelector('.account-identity')?.textContent);
function restoreCounter(requestedId='') {
    try {
        const saved = JSON.parse(sessionStorage.getItem(counterKey()));
        if (!saved || (requestedId && requestedId!==saved.bookingId)) return;
        const x = bookingById(saved.bookingId);
        if (saved.bookingId && (!bookingCanLink(x) || finalized(serviceBill(x))!==saved.closed || (!saved.closed && serviceBill(x).remaining<=0))) {
            notify('Lịch đã thay đổi. Hãy kiểm tra lại hóa đơn.');
            return;
        }
        selectBooking(saved.bookingId);
        leTanPOSCustomer = saved.customer;
        leTanVoucher = saved.voucher;
        const products = availableProducts();
        leTanCart = saved.cart.map(line=>{
            const product = products.find(p=>p.sku===line.sku);
            return {...line,name:product?.name || line.sku};
        });
        if (!leTanPOSQuote().valid) notify('Kiểm tra lại tồn kho và giá trong giỏ đã lưu.');
    } catch { notify('Không đọc được giỏ tạm.'); }
}

function bindCounter(root) {
    const get = selector=>root.querySelector(selector);
    const refresh = () => get('.counter-grid').innerHTML = productTiles(availableProducts());
    get('#pos-search').oninput = e=>{ productQuery=e.target.value; refresh(); };
    get('#pos-category').onchange = e=>{ category=e.target.value; refresh(); };
    const filter = get('#booking-filter');
    if (filter) filter.onchange = ()=>{ bookingFilter=filter.value; renderLeTan(); };
    get('.counter-mobile').onclick = ()=>{root.classList.add('show-panel');get('.counter-close').focus();};
    get('.counter-close').onclick = ()=>{root.classList.remove('show-panel');get('.counter-mobile').focus();};
    const pay = get('#counter-pay');
    if (pay) pay.onclick = checkoutCart;
    get('#counter-save').onclick = ()=>{
        try {
            sessionStorage.setItem(counterKey(),JSON.stringify({bookingId,
                closed:!!bookingId && finalized(serviceBill(selectedBooking())),customer:leTanPOSCustomer,voucher:leTanVoucher,
                cart:leTanCart.map(({name,sku,price,qty})=>({name,sku,price,qty}))}));
            notify('Đã lưu giỏ tạm trong tab này.');
        } catch { notify('Không lưu được giỏ tạm.'); }
    };
    root.querySelectorAll('[name=payment]').forEach(input=>input.onchange=()=>{
        transfer=input.value==='bank';
        renderLeTan();
        get('[name=payment]:checked').focus();
    });
    const cash = get('#counter-cash');
    if (cash) {
        cash.oninput = ()=>{
            tendered=cash.value;
            const output=get('output');
            const change=Number(tendered)-Number(output.dataset.due);
            output.innerHTML=`<span>${tendered && change<0?'Còn thiếu':'Tiền thừa'}</span><strong>${leTanMoney(tendered?Math.abs(change):0)}</strong>`;
        };
        cash.oninput();
    }
}

function checkoutCart() {
    if (!canSimulatePayment() || transfer) return;
    const q = leTanPOSQuote();
    const x = selectedBooking();
    if (!q.valid || (bookingChoice === 'yes' && (!x || x.customerId !== q.customer?.id))) {
        return notify('Kiểm tra lịch, khách hàng và tồn kho.');
    }
    const bill = x && serviceInvoiceReady(x) ? structuredClone(serviceBill(x)) : {
        id:'POS-' + Date.now(), branchCode:leTanBranch, branchName:leTanBranchName,
        customerId:q.customer?.id, customerName:q.customer?.name || 'Khách tại quầy',
        status:'Nháp', items:[], transactions:[], subtotal:0, discount:0, total:0, remaining:0, collected:0
    };
    bill.items.push(...leTanCart.map(({name,sku,qty,price}) => ({name,sku,qty,price})));
    bill.subtotal += q.subtotal;
    bill.discount += q.discount;
    bill.goodsTotal = (bill.goodsTotal || 0) + q.total;
    bill.total += q.total;
    bill.remaining += q.total;
    openBill(bill, true);
}

function openBill(bill, fromCart = false) {
    const {x, name, phone, pet, payment} = billInfo(bill);
    const fees = bill.fees || [];
    const due = bill.remaining;
    const canCollect = canSimulatePayment() && !finalized(bill)
        && Number.isSafeInteger(due) && due >= 0 && (bill.appointment ? serviceInvoiceReady(x) : true);
    modal(`<section class="bill-detail">
        <h2>Chi tiết thanh toán · ${esc(bill.id)}</h2>
        <small>${paymentSimulationLabel}</small>
        <p>${esc(name)} · ${esc(phone)}${x ? ' · ' + esc(pet) : ''}</p>
        ${x ? `<p>Lịch ${esc(x.id)} · ${esc(leTanDateTime(x.date + ' ' + x.time))}</p>` : ''}
        ${billItemTable(bill.items)}
        ${fees.map(fee => leTanCostLine('Phụ thu · ' + fee.type, fee.amount)).join('')}
        ${leTanCostLine('Tổng phụ thu', fees.reduce((sum, fee) => sum + Number(fee.amount), 0))}
        ${leTanCostLine('Giảm giá', -bill.discount)}
        ${leTanCostLine('Tổng cộng', bill.total)}
        ${leTanCostLine('Tiền cọc đã nhận', bill.deposit)}
        ${leTanCostLine('Đã trả ngoài cọc', bill.prepaid)}
        ${transactionLines(bill)}
        ${leTanCostLine('Còn phải thu', bill.remaining, true)}
        <p>Trạng thái: ${esc(payment)}</p>
        ${canOpenReceipt(bill)
            ? `<p>Phương thức: ${esc(bill.payment || '—')}</p>`
            : canCollect ? `<form class="staff-billing-form" id="collect">
                ${due ? `<label>Phương thức<select name="method">${leTanMethods.map(method => `<option>${esc(method)}</option>`).join('')}</select></label>
                <label>Thu lần này<input name="amount" type="number" min="1" max="${due}" value="${due}" inputmode="numeric" required></label>
                <label>Tiền khách đưa<input name="received" type="number" min="0" inputmode="numeric" value="${fromCart ? esc(tendered) : ''}" required></label>
                <output aria-live="polite"></output>` : ''}
                <p role="alert"></p>
                <button class="staff-button staff-button-primary">${due ? 'Ghi nhận thanh toán mô phỏng' : 'Chốt hóa đơn mô phỏng'}</button>
            </form>` : canSimulatePayment() ? '<p>Kiểm tra dịch vụ, phụ thu và số dư trước khi thanh toán.</p>' : `<div class="staff-billing-form">
                <label>Phương thức thanh toán
                    <select>${leTanMethods.map(method => `<option>${esc(method)}</option>`).join('')}</select>
                </label>
                <p class="bill-unavailable" role="status" id="service-payment-unavailable">${paymentUnavailable}</p>
                <button type="button" class="staff-button staff-button-primary" disabled aria-describedby="service-payment-unavailable">Thanh toán</button>
            </div>`}
        <div class="staff-modal-actions">
            ${x && !fromCart ? counterLink(x) : ''}
            ${canOpenReceipt(bill) ? '<button type="button" class="staff-button staff-button-primary" id="open-saved-receipt">Xem hóa đơn mẫu</button>' : ''}
            <button type="button" class="staff-button staff-button-light" data-close-bill>Đóng</button>
        </div>
    </section>`);
    const detail = document.querySelector('.bill-detail');
    detail.querySelector('[data-close-bill]').onclick = closeModal;
    const receipt = detail.querySelector('#open-saved-receipt');
    if (receipt) receipt.onclick = () => leTanShowReceipt(bill);
    const form = detail.querySelector('#collect');
    if (!form) return;
    const {amount, received, method} = form.elements;
    const submit = form.querySelector('button');
    if (due) {
        form.oninput = () => {
            const cash = method.value === leTanMethods[0];
            received.disabled = submit.disabled = !cash;
            const change = received.valueAsNumber - amount.valueAsNumber;
            form.querySelector('output').textContent = cash
                ? (Number.isFinite(change) ? (change < 0 ? 'Còn thiếu ' : 'Tiền thừa ') + leTanMoney(Math.abs(change)) : '')
                : 'Chưa có xác nhận từ ngân hàng.';
        };
        form.oninput();
        if (fromCart) received.focus();
    }
    form.onsubmit = event => {
        event.preventDefault();
        if (!form.isConnected || submit.disabled || !canSimulatePayment()) return;
        const paid = due ? amount.valueAsNumber : 0;
        const cash = due ? received.valueAsNumber : 0;
        if (![paid, cash].every(Number.isSafeInteger) || paid > due || cash < paid || (due && paid < 1)) {
            form.querySelector('[role=alert]').textContent = 'Kiểm tra số tiền thu và tiền khách đưa.';
            return;
        }
        if (fromCart && !leTanPOSQuote().valid) {
            form.querySelector('[role=alert]').textContent = 'Kiểm tra lại giá và tồn kho.';
            return;
        }
        submit.disabled = true;
        if (!saveCollection(bill, paid, cash, fromCart)) submit.disabled = false;
    };
}

function saveCollection(bill, paid, received, fromCart) {
    const x = bookingById(bill.appointment);
    if (!canSimulatePayment() || bill.branchCode !== leTanBranch || finalized(bill)
        || (bill.appointment && !serviceInvoiceReady(x))) return false;
    const date = leTanTimestamp();
    const payment = paid ? leTanMethods[0] : 'Đã trả trước';
    const employeeName = leTanInfo.staffName;
    const next = {...bill, date, payment, employeeName, remaining:bill.remaining - paid,
        collected:bill.collected + paid, transactions:[...(bill.transactions || [])]};
    if (paid) next.transactions.push({date, method:payment, amount:paid, received, employeeName, status:'Thành Công'});
    if (!next.remaining) next.status = 'Đã quyết toán demo';
    if (x) {
        if (next.remaining && !x.invoice) x.billingDraft = next;
        else {
            x.invoice = next;
            delete x.billingDraft;
        }
    } else {
        leTanState.posReceipts = [next, ...leTanState.posReceipts.filter(r => r.id !== bill.id)];
    }
    if (!saveLeTanData()) {
        leTanState = loadLeTanData();
        return false;
    }
    if (fromCart) {
        try { sessionStorage.removeItem(counterKey()); } catch { /* Giỏ hiện tại vẫn được xóa. */ }
        document.querySelector('#staff-app').classList.remove('show-panel');
        tendered = '';
        leTanCart = [];
        leTanVoucher = '';
        selectBooking('');
        window.history.replaceState(null, '', billUrl('le-tan-pos'));
    }
    renderLeTan();
    if (next.remaining) openBill(next);
    else leTanShowReceipt(next);
    return true;
}
