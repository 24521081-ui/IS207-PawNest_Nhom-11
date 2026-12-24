'use strict';
// F53: nút dùng điều kiện từ BE; URL HTML kiểm tra lại cùng quyền và điều kiện khi mở.
async function hienNutPhieuBanHang(vung, maDH, lop = 'btn outline') {
    const khuPhieu = document.createElement('div');
    khuPhieu.dataset.phieuBanHang = '';
    vung.append(khuPhieu);
    try {
        const {data} = await P.api('api/don-hang.php?' + new URLSearchParams({action:'dieu-kien-phieu-ban-hang',id:maDH}));
        if (data.dieu_kien.cho_phep) {
            const nut = document.createElement('a');
            nut.className = lop;
            nut.textContent = 'Xem / In phiếu bán hàng';
            nut.href = P.url('phieu-ban-hang', {id:maDH});
            khuPhieu.append(nut);
        } else {
            khuPhieu.textContent = 'Phiếu bán hàng: ' + data.dieu_kien.ly_do;
        }
    } catch (loi) {
        khuPhieu.textContent = loi.message;
        if (loi.status === 401) P.profileError(loi);
    }
}
// Dữ liệu mẫu được PHP xuất một lần. Chỉ lưu thông tin demo, tuyệt đối không lưu mật khẩu.
const source = JSON.parse(document.getElementById('pawnest-data').textContent);
// Thẻ vận hành là các tài liệu riêng. Chỉ giữ dữ liệu lịch trong tab và phiên đăng nhập này.
const viewCache = (() => {
    const prefix='pawnest.view:';
    const scope=JSON.stringify([source.cacheScope,source.accountId,source.role,source.reception?.branchCode]);
    const memory=new Map();
    const stored=()=>Object.keys(sessionStorage).filter(k=>k.startsWith(prefix));
    function clear(group='') {
        memory.forEach((_,key)=>{if(key.startsWith(prefix+group))memory.delete(key);});
        try {
            for(const key of stored()) if(key.startsWith(prefix+group))sessionStorage.removeItem(key);
        } catch {}
    }
    try {
        if(!source.cacheScope || performance.getEntriesByType('navigation')[0]?.type==='reload'
            || sessionStorage.getItem('pawnest.scope')!==scope) clear();
        sessionStorage.setItem('pawnest.scope',scope);
    } catch {}
    function read(group,path,fetcher,keep=false) {
        const key=prefix+group+':'+scope+':'+path;
        if(memory.has(key))return memory.get(key);
        const persist=keep && source.role==='VT02' && !!source.cacheScope;
        const task=Promise.resolve().then(async()=>{
            if(persist)try{
                const data=sessionStorage.getItem(key);
                if(data)return JSON.parse(data);
            }catch{}
            const data=await fetcher();
            if(memory.get(key)===task && persist)try{
                const keys=stored();
                if(keys.length>=24)sessionStorage.removeItem(keys[0]);
                sessionStorage.setItem(key,JSON.stringify(data));
            }catch{}
            return data;
        }).catch(error=>{
            if(memory.get(key)===task)memory.delete(key);
            try{sessionStorage.removeItem(key);}catch{}
            throw error;
        });
        memory.set(key,task);
        return task;
    }
    const syncKey='pawnest.view.sync';
    function notifySync(groups) {
        try {
            localStorage.setItem(syncKey, JSON.stringify({at: Date.now(), nonce: Math.random().toString(36).slice(2), groups}));
        } catch {}
    }
    window.addEventListener('storage', event => {
        if (event.key !== syncKey || !event.newValue) return;
        try {
            const payload = JSON.parse(event.newValue);
            const groups = Array.isArray(payload?.groups) ? payload.groups : ['calendar','assignment','overview','report'];
            for (const g of groups) clear(g);
            window.dispatchEvent(new CustomEvent('pawnest:view-sync', {detail: {groups}}));
        } catch {}
    });
    function changed(path,method,status) {
        const url=new URL(path,location.href);
        const action=url.searchParams.get('action')||'';
        if(status===401 || ['dang-xuat','dang-nhap'].includes(action))return clear();
        if(method==='GET'||method==='HEAD')return;
        if(url.pathname.endsWith('/dich-vu-dat-lich.php') ||
            url.pathname.endsWith('/dat-lich.php') ||
            (url.searchParams.get('phan_he')==='thanh-toan-le-tan' && action==='hoan-tat')) {
            const groups=['calendar','assignment','overview','report'];
            for (const g of groups) clear(g);
            notifySync(groups);
        }
        if(action.includes('da-doc'))clear('overview');
    }
    return {read,clear,changed};
})();
const { products, groups, branches, addresses, services, rooms, paths } = source;
const $ = selector => document.querySelector(selector);
const money = n => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initial = () => structuredClone(source.initial);
const STORAGE_KEY = source.accountId ? 'pawnest-demo-v1-' + source.accountId : 'pawnest-demo-v1';
let state = initial();
state.addresses = [];
const cartCatalog = JSON.parse(document.getElementById('cart-catalog-data')?.textContent ?? 'null');
const cartLineKey = item => item.sku ? JSON.stringify([item.id, item.sku, item.branch]) : String(item.id);
function normalizeCartLine(item) {
    if (!item || !Number.isSafeInteger(item.qty) || item.qty < 1) return null;
    if (typeof item.id === 'string' && typeof item.sku === 'string' && typeof item.branch === 'string' && item.sku && item.branch)
        return { id: item.id, sku: item.sku, branch: item.branch, qty: item.qty, selected: item.selected !== false };
    const product = products.find(p => p.id === item.id);
    return product ? { id: product.id, qty: Math.min(20, item.qty), selected: item.selected !== false, variant: product.variant } : null;
}

