'use strict';

// Only VT02 reads these projections. StaffDemo remains the single source of fixtures.
const billingRoute = 'le-tan-tong-quan';
let bookingId = '';
let bookingChoice = 'no';
let bookingQuery = '';
const bookingById = id => leTanAppointments().find(x => x.id === id);
const selectedBooking = () => {
    const x = bookingById(bookingId);
    return x && bookingCanLink(x) ? x : null;
};
const finalized = b => b.status === 'Đã Phát Hành' || ['Đã quyết toán demo','Đã thu demo'].includes(b.status);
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
    const account = document.querySelector('.staff-context');
    if (account.querySelector('.service-alerts')) return;
    account.insertAdjacentHTML('beforeend',`<button class="counter-bell" aria-label="Thông báo">${posIcon('bell')}</button>`);
    account.querySelector('.counter-bell').onclick = () => {
        const count = branchBills().filter(b=>!finalized(b) && b.remaining>0).length;
        modal(`<h2>Thông báo</h2><p>${count} hóa đơn còn phải thu tại ${esc(leTanBranchName)} (mô phỏng).</p>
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
    return {x, phone:c?.phone || '—', pet:leTanPet(x?.petId)?.name || '—',
        name:b.customerName || c?.name || 'Khách tại quầy',
        payment:finalized(b) && b.remaining===0 ? 'Đã quyết toán' : b.remaining ? 'Chờ Xác Nhận' : 'Chờ chốt'};
}

function transactionLines(b) {
    return (b.transactions || []).map(t => leTanCostLine(t.date + ' · ' + t.method + ' · ' + t.status,t.amount)).join('');
}

function renderBilling() {
    const params = new URLSearchParams(location.search);
    const history = params.get('tab') === 'history';
    const filter = params.get('q') || '';
    const bills = branchBills().filter(b => {
        const {x,name,phone,pet} = billInfo(b);
        return (!history || b.transactions?.length || finalized(b))
            && [b.id,x?.id,phone,pet,name].join(' ').toLowerCase().includes(filter.trim().toLowerCase());
    }).sort((a,b) => history ? (b.date||'').localeCompare(a.date||'') :
        Number(paymentWork(b))-Number(paymentWork(a)) || Number(finalized(a))-Number(finalized(b)) || (a.date||'').localeCompare(b.date||''));
    const rows = bills.map(b => {
        const {x,name,pet,payment} = billInfo(b);
        const services = b.items.filter(l=>!l.sku).map(l=>l.name).join(', ');
        return `<tr><td>${P.tableCode(b.id)}<small>${x ? `<a class="staff-table-link" href="${billUrl('le-tan-chi-tiet-lich-dat',{id:x.id})}">${esc(x.id)}</a>` : 'Không có lịch'}</small></td>
            <td>${esc(name)}</td><td>${esc(pet)}<small>${esc(services || 'Bán tại quầy')}</small></td>
            <td>${leTanMoney(b.total)}${x ? `<small>Cọc ${leTanMoney(b.deposit)}</small>` : ''}</td>
            <td><strong>${leTanMoney(b.remaining)}</strong><small>${payment}</small></td>
            <td><button class="staff-button staff-button-light" data-detail="${esc(b.id)}">Chi tiết</button>
            ${!finalized(b) ? `<button class="staff-button staff-button-primary" data-pay="${esc(b.id)}">${b.remaining?'Thanh toán':'Chốt phiếu'}</button>` : ''}</td></tr>`;
    });
    return `${history ? `<a class="staff-button staff-button-light" href="${billUrl('le-tan-don-hang')}">Đơn hàng sản phẩm →</a>` : ''}
        <section class="staff-card bill-table"><form id="bill-filter"><input type="search" aria-label="Tìm hóa đơn" placeholder="Mã hóa đơn, mã lịch, điện thoại hoặc tên thú cưng" value="${esc(filter)}"><button class="staff-button staff-button-primary">Tìm kiếm</button></form>
        ${leTanTable(['Hóa đơn / Lịch','Khách hàng','Thú cưng / Dịch vụ','Tổng / Cọc','Còn thu / Thanh toán','Thao tác'],rows,'Không có hóa đơn phù hợp')}</section>`;
}

function bindBilling(root) {
    const filter = root.querySelector('#bill-filter');
    if (filter) filter.onsubmit = event => {
        event.preventDefault();
        location.assign(leTanLink(billingRoute,{tab:new URLSearchParams(location.search).get('tab'),q:filter.querySelector('input').value.trim() || null}));
    };
    root.querySelectorAll('[data-detail],[data-pay]').forEach(button => button.onclick = () => {
        const bill = branchBills().find(b => b.id === (button.dataset.detail || button.dataset.pay));
        if (bill) openBill(bill, !!button.dataset.pay);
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
        window.history.replaceState(null,'',billUrl('le-tan-pos'));
        renderLeTan();
    });
    root.querySelectorAll('[data-action="pos-change-booking"]').forEach(button => button.onclick = () => {
        bookingId = '';
        bookingChoice = 'yes';
        tendered = '';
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
            ${b ? cost('Tổng phụ thu',fees.reduce((sum,f)=>sum+f.amount,0)) : ''}
            ${cost('Giảm giá',-((b?.discount||0)+q.discount)||0)}
            ${b ? cost('Tiền cọc đã nhận',b.deposit) + cost('Đã thanh toán khác',(b.prepaid||0)+(b.collected||0)) : ''}
            <div class="counter-row"><strong>Còn phải trả</strong><b>${leTanMoney(due)}</b></div>
        </div>
        <h3>Phương thức thanh toán</h3>
        <div class="counter-switch">
            <label><input type="radio" name="payment" value="cash" ${transfer?'':'checked'}>${posIcon('cash')}Tiền mặt</label>
            <label><input type="radio" name="payment" value="bank" ${transfer?'checked':''}>${posIcon('bank')}Chuyển khoản</label>
        </div>
        ${transfer?`<p role="status">Cần chuyển ${leTanMoney(due)}. Chưa có xác nhận từ ngân hàng. Chưa ghi nhận thanh toán.</p>`:
            `<label class="counter-row">Tiền khách đưa<input type="number" inputmode="numeric" id="counter-cash" min="0" placeholder="0 ₫" value="${esc(tendered)}"></label>
            <output class="counter-row" aria-live="polite" data-due="${due}"></output>`}
        <div class="counter-actions"><button id="counter-save" ${ready?'':'disabled'}>Lưu tạm</button>
        <button data-action="pos-checkout" ${ready&&!transfer&&canTender(due)?'':'disabled'}>Thanh toán</button></div>
        <small>Mô phỏng tại ${esc(leTanBranchName)} · Không thu tiền thật</small>`;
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
        leTanVoucher = saved.voucher;
        const products = availableProducts();
        leTanCart = saved.cart.map(line=>{
            const product = products.find(p=>p.sku===line.sku);
            return {...line,name:product?.name || line.sku};
        });
        if (!leTanPOSQuote().valid) notify('Kiểm tra lại tồn kho và giá trong giỏ đã lưu.');
    } catch { notify('Không đọc được giỏ tạm.'); }
}

