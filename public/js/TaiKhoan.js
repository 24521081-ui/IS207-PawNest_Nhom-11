'use strict';

function petFromApi(row) {
    return { id: row.Ma_TC, name: row.Ten_TC, species: row.Loai, breed: row.Giong,
        sex: row.Gioi_Tinh, birthday: row.Ngay_Sinh, weight: row.Can_Nang_Kg,
        note: row.Ghi_Chu_Suc_Khoe, img: row.Duong_Dan_Anh || (row.Loai === 'Chó' ? 'dog.jpg' : 'cat.jpg') };
}

async function refreshPets() {
    const { data } = await P.api('api/thu-cung.php?action=danh-sach');
    state.pets = data.map(petFromApi);
    if (!Array.isArray(booking.ma_thu_cung) && !state.pets.some(pet => pet.id === booking.pet))
        booking.pet = state.pets[0]?.id ?? 0;
    render();
}

function ageFromPetBirthday(birthday, today) {
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(birthday ?? '') || birthday > today) return '';
    return String(Number(today.slice(0, 4)) - Number(birthday.slice(0, 4))
        - (today.slice(5) < birthday.slice(5) ? 1 : 0));
}

function estimatePetBirthday(age, today) {
    const [year, month, day] = today.split('-').map(Number);
    const birthYear = year - Number(age);
    const lastDay = new Date(Date.UTC(birthYear, month, 0)).getUTCDate();
    return [birthYear, month, Math.min(day, lastDay)].map(n => String(n).padStart(2, '0')).join('-');
}