function catalogLineImage(productId, skuId, serverImage) {
    const product = source.catalogProducts?.find(row => row.id === productId);
    const variant = cartCatalog?.variants?.[productId]?.find(row => row.id === skuId);
    const imageFromCart = /^(?:api\/anh\.php\?ten=[a-f0-9]{48}\.(?:jpg|png|webp)|tainguyen\/images\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:png|jpe?g|webp|avif))$/i.test(serverImage ?? '')
        ? serverImage : null;
    const exact = variant?.image ?? imageFromCart ?? product?.image;
    return { image: exact ?? product?.fallbackImage ?? null, illustrative: !exact && !!product?.fallbackImage };
}
function purchaseDetails(item) {
    if (item.product) return item.product;
    if (!item.sku) {
        const product = products.find(p => p.id === item.id);
        return product ? { ...product, image: P.img(product.img), limit: 20 } : null;
    }
    const product = source.catalogProducts?.find(p => p.id === item.id);
    const sku = cartCatalog?.variants?.[item.id]?.find(option => option.id === item.sku);
    const branch = cartCatalog?.branches?.[item.branch];
    const available = sku?.stock[item.branch];
    if (!product || !sku || !branch || available == null)
        return null;
    return { name: product.name, ...catalogLineImage(item.id, item.sku), price: Number(sku.price),
        variant: sku.name + ' · ' + branch, limit: Math.floor(Number(available)) };
}
try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored && typeof stored === 'object') {
        for (const key of source.role === 'VT01' ? [] : ['name', 'email', 'phone', 'address']) {
            if (typeof stored.profile?.[key] === 'string')
                state.profile[key] = stored.profile[key];
        }
        for (const key of source.role === 'VT01' ? ['bookings', 'donations'] : ['pets', 'orders', 'bookings', 'donations']) {
            if (Array.isArray(stored[key]))
                state[key] = stored[key].filter(x => x && typeof x === 'object' && x.id != null);
        }
        if (source.role !== 'VT01' && Array.isArray(stored.addresses)) {
            state.addresses = stored.addresses.filter(item => item && typeof item.id === 'string' &&
                ['name', 'phone', 'address'].every(key => typeof item[key] === 'string'));
        }
        state.pets = state.pets.filter(p => ['Chó', 'Mèo'].includes(p.species) && Number.isFinite(Number(p.weight)) && p.weight > 0 && p.weight <= 100 && typeof p.name === 'string').map(p => ({
            id: p.id, name: p.name, species: p.species, weight: Number(p.weight),
            breed: p.breed, sex: p.sex, birthday: p.birthday, note: p.note,
            img: validPetPhoto(p.img) ? p.img : p.species === 'Chó' ? 'dog.jpg' : 'cat.jpg'
        }));
        state.cart = [];
    }
}
catch { /* JSON hỏng hoặc trình duyệt chặn lưu trữ: vẫn mở được dữ liệu mẫu. */ }
if (!state.addresses.length && state.profile.address) {
    state.addresses.push({ id: 'default', ...state.profile, primary: true });
}
let quantity = 1, buyNow = null;
let booking = { branch: null, pet: state.pets[0]?.id ?? 0, stay: false, spa: false, checkin: '', checkout: '', room: '', service: '', spaDate: '', slot: '' };
try {
    const draft = JSON.parse(sessionStorage.getItem('pawnest-booking-draft'));
    if (source.page !== 'dat-lich' && draft && typeof draft === 'object' && !draft.version)
        for (const key of Object.keys(booking))
            if (key in draft)
                booking[key] = draft[key];
    buyNow = JSON.parse(sessionStorage.getItem('pawnest-buy-now'));
}
catch { /* Bản nháp không bắt buộc. */ }
if (!Number.isInteger(booking.branch) || !branches[booking.branch])
    booking.branch = null;
