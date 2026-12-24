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
    const pendingKey = 'pawnest-pending-order-' + source.accountId;
    const nguonDinhVi = '<p class="hint">Định vị · Powered by <a class="link" href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">Geoapify</a> · <a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></p>';
    const muaTheoKhoangCach = Array.isArray(buyNow) && buyNow[0]?.criterion === 'khoang-cach';
    const orderApi = (action, body) => P.api('api/don-hang.php?action=' + action, body ? {method:'POST', body} : {});
    let checkoutLines = [], addresses = [], shippingMethods = [], quote = null, pendingOrder = null;
    let busy = false, finished = false;

    function selectedShipping() {
        return shippingMethods.find(method => method.Ma_PTG === shippingField.value);
    }

    function pickup(method) {
        return Number(method?.Nhan_Tai_Cua_Hang) === 1;
    }

    function checkoutControls() {
        const fields = $('#checkout-fields');
        const destination = selectedShipping();
        const requiresAddress = !!destination && !pickup(destination);
        addressPanel.hidden = !requiresAddress;
        addressField.required = requiresAddress;
        fields.disabled = busy || !!pendingOrder || finished;
        voucherFields.disabled = fields.disabled;
        quoteButton.disabled = fields.disabled || !destination || !checkoutLines.length ||
            (requiresAddress && !addressField.value);
        voucherFields.querySelectorAll('[data-checkout-apply-voucher]').forEach(button => { button.disabled = quoteButton.disabled; });
        submitButton.disabled = busy || finished || (!quote && !pendingOrder);
        submitButton.textContent = pendingOrder ? 'Kiểm tra lại kết quả đặt đơn' :
            quote?.partial ? 'Đặt các đơn đã báo giá' : 'Xác nhận đặt đơn';
        checkoutForm.setAttribute('aria-busy', String(busy));
        const address = addresses.find(row => row.Ma_DC === addressField.value);
        $('#checkout-address').textContent = address ? address.Ten_Nguoi_Nhan + ' · ' + address.SDT :
            addresses.length ? 'Chọn địa chỉ nhận hàng.' : 'Thêm địa chỉ nhận hàng trong sổ địa chỉ.';
    }

    function setCheckoutStatus(text, tone = 'info') {
        checkoutStatus.textContent = text;
        checkoutStatus.dataset.tone = tone;
    }

    function invalidateCheckoutQuote() {
        quote = null;
        P.mount('#checkout-quotes', '');
        for (const name of ['subtotal', 'shipping', 'total']) $('#checkout-' + name).textContent = 'Chưa xác định';
        setCheckoutStatus('Tính phí giao hàng trước khi xác nhận đơn.');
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
            if (!source.accountId) location.assign(P.url('dang-nhap', {next:'dat-hang'}));
            else checkoutStatus.textContent = 'Thanh toán dành cho tài khoản khách hàng.';
            return;
        }
        busy = true;
        checkoutControls();
        try {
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
            checkoutStatus.textContent = shippingMethods.length ?
                'Chọn cách nhận hàng rồi tính phí giao để kiểm tra tổng tiền.' :
                'Chưa có phương thức nhận hàng khả dụng.';
        } catch (error) {
            displayCheckoutError(error);
        } finally {
            busy = false;
            checkoutControls();
        }
    }

    function makeQuoteBody() {
        const vouchers = new Map([...checkoutForm.querySelectorAll('[data-checkout-voucher]')]
            .map(field => [field.dataset.checkoutVoucher, field.value.trim()]));
        const fromBuyNow = Array.isArray(buyNow) && buyNow[0]?.price != null;
        return {
            source: fromBuyNow ? 'mua-ngay' : 'gio-hang', payment: 'COD',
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

    async function getCheckoutQuote() {
        if (busy || pendingOrder || !checkoutForm.reportValidity()) return;
        invalidateCheckoutQuote();
        busy = true;
        checkoutControls();
        setCheckoutStatus('Đang kiểm tra giá, tồn và phí giao…');
        try {
            const body = makeQuoteBody();
            const {data} = await orderApi('bao-gia', body);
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
            setCheckoutStatus(!accepted.length ? 'Chưa có chi nhánh nhận đơn. Kiểm tra lỗi từng chi nhánh.' :
                partial ? 'Chỉ các chi nhánh có báo giá hợp lệ được gửi khi bạn xác nhận.' :
                    'Kiểm tra thông tin và tổng tiền trước khi đặt.', partial || !accepted.length ? 'warning' : 'info');
        } catch (error) {
            displayCheckoutError(error);
        } finally {
            busy = false;
            checkoutControls();
        }
    }

    function showCheckoutResult(branches, excluded) {
        const results = branches.concat(excluded);
        P.mount('#checkout-quotes', results.map(branch => `<section>
            <h3>${esc(branch.Ten_CN ?? branch.Ma_CN)}</h3>
            ${branch.success ? `<p>Đã tạo đơn ${esc(branch.order.Ma_DH)} · ${esc(branch.order.Trang_Thai)}</p>
                <a href="${esc(P.url('tai-khoan-chi-tiet-don-hang', {id:branch.order.Ma_DH}))}">Xem đơn hàng</a>` :
                `<p class="error">${esc(branch.message)}</p>`}
        </section>`).join(''));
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
        if (busy || finished || (!quote && !pendingOrder)) return;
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
            if (branches.length !== expected.size || !branches.every(branch =>
                expected.delete(branch.Ma_CN) && (branch.success ? !!branch.order?.Ma_DH : branch.status < 500))) {
                throw new Error('Chưa xác định được kết quả của tất cả chi nhánh. Hãy kiểm tra lại.');
            }
            const successes = branches.filter(branch => branch.success);
            finishCheckout(branches, attempt);
            sessionStorage.removeItem(pendingKey);
            pendingOrder = null;
            quote = null;
            showCheckoutResult(branches, attempt.excluded ?? []);
            finished = successes.length > 0 || !checkoutLines.length;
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


    checkoutForm.addEventListener('input', invalidateCheckoutQuote);
    checkoutForm.addEventListener('change', invalidateCheckoutQuote);
    voucherFields.addEventListener('click', event => {
        if (event.target.closest('[data-checkout-apply-voucher]') && !quoteButton.disabled) void getCheckoutQuote();
    });
    quoteButton.addEventListener('click', () => void getCheckoutQuote());
    checkoutForm.addEventListener('submit', placeCheckoutOrder);
    void renderCheckout();
})();
