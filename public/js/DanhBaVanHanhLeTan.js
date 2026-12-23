'use strict';

(() => {
    const root = document.querySelector('[data-reception-directory]');
    if (!root) return;
    const orders = root.dataset.receptionDirectory === 'orders';
    const queryString = new URLSearchParams(location.search);
    const api = async (module, action, params = {}) =>
        (await P.api(`api/${module}.php?${new URLSearchParams({action, ...params})}`)).data;
    const orderApi = (action, params) => api('don-hang', action, params);
    const customerApi = (action, params) => api('khach-hang', action, params);
    const glyph = name => root.querySelector(`template[data-icon="${name}"]`)?.innerHTML || icon(name);
    const button = (label, name, props = '') => `<button type="button" class="rd-icon" aria-label="${esc(label)}" ${props}>${glyph(name)}</button>`;
    const time = value => esc(value?.slice(11, 16) || '');
    const date = value => esc(value?.slice(0, 10).split('-').reverse().join('/') || '—');
    const localDateTime = value => `${time(value)} ${date(value)}`;
    const price = value => esc(money(Number(value)));
    const statusLabels = {
        'Chờ Thanh Toán':'Chờ thanh toán', 'Chờ Xử Lý':'Chờ xử lý', 'Đang Chuẩn Bị':'Đang chuẩn bị',
        'Đang Giao':'Đang giao hàng', 'Hoàn Thành':'Hoàn thành', 'Đã Hủy':'Đã hủy'
    };
    const type = row => row.Kenh_Ban === 'POS' ? 'Tại quầy' : row.Ma_PTG === 'PTG03' ? 'Nhận tại cửa hàng' : 'Giao tận nơi';
    const status = row => row.Kenh_Ban === 'POS'
        ? `<span class="rd-status" data-state="Hoàn Thành">${esc(row.Trang_Thai_Thu)}</span>`
        : `<span class="rd-status" data-state="${esc(row.Trang_Thai)}">${esc(statusLabels[row.Trang_Thai] || row.Trang_Thai)}</span><small>${esc(row.Trang_Thai_Thu)}</small>`;
    const find = sel => root.querySelector(sel);
    const headers = orders
        ? ['Mã đơn','Khách hàng','Hình thức','Thời gian','Trạng thái','Tổng tiền','']
        : ['Mã khách hàng','Khách hàng','Số điện thoại','Thú cưng','Giao dịch gần nhất',''];
    const tabs = [['','Tất cả'],['POS','Tại quầy'],['Trực Tuyến','Giao tận nơi']];
    const html = document.createElement('div');
    html.className = 'rd-main';
    html.innerHTML = `<div class="rd-toolbar">
        ${orders ? `<div class="rd-tabs" role="group" aria-label="Phân loại đơn">${tabs.map(([id,label]) => `<button type="button" data-channel="${esc(id)}" aria-pressed="${id === ''}">${label}</button>`).join('')}</div>` : ''}
        <label class="rd-search">${glyph('search')}<input type="search" maxlength="100" aria-label="Tìm ${orders ? 'đơn hàng' : 'khách hàng'}" placeholder="${orders ? 'Tìm mã đơn, tên, SĐT...' : 'Tìm SĐT, tên, mã khách hàng...'}"></label>
        ${orders ? `<div class="rd-filter">${button('Lọc đơn hàng','filter','aria-expanded="false" data-filter-toggle')}<div class="rd-filter-menu" hidden></div></div>` : ''}
        </div><div class="rd-scroll"><table class="rd-table"><thead><tr>${headers.map((name,i) =>
            `<th scope="col">${orders && i === 3 ? '<button type="button" data-sort>Thời gian ↓</button>' : esc(name)}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
        <footer class="rd-footer" aria-label="Phân trang"></footer>`;
    root.append(html);
    const body = find('tbody');
    const search = find('input[type="search"]');
    const filter = find('.rd-filter-menu');
    const filterToggle = find('[data-filter-toggle]');
    let page = 1, channel = '', state = '', oldFirst = false, revision = 0, timer;
    let queue = queryString.get('nhom') === 'dang-xu-ly' ? 'dang-xu-ly' : '';
    let drawer, frames = [], selected = '', opener;

    function pager(data) {
        const {page, total, total_pages: pages} = data;
        return `<span>${total} ${orders ? 'đơn hàng' : 'khách hàng'}</span><div>${button('Trang trước','left',`data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}`)}
            <span>${page} / ${Math.max(pages,1)}</span>${button('Trang sau','right',`data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}`)}</div>`;
    }
    function row(d) {
        const id = orders ? d.Ma_DH : d.Ma_KH;
        const count = Number(d.So_Lich_Sap_Toi);
        return `<tr data-record="${esc(id)}" tabindex="0" class="${id === selected ? 'is-selected' : ''}">
            <td class="rd-code">${esc(id)}</td><td>${esc(d.Ho_Ten || 'Khách vãng lai')}</td>
            ${orders ? `<td>${type(d)}</td><td>${time(d.Ngay_Tao)}<small>${date(d.Ngay_Tao)}</small></td><td>${status(d)}</td><td>${price(d.Tong_Tien)}</td>`
            : `<td>${esc(d.SDT)}</td><td>${esc(d.So_Thu_Cung)}</td><td class="rd-muted">${date(d.Giao_Dich_Gan_Nhat)}</td>`}
            <td class="rd-context">${!orders && count > 0 ? `<button type="button" data-upcoming aria-label="${count} lịch hẹn sắp tới">${glyph('calendar')}${count}</button>` : ''}${glyph('right')}</td>
        </tr>`;
    }
    const message = value => `<tr><td colspan="${headers.length}" class="rd-message" role="status">${esc(value)}</td></tr>`;
    async function load() {
        const request = ++revision;
        body.innerHTML = message('Đang tải…');
        find('.rd-footer').replaceChildren();
        try {
            const data = await (orders
                ? orderApi('danh-sach-le-tan',{q:search.value.trim(),page,kenh:channel,trang_thai:state,nhom:queue,sap_xep:oldFirst?'cu-truoc':'moi-truoc'})
                : customerApi('danh-ba-le-tan',{q:search.value.trim(),page}));
            if (request !== revision) return;
            page = data.pagination.page;
            body.innerHTML = data.items.length ? data.items.map(row).join('') : message(orders ? 'Không có đơn hàng phù hợp.' : 'Không tìm thấy khách hàng.');
            find('.rd-footer').innerHTML = pager(data.pagination);
        } catch (error) {
            if (request === revision) {
                body.innerHTML = message(error.message);
                find('.rd-footer').innerHTML = '<button type="button" data-retry>Thử lại</button>';
            }
        }
    }

    function showFilter(open) {
        if (!filter) return;
        filter.hidden = !open;
        filterToggle.setAttribute('aria-expanded', String(open));
        if (!open) return;
        const values = [['','Tất cả']];
        if (channel !== 'Trực Tuyến') values.push(['da-thanh-toan-pos','Đã thanh toán']);
        if (channel !== 'POS') values.push(...Object.entries(statusLabels));
        filter.innerHTML = values.map(([id,label]) =>
            `<button type="button" data-state="${esc(id)}" aria-pressed="${id === state}">${label}</button>`).join('');
        filter.querySelector('[aria-pressed="true"]')?.focus();
    }

    function closePanel() {
        if (!drawer) return;
        drawer.remove();
        drawer = null;
        frames = [];
        selected = '';
        root.querySelector('.is-selected')?.classList.remove('is-selected');
        if (opener?.isConnected) opener.focus({preventScroll:true});
    }
    function update(frame, focus = true) {
        if (!drawer || frames.at(-1) !== frame) return;
        const content = drawer.querySelector('.ct-content');
        drawer.querySelector('h2').textContent = frame.title;
        drawer.setAttribute('aria-label',frame.title);
        drawer.querySelector('[data-back]').hidden = frames.length === 1;
        if (!frame.view) {
            content.innerHTML = '<p role="status">Đang tải…</p>';
        } else {
            content.replaceChildren(frame.view);
        }
        drawer.scrollTop = frame.scroll || 0;
        if (focus) drawer.querySelector('h2').focus({preventScroll:true});
    }
    function push(title, render) {
        if (frames.length) {
            frames.at(-1).scroll = drawer.scrollTop;
            frames.at(-1).focus = document.activeElement;
        }
        const frame = {title};
        frames.push(frame);
        update(frame);
        const view = document.createElement('div');
        void (async () => {
            try { await render(view); }
            catch (error) { const alert = document.createElement('p'); alert.setAttribute('role','alert'); alert.textContent = error.message; view.replaceChildren(alert); }
            frame.view = view;
            update(frame,false);
        })();
    }
    function replacePanel(id, target) {
        opener = target;
        selected = id;
        root.querySelector('.is-selected')?.classList.remove('is-selected');
        target?.closest('tr')?.classList.add('is-selected');
        if (!drawer) {
            drawer = document.createElement('dialog');
            drawer.className = 'rd-panel';
            drawer.innerHTML = '<div class="ct-content"></div>';
            ChiTiet.attach(drawer,'',closePanel);
            drawer.querySelector('h2').tabIndex = -1;
            drawer.querySelector('.ct-head').insertAdjacentHTML('afterbegin',button('Quay lại','left','data-back hidden'));
            drawer.querySelector('[data-back]').onclick = () => {
                if (frames.length < 2) return;
                frames.pop();
                const previous = frames.at(-1);
                update(previous,false);
                if (previous.focus?.isConnected) previous.focus.focus({preventScroll:true});
            };
            root.append(drawer);
            drawer.show();
        }
        frames = [];
    }

    const facts = fields => `<dl class="rd-facts">${fields.filter(([,value]) => value !== '' && value != null).map(([label,value]) =>
        `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
    const section = (label, content) => `<section class="rd-section"><h3>${esc(label)}</h3>${content}</section>`;
    const leaf = (label, title, details = '') => `<button type="button" class="rd-leaf"><span><strong>${esc(label)}</strong>${details}</span><span>${esc(title)}${glyph('right')}</span></button>`;
    const sub = value => value ? `<small>${esc(value)}</small>` : '';
    function orderDetail(view, d) {
        const purchaseType = type(d);
        const orderStatus = statusLabels[d.Trang_Thai] || d.Trang_Thai;
        const customer = d.Ho_Ten || d.Ten_Nguoi_Nhan || 'Khách vãng lai';
        const deliveryFields = [['Khách hàng',customer],['Hình thức',purchaseType],
            ['Người nhận',d.Ten_Nguoi_Nhan === customer ? '' : d.Ten_Nguoi_Nhan],
            ['Số điện thoại',d.SDT_Nguoi_Nhan],['Địa chỉ',purchaseType === 'Giao tận nơi' ? d.Dia_Chi_Giao_Hang : '']];
        const discount = Number(d.Giam_Tien_Hang || 0) + Number(d.Giam_Phi_Giao || 0);
        const items = d.items.map(item => {
            const [name,...variant] = item.Ten_Hang_Khi_Dat.split(' · ');
            return `<div class="rd-line"><div><strong>${esc(name)}</strong>${sub(variant.join(' · '))}
                ${sub(`SL ${item.So_Luong} × ${money(Number(item.Don_Gia_Khi_Dat))}`)}</div>
                <span>${price(Number(item.Don_Gia_Khi_Dat) * Number(item.So_Luong))}</span></div>`;
        }).join('');
        view.innerHTML = `<div class="rd-order-detail"><div class="rd-order-heading"><strong>${esc(d.Ma_DH)}</strong>
            ${orderStatus ? `<span class="rd-status" data-state="${esc(d.Trang_Thai)}">${esc(orderStatus)}</span>` : ''}</div>
            ${d.Ngay_Tao ? `<small>${localDateTime(d.Ngay_Tao)}</small>` : ''}
            ${section(d.Kenh_Ban === 'POS' ? 'Thông tin mua hàng' : 'Thông tin nhận hàng',facts(deliveryFields))}
            ${items ? section('Sản phẩm',items) : ''}
            ${section('Thanh toán',facts([['Phương thức',d.Phuong_Thuc_TT],['Trạng thái',d.Trang_Thai_Thu],
                ['Tạm tính',d.Tien_Hang == null ? '' : money(Number(d.Tien_Hang))],
                ['Giảm giá',discount ? money(discount) : ''],['Phí giao hàng',Number(d.Phi_Giao) ? money(Number(d.Phi_Giao)) : '']])
                + `<div class="rd-line rd-order-total"><strong>Tổng thanh toán</strong><strong>${price(d.Tong_Tien)}</strong></div>`)}</div>`;
    }
    function openOrder(id, target) {
        if (id === selected) return closePanel();
        replacePanel(id,target);
        push('Chi tiết đơn hàng',async view => {
            const d = await orderApi('chi-tiet-le-tan',{id});
            orderDetail(view,d);
            const actions = document.createElement('div');
            actions.className = 'rd-actions';
            const result = document.createElement('p');
            result.setAttribute('role','status');
            view.append(actions,result);
            if (d.Kenh_Ban !== 'POS' && (!d.Ma_NV_Ho_Tro || d.Ma_NV_Ho_Tro === source.admin?.employeeId)) {
                await ganThaoTacDon(actions,result,d,() => {closePanel();void load();openOrder(id,target);});
            }
        });
    }

    function avatar(pet) {
        const path = pet.Duong_Dan_Anh || '';
        const photo = validPetPhoto(path) || /^(?:api\/anh\.php\?|uploads\/)[^\s<>]+$/.test(path) ? path : '';
        return `<span class="rd-avatar">${photo ? `<img src="${esc(photo)}" alt="">` : glyph('paw')}</span>`;
    }
    function age(birth) {
        if (!birth) return '';
        const now = new Date();
        const [year,month,day] = birth.split('-').map(Number);
        const months = Math.max(0,(now.getFullYear()-year)*12 + now.getMonth()+1-month - (now.getDate()<day ? 1 : 0));
        return months < 12 ? `${months} tháng` : `${Math.floor(months / 12)} tuổi`;
    }
    function showPet(id, pet) {
        push('Hồ sơ thú cưng',view => {
            view.innerHTML = `<div class="rd-pet">${avatar(pet)}<strong>${esc(pet.Ten_TC)}</strong>${sub([pet.Giong,pet.Loai].filter(Boolean).join(' · '))}${sub(pet.Ma_TC)}</div>
                <div class="rd-pet-facts">${facts([['Giới tính',pet.Gioi_Tinh],['Tuổi',age(pet.Ngay_Sinh)],['Cân nặng',pet.Can_Nang_Kg ? `${Number(pet.Can_Nang_Kg)} kg` : '']])}</div>
                ${pet.Ghi_Chu_Suc_Khoe ? section('Lưu ý chăm sóc',`<p>${esc(pet.Ghi_Chu_Suc_Khoe)}</p>`) : ''}
                <div class="rd-section">${leaf('Lịch sử Grooming','')}${leaf('Lịch sử lưu trú','')}</div>`;
            view.querySelectorAll('.rd-leaf').forEach((element,i) => {
                element.onclick = () => showServiceHistory(id,pet,i === 1);
            });
        });
    }
    function showServiceHistory(id, pet, lodging) {
        push(lodging ? 'Lịch sử lưu trú' : 'Lịch sử Grooming',async view => {
            const data = await customerApi('lich-su-thu-cung-le-tan',{id,pet:pet.Ma_TC});
            const rows = lodging ? data.Luu_Tru : data.Grooming;
            view.innerHTML = rows.length ? rows.map(item => leaf(lodging ? item.Ten_Phong : item.Ten_DV,
                !lodging ? money(Number(item.Don_Gia_Khi_Dat)) : Number(item.So_Thu_Cung) === 1 ? money(Number(item.Tien_Phong)) : '',
                sub(`${date(item.Nhan_Phong_Du_Kien || item.Bat_Dau_Du_Kien)} · ${item.Ma_DL}`))).join('') : '<p>Chưa có lịch sử.</p>';
            view.querySelectorAll('.rd-leaf').forEach((element,i) => {
                const x = rows[i];
                element.onclick = () => push(lodging ? 'Chi tiết lưu trú' : 'Chi tiết Grooming', detail => {
                    detail.innerHTML = facts([['Mã lịch',x.Ma_DL],['Dịch vụ',x.Ten_DV],['Trạng thái',x.Trang_Thai],
                        ['Bắt đầu',localDateTime(x.Nhan_Phong_Du_Kien || x.Bat_Dau_Du_Kien)],
                        ['Kết thúc',localDateTime(x.Tra_Phong_Du_Kien || x.Ket_Thuc_Du_Kien)],
                        ['Phòng',x.Ten_Phong],['Loại phòng',x.Ten_Loai_Phong],
                        ['Gói lưu trú',x.So_Gio_Goi_Khi_Dat ? `${x.So_Gio_Goi_Khi_Dat} giờ` : ''],
                        [lodging && Number(x.So_Thu_Cung)>1 ? 'Giá phòng dùng chung' : 'Giá trị',money(Number(lodging ? x.Tien_Phong : x.Don_Gia_Khi_Dat))]]);
                });
            });
        });
    }
    function showUpcoming(customer) {
        push('Lịch hẹn sắp tới',view => {
            const rows = customer.Lich_Sap_Toi;
            view.innerHTML = rows.length ? rows.map(x => {
                const service = [Number(x.Co_Grooming) && 'Grooming',Number(x.Co_Luu_Tru) && 'Lưu trú'].filter(Boolean).join(' + ');
                const cost = new Intl.NumberFormat('vi-VN').format(Number(x.Tong_Tien) - Number(x.Giam_Gia));
                return `<button type="button" class="rd-leaf rd-appointment">
                    <span class="rd-day"><strong>${esc(x.Gio_Hen.slice(8,10))}</strong><small>Thg&nbsp;${Number(x.Gio_Hen.slice(5,7))}</small></span>
                    <span class="rd-appointment-info"><strong>${esc(x.Ten_Thu_Cung)}</strong>${sub(service)}
                        <small class="rd-appointment-meta"><time>${time(x.Gio_Hen)}</time><span>${esc(x.Ma_DL)}</span></small></span>
                    <span class="rd-appointment-amount"><strong>${cost}&nbsp;đ</strong>${sub(x.Trang_Thai)}</span>
                    ${glyph('right')}</button>`;
            }).join('') : '<p>Chưa có lịch hẹn sắp tới.</p>';
            view.querySelectorAll('.rd-leaf').forEach((element,i) => {
                element.onclick = () => push('Chi tiết lịch hẹn',async detail => {
                    const x = await customerApi('lich-hen-le-tan',{id:customer.Ma_KH,ma:rows[i].Ma_DL});
                    detail.innerHTML = facts([['Mã lịch',x.Dat_Lich.Ma_DL],['Trạng thái',x.Dat_Lich.Trang_Thai],['Giá trị',money(Number(x.Chi_Phi.Sau_Giam))]])
                        + (x.Chi_Tiet.length ? section('Grooming',x.Chi_Tiet.map(s => facts([
                            ['Thú cưng',s.Ten_TC],['Dịch vụ',s.Ten_DV],['Thời gian',localDateTime(s.Bat_Dau_Du_Kien)],['Đơn giá',money(Number(s.Don_Gia_Khi_Dat))]])).join('')) : '')
                        + (x.Phong.length ? section('Lưu trú',x.Phong.map(s => facts([
                            ['Thú cưng',s.Thu_Cung.map(p => p.Ten_TC).join(', ')],['Phòng',s.Ten_Phong],
                            ['Nhận phòng',localDateTime(s.Nhan_Phong_Du_Kien)],['Trả phòng',localDateTime(s.Tra_Phong_Du_Kien)],['Tiền phòng',money(Number(s.Thanh_Tien))]])).join('')) : '');
                });
            });
        });
    }
    function showPurchases(id) {
        push('Lịch sử mua hàng',async view => {
            async function turn(page) {
                const {items,pagination} = await customerApi('lich-su-mua-le-tan',{id,page});
                view.innerHTML = items.length ? items.map(x => leaf(x.Ma_DH,money(Number(x.Tong_Tien)),
                    sub(`${date(x.Ngay_Tao)} · ${type(x)} · ${x.Kenh_Ban === 'POS' ? x.Trang_Thai_Thu : statusLabels[x.Trang_Thai]}`) + sub(x.Tom_Tat))).join('') : '<p>Chưa có đơn hàng.</p>';
                view.querySelectorAll('.rd-leaf').forEach((element,i) => {
                    element.onclick = () => push('Chi tiết đơn hàng',async detail =>
                        orderDetail(detail,await customerApi('don-hang-le-tan',{id,ma:items[i].Ma_DH})));
                });
                if (pagination.total_pages > 1) {
                    const next = document.createElement('button');
                    const prev = document.createElement('button');
                    for (const [el,target,label] of [[prev,page-1,'Trang trước'],[next,page+1,'Trang sau']]) {
                        el.textContent = label;
                        el.disabled = target < 1 || target > pagination.total_pages;
                        el.onclick = async () => {
                            prev.disabled = next.disabled = true;
                            try { await turn(target); } catch (error) { notify(error.message); el.disabled = false; }
                        };
                        view.append(el);
                    }
                }
            }
            await turn(1);
        });
    }
    function openCustomer(id,target,upcoming) {
        if (id === selected && !upcoming) return closePanel();
        replacePanel(id,target);
        const data = customerApi('ho-so-le-tan',{id});
        push('Thông tin khách hàng',async view => {
            const d = await data;
            view.innerHTML = facts([['Họ và tên',d.Ho_Ten],['Mã khách hàng',d.Ma_KH],['Số điện thoại',d.SDT],['Email',d.Email]])
                + section('Thú cưng',d.Thu_Cung.length ? d.Thu_Cung.map(p => `<button class="rd-leaf rd-pet-row" type="button">
                    ${avatar(p)}<span><strong>${esc(p.Ten_TC)}</strong>${sub([p.Giong,age(p.Ngay_Sinh)].filter(Boolean).join(' · '))}</span>${glyph('right')}</button>`).join('') : '<p>Chưa có hồ sơ thú cưng.</p>')
                + `<div class="rd-section"><div data-upcoming-detail>${leaf('Lịch hẹn sắp tới',d.Lich_Sap_Toi.length || '')}</div><div data-purchase-detail>${leaf('Lịch sử mua hàng','')}</div></div>`;
            if (d.SDT) {
                const tel = [...view.querySelectorAll('dt')].find(el => el.textContent === 'Số điện thoại').nextElementSibling;
                tel.insertAdjacentHTML('beforeend',button('Sao chép số điện thoại','copy'));
                tel.querySelector('button').onclick = async () => {
                    try {await navigator.clipboard.writeText(d.SDT);notify('Đã sao chép số điện thoại.');}
                    catch {notify('Chưa thể sao chép số điện thoại.');}
                };
            }
            view.querySelector('[data-upcoming-detail] button').onclick = () => showUpcoming(d);
            view.querySelector('[data-purchase-detail] button').onclick = () => showPurchases(id);
            view.querySelectorAll('.rd-pet-row').forEach((el,i) => {el.onclick = () => showPet(id,d.Thu_Cung[i]);});
        });
        const frame = frames.at(-1);
        if (upcoming) void data.then(d => {
            if (frames.at(-1) === frame) showUpcoming(d);
        }, () => {});
    }
    search.addEventListener('input',() => {
        page = 1;
        ++revision;
        clearTimeout(timer);
        timer = setTimeout(load,200);
    });
    root.addEventListener('click',event => {
        const target = event.target.closest('button');
        if (target?.hasAttribute('data-channel')) {
            channel = target.dataset.channel;
            state = '';
            queue = '';
            page = 1;
            root.querySelectorAll('[data-channel]').forEach(el => el.setAttribute('aria-pressed',String(el === target)));
            showFilter(false);
            return void load();
        }
        if (filterToggle && target === filterToggle) return showFilter(filter.hidden);
        if (target?.matches('.rd-filter-menu button')) {
            state = target.dataset.state;
            queue = '';
            page = 1;
            showFilter(false);
            filterToggle.focus();
            return void load();
        }
        if (target?.hasAttribute('data-sort')) {
            oldFirst = !oldFirst;
            target.parentElement.setAttribute('aria-sort',oldFirst ? 'ascending' : 'descending');
            target.textContent = `Thời gian ${oldFirst?'↑':'↓'}`;
            page = 1;
            return void load();
        }
        if (target?.hasAttribute('data-page')) {page = Number(target.dataset.page);return void load();}
        if (target?.hasAttribute('data-retry')) return void load();
        const row = event.target.closest('[data-record]');
        if (row) {
            showFilter(false);
            if (orders) openOrder(row.dataset.record,row);
            else openCustomer(row.dataset.record,target || row,target?.hasAttribute('data-upcoming'));
        }
    });
    body.addEventListener('keydown',event => {
        if (event.target.matches('[data-record]') && ['Enter',' '].includes(event.key)) {
            event.preventDefault();
            event.target.click();
        }
    });
    document.addEventListener('keydown',event => {
        if (event.key !== 'Escape' || document.querySelector('.modal-box')) return;
        if (filter && !filter.hidden) {showFilter(false);filterToggle.focus();}
        else closePanel();
    });
    document.addEventListener('click',event => {if (filter && !event.target.closest('.rd-filter')) showFilter(false);});

    window.addEventListener('pageshow',event => {
        if (event.persisted) {
            closePanel();
            void load();
        }
    });
    void load();
    const initialId = queryString.get('id') || queryString.get('khach');
    if (initialId) {
        if (orders) openOrder(initialId);
        else openCustomer(initialId);
    }
})();