if (!state.pets.some(p => p.id == booking.pet))
    booking.pet = state.pets[0]?.id ?? 0;
function icon(name) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.paw}"></path></svg>`; }
function validPetPhoto(value) {
    return typeof value === 'string' && value.length <= 280000 &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
}
function notify(message) {
    $('#toast').textContent = message;
    $('#toast').classList.add('show');
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3200);
}
function updateHeader() {
    const badge = $('#header .badge');
    if (badge) {
        const count = state.cart.reduce((sum, x) => sum + x.qty, 0);
        badge.textContent = count;
        badge.toggleAttribute('data-empty', count === 0);
    }
}
function save() {
    try {
        const { cart, addresses: savedAddresses, ...drafts } = state;
        if (source.role === 'VT01') {
            delete drafts.profile;
            delete drafts.pets;
            delete drafts.orders;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
        updateHeader();
        return true;
    }
    catch {
        notify('Trình duyệt chưa cho phép lưu dữ liệu demo. Hãy bật lưu trữ để tiếp tục.');
        return false;
    }
}
const P = {
    page: source.page,
    async api(path, { method = 'GET', body, signal } = {}) {
        const headers = { Accept: 'application/json' };
        if (method !== 'GET' && method !== 'HEAD')
            headers['X-CSRF-Token'] = source.csrfToken;
        const formData = body instanceof FormData;
        if (body !== undefined && !formData)
            headers['Content-Type'] = 'application/json';
        const response = await fetch(path, {
            method, headers, signal, mode: 'same-origin', credentials: 'same-origin',
            body: formData || body === undefined ? body : JSON.stringify(body)
        });
        let result;
        try {
            result = await response.json();
        } catch {
            throw new Error('Phản hồi API không phải JSON (HTTP ' + response.status + ').');
        }
        if (typeof result?.csrf_token === 'string')
            source.csrfToken = result.csrf_token;
        if ((response.ok && result?.success===true) || [401,409].includes(response.status))
            viewCache.changed(path,method,response.status);
        if (!response.ok || result?.success !== true) {
            const error = new Error(result?.message || 'Yêu cầu API thất bại.');
            error.status = response.status;
            error.data = result?.data;
            throw error;
        }
        return result;
    },
    profileError(error) {
        if (error.status === 401) {
            if (typeof P.openAuthModal === 'function') {
                P.openAuthModal('login', {
                    returnUrl: (location.pathname.split('/').pop() || 'index.php') + location.search,
                    status: error.message || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
                });
                return;
            }
            location.assign(P.url('dang-nhap', { next: P.page }));
            return;
        }
        notify(error.message);
    },
    url(page, params = {}) { return 'index.php?' + new URLSearchParams({ trang: page, ...params }); },
    staffUrl(page, params = {}) {
        const query = new URLSearchParams(location.search);
        query.delete('trang'); query.delete('role');
        for (const [key, value] of Object.entries(params)) {
            if (value === null || value === undefined) query.delete(key);
            else query.set(key, String(value));
        }
        const previewRoles = ['VT02', 'VT03', 'VT04', 'VT05', 'VT06'];
        if (source.admin?.preview === true && previewRoles.includes(source.admin.roleCode))
            query.set('previewRole', source.admin.roleCode);
        else query.delete('previewRole');
        query.set('trang', page);
        return 'index.php?' + query.toString();
    },
    img(file) {
        if (validPetPhoto(file) || /^api\/anh\.php\?ten=[a-f0-9]{48}\.(jpg|png|webp)$/.test(file)) return file;
        if (file.startsWith('tainguyen/'))
            return file;
        const folder = file.startsWith('art/') ? 'logo' : ({ 'dog.jpg': 'banners', 'cat.jpg': 'banners', 'spa.jpg': 'services', 'rescue.jpg': 'banners', 'room.jpg': 'rooms' }[file] || 'products');
        return 'tainguyen/images/' + folder + '/' + file.split('/').pop();
    },
    id(prefix) { return prefix + '-' + crypto.randomUUID().slice(0, 8).toUpperCase(); },
    date() { return this.serviceTime(new Date().toISOString()).slice(0,10); },
    // Giá trị gửi API luôn là YYYY-MM-DD, không phụ thuộc ngôn ngữ của trình duyệt.
    dateFields(container) {
        for(const field of container.querySelectorAll('input[type=date]')){
            if(field.closest('.vn-date'))continue;
            const wrap=document.createElement('span'),text=document.createElement('input');
            wrap.className='vn-date';
            text.type='text';text.placeholder='DD/MM/YYYY';text.maxLength=10;
            text.setAttribute('aria-label',field.closest('label')?.firstChild?.textContent||'Ngày');
            field.before(wrap);wrap.append(text,field);
            field.setAttribute('aria-label','Chọn ngày trên lịch');
            field.title='Chọn ngày trên lịch';
            const display=()=>{
                text.disabled=field.disabled;
                text.value=field.value.split('-').reverse().join('/');
                text.setCustomValidity('');
            };
            display();
            field.addEventListener('change',display);
            field.addEventListener('input',display);
            new MutationObserver(()=>{text.disabled=field.disabled;}).observe(field,{attributes:true,attributeFilter:['disabled']});
            text.addEventListener('input',()=>{
                const value=text.value.trim(),iso=value.split('/').reverse().join('-');
                const old=field.value;
                field.value=/^\d{4}-\d{2}-\d{2}$/.test(iso)?iso:'';
                const invalid=value!==''&&(!field.value||!field.validity.valid);
                if(invalid)field.value='';
                if(old!==field.value){
                    field.dispatchEvent(new Event('change',{bubbles:true}));
                    if(invalid)text.value=value;
                }
                text.setCustomValidity(invalid?'Nhập ngày hợp lệ theo DD/MM/YYYY.':'');
            });
            text.addEventListener('change',()=>text.reportValidity());
            field.addEventListener('click',()=>{if(field.showPicker)try{field.showPicker();}catch{}});
        }
    },
    serviceTime(value) {
        if (!value) return 'Chưa ghi nhận';
        const iso = value.replace(' ', 'T');
        const instant = new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : iso + '+07:00');
        if (!Number.isFinite(instant.getTime())) return 'Chưa xác định';
        const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
            timeZone:'Asia/Ho_Chi_Minh', year:'numeric', month:'2-digit', day:'2-digit',
            hour:'2-digit', minute:'2-digit', hourCycle:'h23'
        }).formatToParts(instant).map(x=>[x.type,x.value]));
        return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`;
    },
    serviceDuration(start,end) {
        const stamp=v=>Date.parse(v.replace(' ','T')+(/(?:Z|[+-]\d\d:\d\d)$/.test(v)?'':'+07:00'));
        const minutes=start&&end?Math.round((stamp(end)-stamp(start))/60000):0;
        if(!(minutes>0))return '—';
        return [minutes>=60?Math.floor(minutes/60)+' giờ':'',minutes%60?minutes%60+' phút':''].filter(Boolean).join(' ');
    },
    shortCode(id) {
        const text=String(id||'');
        return text.length>12 && !/^(KH|TC|DL|DH|HD|TT)[A-Za-z0-9]{1,18}$/.test(text)
            ? text.slice(0,2)+'…'+text.slice(-6) : text;
    },
    serviceCode(id) {
        return `<span class="service-code" title="${esc(id)}">${esc(this.shortCode(id))}</span>`;
    },
    bookingStage(row) {
        if(row.Trang_Thai==='Hoàn Thành')return 'Đã bàn giao';
        if(row.Trang_Thai==='Đã Xác Nhận'&&(row.Da_Phan_Cong||row.So_Phan_Cong&&!row.Can_Phan_Cong))return 'Đã phân công';
        if(row.Trang_Thai!=='Đang Thực Hiện')return row.Trang_Thai;
        if(Number(row.Da_Xong) && row.Hoa_Don?.Trang_Thai==='Đã Phát Hành')return Number(row.Chi_Phi?.Con_Lai)===0?'Chờ bàn giao':'Chờ thanh toán';
        if(Number(row.Dang_Luu_Tru))return Number(row.Dang_Grooming)?'Lưu trú và Grooming':'Đang lưu trú';
        if(Number(row.Dang_Grooming))return 'Đang Grooming';
        return Number(row.Da_Xong)?'Chờ lập hóa đơn':'Đã tiếp nhận';
    },
    bookingPaymentClosed(status, holdStatus) {
        return ['Đã Hủy', 'Từ Chối'].includes(status) ||
            (status === 'Chờ Duyệt' && ['HET_HAN', 'DA_HUY'].includes(holdStatus));
    },
    pendingBookings(legacyOnly = false) {
        if (!source.accountId || source.role !== 'VT01') return [];
        const records = new Map();
        const keys = ['pawnest-stay-pending', 'pawnest-grooming-pending'];
        if (!legacyOnly) keys.push('pawnest-booking-pending-' + source.accountId);
        for (const key of keys) {
            try {
                const saved = JSON.parse(sessionStorage.getItem(key));
                for (const pending of Array.isArray(saved) ? saved : [saved]) {
                    if (pending?.accountId === String(source.accountId) && /^[a-z0-9-]{1,20}$/i.test(pending.body?.ma_dl ?? '') &&
                        ['spa', 'luu-tru', 'ket-hop'].includes(pending.body.hinh_thuc) && Array.isArray(pending.body.ma_thu_cung)) {
                        records.set(pending.body.ma_dl, pending);
                    }
                }
            } catch { /* Storage không khả dụng. */ }
        }
        return [...records.values()];
    },
    savePendingBooking(pending) {
        try {
            const records = P.pendingBookings().filter(item => item.body.ma_dl !== pending.body.ma_dl);
            records.push(pending);
            sessionStorage.setItem('pawnest-booking-pending-' + source.accountId, JSON.stringify(records));
            P.removeLegacyPendingBooking(pending.body.ma_dl);
        } catch { /* Vẫn giữ yêu cầu trong memory của trang. */ }
    },
    clearPendingBooking(id) {
        try {
            sessionStorage.setItem('pawnest-booking-pending-' + source.accountId,
                JSON.stringify(P.pendingBookings().filter(item => item.body.ma_dl !== id)));
            P.removeLegacyPendingBooking(id);
        } catch { }
    },
    removeLegacyPendingBooking(id) {
        for (const key of ['pawnest-stay-pending', 'pawnest-grooming-pending']) {
            try {
                const saved = JSON.parse(sessionStorage.getItem(key));
                if (saved?.accountId === String(source.accountId) && saved.body?.ma_dl === id) sessionStorage.removeItem(key);
            } catch { }
        }
    },
    draft() {
        if (source.page !== 'dat-lich' || !Array.isArray(booking.ma_thu_cung)) return;
        try {
            if (!source.accountId || source.role !== 'VT01') {
                sessionStorage.removeItem('pawnest-booking-draft');
                return;
            }
            sessionStorage.setItem('pawnest-booking-draft', JSON.stringify({ version: 1,
                accountId: String(source.accountId), ma_thu_cung: booking.ma_thu_cung,
                hinh_thuc: booking.hinh_thuc, ma_cn: booking.ma_cn }));
        }
        catch { }
    },
    pageRender: null,
    html(html) {
        // Chỉ chuyển URL của nội dung do các module tạo; dữ liệu người dùng đã qua esc().
        const template = document.createElement('template');
        template.innerHTML = html;
        template.content.querySelectorAll('a[href^="#"]').forEach(a => { a.setAttribute('href', routeURL(a.getAttribute('href').slice(1))); });
        template.content.querySelectorAll('img[src]').forEach(img => {
            if (!/^(?:https?:|data:|tainguyen\/)/.test(img.getAttribute('src')))
                img.setAttribute('src', P.img(img.getAttribute('src')));
        });
        return template.innerHTML;
    },
    mount(selector, html) {
        const target = $(selector);
        if (target)
            target.innerHTML = P.html(html);
    },
};
function routeURL(route) {
    const [path, query = ''] = route.split('?'), [kind, a = '', id = ''] = path.split('/');
    let page, params = {};
    const pages = { home: 'trang-chu', cart: 'gio-hang', checkout: 'dat-hang', booking: 'dat-lich', donation: 'quyen-gop', contact: 'chi-nhanh' };
    if (kind === 'products') {
        page = 'san-pham';
        params['thu-cung'] = a === 'cat' ? 'meo' : 'cho';
    }
    else if (kind === 'product') {
        page = 'chi-tiet-san-pham';
        params.id = a;
    }
    else if (kind === 'service')
        page = a === 'stay' ? 'luu-tru' : 'dich-vu';
    else if (kind === 'result') {
        page = { order: 'ket-qua-dat-hang', booking: 'ket-qua-dat-lich', donation: 'ket-qua-quyen-gop' }[a];
        params.id = id;
    }
    else if (kind === 'account') {
        page = { overview: 'tai-khoan', profile: 'tai-khoan-ho-so', pets: 'tai-khoan-thu-cung', orders: 'tai-khoan-don-hang', bookings: 'tai-khoan-lich-dat', donations: 'tai-khoan-quyen-gop', '': 'tai-khoan' }[a];
        if (id) {
            page = page.replace('tai-khoan-', 'tai-khoan-chi-tiet-');
            params.id = id;
        }
    }
    else
        page = pages[kind];
    if (kind === 'booking') {
        const mode = {stay:'luu-tru', spa:'spa', grooming:'spa', combined:'ket-hop', 'luu-tru':'luu-tru', 'ket-hop':'ket-hop'}[a];
        if (mode) params['dich-vu'] = mode;
    }
    for (const [key, value] of new URLSearchParams(query))
        params[{ group: 'nhom', type: 'loai-sp' }[key] || key] = value;
    return P.url(page || 'trang-chu', params);
}
function go(route) { P.draft(); location.assign(routeURL(route)); }
function render() {
    if (P.pageRender)
        P.pageRender();
}
function addCart(id, qty = 1) {
    const product = products.find(p => p.id === id);
    if (!product)
        return;
    qty = Math.max(1, Math.min(20, Math.floor(Number(qty) || 1)));
    const item = state.cart.find(x => x.id === id);
    if (item) {
        item.qty = Math.min(20, item.qty + qty);
        item.selected = true;
    }
    else
        state.cart.push({ id, qty, selected: true, variant: product.variant });
    if (save())
        notify('Đã thêm vào giỏ hàng của bạn');
}
function toggleMenu(button) {
    const open = $('#header nav').classList.toggle('mobile-open');
    button.setAttribute('aria-expanded', String(open));
}
function toggleSubmenu(button) {
    const open = button.parentElement.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
}
const customerHeader = $('#header');
let headerScrollAnchor = Math.max(0, window.scrollY);
if (customerHeader) window.addEventListener('scroll', () => {
    const position = Math.max(0, window.scrollY);
    const distance = position - headerScrollAnchor;
    if (position <= customerHeader.offsetHeight || customerHeader.querySelector('.mobile-open, :focus-visible')) {
        customerHeader.classList.remove('is-scrolled-away');
        headerScrollAnchor = position;
    } else if (Math.abs(distance) >= 12) {
        customerHeader.classList.toggle('is-scrolled-away', distance > 0);
        headerScrollAnchor = position;
    }
}, { passive: true });
customerHeader?.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) customerHeader.classList.remove('is-scrolled-away');
});
let modalOpener = null, modalCleanup = null;
function modal(html, authDialog = false) {
    if (!$('#modal').firstElementChild)
        modalOpener = document.activeElement;
    if (modalCleanup) {
        modalCleanup();
        modalCleanup = null;
    }
    const label = authDialog ? 'Đăng nhập hoặc đăng ký PawNest' : 'Hộp thoại PawNest';
    $('#modal').innerHTML = P.html(`<div class="modal-backdrop ${authDialog ? 'auth-backdrop' : ''}"><section class="modal-box ${authDialog ? 'auth-panel' : ''}" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1"><button type="button" class="close iconbtn" aria-label="Đóng" onclick="closeModal()">${icon('close')}</button>${html}</section></div>`);
    document.body.style.overflow = 'hidden';
    $('.modal-backdrop').addEventListener('click', e => {
        if (e.target === e.currentTarget)
            closeModal();
    });
    $('.modal-box').focus();
}
function closeModal() {
    const wasAuth = Boolean($('#modal .auth-backdrop'));
    if (modalCleanup) {
        modalCleanup();
        modalCleanup = null;
    }
    $('#modal').replaceChildren();
    document.body.style.overflow = '';
    if (wasAuth) {
        source.authReturn = '';
        const currentPage = new URLSearchParams(location.search).get('trang');
        if (currentPage === 'dang-nhap' || currentPage === 'dang-ky') {
            history.replaceState(null, '', P.url('trang-chu'));
        }
    }
    if (modalOpener?.isConnected)
        modalOpener.focus();
    modalOpener = null;
}
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal();
        const menu = $('details.account-menu');
        if (menu) menu.open = false;
        else $('.account-pop')?.remove();
        if (!$('#header')) return;
        $('#header nav')?.classList.remove('mobile-open');
        $('#header .menu-toggle')?.setAttribute('aria-expanded', 'false');
        $('#header').querySelectorAll('.navitem.open').forEach(item => { item.classList.remove('open'); item.querySelector('.mobile-expand')?.setAttribute('aria-expanded', 'false'); });
    }
    if (e.key === 'Tab' && $('.modal-box')) {
        const nodes = [...$('.modal-box').querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select,textarea,[tabindex="0"]')].filter(x => x.getClientRects().length);
        const first = nodes[0], last = nodes.at(-1);
        if (e.shiftKey && (document.activeElement === first || document.activeElement === $('.modal-box'))) {
            e.preventDefault();
            last?.focus();
        }
        else if (!e.shiftKey && (document.activeElement === last || document.activeElement === $('.modal-box'))) {
            e.preventDefault();
            first?.focus();
        }
    }
});
document.addEventListener('click', e => {
    const menu = $('details.account-menu');
    if (menu) {
        if (!menu.contains(e.target)) menu.open = false;
        return;
    }
    if (!e.target.closest('.account-pop, #header button[onclick="accountMenu()"]'))
        $('.account-pop')?.remove();
});
window.addEventListener('pageshow',e=>{if(e.persisted&&source.accountId)location.reload();});
let sessionChecking=false;
document.addEventListener('visibilitychange',async()=>{
    if(document.hidden||!source.accountId||source.admin?.preview||sessionChecking)return;
    sessionChecking=true;
    try{
        const {data}=await P.api('api/xac-thuc.php?action=thong-tin-ca-nhan');
        if(String(data.Ma_TK)!==String(source.accountId)||data.Ma_VT!==source.role)location.reload();
    }catch(error){if(error.status===401||error.status===403)location.reload();}
    finally{sessionChecking=false;}
});
window.addEventListener('storage', e => {
    if (e.key === STORAGE_KEY)
        location.reload();
});
function empty(title, description = '') { return `<div class="empty"><img class="empty-cartoon" src="${P.img('art/cat.svg')}" alt=""><h3>${esc(title)}</h3><p>${esc(description)}</p></div>`; }
const crumb = title => `<div class="breadcrumb"><a href="${P.url('trang-chu')}">Trang chủ</a> / ${title}</div>`;
const title = (name, description = '') => `<div class="page-title"><h1>${esc(name)}</h1><p>${esc(description)}</p></div>`;
function resetDemo() {
    modal('<h2>Bắt đầu lại một bản demo mới?</h2><p>Giỏ hàng, lịch đặt, đơn hàng và thông tin bạn đã thử trong trình duyệt này sẽ trở về dữ liệu mẫu ban đầu.</p><div class="button-row"><button class="btn" onclick="confirmResetDemo()">Đặt lại dữ liệu</button><button class="btn outline" onclick="closeModal()">Giữ lại</button></div>');
}
function confirmResetDemo() {
    const previous = state;
    state = initial();
    if (!save()) {
        state = previous;
        return;
    }
    try {
        sessionStorage.removeItem('pawnest-booking-draft');
        sessionStorage.removeItem('pawnest-buy-now');
    }
    catch { }
    location.assign(P.url('trang-chu'));
}
updateHeader();


