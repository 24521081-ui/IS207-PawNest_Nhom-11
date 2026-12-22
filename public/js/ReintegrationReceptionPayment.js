'use strict';
/* V1.4 presentation workspace. This model is NOT a confirmed HTTP contract.
 * Runtime intentionally mounts without a data provider while APIs are absent.
 * No storage, mutation requests, voucher calculation or fabricated receipts.
 */
(() => {
    const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'').replace(/[đĐ]/g,'d').toLowerCase().trim().replace(/\s+/g,' ');
    const phone = value => String(value ?? '').replace(/[\s.()-]/g,'');
    function cents(value) {
        if (!/^\d{1,13}(\.\d{1,2})?$/.test(String(value))) throw Error('Giá trị tiền không hợp lệ.');
        const [whole, fraction = ''] = String(value).split('.');
        return BigInt(whole) * 100n + BigInt(fraction.padEnd(2,'0'));
    }
    const amount = value => {
        const negative = value < 0n;
        const absolute = negative ? -value : value;
        const fraction = absolute % 100n;
        return `${negative ? '−' : ''}${new Intl.NumberFormat('vi-VN').format(absolute / 100n)}${fraction ? ',' + String(fraction).padStart(2,'0') : ''} đ`;
    };
    const sum = values => values.reduce((total, value) => total + value, 0n);
    function highlight(value, query) {
        const text = String(value ?? '');
        const numeric = /^[\d\s.()-]+$/.test(query) && /\d/.test(query);
        const needle = numeric ? phone(query) : normalize(query);
        if (!needle) return escape(text);
        // Map normalized code points back to original grapheme boundaries.
        const segments = [...new Intl.Segmenter('vi', {granularity:'grapheme'}).segment(text)];
        let normalized = '', mapping = [];
        for (const segment of segments) {
            const part = numeric ? phone(segment.segment) : normalize(segment.segment) || (segment.segment.trim() === '' ? ' ' : '');
            normalized += part;
            for (let i = 0; i < part.length; i++) mapping.push([segment.index, segment.index + segment.segment.length]);
        }
        const at = normalized.indexOf(needle);
        if (at < 0 || !mapping[at + needle.length - 1]) return escape(text);
        const start = mapping[at][0], end = mapping[at + needle.length - 1][1];
        return escape(text.slice(0,start)) + '<mark>' + escape(text.slice(start,end)) + '</mark>' + escape(text.slice(end));
    }
    const icons = {
        search:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
        print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
        close:'M6 6l12 12M6 18 18 6', plus:'M12 5v14M5 12h14', minus:'M5 12h14',
        user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2',
        chevron:'M5 9l7 7 7-7', voucher:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v3m0 3v2m0 3v3',
        cash:'M2 5h20v14H2zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M5 9h1m12 6h1',
        bank:'M3 9l9-6 9 6zM3 21h18M6 12v6m6-6v6m6-6v6'
    };
    const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
    const button = (action, label, glyph, attrs = '') => `<button type="button" class="pay-icon" data-pay="${action}" aria-label="${escape(label)}" title="${escape(label)}" ${attrs}>${icon(glyph)}</button>`;
    function validate(snapshot) {
        if (!snapshot || !Array.isArray(snapshot.products) || !Array.isArray(snapshot.appointments) || !snapshot.branchCode) throw Error('Nguồn dữ liệu chưa hợp lệ.');
        const unique = (rows, key) => {
            const ids = rows.map(row => row[key]);
            if (ids.some(id => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) throw Error('Dữ liệu bị trùng hoặc thiếu định danh.');
        };
        unique(snapshot.products,'id'); unique(snapshot.appointments,'id');
        for (const product of snapshot.products) {
            cents(product.price);
            if (product.branchCode !== snapshot.branchCode || !Number.isSafeInteger(product.available) || product.available < 0) throw Error('Chưa xác minh được tồn kho chi nhánh.');
        }
        for (const booking of snapshot.appointments) {
            if (booking.branchCode !== snapshot.branchCode || typeof booking.eligible !== 'boolean' || !Array.isArray(booking.pets) || !Array.isArray(booking.charges)) throw Error('Chưa xác minh được lịch hẹn.');
            unique(booking.pets,'id'); unique(booking.charges,'id');
            for (const charge of booking.charges) {
                if (!['grooming','lodging','fee'].includes(charge.kind) || !Array.isArray(charge.petIds) || charge.petIds.some(id=>!booking.pets.some(pet=>pet.id===id))) throw Error('Khoản thu chưa hợp lệ.');
                cents(charge.amount);
            }
            const total = sum(booking.charges.map(charge=>cents(charge.amount)));
            const deductions = cents(booking.discount) + cents(booking.prepaid);
            if (total - deductions !== cents(booking.due)) throw Error('Số tiền lịch hẹn chưa khớp.');
        }
        return structuredClone(snapshot);
    }
    const instances = new WeakMap();
    function mount(root, options = {}) {
        instances.get(root)?.destroy();
        let snapshot = null, sourceError = '', tab = 'products', category = '', query = {products:'',appointments:''};
        let cart = new Map(), selected = null, collapsed = false, method = 'cash', voucherError = '';
        const branchCode = options.branchCode || '';
        try {
            if (options.snapshot) {
                snapshot = validate(options.snapshot);
                if (!branchCode || snapshot.branchCode !== branchCode) throw Error('Nguồn dữ liệu không thuộc chi nhánh hiện tại.');
            }
        } catch (error) { sourceError = error.message; }
        const products = () => snapshot?.products || [];
        const bookings = () => (snapshot?.appointments || []).filter(booking=>booking.eligible && cents(booking.due)>0n);
        const booking = () => bookings().find(row=>row.id === selected);
        const productTotal = () => sum([...cart].map(([id, qty]) => cents(products().find(product=>product.id===id).price) * BigInt(qty)));
        const total = () => productTotal() + (booking() ? cents(booking().due) : 0n);
        const hasDraft = () => cart.size || selected;
        let dialog = null, returnFocus = null;
        root.innerHTML = `<div class="pay-workspace">
            <section class="pay-catalog" aria-label="Danh mục thanh toán">
                <div class="pay-tabs" role="tablist" aria-label="Danh mục">
                    <button type="button" id="pay-tab-products" role="tab" aria-controls="pay-results" aria-selected="true" data-tab="products">Sản phẩm</button>
                    <button type="button" id="pay-tab-appointments" role="tab" aria-controls="pay-results" aria-selected="false" tabindex="-1" data-tab="appointments">Lịch hẹn</button>
                </div>
                <div class="pay-search">${icon('search')}<input id="pay-search" type="search" autocomplete="off" aria-label="Tìm sản phẩm" placeholder="Tìm tên, mã sản phẩm, quy cách..." title="Tìm kiếm (F2)">${button('clear-search','Xóa từ khóa','close')}</div>
                <div class="pay-categories" aria-label="Danh mục sản phẩm"></div>
                <div id="pay-results" role="tabpanel" aria-labelledby="pay-tab-products" tabindex="0"></div>
                <p class="pay-stock-note">Tồn kho khả dụng tại chi nhánh hiện tại.</p>
            </section>
            <aside class="pay-bill" aria-label="Hóa đơn nháp">
                <header class="pay-bill-header"><h2>Hóa đơn</h2><div>${button('preview','Xem trước bill','print')}${button('reset','Xóa hóa đơn nháp','close')}</div></header>
                <div class="pay-bill-body"><div class="pay-customer"></div><div class="pay-lines"></div></div>
                <footer class="pay-checkout">
                    <form class="pay-voucher" novalidate>${icon('voucher')}<input aria-label="Mã voucher" placeholder="Mã voucher" aria-describedby="pay-voucher-error"><button type="submit">Áp dụng</button></form>
                    <p class="pay-error" id="pay-voucher-error" role="status"></p>
                    <div class="pay-summary"></div>
                    <div class="pay-total"><span>Cần thanh toán</span><output aria-live="polite" aria-atomic="true">${amount(0n)}</output></div>
                    <fieldset class="pay-method"><legend>Phương thức thanh toán</legend><label><input type="radio" name="pay-method" value="cash" checked>${icon('cash')} Tiền mặt</label><label><input type="radio" name="pay-method" value="transfer">${icon('bank')} Chuyển khoản</label></fieldset>
                    <button type="button" class="pay-primary pay-submit" disabled aria-describedby="pay-blocker" title="Thanh toán (F8)">Thanh toán</button>
                    <p id="pay-blocker" class="pay-blocker">Chưa thể thanh toán. Vui lòng liên hệ quản lý để kết nối nguồn thanh toán.</p>
                </footer>
            </aside>
        </div>`;
        const find = selector => root.querySelector(selector);
        const search = find('#pay-search');
        function ranked(rows, fields, exact) {
            const q = normalize(query[tab]), compact = phone(q);
            return rows.filter(row=>!q || fields(row).some(value=>normalize(value).includes(q)) || (tab==='appointments' && compact && phone(row.phone).includes(compact)))
                .map((row,index)=>({row,index,score:exact(row).some(value=>normalize(value)===q || (compact && phone(value)===compact))?0:1}))
                .sort((a,b)=>a.score-b.score || a.index-b.index).map(result=>result.row);
        }
        function renderCatalog() {
            const isProducts = tab === 'products';
            for (const el of root.querySelectorAll('[role="tab"]')) {
                el.setAttribute('aria-selected',String(el.dataset.tab===tab)); el.tabIndex=el.dataset.tab===tab?0:-1;
            }
            search.placeholder = isProducts ? 'Tìm tên, mã sản phẩm, quy cách...' : 'Tìm SĐT, tên khách hàng, mã lịch hẹn...';
            search.setAttribute('aria-label',isProducts?'Tìm sản phẩm':'Tìm lịch hẹn');
            find('[data-pay="clear-search"]').hidden = !query[tab];
            const categories = [...new Set(products().map(product=>product.category).filter(Boolean))];
            const filter = find('.pay-categories');
            filter.hidden = !isProducts;
            filter.innerHTML = `<button type="button" data-category="" aria-pressed="${!category}">Tất cả</button>${categories.map(name=>`<button type="button" data-category="${escape(name)}" aria-pressed="${category===name}">${escape(name)}</button>`).join('')}`;
            const results = find('#pay-results');
            results.setAttribute('aria-labelledby',`pay-tab-${tab}`);
            const rows = isProducts ? ranked(products().filter(row=>!category || row.category===category), row=>[row.id,row.name,row.variant], row=>[row.id,row.name]) : ranked(bookings(),row=>[row.id,row.customer,row.phone,...row.pets.map(pet=>pet.name)],row=>[row.id,row.phone]);
            const empty = sourceError || (!snapshot ? 'Chưa kết nối nguồn ' + (isProducts?'sản phẩm và tồn kho.':'lịch hẹn đủ điều kiện thanh toán.') : query[tab] ? 'Không tìm thấy ' + (isProducts?'sản phẩm.':'lịch hẹn.') : 'Không có ' + (isProducts?'sản phẩm.':'lịch hẹn cần thanh toán.'));
            results.innerHTML = `<table class="pay-table"><thead><tr>${(isProducts?['Sản phẩm','Tồn kho','Đơn giá','Thao tác']:['Lịch hẹn','Cần thu','Thao tác']).map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(row=>isProducts ? `<tr><td>${highlight(row.name,query[tab])}<small>${highlight(row.variant,query[tab])} · ${highlight(row.id,query[tab])}</small></td><td class="${row.available===0?'pay-out':''}">${row.available}</td><td>${amount(cents(row.price))}</td><td>${button('add','Thêm '+row.name,'plus',`data-id="${escape(row.id)}" ${(cart.get(row.id)||0)>=row.available?'disabled':''}`)}</td></tr>` : `<tr><td>${highlight(row.id,query[tab])} · ${highlight(row.customer,query[tab])}<small>${highlight(row.phone,query[tab])}</small><small>${row.pets.map(pet=>highlight(pet.name,query[tab])).join(', ')} · ${row.pets.length} thú cưng</small><small>${escape(row.serviceLabel || '')} · Đủ điều kiện thanh toán</small></td><td>${amount(cents(row.due))}</td><td><button type="button" class="pay-select" data-pay="select" data-id="${escape(row.id)}" ${selected===row.id?'disabled':''}>${selected===row.id?'Đã chọn':'Chọn'}</button></td></tr>`).join('') : `<tr><td colspan="${isProducts?4:3}" class="pay-empty" role="status">${escape(empty)}</td></tr>`}</tbody></table>`;
            find('.pay-stock-note').hidden = !isProducts;
        }
        const cost = (label, value) => `<div class="pay-cost"><span>${escape(label)}</span><span>${amount(value)}</span></div>`;
        function serviceLines(appointment, print = false) {
            const groups = appointment.pets.map(pet=>({pet, charges:appointment.charges.filter(charge=>charge.petIds.length===1 && charge.petIds[0]===pet.id && charge.kind!=='fee')}));
            const chargesHTML = charges => ['grooming','lodging'].map(kind=>{
                const lines = charges.filter(charge=>charge.kind===kind);
                return lines.length ? `<div class="pay-service-group"><small>${kind==='grooming'?'Grooming':'Lưu trú'}</small>${lines.map(charge=>cost(charge.label,cents(charge.amount))).join('')}</div>` : '';
            }).join('');
            const shared = appointment.charges.filter(charge=>charge.kind!=='fee' && charge.petIds.length!==1);
            return groups.map(({pet,charges})=>`<section class="pay-pet"><div class="pay-pet-title"><span>${escape(pet.name)}${pet.breed?' · '+escape(pet.breed):''}</span>${collapsed&&!print?`<span>${amount(sum(charges.map(charge=>cents(charge.amount))))}</span>`:''}</div><div ${collapsed&&!print?'hidden':''}>${chargesHTML(charges)}</div></section>`).join('') + (shared.length?`<section class="pay-pet"><div class="pay-pet-title">Khoản thu dùng chung</div>${shared.map(charge=>`<div>${cost(charge.label,cents(charge.amount))}<small>${charge.petIds.map(id=>escape(appointment.pets.find(pet=>pet.id===id)?.name)).join(', ')}</small></div>`).join('')}</section>`:'');
        }
        function summary() {
            const b = booking(), charges = b?.charges || [];
            return (productTotal()?cost('Tiền sản phẩm',productTotal()):'') + ['grooming','lodging','fee'].map((kind,i)=>{
                const value = sum(charges.filter(charge=>charge.kind===kind).map(charge=>cents(charge.amount)));
                return value ? cost(['Tiền grooming','Tiền lưu trú','Phụ phí'][i],value) : '';
            }).join('') + (b && cents(b.discount)?cost('Giảm giá',-cents(b.discount)):'') + (b && cents(b.prepaid)?cost(b.prepaidLabel || 'Đã thanh toán trước',-cents(b.prepaid)):'');
        }
        function renderBill() {
            const b = booking();
            find('.pay-customer').innerHTML = `${icon('user')}<span>${escape(b?.customer || 'Khách vãng lai')}</span>`;
            find('.pay-lines').innerHTML = (!hasDraft()?'<p class="pay-draft-empty">Chọn sản phẩm hoặc lịch hẹn để lập hóa đơn.</p>':'') + (b?`<section class="pay-section"><div class="pay-booking-heading"><button type="button" data-pay="collapse" aria-expanded="${!collapsed}" aria-controls="pay-services">${icon('chevron')} ${escape(b.id)}</button><small>${b.pets.length} thú cưng</small>${button('remove-booking','Bỏ lịch hẹn khỏi hóa đơn','close')}</div><div id="pay-services">${serviceLines(b)}</div></section>`:'') + (cart.size?`<section class="pay-section"><h3>Sản phẩm</h3>${[...cart].map(([id,qty])=>{
                const p = products().find(product=>product.id===id);
                return `<div class="pay-product-line" data-line="${escape(id)}"><div class="pay-line-title"><span>${escape(p.name)}</span>${button('remove','Bỏ '+p.name,'close',`data-id="${escape(id)}"`)}</div><small>${escape(p.variant)} · ${amount(cents(p.price))}</small><div class="pay-line-bottom"><div class="pay-quantity">${button('down','Giảm '+p.name,'minus',`data-id="${escape(id)}"`)}<span>${qty}</span>${button('add','Tăng '+p.name,'plus',`data-id="${escape(id)}" ${qty>=p.available?'disabled':''}`)}</div><span>${amount(cents(p.price)*BigInt(qty))}</span></div></div>`;
            }).join('')}</section>`:'') + (b?.charges.some(charge=>charge.kind==='fee')?`<section class="pay-section"><h3>Phụ phí</h3>${b.charges.filter(charge=>charge.kind==='fee').map(charge=>cost(charge.label,cents(charge.amount))).join('')}</section>`:'');
            find('.pay-summary').innerHTML = summary();
            find('.pay-total output').textContent = amount(total());
            find('[data-pay="preview"]').disabled = !hasDraft();
            find('[data-pay="reset"]').disabled = !hasDraft();
            // Opening confirmation is presentation only; its submit stays disabled.
            find('.pay-submit').disabled = !hasDraft() || total()<=0n;
            find('#pay-voucher-error').textContent = voucherError;
            find('.pay-voucher input').setAttribute('aria-invalid',String(!!voucherError));
        }
        function invalidateVoucher() {
            if (find('.pay-voucher input').value.trim()) voucherError = 'Chưa thể xác minh voucher cho hóa đơn này.';
        }
        function changeTab(value) { tab=value;search.value=query[tab];renderCatalog(); }
        function closeDialog() { dialog?.close();dialog?.remove();dialog=null;returnFocus?.focus(); }
        function showDialog(title, html, receipt = false) {
            returnFocus = document.activeElement;
            dialog = document.createElement('dialog');dialog.className='pay-dialog';
            dialog.setAttribute('aria-labelledby','pay-dialog-title');dialog.setAttribute('aria-modal','true');
            dialog.innerHTML = `<div class="pay-dialog-heading"><h2 id="pay-dialog-title">${escape(title)}</h2>${button('close-dialog','Đóng','close')}</div>${html}`;
            if (receipt) dialog.classList.add('pay-receipt-dialog');
            document.body.append(dialog);dialog.addEventListener('click',click);dialog.showModal();
            dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
            dialog.addEventListener('keydown',event=>{
                if (event.key!=='Tab') return;
                const controls=[...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length);
                const first=controls[0], last=controls.at(-1);
                if (event.shiftKey && document.activeElement===first) {event.preventDefault();last?.focus();}
                else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first?.focus();}
            });
            dialog.querySelector('button,input')?.focus();
        }
        function confirm(title, text, label, action) {
            showDialog(title,`<p>${escape(text)}</p><div class="pay-dialog-actions"><button type="button" data-pay="close-dialog">Quay lại</button><button type="button" class="pay-primary" data-confirm>${escape(label)}</button></div>`);
            dialog.querySelector('[data-confirm]').onclick=()=>{closeDialog();action();};
        }
        function preview() {
            if (!hasDraft()) return;
            const b=booking();
            showDialog('Xem trước phiếu thanh toán',`<article class="pay-receipt">
                <header><div class="pay-receipt-brand"></div><p>${escape(options.branchName || '')}</p><h3>PHIẾU THANH TOÁN</h3><p>Chưa thanh toán</p></header>
                <section><p>Thu ngân: ${escape(options.staffName || '—')}</p><p>Khách hàng: ${escape(b?.customer || 'Khách vãng lai')}</p>${b?`<p>Lịch hẹn: ${escape(b.id)}</p>`:''}</section>
                ${b?`<section><h3>DỊCH VỤ</h3>${serviceLines(b,true)}</section>`:''}
                ${cart.size?`<section><h3>SẢN PHẨM</h3>${[...cart].map(([id,qty])=>{const p=products().find(product=>product.id===id);return `<p>${escape(p.name)} · ${escape(p.variant)}</p>${cost(`${qty} × ${amount(cents(p.price))}`,cents(p.price)*BigInt(qty))}`;}).join('')}</section>`:''}
                ${b?.charges.some(charge=>charge.kind==='fee')?`<section><h3>PHỤ PHÍ</h3>${b.charges.filter(charge=>charge.kind==='fee').map(charge=>cost(charge.label,cents(charge.amount))).join('')}</section>`:''}
                <section>${summary()}<div class="pay-receipt-total">${cost('CẦN THANH TOÁN',total())}</div></section>
                <footer>Cảm ơn quý khách!<br>Hẹn gặp lại tại PawNest.</footer>
                </article><div class="pay-dialog-actions"><button type="button" data-pay="close-dialog">Đóng</button><button type="button" class="pay-primary" data-pay="print">In bản xem trước</button></div>`,true);
            const brand=document.querySelector('.reception-brand');
            if (brand) {
                const copy=brand.cloneNode(true);
                copy.querySelectorAll('small').forEach(el=>el.remove());
                copy.removeAttribute('class');
                dialog.querySelector('.pay-receipt-brand').append(copy);
            } else dialog.querySelector('.pay-receipt-brand').textContent='PawNest';
        }
        function commitSelection(id) {
            selected=id;collapsed=false;invalidateVoucher();renderCatalog();renderBill();
        }
        function paymentConfirmation() {
            if (!hasDraft() || total()<=0n) return;
            const due=total();
            const exactWhole=((due+99n)/100n)*100n;
            const suggestions=[exactWhole,((due+4999999n)/5000000n)*5000000n,((due+9999999n)/10000000n)*10000000n];
            const unique=[...new Set(suggestions.map(String))].slice(0,3);
            showDialog('Xác nhận thanh toán',`<div class="pay-confirm-total">${cost('Cần thanh toán',due)}</div>${method==='cash'?`<label class="pay-tender-label" for="pay-tender">Tiền khách đưa</label><input id="pay-tender" type="text" inputmode="numeric" autocomplete="off" aria-describedby="pay-tender-state"><div class="pay-quick-cash">${unique.map((value,index)=>`<button type="button" data-tender="${value}">${index===0 && exactWhole===due?'Vừa đủ':amount(BigInt(value))}</button>`).join('')}</div><p id="pay-tender-state" role="status">Nhập số tiền khách đưa.</p>`:'<p>Chuyển khoản</p><p>Chưa kết nối nguồn xác nhận chuyển khoản.</p>'}<p class="pay-blocker">Chưa thể ghi nhận thanh toán. Vui lòng liên hệ quản lý.</p><div class="pay-dialog-actions"><button type="button" data-pay="close-dialog">Quay lại</button><button type="button" class="pay-primary" disabled>Xác nhận thanh toán</button></div>`);
            if (options.checkout && !booking() && method==='cash') {
                const target=dialog,button=target.querySelector('.pay-dialog-actions .pay-primary'),notice=target.querySelector('.pay-blocker');
                let payload=null,requestKey=null,quotedTender=null;
                notice.textContent='Thanh toán tiền mặt cho sản phẩm. Báo giá được kiểm tra trước khi xác nhận.';
                button.disabled=false;button.textContent='Kiểm tra thanh toán';
                const quoteBody=()=>({ma_cn:branchCode,phuong_thuc:'Tiền Mặt',items:[...cart].map(([id,qty])=>({ma_sku:id,so_luong:qty})),tien_khach_dua:target.querySelector('#pay-tender').value.replace(/[.\s]/g,'')});
                target.querySelector('#pay-tender').addEventListener('input',()=>{payload=null;requestKey=null;button.textContent='Kiểm tra thanh toán';});
                button.onclick=async()=>{
                    button.disabled=true;
                    try {
                        const body=quoteBody();
                        if (!payload || quotedTender!==body.tien_khach_dua) {
                            const {data}=await P.api('api/kho.php?phan_he=pos&action=bao-gia',{method:'POST',body});
                            if (!data.co_the_hoan_tat || !data.quote_key) throw Error('Báo giá chưa đủ điều kiện thanh toán.');
                            requestKey=crypto.randomUUID();quotedTender=body.tien_khach_dua;payload={...body,quote_key:data.quote_key,request_key:requestKey,xac_nhan:true};
                            notice.textContent='Cần thu '+amount(cents(data.Can_Thu))+' · Tiền thừa '+amount(cents(data.Tien_Thua||'0'))+'. Xác nhận để ghi nhận giao dịch.';
                            button.textContent='Xác nhận thanh toán';
                        } else {
                            const {data}=await P.api('api/kho.php?phan_he=pos&action=hoan-tat',{method:'POST',body:payload});
                            cart.clear();closeDialog();renderCatalog();renderBill();
                            showDialog('Thanh toán thành công','<p>Mã đơn: '+escape(data.Ma_DH)+'</p><p>Đã thu '+amount(cents(data.Tong_Tien))+'</p><a href="'+escape(P.url('le-tan-chi-tiet-don-hang',{id:data.Ma_DH}))+'">Xem đơn hàng</a>');
                        }
                    } catch(error) { if(target.isConnected)notice.textContent=error.message; }
                    finally { if(button.isConnected)button.disabled=false; }
                };
            }
            if (method==='cash') {
                const input=dialog.querySelector('#pay-tender'),status=dialog.querySelector('#pay-tender-state');
                const update=()=>{
                    const value=input.value.replace(/[.\s]/g,'');
                    if (!/^\d{1,13}$/.test(value)) {status.textContent='Nhập số tiền nguyên hợp lệ, tối đa 13 chữ số.';input.setAttribute('aria-invalid','true');return;}
                    const tender=cents(value);input.setAttribute('aria-invalid',String(tender<due));
                    status.textContent=(tender<due?'Còn thiếu ':'Tiền thừa ')+amount(tender<due?due-tender:tender-due);
                };
                input.addEventListener('input',()=>{
                    const raw=input.value;
                    if (/^[\d.\s]*$/.test(raw)) {
                        const before=input.selectionStart, digitsBefore=raw.slice(0,before).replace(/\D/g,'').length;
                        const digits=raw.replace(/\D/g,'');
                        if (digits.length<=13) {
                            input.value=digits?new Intl.NumberFormat('vi-VN').format(BigInt(digits)):'';
                            let seen=0,position=0;
                            for (;position<input.value.length && seen<digitsBefore;position++) if (/\d/.test(input.value[position]))seen++;
                            input.setSelectionRange(position,position);
                        }
                    }
                    update();
                });
                dialog.querySelectorAll('[data-tender]').forEach(el=>el.onclick=()=>{input.value=new Intl.NumberFormat('vi-VN').format(BigInt(el.dataset.tender)/100n);update();input.focus();});
            }
        }
        const click = event => {
            const el = event.target.closest('button');
            if (!el || (!root.contains(el) && !dialog?.contains(el)) || el.disabled) return;
            if (el.dataset.tab) return changeTab(el.dataset.tab);
            if ('category' in el.dataset) {category=el.dataset.category;renderCatalog();find(`[data-category="${CSS.escape(category)}"]`)?.focus();return;}
            const id=el.dataset.id, action=el.dataset.pay;
            if (action==='close-dialog') return closeDialog();
            if (action==='print') return window.print();
            if (action==='clear-search') {query[tab]='';search.value='';renderCatalog();search.focus();return;}
            if (action==='preview') return preview();
            if (el.classList.contains('pay-submit')) return paymentConfirmation();
            if (action==='reset') return confirm('Xóa hóa đơn nháp?','Thao tác này không hủy lịch hẹn.','Xóa hóa đơn',()=>{
                cart.clear();selected=null;collapsed=false;voucherError='';method='cash';find('.pay-voucher input').value='';find('[value="cash"]').checked=true;renderCatalog();renderBill();search.focus();
            });
            if (action==='select') {
                if (!bookings().some(row=>row.id===id) || selected===id) return;
                if (selected) return confirm('Thay đổi lịch hẹn?','Các sản phẩm trong hóa đơn được giữ nguyên.','Thay thế',()=>commitSelection(id));
                return commitSelection(id);
            }
            if (action==='remove-booking') {selected=null;collapsed=false;invalidateVoucher();renderCatalog();renderBill();return;}
            if (action==='collapse') {collapsed=!collapsed;renderBill();find('[data-pay="collapse"]')?.focus();return;}
            if (['add','down','remove'].includes(action)) {
                const product=products().find(row=>row.id===id);
                if (!product) return;
                const before=cart.get(id)||0, qty=action==='remove'?0:before+(action==='add'?1:-1);
                if (qty<0 || qty>product.available) return;
                const fromCatalog=!!el.closest('.pay-table');
                const body=find('.pay-bill-body'), scroll=body.scrollTop;
                qty?cart.set(id,qty):cart.delete(id);invalidateVoucher();renderCatalog();renderBill();body.scrollTop=scroll;
                const line=find(`[data-line="${CSS.escape(id)}"]`);
                if (action==='add' && line) {
                    line.classList.add('pay-added');
                    const bounds=line.getBoundingClientRect(), viewport=body.getBoundingClientRect();
                    if (bounds.bottom>viewport.bottom) body.scrollTop+=bounds.bottom-viewport.bottom;
                    if (bounds.top<viewport.top) body.scrollTop-=viewport.top-bounds.top;
                }
                const context=fromCatalog?'.pay-table':`[data-line="${CSS.escape(id)}"]`;
                const replacement=find(`${context} [data-pay="${action}"][data-id="${CSS.escape(id)}"]`);
                if (replacement && !replacement.disabled) replacement.focus({preventScroll:true});
                else search.focus({preventScroll:true});
            }
        };
        const keydown = event => {
            if (dialog) return; // Native modal dialog traps focus and handles Escape.
            const typing=event.target.matches('input,textarea,select,[contenteditable="true"]');
            if (event.key==='F2') {event.preventDefault();search.focus();}
            if (event.key==='F4') {event.preventDefault();changeTab(tab==='products'?'appointments':'products');find(`[data-tab="${tab}"]`).focus();}
            if (event.key==='F8' && !typing && !find('.pay-submit').disabled) {event.preventDefault();find('.pay-submit').click();}
            const activeTab=event.target.closest('[role="tab"]');
            if (activeTab && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {event.preventDefault();changeTab(event.key==='Home'?'products':event.key==='End'?'appointments':tab==='products'?'appointments':'products');find(`[data-tab="${tab}"]`).focus();}
            if (['ArrowDown','ArrowUp'].includes(event.key) && (event.target===search || event.target.closest('.pay-table'))) {
                const buttons=[...root.querySelectorAll('.pay-table button:not(:disabled)')];
                if (!buttons.length) return;
                event.preventDefault();const index=buttons.indexOf(document.activeElement);
                buttons[Math.max(0,Math.min(buttons.length-1,index+(event.key==='ArrowDown'?1:-1)))].focus();
            }
        };
        root.addEventListener('click',click);
        root.addEventListener('change',event=>{if(event.target.name==='pay-method')method=event.target.value;});
        search.addEventListener('input',()=>{query[tab]=search.value;renderCatalog();});
        find('.pay-voucher').addEventListener('submit',event=>{event.preventDefault();voucherError=find('.pay-voucher input').value.trim()?'Chưa kết nối chức năng xác minh voucher.':'';renderBill();});
        document.addEventListener('keydown',keydown);
        renderCatalog();renderBill();
        const controller={destroy(){document.removeEventListener('keydown',keydown);root.removeEventListener('click',click);closeDialog();root.replaceChildren();instances.delete(root);}};
        instances.set(root,controller);
        return controller;
    }
    window.ReceptionPayment = Object.freeze({mount});
    const root=document.getElementById('reception-payment');
    if (root) {
        const data=typeof source==='object'?source:{};
        mount(root,{branchCode:data.reception?.branchCode,branchName:data.reception?.branchName,staffName:data.reception?.staffName});
    }
})();
