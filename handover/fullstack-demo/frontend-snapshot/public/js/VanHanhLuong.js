'use strict';

const managementData = JSON.parse(document.getElementById('vh-data').textContent);
const managementScreen = managementData.screen;
const managementRole = managementData.role;
const managementDialog = $('#vh-dialog');
const managementForm = $('#vh-form');
const managementSave = $('#vh-save');
const managementFields = $('#vh-fields');
const managementStatus = $('#vh-error');
const managementActorIsGlobal = managementRole === 'VT06';
const managementEndpoint = ['nhan-vien', 'khach-hang', 'chi-nhanh'].includes(managementScreen) ? managementScreen : 'quan-tri-san-pham';
let managementSubmit = null;
let boChonDiaChiChiNhanh = null;
let lanMoDiaChiChiNhanh = 0;

function managementApi(action, id, body) {
    if (managementScreen === 'chi-nhanh' && !managementActorIsGlobal && action === 'chi-tiet' && body === undefined) {
        return P.api('api/chi-nhanh.php?action=chi-nhanh-cua-toi');
    }
    const params = new URLSearchParams({ action });
    if (managementScreen === 'chi-nhanh') {
        if (id && body === undefined) params.set('ma_cn', id);
        if (id && body !== undefined) body = { ...body, Ma_CN: id };
    } else if (id) params.set('id', id);
    return P.api('api/' + managementEndpoint + '.php?' + params, body === undefined ? {} : { method: 'POST', body });
}

const employeeRoles = { VT02: 'Lễ tân', VT03: 'Chăm sóc', VT04: 'Kho' };
const allStaffRoles = { ...employeeRoles, VT05: 'Quản lý chi nhánh' };
const accountStatuses = { 'Hoạt Động': 'Hoạt động', 'Khóa': 'Khóa' };
const productTypes = { 'Bán Hàng': 'Bán hàng', 'Vật Tư': 'Vật tư', 'Cả Hai': 'Cả hai' };

const commonContact = [
    ['name', 'Họ tên', 'Ho_Ten', 'text', true], ['email', 'Email', 'Email', 'email', true],
    ['phone', 'Số điện thoại', 'SDT', 'tel', true],
];
const employeeProfile = [
    ['hire_date', 'Ngày vào làm', 'Ngay_Vao_Lam', 'date'],
    ['birth_date', 'Ngày sinh', 'Ngay_Sinh', 'date'],
    ['address', 'Địa chỉ', 'Dia_Chi'], ['notes', 'Ghi chú', 'Ghi_Chu'],
];
const optionalCustomerFields = [
    ['address', 'Địa chỉ', 'Dia_Chi'], ['notes', 'Ghi chú', 'Ghi_Chu'],
];
async function taiDanhSachChiNhanhHoatDong() {
    const { data } = await P.api('api/chi-nhanh.php?action=danh-sach-hoat-dong');
    const danhSach = Array.isArray(data) ? data : [];
    return Object.fromEntries(danhSach.filter(cn => cn?.Ma_CN && cn?.Ten_CN).map(cn => [cn.Ma_CN, cn.Ten_CN]));
}

function managementField([key, text, dto, type = 'text', required = false], record) {
    const label = document.createElement('label');
    label.className = 'field';
    label.textContent = text;
    if (type && typeof type === 'object' && 'readonlyText' in type) {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = type.readonlyText;
        input.readOnly = true;
        input.disabled = true;
        label.append(input);
        return label;
    }
    const input = document.createElement(typeof type === 'object' ? 'select' : 'input');
    if (typeof type === 'object') {
        const entries = Object.entries(type);
        if (!required) input.append(new Option('Chọn', ''));
        else if (!entries.length) input.append(new Option('Chưa có chi nhánh hoạt động', ''));
        for (const [value, name] of entries) input.append(new Option(name, value));
    } else {
        input.type = type;
        if (type === 'file') input.accept = 'image/jpeg,image/png,image/webp';
        if (type === 'tel') input.pattern = '0[0-9]{9}';
        if (type === 'checkbox') input.value = '1';
    }
    input.name = key;
    input.required = required;
    if (!['checkbox', 'file'].includes(type)) {
        const value = record?.[dto] ?? '';
        if (value !== '' || !required) input.value = value;
    }
    label.append(input);
    return label;
}

