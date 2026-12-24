'use strict';

const authFields = {
    name: 'Họ tên',
    phone: 'Số điện thoại',
    email: 'Email',
    identifier: 'Email hoặc số điện thoại',
    password: 'Mật khẩu',
    password_confirmation: 'Nhập lại mật khẩu',
};

function authField(name, attributes, reveal = false) {
    const input = `<input id="auth-${name}" name="${name}" aria-describedby="auth-${name}-error" required ${attributes}>`;
    const passwordLabel = name === 'password_confirmation' ? 'mật khẩu nhập lại' : 'mật khẩu';
    return `<div class="auth-field">
        <label for="auth-${name}">${authFields[name]}</label>
        ${reveal ? `<div class="auth-password">${input}<button type="button" data-auth-reveal aria-pressed="false" aria-label="Hiện ${passwordLabel}">${icon('eye')}</button></div>` : input}
        <p class="auth-field-error" id="auth-${name}-error" aria-live="polite" hidden></p>
    </div>`;
}

function authMarkup(register, standalone) {
    return `<div class="auth-brand">
            <a class="logo" href="${P.url('trang-chu')}">${icon('paw')} PawNest</a>
            ${standalone ? `<a class="auth-exit iconbtn" href="${P.url('trang-chu')}" aria-label="Về trang chủ">${icon('close')}</a>` : ''}
        </div>
        <div class="auth-switch" role="group" aria-label="Chế độ xác thực">
            <button type="button" data-auth-mode="login" aria-pressed="${!register}">Đăng nhập</button>
            <button type="button" data-auth-mode="register" aria-pressed="${register}">Đăng ký</button>
        </div>
        <form id="auth-form" novalidate>
            <div class="auth-fields${register ? ' auth-fields-register' : ''}">
                ${register ? authField('name', 'autocomplete="name" maxlength="100"') : ''}
                ${register ? authField('phone', 'type="tel" autocomplete="tel" maxlength="10"') : ''}
                ${register ? authField('email', 'type="email" autocomplete="email" maxlength="254"')
                    : authField('identifier', 'type="text" autocomplete="username" maxlength="254"')}
                ${authField('password', `type="password" autocomplete="${register ? 'new-password' : 'current-password'}"`, true)}
                ${register ? authField('password_confirmation', 'type="password" autocomplete="new-password"', true) : ''}
            </div>
            ${register ? '' : `<div class="auth-recovery"><a href="${P.url('quen-mat-khau')}" data-auth-recovery>Quên mật khẩu?</a></div>`}
            <p id="auth-message" class="auth-message" role="alert" hidden></p>
            <p id="auth-status" class="auth-status" role="status"></p>
            <button type="submit" class="btn wide auth-submit">${register ? 'Đăng ký' : 'Đăng nhập'}</button>
        </form>`;
}

