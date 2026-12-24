'use strict';

(() => {
    const detailPage = P.page === 'tai-khoan-chi-tiet-lich-dat';
    const detailPath = 'tai-khoan-chi-tiet-lich-dat';
    const listPath = 'tai-khoan-lich-dat';
    const drawer = document.createElement('dialog');
    drawer.className = 'booking-drawer';
    drawer.setAttribute('aria-labelledby', 'booking-drawer-title');
    drawer.innerHTML = `<div class="booking-drawer-shell">
        <header class="booking-drawer-header">
            <div><span>Chi tiết lịch đặt</span><h2 id="booking-drawer-title"></h2></div>
            <button class="booking-drawer-close" type="button" data-drawer-close aria-label="Đóng chi tiết lịch đặt" autofocus>×</button>
        </header>
        <div class="booking-drawer-body" data-drawer-body></div>
        <footer class="booking-drawer-footer">
            <p data-drawer-message role="status"></p>
            <button class="btn outline" type="button" data-drawer-close>Đóng</button>
            <button class="btn booking-drawer-copy" type="button" data-drawer-copy disabled>Sao chép mã</button>
        </footer>
    </div>`;
    document.body.append(drawer);

    const title = drawer.querySelector('h2');
    const body = drawer.querySelector('[data-drawer-body]');
    const copy = drawer.querySelector('[data-drawer-copy]');
    const message = drawer.querySelector('[data-drawer-message]');
    let id = '';
    let request = 0;
    let trigger;
    let writing = false;
    const amount = value => Number(value) || 0;
    const price = value => amount(value) ? money(amount(value)) : '—';
    const row = (label, value, tone = '') => value
        ? `<div${tone ? ` class="${tone}"` : ''}><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>` : '';
    const displayDate = value => {
        const date = value && P.serviceTime(value);
        return date && date !== 'Chưa xác định' ? date : '';
    };

    function renderDetail(data) {
        const booking = data.Dat_Lich;
        const rooms = data.Phong;
        const services = data.Chi_Tiet;
        const hold = data.Trang_Thai_Giu;
        const closed = P.bookingPaymentClosed(booking.Trang_Thai, hold);
        const canResume = booking.Trang_Thai === 'Chờ Duyệt' && hold === 'DANG_GIU';
        const waiting = booking.Trang_Thai === 'Chờ Duyệt' && hold === 'DA_DAT_COC';
        const status = booking.Trang_Thai === 'Chờ Duyệt'
            ? ({DA_DAT_COC:'Chờ xác nhận', DANG_GIU:'Chờ đặt cọc', HET_HAN:'Hết hạn giữ chỗ', DA_HUY:'Đã hủy'})[hold] || booking.Trang_Thai
            : P.bookingStage({...booking, Hoa_Don:data.Hoa_Don, Chi_Phi:data.Chi_Phi,
                Dang_Luu_Tru:rooms.some(room => room.Trang_Thai === 'Đang Lưu Trú'),
                Dang_Grooming:services.some(service => service.Trang_Thai === 'Đang Thực Hiện'),
                Da_Xong:[...rooms, ...services].every(item => item.Trang_Thai === 'Hoàn Thành')});

        const category = rooms.length ? (services.length ? 'Lưu trú & Grooming' : 'Lưu trú') : (services.length ? 'Grooming' : 'Lịch dịch vụ');
        title.innerHTML = `${esc(category)} <span aria-hidden="true">·</span> ${P.serviceCode(booking.Ma_DL)}`;
        const paid = data.Thanh_Toan.filter(payment => payment.Trang_Thai === 'Thành Công');
        const deposit = paid.filter(payment => payment.Loai_GD === 'Đặt Cọc').reduce((sum, payment) => sum + amount(payment.So_Tien), 0);
        const net = amount(data.Chi_Phi.Sau_Giam);
        const percentage = deposit > 0 && net > 0 ? ` ${Math.round(deposit / net * 100)}%` : '';
        const otherPaid = paid.filter(payment => payment.Loai_GD === 'Thanh Toán').reduce((sum, payment) => sum + amount(payment.So_Tien), 0);
        const refunds = paid.filter(payment => payment.Loai_GD === 'Hoàn Tiền').reduce((sum, payment) => sum + amount(payment.So_Tien), 0);
        const financeStatus = closed ? 'Không thu thêm' : amount(data.Chi_Phi.Con_Lai) > 0 ? price(data.Chi_Phi.Con_Lai) : 'Đã thanh toán đủ';
        const starts = [...services.map(s => s.Bat_Dau_Du_Kien), ...rooms.map(r => r.Nhan_Phong_Du_Kien)].filter(Boolean).sort();
        const ends = [...services.map(s => s.Ket_Thuc_Du_Kien), ...rooms.map(r => r.Tra_Phong_Du_Kien)].filter(Boolean).sort();
        const pets = new Map([...services, ...rooms.flatMap(room => room.Thu_Cung)].map(pet => [pet.Ma_TC, pet.Ten_TC]));
        const lines = [
            ...rooms.map(room => {
                const name = room.Ma_Phong || room.Ten_Phong;
                const petNames = room.Thu_Cung.map(pet => pet.Ten_TC).filter(Boolean).join(', ');
                const label = [name, room.Ten_Loai_Phong].filter(Boolean).join(' · ');
                return row(petNames ? `${label} (${petNames})` : label, price(room.Thanh_Tien));
            }),
            ...services.map(service => row(service.Ten_TC ? `${service.Ten_DV} (${service.Ten_TC})` : service.Ten_DV, price(service.Don_Gia_Khi_Dat)))
        ].join('');
        const pendingFees = data.Phu_Thu.filter(fee => fee.Trang_Thai === 'Chờ Xác Nhận');
        body.innerHTML = `<div class="booking-drawer-status" data-tone="${waiting || canResume ? 'pending' : closed ? 'closed' : 'confirmed'}">
            <strong>${deposit > 0 && !closed ? `Đã nhận đặt cọc${esc(percentage)} · ` : ''}${esc(status)}</strong>
            ${waiting && booking.Ten_CN ? `<p>Chi nhánh ${esc(booking.Ten_CN)} sẽ xác nhận lịch của bạn.</p>` : ''}
        </div>
        <dl class="booking-drawer-rows">
            ${row('Thú cưng', [...pets.values()].filter(Boolean).join(', '))}
            ${row('Chi nhánh', booking.Ten_CN)}
            ${row('Nhận bé', displayDate(starts[0]))}
            ${row('Trả bé', displayDate(ends.at(-1)))}
            ${row('Ghi chú', booking.Ghi_Chu?.trim())}
        </dl>
        ${lines ? `<section><h3>Phòng và dịch vụ</h3><dl class="booking-drawer-rows">${lines}</dl></section>` : ''}
        <dl class="booking-drawer-rows booking-drawer-finance">
            ${row('Tổng sau giảm', net ? price(net) : 'Miễn phí')}
            ${amount(data.Chi_Phi.Giam_Gia) > 0 ? row('Giảm giá', price(data.Chi_Phi.Giam_Gia)) : ''}
            ${amount(data.Chi_Phi.Phu_Thu) > 0 ? row('Phụ thu', price(data.Chi_Phi.Phu_Thu)) : ''}
            ${deposit > 0 ? row('Đã đặt cọc' + (percentage ? ` (${percentage.trim()})` : ''), '- ' + price(deposit), 'booking-drawer-paid') : ''}
            ${otherPaid > 0 ? row('Thanh toán thêm', '- ' + price(otherPaid)) : ''}
            ${refunds > 0 ? row('Đã hoàn tiền', price(refunds)) : ''}
            ${row('Còn lại tại quầy', financeStatus, 'booking-drawer-balance')}
        </dl>
        ${canResume ? `<div class="booking-drawer-actions"><a class="btn" href="${esc(P.url('dat-lich', {'tiep-tuc':booking.Ma_DL}))}">Tiếp tục đặt cọc</a>
            <button class="btn outline" type="button" data-drawer-cancel>Hủy giữ chỗ</button></div>` : ''}
        ${pendingFees.length ? `<section><h3>Phụ thu cần phản hồi</h3>${pendingFees.map(fee => `<div class="booking-drawer-fee">
            <p>${esc(fee.Noi_Dung)} · ${esc(price(fee.So_Tien))}</p>
            <div class="booking-drawer-actions"><button class="btn" type="button" data-drawer-fee="${esc(fee.Ma_PT)}" data-accept="true">Đồng ý</button>
            <button class="btn outline" type="button" data-drawer-fee="${esc(fee.Ma_PT)}" data-accept="false">Từ chối</button></div></div>`).join('')}</section>` : ''}`;
    }

    async function loadDetail() {
        const token = ++request;
        try {
            const {data} = await P.api('api/dich-vu-dat-lich.php?' + new URLSearchParams({action:'chi-tiet', id}));
            if (token !== request || !drawer.open) return;
            renderDetail(data);
            copy.disabled = false;
        } catch (error) {
            if (token !== request || !drawer.open) return;
            body.innerHTML = `<p role="alert">${esc(error.message)}</p><button class="btn outline" type="button" data-drawer-retry>Thử lại</button>`;
            if (error.status === 401) P.profileError(error);
        }
    }

    function openDetail(bookingId, link) {
        if (drawer.open) return;
        id = bookingId;
        trigger = link;
        title.textContent = P.shortCode(id) || 'Lịch dịch vụ';
        body.innerHTML = '<p role="status">Đang tải chi tiết lịch đặt…</p>';
        body.scrollTop = 0;
        message.textContent = '';
        copy.disabled = true;
        drawer.showModal();
        void loadDetail();
    }

    drawer.addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (event.target === drawer || button?.matches('[data-drawer-close]')) {
            drawer.close();
            return;
        }
        if (button === copy) {
            try {
                await navigator.clipboard.writeText(id);
                message.textContent = 'Đã sao chép mã lịch.';
            } catch {
                message.textContent = 'Hãy sao chép mã lịch theo cách thủ công: ' + id;
            }
            return;
        }
        if (button?.matches('[data-drawer-retry]')) {
            void loadDetail();
            return;
        }
        if (writing || !button?.matches('[data-drawer-fee],[data-drawer-cancel]')) return;

        const cancel = button.hasAttribute('data-drawer-cancel');
        if (cancel && !confirm('Bạn muốn hủy lượt giữ chỗ chưa đặt cọc này?')) return;
        const currentId = id;
        writing = true;
        const buttons = [...body.querySelectorAll('[data-drawer-fee],[data-drawer-cancel]')];
        buttons.forEach(item => item.disabled = true);
        try {
            const endpoint = cancel ? 'api/dat-lich.php?action=huy-giu-cho' : 'api/dich-vu-dat-lich.php?action=phan-hoi-phu-thu';
            const payload = cancel ? {ma_dl:currentId} : {ma_dl:currentId, ma_pt:button.dataset.drawerFee, dong_y:button.dataset.accept === 'true'};
            await P.api(endpoint, {method:'POST', body:payload});
            if (drawer.open && id === currentId) {
                message.textContent = cancel ? 'Đã cập nhật trạng thái giữ chỗ.' : 'Đã ghi nhận phản hồi phụ thu.';
                await loadDetail();
            }
            if (!detailPage) render();
        } catch (error) {
            if (drawer.open && id === currentId) message.textContent = error.message;
            if (error.status === 401) P.profileError(error);
            if (error.status === 409 && drawer.open && id === currentId) await loadDetail();
        } finally {
            writing = false;
            buttons.forEach(item => item.disabled = false);
        }
    });

    drawer.addEventListener('close', () => {
        ++request;
        if (detailPage) {
            location.replace(P.url(listPath));
        } else {
            if (history.state?.bookingDrawer) history.back();
            trigger?.focus();
        }
    });

    if (detailPage) {
        openDetail(new URLSearchParams(location.search).get('id') || '');
        return;
    }
    document.addEventListener('click', event => {
        const link = event.target.closest('a[data-booking-detail]');
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const bookingId = link.dataset.bookingDetail;
        history.pushState({bookingDrawer:bookingId}, '', link.href);
        openDetail(bookingId, link);
    });
    window.addEventListener('popstate', () => {
        const bookingId = history.state?.bookingDrawer;
        if (bookingId) openDetail(bookingId);
        else if (drawer.open) drawer.close();
    });
})();
