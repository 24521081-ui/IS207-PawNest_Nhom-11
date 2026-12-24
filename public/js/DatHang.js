'use strict';

(() => {
    const checkoutForm = $('#checkout-form');
    const checkoutStatus = $('#checkout-status');
    const voucherFields = $('#checkout-voucher-fields');
    const addressField = checkoutForm.elements.address_id;
    const shippingField = checkoutForm.elements.shipping_id;
    const addressPanel = $('#checkout-address-panel');
    const quoteButton = $('#checkout-quote');
    const submitButton = checkoutForm.querySelector('[type="submit"]');
    const onlinePayment = checkoutForm.querySelector('[name="payment"][value="Trực Tuyến"]');
    const paymentHint = $('#checkout-payment-hint');
    const pendingKey = 'pawnest-pending-order-' + source.accountId;
    const nguonDinhVi = '<p class="hint">Định vị · Powered by <a class="link" href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">Geoapify</a> · <a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></p>';
    const muaTheoKhoangCach = Array.isArray(buyNow) && buyNow[0]?.criterion === 'khoang-cach';
    const orderApi = (action, body) => P.api('api/don-hang.php?action=' + action, body ? {method:'POST', body} : {});
    let checkoutLines = [], addresses = [], shippingMethods = [], quote = null, pendingOrder = null;
    let busy = false, quoting = false, finished = false, quoteFailed = false;
    let quoteSeq = 0, quoteTimer = null;

    function selectedShipping() {
        return shippingMethods.find(method => method.Ma_PTG === shippingField.value);
    }

    function pickup(method) {
        return Number(method?.Nhan_Tai_Cua_Hang) === 1;
    }

    function canRequestQuote() {
        const destination = selectedShipping();
        if (!destination || !checkoutLines.length) return false;
        return pickup(destination) || !!addressField.value;
    }

    function checkoutControls() {
        const fields = $('#checkout-fields');
        const destination = selectedShipping();
        const requiresAddress = !!destination && !pickup(destination);
        addressPanel.hidden = !requiresAddress;
        addressField.required = requiresAddress;
        fields.disabled = busy || !!pendingOrder || finished;
        voucherFields.disabled = fields.disabled;
        quoteButton.hidden = finished || !!pendingOrder || !quoteFailed;
        quoteButton.textContent = 'Thử tính lại báo giá';
        quoteButton.disabled = fields.disabled || quoting || !canRequestQuote();
        voucherFields.querySelectorAll('[data-checkout-apply-voucher]').forEach(button => {
            button.disabled = fields.disabled || quoting || !canRequestQuote();
        });
        submitButton.hidden = finished;
        submitButton.disabled = busy || quoting || finished || (!quote && !pendingOrder);
        submitButton.textContent = pendingOrder ? 'Kiểm tra lại kết quả đặt đơn' :
            quote?.partial ? 'Đặt các đơn đã báo giá' : 'Xác nhận đặt đơn';
        checkoutForm.setAttribute('aria-busy', String(busy || quoting));
        const address = addresses.find(row => row.Ma_DC === addressField.value);
        $('#checkout-address').textContent = address ? address.Ten_Nguoi_Nhan + ' · ' + address.SDT :
            addresses.length ? 'Chọn địa chỉ nhận hàng.' : 'Thêm địa chỉ nhận hàng trong sổ địa chỉ.';
    }

    function setCheckoutStatus(text, tone = 'info') {
        checkoutStatus.textContent = text;
        checkoutStatus.dataset.tone = tone;
    }

    function invalidateCheckoutQuote(statusMessage) {
        clearTimeout(quoteTimer);
        quoteTimer = null;
        quoteSeq += 1;
        quoting = false;
        quote = null;
        quoteFailed = false;
        P.mount('#checkout-quotes', '');
        for (const name of ['subtotal', 'shipping', 'total']) $('#checkout-' + name).textContent = 'Chưa xác định';
        setCheckoutStatus(statusMessage ?? (
            !selectedShipping() ? 'Chọn cách nhận hàng để tự động tính phí giao và tổng tiền.' :
                !canRequestQuote() ? 'Chọn địa chỉ nhận hàng để tự động tính phí giao và tổng tiền.' :
                    'Đang tính phí giao và tổng tiền...'
        ));
        checkoutControls();
    }

    function displayCheckoutError(error) {
        setCheckoutStatus(error.message || 'Chưa kết nối được máy chủ.', 'warning');
        if (error.status === 401) P.profileError(error);
    }

    function renderCheckoutLines() {
        P.mount('#checkout-items', checkoutLines.map(line => `<div class="checkout-line">
            <span class="checkout-line-detail">${line.image ? `<img class="checkout-line-image" src="${esc(line.image)}" alt="">` : ''}
                <span>${esc(line.name)} × ${line.quantity}<br><small>${esc([line.variant, line.branchName].filter(Boolean).join(' · '))}</small>
                    ${line.illustrative ? '<br><small>Ảnh minh họa</small>' : ''}</span>
            </span>
            <b class="checkout-line-price">${money(Number(line.price) * line.quantity)}</b>
        </div>`).join('') + (muaTheoKhoangCach ? nguonDinhVi : ''));
        const branches = new Map(checkoutLines.map(line => [line.branch_id, line.branchName]));
        P.mount('#checkout-vouchers', [...branches].map(([id, name], index) => `<div class="checkout-voucher">
            <label for="checkout-voucher-${index}">${esc(name || id)}</label>
            <div class="checkout-voucher-row">
                <input id="checkout-voucher-${index}" type="text" placeholder="Nhập mã" autocomplete="off" maxlength="30"
                    data-checkout-voucher="${esc(id)}" pattern="[\\p{L}\\p{N}_\\x2D]{1,30}">
                <button class="btn outline" type="button" data-checkout-apply-voucher>Áp dụng</button>
            </div>
        </div>`).join(''));
    }

    function setMethodOptions(methods, addresses) {
        shippingField.append(...methods.map(method => new Option(method.Ten_PTG, method.Ma_PTG)));
        const preferred = methods.find(method => !pickup(method) && addresses.length) ?? methods.find(pickup) ?? methods[0];
        shippingField.value = preferred?.Ma_PTG ?? '';
    }

    async function renderCheckout() {
        if (source.role !== 'VT01') {
            if (!source.accountId) {
                if (typeof P.openAuthModal === 'function') {
                    P.openAuthModal('login', {
                        returnUrl: P.url('dat-hang'),
                        status: 'Vui lòng đăng nhập để tiếp tục thanh toán.',
                    });
                } else {
                    location.assign(P.url('dang-nhap', {next:'dat-hang'}));
                }
            }
            else checkoutStatus.textContent = 'Thanh toán dành cho tài khoản khách hàng.';
            return;
        }
        busy = true;
        let shouldAutoQuote = false;
        checkoutControls();
        try {
            // Lỗi cấu hình chỉ khóa QR demo; COD vẫn tiếp tục hoạt động.
            try {
                const {data} = await P.api('api/thanh-toan.php?action=cau-hinh');
                onlinePayment.disabled = data.demo !== true;
                paymentHint.textContent = data.demo === true ?
                    'Quét mã QR để thanh toán trực tuyến và xác nhận trong 15 phút.' :
                    'Thanh toán chuyển khoản QR tạm chưa khả dụng. Bạn có thể chọn COD.';
            } catch (error) {
                onlinePayment.disabled = true;
                paymentHint.textContent = 'Chưa kiểm tra được phương thức thanh toán trực tuyến. Bạn có thể chọn COD.';
                if (error.status === 401) throw error;
            }
            const saved = JSON.parse(sessionStorage.getItem(pendingKey) || 'null');
            if (saved?.body?.quote_id && Array.isArray(saved.body.lines)) {
                pendingOrder = saved;
                checkoutStatus.textContent = 'Lần đặt đơn trước chưa có kết quả. Kiểm tra lại bằng cùng yêu cầu để tránh tạo đơn trùng.';
                return;
            }
            const [{data: rows}, {data: suggested}, {data: methods}] = await Promise.all([
                P.api('api/dia-chi.php?action=danh-sach'),
                P.api('api/dia-chi.php?action=goi-y-thanh-toan'),
                orderApi('phuong-thuc-giao')
            ]);
            addresses = rows;
            shippingMethods = methods;
            for (const address of addresses) {
                const label = [address.Dia_Chi, address.Phuong_Xa, address.Tinh_Thanh].filter(Boolean).join(', ');
                addressField.append(new Option(label, address.Ma_DC));
            }
            addressField.value = addresses.some(address => address.Ma_DC === suggested?.Ma_DC) ? suggested.Ma_DC : '';
            setMethodOptions(shippingMethods, addresses);

            if (Array.isArray(buyNow) && buyNow[0]?.price != null) {
                const choice = buyNow[0];
                checkoutLines = [{
                    sku_id: choice.sku, branch_id: choice.branch, quantity: Number(choice.qty),
                    price: choice.price, branchName: choice.branchName ?? choice.branch,
                    name: source.catalogProducts?.find(product => product.id === choice.id)?.name ?? 'Sản phẩm đã chọn',
                    variant: cartCatalog?.variants?.[choice.id]?.find(row => row.id === choice.sku)?.name,
                    ...catalogLineImage(choice.id, choice.sku)
                }];
            } else {
                await loadServerCart();
                const selected = new Map(JSON.parse(sessionStorage.getItem('pawnest-checkout-lines') || '[]'));
                checkoutLines = state.cart.filter(item => item.available &&
                    selected.get(cartLineKey(item)) === item.version).map(item => ({
                    sku_id: item.sku, branch_id: item.branch, quantity: Number(item.qty), version:item.version,
                    price: item.product.price, name: item.product.name, variant: item.product.variant,
                    image: item.product.image, illustrative: item.product.illustrative
                }));
                if (checkoutLines.length !== selected.size) {
                    checkoutLines = [];
                    checkoutStatus.textContent = 'Giỏ hàng đã thay đổi. Quay lại giỏ để chọn lại sản phẩm.';
                    return;
                }
            }
            if (!checkoutLines.length) {
                checkoutForm.hidden = true;
                $('#checkout-empty').hidden = false;
                return;
            }
            renderCheckoutLines();
            if (canRequestQuote()) {
                shouldAutoQuote = true;
            } else {
                setCheckoutStatus(!shippingMethods.length ?
                    'Chưa có phương thức nhận hàng khả dụng.' :
                    'Chọn địa chỉ nhận hàng để tự động tính phí giao và tổng tiền.');
            }
        } catch (error) {
            displayCheckoutError(error);
        } finally {
            busy = false;
            checkoutControls();
        }
        if (shouldAutoQuote) {
            void getCheckoutQuote();
        }
    }

    function makeQuoteBody() {
        const vouchers = new Map([...checkoutForm.querySelectorAll('[data-checkout-voucher]')]
            .map(field => [field.dataset.checkoutVoucher, field.value.trim()]));
        const fromBuyNow = Array.isArray(buyNow) && buyNow[0]?.price != null;
        return {
            source: fromBuyNow ? 'mua-ngay' : 'gio-hang', payment: checkoutForm.elements.payment.value,
            shipping_id: shippingField.value,
            request_key: Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join(''),
            ...(!pickup(selectedShipping()) ? {address_id:addressField.value} : {}),
            note: checkoutForm.elements.note.value.trim(),
            lines: checkoutLines.map(({sku_id, branch_id, quantity, version}) => ({
                sku_id, branch_id, quantity, ...(version ? {version} : {}),
                ...(vouchers.get(branch_id) ? {voucher:vouchers.get(branch_id)} : {})
            }))
        };
    }

    function showCheckoutQuote(data) {
        const coKhoangCach = data.branches.some(branch =>
            branch.success && !branch.demo && Number.isFinite(branch.Khoang_Cach));
        P.mount('#checkout-quotes', data.branches.map(branch => `<section>
            <h3>${esc(branch.Ten_CN)}</h3>
            ${branch.success ? `
                <p>${esc(branch.Dia_Chi_Giao_Hang)}</p>
                ${branch.items.map(item => `<p>${esc(item.name)} × ${item.quantity} · ${money(item.price)}</p>`).join('')}
                <p>Phí giao ${money(branch.Phi_Giao)} · Giảm giá ${money(Number(branch.Giam_Tien_Hang || 0) + Number(branch.Giam_Phi_Giao || 0))}</p>
                <p><strong>Tổng ${money(branch.Tong_Tien)}</strong></p>
            ` : `<p class="error">${esc(branch.message)}</p>`}
        </section>`).join('') + (coKhoangCach && !muaTheoKhoangCach ? nguonDinhVi : ''));
        const accepted = data.branches.some(branch => branch.success);
        $('#checkout-subtotal').textContent = accepted ? money(data.subtotal) : 'Chưa xác định';
        $('#checkout-shipping').textContent = accepted ? money(data.shipping) : 'Chưa xác định';
        $('#checkout-total').textContent = accepted ? money(data.total) : 'Chưa xác định';
    }

    async function getCheckoutQuote({manual = false} = {}) {
        if (busy || finished || pendingOrder) return;
        clearTimeout(quoteTimer);
        quoteTimer = null;
        if (!canRequestQuote()) return;
        if (manual ? !checkoutForm.reportValidity() : !checkoutForm.checkValidity()) {
            checkoutStatus.textContent = 'Kiểm tra lại thông tin nhận hàng hoặc mã giảm giá.';
            return;
        }
        const seq = ++quoteSeq;
        quote = null;
        quoteFailed = false;
        quoting = true;
        P.mount('#checkout-quotes', '');
        for (const name of ['subtotal', 'shipping', 'total']) $('#checkout-' + name).textContent = 'Chưa xác định';
        checkoutStatus.textContent = 'Đang tính phí giao và tổng tiền...';
        checkoutControls();
        setCheckoutStatus('Đang kiểm tra giá, tồn và phí giao…');
        try {
            const body = makeQuoteBody();
            const {data} = await orderApi('bao-gia', body);
            if (seq !== quoteSeq || finished || pendingOrder) return;
            showCheckoutQuote(data);
            const accepted = data.branches.filter(branch => branch.success);
            const partial = accepted.length < data.branches.length;
            if (accepted.length) {
                quote = {
                    partial,
                    excluded: data.branches.filter(branch => !branch.success),
                    body: {
                        ...body, quote_id:data.quote_id,
                        lines: accepted.flatMap(branch => branch.items.map(item => ({
                            sku_id:item.sku, branch_id:item.branch, quantity:item.quantity, price:item.price,
                            ...(item.version ? {version:item.version} : {}),
                            ...(item.voucher ? {voucher:item.voucher} : {})
                        })))
                    }
                };
            }
            quoteFailed = !accepted.length;
            setCheckoutStatus(!accepted.length ? 'Chưa có chi nhánh nhận đơn. Kiểm tra lỗi từng chi nhánh.' :
                partial ? 'Chỉ các chi nhánh có báo giá hợp lệ được gửi khi bạn xác nhận.' :
                    'Kiểm tra thông tin và tổng tiền trước khi đặt.', partial || !accepted.length ? 'warning' : 'info');
        } catch (error) {
            if (seq !== quoteSeq || finished || pendingOrder) return;
            quoteFailed = true;
            displayCheckoutError(error);
        } finally {
            if (seq === quoteSeq) {
                quoting = false;
                checkoutControls();
            }
        }
    }

    function scheduleAutoQuote(delayMs = 0) {
        if (busy || finished || pendingOrder) return;
        invalidateCheckoutQuote();
        if (!canRequestQuote()) return;
        if (delayMs > 0) {
            quoteTimer = setTimeout(() => void getCheckoutQuote(), delayMs);
        } else {
            void getCheckoutQuote();
        }
    }

    async function showCheckoutResult(branches, excluded) {
        const results = branches.concat(excluded);
        P.mount('#checkout-quotes', results.map(branch => `<section>
            <h3>${esc(branch.Ten_CN ?? branch.Ma_CN)}</h3>
            ${branch.success ? `<p data-checkout-order-status="${esc(branch.order.Ma_DH)}">Đã tạo đơn ${esc(branch.order.Ma_DH)} · ${esc(branch.order.Trang_Thai)}</p>
                <a href="${esc(P.url('tai-khoan-chi-tiet-don-hang', {id:branch.order.Ma_DH}))}">Xem đơn hàng</a>` :
                `<p class="error">${esc(branch.message)}</p>`}
        </section>`).join(''));
        await Promise.all(branches.filter(branch => branch.success &&
            branch.order.Phuong_Thuc_TT === 'Trực Tuyến').map(async branch => {
            const panel = document.createElement('div');
            $('#checkout-quotes').append(panel);
            await P.showOrderDemoPayment(panel, branch.order.Ma_DH, capNhat => {
                const dongTrangThai = [...document.querySelectorAll('[data-checkout-order-status]')]
                    .find(el => el.dataset.checkoutOrderStatus === branch.order.Ma_DH);
                if (dongTrangThai && capNhat?.Trang_Thai_Don) {
                    dongTrangThai.textContent = `Đã tạo đơn ${branch.order.Ma_DH} · ${capNhat.Trang_Thai_Don}`;
                }
            });
        }));
    }

    function finishCheckout(branches, attempt) {
        const successes = branches.filter(branch => branch.success);
        const closed = new Set(successes.map(branch => branch.Ma_CN));
        if (attempt.body.source === 'gio-hang') {
            const selected = JSON.parse(sessionStorage.getItem('pawnest-checkout-lines') || '[]');
            const sent = new Set(attempt.body.lines.filter(line => closed.has(line.branch_id))
                .map(line => JSON.stringify([line.sku_id, line.branch_id, line.version])));
            const remaining = selected.filter(([key, version]) => {
                let parsed;
                try { parsed = JSON.parse(key); } catch { return true; }
                if (!Array.isArray(parsed)) return true;
                const [,sku,branch] = parsed;
                return !sent.has(JSON.stringify([sku, branch, version]));
            });
            sessionStorage.setItem('pawnest-checkout-lines', JSON.stringify(remaining));
        } else if (successes.length) {
            const current = JSON.parse(sessionStorage.getItem('pawnest-buy-now') || 'null')?.[0];
            const line = attempt.body.lines[0];
            if (current?.sku === line.sku_id && current.branch === line.branch_id &&
                Number(current.qty) === line.quantity) sessionStorage.removeItem('pawnest-buy-now');
        }
    }

    async function placeCheckoutOrder(event) {
        event.preventDefault();
        if (busy || quoting || finished || (!quote && !pendingOrder)) return;
        clearTimeout(quoteTimer);
        quoteTimer = null;
        quoteSeq += 1;
        busy = true;
        const attempt = pendingOrder ?? quote;
        try {
            sessionStorage.setItem(pendingKey, JSON.stringify(attempt));
        } catch {
            setCheckoutStatus('Chưa lưu được mã kiểm tra kết quả. Hãy bật lưu trữ phiên rồi thử lại.', 'warning');
            busy = false;
            return;
        }
        pendingOrder = attempt;
        checkoutControls();
        setCheckoutStatus('Đang xác nhận với từng chi nhánh…');
        try {
            const {data} = await orderApi('dat-don', attempt.body);
            const branches = data.branches;
            const expected = new Set(attempt.body.lines.map(line => line.branch_id.toUpperCase()));
            const unavailable = branches.find(branch => !branch.success && branch.status === 503 && branch.message);
            if (branches.length !== expected.size || !branches.every(branch =>
                expected.delete(branch.Ma_CN) && (branch.success ? !!branch.order?.Ma_DH : branch.status < 500))) {
                throw new Error(unavailable ? unavailable.message : 'Chưa xác định được kết quả của tất cả chi nhánh. Hãy kiểm tra lại.');
            }
            const successes = branches.filter(branch => branch.success);
            const failedBranches = branches.filter(branch => !branch.success).concat(attempt.excluded ?? []);
            finishCheckout(branches, attempt);
            sessionStorage.removeItem(pendingKey);
            pendingOrder = null;
            quote = null;
            finished = successes.length > 0 || !checkoutLines.length;
            quoteFailed = !finished;
            const onlinePending = successes.filter(branch =>
                branch.order?.Phuong_Thuc_TT === 'Trực Tuyến' && branch.order?.Trang_Thai === 'Chờ Thanh Toán');
            if (successes.length > 0) {
                const accountKey = source.accountId ?? 'guest';
                const orderIds = successes.map(branch => branch.order.Ma_DH);
                const resultParams = orderIds.length > 1
                    ? { id: orderIds[0], ids: orderIds.join(',') }
                    : { id: orderIds[0] };
                const resultPayload = {
                    mode: onlinePending.length ? 'payment' : 'order',
                    createdAt: Date.now(),
                    accountId: accountKey,
                    orders: successes.map(branch => ({
                        Ma_DH: branch.order.Ma_DH,
                        Ma_CN: branch.Ma_CN ?? branch.order.Ma_CN ?? '',
                        Ten_CN: branch.Ten_CN ?? branch.Ma_CN ?? '',
                        Trang_Thai: branch.order.Trang_Thai ?? 'Chờ Xử Lý',
                        Phuong_Thuc_TT: branch.order.Phuong_Thuc_TT ?? attempt.body.payment ?? 'COD',
                        Tong_Tien: branch.order.Tong_Tien ?? null,
                    })),
                    failed: failedBranches.map(branch => ({
                        Ma_CN: branch.Ma_CN ?? '',
                        Ten_CN: branch.Ten_CN ?? branch.Ma_CN ?? '',
                        message: branch.message ?? 'Không thể tạo đơn ở chi nhánh này.',
                    })),
                };
                try {
                    sessionStorage.setItem('pawnest-last-order-result-' + accountKey, JSON.stringify(resultPayload));
                } catch {}
                if (!onlinePending.length) {
                    const resultUrl = P.url('ket-qua-dat-hang', resultParams);
                    try {
                        sessionStorage.setItem('pawnest-last-order-result-url-' + accountKey, resultUrl);
                    } catch {}
                    void loadServerCart().catch(() => {});
                    location.assign(resultUrl);
                    return;
                }
            }
            await showCheckoutResult(branches, attempt.excluded ?? []);
            setCheckoutStatus(successes.length ?
                successes.length === branches.length && !attempt.excluded?.length ?
                    `Đã tạo ${successes.length} đơn.` : `Đã tạo ${successes.length} đơn. Kiểm tra các chi nhánh chưa đặt được.` :
                'Chưa tạo được đơn. Kiểm tra thông báo và tính lại phí giao nếu cần.', successes.length < branches.length || attempt.excluded?.length ? 'warning' : 'info');
            void loadServerCart().catch(() => {});
        } catch (error) {
            setCheckoutStatus((error.message || 'Chưa nhận được phản hồi.') +
                ' Giữ nguyên yêu cầu và dùng nút kiểm tra lại để tránh đặt trùng.', 'warning');
            if (error.status === 401) P.profileError(error);
        } finally {
            busy = false;
            checkoutControls();
        }
    }

    $('#checkout-fields').addEventListener('change', event => {
        const target = event.target;
        if (target === shippingField || target === addressField || target?.name === 'payment') {
            scheduleAutoQuote(0);
        }
    });
    $('#checkout-fields').addEventListener('input', event => {
        const target = event.target;
        if (target?.name === 'note') {
            scheduleAutoQuote(500);
        }
    });
    voucherFields.addEventListener('input', event => {
        if (event.target?.matches?.('[data-checkout-voucher]')) {
            scheduleAutoQuote(500);
        }
    });
    voucherFields.addEventListener('click', event => {
        const applyBtn = event.target.closest('[data-checkout-apply-voucher]');
        if (applyBtn && !applyBtn.disabled) void getCheckoutQuote({manual: true});
    });
    quoteButton.addEventListener('click', () => void getCheckoutQuote({manual: true}));
    checkoutForm.addEventListener('submit', placeCheckoutOrder);
    void renderCheckout();
})();
