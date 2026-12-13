'use strict';
// Hồ sơ và thú cưng dùng chung với trang đặt lịch.
function petModal(id) {
    const pet = state.pets.find(p => p.id == id);
    modal(`<h2>${pet ? 'Chỉnh sửa' : 'Thêm'} thú cưng</h2>
        <form id="pet-form">
            <label class="field">Tên thú cưng<input name="name" required maxlength="30" value="${esc(pet?.name)}"></label>
            <div class="two">
                <label class="field">Loài<select name="species"><option>Chó</option><option ${pet?.species === 'Mèo' ? 'selected' : ''}>Mèo</option></select></label>
                <label class="field">Giống<input name="breed" maxlength="80" value="${esc(pet?.breed)}"></label>
                <label class="field">Giới tính<select name="sex">${['Chưa rõ','Đực','Cái'].map(sex => `<option ${sex === pet?.sex ? 'selected' : ''}>${sex}</option>`).join('')}</select></label>
                <label class="field">Ngày sinh<input name="birthday" type="date" value="${esc(pet?.birthday)}"></label>
                <label class="field">Cân nặng (kg)<input name="weight" type="number" min="0.1" max="100" step="0.1" required value="${esc(pet?.weight)}"></label>
                <label class="field">Ảnh đại diện (tối đa 200 KB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
            </div>
            <label class="field">Ghi chú<textarea name="note" maxlength="250">${esc(pet?.note)}</textarea></label>
            <button type="submit" class="btn wide">Lưu hồ sơ demo</button>
        </form>`);
    const petForm = $('#pet-form');
    petForm.noValidate = true;
    for (const name of ['name', 'weight', 'birthday', 'photo']) {
        const field = petForm.elements[name];
        const error = document.createElement('span');
        error.id = 'pet-error-' + name;
        error.className = 'error';
        error.hidden = true;
        field.setAttribute('aria-describedby', error.id);
        field.after(error);
        field.addEventListener('input', () => {
            error.hidden = true;
            field.removeAttribute('aria-invalid');
        });
    }
    petForm.addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const values = Object.fromEntries(new FormData(form));
        const photo = values.photo;
        const localToday = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
        const weight = Number(values.weight), name = values.name.trim();
        const errors = {
            name: !name ? 'Nhập tên thú cưng.' : name.length > 30 ? 'Tên tối đa 30 ký tự.' : '',
            weight: !form.elements.weight.validity.valid || !Number.isFinite(weight) ? 'Nhập cân nặng từ 0,1 đến 100 kg.' : '',
            birthday: values.birthday > localToday ? 'Ngày sinh không thể ở tương lai.' : '',
            photo: photo.size && (photo.size > 200 * 1024 || !['image/jpeg','image/png','image/webp'].includes(photo.type))
                ? 'Chọn ảnh JPG, PNG hoặc WebP dung lượng tối đa 200 KB.' : '',
        };
        for (const [key, message] of Object.entries(errors)) {
            const error = form.querySelector('#pet-error-' + key);
            error.textContent = message;
            error.hidden = !message;
            if (message) form.elements[key].setAttribute('aria-invalid', 'true');
        }
        if (Object.values(errors).some(Boolean)) {
            form.querySelector('[aria-invalid="true"]').focus();
            return;
        }
        let img = pet?.species === values.species ? pet.img : values.species === 'Chó' ? 'dog.jpg' : 'cat.jpg';
        const submit = form.querySelector('button[type="submit"]');
        if (submit.disabled) return;
        if (photo.size) {
            submit.disabled = true;
            try {
                img = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(photo);
                });
            } catch {
                const error = form.querySelector('#pet-error-photo');
                error.textContent = 'Không đọc được ảnh. Chọn tệp khác.';
                error.hidden = false;
                return;
            } finally { submit.disabled = false; }
            if (!form.isConnected || !validPetPhoto(img)) return;
        }
        const saved = { id: pet?.id || Date.now(), name, species: values.species, weight, img,
            breed: values.breed.trim(), sex: values.sex, birthday: values.birthday, note: values.note.trim() };
        const previous = state.pets;
        state.pets = pet ? state.pets.map(p => p.id === pet.id ? saved : p) : [...state.pets, saved];
        if (!save()) {
            state.pets = previous;
            return;
        }
        if (!pet)
            booking.pet = saved.id;
        booking.room = '';
        booking.slot = '';
        P.draft();
        closeModal();
        render();
        notify('Đã lưu hồ sơ thú cưng mẫu.');
    });
}
function showAccountPets() {
    P.mount('#account-pets', state.pets.length ? state.pets.map(p => `<div class="choice pet-choice"><img src="${P.img(p.img)}" alt=""><div><b>${esc(p.name)}</b><span>${esc([p.species, p.breed, p.sex].filter(Boolean).join(' · '))} · ${p.weight} kg</span>
        <div class="button-row"><button class="link" type="button" data-pet-action="detail" data-pet-id="${esc(p.id)}">Chi tiết</button><button class="link" type="button" data-pet-action="edit" data-pet-id="${esc(p.id)}">Sửa</button><button class="link" type="button" data-pet-action="delete" data-pet-id="${esc(p.id)}">Xóa</button></div></div></div>`).join('') : empty('Chưa có thú cưng', 'Thêm người bạn nhỏ để đặt lịch cho bé.'));
}
if ($('#account-pets')) {
    P.pageRender = showAccountPets;
    render();
    $('#account-pets').addEventListener('click', event => {
        const button = event.target.closest('[data-pet-action]');
        const pet = state.pets.find(item => String(item.id) === button?.dataset.petId);
        if (!pet) return;
        if (button.dataset.petAction === 'edit') petModal(pet.id);
        if (button.dataset.petAction === 'detail') {
            modal(`<h2>${esc(pet.name)}</h2><p>${esc(pet.species)} · ${esc(pet.breed || 'Chưa ghi giống')} · ${esc(pet.sex || 'Chưa rõ')} · ${pet.weight} kg</p><p>Ngày sinh: ${esc(pet.birthday || 'Chưa ghi')}</p><p>${esc(pet.note)}</p><h3>Lịch sử dịch vụ</h3><p class="hint">Bản mẫu chưa có lịch sử dịch vụ theo từng thú cưng.</p>`);
        }
        if (button.dataset.petAction === 'delete') {
            modal(`<h2>Xóa hồ sơ của ${esc(pet.name)}?</h2><div class="button-row"><button class="btn outline" type="button" onclick="closeModal()">Giữ lại</button><button class="btn" type="button" id="pet-delete">Xóa hồ sơ mẫu</button></div>`);
            $('#pet-delete').addEventListener('click', () => {
                const previous = state.pets;
                state.pets = previous.filter(item => item.id !== pet.id);
                if (!save()) { state.pets = previous; return; }
                if (booking.pet === pet.id) {
                    booking.pet = state.pets[0]?.id ?? 0;
                    booking.room = '';
                    booking.slot = '';
                    P.draft();
                }
                closeModal();
                render();
                notify('Đã xóa hồ sơ mẫu.');
            });
        }
    });
    if (P.page === 'tai-khoan-them-thu-cung')
        petModal();
    if (P.page === 'tai-khoan-sua-thu-cung') {
        const id = new URLSearchParams(location.search).get('id');
        if (state.pets.some(p => p.id == id))
            petModal(id);
        else
            notify('Không tìm thấy hồ sơ thú cưng.');
    }
}
const profileForm = $('#profile-form');
if (profileForm) {
    for (const key of ['name', 'phone', 'email'])
        profileForm.elements[key].value = state.profile[key];
    profileForm.addEventListener('submit', event => {
        event.preventDefault();
        if (!profileForm.reportValidity())
            return;
        const profile = Object.fromEntries(new FormData(profileForm));
        for (const key of Object.keys(profile))
            profile[key] = profile[key].trim();
        if (!profile.name) {
            notify('Vui lòng nhập họ tên.');
            return;
        }
        const previous = state.profile;
        state.profile = { ...previous, ...profile };
        if (!save()) {
            state.profile = previous;
            return;
        }
        notify('Đã cập nhật thông tin demo');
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
