'use strict';

const donationForm = $('#donation-form');
const donationStateLabels = {
    pending: 'Chờ xác minh demo',
    failed: 'Thanh toán demo thất bại',
    confirmed: 'Đã xác minh demo'
};

function readDonationStorage() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
}

async function saveDonation(change) {
    const save = () => {
        const existing = readDonationStorage();
        const donations = Array.isArray(existing.donations) ? existing.donations : [...state.donations];
        change(donations);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existing, donations }));
        state.donations = donations;
    };
    if (navigator.locks) await navigator.locks.request(STORAGE_KEY, save);
    else save();
}

if (donationForm) {
    const payment = $('#donation-payment');
    const summary = $('#donation-payment-summary');
    const feedback = $('#donation-payment-status');
    const submit = donationForm.querySelector('[type="submit"]');
    const verify = $('#donation-verify');
    const fail = $('#donation-fail');
    const back = $('#donation-back');
    const base = 32000000;
    const goal = 50000000;
    const requestedId = new URLSearchParams(location.search).get('id');
    let draft = state.donations.find(item => (!requestedId || item.id === requestedId) &&
        (item.demoPayment === 'pending' || item.demoPayment === 'failed'));
    let editingId;
    let busy = false;

    function renderCampaign() {
        const confirmed = state.donations.reduce((total, item) =>
            item.demoPayment === 'confirmed' ? total + item.amount : total, 0);
        const raised = base + confirmed;
        const meter = $('#donation-progress');
        if (!meter) return;
        meter.value = raised;
        $('#donation-total').textContent = money(raised) + ' / ' + money(goal);
        $('#donation-percent').textContent = Math.floor(raised / goal * 100) + '% mục tiêu';
    }

    function renderPayment(message) {
        donationForm.hidden = Boolean(draft);
        payment.hidden = !draft;
        if (!draft) return;
        summary.textContent = draft.id + ' · ' + money(draft.amount);
        feedback.textContent = message ?? draft.status;
        verify.disabled = busy;
        fail.disabled = busy || draft.demoPayment === 'failed';
        back.disabled = busy;
    }

    donationForm.elements.name.value = draft?.name ?? state.profile.name ?? '';
    donationForm.elements.amount.value = draft?.amount ?? 100000;
    donationForm.elements.anonymous.checked = draft?.anonymous ?? false;
    const presets = [...donationForm.querySelectorAll('[data-donation-amount]')];
    function updatePresets() {
        for (const button of presets) {
            const active = donationForm.elements.amount.value === button.dataset.donationAmount;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        }
    }
    for (const button of presets) button.addEventListener('click', () => {
        donationForm.elements.amount.value = button.dataset.donationAmount;
        updatePresets();
    });
    donationForm.elements.amount.addEventListener('input', updatePresets);

    donationForm.addEventListener('submit', async event => {
        event.preventDefault();
        if (busy || !donationForm.reportValidity()) return;
        const values = Object.fromEntries(new FormData(donationForm));
        const amount = Number(values.amount);
        const name = values.name.trim();
        if (!name || !Number.isInteger(amount) || amount < 10000 || amount > 100000000 || amount % 1000) {
            $('#donation-error').textContent = 'Nhập tên và số tiền mẫu theo yêu cầu.';
            return;
        }
        busy = submit.disabled = true;
        $('#donation-error').textContent = '';
        const entry = { id: editingId ?? P.id('QG'), amount, name, anonymous: Boolean(values.anonymous), date: P.date(),
            demoPayment: 'pending', status: donationStateLabels.pending };
        try {
            await saveDonation(donations => {
                const index = donations.findIndex(item => item.id === entry.id);
                if (index === -1) donations.unshift(entry);
                else if (donations[index].demoPayment !== 'confirmed') donations[index] = entry;
                else throw new Error('Lượt góp đã được xác minh.');
            });
            editingId = undefined;
            draft = entry;
            renderPayment();
            $('#donation-payment-title').focus();
        } catch {
            $('#donation-error').textContent = 'Chưa lưu được lượt góp demo. Vui lòng thử lại.';
        } finally {
            busy = submit.disabled = false;
            if (draft) renderPayment();
        }
    });

    async function resolvePayment(next) {
        if (busy || !draft) return;
        busy = true;
        renderPayment('Đang ghi kết quả demo…');
        try {
            await saveDonation(donations => {
                const item = donations.find(record => record.id === draft.id);
                if (!item) throw new Error('Lượt góp demo đã bị xóa.');
                if (item.demoPayment !== 'confirmed') {
                    item.demoPayment = next;
                    item.status = donationStateLabels[next];
                }
                draft = item;
            });
            renderCampaign();
            if (draft.demoPayment === 'confirmed') {
                location.assign(P.url('ket-qua-quyen-gop', { id: draft.id }));
                return;
            }
            busy = false;
            renderPayment('Thanh toán demo thất bại. Bạn có thể thử xác minh lại.');
        } catch {
            busy = false;
            renderPayment('Chưa cập nhật được lượt góp demo. Vui lòng thử lại.');
        }
    }
    verify.addEventListener('click', () => { void resolvePayment('confirmed'); });
    fail.addEventListener('click', () => { void resolvePayment('failed'); });
    back.addEventListener('click', () => {
        editingId = draft.id;
        draft = null;
        renderPayment();
        donationForm.elements.amount.focus();
    });
    updatePresets();
    renderCampaign();
    renderPayment();
}
if ($('#history-view')) {
    P.pageRender = () => {
        if (P.page !== 'tai-khoan-quyen-gop') {
            P.history('donation');
            return;
        }
        const confirmed = state.donations.filter(item => item.demoPayment === 'confirmed');
        const total = confirmed.reduce((sum, item) => sum + (Number(item.amount ?? item.total) || 0), 0);
        const rows = state.donations.map(item => `<article class="account-list-row">
            <div><strong>${esc(item.campaign || 'Lượt quyên góp')}</strong>
                <p>${esc(item.id)} · ${esc(item.date)}</p>
                <a class="link" href="${esc(P.url('tai-khoan-chi-tiet-quyen-gop', {id:item.id}))}">Xem chi tiết</a></div>
            <div class="account-row-end"><strong>${money(item.amount ?? item.total ?? 0)}</strong>
                <small>${esc(item.status || 'Đã ghi nhận demo')}</small></div></article>`).join('');
        P.mount('#history-view', `<div class="account-stat-band">
            <div><strong>${money(total)}</strong><span>Tổng tiền quyên góp đã xác minh demo</span></div>
            <div><strong>${confirmed.length}</strong><span>Lượt quyên góp đã xác minh demo</span></div>
            </div>${rows || '<p>Chưa có lượt quyên góp demo trong trình duyệt này.</p>'}`);
    };
    render();
}