let petEditorSaving = false;
function petModal(id, options = {}) {
    if (petEditorSaving) {
        notify('Hồ sơ đang được lưu. Vui lòng chờ kết quả trước khi mở lại.');
        return;
    }
    if (source.role !== 'VT01') {
        if (!source.accountId) {
            if (typeof P.openAuthModal === 'function') {
                P.openAuthModal('login', {
                    returnUrl: P.url(P.page),
                    status: 'Vui lòng đăng nhập để quản lý hồ sơ thú cưng.',
                });
            } else {
                location.assign(P.url('dang-nhap', { next: P.page }));
            }
        }
        else notify('Hồ sơ thú cưng dành cho tài khoản khách hàng.');
        return;
    }
    const pet = state.pets.find(p => p.id === id);
    const previousWeight = pet?.weight == null ? "" : String(pet.weight);
    const today = P.serviceTime(new Date().toISOString()).slice(0, 10).split('/').reverse().join('-');
    const previousAge = ageFromPetBirthday(pet?.birthday, today);
    let persistedId = pet?.id;
    modal(`<h2>${pet ? 'Chỉnh sửa' : 'Thêm'} thú cưng</h2>
        <form id="pet-form">
            <label class="field">Tên thú cưng<input name="name" required maxlength="100" value="${esc(pet?.name)}"></label>
            <div class="two">
                <label class="field">Loài<select name="species"><option>Chó</option><option ${pet?.species === 'Mèo' ? 'selected' : ''}>Mèo</option></select></label>
                <label class="field">Giống<input name="breed" maxlength="100" value="${esc(pet?.breed)}"></label>
                <label class="field">Giới tính<select name="sex">${['', 'Đực', 'Cái'].map(sex => `<option value="${sex}" ${sex === (pet?.sex ?? '') ? 'selected' : ''}>${sex || 'Chưa rõ'}</option>`).join('')}</select></label>
                <label class="field">Tuổi (năm)<input name="age" type="number" min="0" max="${Number(today.slice(0, 4)) - 1000}" step="1" inputmode="numeric" value="${esc(previousAge)}"><small>Ngày sinh được ước tính khi bạn nhập hoặc đổi tuổi.</small></label>
                <label class="field">Cân nặng (kg)<input name="weight_kg" type="number" min="0.1" max="999.99" step="0.1" inputmode="decimal" value="${esc(previousWeight)}"></label>
                <div class="field pet-upload"><span>Ảnh đại diện (tối đa 5 MB)</span><div class="pet-upload-controls"><img class="pet-upload-preview" src="${esc(pet?.img ? P.img(pet.img) : "")}" alt="Ảnh thú cưng" ${pet?.img ? "" : "hidden"}><input class="sr-only" aria-label="Ảnh đại diện thú cưng" name="photo" type="file" accept="image/jpeg,image/png,image/webp"><button class="btn outline" type="button" data-pet-upload>Chọn ảnh</button></div><span data-pet-upload-name role="status"></span></div>
            </div>
            <label class="field">Ghi chú<textarea name="health_notes" maxlength="1000">${esc(pet?.note)}</textarea></label>
            <p class="error" role="status"></p>
            <button type="submit" class="btn wide">Lưu hồ sơ</button>
        </form>`);
    const petForm = $('#pet-form');
    const input = petForm.elements.photo;
    const feedback = petForm.querySelector('[data-pet-upload-name]');
    const preview = petForm.querySelector('.pet-upload-preview');
    petForm.querySelector('[data-pet-upload]').addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
        const image = input.files[0];
        if (!image) return;
        if (!['image/jpeg','image/png','image/webp'].includes(image.type) || image.size > 5 * 1024 * 1024) {
            input.value = '';
            feedback.textContent = 'Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB.';
            if (pet?.img) preview.src = P.img(pet.img);
            else preview.removeAttribute('src');
            preview.hidden = !pet?.img;
            return;
        }
        feedback.textContent = 'Đã chọn ảnh.';
        const reader = new FileReader();
        reader.onload = () => { if (input.files[0] === image) { preview.src = reader.result; preview.hidden = false; } };
        reader.readAsDataURL(image);
    });
    const weight = petForm.elements.weight_kg;
    if (/\.\d[1-9]$/.test(previousWeight)) { weight.step = 'any'; weight.min = '0.01'; weight.max = '999.99'; }
    weight.addEventListener('input', () => {
        weight.setCustomValidity(weight.value && weight.value !== previousWeight && !/^\d+(?:\.\d)?$/.test(weight.value) ? 'Chỉ nhập tối đa một chữ số thập phân.' : '');
    });
    $('#pet-form').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const submit = form.querySelector('[type="submit"]');
        if (petEditorSaving || submit.disabled || !form.reportValidity()) return;
        const { photo, age, ...fields } = Object.fromEntries(new FormData(form));
        const feedback = form.querySelector('.error');
        if (photo.size > 5 * 1024 * 1024) {
            feedback.textContent = 'Ảnh không được vượt quá 5 MB.';
            return;
        }
        const body = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim() || null]));
        if (pet && fields.weight_kg === previousWeight) delete body.weight_kg;
        if (age !== previousAge) body.birth_date = age === '' ? null : estimatePetBirthday(age, today);
        submit.disabled = true;
        petEditorSaving = true;
        feedback.textContent = 'Đang lưu…';
        let saved = false;
        try {
            const { data: account } = await P.api('api/xac-thuc.php?action=thong-tin-ca-nhan');
            if (account.Ma_VT !== 'VT01' || String(account.Ma_TK) !== String(source.accountId)) {
                throw new Error('Tài khoản đã thay đổi. Vui lòng tải lại trang trước khi lưu hồ sơ.');
            }
            const params = new URLSearchParams({ action: persistedId ? 'cap-nhat' : 'them' });
            if (persistedId) params.set('id', persistedId);
            const response = await P.api('api/thu-cung.php?' + params, { method: 'POST', body });
            persistedId = response.data.Ma_TC;
            saved = true;
            // Profile đã commit dù upload/refresh sau đó có thể thất bại.
            const updated = petFromApi(response.data);
            const existing = state.pets.findIndex(item => item.id === persistedId);
            if (existing < 0) state.pets.unshift(updated);
            else state.pets[existing] = updated;
            if (options.onSaved) await options.onSaved(response.data, pet);
            if (photo.size) {
                const upload = new FormData();
                upload.append('image', photo);
                const query = new URLSearchParams({ action: 'tai-anh', loai: 'thu-cung', id: persistedId });
                await P.api('api/anh.php?' + query, { method: 'POST', body: upload });
            }
            if (!options.onSaved) {
                booking.pet = persistedId;
                booking.room = '';
                booking.slot = '';
                P.draft();
            }
            await refreshPets();
            if (form.isConnected) closeModal();
            notify(response.message);
        } catch (error) {
            if (saved) void refreshPets().catch(() => {});
            feedback.textContent = saved ? 'Hồ sơ đã lưu. ' + error.message : error.message;
            if (!form.isConnected) notify(feedback.textContent);
            if (error.status === 401) P.profileError(error);
        } finally {
            petEditorSaving = false;
            submit.disabled = false;
        }
    });
}