async function managementProductFields() {
    const { data } = await managementApi('danh-muc');
    const options = Object.fromEntries(data.map(row => [row.Ma_DM_SP, row.Ten_DM_SP]));
    return [['name', 'Tên sản phẩm', 'Ten_SP', 'text', true], ['category_id', 'Danh mục', 'Ma_DM_SP', options, true],
        ['type', 'Loại sản phẩm', 'Loai_SP', productTypes, true], ['unit', 'Đơn vị tính', 'Don_Vi_Tinh', 'text', true],
        ['description', 'Mô tả', 'Mo_Ta']];
}

const skuFields = [
    ['name', 'Tên phân loại', 'Ten_Phan_Loai', 'text', true], ['size', 'Kích thước', 'Kich_Thuoc'],
    ['color', 'Màu sắc', 'Mau_Sac'], ['price', 'Giá bán', 'Gia_Ban', 'text', true],
];
const categoryFields = [
    ['name', 'Tên danh mục', 'Ten_DM_SP', 'text', true], ['description', 'Mô tả', 'Mo_Ta'],
    ['target_margin', 'Biên lợi nhuận mục tiêu', 'Bien_Loi_Nhuan_Muc_Tieu'],
];

async function managementSpec(record) {
    if (managementScreen === 'chi-nhanh') {
        const lienHe = [['SDT', 'Số điện thoại', 'SDT', 'tel', true], ['Email', 'Email', 'Email', 'email', true]];
        const diaChi = [['Ten_CN', 'Tên chi nhánh', 'Ten_CN', 'text', true],
            ['Dia_Chi', 'Địa chỉ cụ thể (số nhà, tên đường)', 'Dia_Chi', 'text', true],
            ['Tinh_Thanh', 'Tỉnh / thành phố', 'Tinh_Thanh', 'text', true],
            ['Phuong_Xa', 'Phường / xã', 'Phuong_Xa', 'text', true]];
        return [[record ? 'cap-nhat' : 'them', record ? 'Sửa chi nhánh' : 'Thêm chi nhánh',
            [...(managementActorIsGlobal ? diaChi : []), ...lienHe]]];
    }
    if (managementScreen === 'nhan-vien') {
        const dsChiNhanh = (!record || managementActorIsGlobal) ? await taiDanhSachChiNhanhHoatDong() : {};
        if (!record) {
            const duLieuTrang = JSON.parse(document.getElementById('pawnest-data')?.textContent || '{}');
            const maChiNhanhPhien = managementData.config.branchId || duLieuTrang?.admin?.branchCode || '';
            const tenChiNhanhPhien = dsChiNhanh[maChiNhanhPhien] || duLieuTrang?.admin?.branchName || maChiNhanhPhien;
            const truongChiNhanh = managementActorIsGlobal
                ? ['branch_id', 'Chi nhánh', 'Ma_CN', dsChiNhanh, true]
                : ['branch_id', 'Chi nhánh', 'Ma_CN', { readonlyText: tenChiNhanhPhien, submitValue: maChiNhanhPhien }, true];
            const phuongThucBanGiao = {
                show: 'Hiện một lần',
                email: 'Gửi link thiết lập qua Email',
                both: 'Cả hai: Hiện một lần & Gửi email',
            };
            return [['them', 'Tạo nhân viên', [...commonContact,
                ['role', 'Vai trò', 'Ma_VT', employeeRoles, true],
                truongChiNhanh,
                ['delivery', 'Cách bàn giao mật khẩu', null, phuongThucBanGiao, true],
                ...employeeProfile, ['national_id', 'CCCD', 'CCCD']]]];
        }
        const actions = [['cap-nhat-tai-khoan', 'Sửa liên hệ', commonContact], ['cap-nhat-ho-so', 'Sửa hồ sơ', employeeProfile]];
        if (record.Ma_VT !== 'VT05') actions.push(['cap-nhat-trang-thai', 'Khóa / mở tài khoản',
            [['status', 'Trạng thái mới', 'Trang_Thai_Tai_Khoan', accountStatuses, true]]]);
        if (managementActorIsGlobal) {
            actions.push(['cap-nhat-luong', 'Sửa lương cơ bản', [['base_salary', 'Lương cơ bản', 'Luong_Co_Ban', 'text', true]]]);
            if (record.Trang_Thai_Lam_Viec === 'Nghỉ Việc') actions.push(['quay-lai-lam-viec', 'Tiếp nhận lại',
                [['branch_id', 'Chi nhánh', 'Ma_CN', dsChiNhanh, true], ['role', 'Vai trò', 'Ma_VT', allStaffRoles, true],
                    ['reset_password', 'Cấp mật khẩu mới một lần', null, 'checkbox']]]);
            if (record.Ma_VT === 'VT05') {
                actions.push(['thay-quan-ly', 'Thay quản lý chi nhánh', [
                    ['replacement_id', 'Mã nhân viên thay thế', null, 'text', true],
                    ['role', 'Vai trò mới của quản lý cũ', null, employeeRoles, true],
                    ['status', 'Trạng thái tài khoản cũ', 'Trang_Thai_Tai_Khoan', accountStatuses, true],
                    ['handover_confirmed', 'Đã hoàn tất bàn giao', null, 'checkbox', true]
                ]]);
            } else {
                const dsChiNhanhChuyen = Object.fromEntries(Object.entries(dsChiNhanh).filter(([ma]) => ma !== record.Ma_CN));
                actions.push(['doi-vai-tro', 'Đổi vai trò', [['role', 'Vai trò mới', 'Ma_VT', allStaffRoles, true]]],
                    ['chuyen-chi-nhanh', 'Chuyển chi nhánh', [['branch_id', 'Chi nhánh mới', null,
                        Object.keys(dsChiNhanhChuyen).length ? dsChiNhanhChuyen : dsChiNhanh, true]]]);
            }
        }
        return actions;
    }
    if (managementScreen === 'khach-hang') {
        const customerFields = commonContact.map(([key, label, dto, type]) => [key, label, dto, type, key === 'name']);
        if (!record) return [['them', 'Tạo hồ sơ tại quầy', [...customerFields, ...optionalCustomerFields]]];
        const actions = [['cap-nhat', 'Sửa hồ sơ', [...(record.Ma_TK ? [] : customerFields), ...optionalCustomerFields]]];
        if (managementRole !== 'VT02' && record.Ma_TK) actions.push(['cap-nhat-trang-thai', 'Khóa / mở tài khoản',
            [['status', 'Trạng thái mới', 'Trang_Thai_Tai_Khoan', accountStatuses, true]]]);
        return actions;
    }
    if (managementScreen === 'danh-muc-san-pham') return record
        ? [['cap-nhat-danh-muc', 'Sửa danh mục', categoryFields], ['xoa-danh-muc', 'Xóa danh mục', []]]
        : [['them-danh-muc', 'Thêm danh mục', categoryFields]];
    const isSku = managementScreen === 'sku';
    const kind = isSku ? 'sku' : 'san-pham';
    const fields = isSku ? skuFields : await managementProductFields();
    if (!record) return [['them-' + kind, 'Thêm mới', isSku
        ? [['product_id', 'Mã sản phẩm', 'Ma_SP', 'text', true], ...fields] : fields]];
    const statusAction = record.Trang_Thai === 'Hoạt Động' ? ['ngung-hoat-dong-', 'Ngừng hoạt động'] : ['khoi-phuc-', 'Khôi phục'];
    return [['cap-nhat-' + kind, 'Sửa thông tin', fields],
        [statusAction[0] + kind, statusAction[1], []], ['xoa-' + kind, 'Xóa', []],
        ['tai-anh', 'Cập nhật ảnh', [['image', 'Ảnh JPEG, PNG hoặc WebP (tối đa 5 MB)', null, 'file', true]]]];
}

