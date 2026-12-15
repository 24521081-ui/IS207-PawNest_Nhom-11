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
const managementEndpoint = ['nhan-vien', 'khach-hang'].includes(managementScreen) ? managementScreen : 'quan-tri-san-pham';
let managementSubmit = null;

function managementApi(action, id, body) {
    const params = new URLSearchParams({ action });
    if (id) params.set('id', id);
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
function managementField([key, text, dto, type = 'text', required = false], record) {
    const label = document.createElement('label');
    label.className = 'field';
    label.textContent = text;
    const input = document.createElement(typeof type === 'object' ? 'select' : 'input');
    if (typeof type === 'object') {
        if (!required) input.append(new Option('Chọn', ''));
        for (const [value, name] of Object.entries(type)) input.append(new Option(name, value));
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
    if (managementScreen === 'nhan-vien') {
        if (!record) return [['them', 'Tạo nhân viên', [...commonContact,
            ['role', 'Vai trò', 'Ma_VT', employeeRoles, true],
            ['branch_id', 'Mã chi nhánh', 'Ma_CN', 'text', managementActorIsGlobal],
            ['delivery', 'Cách bàn giao mật khẩu', null, { show: 'Hiện một lần', email: 'Gửi qua email' }, true],
            ...employeeProfile, ['national_id', 'CCCD', 'CCCD']]]];
        const actions = [['cap-nhat-tai-khoan', 'Sửa liên hệ', commonContact], ['cap-nhat-ho-so', 'Sửa hồ sơ', employeeProfile]];
        if (record.Ma_VT !== 'VT05') actions.push(['cap-nhat-trang-thai', 'Khóa / mở tài khoản',
            [['status', 'Trạng thái mới', 'Trang_Thai_Tai_Khoan', accountStatuses, true]]]);
        if (managementActorIsGlobal) {
            actions.push(['cap-nhat-luong', 'Sửa lương cơ bản', [['base_salary', 'Lương cơ bản', 'Luong_Co_Ban', 'text', true]]]);
            if (record.Trang_Thai_Lam_Viec === 'Nghỉ Việc') actions.push(['quay-lai-lam-viec', 'Tiếp nhận lại',
                [['branch_id', 'Mã chi nhánh', 'Ma_CN', 'text', true], ['role', 'Vai trò', 'Ma_VT', allStaffRoles, true],
                    ['reset_password', 'Cấp mật khẩu mới một lần', null, 'checkbox']]]);
            if (record.Ma_VT === 'VT05') {
                actions.push(['thay-quan-ly', 'Thay quản lý chi nhánh', [
                    ['replacement_id', 'Mã nhân viên thay thế', null, 'text', true],
                    ['role', 'Vai trò mới của quản lý cũ', null, employeeRoles, true],
                    ['status', 'Trạng thái tài khoản cũ', 'Trang_Thai_Tai_Khoan', accountStatuses, true],
                    ['handover_confirmed', 'Đã hoàn tất bàn giao', null, 'checkbox', true]
                ]]);
            } else {
                actions.push(['doi-vai-tro', 'Đổi vai trò', [['role', 'Vai trò mới', 'Ma_VT', allStaffRoles, true]]],
                    ['chuyen-chi-nhanh', 'Chuyển chi nhánh', [['branch_id', 'Mã chi nhánh mới', 'Ma_CN', 'text', true]]]);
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

async function openManagementRecord(id) {
    managementSubmit = null;
    managementSave.hidden = true;
    managementStatus.textContent = 'Đang tải…';
    $('#vh-dialog-title').textContent = id ? 'Thao tác ' + id : 'Thêm mới';
    managementFields.replaceChildren();
    if (!managementDialog.open) managementDialog.showModal();
    try {
        const detailsAction = managementScreen === 'sku' ? 'chi-tiet-sku'
            : managementScreen === 'danh-muc-san-pham' ? 'chi-tiet-danh-muc' : 'chi-tiet';
        const { data } = id ? await managementApi(detailsAction, id) : { data: null };
        const record = data ?? (managementData.config.branchId ? { Ma_CN: managementData.config.branchId } : null);
        const specs = await managementSpec(data);
        if (!managementDialog.open) return;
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
            inputs.replaceChildren(...fields.map(field => managementField(field, record)));
            if (!fields.length) {
                const confirm = document.createElement('p');
                confirm.textContent = title + ' ' + id + '?';
                inputs.append(confirm);
            }
            if (managementScreen === 'nhan-vien' && data?.CCCD) {
                const info = document.createElement('p');
                info.textContent = 'CCCD: ' + data.CCCD + ' · Lương cơ bản: ' + money(data.Luong_Co_Ban ?? 0);
                inputs.prepend(info);
            }
            managementSubmit = { id, action, fields, record };
            managementStatus.textContent = '';
        }
        select.addEventListener('change', updateFields);
        updateFields();
        managementSave.hidden = false;
        managementSave.textContent = 'Xác nhận';
    } catch (error) {
        managementStatus.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    }
}

$('#vh-live-add').addEventListener('click', () => openManagementRecord(null));
$('#vh-records').addEventListener('click', event => {
    const button = event.target.closest('[data-live-record]');
    if (button) void openManagementRecord(button.dataset.liveRecord);
});
managementForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!managementSubmit || managementSave.hidden || managementSave.disabled || !managementForm.reportValidity()) return;
    const { id, action, fields, record } = managementSubmit;
    const formData = new FormData(managementForm);
    managementSave.disabled = true;
    managementStatus.textContent = 'Đang lưu…';
    try {
        let result;
        if (action === 'tai-anh') {
            const query = new URLSearchParams({ action, id, loai: managementScreen });
            result = await P.api('api/anh.php?' + query, { method: 'POST', body: formData });
        } else {
            const body = {};
            const partial = (managementScreen === 'khach-hang' && action === 'cap-nhat') || action === 'cap-nhat-ho-so';
            for (const [key, , dto, type, required] of fields) {
                const raw = formData.get(key);
                const value = type === 'checkbox' ? raw !== null : String(raw ?? '').trim();
                if (partial && value === String(record?.[dto] ?? '')) continue;
                if (!required && value === '' && !id) continue;
                body[key] = required || value !== '' ? value : null;
            }
            if (partial && !Object.keys(body).length) {
                managementStatus.textContent = 'Chưa thay đổi dữ liệu.';
                return;
            }
            result = await managementApi(action, id, body);
        }
        if (result.data?.initial_password) {
            managementFields.textContent = 'Mật khẩu cấp một lần: ' + result.data.initial_password;
            managementStatus.textContent = result.message;
            managementSave.hidden = true;
            managementDialog.addEventListener('close', () => location.reload(), { once: true });
        } else if (result.data?.delivery_status === 'not_sent') {
            managementFields.textContent = 'Tài khoản đã được tạo. Chưa gửi được thư thiết lập mật khẩu.';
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
        managementSave.disabled = false;
    }
});