let cartRevision = 0;
const cartSelectionKey = 'pawnest-cart-selection-' + source.accountId;
function saveCartSelection() {
    try {
        sessionStorage.setItem(cartSelectionKey, JSON.stringify(state.cart.filter(item => item.selected).map(cartLineKey)));
    } catch { /* Lựa chọn chỉ cần cho tab hiện tại. */ }
}
function applyServerCart(data, addedKey = null) {
    cartRevision++;
    let selected = new Set(state.cart.filter(item => item.selected).map(cartLineKey));
    if (!state.cart.length) {
        try {
            const stored = JSON.parse(sessionStorage.getItem(cartSelectionKey));
            if (Array.isArray(stored)) selected = new Set(stored);
        } catch { /* Giỏ vẫn hoạt động khi không có lựa chọn trước. */ }
    }
    state.cart = data.items.map(row => {
        const item = { id: row.Ma_SP, sku: row.Ma_SKU, branch: row.Ma_CN, qty: row.So_Luong,
            version: row.Ma_Phien, available: row.Co_The_Dat, onSale: row.Dang_Ban,
            product: { name: row.Ten_SP,
                ...catalogLineImage(row.Ma_SP, row.Ma_SKU, row.Duong_Dan_Anh),
                variant: row.Ten_Phan_Loai + ' · ' + row.Ten_CN,
                price: row.Gia_Ban, limit: row.Dang_Ban ? Math.floor(Number(row.SL_Kha_Dung)) : 0 } };
        const key = cartLineKey(item);
        item.selected = item.available && (key === addedKey || selected.has(key));
        return item;
    });
    saveCartSelection();
    updateHeader();
}