const receptionDirectory = managementScreen === 'khach-hang' && managementRole === 'VT02' && !managementData.preview;
let recordVersion = 0;
managementDialog.addEventListener('close', () => {
    if (!managementDialog.open) recordVersion++;
});

// Trang chi tiết hiện có giới hạn thú cưng và lịch theo chi nhánh của lễ tân.
async function loadCustomerHistory(id, container) {
    const url = new URL(managementData.config.detailUrl, location.href);
    url.searchParams.set('khach', id);
    container.textContent = 'Đang tải thú cưng và lịch dịch vụ…';
    try {
        const response = await fetch(url, {cache:'no-store'});
        if (!response.ok) throw new Error();
        const template = document.createElement('template');
        template.innerHTML = await response.text();
        const history = template.content.querySelector('[data-customer-history]');
        if (history?.dataset.customerHistory !== id) throw new Error();
        container.replaceChildren(...history.childNodes);
    } catch {
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'btn outline sm';
        retry.textContent = 'Thử lại';
        retry.onclick = () => loadCustomerHistory(id, container);
        container.replaceChildren('Chưa tải được thú cưng và lịch dịch vụ. ', retry);
    }
}

function preparePanel(id) {
    managementDialog.classList.remove('ct-panel');
    managementDialog.querySelector('.customer-history')?.remove();
    managementDialog.querySelector('.ct-head')?.remove();
    $('#vh-cancel').textContent = id ? 'Hủy' : 'Đóng';
    $('#vh-dialog-title').hidden = !!id;
    if (!id) return;
    const names = {'khach-hang':'khách hàng','nhan-vien':'nhân viên','san-pham':'sản phẩm',
        'danh-muc-san-pham':'danh mục sản phẩm',sku:'SKU'};
    const title = 'Thông tin ' + names[managementScreen];
    $('#vh-dialog-title').textContent = title;
    ChiTiet.attach(managementDialog, title, () => $('#vh-cancel').click());
    if (!managementData.config.detailUrl) return;
    const history = document.createElement('section');
    history.className = 'customer-history';
    history.setAttribute('aria-live', 'polite');
    managementDialog.append(history);
    void loadCustomerHistory(id, history);
}

