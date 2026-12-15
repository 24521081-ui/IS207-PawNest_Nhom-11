'use strict';

function petFromApi(row) {
    return { id: String(row.Ma_TC), name: row.Ten_TC, species: row.Loai, breed: row.Giong,
        sex: row.Gioi_Tinh, birthday: row.Ngay_Sinh, weight: row.Can_Nang_Kg,
        note: row.Ghi_Chu_Suc_Khoe, img: row.Duong_Dan_Anh || (row.Loai === 'Chó' ? 'dog.jpg' : 'cat.jpg') };
}

let petListStatus = 'loading';
let petListError = '';
let petRequest = 0;
async function refreshPets() {
    const request = ++petRequest;
    petListStatus = 'loading';
    if (P.page === 'dat-lich') render();
    try {
        const { data } = await P.api('api/thu-cung.php?action=danh-sach');
        if (request !== petRequest) return;
        state.pets = data.map(petFromApi);
        if (!state.pets.some(pet => pet.id === booking.pet)) booking.pet = '';
        petListStatus = 'ready';
        render();
    } catch (error) {
        if (request !== petRequest) return;
        petListStatus = error.status === 401 ? 'expired' : 'error';
        petListError = error.message;
        if (P.page === 'dat-lich') render();
        throw error;
    }
}

function petModal(id) {
    if (source.role !== 'VT01') {
        if (!source.accountId) location.assign(P.url('dang-nhap', { next: P.page }));
        else notify('Hồ sơ thú cưng dành cho tài khoản khách hàng.');
        return;
    }
    const pet = state.pets.find(p => p.id === id);
    let persistedId = pet?.id;
    modal(`<h2>${pet ? 'Chỉnh sửa' : 'Thêm'} thú cưng</h2>
        <form id="pet-form">
            <label class="field">Tên thú cưng<input name="name" required maxlength="100" value="${esc(pet?.name)}"></label>
            <div class="two">
                <label class="field">Loài<select name="species"><option>Chó</option><option ${pet?.species === 'Mèo' ? 'selected' : ''}>Mèo</option></select></label>
                <label class="field">Giống<input name="breed" maxlength="100" value="${esc(pet?.breed)}"></label>
                <label class="field">Giới tính<select name="sex">${['', 'Đực', 'Cái'].map(sex => `<option value="${sex}" ${sex === (pet?.sex ?? '') ? 'selected' : ''}>${sex || 'Chưa rõ'}</option>`).join('')}</select></label>
                <label class="field">Ngày sinh<input name="birth_date" type="date" value="${esc(pet?.birthday)}"></label>
                <label class="field">Cân nặng (kg)<input name="weight_kg" type="number" min="0.01" max="9999.99" step="0.01" value="${esc(pet?.weight)}"></label>
                <label class="field">Ảnh đại diện (tối đa 5 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
            </div>
            <label class="field">Ghi chú<textarea name="health_notes" maxlength="1000">${esc(pet?.note)}</textarea></label>
            <p class="error" role="status"></p>
            <button type="submit" class="btn wide">Lưu hồ sơ</button>
        </form>`);
    $('#pet-form').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const submit = form.querySelector('[type="submit"]');
        if (submit.disabled || !form.reportValidity()) return;
        const { photo, ...fields } = Object.fromEntries(new FormData(form));
        const feedback = form.querySelector('[role="status"]');
        if (photo.size > 5 * 1024 * 1024) {
            feedback.textContent = 'Ảnh không được vượt quá 5 MB.';
            return;
        }
        const body = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim() || null]));
        submit.disabled = true;
        feedback.textContent = 'Đang lưu…';
        let saved = false;
        try {
            const params = new URLSearchParams({ action: persistedId ? 'cap-nhat' : 'them' });
            if (persistedId) params.set('id', persistedId);
            const response = await P.api('api/thu-cung.php?' + params, { method: 'POST', body });
            persistedId = String(response.data.Ma_TC);
            saved = true;
            if (photo.size) {
                const upload = new FormData();
                upload.append('image', photo);
                const query = new URLSearchParams({ action: 'tai-anh', loai: 'thu-cung', id: persistedId });
                await P.api('api/anh.php?' + query, { method: 'POST', body: upload });
            }
            booking.pet = persistedId;
            booking.room = '';
            booking.slot = '';
            P.draft();
            await refreshPets();
            closeModal();
            notify(response.message);
        } catch (error) {
            if (saved) void refreshPets().catch(() => {});
            feedback.textContent = saved ? 'Hồ sơ đã lưu. ' + error.message : error.message;
            if (error.status === 401) P.profileError(error);
        } finally {
            submit.disabled = false;
        }
    });
}

function showAccountPets() {
    P.mount('#account-pets', state.pets.length ? state.pets.map(p => `<div class="choice pet-choice"><img src="${esc(P.img(p.img))}" alt=""><div><b>${esc(p.name)}</b><span>${esc([p.species, p.breed, p.sex, p.weight && p.weight + ' kg'].filter(Boolean).join(' · '))}</span>
        <div class="button-row"><button class="link" type="button" data-pet-action="detail" data-pet-id="${esc(p.id)}">Chi tiết</button><button class="link" type="button" data-pet-action="edit" data-pet-id="${esc(p.id)}">Sửa</button><button class="link" type="button" data-pet-action="delete" data-pet-id="${esc(p.id)}">Xóa</button></div></div></div>`).join('') : empty('Chưa có thú cưng', 'Thêm người bạn nhỏ để đặt lịch cho bé.'));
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
        if (button.dataset.petAction === 'detail') {
            modal(`<h2>${esc(pet.name)}</h2><p>${esc([pet.species, pet.breed, pet.sex, pet.weight && pet.weight + ' kg'].filter(Boolean).join(' · '))}</p><p>Ngày sinh: ${esc(pet.birthday || 'Chưa ghi')}</p><p>${esc(pet.note)}</p>`);
        }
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
        if (P.page !== 'dat-lich' && error.status === 401) P.profileError(error);
    });
}
const profileForm = $('#profile-form');
if (profileForm) {
    for (const key of ['name', 'phone', 'email'])
        profileForm.elements[key].value = state.profile[key];
    profileForm.addEventListener('submit', async event => {
        event.preventDefault();
        const button = profileForm.querySelector('button[type="submit"]');
        if (button.disabled || !profileForm.reportValidity()) return;
        const body = Object.fromEntries([...new FormData(profileForm)].map(([key, value]) => [key, value.trim()]));
        button.disabled = true;
        const feedback = profileForm.querySelector('[role="status"]');
        feedback.textContent = 'Đang lưu…';
        try {
            const { data, message } = await P.api('api/xac-thuc.php?action=cap-nhat-ho-so', { method: 'POST', body });
            const profile = { name: data.Ho_Ten, email: data.Email, phone: data.SDT ?? '' };
            Object.assign(state.profile, profile);
            for (const key of Object.keys(profile)) profileForm.elements[key].value = profile[key];
            document.querySelectorAll('[data-profile-name]').forEach(el => { el.textContent = profile.name; });
            feedback.textContent = message;
        } catch (error) {
            feedback.textContent = error.message;
            if (error.status === 401) P.profileError(error);
        } finally {
            button.disabled = false;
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
document.querySelectorAll('[data-count]').forEach(el => el.textContent = state[el.dataset.count].length);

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
        location.assign(P.url('dang-nhap', { next: P.page }));
    } catch (error) {
        feedback.textContent = error.message;
        if (error.status === 401) P.profileError(error);
        button.disabled = false;
    }
});
