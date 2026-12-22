(() => {
    'use strict';
    const goc = document.getElementById('kho-truc-tiep');
    if (!goc) return;
    let he = goc.dataset.phanHe, quyen, cn = '', trang = 1, lan = 0, loc = {}, phieu, ma, gio = [], lanGia = 0, nhapPOS = {};
    const ten = {'ton-kho':'Tồn kho','nhap-kho':'Nhập kho','kiem-ke':'Kiểm kê','hao-hut':'Hao hụt','xuat-hang':'Chuẩn bị và bàn giao','bien-dong':'Biến động','pos':'POS'};
    const tim = s => goc.querySelector(s);
    const nut = (nhan, data = '', phu = true) => `<button type="button" class="admin-button${phu ? ' secondary' : ''}" ${data}>${esc(nhan)}</button>`;
    const truong = (nhan, html) => `<label>${esc(nhan)}${html}</label>`;
    const nhap = (name, value = '', attr = '') => `<input name="${name}" value="${esc(value)}" ${attr}>`;
    const chon = (name, items, value = '') => `<select name="${name}">${items.map(([k,v]) => `<option value="${esc(k)}" ${value === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
    const bang = (cot, dong) => `<div class="admin-table-wrap"><table class="admin-table"><thead><tr>${cot.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${dong.length ? dong.map(x => `<tr>${x.map((y,i) => `<td data-label="${esc(cot[i])}">${y}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cot.length}">Chưa có dữ liệu phù hợp.</td></tr>`}</tbody></table></div>`;
    const laPhieu = () => ['nhap-kho','kiem-ke','hao-hut'].includes(he);
    const id = x => x.Ma_PNH || x.Ma_PKK || x.Ma_HH || x.Ma_DH || x.Ma_SKU;
    function loi(e, vung = tim('[data-loi]')) {
        if (vung) { vung.textContent = e.message || 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.'; vung.setAttribute('role','alert'); }
        if (e.status === 401) location.assign(P.url('dang-nhap'));
    }
    async function api(action, body, query = {}, phanHe = he) {
        const q = new URLSearchParams({phan_he:phanHe,action,...(cn ? {ma_cn:cn} : {}),...query});
        return (await P.api('api/kho.php?' + q, body === undefined ? {} : {method:'POST',body})).data;
    }
    function khung() {
        ++lan; ++lanGia;
        const cacHe = quyen.lap_phieu ? Object.keys(ten).filter(x => x !== 'pos' || ['VT05','VT06'].includes(quyen.vai_tro)) : ['ton-kho','bien-dong',...(quyen.vai_tro === 'VT02' ? ['pos'] : [])];
        const trangThai = he === 'hao-hut' ? ['Chờ Duyệt','Đã Duyệt','Từ Chối'] : ['Nháp','Đã Duyệt','Đã Hủy'];
        goc.innerHTML = `<div class="admin-toolbar"><div class="admin-filter-controls">${cacHe.map(x => nut(ten[x],`data-he="${x}"`,x !== he)).join('')}</div></div>
        <section class="admin-panel"><h2>${esc(ten[he])}</h2><form id="kho-loc" class="admin-form"><div class="admin-form-grid">
        ${truong('Chi nhánh',chon('ma_cn',[...(quyen.vai_tro === 'VT06' ? [['','Toàn hệ thống']] : []),...quyen.chi_nhanh.map(x => [x.Ma_CN,x.Ten_CN])],cn))}
        ${truong('Tìm tên hoặc mã',nhap('q',loc.q || '','type="search" maxlength="100"'))}
        ${he === 'ton-kho' ? truong('Danh mục',chon('ma_dm',[['','Tất cả'],...quyen.danh_muc.map(x => [x.Ma_DM_SP,x.Ten_DM_SP])],loc.ma_dm)) + truong('Tình trạng tồn',chon('tinh_trang',[['','Tất cả'],['con-hang','Còn hàng'],['het-hang','Hết khả dụng'],['ton-thap','Tồn thấp']],loc.tinh_trang)) : ''}
        ${laPhieu() ? truong('Trạng thái',chon('trang_thai',[['','Tất cả'],...trangThai.map(x => [x,x])],loc.trang_thai)) : ''}
        ${he === 'bien-dong' ? truong('SKU',nhap('ma_sku',loc.ma_sku || '')) + truong('Chứng từ',nhap('chung_tu',loc.chung_tu || '')) + truong('Từ ngày',nhap('tu_ngay',loc.tu_ngay || '','type="date"')) + truong('Đến ngày',nhap('den_ngay',loc.den_ngay || '','type="date"')) + truong('Loại',chon('loai',[['','Tất cả'],...['RECEIPT','ORDER_HOLD','ORDER_RELEASE','ORDER_OUT','POS_OUT','GROOMING_OUT','RETURN_IN','AUDIT','WASTE'].map(x => [x,x])],loc.loai)) : ''}
        </div><div class="admin-form-actions"><button type="submit" class="admin-button">Tải dữ liệu</button>${laPhieu() && quyen.lap_phieu ? nut('Lập phiếu','data-tao') : ''}</div></form><p data-loi role="status"></p><div data-danh-sach></div><div data-chi-tiet></div></section>`;
    }
    async function tai() {
        const phien = ++lan;
        tim('[data-danh-sach]').textContent = 'Đang tải…'; tim('[data-chi-tiet]').replaceChildren();
        try {
            const x = await api('danh-sach',undefined,{...loc,page:String(trang)},he === 'pos' ? 'ton-kho' : he);
            if (phien !== lan) return;
            let cot, dong;
            if (['ton-kho','pos'].includes(he)) {
                cot = ['SKU / Sản phẩm','Chi nhánh','Thực tế','Đang giữ','Khả dụng','Tình trạng','Thao tác'];
                dong = x.items.map(y => [esc(y.Ma_SKU) + '<br>' + esc(y.Ten_SP + ' · ' + y.Ten_Phan_Loai),esc(y.Ma_CN),esc(y.SL_Ton_Thuc_Te),esc(y.SL_Giu_Cho),esc(y.SL_Kha_Dung),esc(y.Trang_Thai_SP !== 'Hoạt Động' || y.Trang_Thai_SKU !== 'Hoạt Động' ? 'Ngừng bán' : Number(y.SL_Kha_Dung) === 0 ? 'Hết hàng' : Number(y.Canh_Bao) ? 'Tồn thấp' : 'Đang hoạt động'),he === 'pos' ? nut('Thêm',`data-them-pos="${esc(y.Ma_SKU)}" ${cn && y.Trang_Thai_SP === 'Hoạt Động' && y.Trang_Thai_SKU === 'Hoạt Động' && Number(y.SL_Kha_Dung)>=1 ? '' : 'disabled'}`) : nut('Chi tiết',`data-chi-tiet="${esc(y.Ma_SKU)}" data-cn="${esc(y.Ma_CN)}"`)]);
            } else if (he === 'bien-dong') {
                cot = ['Ngày','SKU','Chi nhánh','Loại','Thực tế +/-','Giữ +/-','Chứng từ'];
                dong = x.items.map(y => [esc(y.Thoi_Diem_Phat_Sinh),esc(y.Ma_SKU),esc(y.Ma_CN),esc(y.Loai_Bien_Dong),esc(y.SL_Bien_Dong_Thuc_Te),esc(y.SL_Bien_Dong_Giu_Cho),nut(y.Ma_Chung_Tu_Tham_Chieu,`data-nguon="${esc(y.Ma_Chung_Tu_Tham_Chieu)}" data-loai="${esc(y.Loai_Bien_Dong)}"`)]);
            } else {
                cot = ['Mã','Chi nhánh','Ngày lập','Trạng thái','Thao tác'];
                dong = x.items.map(y => [esc(id(y)),esc(y.Ma_CN),esc(y.Ngay_Tao),esc(y.Trang_Thai),nut('Chi tiết',`data-chi-tiet="${esc(id(y))}"`)]);
            }
            tim('[data-danh-sach]').innerHTML = bang(cot,dong) + `<div class="admin-form-actions">${nut('Trang trước',`data-trang="-1" ${trang === 1 ? 'disabled' : ''}`)}<span>Trang ${trang}</span>${nut('Trang sau',`data-trang="1" ${x.has_more ? '' : 'disabled'}`)}</div>`;
            if (he === 'pos') vePOS();
        } catch (e) { if (phien === lan) { tim('[data-danh-sach]').replaceChildren(); loi(e); } }
    }
    function lichSu(x) {
        return '<h3>Lịch sử kho</h3>' + bang(['Ngày','Loại','Thực tế +/-','Giữ +/-','Chứng từ'],(x?.items || []).map(y => [esc(y.Thoi_Diem_Phat_Sinh),esc(y.Loai_Bien_Dong),esc(y.SL_Bien_Dong_Thuc_Te),esc(y.SL_Bien_Dong_Giu_Cho),esc(y.Ma_Chung_Tu_Tham_Chieu)])) + (x?.has_more ? '<p>Xem thêm trong màn Biến động theo chứng từ hoặc SKU.</p>' : '');
    }
    async function chiTiet(m, chiNhanh) {
        const phien = ++lan, vung = tim('[data-chi-tiet]'); vung.textContent = 'Đang tải chi tiết…';
        try {
            const x = await api('chi-tiet',undefined,{id:m,...(chiNhanh ? {ma_cn:chiNhanh} : {})});
            if (phien !== lan) return;
            phieu = x; ma = m;
            let html = `<h3>${esc(ten[he])} · ${esc(m)}</h3><p>${esc(x.Trang_Thai || '')} · ${esc(x.Ma_CN)}</p>`;
            if (x.tai_chinh) html += `<p role="status">${esc(x.tai_chinh.thong_bao)}</p>`;
            if (he === 'ton-kho') html += bang(['Thực tế','Đang giữ','Khả dụng'],[[esc(x.SL_Ton_Thuc_Te),esc(x.SL_Giu_Cho),esc(x.SL_Kha_Dung)]]);
            else if (he === 'hao-hut') html += `<p>SKU ${esc(x.Ma_SKU)} · Số lượng ${esc(x.So_Luong)}</p><p>${esc(x.Ly_Do)}</p>`;
            else html += bang(he === 'kiem-ke' ? ['SKU','Tên','Hệ thống lúc mở','Đếm','Chênh lệch','Ghi chú'] : ['SKU','Tên','Số lượng','Đơn giá'],(x.items || []).map(y => he === 'kiem-ke' ? [esc(y.Ma_SKU),esc(y.Ten_SP),esc(y.SL_He_Thong),y.Ly_Do === null ? 'Chưa đếm' : esc(y.SL_Thuc_Te),y.Ly_Do === null ? '—' : esc((Number(y.SL_Thuc_Te)-Number(y.SL_He_Thong)).toFixed(3)),esc(y.Ly_Do)] : [esc(y.Ma_SKU),esc(y.Ten_SP || y.Ten_Hang_Khi_Dat),esc(y.So_Luong),esc(y.Don_Gia_Nhap || y.Don_Gia_Khi_Dat)]));
            if (laPhieu() && ['Nháp','Chờ Duyệt'].includes(x.Trang_Thai)) html += `<div class="admin-form-actions">${nut(he === 'kiem-ke' ? 'Ghi kết quả kiểm đếm' : 'Sửa phiếu','data-sua')}${quyen.duyet_phieu ? nut('Duyệt hoàn tất','data-xu-ly="duyet"',false) : ''}${he === 'hao-hut' ? (quyen.duyet_phieu ? nut('Từ chối','data-xu-ly="tu-choi"') : '') : nut('Hủy phiếu','data-xu-ly="huy"')}</div>`;
            if (he === 'xuat-hang' && x.Trang_Thai === 'Đang Chuẩn Bị') html += `<p>${esc(x.bat_thuong || 'Chuẩn bị không giữ thêm hoặc trừ tồn.')}</p>${nut('Bàn giao toàn bộ','data-xu-ly="ban-giao"',false)}<p>Thiếu hoặc hỏng hàng: dừng bàn giao và báo quản lý. Chưa có trạng thái riêng “Đã chuẩn bị”.</p>`;
            vung.innerHTML = html + lichSu(x.lich_su); vung.scrollIntoView({block:'nearest'});
        } catch (e) { if (phien === lan) { vung.replaceChildren(); loi(e); } }
    }
    function dongNhap(x = {}) {
        return `<div data-dong class="admin-form-grid">${truong('SKU',nhap('ma_sku',x.Ma_SKU || '','required maxlength="20" list="kho-sku"'))}${truong('Số lượng',nhap('so_luong',x.So_Luong || '','required type="number" min="0.001" step="0.001"'))}${truong('Đơn giá nhập',nhap('don_gia',x.Don_Gia_Nhap || '','required type="number" min="0" step="0.01"'))}${nut('Xóa dòng','data-xoa-dong')}</div>`;
    }
    async function moForm(sua = false) {
        if (!cn && !sua) { loi(Error('Chọn một chi nhánh và tải dữ liệu trước khi lập phiếu.')); return; }
        const x = sua ? phieu : {}, m = sua ? ma : 'PK' + crypto.randomUUID().replaceAll('-','').slice(0,18), phanHe = he;
        let html = `<h2>${sua ? 'Cập nhật' : 'Lập'} ${esc(ten[he])}</h2><p>Mã ${esc(m)} · ${esc(x.Ma_CN || cn)}</p><form id="kho-phieu" class="admin-form"><p data-loi-form role="alert"></p>`;
        if (he === 'nhap-kho') html += truong('Nhà cung cấp',nhap('nha_cung_cap',x.Nha_Cung_Cap || '','maxlength="150"')) + truong('Ghi chú chứng từ hợp lệ',nhap('ghi_chu',x.Ghi_Chu || '','maxlength="1000"')) + `<div data-cac-dong>${(x.items || [{}]).map(dongNhap).join('')}</div>${nut('Thêm dòng SKU','data-them-dong')}`;
        if (he === 'kiem-ke') html += sua ? `<p>Đếm mọi hàng còn hiện hữu, kể cả hàng đang giữ. Mốc cũ có biến động sẽ bị từ chối duyệt.</p><div data-cac-dong>${x.items.map(y => `<div data-dong class="admin-form-grid">${truong('SKU',nhap('ma_sku',y.Ma_SKU,'readonly'))}<p>Hệ thống ${esc(y.SL_He_Thong)} · Mốc ${esc(y.Ma_BD_Cuoi)}</p>${truong('Số thực đếm',nhap('so_thuc_te',y.Ly_Do === null ? '' : y.SL_Thuc_Te,'required type="number" min="0" step="0.001"'))}${truong('Ghi chú kiểm đếm',nhap('ly_do',y.Ly_Do || '','required maxlength="1000"'))}</div>`).join('')}</div>` : truong('Ghi chú',nhap('ghi_chu','','maxlength="1000"')) + truong('SKU chọn kiểm (cách nhau bởi dấu phẩy)',nhap('ma_skus','','placeholder="SKU01,SKU02"')) + '<label><input type="checkbox" name="toan_kho">Kiểm toàn kho (tối đa 500 SKU)</label><p>Tạo snapshot trước khi bắt đầu đếm, sau đó mở phiếu và ghi kết quả.</p>';
        if (he === 'hao-hut') html += truong('SKU',nhap('ma_sku',x.Ma_SKU || '',sua ? 'readonly' : 'required list="kho-sku"')) + truong('Số lượng',nhap('so_luong',x.So_Luong || '','required type="number" min="0.001" step="0.001"')) + truong('Nguyên nhân',chon('nguyen_nhan',['Hư hỏng','Mất mát','Hết hạn','Khác'].map(y => [y,y]),(x.Ly_Do || '').split(': ')[0])) + truong('Giải trình',`<textarea name="giai_trinh" required maxlength="1000">${esc((x.Ly_Do || '').split(': ').slice(1).join(': '))}</textarea>`) + '<p>Hao hụt độc lập. Chênh lệch kiểm kê xử lý tại phiếu kiểm kê; chưa hỗ trợ liên kết hao hụt.</p>';
        html += '<datalist id="kho-sku"></datalist><div class="admin-form-actions"><button type="button" class="admin-button secondary" onclick="closeModal()">Đóng</button><button type="submit" class="admin-button">Lưu phiếu</button></div></form>';
        modal(html); const form = document.getElementById('kho-phieu');
        form.querySelector('[data-them-dong]')?.addEventListener('click',() => form.querySelector('[data-cac-dong]').insertAdjacentHTML('beforeend',dongNhap()));
        form.addEventListener('click',e => { if (e.target.closest('[data-xoa-dong]') && form.querySelectorAll('[data-dong]').length>1) e.target.closest('[data-dong]').remove(); });
        form.onsubmit = async e => {
            e.preventDefault(); const b = form.querySelector('[type="submit"]'); if (b.disabled) return; b.disabled = true;
            const v = Object.fromEntries(new FormData(form));
            let body = sua ? {phien:x.phien} : {ma_cn:cn,ma_phieu:m}, action = sua ? 'cap-nhat' : 'tao';
            if (phanHe === 'nhap-kho') body = {...body,nha_cung_cap:v.nha_cung_cap,ghi_chu:v.ghi_chu,items:[...form.querySelectorAll('[data-dong]')].map(y => Object.fromEntries([...y.querySelectorAll('input')].map(z => [z.name,z.value])))};
            if (phanHe === 'hao-hut') body = {...body,...(sua ? {} : {ma_sku:v.ma_sku}),so_luong:v.so_luong,nguyen_nhan:v.nguyen_nhan,giai_trinh:v.giai_trinh};
            if (phanHe === 'kiem-ke') {
                if (sua) { action = 'ghi-ket-qua'; body.items = [...form.querySelectorAll('[data-dong]')].map(y => Object.fromEntries([...y.querySelectorAll('input')].map(z => [z.name,z.value]))); }
                else body = {...body,ghi_chu:v.ghi_chu,...(v.toan_kho ? {toan_kho:true} : {ma_skus:v.ma_skus.split(',').map(y => y.trim()).filter(Boolean)})};
            }
            try { await api(action,body,sua ? {id:m} : {},phanHe); closeModal(); await tai(); await chiTiet(m); }
            catch (err) { loi(err,form.querySelector('[data-loi-form]')); }
            finally { b.disabled = false; }
        };
        try { const data = await api('tra-cuu-sku',undefined,{},'nhap-kho'); if (form.isConnected) form.querySelector('#kho-sku').innerHTML = data.items.map(y => `<option value="${esc(y.Ma_SKU)}">${esc(y.Ten_SP + ' · ' + y.Ten_Phan_Loai)}</option>`).join(''); } catch { /* Có thể nhập mã trực tiếp, BE luôn kiểm lại. */ }
    }
    function vePOS() {
        if (tim('#pos-gia')) nhapPOS = Object.fromEntries(new FormData(tim('#pos-gia')));
        tim('[data-chi-tiet]').innerHTML = `<h3>Giỏ POS</h3><p>Giỏ tại quầy chỉ nằm trong màn này. Chưa ghi giao dịch vì chờ hợp đồng POS.</p>${bang(['SKU','Số lượng','Thao tác'],gio.map(x => [esc(x.ma_sku),nhap('sl',x.so_luong,`data-sl-pos="${esc(x.ma_sku)}" type="number" min="1" step="1"`),nut('Bỏ',`data-bo-pos="${esc(x.ma_sku)}"`)]))}
        <form id="pos-gia" class="admin-form"><p data-pos-loi role="alert"></p><div class="admin-form-grid">${truong('SĐT khách',nhap('phone','','type="tel" pattern="0[0-9]{9}"'))}${nut('Tìm khách bằng SĐT','data-tim-khach')}${truong('Mã khách (trống cho khách lẻ)',nhap('ma_kh','','maxlength="20"'))}${truong('Voucher',nhap('ma_voucher','','maxlength="30"'))}${truong('Tiền khách đưa',nhap('tien_khach_dua','','type="number" min="0" step="0.01"'))}</div><div data-khach></div><button type="submit" class="admin-button">Kiểm tra tồn và tính tiền</button><div data-gia role="status"></div><p>Hoàn tất tiền mặt, payOS POS và in phiếu bán đang chờ hợp đồng Database. Giảm giá thủ công chờ giới hạn và cấu trúc lưu.</p></form>`;
        const form = tim('#pos-gia');
        for (const [key,value] of Object.entries(nhapPOS)) if (form.elements[key]) form.elements[key].value = value;
        form.querySelector('[data-tim-khach]').onclick = async () => {
            try {
                const r = await P.api('api/khach-hang.php?action=tra-cuu-sdt&phone=' + encodeURIComponent(form.elements.phone.value));
                const ds = Array.isArray(r.data) ? r.data : r.data?.items || (r.data?.Ma_KH ? [r.data] : []);
                form.querySelector('[data-khach]').innerHTML = ds.length ? ds.map(x => nut(`${x.Ma_KH} · ${x.Ho_Ten}`,`data-chon-khach="${esc(x.Ma_KH)}"`)).join('') : 'Không tìm thấy khách phù hợp.';
            } catch (e) { loi(e,form.querySelector('[data-pos-loi]')); }
        };
        form.oninput = () => { nhapPOS = Object.fromEntries(new FormData(form)); ++lanGia; form.querySelector('[data-gia]').replaceChildren(); };
        form.onsubmit = async e => {
            e.preventDefault(); const phien = ++lanGia, b = form.querySelector('[type="submit"]'); b.disabled = true;
            const v = Object.fromEntries(new FormData(form)), body = {ma_cn:cn,items:gio,...(v.ma_kh ? {ma_kh:v.ma_kh} : {}),...(v.ma_voucher ? {ma_voucher:v.ma_voucher} : {}),...(v.tien_khach_dua ? {tien_khach_dua:v.tien_khach_dua} : {})};
            try { const x = await api('bao-gia',body,{},'pos'); if (phien === lanGia && form.isConnected) form.querySelector('[data-gia]').innerHTML = `<p>Tiền hàng ${esc(x.Tien_Hang)} · Giảm ${esc(x.Giam_Gia)} · Cần thu ${esc(x.Can_Thu)} · Tiền thừa ${esc(x.Tien_Thua ?? 'chưa nhập')}</p><p>${esc(x.ly_do)}</p>`; }
            catch (err) { if (phien === lanGia) loi(err,form.querySelector('[data-pos-loi]')); }
            finally { b.disabled = false; }
        };
    }
    goc.addEventListener('submit',e => {
        if (e.target.id !== 'kho-loc') return; e.preventDefault(); loc = Object.fromEntries(new FormData(e.target));
        if (cn !== loc.ma_cn) { gio = []; nhapPOS = {}; ++lanGia; } cn = loc.ma_cn; delete loc.ma_cn; trang = 1; tai();
    });
    goc.addEventListener('input',e => { const sku = e.target.dataset.slPos; if (!sku) return; const x = gio.find(y => y.ma_sku === sku); if (x) x.so_luong = e.target.value; ++lanGia; tim('[data-gia]')?.replaceChildren(); });
    goc.addEventListener('click',async e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.he) { he = b.dataset.he; loc = {}; trang = 1; khung(); tai(); }
        else if (b.dataset.trang) { trang += Number(b.dataset.trang); tai(); }
        else if (b.hasAttribute('data-tao')) moForm();
        else if (b.hasAttribute('data-sua')) moForm(true);
        else if (b.dataset.chiTiet) chiTiet(b.dataset.chiTiet,b.dataset.cn);
        else if (b.dataset.nguon) {
            const dich = {RECEIPT:'nhap-kho',AUDIT:'kiem-ke',WASTE:'hao-hut',ORDER_HOLD:'xuat-hang',ORDER_OUT:'xuat-hang',ORDER_RELEASE:'xuat-hang'}[b.dataset.loai];
            if (!dich) { loi(Error('Chứng từ này thuộc phân hệ khác.')); return; } he = dich; loc = {}; khung(); await tai(); chiTiet(b.dataset.nguon);
        } else if (b.dataset.xuLy) {
            const action = b.dataset.xuLy, x = phieu, m = ma;
            modal(`<h2>${esc(b.textContent)} · ${esc(m)}</h2><p>${action === 'ban-giao' ? 'Xác nhận đã kiểm đủ toàn bộ hàng, hàng nguyên vẹn và thực sự bàn giao đúng người nhận?' : 'Xác nhận xử lý chứng từ theo trạng thái hiện tại?'}</p><p data-loi-xac-nhan role="alert"></p><div class="admin-form-actions">${nut('Đóng','onclick="closeModal()"')}${nut('Xác nhận','id="kho-xac-nhan"',false)}</div>`);
            document.getElementById('kho-xac-nhan').onclick = async event => {
                const submit = event.target; submit.disabled = true;
                try { await api(action,action === 'ban-giao' ? {ban_giao:x.Ma_PTG === 'PTG03' ? 'khach' : 'van-chuyen',hang_nguyen_ven:true} : {phien:x.phien},{id:m}); closeModal(); await tai(); await chiTiet(m); }
                catch (err) { loi(err,document.querySelector('[data-loi-xac-nhan]')); }
                finally { submit.disabled = false; }
            };
        } else if (b.dataset.themPos) { const x = gio.find(y => y.ma_sku === b.dataset.themPos); if (x) x.so_luong = String(Number(x.so_luong)+1); else gio.push({ma_sku:b.dataset.themPos,so_luong:'1'}); ++lanGia; vePOS(); }
        else if (b.dataset.boPos) { gio = gio.filter(x => x.ma_sku !== b.dataset.boPos); ++lanGia; vePOS(); }
        else if (b.dataset.chonKhach) { tim('#pos-gia').elements.ma_kh.value = b.dataset.chonKhach; ++lanGia; tim('[data-gia]')?.replaceChildren(); }
    });
    (async () => { try { quyen = await api('kha-nang',undefined,{},'ton-kho'); cn = quyen.ma_cn || ''; khung(); await tai(); } catch (e) { goc.innerHTML = '<p data-loi role="alert"></p>' + nut('Tải lại','onclick="location.reload()"'); loi(e); } })();
})();
