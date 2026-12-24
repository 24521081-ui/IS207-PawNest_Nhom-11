'use strict';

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
        const cart = new Map();
        const listScroll = {products:0,appointments:0};
        let selected = null, collapsed = false, method = 'cash', voucherError = '';
        let activeVoucher = '', discount = 0n, quoted = null, quoteRevision = 0;
        const live = options.snapshot === undefined && !source.admin?.preview;
        let loading = live, quoting = false, submitting = false, pending = null, receipt = null;
        const storageKey = 'pawnest-checkout-pending-' + source.accountId + '-' + options.branchCode;
        if (live) {
            try {pending = JSON.parse(sessionStorage.getItem(storageKey));} catch {}
        }
        const checkout = async (action, body) =>
            (await P.api('api/kho.php?phan_he=thanh-toan-le-tan&action=' + action,
                body === undefined ? {} : {method:'POST',body})).data;
        const paymentError = (error, fallback) => error.status >= 400 && error.status < 500 ? error.message : fallback;
        const branchCode = options.branchCode || '';
        try {
            if (options.snapshot) {
                snapshot = validate(options.snapshot);
                if (!branchCode || snapshot.branchCode !== branchCode) throw Error('Nguồn dữ liệu không thuộc chi nhánh hiện tại.');
            }
        } catch (error) { sourceError = error.message; }
        if (!live && !snapshot && !sourceError) sourceError = 'Mở phiên lễ tân để tải dữ liệu chi nhánh.';
        const products = () => snapshot?.products || [];
        const bookings = () => (snapshot?.appointments || []).filter(booking=>booking.eligible && cents(booking.due)>0n);
        const booking = () => bookings().find(row=>row.id === selected);
        const productTotal = () => sum([...cart].map(([id, qty]) => cents(products().find(product=>product.id===id).price) * BigInt(qty)));
        const total = () => productTotal() + (booking() ? cents(booking().due) : 0n) - discount;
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
                <p class="pay-stock-note" role="status" hidden></p>
            </section>
            <aside class="pay-bill" aria-label="Hóa đơn nháp">
                <header class="pay-bill-header"><h2>Hóa đơn</h2><div>${button('preview','Xem trước bill','print')}${button('reset','Xóa hóa đơn nháp','close')}</div></header>
                <div class="pay-bill-body"><div class="pay-customer"></div><div class="pay-lines"></div></div>
                <footer class="pay-checkout">
                    <form class="pay-voucher" novalidate>${icon('voucher')}<input aria-label="Mã voucher" placeholder="Mã voucher" aria-describedby="pay-voucher-error"><button type="submit">Áp dụng</button></form>
                    <p class="pay-error" id="pay-voucher-error" role="status"></p>
                    <div class="pay-summary"></div>
                    <div class="pay-total"><span>Cần thanh toán</span><output aria-live="polite" aria-atomic="true">${amount(0n)}</output></div>
                    <div class="pay-method" role="group" aria-label="Phương thức thanh toán">
                        <button type="button" data-pay="method" data-method="cash" aria-pressed="true">${icon('cash')} Tiền mặt</button>
                        <button type="button" data-pay="method" data-method="transfer" aria-pressed="false">${icon('bank')} Chuyển khoản</button>
                    </div>
                    <button type="button" class="pay-primary pay-submit" disabled title="Thanh toán (F8)">Thanh toán</button>
                    <p class="pay-error pay-submit-error" role="alert"></p>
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
            const empty = loading ? 'Đang tải…' : sourceError || (query[tab] ? 'Không tìm thấy ' + (isProducts?'sản phẩm.':'lịch hẹn.') : 'Không có ' + (isProducts?'sản phẩm.':'lịch hẹn cần thanh toán.'));
            results.innerHTML = `<table class="pay-table"><thead><tr>${(isProducts?['Sản phẩm','Tồn kho','Đơn giá','']:['Lịch hẹn','Cần thu','']).map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(row=>isProducts ? `<tr><td>${highlight(row.name,query[tab])}<small>${highlight(row.variant,query[tab])}</small></td><td class="${row.available===0?'pay-out':''}">${row.available}</td><td>${amount(cents(row.price))}</td><td>${button('add','Thêm '+row.name,'plus',`data-id="${escape(row.id)}" ${(cart.get(row.id)||0)>=row.available?'disabled':''}`)}</td></tr>` : `<tr><td>${highlight(row.id,query[tab])} · ${highlight(row.customer,query[tab])}<small>${highlight(row.phone,query[tab])}</small><small>${row.pets.map(pet=>highlight(pet.name,query[tab])).join(', ')} · ${row.pets.length} thú cưng</small><small>${escape(row.serviceLabel || '')}${cents(row.prepaid) ? ' · ' + escape(row.prepaidLabel) + ' ' + amount(cents(row.prepaid)) : ''}</small></td><td>${amount(cents(row.due))}</td><td><button type="button" class="pay-select" data-pay="select" data-id="${escape(row.id)}" ${selected===row.id?'disabled':''}>${selected===row.id?'Đã chọn':'Chọn'}</button></td></tr>`).join('') : `<tr><td colspan="${isProducts?4:3}" class="pay-empty" role="status">${escape(empty)}</td></tr>`}</tbody></table>`;
            const alert = find('.pay-stock-note');
            alert.textContent = !isProducts ? (snapshot?.issues || []).join(' ') : '';
            alert.hidden = !alert.textContent;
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
            return (productTotal()?cost('Tiền sản phẩm',productTotal()):'')
                + (discount?cost('Giảm giá sản phẩm',-discount):'') + ['grooming','lodging','fee'].map((kind,i)=>{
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
            find('[data-pay="preview"]').disabled = !hasDraft() && !receipt;
            find('[data-pay="preview"]').setAttribute('aria-label',receipt && !hasDraft() ? 'In phiếu thanh toán' : 'Xem trước bill');
            find('[data-pay="reset"]').disabled = !hasDraft() || !!pending;
            find('.pay-submit').disabled = !live || (!pending && (loading || !hasDraft() || total()<=0n || quoting || !!sourceError));
            find('.pay-submit').textContent = pending ? 'Kiểm tra giao dịch' : 'Thanh toán';
            for (const button of root.querySelectorAll('[data-method]')) {
                button.setAttribute('aria-pressed', String(button.dataset.method === method));
                button.disabled = !!pending;
            }
            find('.pay-voucher button').disabled = !live || !cart.size || quoting || !!pending;
            find('#pay-voucher-error').textContent = voucherError;
            find('.pay-voucher input').setAttribute('aria-invalid',String(!!voucherError));
        }
        const requestBody = () => ({ma_dl:selected, items:[...cart].map(([id,qty])=>({ma_sku:id,so_luong:qty})),
            ma_voucher:activeVoucher || null, phuong_thuc:method === 'cash' ? 'Tiền Mặt' : 'Chuyển Khoản'});
        async function quote() {
            const current = ++quoteRevision;
            quoted = null;
            discount = 0n;
            voucherError = '';
            quoting = !!activeVoucher && !!hasDraft();
            renderBill();
            if (!quoting) return;
            try {
                const response = await checkout('bao-gia',requestBody());
                if (current !== quoteRevision) return;
                quoted = response;
                discount = cents(response.giam_san_pham);
            } catch (error) {
                if (current !== quoteRevision) return;
                activeVoucher = '';
                voucherError = paymentError(error,'Không thể kiểm tra mã giảm giá. Vui lòng thử lại.');
            } finally {
                if (current === quoteRevision) {quoting=false;renderBill();}
            }
        }
        function invalidateVoucher() {
            void quote();
        }
        async function reloadCatalog() {
            loading = true;
            sourceError = '';
            renderCatalog();
            renderBill();
            try {
                const data = validate(await checkout('danh-muc'));
                if (data.branchCode !== branchCode) throw Error('Dữ liệu không thuộc chi nhánh hiện tại.');
                snapshot = data;
                for (const [id, qty] of cart) {
                    const product = products().find(row=>row.id===id);
                    if (!product) cart.delete(id);
                    else if (qty > product.available) {
                        if (product.available) cart.set(id, product.available);
                        else cart.delete(id);
                    }
                }
                if (!booking()) selected = null;
                const url = new URLSearchParams(location.search);
                const initial = url.get('ma_dl') || url.get('id');
                if (!catalogLoaded && initial && bookings().some(row=>row.id===initial)) {
                    selected = initial;
                    changeTab('appointments');
                }
                catalogLoaded = true;
            } catch (error) {sourceError=paymentError(error,'Không thể tải dữ liệu thanh toán. Vui lòng thử lại.');}
            finally {loading=false;renderCatalog();renderBill();}
        }
        let catalogLoaded = false;
        function changeTab(value) {
            const list = find('#pay-results');
            listScroll[tab] = list.scrollTop;
            tab = value;
            search.value = query[tab];
            renderCatalog();
            list.scrollTop = listScroll[tab];
        }
        function closeDialog(force = false) {
            if (submitting && !force) return;
            dialog?.close();
            dialog?.remove();
            dialog=null;
            returnFocus?.focus();
        }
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
                <header><img class="pay-receipt-logo" src="tainguyen/images/logo/pawnest-logo.svg" alt="PawNest"><p>${escape(options.branchName || '')}</p><h3>PHIẾU THANH TOÁN</h3><p>Chưa thanh toán</p></header>
                <section><p>Thu ngân: ${escape(options.staffName || '—')}</p><p>Khách hàng: ${escape(b?.customer || 'Khách vãng lai')}</p>${b?`<p>Lịch hẹn: ${escape(b.id)}</p>`:''}</section>
                ${b?`<section><h3>DỊCH VỤ</h3>${serviceLines(b,true)}</section>`:''}
                ${cart.size?`<section><h3>SẢN PHẨM</h3>${[...cart].map(([id,qty])=>{const p=products().find(product=>product.id===id);return `<p>${escape(p.name)} · ${escape(p.variant)}</p>${cost(`${qty} × ${amount(cents(p.price))}`,cents(p.price)*BigInt(qty))}`;}).join('')}</section>`:''}
                ${b?.charges.some(charge=>charge.kind==='fee')?`<section><h3>PHỤ PHÍ</h3>${b.charges.filter(charge=>charge.kind==='fee').map(charge=>cost(charge.label,cents(charge.amount))).join('')}</section>`:''}
                <section>${summary()}<div class="pay-receipt-total">${cost('CẦN THANH TOÁN',total())}</div></section>
                <footer>Cảm ơn quý khách!<br>Hẹn gặp lại tại PawNest.</footer>
                </article><div class="pay-dialog-actions"><button type="button" data-pay="close-dialog">Đóng</button><button type="button" class="pay-primary" data-pay="print">In bản xem trước</button></div>`,true);

        }
        function commitSelection(id) {
            selected=id;collapsed=false;invalidateVoucher();renderCatalog();renderBill();
        }
        const receiptLogo = '<img class="pay-receipt-logo" src="tainguyen/images/logo/pawnest-logo.svg" alt="PawNest">';
        const receiptField = (label,value,isId = false) => value ? `<div><dt>${escape(label)}</dt>
            <dd${isId ? ' class="pay-receipt-id"' : ''}>${escape(value)}</dd></div>` : '';
        const receiptLine = (label,value,info = '',deduct = false) => `<div class="pay-receipt-line">
            <span>${escape(label)}${info ? `<small>${escape(info)}</small>` : ''}</span>
            <span class="pay-receipt-money">${amount(deduct ? -cents(value) : cents(value))}</span></div>`;
        const receiptSection = (title,body) => body ? `<section><h3>${escape(title)}</h3>${body}</section>` : '';
        const readReceipt = async id =>
            (await P.api('api/kho.php?' + new URLSearchParams({phan_he:'thanh-toan-le-tan',action:'phieu-thanh-toan',id}))).data;
        const validReceiptQr = value => typeof value === 'string' && /^data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+$/.test(value);
        const receiptUrl = new URL(location.href);
        function showReceipt(data, justPaid = false) {
            const booking = data.booking;
            const charges = booking?.charges || [];
            const items = data.items || [];
            const groom = (booking?.pets || []).map(pet => {
                const lines = charges.filter(line => line.kind === 'grooming' && line.petIds.includes(pet.id));
                return lines.length ? `<div class="pay-receipt-pet"><strong>${escape(pet.name)}</strong>
                    ${lines.map(line => receiptLine(line.label,line.amount)).join('')}</div>` : '';
            }).join('');
            const lodging = charges.filter(line => line.kind === 'lodging').map(line => {
                const names = line.petIds.map(id => booking.pets.find(pet => pet.id === id)?.name).filter(Boolean).join(', ');
                return receiptLine(line.label,line.amount,names);
            }).join('');
            const fees = charges.filter(line => line.kind === 'fee').map(line => receiptLine(line.label,line.amount)).join('');
            const products = items.map(item => receiptLine(item.Ten_SP,item.Thanh_Tien,
                [item.Ten_Phan_Loai,`${item.So_Luong} × ${amount(cents(item.Gia_Ban))}`].filter(Boolean).join(' · '))).join('');
            const transDate = data.gio_thanh_toan?.match(/^(\d{4})-(\d\d)-(\d\d)[ T](\d\d:\d\d)/);
            const stamp = transDate ? `${transDate[4]} · ${transDate[3]}/${transDate[2]}/${transDate[1]}` : data.gio_thanh_toan;
            const invoices = data.ma_hoa_don && booking?.invoiceId
                ? receiptField('Hóa đơn sản phẩm',data.ma_hoa_don,true) + receiptField('Hóa đơn dịch vụ',booking.invoiceId,true)
                : receiptField('Mã hóa đơn',data.ma_hoa_don || booking?.invoiceId,true);
            const qrReady = validReceiptQr(data.qr);
            showDialog(justPaid ? 'Thanh toán thành công' : 'Phiếu thanh toán',`<article class="pay-receipt pay-receipt-final">
                <header>${receiptLogo}<p class="pay-receipt-branch">${escape(data.ten_chi_nhanh)}</p>
                    <h3>PHIẾU THANH TOÁN</h3></header>
                <section><dl class="pay-receipt-meta">${receiptField('Khách hàng',booking?.customer || 'Khách vãng lai')}
                    ${receiptField('Ngày giờ',stamp)}${receiptField('Thu ngân',data.ten_thu_ngan)}
                    ${receiptField('Mã giao dịch',data.ma_thanh_toan,true)}
                    ${receiptField('Mã lịch hẹn',booking?.id,true)}${receiptField('Mã đơn hàng',data.ma_don,true)}
                    ${invoices}</dl></section>
                ${receiptSection('Grooming',groom)}${receiptSection('Lưu trú',lodging)}
                ${receiptSection('Phụ thu',fees)}${receiptSection('Sản phẩm',products)}
                <section class="pay-receipt-totals">
                    ${receiptLine('Tổng cộng',data.tong_cong)}
                    ${cents(data.giam_gia) ? receiptLine('Giảm giá',data.giam_gia,'',true) : ''}
                    ${cents(data.da_thanh_toan_truoc) ? receiptLine(booking?.prepaidLabel || 'Đã thanh toán trước',data.da_thanh_toan_truoc,'',true) : ''}
                    <div class="pay-receipt-paid">${receiptLine('Tổng thanh toán',data.can_thu)}</div>
                    <dl class="pay-receipt-meta">${receiptField('Phương thức',data.phuong_thuc)}</dl>
                    ${data.tien_khach_dua !== null ? receiptLine('Tiền khách đưa',data.tien_khach_dua)
                        + receiptLine('Tiền thừa',data.tien_thua) : ''}
                </section>
                <footer>
                    <div class="pay-receipt-qr" ${qrReady ? '' : 'hidden'}>
                        <img ${qrReady ? `src="${escape(data.qr)}"` : ''} alt="QR mã giao dịch" width="104" height="104">
                        <p>Quét để nhận diện giao dịch.</p>
                    </div>
                    <p class="pay-error" role="status"></p><p>Cảm ơn quý khách!</p>
                </footer>
                </article><div class="pay-dialog-actions"><button type="button" data-pay="close-dialog">Đóng</button>
                <button type="button" class="pay-primary" data-pay="print" ${qrReady ? '' : 'disabled'}>In phiếu</button></div>`,true);
            if (!qrReady) {
                const target = dialog;
                void readReceipt(data.ma_thanh_toan).then(confirmed => {
                    if (!validReceiptQr(confirmed.qr)) throw Error('Không tải được QR nhận diện giao dịch.');
                    if (dialog !== target) return;
                    receipt = confirmed;
                    const qr = target.querySelector('.pay-receipt-qr');
                    qr.querySelector('img').src = confirmed.qr;
                    qr.hidden = false;
                    target.querySelector('[data-pay="print"]').disabled = false;
                }).catch(error => {
                    if (dialog === target) {
                        target.querySelector('.pay-receipt .pay-error').textContent = error.status === 503 ? error.message
                            : paymentError(error,'Không tải được mã QR của giao dịch.');
                        target.querySelector('[data-pay="print"]').disabled = false;
                    }
                });
            }
        }
        async function restoreReceipt() {
            const id = receiptUrl.searchParams.get('phieu');
            if (!id) return;
            try {receipt = await readReceipt(id);}
            catch (error) {
                find('.pay-submit-error').textContent = paymentError(error,'Không thể tải phiếu thanh toán.');
            }
            renderBill();
        }
        function storePending(payload) {
            pending = payload;
            try {
                if (payload) sessionStorage.setItem(storageKey,JSON.stringify(payload));
                else sessionStorage.removeItem(storageKey);
            } catch {}
        }
        async function submitCheckout(payload, target) {
            if (submitting || !target.isConnected) return;
            submitting = true;
            storePending(payload);
            const confirm = target.querySelector('[data-commit]');
            const errorLine = target.querySelector('[role="alert"]');
            target.querySelectorAll('button,input').forEach(el=>el.disabled=true);
            errorLine.textContent = '';
            try {
                receipt = await checkout('hoan-tat',payload);
                receiptUrl.searchParams.set('phieu',receipt.ma_thanh_toan);
                history.replaceState(history.state,'',receiptUrl);
                storePending(null);
                cart.clear();
                selected = null;
                activeVoucher = '';
                discount = 0n;
                quoted = null;
                find('.pay-voucher input').value = '';
                closeDialog(true);
                showReceipt(receipt,true);
                void reloadCatalog();
            } catch (error) {
                const knownFailure = [400,403,404,409,503].includes(error.status);
                if (knownFailure) {
                    storePending(null);
                    closeDialog(true);
                    find('.pay-submit-error').textContent = paymentError(error,'Thanh toán hiện chưa khả dụng. Vui lòng thử lại.');
                    if (activeVoucher) void quote();
                } else {
                    errorLine.textContent = paymentError(error,'Chưa xác định được kết quả. Kiểm tra lại giao dịch.');
                    confirm.textContent = 'Kiểm tra giao dịch';
                    confirm.onclick = () => submitCheckout(payload,target);
                    target.querySelectorAll('[data-pay="close-dialog"]').forEach(el=>el.disabled=false);
                    confirm.disabled=false;
                }
            } finally {
                submitting = false;
                renderBill();
            }
        }
        function decimal(value) {
            return `${value / 100n}.${String(value % 100n).padStart(2,'0')}`;
        }
        async function paymentConfirmation() {
            if (dialog || submitting) return;
            find('.pay-submit-error').textContent = '';
            const footer = label => `<p class="pay-error" role="alert"></p><div class="pay-dialog-actions">
                <button type="button" data-pay="close-dialog">Quay lại</button>
                <button type="button" class="pay-primary" data-commit disabled>${label}</button></div>`;
            if (pending) {
                showDialog('Kiểm tra giao dịch',footer('Kiểm tra giao dịch'));
                const current = dialog;
                const check = current.querySelector('[data-commit]');
                check.disabled = false;
                check.onclick = () => submitCheckout(pending,current);
                return;
            }
            if (!hasDraft() || total()<=0n || quoting) return;
            if (find('.pay-voucher input').value.trim() && !activeVoucher) {
                voucherError = 'Hãy áp dụng hoặc xóa mã voucher trước khi thanh toán.';
                renderBill();
                return;
            }
            const body = requestBody();
            showDialog('Xác nhận thanh toán','<p role="status">Đang kiểm tra hóa đơn…</p>');
            const target = dialog;
            try {
                const q = quoted || await checkout('bao-gia',body);
                if (dialog !== target) return;
                const due = cents(q.can_thu);
                const cash = method === 'cash';
                const exact = amount(due).replace(/ đ$/,'');
                const rounded = String((due / 5000000n + 1n) * 5000000n);
                const next = String(BigInt(rounded) + 5000000n);
                target.querySelector('[role="status"]').outerHTML =
                    `<div class="pay-cost"><span>Khách hàng</span><span>${escape(q.booking?.customer || 'Khách vãng lai')}</span></div>`
                    + `<div class="pay-cost"><span>Phương thức</span><span>${cash?'Tiền mặt':'Chuyển khoản'}</span></div>
                    <div class="pay-confirm-total">${cost('Cần thu',due)}</div>
                    ${!cash && q.qr?.startsWith('data:image/svg+xml;base64,') ? `<img class="pay-transfer-qr" src="${escape(q.qr)}" width="160" height="160" alt="Mã đối soát giao dịch chuyển khoản">` : ''}
                    ${cash ? `<label class="pay-tender-label" for="pay-tender">Tiền khách đưa</label>
                        <input id="pay-tender" type="text" inputmode="decimal" autocomplete="off" aria-describedby="pay-tender-state">
                        <div class="pay-quick-cash">${[String(due),rounded,next].map((value,i)=>
                            `<button type="button" data-tender="${value}">${i===0?'Vừa đủ':amount(BigInt(value))}</button>`).join('')}</div>
                        <p id="pay-tender-state" role="status">Tiền thừa —</p>` : '<p>Chỉ xác nhận sau khi đã nhận được tiền chuyển khoản.</p>'}
                    ${footer('Xác nhận thanh toán')}`;
                const confirm = target.querySelector('[data-commit]');
                const tender = target.querySelector('#pay-tender');
                let paid = null;
                function update() {
                    const raw = tender.value.trim().replace(/[.\s]/g,'').replace(',','.');
                    paid = /^\d{1,13}(\.\d{1,2})?$/.test(raw) ? cents(raw) : null;
                    target.querySelector('#pay-tender-state').textContent = paid === null ? 'Tiền thừa —' : paid < due
                        ? 'Còn thiếu ' + amount(due-paid) : 'Tiền thừa ' + amount(paid-due);
                    tender.setAttribute('aria-invalid',String(paid === null || paid < due));
                    confirm.disabled = paid === null || paid < due;
                }
                if (cash) {
                    tender.addEventListener('input',update);
                    target.querySelectorAll('[data-tender]').forEach(el => {
                        el.onclick = () => {
                            tender.value = el.dataset.tender === String(due) ? exact : amount(BigInt(el.dataset.tender)).replace(/ đ$/,'');
                            update();
                            tender.focus();
                        };
                    });
                    tender.focus();
                } else confirm.disabled = false;
                confirm.onclick = () => submitCheckout({...body,...(cash ? {tien_khach_dua:decimal(paid)} : {}),
                    quote_key:q.quote_key,request_key:crypto.randomUUID(),xac_nhan:true},target);
            } catch (error) {
                if (dialog === target) target.querySelector('[role="status"]').textContent = paymentError(error,'Không thể kiểm tra số tiền thanh toán. Vui lòng thử lại.');
            }
        }
        const click = event => {
            const el = event.target.closest('button');
            if (!el || (!root.contains(el) && !dialog?.contains(el)) || el.disabled) return;
            if (el.dataset.tab) return changeTab(el.dataset.tab);
            if ('category' in el.dataset) {category=el.dataset.category;renderCatalog();find('#pay-results').scrollTop=0;find(`[data-category="${CSS.escape(category)}"]`)?.focus();return;}
            const id=el.dataset.id, action=el.dataset.pay;
            if (action==='close-dialog') return closeDialog();
            if (action==='print') {
                const target = dialog;
                const images = [...target.querySelectorAll('.pay-receipt img[src]')];
                void Promise.allSettled(images.map(image=>image.decode())).then(()=>{
                    if (dialog === target && target.open) window.print();
                });
                return;
            }
            if (action==='clear-search') {query[tab]='';search.value='';renderCatalog();find('#pay-results').scrollTop=0;search.focus();return;}
            if (action==='preview') return receipt && !hasDraft() ? showReceipt(receipt) : preview();
            if (pending && !el.classList.contains('pay-submit') && !dialog?.contains(el)) return;
            if (action==='method') {method=el.dataset.method;invalidateVoucher();return;}
            if (el.classList.contains('pay-submit')) return paymentConfirmation();
            if (action==='reset') return confirm('Xóa hóa đơn nháp?','Thao tác này không hủy lịch hẹn.','Xóa hóa đơn',()=>{
                cart.clear();selected=null;collapsed=false;activeVoucher='';method='cash';find('.pay-voucher input').value='';invalidateVoucher();renderCatalog();renderBill();search.focus();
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

        search.addEventListener('input',()=>{
            query[tab]=search.value;
            renderCatalog();
            find('#pay-results').scrollTop=0;
        });
        const voucherInput = find('.pay-voucher input');
        voucherInput.addEventListener('input',() => {
            if (activeVoucher !== voucherInput.value.trim()) {activeVoucher='';invalidateVoucher();}
        });
        find('.pay-voucher').addEventListener('submit',event=>{
            event.preventDefault();
            if (!live || pending) return;
            activeVoucher=voucherInput.value.trim();
            void quote();
        });
        document.addEventListener('keydown',keydown);
        renderCatalog();renderBill();
        const restore = async event => {
            if (!event.persisted || !live) return;
            await reloadCatalog();
            await quote();
        };
        if (live) {
            void reloadCatalog();
            void restoreReceipt();
            window.addEventListener('pageshow',restore);
        }
        const controller = {destroy() {
            document.removeEventListener('keydown',keydown);
            window.removeEventListener('pageshow',restore);
            root.removeEventListener('click',click);
            closeDialog();
            root.replaceChildren();
            instances.delete(root);
        }};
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
