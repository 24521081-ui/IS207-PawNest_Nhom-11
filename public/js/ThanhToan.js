'use strict';

P.showOrderDemoPayment = async function (panel, id, onStatusChange = null) {
    panel.className = 'panel';
    panel.innerHTML = `<h3>Thanh toán QR demo · ${esc(id)}</h3>
        <p class="notice" data-demo-notice>Chỉ mô phỏng thanh toán. Không chuyển tiền thật.</p>
        <div data-demo-payment role="status"></div>
        <p class="error" data-demo-error role="alert" hidden></p>
        <div class="button-row" data-demo-actions>
            <button type="button" class="btn" data-confirm-demo hidden>Xác nhận thanh toán</button>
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
            ? 'Đã xác nhận thanh toán mô phỏng thành công. Đơn hàng đang chờ chi nhánh xử lý.'
            : canSelfConfirm
                ? 'Chỉ mô phỏng thanh toán. Không chuyển tiền thật. Nhấn "Xác nhận thanh toán" để mô phỏng giao dịch thành công ngay trên localhost.'
                : 'Chỉ mô phỏng thanh toán. Không chuyển tiền thật. Nhân viên xác nhận giao dịch demo.';

        details.innerHTML = `<p>Mã đơn: <strong>${esc(data.Ma_DH)}</strong></p>
            <p>Số tiền mô phỏng: <strong>${money(data.So_Tien)}</strong></p>
            <p>Trạng thái: <strong>${esc(data.Trang_Thai_Don)}</strong> · ${esc(data.Trang_Thai)}</p>
            ${!paid && deadline > 0 ? `<p>Thời hạn thanh toán: ${esc(new Date(deadline).toLocaleString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'}))} (giờ Việt Nam)</p>` : ''}
            ${canShowQr ? `<img data-demo-qr src="${esc(data.qr)}" alt="QR thanh toán demo đơn ${esc(id)} — không chuyển tiền thật" width="240" height="240" style="max-width:100%;height:auto">` : ''}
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
        if (!details.children.length) details.textContent = 'Đang lấy trạng thái thanh toán demo…';
        try {
            const {data} = await P.api('api/thanh-toan.php?' + new URLSearchParams({action, id}), {method:'POST', body:{}});
            if (data.demo !== true || data.Ma_DH !== id) throw new Error('Phản hồi thanh toán demo không hợp lệ.');
            renderState(data);
        } catch (error) {
            if (!keepError) {
                setError(error.message || 'Chưa tải được QR demo. Hãy thử lại; đơn hàng đã được tạo.');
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
        } catch (error) {
            setError(error.message || 'Chưa xác nhận được thanh toán demo.');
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
        body = `<p>${item.anonymous ? 'Người bạn ẩn danh' : esc(item.name)} · ${esc(item.date)}</p><p>${esc(item.status || 'Đã ghi nhận demo')}</p>${['pending', 'failed'].includes(item.demoPayment) ? `<a class="link" href="${P.url('quyen-gop', { id: item.id })}">Tiếp tục xác minh demo</a>` : ''}`;
    return `<div class="panel"><div class="row"><b>Mã ${type === 'order' ? 'đơn hàng' : type === 'booking' ? 'đặt lịch' : 'quyên góp'}</b><b>${esc(item.id)}</b></div>${body}<div class="row total"><span>${type === 'donation' ? 'Số tiền minh họa' : 'Tổng cộng'}</span><span>${money(item.total ?? item.amount ?? 0)}</span></div></div>`;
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
    P.mount('#history-view', `<div class="panel"><h2>${config.title}</h2>${state[config.key].length ? state[config.key].map(item => `<div class="history-item"><a class="link" href="${P.url(config.page.replace('tai-khoan-', 'tai-khoan-chi-tiet-'), { id: item.id })}">Xem chi tiết</a><b>${esc(item.id)}</b><p class="hint" style="margin:10px 0">${type === 'order' ? esc(item.date) + ' · ' + (item.items?.length || 0) + ' sản phẩm' : type === 'booking' ? esc(item.pet) + ' · ' + esc(item.branch) : esc(item.date) + ' · ' + (item.anonymous ? 'Ẩn danh' : esc(item.name))}</p><div class="row" style="margin-bottom:0"><span class="pill">${esc(item.status || 'Đã ghi nhận demo')}</span><b>${money(item.total ?? item.amount ?? 0)}</b></div></div>`).join('') : empty('Chưa có lịch sử', 'Các thao tác demo mới sẽ được lưu tại đây.')}</div>`);
};
if ($('#result-view')) {
    const type = P.page.includes('lich') ? 'booking' : P.page.includes('quyen-gop') ? 'donation' : 'order';
    const key = { order: 'orders', booking: 'bookings', donation: 'donations' }[type];
    const item = state[key].find(x => x.id === new URLSearchParams(location.search).get('id'));
    const pendingDonation = type === 'donation' && item?.demoPayment && item.demoPayment !== 'confirmed';
    if (pendingDonation) {
        P.mount('#result-view', `<p class="notice">${esc(item.status)}</p><a class="btn" href="${P.url('quyen-gop', { id: item.id })}">Tiếp tục xác minh demo</a>`);
    } else P.mount('#result-view', item ? `<div class="result"><div class="success-icon">${icon('check')}</div><div class="eyebrow" style="justify-content:center">CẢM ƠN BẠN ĐÃ CHỌN PAWNEST</div><h2>${type === 'order' ? 'Đã tạo đơn hàng demo!' : type === 'booking' ? 'Đã gửi yêu cầu đặt lịch demo' : 'Đã ghi nhận quyên góp demo'}</h2><p>Thông tin đã được lưu vào lịch sử demo trong trình duyệt của bạn.</p>${recordDetail(type, item)}<div class="notice">Đây là kết quả minh họa. Không thu tiền, không giữ chỗ và không gửi email thật.</div><div class="button-row" style="justify-content:center"><a class="btn" href="${P.url({ order: 'tai-khoan-don-hang', booking: 'tai-khoan-lich-dat', donation: 'tai-khoan-quyen-gop' }[type])}">Xem lịch sử ${icon('arrow')}</a><a class="btn outline" href="${P.url('trang-chu')}">Về trang chủ</a></div></div>` : empty('Không tìm thấy thông tin', 'Mã này không có trong dữ liệu demo của trình duyệt hiện tại.'));
}