async function loadServerCart() {
    if (source.role !== 'VT01') return;
    const revision = cartRevision;
    const { data } = await P.api('api/gio-hang.php?action=danh-sach');
    if (revision === cartRevision) applyServerCart(data);
}
if (source.role === 'VT01' && !['gio-hang', 'dat-hang', 'thanh-toan'].includes(P.page))
    void loadServerCart().catch(() => {});

// Các màn kho và đơn quản lý dùng API thật, không nạp bộ điều khiển dữ liệu mẫu.
if (document.querySelector('#kho-truc-tiep,#giao-tra') || (source.role === 'VT05'
    && ['quan-ly-don-mua','quan-ly-chi-tiet-don-mua'].includes(source.page))) {
    const nutMenu = document.querySelector('#staff-menu-toggle');
    const menu = document.querySelector('#staff-sidebar');
    const nenMenu = document.querySelector('#staff-sidebar-backdrop');
    const dongMenu = () => {
        menu?.classList.remove('is-open');
        if (nenMenu) nenMenu.hidden = true;
        nutMenu?.setAttribute('aria-expanded','false');
    };
    nutMenu?.addEventListener('click', () => {
        if (matchMedia('(min-width:901px)').matches) {
            const thuGon = document.querySelector('.staff-shell')?.classList.toggle('is-collapsed');
            nutMenu.setAttribute('aria-expanded',String(!thuGon));
        } else {
            const mo = !menu?.classList.contains('is-open');
            menu?.classList.toggle('is-open',mo);
            if (nenMenu) nenMenu.hidden = !mo;
            nutMenu.setAttribute('aria-expanded',String(mo));
        }
    });
    nenMenu?.addEventListener('click',dongMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') dongMenu(); });
}