function canTender(due) {
    // Dịch vụ vẫn cho nhập tiền hoặc thu từng phần ở bước xác nhận.
    return bookingChoice === 'yes' || (Number.isSafeInteger(Number(tendered)) && Number(tendered) >= due && due > 0);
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
    get('#counter-save').onclick = ()=>{
        try {
            sessionStorage.setItem(counterKey(),JSON.stringify({bookingId,
                closed:!!bookingId && finalized(serviceBill(selectedBooking())),voucher:leTanVoucher,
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
            const due=Number(output.dataset.due);
            const change=Number(tendered)-due;
            get('[data-action="pos-checkout"]').disabled = get('#counter-save').disabled || !canTender(due);
            output.innerHTML=`<span>${tendered && change<0?'Còn thiếu':'Tiền thừa'}</span><strong>${leTanMoney(tendered?Math.abs(change):0)}</strong>`;
        };
        cash.oninput();
    }
}

function checkoutCart() {
    const q = leTanPOSQuote();
    const x = selectedBooking();
    if (!q.valid || (bookingChoice !== 'no' && (!x || x.customerId !== q.customer?.id))) return notify('Kiểm tra lịch, khách hàng và tồn kho.');
    const merge = x && serviceInvoiceReady(x);
    const b = merge ? structuredClone(serviceBill(x)) : {
        id:'POS-'+Date.now(), branchCode:leTanBranch, branchName:leTanBranchName,
        customerId:q.customer?.id, customerName:q.customer?.name || 'Khách vãng lai',
        status:'Nháp', items:[], transactions:[], subtotal:0, discount:0, total:0, remaining:0, collected:0
    };
    b.items.push(...leTanCart.map(({name,sku,qty,price})=>({name,sku,qty,price})));
    b.subtotal += q.subtotal;
    b.discount += q.discount;
    if (!merge) b.voucher = leTanVoucher;
    b.goodsTotal = (b.goodsTotal || 0) + q.total;
    b.total += q.total;
    b.remaining += q.total;
    if (transfer || (merge && serviceBill(x).remaining<=0)) return;
    if (bookingChoice === 'no') {
        if (!canTender(b.remaining)) return;
        // Lưu đồng bộ và xóa giỏ trước khi xử lý lần bấm tiếp theo.
        saveCollection(b,b.remaining,Number(tendered),true);
        return;
    }
    openBill(b,true,true);
}

function openBill(b, focusPayment=false, fromCart=false) {
    const {x,name,phone,pet,payment} = billInfo(b);
    const linked = fromCart && !b.appointment && selectedBooking();
    const locked = finalized(b);
    const due = b.remaining;
    const payable = !locked && (!b.appointment || serviceInvoiceReady(x));
    const lines = b.items.map(l=>leTanCostLine((l.sku ? l.sku+' · ' : '')+l.name+' × '+l.qty,l.price*l.qty)).join('');
    const displayBill = focusPayment || fromCart ? modal : html => ChiTiet.show(html, 'Chi tiết hóa đơn');
    displayBill(`<div class="bill-detail"><p>Mã hóa đơn: ${esc(b.id)} · Mô phỏng</p>
        ${linked ? `<p>Lịch ${esc(linked.id)} · Phiếu mới độc lập, không lưu liên kết lịch.</p>` : ''}
        ${ChiTiet.fields([['Khách hàng',name],['Điện thoại',phone],...(x?[['Thú cưng',pet]]:[])])}
        ${x ? `<p>Lịch ${esc(x.id)} · ${esc(x.status)} · ${esc(x.date)} ${esc(x.time)} · ${esc(bookingInvoiceStatus(x))}</p>` : ''}
        <p>Hóa đơn · ${locked?'Đã Phát Hành':'Nháp'}<br>Thanh toán · ${payment}</p>
        ${lines}${(b.fees || []).map(f=>leTanCostLine('Phụ thu · '+f.type,f.amount)).join('')}
        ${leTanCostLine('Giảm giá',-b.discount)}${leTanCostLine('Tổng cộng',b.total)}
        ${x ? leTanCostLine('Đã cọc',b.deposit) + leTanCostLine('Đã trả trước',b.prepaid) : ''}
        ${transactionLines(b)}${leTanCostLine('Còn phải thu',due,true)}
        ${x && !fromCart ? counterLink(x) : ''}
        ${locked ? '<button class="staff-button staff-button-primary" id="print-bill">Xem / in phiếu</button>' :
        !payable ? '<p>Kiểm tra dịch vụ và phụ thu trước khi thu tiền.</p>' :
        `<form class="staff-billing-form" id="collect">
            ${due ? `<label>Phương thức<select name="method">${leTanMethods.map(m=>`<option>${m}</option>`).join('')}</select></label>
            <label>Thu lần này<input type="number" inputmode="numeric" min="1" max="${due}" value="${due}" name="amount" required></label>
            <label id="cash-field">Tiền khách đưa<input type="number" inputmode="numeric" name="received" min="0" required></label>
            <output aria-live="polite"></output>` : ''}
            <p role="alert"></p><button class="staff-button staff-button-primary">${due?'Ghi nhận tiền mặt':'Chốt hóa đơn'}</button>
            ${!focusPayment && !fromCart?'<button type="button" class="staff-button staff-button-light" onclick="closeModal()">Hủy</button>':''}
        </form>`}</div>`);
    const print = document.querySelector('#print-bill');
    if (print) print.onclick = () => leTanShowReceipt(b);
    const form = document.querySelector('#collect');
    if (!form) return;
    const submit = form.querySelector('button');
    const {amount,received,method} = form.elements;
    if (due) {
        form.oninput = () => {
            const cash = method.value === 'Tiền Mặt';
            received.disabled = submit.disabled = !cash;
            form.querySelector('#cash-field').style.display = cash ? '' : 'none';
            submit.hidden = !cash;
            const change = received.valueAsNumber - amount.valueAsNumber;
            form.querySelector('output').textContent = !cash
                ? `Đối chiếu ${b.id} · ${x?.id || name} · ${leTanMoney(amount.value)}. Chưa có xác nhận từ ngân hàng. Chưa ghi nhận thanh toán.`
                : !received.value ? '' : change < 0 ? 'Còn thiếu '+leTanMoney(-change) : 'Tiền thừa '+leTanMoney(change);
        };
        if (fromCart) {
            received.value = tendered;
            form.oninput();
        }
        if (focusPayment) received.focus();
    }
    form.onsubmit = event => {
        event.preventDefault();
        if (submit.disabled || !form.isConnected || (due && method.value!=='Tiền Mặt')) return;
        const paid = due ? amount.valueAsNumber : 0;
        const tender = due ? received.valueAsNumber : 0;
        const error = form.querySelector('[role=alert]');
        if (![paid,tender,due].every(Number.isSafeInteger) || paid<0 || paid>due || tender<paid || (due && !paid)) {
            error.textContent = 'Kiểm tra số tiền thu và tiền khách đưa.';
            return;
        }
        if (fromCart && (!leTanPOSQuote().valid || (bookingId && !selectedBooking()))) {
            error.textContent = 'Vui lòng kiểm tra lại giá và tồn kho.';
            return;
        }
        submit.disabled = true;
        if (!saveCollection(b,paid,tender,fromCart)) {
            error.textContent = 'Chưa lưu giao dịch. Kiểm tra lại trước khi thử lại.';
            submit.disabled = false;
        }
    };
}

function saveCollection(b,amount,received,fromCart) {
    const date = leTanTimestamp();
    const cashier = document.querySelector('.account-identity strong')?.textContent.trim() || source.admin.employeeId || source.accountId;
    const next = {...b,date,cashier,received,payment:amount?'Tiền Mặt':'Đã trả trước',
        remaining:b.remaining-amount,collected:b.collected+amount,transactions:[...b.transactions]};
    if (amount) next.transactions.push({date,amount,received,method:next.payment,status:'Thành Công'});
    if (!next.remaining) next.status='Đã Phát Hành';
    if (b.appointment) {
        const x = bookingById(b.appointment);
        if (!serviceInvoiceReady(x)) return false;
        if (next.remaining && x.invoice && !finalized(x.invoice)) {
            x.invoice = next;
            delete x.billingDraft;
        } else if (next.remaining) x.billingDraft = next;
        else {
            delete x.billingDraft;
            x.invoice = next;
        }
    } else {
        leTanState.posReceipts = [next,...leTanState.posReceipts.filter(r=>r.id!==b.id)];
    }
    if (!saveLeTanData()) {
        leTanState = loadLeTanData();
        return false;
    }
    if (fromCart) {
        try { sessionStorage.removeItem(counterKey()); } catch { /* Storage unavailable */ }
        document.querySelector('#staff-app').classList.remove('show-panel');
        tendered = '';
        leTanCart = [];
        leTanVoucher = '';
        selectBooking('');
        window.history.replaceState(null,'',billUrl('le-tan-pos'));
    }
    renderLeTan();
    if (next.remaining) openBill(next);
    else leTanShowReceipt(next);
    return true;
}
