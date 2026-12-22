'use strict';
function revealManagementTab(){
    const selected=document.querySelector('.mg-tabs [aria-current]');
    if(selected){
        const nav=selected.parentElement;
        nav.scrollLeft=selected.offsetLeft-nav.offsetLeft-8;
    }
}
window.addEventListener('resize',revealManagementTab);
window.renderManagement = function ({root, admin, db, esc, operations}) {
    const page = source.managementPage;
    const branch = admin.branchCode;
    const today = StaffDemo.today();
    const date = s => s?.slice(0,10).split('/').reverse().join('-');
    const money = n => n == null ? '—' : n.toLocaleString('vi-VN')+' ₫';
    const unique = xs => [...new Set(xs.filter(Boolean))];
    const options = (values, selected) => values.map(v =>
        `<option ${v===selected?'selected':''}>${esc(v)}</option>`).join('');
    const panel = (title, body) => `<section><h2>${esc(title)}</h2>${body}</section>`;
    const cards = items => `<div class="mg-cards">${items.map(([title,value]) =>
        `<article>${esc(title)}<strong>${esc(value)}</strong></article>`).join('')}</div>`;
    const empty = '<p>Chưa có dữ liệu phù hợp.</p>';
    function table(headers,rows,button) {
        if (!rows.length) return empty;
        const cell=(name,v)=>{
            if(name==='Trạng thái')return P.tableBadge(v||'—');
            if(/^Ngày/.test(name))return P.tableTime(v);
            if(/^Mã|^SKU$/.test(name))return P.tableCode(v);
            return esc(v || (v===0?0:'—'));
        };
        const status=headers.indexOf('Trạng thái'), date=headers.findIndex(h=>/^Ngày/.test(h));
        const ordered=rows.map((row,i)=>({row,i,rank:P.tableRank(row[status]),due:P.tableStamp(row[date])}));
        if(status>=0)ordered.sort(P.compareTasks);
        return `<div class="mg-scroll"><table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}
            ${button?'<th>Chi tiết</th>':''}</tr></thead><tbody>${ordered.map(({row,i})=>
            `<tr>${row.map((v,j)=>`<td>${cell(headers[j],v)}</td>`).join('')}
            ${button?`<td><button type="button" data-row="${i}">${button}</button></td>`:''}</tr>`).join('')}</tbody></table></div>`;
    }
    function chart(title, rows, format=String) {
        const max = Math.max(1,...rows.map(r=>r[1]));
        return panel(title,rows.length?rows.map(([name,n])=>
            `<div class="mg-bar"><span>${esc(name)}</span><meter min="0" max="${max}" value="${n}" aria-label="${esc(name)}"></meter><b>${esc(format(n))}</b></div>`).join(''):empty);
    }
    root.classList.add('mg');
    root.innerHTML = '<small>Dữ liệu mẫu</small><div id="mg-body"></div><dialog aria-labelledby="mg-title"></dialog>';
    const body = root.querySelector('#mg-body'), dialog = root.querySelector('dialog');
    function show(title, content) {
        dialog.innerHTML = `<div class="ct-content">${content}<p role="alert"></p></div>`;
        ChiTiet.attach(dialog,title);
        dialog.querySelector('h2').id='mg-title';
        if (!dialog.open) dialog.showModal();
    }
    function fail(message) { dialog.querySelector('[role=alert]').textContent=message; }
    function branchReports(code) {
        const links = ['inventory', 'donations'].map(key => {
            const href = new URL(source.managementUrls[key], document.baseURI);
            href.searchParams.set('scope', code);
            const label = key === 'inventory' ? 'Thống kê tồn kho' : 'Thống kê quyên góp';
            return `<a href="${esc(href.href)}">${label}</a>`;
        });
        return `<nav class="mg-tabs" aria-label="Thống kê chi nhánh">${links.join('')}</nav>`;
    }
    if (admin.roleCode==='VT06' && page==='branches' && !admin.preview) {
        root.querySelector('small').remove();
        body.textContent='Đang tải chi nhánh…';
        return P.api('api/chi-nhanh.php?action=danh-sach').then(({data})=>{
            body.innerHTML=panel('Danh sách chi nhánh',table(
                ['Chi nhánh','Địa chỉ','Điện thoại','Trạng thái'],
                data.map(b=>[b.Ten_CN,[b.Dia_Chi,b.Phuong_Xa,b.Tinh_Thanh].filter(Boolean).join(', '),b.SDT,b.Trang_Thai]),'Xem'));
            body.querySelectorAll('[data-row]').forEach(button=>button.onclick=()=>{
                const b=data[button.dataset.row];
                const url=P.url('system-dashboard',{scope:b.Ma_CN});
                show(b.Ten_CN,ChiTiet.fields([
                    ['Mã chi nhánh',b.Ma_CN],['Địa chỉ',b.Dia_Chi],['Điện thoại',b.SDT],
                    ['Email',b.Email],['Trạng thái',b.Trang_Thai]
                ])+`<p><a href="${esc(url)}">Xem kết quả kinh doanh →</a></p>`+branchReports(b.Ma_CN));
            });
        }).catch(error=>{body.textContent=error.message;});
    }
    try {
        if (admin.roleCode==='VT05') branchOffice();
        else reports();
    } catch (error) {
        console.error(error);
        body.innerHTML='<p role="alert">Không tải được dữ liệu. Vui lòng tải lại trang.</p>';
    }

    // Cùng một danh sách SKU ở cả hai màn. Tồn quầy chỉ có số khả dụng.
    function inventory(code) {
        const products=StaffDemo.catalog(code);
        const stock=db.inventory.filter(r=>r.branch===code);
        if(!products.length) return stock;
        return [...products.map(p=>{
            const id=p.sku.replace('SKU','SKU-');
            const current=stock.find(r=>r.id===id&&r.qty===p.stock);
            return {id,branch:code,title:p.name,category:p.category,qty:p.stock,status:current?.status};
        }),...stock.filter(r=>['SKU-045','SKU-046'].includes(r.id))];
    }
    function branchOffice() {
        const own = rows => rows.filter(x=>x.branch===branch);
        const key = (admin.preview ? 'pawnest-manager-v1-' : 'pawnest-staff-manager-v1-')+branch;
        const before = sessionStorage.getItem(key);
        const changes = JSON.parse(before||'{}');
        const snapshot = localStorage.getItem(StaffDemo.key);
        const data = operations(false,StaffDemo.key);
        const staff = new Map(own(db.staff).map(x=>[x.id,{...x,status:x.status==='Đang làm việc'?'Đang Làm Việc':x.status}]));
        const accounts = new Map([...staff.values()].filter(x=>x.email).map(x=>[x.id,
            {id:x.id,email:x.email,role:x.role,status:x.accountStatus}]));
        const rooms = new Map(own(data.rooms).map(x=>[x.id,{...x,status:({'Sẵn sàng':'Sẵn Sàng','Chờ vệ sinh':'Đang Vệ Sinh'})[x.status]||x.status}]));
        for (const [group,rows] of Object.entries({employees:staff,accounts,rooms})) {
            for (const patch of Object.values(changes[group]||{})) {
                const original=rows.get(patch.id);
                rows.set(patch.id,{...original,...patch,...(original?.booking?{status:original.status}:{})});
            }
        }
        const employees = [...staff.values()].map(x=>({...x,role:accounts.get(x.id)?.role||x.role}));
        const users = [...accounts.values()].map(x=>({...x,title:staff.get(x.id)?.title,status:x.status||'Chưa xác định'}));
        const stock = inventory(branch);
        const docs = own(data.docs).filter(x=>['Phiếu nhập','Phiếu xuất','Kiểm kê','Phiếu kiểm kê','Hao hụt'].includes(x.type)
            && x.status!=='Bản nháp demo').map(x=>{
                if (['Kiểm kê','Phiếu kiểm kê'].includes(x.type)) {
                    const status=StaffDemo.stocktakeStatus(x);
                    return {...x,status,pending:StaffDemo.pendingApproval(x)};
                }
                return {...x,pending:StaffDemo.pendingApproval(x),
                    status:x.status==='Chờ xem xét demo'?'Chờ xem xét':x.status};
            });
        docs.sort((a,b)=>Number(b.pending)-Number(a.pending));
        const waiting = docs.filter(x=>x.pending);
        const tabGroup=Object.values(source.managementTabs).find(([,tabs])=>page in tabs);
        root.querySelector('.mg-tabs')?.remove();
        if(tabGroup){
            const links=Object.entries(tabGroup[1]).map(([id,label])=>
                `<a href="${esc(source.managementUrls[id])}" data-work="${id}" ${page===id?'aria-current="page"':''}>${esc(label)}</a>`);
            body.insertAdjacentHTML('beforebegin','<nav class="mg-tabs" aria-label="Chức năng">'+links.join('')+'</nav>');
        }
        StaffDemo.badge('approvals',waiting.length);
        revealManagementTab();
        const roomRows = [...rooms.values()];
        const tasks = roomRows.filter(x=>['Đang Vệ Sinh','Bảo Trì'].includes(x.status));
        const alerts = stock.filter(x=>['Sắp hết','Hết hàng'].includes(x.status));
        if (page==='dashboard') {
            const khoThat = !admin.preview;
            const link = (id,label)=>`<a href="${esc(source.managementUrls[id])}">${esc(label)} →</a>`;
            body.innerHTML=cards([['Phiếu kho nháp/chờ duyệt',khoThat ? 'Đang tải…' : waiting.length],['Phòng cần xử lý',tasks.length],
                ['SKU tồn thấp',khoThat ? 'Đang tải…' : alerts.length],['Lịch hôm nay',data.shared.appointments.filter(x=>x.date===today && !['Đã Hủy','Từ Chối'].includes(x.status)).length]])+
                panel('Phiếu kho chờ quyết định',(khoThat ? '<div data-phieu-kho role="status">Đang tải…</div>' : table(['Mã phiếu','Loại','Ngày lập','Nội dung'],waiting.map(x=>[x.id,x.type,x.date,x.title])))+link('approvals','Phê duyệt phiếu kho'))+
                panel('Phòng cần xử lý',table(['Mã phòng','Phòng','Trạng thái'],tasks.map(x=>[x.id,x.title,x.status]))+link('rooms','Phòng lưu trú'))+
                panel('Cảnh báo tồn kho',(khoThat ? '<div data-ton-thap role="status">Đang tải…</div>' : table(['SKU','Tên hàng','Khả dụng','Trạng thái'],alerts.map(x=>[x.id,x.title,x.qty,x.status])))+link('inventory','Kho hàng'));
            if (khoThat) {
                root.querySelector('small').textContent = 'Kho: dữ liệu hệ thống. Phòng và lịch: dữ liệu mẫu.';
                taiTongHopKho();
            }
            return;
        }
        if (page==='reports') return reports(data.shared);
        const roles=unique(db.staff.map(x=>x.role).filter(v=>/^VT0[234]/.test(v)));
        const types=own(db.roomTypes);
        const fields={
            employees:{title:'text',joined:'date',status:['Đang Làm Việc','Nghỉ Việc']},
            accounts:{email:'email',role:roles,status:['Hoạt Động','Khóa']},
            rooms:{title:'text',type:types.map(x=>x.title),status:['Sẵn Sàng','Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động']}
        }[page];
        const labels={id:'Mã',title:'Tên',role:'Vai trò',email:'Email',joined:'Ngày vào làm',status:'Trạng thái',
            type:'Loại',pet:'Thú cưng',capacity:'Sức chứa',category:'Nhóm',duration:'Thời lượng',price:'Giá',
            organization:'Đơn vị nhận',date:'Ngày',total:'Số tiền',physical:'Tồn thực tế',reserved:'Giữ chỗ',
            qty:'Khả dụng',minimum:'Tối thiểu',createdBy:'Người lập',note:'Ghi chú',Ma_NV_Duyet:'Người duyệt',Ngay_Chot:'Ngày chốt',
            Ma_DV:'Dịch vụ',Ma_SKU:'SKU',Loai_TC:'Loài',Can_Nang_Tu:'Từ (kg)',Can_Nang_Den:'Đến (kg)',Luong_Tieu_Hao:'Lượng tiêu hao',
            Loai_TC_Tiep_Nhan:'Loài tiếp nhận',Ma_DM_DV:'Mã danh mục',Loai_SP:'Loại sản phẩm',Don_Vi_Tinh:'Đơn vị',Ten_Phan_Loai:'Phân loại',
            Ngay_Ket_Thuc:'Kết thúc',So_Tien_Muc_Tieu:'Mục tiêu',Tien_Do:'Tiến độ'};
        const [rows,columns,extra=[]]={
            employees:[employees,['id','title','role','joined','status']],
            accounts:[users,['id','title','email','role','status']],
            rooms:[roomRows,['id','title','type','pet','status'],['capacity']],
            services:[own(db.services),['id','title','category','price','status'],['duration','Ma_DM_DV','Loai_TC_Tiep_Nhan']],
            products:[data.shared.posProducts.map(p=>({id:p.sku.replace('SKU','SKU-'),title:p.name,category:p.category,price:p.price})),
                ['id','title','category','price'],['Loai_SP','Don_Vi_Tinh','Ten_Phan_Loai','status']],
            materials:[(db.dinh_muc_vat_tu_dv||[]).filter(x=>own(db.services).some(s=>s.id===x.Ma_DV)),
                ['Ma_DV','Ma_SKU','Loai_TC','Can_Nang_Tu','Can_Nang_Den','Luong_Tieu_Hao'],['Don_Vi_Tinh']],
            donations:[own(db.donations),['id','title','organization','date','total','status'],['Ngay_Ket_Thuc','So_Tien_Muc_Tieu','Tien_Do']],
            inventory:[stock,['id','title','qty','status'],['category','physical','reserved','minimum']],
            movements:[docs.filter(x=>!x.type.toLowerCase().includes('kiểm kê')),['id','type','title','date','status'],['createdBy','note','Ma_NV_Duyet']],
            counts:[docs.filter(x=>x.type.toLowerCase().includes('kiểm kê')),['id','date','createdBy','status'],['note','Ma_NV_Duyet','Ngay_Chot']],
            approvals:[waiting,['id','type','title','date','status'],['createdBy','note','Ma_NV_Duyet','Ngay_Chot']]
        }[page];
        const filters=['role','type','category','status','Loai_TC'].filter(k=>unique(rows.map(x=>x[k])).length>1);
        const available=employees.filter(x=>!accounts.has(x.id)&&x.status==='Đang Làm Việc');
        const add={employees:'Thêm nhân viên',accounts:'Thêm tài khoản',rooms:'Thêm phòng'}[page];
        body.innerHTML=`<section><div class="mg-tools"><label>Tìm kiếm<input type="search" placeholder="Nhập từ khóa"></label>
            ${filters.map(k=>`<label>${labels[k]}<select name="${k}"><option value="">Tất cả</option>${options(unique(rows.map(x=>x[k])))}</select></label>`).join('')}
            ${add?`<button class="primary">${add}</button>`:''}</div><div class="mg-list"></div></section>`;
        const list=body.querySelector('.mg-list');
        const value=(x,k)=>['price','total','So_Tien_Muc_Tieu'].includes(k)?money(x[k]):x[k];
        function draw(){
            const term=body.querySelector('input').value.trim().toLowerCase();
            const visible=rows.filter(x=>[...body.querySelectorAll('select')].every(s=>!s.value||s.value===x[s.name])
                && [...columns,...extra].some(k=>String(x[k]??'').toLowerCase().includes(term)));
            list.innerHTML=table(columns.map(k=>labels[k]),visible.map(x=>columns.map(k=>value(x,k))),'Xem');
            list.querySelectorAll('button').forEach(b=>b.onclick=()=>detail(visible[b.dataset.row]));
        }
        body.oninput=draw;
        draw();
        if(add) body.querySelector('.primary').onclick=()=>edit();
        if(page==='materials'&&!rows.length){
            list.innerHTML=panel('Định mức theo dịch vụ','<p>Chưa có định mức vật tư.</p>');
            body.querySelector('.mg-tools').remove();
            body.oninput=null;
        }
        function detail(x) {
            show(x.title||x.Ma_DV,ChiTiet.fields([...columns,...extra].map(k=>[labels[k],value(x,k)])));
            if (fields && !(page==='rooms' && (x.booking||x.status==='Đang sử dụng'))) {
                dialog.querySelector('.ct-content').insertAdjacentHTML('beforeend','<button class="primary">Chỉnh sửa</button>');
                dialog.querySelector('.primary').onclick=()=>edit(x);
            }
            if (['approvals','counts','movements'].includes(page)) approval(x);
            if (page==='services') {
                const norms=(db.dinh_muc_vat_tu_dv||[]).filter(r=>r.Ma_DV===x.id);
                dialog.querySelector('.ct-content').insertAdjacentHTML('beforeend',panel('Định mức vật tư',table(['SKU','Loài','Từ (kg)','Đến (kg)','Lượng tiêu hao','Đơn vị'],
                    norms.map(r=>[r.Ma_SKU,r.Loai_TC,r.Can_Nang_Tu,r.Can_Nang_Den,r.Luong_Tieu_Hao,r.Don_Vi_Tinh]))));
            }
        }
        function edit(x) {
            if(page==='accounts'&&!x&&!available.length)
                return show(add,'<p>Chưa có nhân viên đang làm việc cần cấp tài khoản.</p>');
            const pick=page==='accounts'&&!x?`<label>Nhân viên<select name="id" required>${available.map(r=>`<option value="${esc(r.id)}">${esc(r.title)} · ${esc(r.id)}</option>`).join('')}</select></label>`:'';
            show(x?'Chỉnh sửa':add,`<form>${pick}${Object.entries(fields).map(([k,t])=>
                `<label>${labels[k]}${Array.isArray(t)?`<select name="${k}" required><option value="">Chọn</option>${options(t,x?.[k])}</select>`:
                `<input name="${k}" type="${t}" maxlength="120" required value="${esc(x?.[k]||'')}">`}</label>`).join('')}
                <button class="primary">Lưu thay đổi</button></form>`);
            const cancel=document.createElement('button');
            cancel.type='button';
            cancel.textContent='Hủy';
            cancel.onclick=()=>dialog.close();
            dialog.querySelector('form').append(cancel);
            dialog.querySelector('form').onsubmit=e=>{
                e.preventDefault();
                const row=Object.fromEntries(new FormData(e.target));
                for(const k in row) if(!(row[k]=row[k].trim())) return fail('Vui lòng nhập đủ thông tin.');
                row.id=x?.id||row.id||((page==='rooms'?'P-':'NV-')+Date.now());
                if(row.email && users.some(u=>u.id!==row.id && u.email.toLowerCase()===row.email.toLowerCase())) return fail('Email đã được sử dụng.');
                if(page==='accounts'&&row.status==='Hoạt Động'&&staff.get(row.id)?.status!=='Đang Làm Việc') return fail('Nhân viên đã nghỉ việc.');
                if(page==='rooms'){
                    if(roomRows.some(r=>r.id!==row.id&&r.title.toLowerCase()===row.title.toLowerCase())) return fail('Tên phòng đã tồn tại.');
                    const type=types.find(t=>t.title===row.type);
                    row.Ma_Loai_Phong=type.id;
                    row.capacity=type.capacity;
                }
                (changes[page]??={})[row.id]=row;
                try {
                    if(sessionStorage.getItem(key)!==before) return fail('Dữ liệu đã thay đổi. Vui lòng tải lại.');
                    sessionStorage.setItem(key,JSON.stringify(changes));
                } catch {return fail('Không thể lưu thay đổi.');}
                done();
            };
        }
        function done(){
            dialog.close();
            branchOffice();
            body.insertAdjacentHTML('afterbegin','<p role="status">Đã lưu thay đổi.</p>');
        }
        function approval(x) {
            const check=x.type.includes('kiểm kê')||x.type==='Kiểm kê';
            const loss=x.type==='Hao hụt';
            const lines=x.lines||[];
            dialog.querySelector('.ct-content').insertAdjacentHTML('beforeend',table(['SKU','Tên hàng',...(check?['Sổ sách','Kiểm đếm','Chênh lệch']:loss?['Số lượng']:['Số lượng','Đơn giá','Thành tiền'])],
                lines.map(l=>[l.sku,l.product,...(check?[l.expected,l.actual,l.variance]:loss?[l.quantity]:[l.quantity,money(l.unitPrice),money(l.total)])])));
            if(page!=='approvals'||!x.pending||!lines.length) return;
            const reject=loss?'Từ Chối':'Đã Hủy';
            dialog.querySelector('.ct-content').insertAdjacentHTML('beforeend',`<form><label>Quyết định<select name="choice" required>
                <option value="">Chọn quyết định</option><option value="Đã Duyệt">Phê duyệt</option>
                <option value="${reject}">${loss?'Từ chối':'Hủy phiếu'}</option></select></label>
                <button class="primary">Xác nhận</button></form>`);
            const cancel=document.createElement('button');
            cancel.type='button';
            cancel.textContent='Hủy';
            cancel.onclick=()=>dialog.close();
            dialog.querySelector('form').append(cancel);
            dialog.querySelector('form').onsubmit=e=>{
                e.preventDefault();
                try {
                    if(localStorage.getItem(StaffDemo.key)!==snapshot) return fail('Phiếu đã thay đổi. Vui lòng tải lại.');
                    const raw=JSON.parse(snapshot||'{}');
                    raw.docs??=data.docs;
                    const doc=raw.docs.find(d=>d.branch===branch&&d.id===x.id&&d.type===x.type);
                    doc.status=e.target.elements.choice.value;
                    doc.Ma_NV_Duyet=admin.employeeId;
                    if(check&&doc.status==='Đã Duyệt') doc.Ngay_Chot=StaffDemo.now();
                    localStorage.setItem(StaffDemo.key,JSON.stringify(raw));
                } catch {return fail('Không thể lưu quyết định.');}
                done();
            };
        }
    }

    async function taiTongHopKho() {
        async function tatCa(phanHe, loc) {
            const dong = [];
            for (let trang = 1; trang <= 9999; trang++) {
                const q = new URLSearchParams({phan_he:phanHe,action:'danh-sach',page:String(trang),...loc});
                const x = (await P.api('api/kho.php?' + q)).data;
                dong.push(...x.items);
                if (!x.has_more) return dong;
            }
            throw Error('Dữ liệu kho vượt giới hạn tổng hợp. Mở danh sách để tra cứu.');
        }
        try {
            const [nhap, kiem, hao, ton] = await Promise.all([
                tatCa('nhap-kho',{trang_thai:'Nháp'}),tatCa('kiem-ke',{trang_thai:'Nháp'}),
                tatCa('hao-hut',{trang_thai:'Chờ Duyệt'}),tatCa('ton-kho',{tinh_trang:'ton-thap'})
            ]);
            const phieu = [
                ...nhap.map(x=>[x.Ma_PNH,'Nhập kho',x.Ngay_Tao,x.Trang_Thai]),
                ...kiem.map(x=>[x.Ma_PKK,'Kiểm kê',x.Ngay_Tao,x.Trang_Thai]),
                ...hao.map(x=>[x.Ma_HH,'Hao hụt',x.Ngay_Tao,x.Trang_Thai])
            ];
            const so = body.querySelectorAll('.mg-cards strong');
            so[0].textContent = String(phieu.length);
            so[2].textContent = String(ton.length);
            body.querySelector('[data-phieu-kho]').innerHTML = table(['Mã phiếu','Loại','Ngày lập','Trạng thái'],phieu);
            body.querySelector('[data-ton-thap]').innerHTML = table(['SKU','Tên hàng','Khả dụng','Trạng thái'],
                ton.map(x=>[x.Ma_SKU,x.Ten_SP,x.SL_Kha_Dung,Number(x.SL_Kha_Dung) === 0 ? 'Hết hàng' : 'Tồn thấp']));
        } catch (loi) {
            const so = body.querySelectorAll('.mg-cards strong');
            so[0].textContent = so[2].textContent = 'Chưa tải được';
            for (const vung of body.querySelectorAll('[data-phieu-kho],[data-ton-thap]')) {
                vung.textContent = loi.message || 'Không tải được dữ liệu kho. Vui lòng tải lại trang.';
                vung.setAttribute('role','alert');
            }
        }
    }
    function reports(shared){
        const system=!shared;
        const branches=db.branchRows;
        const branchFilter=system?`<label>Phạm vi<select name="scope"><option value="">Toàn hệ thống</option>${branches.map(b=>`<option value="${esc(b.id)}">${esc(b.title)}</option>`).join('')}</select></label>`:'';
        const tabs=['Doanh thu','Bán hàng','Dịch vụ','Lưu trú'];
        const navigation=system?'':'<nav class="mg-tabs" aria-label="Báo cáo">'+tabs.map((t,i)=>
            `<button type="button" aria-pressed="${i===0}">${t}</button>`).join('')+'</nav>';
        body.innerHTML=navigation+`<section class="mg-tools">${branchFilter}
            <label>Kỳ báo cáo<select name="period">${options(['Ngày','Tuần','Tháng','Năm','Tùy chọn'],'Tháng')}</select></label>
            <label><span>Ngày tham chiếu</span><input type="date" name="start" value="${today}"></label>
            <label hidden>Đến ngày<input type="date" name="end" value="${today}"></label>
            ${!system?'<label>Kênh bán<select name="channel"><option value="">Tất cả</option><option>POS</option><option>Trực Tuyến</option></select></label>':''}
            </section><div class="mg-output"></div>`;
        const field=k=>body.querySelector('[name="'+k+'"]');
        const out=body.querySelector('.mg-output');
        if (system && ['inventory','donations'].includes(page)) {
            const scope = new URLSearchParams(location.search).get('scope');
            if (branches.some(branch => branch.id === scope)) field('scope').value = scope;
        }
        let report=0;
        const buttons=body.querySelectorAll('.mg-tabs button');
        buttons.forEach((b,i)=>b.onclick=()=>{
            report=i;
            buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
            refresh();
        });
        body.onchange=refresh;
        refresh();
        function refresh(){
            if(!system)field('channel').parentElement.hidden=report!==1;
            const period=field('period').value;
            const custom=period==='Tùy chọn';
            field('end').parentElement.hidden=!custom;
            field('start').previousElementSibling.textContent=custom?'Từ ngày':'Ngày tham chiếu';
            let start=field('start').value,end=custom?field('end').value:start;
            if(!start||!end||start>end) {out.innerHTML='<p role="alert">Vui lòng chọn khoảng ngày hợp lệ.</p>';return;}
            const iso=d=>new Date(d).toISOString().slice(0,10);
            if(period==='Tuần'){
                const monday=Date.parse(start)-(new Date(start).getUTCDay()+6)%7*86400000;
                start=iso(monday);end=iso(monday+6*86400000);
            }
            if(period==='Tháng'){
                start=start.slice(0,7)+'-01';
                const next=new Date(start);
                end=iso(next.setUTCMonth(next.getUTCMonth()+1)-86400000);
            }
            if(period==='Năm'){start=start.slice(0,4)+'-01-01';end=start.slice(0,4)+'-12-31';}
            const scope=field('scope')?.value||branch;
            const inRange=d=>date(d)>=start&&date(d)<=end;
            const sales=db.reports.filter(r=>(!scope||scope===r.branch)&&inRange(r.id));
            const sum=(rows,k)=>rows.length?rows.reduce((total,r)=>total+r[k],0):null;
            out.innerHTML=`<p>${start.split('-').reverse().join('/')} – ${end.split('-').reverse().join('/')}</p>`;
            if(!system){
                const channel=field('channel').value;
                const orders=shared.orders.filter(x=>inRange(x.date)&&(!channel||x.channel===channel));
                const bookings=shared.appointments.filter(x=>inRange(x.date));
                if(report===0){
                    out.innerHTML+=cards([['Doanh số mọi kênh',money(sum(sales,'revenue'))],['Lịch đặt',bookings.length]])+
                        chart('Doanh số theo ngày',sales.map(x=>[x.id,x.revenue]),money);
                }else if(report===1){
                    out.innerHTML+=panel('Đơn hàng',table(['Mã đơn','Ngày','Kênh','Trạng thái','Tổng đơn'],
                        orders.map(x=>[x.id,x.date,x.channel,x.status,money(x.total)])));
                }else{
                    const rows=bookings.flatMap(x=>x.details.filter(d=>!!d.room===(report===3))
                        .map(d=>[x.id,x.date,d.name,d.status]));
                    out.innerHTML+=panel(tabs[report],table(['Mã lịch','Ngày','Tên','Trạng thái'],rows));
                }
                return;
            }
            const selected=branches.filter(b=>!scope||b.id===scope);
            const name=id=>branches.find(b=>b.id===id)?.title||id;
            const group=(rows,key)=>unique(rows.map(x=>x[key])).map(v=>[v,rows.filter(x=>x[key]===v)]);
            const byDate=rows=>group(rows,'id').sort(([a],[b])=>date(a).localeCompare(date(b)));
            const daily=rows=>table(['Ngày','Doanh số','Đơn hàng','Lịch đặt'],byDate(rows).map(([day,rs])=>
                [day,money(sum(rs,'revenue')),sum(rs,'orders'),sum(rs,'bookings')]));
            const metrics=rows=>cards([['Doanh số',money(sum(rows,'revenue'))],['Đơn hàng',sum(rows,'orders')],['Lịch đặt',sum(rows,'bookings')]]);
            if(page==='finance'||page==='sales'){
                const finance=page==='finance';
                out.innerHTML+= (finance?cards([['Doanh số',money(sum(sales,'revenue'))],['Thực thu','Chưa có dữ liệu'],['Lợi nhuận','Chưa có dữ liệu']]):
                    cards([['Đơn hàng',sum(sales,'orders')],['Doanh số',money(sum(sales,'revenue'))]]))+
                    chart(finance?'Doanh số theo ngày':'Đơn hàng theo ngày',byDate(sales).map(([day,rs])=>[day,sum(rs,finance?'revenue':'orders')]),finance?money:String)+
                    panel('Kết quả bán hàng',table(['Chi nhánh','Ngày','Đơn hàng','Doanh số'],sales.map(x=>[name(x.branch),x.id,x.orders,money(x.revenue)])));
                return;
            }
            if(page==='services'||page==='stays'){
                const stays=page==='stays';
                const rows=selected.flatMap(b=>StaffDemo.reportRows(b.id)).filter(x=>x.room===stays&&inRange(x.date));
                const counts=group(rows,'status').map(([status,rs])=>[status,rs.length]);
                out.innerHTML+=cards([[stays?'Lượt đặt phòng':'Lượt dịch vụ',rows.length],...counts])+
                    chart(stays?'Theo loại phòng':'Theo dịch vụ',group(rows,'name').map(([n,rs])=>[n,rs.length]))+
                    panel('Chi tiết theo lượt',table(['Chi nhánh','Ngày',stays?'Lưu trú':'Dịch vụ','Trạng thái'],rows.map(x=>[name(x.branch),x.date,x.name,x.status])));
                return;
            }
            if(page==='inventory'){
                const rows=selected.flatMap(b=>inventory(b.id)).filter(x=>x.Ngay_Cap_Nhat?inRange(x.Ngay_Cap_Nhat):inRange(today));
                if(!rows.length){out.innerHTML+=panel('Tồn kho','<p>Chưa có dữ liệu tồn kho trong kỳ.</p>');return;}
                const counts=group(rows,'status').map(([s,rs])=>[s,rs.length]);
                if(rows.some(r=>!r.status))counts.push(['Chưa phân loại',rows.filter(r=>!r.status).length]);
                out.innerHTML+=cards([['Dòng tồn kho',rows.length],...counts])+
                    chart('SKU theo chi nhánh',group(rows,'branch').map(([id,rs])=>[name(id),rs.length]))+
                    panel('Tồn kho hiện tại',table(['Chi nhánh','SKU','Mặt hàng','Khả dụng','Trạng thái'],rows.map(x=>[name(x.branch),x.id,x.title,x.qty,x.status])));
                return;
            }
            if(page==='donations'){
                const rows=db.donations.filter(x=>(!scope||x.branch===scope)&&inRange(x.date));
                out.innerHTML+=cards([['Chiến dịch',rows.length],['Số tiền ghi nhận',money(sum(rows,'total'))]])+
                    chart('Số tiền theo chiến dịch',rows.map(x=>[x.title,x.total]),money)+
                    panel('Chiến dịch quyên góp',table(['Chi nhánh','Ngày','Chiến dịch','Đơn vị nhận','Số tiền','Trạng thái'],
                        rows.map(x=>[name(x.branch),x.date,x.title,x.organization,money(x.total),x.status])));
                return;
            }
            const results=selected.map(b=>[b,sales.filter(x=>x.branch===b.id)]);
            const directory=page==='branches';
            out.innerHTML+=metrics(sales)+
                (page==='dashboard'?chart('Doanh số theo ngày',byDate(sales).map(([day,rs])=>[day,sum(rs,'revenue')]),money):'')+
                chart('Doanh số theo chi nhánh',results.filter(([,rs])=>rs.length).map(([b,rs])=>[b.title,sum(rs,'revenue')]),money)+
                panel(directory?'Danh sách chi nhánh':'Hiệu quả chi nhánh',table(directory?['Chi nhánh','Địa chỉ','Điện thoại','Trạng thái']:['Chi nhánh','Doanh số','Đơn hàng','Lịch đặt'],
                    results.map(([b,rs])=>directory?[b.title,b.address,b.SDT,b.status]:[b.title,money(sum(rs,'revenue')),sum(rs,'orders'),sum(rs,'bookings')]),'Xem'));
            out.querySelectorAll('[data-row]').forEach(button=>button.onclick=()=>{
                const [b,rs]=results[button.dataset.row];
                show(b.title,ChiTiet.fields([['Địa chỉ',[b.address,b.Phuong_Xa,b.Tinh_Thanh].filter(Boolean).join(', ')],['Điện thoại',b.SDT],['Trạng thái',b.status]])+
                    metrics(rs)+chart('Doanh số theo ngày',byDate(rs).map(([day,group])=>[day,sum(group,'revenue')]),money)+daily(rs)+(directory?branchReports(b.id):''));
            });
        }
    }
};
