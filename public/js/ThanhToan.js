'use strict';

P.showOrderDemoPayment = async function (panel, id, onStatusChange = null) {
    panel.className = 'panel';
    panel.innerHTML = `<h3>Thanh toán chuyển khoản QR · ${esc(id)}</h3>
        <p class="notice" data-demo-notice>Quét mã QR để thanh toán trực tuyến và xác nhận trong 15 phút.</p>
        <div data-demo-payment role="status"></div>
        <p class="error" data-demo-error role="alert" hidden></p>
        <div class="button-row" data-demo-actions>
            <button type="button" class="btn" data-confirm-demo hidden>Xác nhận đã thanh toán</button>
            <button type="button" class="btn outline" data-refresh-demo>Kiểm tra thanh toán / tải lại QR</button>
        </div>`;
    const notice = panel.querySelector('[data-demo-notice]');
    const details = panel.querySelector('[data-demo-payment]');
    const errorBox = panel.querySelector('[data-demo-error]');
    const actionsRow = panel.querySelector('[data-demo-actions]');
    const confirmButton = panel.querySelector('[data-confirm-demo]');
    const refreshButton = panel.querySelector('[data-refresh-demo]');
    let expiryTimer;
    let busy = false;

    function setError(msg = '') {
        errorBox.textContent = msg;
        errorBox.hidden = msg === '';
    }

    function renderState(data) {
        clearTimeout(expiryTimer);
        const deadline = Number(data.Han_Thanh_Toan) * 1000;
        const pending = data.Trang_Thai_Don === 'Chờ Thanh Toán' && data.Trang_Thai === 'Chờ Xác Nhận';
        const paid = data.Trang_Thai === 'Thành Công';
        const notExpired = deadline > Date.now();
        const canShowQr = pending && notExpired &&
            typeof data.qr === 'string' && /^data:image\/(?:svg\+xml|png);base64,[A-Za-z0-9+/=]+$/.test(data.qr);
        const canSelfConfirm = data.demo === true && data.cho_phep_tu_xac_nhan === true && pending && notExpired;

        notice.textContent = paid
            ? 'Thanh toán thành công. Đơn hàng đang chờ chi nhánh xử lý.'
            : canSelfConfirm
                ? 'Quét mã QR để thanh toán trực tuyến và xác nhận trong 15 phút.'
                : 'Quét mã QR để thanh toán trực tuyến. Chi nhánh sẽ xác nhận giao dịch.';

        details.innerHTML = `<p>Mã đơn: <strong>${esc(data.Ma_DH)}</strong></p>
            <p>Số tiền thanh toán: <strong>${money(data.So_Tien)}</strong></p>
            <p>Trạng thái: <strong>${esc(data.Trang_Thai_Don)}</strong> · ${esc(data.Trang_Thai)}</p>
            ${!paid && deadline > 0 ? `<p>Thời hạn thanh toán: ${esc(new Date(deadline).toLocaleString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'}))} (giờ Việt Nam)</p>` : ''}
            ${canShowQr ? `<img data-demo-qr src="${esc(data.qr)}" alt="Mã QR thanh toán đơn ${esc(id)}" width="240" height="240" style="max-width:100%;height:auto">` : ''}
            ${pending && !canShowQr ? '<p>QR chưa khả dụng hoặc đã quá hạn. Kiểm tra lại trạng thái thanh toán.</p>' : ''}`;

        confirmButton.hidden = !canSelfConfirm;
        refreshButton.hidden = paid;
        actionsRow.hidden = paid;

        if (typeof onStatusChange === 'function') {
            onStatusChange(data);
        }

        if (canShowQr) {
            expiryTimer = setTimeout(() => {
                details.querySelector('[data-demo-qr]')?.remove();
                confirmButton.hidden = true;
                if (panel.isConnected) {
                    details.insertAdjacentHTML('beforeend', '<p>Đã đến hạn thanh toán. Kiểm tra lại để cập nhật trạng thái đơn.</p>');
                }
            }, Math.min(2147483647, Math.max(0, deadline - Date.now())));
        }
    }

    async function refresh(action, keepError = false) {
        if (busy) return;
        busy = true;
        clearTimeout(expiryTimer);
        confirmButton.disabled = true;
        refreshButton.disabled = true;
        if (!keepError) setError('');
        if (!details.children.length) details.textContent = 'Đang kiểm tra trạng thái thanh toán…';
        try {
            const {data} = await P.api('api/thanh-toan.php?' + new URLSearchParams({action, id}), {method:'POST', body:{}});
            if (data.demo !== true || data.Ma_DH !== id) throw new Error('Phản hồi thanh toán không hợp lệ.');
            renderState(data);
        } catch (error) {
            if (!keepError) {
                setError(error.message || 'Chưa tải được mã QR thanh toán. Hãy thử lại; đơn hàng đã được tạo.');
            }
            if (error.status === 401) P.profileError(error);
        } finally {
            busy = false;
            confirmButton.disabled = false;
            refreshButton.disabled = false;
        }
    }

    async function confirmPayment() {
        if (busy || confirmButton.hidden) return;
        busy = true;
        clearTimeout(expiryTimer);
        confirmButton.disabled = true;
        refreshButton.disabled = true;
        setError('');
        try {
            const {data, message} = await P.api('api/thanh-toan.php?' + new URLSearchParams({action:'khach-xac-nhan-demo', id}), {method:'POST', body:{}});
            if (data?.demo !== true || data.Ma_DH !== id) throw new Error('Phản hồi xác nhận thanh toán không hợp lệ.');
            renderState(data);
            if (typeof loadServerCart === 'function') {
                void loadServerCart().catch(() => {});
            }
            if (typeof notify === 'function') {
                notify(message || 'Đã xác nhận thanh toán thành công.');
            }
            if (data.Trang_Thai === 'Thành Công') {
                const accountKey = source.accountId ?? 'guest';
                const resultKey = 'pawnest-last-order-result-' + accountKey;
                const resultUrlKey = 'pawnest-last-order-result-url-' + accountKey;
                let saved = null;
                try { saved = JSON.parse(sessionStorage.getItem(resultKey) || 'null'); } catch {}
                const savedOrders = Array.isArray(saved?.orders) ? saved.orders : [];
                const idx = savedOrders.findIndex(o => o.Ma_DH === data.Ma_DH);
                if (idx >= 0) {
                    savedOrders[idx] = {
                        ...savedOrders[idx],
                        Trang_Thai: data.Trang_Thai_Don || 'Chờ Xử Lý',
                        Phuong_Thuc_TT: 'Trực Tuyến',
                        Tong_Tien: data.So_Tien ?? savedOrders[idx].Tong_Tien,
                    };
                } else {
                    savedOrders.push({
                        Ma_DH: data.Ma_DH,
                        Ma_CN: '',
                        Ten_CN: '',
                        Trang_Thai: data.Trang_Thai_Don || 'Chờ Xử Lý',
                        Phuong_Thuc_TT: 'Trực Tuyến',
                        Tong_Tien: data.So_Tien ?? null,
                    });
                }
                const remainingButtons = [...document.querySelectorAll('[data-confirm-demo]')].filter(btn => !btn.hidden);
                const orderIds = savedOrders.length > 1 && savedOrders.some(o => o.Ma_DH === data.Ma_DH)
                    ? savedOrders.map(o => o.Ma_DH)
                    : [data.Ma_DH];
                const resultParams = orderIds.length > 1
                    ? { id: orderIds[0], ids: orderIds.join(',') }
                    : { id: data.Ma_DH };
                const resultUrl = P.url('ket-qua-thanh-toan', resultParams);
                try {
                    sessionStorage.setItem(resultKey, JSON.stringify({
                        mode: 'payment',
                        createdAt: Date.now(),
                        accountId: accountKey,
                        orders: savedOrders,
                        failed: Array.isArray(saved?.failed) ? saved.failed : [],
                        payment: {
                            Ma_DH: data.Ma_DH,
                            So_Tien: data.So_Tien,
                            Trang_Thai: data.Trang_Thai,
                            Trang_Thai_Don: data.Trang_Thai_Don,
                        },
                    }));
                    sessionStorage.setItem(resultUrlKey, resultUrl);
                } catch {}
                if (remainingButtons.length === 0) {
                    location.assign(resultUrl);
                    return;
                }
            }
        } catch (error) {
            setError(error.message || 'Chưa xác nhận được thanh toán.');
            if (error.status === 401) {
                P.profileError(error);
            } else if (error.status === 409) {
                busy = false;
                await refresh('kiem-tra', true);
                return;
            }
        } finally {
            busy = false;
            confirmButton.disabled = false;
            refreshButton.disabled = false;
        }
    }

    confirmButton.addEventListener('click', () => void confirmPayment());
    refreshButton.addEventListener('click', () => void refresh('kiem-tra'));
    await refresh('mo-lien-ket');
};

function recordDetail(type, item) {
    let body = '';
    if (type === 'order') {
        body = `<p class="hint">${esc(item.name)} · ${esc(item.phone)}<br>${esc(item.address)}<br>${esc(item.payment)} · ${esc(item.status)}</p>`;
        body += (item.items || []).map(line => { const p = products.find(p => p.id === line.id); return `<div class="row small"><span>${esc(line.name || p?.name || 'Sản phẩm không còn trong dữ liệu mẫu')} × ${Number(line.qty) || 0}<br><small>${esc(line.variant || '')}</small></span><b>${money((line.price ?? p?.price ?? 0) * (Number(line.qty) || 0))}</b></div>`; }).join('');
        body += `<div class="row small"><span>Phí giao hàng</span><b>${money(item.ship || 0)}</b></div>`;
        if (item.note)
            body += `<p class="hint">Lời nhắn: ${esc(item.note)}</p>`;
    }
    else if (type === 'booking') {
        body = `<p>${esc(item.branch)}<br>${esc(item.pet)} · ${esc(item.petWeight)} kg</p>`;
        if (item.stay)
            body += `<div class="row small"><span>${esc(item.room)}<br>${esc(item.checkin)} → ${esc(item.checkout)}<br>${esc(item.nights)} đêm</span><b>${money(item.roomFee)}</b></div>`;
        if (item.spa)
            body += `<div class="row small"><span>${esc(item.service)}<br>${esc(item.spaDate)} · ${esc(item.slot)}</span><b>${money(item.spaFee)}</b></div>`;
    }
    else
        body = `<p>${item.anonymous ? 'Người bạn ẩn danh' : esc(item.name)} · ${esc(item.date)}</p><p>${esc(item.status || 'Đã ghi nhận')}</p>${['pending', 'failed'].includes(item.demoPayment) ? `<a class="link" href="${P.url('quyen-gop', { id: item.id })}">Tiếp tục xác nhận</a>` : ''}`;
    return `<div class="panel"><div class="row"><b>Mã ${type === 'order' ? 'đơn hàng' : type === 'booking' ? 'đặt lịch' : 'quyên góp'}</b><b>${esc(item.id)}</b></div>${body}<div class="row total"><span>${type === 'donation' ? 'Số tiền quyên góp' : 'Tổng cộng'}</span><span>${money(item.total ?? item.amount ?? 0)}</span></div></div>`;
}
P.history = function (type) {
    const config = { order: { key: 'orders', page: 'tai-khoan-don-hang', title: 'Đơn hàng' }, booking: { key: 'bookings', page: 'tai-khoan-lich-dat', title: 'Lịch đặt' }, donation: { key: 'donations', page: 'tai-khoan-quyen-gop', title: 'Lịch sử quyên góp' } }[type];
    const id = new URLSearchParams(location.search).get('id');
    const isDetail = P.page.includes('chi-tiet');
    if (isDetail) {
        const item = state[config.key].find(x => x.id === id);
        P.mount('#history-view', `<a class="link" href="${P.url(config.page)}">← Quay lại danh sách</a><div style="height:20px"></div>${item ? recordDetail(type, item) : empty('Không tìm thấy bản ghi')}`);
        return;
    }
    P.mount('#history-view', `<div class="panel"><h2>${config.title}</h2>${state[config.key].length ? state[config.key].map(item => `<div class="history-item"><a class="link" href="${P.url(config.page.replace('tai-khoan-', 'tai-khoan-chi-tiet-'), { id: item.id })}">Xem chi tiết</a><b>${esc(item.id)}</b><p class="hint" style="margin:10px 0">${type === 'order' ? esc(item.date) + ' · ' + (item.items?.length || 0) + ' sản phẩm' : type === 'booking' ? esc(item.pet) + ' · ' + esc(item.branch) : esc(item.date) + ' · ' + (item.anonymous ? 'Ẩn danh' : esc(item.name))}</p><div class="row" style="margin-bottom:0"><span class="pill">${esc(item.status || 'Đã ghi nhận')}</span><b>${money(item.total ?? item.amount ?? 0)}</b></div></div>`).join('') : empty('Chưa có lịch sử', 'Các giao dịch mới sẽ được lưu tại đây.')}</div>`);
};
function renderServerOrderCard(order) {
    const items = Array.isArray(order.items) ? order.items : [];
    const discount = Number(order.Giam_Tien_Hang || 0) + Number(order.Giam_Phi_Giao || 0);
    const recipient = [order.Ten_Nguoi_Nhan, order.SDT_Nguoi_Nhan].filter(Boolean).join(' · ');
    const meta = [order.Ten_CN || order.Ma_CN, order.Phuong_Thuc_TT].filter(Boolean).join(' · ');
    return `<div class="panel" style="text-align:left">
        <div class="row">
            <b>Mã đơn hàng: ${esc(order.Ma_DH)}</b>
            <span class="pill">${esc(order.Trang_Thai || 'Đã ghi nhận')}</span>
        </div>
        ${meta ? `<p class="hint">${esc(meta)}</p>` : ''}
        ${recipient || order.Dia_Chi_Giao_Hang ? `<p class="hint">${esc(recipient)}${recipient && order.Dia_Chi_Giao_Hang ? '<br>' : ''}${esc(order.Dia_Chi_Giao_Hang || '')}</p>` : ''}
        ${items.map(line => `<div class="row small"><span>${esc(line.Ten_Hang_Khi_Dat)} × ${Number(line.So_Luong) || 0}</span><b>${money(Number(line.Don_Gia_Khi_Dat || 0) * (Number(line.So_Luong) || 0))}</b></div>`).join('')}
        ${Number(order.Phi_Giao || 0) > 0 ? `<div class="row small"><span>Phí giao hàng</span><b>${money(order.Phi_Giao)}</b></div>` : ''}
        ${discount > 0 ? `<div class="row small"><span>Giảm giá</span><b>-${money(discount)}</b></div>` : ''}
        ${order.Tong_Tien != null ? `<div class="row total"><span>Tổng cộng</span><span>${money(order.Tong_Tien)}</span></div>` : ''}
        <div class="button-row" style="margin-top:12px">
            <a class="link" href="${esc(P.url('tai-khoan-chi-tiet-don-hang', { id: order.Ma_DH }))}">Xem chi tiết đơn hàng →</a>
        </div>
    </div>`;
}

async function renderOrderResultView() {
    const isPaymentPage = P.page === 'ket-qua-thanh-toan';
    const params = new URLSearchParams(location.search);
    const accountKey = source.accountId ?? 'guest';
    const resultKey = 'pawnest-last-order-result-' + accountKey;
    const resultUrlKey = 'pawnest-last-order-result-url-' + accountKey;
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(resultKey) || 'null'); } catch {}

    const rawIds = [
        ...(params.get('ids') ? params.get('ids').split(',') : []),
        ...(params.get('id') ? [params.get('id')] : []),
        ...(params.get('ma_dh') ? [params.get('ma_dh')] : []),
    ].map(s => s.trim()).filter(Boolean);
    const uniqueIds = [...new Set(rawIds)];
    if (!uniqueIds.length && Array.isArray(saved?.orders)) {
        for (const o of saved.orders) {
            if (o?.Ma_DH && !uniqueIds.includes(o.Ma_DH)) uniqueIds.push(o.Ma_DH);
        }
    }

    const savedMap = new Map((Array.isArray(saved?.orders) ? saved.orders : []).map(o => [o.Ma_DH, o]));
    let orders = [];
    if (uniqueIds.length && source.role === 'VT01') {
        const fetched = await Promise.allSettled(
            uniqueIds.map(id => P.api('api/don-hang.php?action=chi-tiet&id=' + encodeURIComponent(id)))
        );
        orders = fetched.map((res, index) => {
            const id = uniqueIds[index];
            const fallback = savedMap.get(id);
            if (res.status === 'fulfilled' && res.value?.data?.Ma_DH) {
                return { ...(fallback || {}), ...res.value.data };
            }
            return fallback || null;
        }).filter(Boolean);
    } else if (uniqueIds.length) {
        orders = uniqueIds.map(id => savedMap.get(id)).filter(Boolean);
    }

    if (!orders.length) {
        const legacyItem = state.orders.find(x => x.id === params.get('id'));
        if (legacyItem) {
            P.mount('#result-view', `<div class="result"><div class="success-icon">${icon('check')}</div><div class="eyebrow" style="justify-content:center">CẢM ƠN BẠN ĐÃ CHỌN PAWNEST</div><h2>${isPaymentPage ? 'Thanh toán thành công!' : 'Đã tạo đơn hàng thành công!'}</h2><p>Thông tin đã được lưu vào lịch sử tài khoản của bạn.</p>${recordDetail('order', legacyItem)}<div class="button-row" style="justify-content:center"><a class="btn" href="${P.url('tai-khoan-don-hang')}">Xem lịch sử ${icon('arrow')}</a><a class="btn outline" href="${P.url('trang-chu')}">Về trang chủ</a></div></div>`);
            return;
        }
        P.mount('#result-view', `<div class="result">${empty('Không tìm thấy thông tin đơn hàng', 'Bạn có thể kiểm tra lại danh sách đơn hàng trong tài khoản của mình.')}<div class="button-row" style="justify-content:center;margin-top:16px"><a class="btn" href="${P.url('tai-khoan-don-hang')}">Xem lịch sử đơn hàng</a><a class="btn outline" href="${P.url('trang-chu')}">Về trang chủ</a></div></div>`);
        return;
    }

    try {
        sessionStorage.setItem(resultUrlKey, location.pathname + location.search);
    } catch {}

    const failed = Array.isArray(saved?.failed) ? saved.failed : [];
    const heading = isPaymentPage
        ? 'Thanh toán thành công!'
        : orders.length > 1
            ? `Đã tạo ${orders.length} đơn hàng thành công!`
            : 'Đã tạo đơn hàng thành công!';
    const subtitle = isPaymentPage
        ? 'Giao dịch thanh toán đã được xác nhận. Đơn hàng đang chờ chi nhánh xử lý.'
        : 'Đơn hàng đã được ghi nhận và lưu vào lịch sử tài khoản của bạn.';
    const failedHtml = failed.length ? `<div class="panel" style="text-align:left"><h3>Chi nhánh chưa đặt được</h3>${failed.map(branch => `<p class="error">${esc(branch.Ten_CN || branch.Ma_CN)}: ${esc(branch.message)}</p>`).join('')}</div>` : '';

    P.mount('#result-view', `<div class="result">
        <div class="success-icon">${icon('check')}</div>
        <div class="eyebrow" style="justify-content:center">CẢM ƠN BẠN ĐÃ CHỌN PAWNEST</div>
        <h2>${esc(heading)}</h2>
        <p>${esc(subtitle)}</p>
        ${orders.map(renderServerOrderCard).join('')}
        ${failedHtml}
        <div class="button-row" style="justify-content:center">
            <a class="btn" href="${P.url('tai-khoan-don-hang')}">Xem lịch sử đơn hàng ${icon('arrow')}</a>
            <a class="btn outline" href="${P.url('trang-chu')}">Về trang chủ</a>
        </div>
    </div>`);
}

if ($('#result-view')) {
    const type = P.page.includes('lich') ? 'booking' : P.page.includes('quyen-gop') ? 'donation' : 'order';
    if (type === 'order') {
        void renderOrderResultView();
    } else {
        const key = { booking: 'bookings', donation: 'donations' }[type];
        const item = state[key].find(x => x.id === new URLSearchParams(location.search).get('id'));
        const pendingDonation = type === 'donation' && item?.demoPayment && item.demoPayment !== 'confirmed';
        if (pendingDonation) {
            P.mount('#result-view', `<p class="notice">${esc(item.status)}</p><a class="btn" href="${P.url('quyen-gop', { id: item.id })}">Tiếp tục xác nhận</a>`);
        } else P.mount('#result-view', item ? `<div class="result"><div class="success-icon">${icon('check')}</div><div class="eyebrow" style="justify-content:center">CẢM ƠN BẠN ĐÃ CHỌN PAWNEST</div><h2>${type === 'booking' ? 'Đã gửi yêu cầu đặt lịch' : 'Đã ghi nhận quyên góp'}</h2><p>Thông tin đã được lưu vào lịch sử tài khoản của bạn.</p>${recordDetail(type, item)}<div class="button-row" style="justify-content:center"><a class="btn" href="${P.url({ booking: 'tai-khoan-lich-dat', donation: 'tai-khoan-quyen-gop' }[type])}">Xem lịch sử ${icon('arrow')}</a><a class="btn outline" href="${P.url('trang-chu')}">Về trang chủ</a></div></div>` : empty('Không tìm thấy thông tin', 'Không tìm thấy mã giao dịch này trong lịch sử hiện tại.'));
    }
}