async function openManagementRecord(id) {
    const version = ++recordVersion;
    boChonDiaChiChiNhanh = null;
    managementSubmit = null;
    managementSave.hidden = true;
    managementSave.disabled = false;
    managementStatus.textContent = 'Đang tải…';
    $('#vh-dialog-title').textContent = id ? 'Thao tác ' + id : 'Thêm mới';
    managementFields.replaceChildren();
    preparePanel(id);
    if (!managementDialog.open) managementDialog.showModal();
    if (receptionDirectory) managementDialog.scrollTop = 0;
    try {
        const detailsAction = managementScreen === 'sku' ? 'chi-tiet-sku'
            : managementScreen === 'danh-muc-san-pham' ? 'chi-tiet-danh-muc' : 'chi-tiet';
        const { data } = id ? await managementApi(detailsAction, id) : { data: null };
        const record = data ?? (managementData.config.branchId ? { Ma_CN: managementData.config.branchId } : null);
        const specs = await managementSpec(data);
        if (!managementDialog.open || version !== recordVersion) return;
        const row = managementData.config.rows.find(item => item.id === id);
        function fill(container, fields) {
            container.replaceChildren(...fields.map(field => managementField(field, record)));
            if (!id) return;
            const keys = new Set(fields.map(([key]) => key));
            if (keys.has('description')) keys.add('note');
            if (keys.has('type')) keys.add('kind');
            const summary = [['Mã', id]];
            for (const [key, field] of Object.entries(managementData.config.fields)) {
                if (keys.has(key) || row?.[key] == null || key === 'pets') continue;
                const dto = commonContact.find(([name]) => name === key)?.[2];
                summary.push([field.label, record[dto] ?? field.options?.[row[key]] ?? row[key]]);
            }
            if (record.Ma_TK && managementScreen === 'khach-hang') {
                for (const [key, label, dto] of commonContact) {
                    if (record[dto] != null && row?.[key] == null) summary.push([label,record[dto]]);
                }
            }
            if (managementScreen === 'nhan-vien' && record.CCCD) {
                summary.push(['CCCD', record.CCCD]);
                if (!keys.has('base_salary') && record.Luong_Co_Ban != null) summary.push(['Lương cơ bản',money(record.Luong_Co_Ban)]);
            }
            container.insertAdjacentHTML('afterbegin', ChiTiet.fields(summary));
            if (row?.detail) {
                const info = document.createElement('p');
                info.textContent = row.detail;
                container.append(info);
            }
        }
        if (receptionDirectory && id) {
            const [action, , fields] = specs[0];
            fill(managementFields, fields);
            const hint = document.createElement('p');
            hint.textContent = 'Với hồ sơ online, lễ tân chỉ được sửa địa chỉ và ghi chú.';
            if (record.Ma_TK) managementFields.append(hint);
            managementSubmit = { id, action, fields, record };
            managementStatus.textContent = '';
            managementSave.hidden = false;
            managementSave.textContent = 'Lưu';
            return;
        }
        const select = document.createElement('select');
        select.append(...specs.map(([action, label]) => new Option(label, action)));
        const label = document.createElement('label');
        label.className = 'field';
        label.textContent = 'Thao tác';
        label.append(select);
        const inputs = document.createElement('div');
        managementFields.replaceChildren(label, inputs);
        function updateFields() {
            const [action, title, fields] = specs.find(([key]) => key === select.value);
            inputs.className = 'ct-inputs';
            fill(inputs, fields);
            managementSave.textContent = id && action.startsWith('cap-nhat') ? 'Lưu' : 'Xác nhận';
            if (!fields.length) {
                const confirm = document.createElement('p');
                confirm.textContent = title + ' ' + id + '?';
                inputs.append(confirm);
            }
            managementSubmit = { id, action, fields, record };
            managementStatus.textContent = '';
        }
        select.addEventListener('change', updateFields);
        updateFields();
        managementSave.hidden = false;
        managementSave.textContent = 'Xác nhận';
        if (managementScreen === 'chi-nhanh' && managementActorIsGlobal) {
            managementSave.disabled = true;
            managementStatus.textContent = 'Đang tải danh mục địa chỉ…';
            const { ganChonDiaChi } = await import('./DiaChiHanhChinh.js');
            if (!managementDialog.open || version !== recordVersion) return;
            const boChon = await ganChonDiaChi(managementForm, 'Tinh_Thanh', 'Phuong_Xa', 'Dia_Chi');
            if (!managementDialog.open || version !== recordVersion) return;
            boChonDiaChiChiNhanh = boChon;
            managementStatus.textContent = '';
            managementSave.disabled = false;
            select.disabled = true;
        }
    } catch (error) {
        if (!managementDialog.open || version !== recordVersion) return;
        managementStatus.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    }
}

