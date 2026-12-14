'use strict';

function auth(mode = 'login') {
    const logo = `<a class="logo" href="#home">${icon('paw')} PawNest</a>`;
    if (mode === 'forgot') {
        modal(logo + '<h2>Quên mật khẩu</h2><p>Chức năng khôi phục mật khẩu chưa được triển khai.</p><button class="link" onclick="auth()">Quay lại đăng nhập</button>', true);
        return;
    }
    const register = mode === 'register';
    modal(`${logo}<h2 style="margin-top:28px">Tài khoản PawNest</h2>
        <div class="tabs"><button class="${register ? '' : 'active'}" onclick="auth()">Đăng nhập</button>
        <button class="${register ? 'active' : ''}" onclick="auth('register')">Đăng ký</button></div>
        <form id="auth-form">
        ${register ? '<label class="field">Họ tên<input name="name" autocomplete="name" maxlength="100" required></label><label class="field">Số điện thoại<input name="phone" type="tel" autocomplete="tel" pattern="0[0-9]{9}" placeholder="0901234567" required></label>' : ''}
        <label class="field">Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
        <label class="field">Mật khẩu<div class="password"><input id="password" name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="6"' : ''} required>
        <button type="button" aria-label="Hiện hoặc ẩn mật khẩu" onclick="$('#password').type=$('#password').type==='password'?'text':'password'">${icon('eye')}</button></div></label>
        ${register ? '' : '<button type="button" class="link" onclick="auth(\'forgot\')">Quên mật khẩu?</button>'}
        <p id="auth-message" role="alert"></p><button type="submit" class="btn wide">${register ? 'Đăng ký' : 'Đăng nhập'}</button></form>`, true);
    $('#auth-form').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const submit = form.querySelector('[type=submit]');
        submit.disabled = true;
        try {
            const result = await P.api('api/auth.php?action=' + mode, {
                method: 'POST', body: Object.fromEntries(new FormData(form))
            });
            if (register) {
                auth();
                $('#auth-message').textContent = result.message;
            } else {
                if (result.data.Ma_VT !== 'VT01' && P.page === 'dang-nhap' && new URLSearchParams(location.search).has('next')) {
                    // Router kiểm tra đích theo phiên vừa đăng nhập.
                    location.replace(location.href);
                    return;
                }
                const dashboards={VT02:'le-tan-tong-quan',VT03:'care-dashboard',VT04:'warehouse-dashboard',VT05:'branch-dashboard',VT06:'system-dashboard'};
                location.assign(P.url(dashboards[result.data.Ma_VT] || (result.data.Ma_VT === 'VT01' ? 'tai-khoan' : 'trang-chu')));
            }
        } catch (error) {
            form.querySelector('#auth-message').textContent = error.message;
        } finally {
            submit.disabled = false;
        }
    });
}

function accountMenu() {
    if (!state.user) return auth();
    if ($('.account-pop')) return $('.account-pop').remove();
    const div = document.createElement('div');
    div.className = 'account-pop';
    const links = source.role === 'VT01' ? `<a href="${P.url('tai-khoan')}">${icon('user')} Tài khoản của tôi</a><a href="${P.url('tai-khoan-lich-dat')}">Lịch đặt của tôi</a>` : '';
    div.innerHTML = links + '<button type="button" onclick="logout()">Đăng xuất</button>';
    $('#header').appendChild(div);
}

async function logout() {
    try {
        await P.api('api/auth.php?action=logout', { method: 'POST' });
        location.assign(P.url('trang-chu'));
    } catch (error) {
        notify(error.message);
    }
}
function searchModal() {
    modal('<h2>Tìm kiếm sản phẩm</h2><input class="search" placeholder="Thử “bát”, “hạt”, “vòng cổ”..." aria-label="Tìm sản phẩm" oninput="searchResults(this.value)"><div class="search-results" id="search-results"><p class="hint">Nhập tên sản phẩm để tìm trong cửa hàng mẫu.</p></div>');
    $('.search').focus();
}
function searchResults(query) {
    const list = query.trim() ? products.filter(p => p.name.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))) : [];
    P.mount('#search-results', list.length ? list.map(p => `<a class="search-result" href="${P.url('chi-tiet-san-pham', { id: p.id })}"><img src="${P.img(p.img)}" alt="${esc(p.name)}"><div><b>${esc(p.name)}</b>${money(p.price)}</div></a>`).join('') : empty(query ? 'Chưa tìm thấy sản phẩm' : 'Nhập tên sản phẩm'));
}
if ($('#auth-page')) {
    auth(P.page === 'dang-ky' ? 'register' : P.page === 'quen-mat-khau' ? 'forgot' : 'login');
    // Trang đăng nhập trực tiếp vẫn có thể mở lại biểu mẫu sau khi đóng.
}
