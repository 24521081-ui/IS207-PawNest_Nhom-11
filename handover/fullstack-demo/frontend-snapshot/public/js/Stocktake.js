'use strict';

window.renderStocktake = function ({root, esc, branch, branchName, employee, name, inventory, docs, submit, notify}) {
    const dateVN = day => day.split('-').reverse().join('/');
    const find = selector => root.querySelector(selector);
    const warehouse = 'Kho ' + branchName;
    const warning = 'Phiếu mô phỏng chỉ lưu trên trình duyệt. Gửi duyệt không làm thay đổi tồn kho.';
    const labels = {waiting:'Chờ duyệt', approved:'Đã duyệt', cancelled:'Đã hủy', rejected:'Bị từ chối', draft:'Nháp'};
    function state(doc) {
        return {'Chờ duyệt':'waiting','Đã Duyệt':'approved','Đã Hủy':'cancelled',
            'Bị từ chối':'rejected','Nháp':'draft'}[StaffDemo.stocktakeStatus(doc)];
    }
    const badge = doc => `<span class="badge ${state(doc)}">${labels[state(doc)]}</span>`;
    const stamp = doc => doc.createdAt || doc.date.split('/').reverse().join('-');
    const author = doc => doc.creatorName || (doc.createdBy === 'PREVIEW-NV' ? name : doc.createdBy);
    function screen(html, showWarning = false) {
        root.innerHTML = `<section class="stocktake">${html}${showWarning ? `<p class="notice">${warning}</p>` : ''}</section>`;
        const heading = find('h2');
        if (heading) heading.tabIndex = -1;
        (heading || find('#new-count')).focus();
    }
    function list() {
        screen(`<div class="bar">
            <button id="new-count">Lập phiếu kiểm kê</button></div>
            <div class="fields">
                <label>Mã phiếu<input type="search" placeholder="Tìm mã phiếu"></label>
                <label>Từ ngày<input type="date" id="since"></label>
                <label>Đến ngày<input type="date" id="until"></label>
                <label>Trạng thái<select><option value="">Tất cả</option>
                ${Object.entries(labels).map(([key,value])=>`<option value="${key}">${value}</option>`).join('')}</select></label>
            </div>
            <div class="stock-scroll"><table><thead><tr><th>Mã phiếu kiểm kê</th><th>Ngày lập</th><th>Nhân viên lập</th><th>Tổng SKU</th>
            <th>SKU chênh lệch</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody></tbody></table></div>
            <p id="empty">Không có phiếu kiểm kê.</p>`);
        const priority = doc => ({rank:P.tableRank(labels[state(doc)]),due:stamp(doc)});
        const sortedDocs = () => [...docs].sort((a,b)=>P.compareTasks(priority(a),priority(b)));
        function filter(keepScroll = false) {
            const q = find('input').value.trim().toUpperCase(), status = find('select').value;
            const start = find('#since').value, end = find('#until').value;
            const rows = sortedDocs().filter(doc => doc.id.toUpperCase().includes(q) && (!status || status===state(doc))
                && (!start || stamp(doc)>=start) && (!end || stamp(doc).slice(0,10)<=end));
            const listScroll = find('.stock-scroll');
            const scrollTop = keepScroll ? listScroll.scrollTop : 0;
            find('tbody').innerHTML = rows.map((doc,i)=>`<tr>
                <td data-label="Mã phiếu">${P.tableCode(doc.id)}</td><td data-label="Ngày lập">${P.tableTime(stamp(doc))}</td>
                <td data-label="Người lập">${esc(author(doc))}</td><td data-label="Tổng SKU">${doc.lines.length}</td>
                <td data-label="SKU lệch">${doc.lines.filter(l=>Number(l.variance)!==0).length}</td>
                <td data-label="Trạng thái">${P.tableBadge(labels[state(doc)])}</td><td><button class="light" data-index="${i}">Xem chi tiết</button></td></tr>`).join('');
            listScroll.scrollTop = scrollTop;
            find('#empty').hidden = !!rows.length;
            find('tbody').onclick = e => {
                if (e.target.matches('[data-index]')) detail(rows[e.target.dataset.index], () => filter(true));
            };
        }
        find('.fields').oninput = () => filter();
        find('#new-count').onclick = create;
        filter();
    }

    function metadata(doc, detail = false) {
        const entries = [['Mã phiếu',doc.id],['Chi nhánh',branchName],['Kho',doc.warehouse || warehouse],
            ['Nhân viên lập',author(doc)],['Ngày kiểm kê',doc.countDate || doc.date]];
        if (doc.status) entries.push(['Ngày lập',doc.date],['Người duyệt',doc.approvedBy || doc.Ma_NV_Duyet],
            ['Thời gian duyệt',doc.approvedAt || doc.Ngay_Chot],['Ghi chú',doc.note || doc.title],
            ['Lý do hủy hoặc từ chối',doc.cancelReason || doc.rejectReason || doc.reason]);
        if (detail) return ChiTiet.fields([...entries, ['Trạng thái',labels[state(doc)]]]);
        return `<dl class="fields">${entries.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v || '—')}</dd></div>`).join('')}</dl>`;
    }
    function difference(n) {
        if (n == null) return '—';
        if (!n) return 'Khớp tồn · 0';
        return n<0 ? `<b class="minus">Thiếu hàng ${n}</b>` : `<b class="plus">Thừa hàng +${n}</b>`;
    }
    function table(lines, edit=false) {
        return `<div class="stock-scroll"><table><thead><tr><th>SKU · Sản phẩm</th><th>Đơn vị</th><th>Tồn hệ thống</th>
            <th>Đếm thực tế</th><th>Chênh lệch</th><th>Lý do / Ghi chú</th>${edit?'<th></th>':''}</tr></thead>
            <tbody>${lines.map((l,i)=>`<tr data-line="${i}">
            <td data-label="Sản phẩm">${l.image?`<img src="${esc(l.image)}" alt="">`:''}<strong>${esc(l.sku)}</strong><br>${esc(l.product)}</td>
            <td data-label="Đơn vị">${esc(l.unit)}</td><td data-label="Tồn hệ thống">${esc(l.expected)}</td>
            <td data-label="Đếm thực tế">${edit?`<input class="actual" aria-label="Số đếm ${esc(l.sku)}" inputmode="${l.fraction?'decimal':'numeric'}" value="${esc(l.raw)}" required><small></small>`:esc(l.actual ?? l.quantity)}</td>
            <td data-label="Chênh lệch" class="delta">${difference(l.variance)}</td>
            <td data-label="Ghi chú">${edit?`<input class="reason" aria-label="Lý do ${esc(l.sku)}" value="${esc(l.reason)}"><small></small>`:esc(l.reason || l.note)}</td>
            ${edit?'<td><button type="button" class="remove light">Bỏ</button></td>':''}</tr>`).join('')}</tbody></table></div>`;
    }
    function detail(doc, refreshList) {
        const canSend = state(doc) === 'draft' && doc.lines.length > 0;
        const dialog = ChiTiet.open(root, 'Chi tiết phiếu kiểm kê', `<div class="stocktake">
            ${metadata(doc,true)}${table(doc.lines)}
            <div class="bar">
                <button type="button" class="light" data-count-close>${canSend ? 'Hủy' : 'Đóng'}</button>
                ${canSend ? '<button type="button" data-count-send>Gửi duyệt</button>' : ''}
            </div>
        </div>`);
        dialog.querySelector('[data-count-close]').onclick = () => dialog.close();
        if (!canSend) return;
        dialog.querySelector('[data-count-send]').onclick = () => {
            if (doc.lines.some(l => !inventory.some(x => x.id === l.sku &&
                x.physical === l.expected && Number.isFinite(l.actual) && l.actual >= x.reserved))) {
                return notify('Tồn kho hoặc số đếm không còn hợp lệ. Vui lòng kiểm kê lại.');
            }
            if (!confirm('Gửi phiếu kiểm kê cho quản lý chi nhánh? ' + warning)) return;
            const next = {...doc, status:'Chờ duyệt', submittedAt:StaffDemo.now()};
            const result = submit(next, true);
            if (result !== 'saved') return notify(result === 'conflict' ?
                'Phiếu đã thay đổi. Vui lòng tải lại.' : 'Không thể gửi phiếu.');
            Object.assign(doc, next);
            dialog.close();
            refreshList();
            find('input[type=search]').focus({preventScroll:true});
        };
    }

    function create() {
        if (!inventory.length || !branch || !employee) return notify('Thiếu thông tin nhân viên hoặc kho chưa có SKU.');
        const doc = {id:'KK-'+Date.now(), branch, warehouse, createdBy:employee, creatorName:name,
            countDate:dateVN(StaffDemo.today()), type:'Phiếu kiểm kê'};
        // Đơn vị tạm cho các SKU mẫu chưa có Don_Vi_Tinh.
        const catalog = new Map(inventory.map(x=>{
            const unit = x.unit || ({'SKU-045':'Cái','SKU-046':'Chai'}[x.id] || 'Gói');
            return [x.id, {sku:x.id, product:x.title, image:x.image, unit, expected:x.physical,
                reserved:x.reserved, fraction:x.allowFraction ?? /^(kg|g|l|ml|lít)$/i.test(unit),
                raw:'', reason:''}];
        }));
        const selected = new Set(catalog.keys());
        screen(`<h2>Lập phiếu kiểm kê</h2>${metadata(doc)}
            <form id="count-form" novalidate>
            <label>Ghi chú<input id="memo"></label>
            <div class="fields"><label>Phạm vi<select><option value="all">Toàn bộ kho</option>
            <option value="some">Chọn một số SKU</option></select></label>
            <label>Tìm sản phẩm<input type="search" placeholder="Mã SKU hoặc tên sản phẩm"></label></div>
            <div id="choices"></div><div id="lines"></div><div id="totals" class="fields"></div>
            <p class="minus" id="count-conflict" hidden>Dữ liệu đã thay đổi. Tải lại và đối chiếu trước khi lập lại phiếu.</p>
            <p class="minus" role="alert" id="issue"></p>
            <div class="bar"><button type="button" class="light" id="cancel">Hủy</button><button class="light" value="draft">Lưu nháp</button><button>Lưu và gửi duyệt</button></div>
            </form>`, true);
        const form=find('form'), search=find('[type=search]'), mode=find('select'), issue=find('#issue');
        const lines=()=>Array.from(selected,sku=>catalog.get(sku));
        function choices() {
            const q=search.value.trim().toLowerCase().replaceAll('-','');
            const matches=l=>(l.sku+' '+l.product).toLowerCase().replaceAll('-','').includes(q);
            const items=lines();
            root.querySelectorAll('[data-line]').forEach(row=>row.hidden=!matches(items[row.dataset.line]));
            const options=[...catalog.values()].filter(l=>!selected.has(l.sku) && matches(l));
            find('#choices').innerHTML=options.map(l=>`<button type="button" class="light" data-add="${esc(l.sku)}">+ ${esc(l.sku)} · ${esc(l.product)}</button>`).join('')
                || (items.some(matches)?'':'Không tìm thấy sản phẩm.');
        }
        function totals() {
            const items=lines(), done=items.filter(l=>l.actual!=null);
            const counts={'Tổng SKU':items.length,'Đã nhập':done.length,'Chưa kiểm kê':items.length-done.length,
                'Khớp tồn':done.filter(l=>!l.variance).length,'Thiếu hàng':done.filter(l=>l.variance<0).length,
                'Thừa hàng':done.filter(l=>l.variance>0).length};
            find('#totals').innerHTML=Object.entries(counts).map(([k,v])=>`<span>${k} <strong>${v}</strong></span>`).join('');
        }
        function validate(row,l,strict) {
            const count=row.querySelector('.actual'), reason=row.querySelector('.reason');
            l.raw=count.value;
            l.reason=reason.value;
            const format=l.fraction ? /^\d{1,13}([.,]\d{1,3})?$/ : /^\d{1,13}$/;
            l.actual=format.test(l.raw)?Number(l.raw.replace(',','.')):null;
            l.variance=l.actual==null?null:Number((l.actual-l.expected).toFixed(3));
            row.querySelector('.delta').innerHTML=difference(l.variance);
            const error=!l.raw?'Nhập số đếm.':l.fraction?'Nhập số không âm, tối đa 3 chữ số lẻ.':'Nhập số nguyên không âm.';
            count.nextElementSibling.textContent=l.actual==null && (strict || l.raw)?error:
                l.actual!=null && l.actual<l.reserved?'Thấp hơn lượng giữ chỗ. Cần đối chiếu.':'';
            reason.nextElementSibling.textContent=l.variance && !l.reason.trim()?'Cần lý do chênh lệch.':'';
            count.setAttribute('aria-invalid',l.actual==null && !!(strict || l.raw));
            reason.setAttribute('aria-invalid',!!reason.nextElementSibling.textContent);
        }
        function draw() {
            issue.textContent='';
            const items=lines();
            find('#lines').innerHTML=items.length?table(items,true):'<p>Chọn SKU để bắt đầu kiểm kê.</p>';
            root.querySelectorAll('[data-line]').forEach((row,i)=>validate(row,items[i],false));
            choices();
            totals();
        }
        mode.onchange=()=>{
            selected.clear();
            if(mode.value==='all') catalog.forEach(l=>selected.add(l.sku));
            search.value='';
            draw();
        };
        search.oninput=choices;
        find('#choices').onclick=e=>{
            if(catalog.has(e.target.dataset.add)){
                selected.add(e.target.dataset.add);
                search.value='';
                draw();
            }
        };
        find('#lines').onclick=e=>{
            if(!e.target.matches('.remove')) return;
            selected.delete(lines()[e.target.closest('tr').dataset.line].sku);
            mode.value='some';
            draw();
        };
        find('#lines').oninput=e=>{
            const row=e.target.closest('tr');
            validate(row,lines()[row.dataset.line],false);
            totals();
        };
        find('#cancel').onclick=()=>{
            if(!find('#count-conflict').hidden) location.reload();
            else list();
        };
        form.onsubmit=e=>{
            e.preventDefault();
            if(!find('#count-conflict').hidden) return find('#count-conflict').scrollIntoView();
            if(!selected.size) return issue.textContent='Cần chọn ít nhất một SKU.';
            search.value='';
            choices();
            const items=lines();
            root.querySelectorAll('[data-line]').forEach((row,i)=>validate(row,items[i],true));
            const invalid=find('[aria-invalid=true]');
            if(invalid) return invalid.focus();
            const draft=e.submitter?.value==='draft';
            if(!draft && !confirm('Gửi phiếu kiểm kê '+items.length+' SKU cho quản lý chi nhánh? '+warning)) return;
            const linesToSave=items.map(({raw,fraction,...l})=>({...l,reason:l.reason.trim(),quantity:l.actual}));
            const createdAt=StaffDemo.now();
            Object.assign(doc,{date:dateVN(StaffDemo.today()), createdAt, submittedAt:draft ? null : createdAt,
                title:'Kiểm kê '+items.length+' SKU',note:find('#memo').value.trim(),
                status:draft ? 'Nháp' : 'Chờ duyệt',lines:linesToSave,items:items.length});
            const result=submit(doc);
            if(result==='error') return issue.textContent='Không thể lưu phiếu. Kiểm tra dung lượng trình duyệt rồi thử lại.';
            if(result==='conflict'){
                find('#count-conflict').hidden=false;
                return;
            }
            docs.unshift(doc);
            list();
            notify(draft ? 'Đã lưu nháp.' : 'Đã lưu phiếu mô phỏng chờ duyệt. Tồn kho không đổi.');
        };
        draw();
    }
    list();
};