$('#vh-live-add')?.addEventListener('click', () => openManagementRecord(null));
$('#vh-records').addEventListener('click', event => {
    const button = event.target.closest('[data-live-record]');
    if (button) void openManagementRecord(button.dataset.liveRecord);
});
managementForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (managementScreen === 'chi-nhanh' && managementActorIsGlobal
        && (!boChonDiaChiChiNhanh || !boChonDiaChiChiNhanh.kiemTra())) { managementForm.reportValidity(); return; }
    if (!managementSubmit || managementSave.hidden || managementSave.disabled || !managementForm.reportValidity()) return;
    const { id, action, fields, record } = managementSubmit;
    const formData = new FormData(managementForm);
    const panel = !!id;
    managementSave.disabled = true;
    if (panel) {
        managementDialog.setAttribute('aria-busy', 'true');
        $('#vh-cancel').disabled = true;
        managementFields.inert = true;
    }
    managementStatus.textContent = 'Đang lưu…';
    try {
        let result;
        if (action === 'tai-anh') {
            const query = new URLSearchParams({ action, id, loai: managementScreen });
            result = await P.api('api/anh.php?' + query, { method: 'POST', body: formData });
        } else {
            const body = {};
            const partial = (managementScreen === 'khach-hang' && action === 'cap-nhat') ||
                ['cap-nhat-ho-so', 'cap-nhat-san-pham', 'cap-nhat-danh-muc', 'cap-nhat-sku'].includes(action);
            for (const [key, , dto, type, required] of fields) {
                if (type && typeof type === 'object' && 'submitValue' in type) {
                    body[key] = type.submitValue;
                    continue;
                }
                const raw = formData.get(key);
                const value = type === 'checkbox' ? raw !== null : String(raw ?? '').trim();
                if (partial && value === String(record?.[dto] ?? '').trim()) continue;
                if (!required && value === '' && !id) continue;
                body[key] = required || value !== '' ? value : null;
            }
            if (partial && !Object.keys(body).length) {
                managementStatus.textContent = 'Chưa thay đổi dữ liệu.';
                return;
            }
            result = await managementApi(action, id, body);
        }
        if (panel && !result.data?.initial_password && result.data?.delivery_status !== 'not_sent') {
            if (receptionDirectory && action === 'cap-nhat') {
                managementDialog.close();
                managementDialog.dispatchEvent(new CustomEvent('customer-saved', {detail: result.data}));
                notify('Đã lưu thông tin khách hàng.');
                return;
            }
            managementSave.hidden = true;
            managementStatus.textContent = 'Đã lưu. Đang cập nhật danh sách…';
            try {
                const response = await fetch(location.href, {cache:'no-store'});
                if (!response.ok) throw new Error();
                const page = new DOMParser().parseFromString(await response.text(), 'text/html');
                const refreshed = JSON.parse(page.querySelector('#vh-data').textContent);
                if (refreshed.screen !== managementScreen || !Array.isArray(refreshed.config.rows)) throw new Error();
                managementData.config.rows = refreshed.config.rows;
                managementDialog.close();
                managementDialog.dispatchEvent(new CustomEvent('records-saved', {detail:{id, rows:refreshed.config.rows}}));
                notify(result.message || 'Đã lưu thay đổi.');
            } catch {
                managementStatus.textContent = 'Đã lưu thay đổi. Vui lòng tải lại trang để cập nhật danh sách.';
            }
            return;
        }
        if (result.data?.initial_password) {
            const dongMatKhau = document.createElement('p');
            dongMatKhau.textContent = 'Mật khẩu cấp một lần: ' + result.data.initial_password;
            const cacDong = [dongMatKhau];
            if (result.data.delivery_status === 'shown_and_sent') {
                const dongMail = document.createElement('p');
                dongMail.textContent = 'Đã gửi kèm liên kết thiết lập mật khẩu qua email cho nhân viên.';
                cacDong.push(dongMail);
            } else if (result.data.delivery_status === 'not_sent') {
                const dongCanhBao = document.createElement('p');
                dongCanhBao.textContent = 'Cảnh báo gửi email: '
                    + (result.data.delivery_error || 'Chưa gửi được thư thiết lập mật khẩu.')
                    + ' Có thể dùng chức năng Quên mật khẩu để gửi lại khi SMTP sẵn sàng.';
                cacDong.push(dongCanhBao);
            }
            managementFields.replaceChildren(...cacDong);
            managementStatus.textContent = result.message;
            managementSave.hidden = true;
            managementDialog.addEventListener('close', () => location.reload(), { once: true });
        } else if (result.data?.delivery_status === 'not_sent') {
            const dongLoi = document.createElement('p');
            dongLoi.textContent = 'Tài khoản đã được tạo. '
                + (result.data.delivery_error || 'Chưa gửi được thư thiết lập mật khẩu.')
                + ' Có thể dùng chức năng Quên mật khẩu để gửi lại khi SMTP sẵn sàng.';
            managementFields.replaceChildren(dongLoi);
            managementStatus.textContent = result.message;
            managementSave.hidden = true;
            managementDialog.addEventListener('close', () => location.reload(), { once: true });
        } else {
            location.reload();
        }
    } catch (error) {
        managementStatus.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    } finally {
        if (panel) {
            managementDialog.removeAttribute('aria-busy');
            $('#vh-cancel').disabled = false;
            managementFields.inert = false;
        }
        managementSave.disabled = false;
    }
});
