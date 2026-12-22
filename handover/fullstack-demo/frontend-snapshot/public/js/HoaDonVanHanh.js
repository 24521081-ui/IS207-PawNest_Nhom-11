'use strict';

const HoaDonVanHanh = (() => {
    const field = (label, value) => value ? `<div>${label}: ${esc(value)}</div>` : '';
    const cost = (label, value) => `<div class="bill-cost"><span>${esc(label)}</span><strong>${money(Number(value))}</strong></div>`;

    function open(bill) {
        const dialog = document.createElement('dialog');
        dialog.className = 'staff-receipt-dialog';
        dialog.setAttribute('aria-labelledby', 'staff-receipt-title');
        const methods = [...new Set(bill.methods.filter(Boolean))].join(', ');
        dialog.innerHTML = P.html(`<article class="staff-receipt">
            <header class="bill-brand"><strong>PawNest</strong><div>${esc(bill.branch)}</div></header>
            <div class="bill-heading">
                <h2 id="staff-receipt-title">HÓA ĐƠN THANH TOÁN</h2>
                ${field('Số hóa đơn', bill.id)}
                ${bill.sample ? '<small class="bill-sample">Hóa đơn mẫu</small>' : ''}
            </div>
            ${field('Ngày lập', bill.date && P.serviceTime(bill.date))}
            ${field('Thu ngân', bill.cashier)}
            ${field('Khách hàng', bill.customer)}
            ${field('Mã lịch', bill.booking)}
            <table class="bill-items">
                <thead><tr><th scope="col">Tên</th><th scope="col">SL</th><th scope="col">Giá</th><th scope="col">Tổng</th></tr></thead>
                <tbody>${bill.items.map(line => `<tr><td>${esc(line.name)}${line.sku ? '<small>' + esc(line.sku) + '</small>' : ''}</td>
                    <td>${esc(line.qty)}</td><td>${money(Number(line.price))}</td><td>${money(Number(line.total))}</td></tr>`).join('')}</tbody>
            </table>
            <section class="bill-summary" aria-label="Tổng tiền">
                ${(bill.fees || []).map(fee => cost('Phụ thu · ' + fee.type, fee.amount)).join('')}
                ${Number(bill.discount) ? cost('Giảm giá', -Number(bill.discount)) : ''}
                <div class="bill-total">${cost('Thành tiền', bill.total)}</div>
                ${Number(bill.deposit) ? cost('Đã cọc', bill.deposit) : ''}
                ${Number(bill.prepaid) ? cost('Đã trả trước', bill.prepaid) : ''}
                ${cost('Đã thanh toán', bill.paid)}
                ${bill.cash ? cost('Khách đưa', bill.cash.received) + cost('Tiền thừa', bill.cash.change) : ''}
            </section>
            ${field('Phương thức', methods)}
            <div class="bill-print-actions">
                <button type="button" class="staff-button staff-button-primary" data-print-bill>In hóa đơn</button>
                <button type="button" class="staff-button staff-button-light" data-close-bill>Đóng</button>
            </div>
        </article>`);
        dialog.querySelector('[data-print-bill]').onclick = () => window.print();
        dialog.querySelector('[data-close-bill]').onclick = () => dialog.close();
        dialog.addEventListener('close', () => dialog.remove(), {once:true});
        document.body.append(dialog);
        dialog.showModal();
    }

    return {open};
})();