function accountPetAge(pet) {
    const today = new Date().toLocaleDateString('sv-SE');
    const years = ageFromPetBirthday(pet.birthday, today);
    return years === '' ? 'Chưa ghi tuổi' : years + ' tuổi';
}

function accountPetPhoto(pet) {
    return /^(dog|cat)\.jpg$/.test(pet.img)
        ? '<span class="account-photo-placeholder" aria-label="Chưa có ảnh thú cưng">' + icon('paw') + '</span>'
        : `<img src="${esc(P.img(pet.img))}" alt="" loading="lazy">`;
}

function openAccountPet(pet) {
    modal(`<div class="account-pet-detail"><div class="account-pet-photo">${accountPetPhoto(pet)}</div>
        <h2>${esc(pet.name)}</h2><dl class="account-fields">
        ${[['Loài', pet.species], ['Giống', pet.breed], ['Giới tính', pet.sex], ['Ngày sinh', pet.birthday?.split('-').reverse().join('/')],
            ['Tuổi', accountPetAge(pet)], ['Cân nặng', pet.weight == null ? '' : pet.weight + ' kg'], ['Ghi chú', pet.note]]
            .map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value || 'Chưa ghi')}</dd></div>`).join('')}
        </dl></div>`);
}

function showAccountPets() {
    P.mount('#account-pets', state.pets.length ? state.pets.map(p => `<article class="account-pet account-card">
        <div class="account-pet-identity"><div class="account-pet-photo">${accountPetPhoto(p)}</div>
            <div><h3>${esc(p.name)}</h3>
                <span class="account-pet-badge">${[p.species, p.breed, p.sex].filter(Boolean).map(esc).join(' · ')}</span>
                <p>${esc(accountPetAge(p))} · ${p.weight == null || p.weight === '' ? 'Chưa cập nhật cân nặng' : esc(p.weight) + ' kg'}</p>
            </div>
        </div>
        <div class="button-row"><button class="link" type="button" data-pet-action="detail" data-pet-id="${esc(p.id)}">Xem hồ sơ</button><button class="link" type="button" data-pet-action="edit" data-pet-id="${esc(p.id)}">Sửa</button><button class="link" type="button" data-pet-action="delete" data-pet-id="${esc(p.id)}">Xóa</button></div>
    </article>`).join('') : empty('Bạn chưa có thú cưng', 'Thêm hồ sơ để đặt lịch cho bé.'));
}

if ($('#account-pets')) {
    P.pageRender = showAccountPets;
    $('#account-pets').textContent = 'Đang tải hồ sơ…';
    $('#pet-inactive')?.addEventListener('click', async () => {
        modal('<h2>Hồ sơ thú cưng đã ẩn</h2><div id="pet-hidden-list" role="status">Đang tải…</div>');
        const list = $('#pet-hidden-list');
        try {
            const { data } = await P.api('api/thu-cung.php?action=ngung-hoat-dong');
            list.replaceChildren();
            if (!data.length) list.textContent = 'Không có hồ sơ đủ điều kiện khôi phục.';
            for (const pet of data) {
                const row = document.createElement('div');
                row.className = 'row';
                row.textContent = pet.Ten_TC;
                const restore = document.createElement('button');
                restore.type = 'button';
                restore.className = 'btn outline sm';
                restore.textContent = 'Khôi phục';
                restore.addEventListener('click', async () => {
                    restore.disabled = true;
                    try {
                        const { message } = await P.api('api/thu-cung.php?action=khoi-phuc&id=' + encodeURIComponent(pet.Ma_TC),
                            { method: 'POST', body: {} });
                        await refreshPets();
                        closeModal();
                        notify(message);
                    } catch (error) {
                        restore.disabled = false;
                        P.profileError(error);
                    }
                });
                row.append(restore);
                list.append(row);
            }
        } catch (error) {
            list.textContent = error.message;
            if (error.status === 401) P.profileError(error);
        }
    });
    $('#account-pets').addEventListener('click', event => {
        const button = event.target.closest('[data-pet-action]');
        const pet = state.pets.find(item => item.id === button?.dataset.petId);
        if (!pet) return;
        if (button.dataset.petAction === 'edit') petModal(pet.id);
        if (button.dataset.petAction === 'detail') openAccountPet(pet);
        if (button.dataset.petAction === 'delete') {
            modal(`<h2>Xóa hồ sơ của ${esc(pet.name)}?</h2><div class="button-row"><button class="btn outline" type="button" onclick="closeModal()">Giữ lại</button><button class="btn" type="button" id="pet-delete">Xóa hồ sơ</button></div><p class="error" id="pet-delete-error" role="status"></p>`);
            $('#pet-delete').addEventListener('click', async event => {
                const submit = event.currentTarget;
                submit.disabled = true;
                try {
                    const { message } = await P.api('api/thu-cung.php?action=xoa&id=' + encodeURIComponent(pet.id), { method: 'POST', body: {} });
                    await refreshPets();
                    closeModal();
                    notify(message);
                } catch (error) {
                    $('#pet-delete-error').textContent = error.message;
                    if (error.status === 401) P.profileError(error);
                    submit.disabled = false;
                }
            });
        }
    });
    if (P.page === 'tai-khoan-them-thu-cung') petModal();
}
if (source.role === 'VT01' && ($('#account-pets') || P.page === 'dat-lich')) {
    refreshPets().then(() => {
        if (P.page !== 'tai-khoan-sua-thu-cung') return;
        const id = new URLSearchParams(location.search).get('id');
        if (state.pets.some(pet => pet.id === id)) petModal(id);
        else notify('Không tìm thấy hồ sơ thú cưng.');
    }).catch(error => {
        if ($('#account-pets')) $('#account-pets').textContent = error.message;
        if (error.status === 401) P.profileError(error);
    });
}
const profileForm = $('#profile-form');
if (profileForm) {
    const fields = ['name', 'phone', 'email'];
    const edit = $('#profile-edit');
    const cancel = $('#profile-cancel');
    const saved = $('#profile-saved');
    function showProfile() {
        for (const key of fields) {
            profileForm.elements[key].value = state.profile[key] ?? '';
            const value = document.querySelector('[data-profile-value="' + key + '"]');
            if (value) value.textContent = state.profile[key] || 'Chưa cập nhật';
        }
        const initial = $('#profile-initial');
        if (initial) initial.textContent = Array.from((state.profile.name ?? '').trim())[0]?.toLocaleUpperCase('vi') ?? '';
    }
    function setEditing(open) {
        showProfile();
        profileForm.hidden = !open;
        $('#profile-values').hidden = open;
        edit.hidden = open;
        profileForm.querySelector('[role="status"]').textContent = '';
        if (open) profileForm.elements.name.focus();
        else edit.focus();
    }
    showProfile();
    edit?.addEventListener('click', () => { saved.textContent = ''; setEditing(true); });
    cancel?.addEventListener('click', () => setEditing(false));
    profileForm.addEventListener('submit', async event => {
        event.preventDefault();
        const button = profileForm.querySelector('button[type="submit"]');
        if (button.disabled || !profileForm.reportValidity()) return;
        const body = Object.fromEntries([...new FormData(profileForm)].map(([key, value]) => [key, value.trim()]));
        button.disabled = true;
        if (cancel) cancel.disabled = true;
        const feedback = profileForm.querySelector('[role="status"]');
        feedback.textContent = 'Đang lưu…';
        try {
            const { data, message } = await P.api('api/xac-thuc.php?action=cap-nhat-ho-so', { method: 'POST', body });
            const profile = { name: data.Ho_Ten, email: data.Email, phone: data.SDT ?? '' };
            Object.assign(state.profile, profile);
            for (const key of Object.keys(profile)) profileForm.elements[key].value = profile[key];
            document.querySelectorAll('[data-profile-name]').forEach(el => { el.textContent = profile.name; });
            if (saved) {
                setEditing(false);
                saved.textContent = message;
            } else feedback.textContent = message;
        } catch (error) {
            feedback.textContent = error.message;
            if (error.status === 401) P.profileError(error);
        } finally {
            button.disabled = false;
            if (cancel) cancel.disabled = false;
        }
    });
}
const passwordPreview = $('#password-preview');
passwordPreview?.addEventListener('submit', event => {
    event.preventDefault();
    const { next, confirm } = passwordPreview.elements;
    const error = $('#password-preview-error');
    if (next.value !== confirm.value) {
        error.textContent = 'Mật khẩu nhập lại chưa khớp.';
        confirm.focus();
        return;
    }
    passwordPreview.reset();
    error.textContent = '';
    notify('Dữ liệu hợp lệ. Bản xem trước không đổi mật khẩu.');
});
document.querySelectorAll('[data-profile-name]').forEach(el => el.textContent = state.profile.name);
const accountOverview = document.getElementById('account-overview');
if (accountOverview) {
    try{const saved=JSON.parse(sessionStorage.getItem('pawnest-booking-draft'));if(saved?.accountId===String(source.accountId)&&saved.ma_thu_cung?.length)document.getElementById('continue-booking-draft').hidden=false;}catch{}
    const pendingRequests = P.pendingBookings();
    if (pendingRequests.length) {
        P.mount('#pending-booking-requests', pendingRequests.map(({body}) => `<p><a class="btn outline" href="${esc(P.url('dat-lich',{'ban-nhap':1,'yeu-cau':body.ma_dl}))}">Kiểm tra yêu cầu ${P.serviceCode(body.ma_dl)}</a></p>`).join(''));
        document.getElementById('pending-booking-requests').hidden = false;
    }
    const petList = $('#overview-pets');
    const bookingList = $('#overview-bookings');
    const recentOrders = $('#overview-orders');
    const overviewPets = [];
    petList.addEventListener('click', event => {
        const button = event.target.closest('[data-overview-pet]');
        const pet = overviewPets.find(p => String(p.id) === button?.dataset.overviewPet);
        if (pet) openAccountPet(pet);
    });
    async function loadOverviewList(target, request, show) {
        target.textContent = 'Đang tải…';
        try { show(await request()); }
        catch (error) { target.textContent = error.message; }
    }
    async function upcomingBookings() {
        const items = [];
        let page = 1, pages = 1;
        do {
            const {data} = await P.api('api/dich-vu-dat-lich.php?' +
                new URLSearchParams({action:'danh-sach', nhom:'sap-toi', page, page_size:100}));
            items.push(...data.items);
            pages = data.pagination.total_pages;
        } while (++page <= pages);
        return items.filter(row => row.Gio_Giao).sort((a,b) => a.Gio_Giao.localeCompare(b.Gio_Giao)).slice(0,3);
    }
    function refreshOverviewLists() {
        void loadOverviewList(petList, () => P.api('api/thu-cung.php?action=danh-sach'), ({data}) => {
            overviewPets.splice(0, overviewPets.length, ...data.slice(0,3).map(petFromApi));
            petList.innerHTML = overviewPets.length ? `<div class="account-pet-preview">${overviewPets.map(p => `
                <button type="button" data-overview-pet="${esc(p.id)}"><span class="account-avatar">${accountPetPhoto(p)}</span>
                <span><strong>${esc(p.name)}</strong><small>${esc(accountPetAge(p))}</small></span></button>`).join('')}</div>` : 'Chưa có thú cưng.';
        });
        void loadOverviewList(bookingList, upcomingBookings, items => {
            bookingList.innerHTML = items.length ? items.map(row => {
                const day = row.Gio_Giao.slice(8,10);
                const month = row.Gio_Giao.slice(5,7);
                const type = {spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Lưu trú & Grooming'}[row.Hinh_Thuc] || 'Lịch dịch vụ';
                const bookingStatus = row.Trang_Thai === 'Chờ Duyệt'
                    ? ({DA_DAT_COC:'Chờ xác nhận', DANG_GIU:'Chờ đặt cọc', HET_HAN:'Hết hạn giữ chỗ', DA_HUY:'Đã hủy'})[row.Trang_Thai_Giu] || row.Trang_Thai
                    : P.bookingStage(row);
                return `<article class="account-list-row account-appointment">
                    <time class="account-date"><strong>${esc(day)}</strong><small>Thg ${esc(month)}</small></time>
                    <div><strong>${type}</strong><p>${row.Thu_Cung.map(p => esc(p.Ten_TC)).join(', ')}</p>
                    <p>${P.serviceTime(row.Gio_Giao)} → ${P.serviceTime(row.Gio_Nhan)} · ${esc(row.Ten_CN)}</p>${Number(row.Da_Coc) > 0 ? `<p class="account-paid">Đã cọc <strong>${money(Number(row.Da_Coc))}</strong></p>` : ''}</div>
                    <div class="account-row-end"><span class="service-badge" data-status="${esc(bookingStatus)}">${esc(bookingStatus)}</span>
                    <a class="btn outline" data-booking-detail="${esc(row.Ma_DL)}" href="${esc(P.url('tai-khoan-chi-tiet-lich-dat',{id:row.Ma_DL}))}">Xem chi tiết</a></div>
                </article>`;
            }).join('') : 'Chưa có lịch hẹn sắp tới.';
        });
        void loadOverviewList(recentOrders, async () => {
            const {data} = await P.api('api/don-hang.php?action=danh-sach&page=1');
            return Promise.all(data.items.slice(0,3).map(async order => {
                try {
                    const {data: detail} = await P.api('api/don-hang.php?action=chi-tiet&id=' + encodeURIComponent(order.Ma_DH));
                    return {...order, items: detail.items};
                } catch { return order; }
            }));
        }, orders => {
            recentOrders.innerHTML = orders.length ? orders.map(order => {
                const item = order.items?.[0];
                const image = item && catalogLineImage(item.Ma_SP,item.Ma_SKU);
                const title = item?.Ten_Hang_Khi_Dat || 'Đơn hàng ' + order.Ma_DH;
                return `<a class="account-list-row" href="${esc(P.url('tai-khoan-chi-tiet-don-hang',{id:order.Ma_DH}))}">
                    <div class="account-order-info">${image?.image && !image.illustrative ? `<img src="${esc(image.image)}" alt="" loading="lazy">` : ''}
                    <div><strong>${esc(title)}</strong>${order.items?.length > 1 ? `<small> và ${order.items.length - 1} mặt hàng khác</small>` : ''}
                    <p>${P.serviceCode(order.Ma_DH)} · ${P.serviceTime(order.Ngay_Tao)}</p></div></div>
                    <div class="account-row-end"><strong>${money(order.Tong_Tien)}</strong><small>${esc(order.Trang_Thai)}</small></div>
                </a>`;
            }).join('') : 'Chưa có đơn hàng.';
        });
    }

    let overviewRevision = 0;
    async function loadOverview() {
        const rev = ++overviewRevision;
        const feedback = document.getElementById('overview-feedback');
        accountOverview.querySelectorAll('[data-count]').forEach(el => el.textContent = '…');
        feedback.textContent = 'Đang tải tổng quan…';
        try {
            const {data} = await fetchCustomerOverview();
            if (rev !== overviewRevision) return;
            const values = {...data.Khach_Hang,...data.Nhom,
                bookings:data.Trang_Thai.reduce((sum,row)=>sum+Number(row.So_Lich),0)};
            accountOverview.querySelectorAll('[data-count]').forEach(el=>{
                el.textContent = values[el.dataset.count] ?? '—';
            });
            P.mount('#overview-notifications',[...data.Thong_Bao].sort((a,b) => String(b.Thoi_Diem).localeCompare(String(a.Thoi_Diem))).map(n=>`<li${n.Noi_Dung.startsWith('Đã nhận đặt cọc') ? ' class="account-notice-paid"' : ''}><a data-notice="${esc(n.Ma_Thong_Bao)}" data-read="${n.Da_Doc}" href="${esc(P.url(n.Ma_DH?'tai-khoan-chi-tiet-don-hang':'tai-khoan-chi-tiet-lich-dat',{id:n.Ma_DH||n.Ma_DL}))}">${esc(n.Noi_Dung)}</a><small>${P.serviceCode(n.Ma_DL||n.Ma_DH)} · ${P.serviceTime(n.Thoi_Diem)}</small></li>`).join('')||'<li>Chưa có cập nhật dịch vụ.</li>');
            feedback.textContent = '';
        } catch(error) {
            if(rev!==overviewRevision)return;
            accountOverview.querySelectorAll('[data-count]').forEach(el=>el.textContent='—');
            feedback.textContent=error.message;
            if(error.status===401)P.profileError(error);
        }
    }
    document.getElementById('overview-notifications').addEventListener('click',async event=>{
        const link=event.target.closest('a[data-notice]');
        if(!link||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
        event.preventDefault();
        try{await P.api('api/dich-vu-dat-lich.php?action=danh-dau-da-doc',{method:'POST',body:{ma_thong_bao:link.dataset.notice}});}catch(error){notify(error.message);}
        location.assign(link.href);
    });
    document.getElementById('overview-refresh').addEventListener('click', () => { void loadOverview(); refreshOverviewLists(); });

    document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadOverview();});
    setInterval(()=>{if(!document.hidden)loadOverview();},30000);
    void loadOverview();
    refreshOverviewLists();
}

const passwordForm = $('#change-password-form');
passwordForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = passwordForm.querySelector('button[type="submit"]');
    if (button.disabled || !passwordForm.reportValidity()) return;
    const body = Object.fromEntries(new FormData(passwordForm));
    const feedback = passwordForm.querySelector('[role="status"]');
    if (body.password !== body.password_confirmation) {
        feedback.textContent = 'Mật khẩu nhập lại chưa khớp.';
        return;
    }
    button.disabled = true;
    try {
        await P.api('api/xac-thuc.php?action=doi-mat-khau', { method: 'POST', body });
        passwordForm.reset();
        if (typeof P.openAuthModal === 'function') {
            P.openAuthModal('login', {
                returnUrl: P.url(P.page),
                status: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.',
            });
        } else {
            location.assign(P.url('dang-nhap', { next: P.page }));
        }
    } catch (error) {
        feedback.textContent = error.message;
        if (error.status === 401) P.profileError(error);
        button.disabled = false;
    }
});