function authValidation(input, form, register) {
    const secret = input.name.startsWith('password');
    const value = secret ? input.value : input.value.trim();
    if (!value) {
        const required = {
            name: 'Vui lòng nhập họ tên.',
            email: 'Vui lòng nhập email.',
            identifier: 'Vui lòng nhập email hoặc số điện thoại.',
            phone: 'Vui lòng nhập số điện thoại.',
            password: 'Vui lòng nhập mật khẩu.',
            password_confirmation: 'Vui lòng nhập lại mật khẩu.',
        };
        return required[input.name];
    }
    if (input.name === 'email' && (input.validity.typeMismatch || !/^[^@]+@[^@]+\.[^@]+$/.test(value)))
        return 'Email không đúng định dạng.';
    if (input.name === 'identifier' && !/^0[0-9]{9}$/.test(value) && !/^[^@]+@[^@]+\.[^@]+$/.test(value))
        return 'Nhập email hợp lệ hoặc số điện thoại 10 chữ số.';
    if (input.name === 'phone' && !/^0[0-9]{9}$/.test(value))
        return 'Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.';
    if (input.name === 'password') {
        if (value.includes('\0')) return 'Mật khẩu chứa ký tự không hợp lệ.';
        if (register && [...value].length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự.';
        if (register && new TextEncoder().encode(value).length > 72)
            return 'Mật khẩu quá dài. Hãy dùng tối đa 72 byte.';
    }
    if (input.name === 'password_confirmation' && value !== form.elements.password.value)
        return 'Mật khẩu nhập lại chưa khớp.';
    return '';
}

function auth(mode = 'login', { standalone = false, email = '', status = '', focusTab = false, afterLogin } = {}) {
    const register = mode === 'register';
    const markup = authMarkup(register, standalone);
    const container = standalone ? $('#auth-page .auth-panel') : $('#modal');
    if (standalone) {
        container.innerHTML = markup;
        container.setAttribute('aria-label', register ? 'Đăng ký PawNest' : 'Đăng nhập PawNest');
    } else {
        modal(markup, true);
        const overlay = container.querySelector('.auth-backdrop');
        if (afterLogin) overlay.classList.add('purchase-auth-backdrop');
        const viewport = window.visualViewport;
        if (viewport) {
            const fitViewport = () => {
                overlay.style.setProperty('--auth-viewport-height', viewport.height + 'px');
                overlay.style.setProperty('--auth-viewport-top', viewport.offsetTop + 'px');
            };
            fitViewport();
            viewport.addEventListener('resize', fitViewport);
            viewport.addEventListener('scroll', fitViewport);
            modalCleanup = () => {
                viewport.removeEventListener('resize', fitViewport);
                viewport.removeEventListener('scroll', fitViewport);
            };
        }
    }

    const form = container.querySelector('#auth-form');
    const inputs = [...form.querySelectorAll('input')];
    const tabs = [...container.querySelectorAll('[data-auth-mode]')];
    const submit = form.querySelector('[type=submit]');
    const statusLine = form.querySelector('#auth-status');
    const message = form.querySelector('#auth-message');
    const touched = new Set();
    const edited = new Set();
    let sending = false;
    const accountField = form.elements[register ? 'email' : 'identifier'];
    accountField.value = email;
    statusLine.textContent = status;

    function validate(input) {
        const error = authValidation(input, form, register);
        const feedback = form.querySelector('#' + input.id + '-error');
        feedback.textContent = error;
        feedback.hidden = !error;
        if (error) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
        return !error;
    }

    for (const input of inputs) {
        input.addEventListener('blur', () => {
            if (!sending && (input.value || edited.has(input) || touched.has(input))) {
                touched.add(input);
                validate(input);
            }
        });
        input.addEventListener('input', () => {
            edited.add(input);
            if (touched.has(input)) validate(input);
            const confirmation = form.elements.password_confirmation;
            if (input.name === 'password' && touched.has(confirmation)) validate(confirmation);
            message.hidden = true;
        });
    }

    form.querySelectorAll('[data-auth-reveal]').forEach(reveal => {
        reveal.addEventListener('click', () => {
            const input = reveal.previousElementSibling;
            const visible = input.type === 'password';
            const label = input.name === 'password_confirmation' ? 'mật khẩu nhập lại' : 'mật khẩu';
            input.type = visible ? 'text' : 'password';
            reveal.setAttribute('aria-pressed', String(visible));
            reveal.setAttribute('aria-label', (visible ? 'Ẩn ' : 'Hiện ') + label);
        });
    });

    for (const tab of tabs) {
        tab.addEventListener('click', () => {
            if (tab.dataset.authMode !== mode)
                auth(tab.dataset.authMode, { standalone, email: accountField.value, focusTab: true, afterLogin });
        });
    }
    if (focusTab) tabs.find(tab => tab.dataset.authMode === mode).focus();

    if (!standalone) container.querySelector('[data-auth-recovery]')?.addEventListener('click', event => {
        event.preventDefault();
        openRecoveryModal(accountField.value, afterLogin);
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (sending) return;
        statusLine.textContent = '';
        message.hidden = true;
        const invalid = inputs.filter(input => {
            touched.add(input);
            return !validate(input);
        });
        if (invalid.length) {
            invalid[0].focus();
            return;
        }

        const body = Object.fromEntries(new FormData(form));
        for (const key of ['name', 'email', 'phone', 'identifier']) {
            if (key in body) body[key] = body[key].trim();
        }
        sending = true;
        submit.disabled = true;
        tabs.forEach(tab => { tab.disabled = true; });
        inputs.forEach(input => { input.readOnly = true; });
        statusLine.textContent = register ? 'Đang đăng ký…' : 'Đang đăng nhập…';
        try {
            const result = await P.api('api/xac-thuc.php?action=' + (register ? 'dang-ky' : 'dang-nhap'), { method: 'POST', body });
            if (register) {
                if (form.isConnected)
                    auth('login', { standalone, email: body.email, status: result.message, focusTab: true, afterLogin });
            } else {
                if (afterLogin && (!form.isConnected || afterLogin(result.data))) return;
                if (result.data.Ma_VT !== 'VT01' && P.page === 'dang-nhap' && new URLSearchParams(location.search).has('next')) {
                    // Router kiểm tra đích theo phiên vừa đăng nhập.
                    location.replace(location.href);
                    return;
                }
                const dashboards={VT02:'le-tan-tong-quan',VT03:'care-dashboard',VT04:'warehouse-dashboard',VT05:'branch-dashboard',VT06:'system-dashboard'};
                location.assign(result.data.Ma_VT === 'VT01'
                    ? source.authReturn || P.url('tai-khoan')
                    : P.url(dashboards[result.data.Ma_VT] || 'khu-nhan-vien'));
            }
        } catch (error) {
            message.textContent = error instanceof TypeError
                ? 'Không kết nối được máy chủ. Vui lòng thử lại.'
                : !register && error.status === 401 ? 'Email hoặc mật khẩu không đúng' : error.message;
            message.hidden = false;
        } finally {
            statusLine.textContent = '';
            sending = false;
            submit.disabled = false;
            tabs.forEach(tab => { tab.disabled = false; });
            inputs.forEach(input => { input.readOnly = false; });
        }
    });
}

let customerOverviewRequest;
function fetchCustomerOverview() {
    customerOverviewRequest ??= P.api('api/dich-vu-dat-lich.php?action=tong-quan')
        .then(result => {
            const badge = $('[data-account-notice-badge]');
            const count = Number(result.data.Chua_Doc);
            const menuBadge = $('#customer-notice-link .account-notice-menu-badge');
            if (menuBadge) {
                menuBadge.hidden = !(count > 0);
                menuBadge.textContent = count > 0 ? count : '';
            }
            if (badge) {
                badge.hidden = !(count > 0);
                badge.textContent = count > 99 ? '99+' : count;
                badge.parentElement.setAttribute('aria-label', count > 0
                    ? `Tùy chọn tài khoản, ${count} thông báo chưa đọc`
                    : 'Tùy chọn tài khoản');
            }
            return result;
        })
        .finally(() => { customerOverviewRequest = null; });
    return customerOverviewRequest;
}

if ($('[data-account-notice-badge]') && !$('#account-overview')) {
    void fetchCustomerOverview().catch(() => {});
}

function accountMenu() {
    if (!state.user) return auth();
    if ($('.account-pop')) return $('.account-pop').remove();
    const div = document.createElement('div');
    div.className = 'account-pop';
    const links = source.role === 'VT01'
        ? `<a href="${P.url('tai-khoan')}">${icon('user')} Tài khoản của tôi</a><a href="${P.url('tai-khoan-lich-dat')}">Lịch đặt của tôi</a><a id="customer-notice-link" href="${P.url('tai-khoan')}#overview-notifications"><span>Thông báo</span><span class="account-notice-menu-badge" hidden></span></a>`
        : ['VT02', 'VT03', 'VT04', 'VT05', 'VT06'].includes(source.role)
            ? `<a href="${P.url(({VT02:'le-tan-tong-quan',VT03:'care-dashboard',VT04:'warehouse-dashboard',VT05:'branch-dashboard',VT06:'system-dashboard'})[source.role] || 'khu-nhan-vien')}">${icon('user')} ${source.role === 'VT06' ? 'Tổng quan' : 'Khu nhân viên'}</a>` : '';
    div.innerHTML = links + '<button type="button" onclick="logout()">Đăng xuất</button>';
    $('#header').appendChild(div);
    if (div.querySelector('#customer-notice-link')) void fetchCustomerOverview().catch(() => {});
}

function logout() {
    if (source.role !== 'VT01') return performLogout();
    if ($('#logout-confirm')) return;
    const menu = $('.account-pop');
    modal(`<div class="logout-dialog">
        <h2>Bạn có chắc chắn muốn đăng xuất?</h2>
        <p class="logout-description">Bạn có thể đăng nhập lại bất cứ lúc nào.</p>
        <p data-logout-message role="alert"></p>
        <div class="button-row">
            <button class="btn outline" type="button" data-logout-cancel>Hủy</button>
            <button class="btn" type="button" id="logout-confirm">Đăng xuất</button>
        </div>
    </div>`);
    $('[data-logout-cancel]').addEventListener('click', closeModal);
    $('#logout-confirm').addEventListener('click', async event => {
        const button = event.currentTarget;
        if (button.disabled) return;
        button.disabled = true;
        const feedback = $('[data-logout-message]');
        feedback.textContent = '';
        try { await performLogout(true); }
        catch (error) { feedback.textContent = error.message; button.disabled = false; }
    });
    if (!menu) $('[data-logout-cancel]').focus();
}

async function performLogout(throwErrors = false) {
    try {
        await P.api('api/xac-thuc.php?action=dang-xuat', { method: 'POST' });
        location.assign(P.url('trang-chu'));
    } catch (error) {
        if (throwErrors) throw error;
        notify(error.message);
    }
}
function searchModal() {
    modal(`<h2 id="search-title">Tìm kiếm sản phẩm</h2>
        <form id="product-search">
            <div class="search-input-wrap">
                <span aria-hidden="true">${icon('search')}</span>
                <input class="search" type="search" name="q" aria-label="Tên sản phẩm" aria-describedby="search-hint" placeholder="Ví dụ: hạt, bát ăn, vòng cổ" autocomplete="off">
            </div>
            <p id="search-hint">Nhập tên sản phẩm để tìm trong cửa hàng.</p>
        </form>
        <p id="search-status" role="status"></p>
        <div class="search-results" id="search-results" hidden></div>
        <a class="link" id="search-catalog" hidden>Xem kết quả trong danh mục</a>`);
    const dialog = $('.modal-box');
    dialog.classList.add('product-search-modal');
    dialog.setAttribute('aria-labelledby', 'search-title');
    const form = $('#product-search');
    const input = form.elements.q;
    input.addEventListener('input', () => searchResults(input.value));
    form.addEventListener('submit', event => {
        event.preventDefault();
        const links = dialog.querySelectorAll('.search-result');
        if (links.length === 1) links[0].click();
        else links[0]?.focus();
    });
    input.focus();
}
function searchResults(query) {
    const term = query.trim().toLocaleLowerCase('vi');
    const catalog = source.catalogProducts ?? [];
    const species = new URLSearchParams(location.search).get('thu-cung');
    const filter = species === 'cho' || species === 'meo' ? species : null;
    const list = term ? catalog.filter(p => p.name.toLocaleLowerCase('vi').includes(term)
        && (!filter || p.species === filter || p.species === 'chung')) : [];
    $('#search-status').textContent = !term ? '' : list.length
        ? `Tìm thấy ${list.length} sản phẩm.`
        : 'Không tìm thấy sản phẩm. Hãy thử tên khác.';
    $('#search-results').hidden = list.length === 0;
    const catalogLink = $('#search-catalog');
    catalogLink.hidden = list.length === 0;
    catalogLink.href = P.url('san-pham', filter ? { q: term, 'thu-cung': species } : { q: term });
    P.mount('#search-results', list.map(product =>
        `<a class="search-result" href="${P.url('chi-tiet-san-pham', { id: product.id })}">${product.variantImage || product.image || product.fallbackImage ? `<img src="${esc(product.variantImage || product.image || product.fallbackImage)}" alt="">` : ''}<div><b>${esc(product.name)}</b>${esc(Number(product.price).toLocaleString('vi-VN'))} ₫</div></a>`
    ).join(''));
}
function resolveAuthReturnFromUrl(targetUrl) {
    const explicit = targetUrl.searchParams.get('return') || targetUrl.searchParams.get('authReturn');
    if (explicit) {
        try {
            const parsed = new URL(explicit, location.href);
            const page = parsed.searchParams.get('trang');
            if (parsed.origin === location.origin && !['dang-nhap', 'dang-ky', 'quen-mat-khau', 'dat-lai-mat-khau'].includes(page)) {
                return (parsed.pathname.split('/').pop() || 'index.php') + parsed.search + parsed.hash;
            }
        } catch { /* Bỏ qua tham số return không hợp lệ. */ }
    }
    const next = targetUrl.searchParams.get('next');
    if (next && !['dang-nhap', 'dang-ky', 'quen-mat-khau', 'dat-lai-mat-khau'].includes(next)) {
        const params = {};
        for (const key of ['id', 'dich-vu', 'cn', 'goi', 'tiep-tuc', 'yeu-cau', 'ban-nhap', 'thu-cung', 'nhom', 'loai-sp', 'q']) {
            if (targetUrl.searchParams.has(key)) params[key] = targetUrl.searchParams.get(key);
        }
        return P.url(next, params);
    }
    return '';
}

P.openAuthModal = function openAuthModal(mode = 'login', options = {}) {
    const normalized = mode === 'register' || mode === 'dang-ky' ? 'register' : 'login';
    if ('returnUrl' in options) {
        source.authReturn = options.returnUrl || '';
    }
    auth(normalized, {
        email: options.email || '',
        status: options.status || '',
        focusTab: Boolean(options.focusTab),
    });
};

document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || (link.target && link.target !== '_self')) return;
    let targetUrl;
    try {
        targetUrl = new URL(link.getAttribute('href'), location.href);
    } catch {
        return;
    }
    if (targetUrl.origin !== location.origin) return;
    const targetPage = targetUrl.searchParams.get('trang');
    if (targetPage === 'dang-nhap' || targetPage === 'dang-ky') {
        event.preventDefault();
        const returnUrl = resolveAuthReturnFromUrl(targetUrl);
        P.openAuthModal(targetPage === 'dang-ky' ? 'register' : 'login', { returnUrl });
        return;
    }
    if (!source.accountId && (targetPage === 'dat-lich' || targetPage === 'gio-hang' || targetPage === 'dat-hang')) {
        event.preventDefault();
        const returnUrl = (targetUrl.pathname.split('/').pop() || 'index.php') + targetUrl.search + targetUrl.hash;
        const statusMap = {
            'dat-lich': 'Vui lòng đăng nhập để đặt lịch dịch vụ.',
            'gio-hang': 'Vui lòng đăng nhập để xem giỏ hàng của bạn.',
            'dat-hang': 'Vui lòng đăng nhập để tiếp tục thanh toán.',
        };
        P.openAuthModal('login', { returnUrl, status: statusMap[targetPage] || '' });
    }
});

const authPage = $('#auth-page');
if (source.openAuthModal || source.authReturn) {
    $('#header button[onclick="accountMenu()"]')?.focus({ preventScroll: true });
    auth(source.openAuthModal === 'dang-ky' || P.page === 'dang-ky' ? 'register' : 'login');
} else if (authPage) {
    auth(authPage.dataset.authMode);
}

function openRecoveryModal(identifier, afterLogin) {
    modal('<h2>Quên mật khẩu</h2><form id="recovery-form" data-action="quen-mat-khau"><label class="field">Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label><p role="status"></p><div class="auth-recovery-actions"><button class="btn" type="submit">Gửi liên kết đặt lại</button><button class="link" type="button" data-recovery-back>Quay lại đăng nhập</button></div></form>', true);
    const form = $('#recovery-form');
    if (afterLogin) form.closest('.auth-backdrop').classList.add('purchase-auth-backdrop');
    form.elements.email.value = identifier.includes('@') ? identifier : '';
    $('[data-recovery-back]').addEventListener('click', () => auth('login', {email:form.elements.email.value, afterLogin}));
    bindRecoveryForm(form);
    form.elements.email.focus();
}

function bindRecoveryForm(recoveryForm) {
    const reset = recoveryForm.dataset.action === 'dat-lai-mat-khau';
    const token = reset ? new URLSearchParams(location.hash.slice(1)).get('token') : null;
    if (reset && location.hash) history.replaceState(null, '', location.pathname + location.search);
    const message = recoveryForm.querySelector('[role="status"]');
    const button = recoveryForm.querySelector('button[type="submit"]');
    if (reset && !token) {
        message.textContent = 'Liên kết thiếu mã đặt lại mật khẩu. Hãy yêu cầu liên kết mới.';
        button.disabled = true;
    }
    recoveryForm.addEventListener('submit', async event => {
        event.preventDefault();
        if (button.disabled || !recoveryForm.reportValidity()) return;
        const body = Object.fromEntries(new FormData(recoveryForm));
        if (reset) {
            if (body.password !== body.password_confirmation) {
                message.textContent = 'Mật khẩu nhập lại chưa khớp.';
                return;
            }
            body.token = token;
        }
        button.disabled = true;
        message.textContent = 'Đang xử lý…';
        try {
            const result = await P.api('api/xac-thuc.php?action=' + recoveryForm.dataset.action, { method: 'POST', body });
            message.textContent = result.message;
            recoveryForm.reset();
            if (reset) {
                recoveryForm.querySelectorAll('input').forEach(input => { input.disabled = true; });
                history.replaceState(null, '', P.url('dang-nhap'));
                P.openAuthModal('login', {
                    returnUrl: '',
                    status: result.message || 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.',
                });
                return;
            }
        } catch (error) {
            message.textContent = error.message;
        }
        button.disabled = false;
    });
}

const recoveryForm = $('#recovery-form');
if (recoveryForm) bindRecoveryForm(recoveryForm);
