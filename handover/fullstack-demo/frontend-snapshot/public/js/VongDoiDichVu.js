'use strict';
(() => {
    const root = document.getElementById('service-workspace');
    if (!root) return;
    const role = source.role, care = role === 'VT03', manage = ['VT02', 'VT05'].includes(role);
    const roomPage=['care-rooms','branch-rooms','system-rooms'].includes(P.page)||(P.page==='le-tan-lich-dat'&&new URLSearchParams(location.search).get('tab')==='rooms');
    let selected = new URLSearchParams(location.search).get('id') || '', sequence = 0, busy = false;
    const params=new URLSearchParams(location.search);
    // Tổng quan quản lý tự tải công việc và báo cáo. Giữ menu và liên kết chi tiết.
    if (!selected && document.getElementById('sales-overview')) {
        root.hidden = true;
        root.replaceChildren();
        return;
    }
    const reception=role==='VT02';
    if(reception && P.page==='le-tan-phan-cong'){
        location.replace(P.url('le-tan-lich-dat',{nhom:params.get('nhom')==='da-phan-cong'?'da-phan-cong':'cho-phan-cong',...(selected?{id:selected}:{})}));
        return;
    }
    const paymentPage=P.page==='le-tan-thanh-toan';
    const filters = {q:'',trang_thai:'',nhom:params.get('nhom')??'',viec:params.get('viec')||'',loai:(P.page==='care-services'||params.get('view')==='services')?'spa':(P.page==='care-stays'||params.get('view')==='stays')?'luu-tru':'',tu_ngay:'',den_ngay:'',ngay:paymentPage?'giao-dich':care?'':'dich-vu'};
    const defaults={...filters,loai:'',nhom:'',viec:''};
    const mode=r=>({spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Lưu trú & Grooming'})[r.Hinh_Thuc]||'Dịch vụ';
    const badge=s=>`<span class="service-badge" data-status="${esc(s)}">${esc(s)}</span>`;
    const code=id=>P.serviceCode(id)+` <button class="link" type="button" title="Sao chép mã lịch" aria-label="Sao chép mã lịch" data-copy-code="${esc(id)}">⧉</button>`;
    const request = (action, body) => P.api('api/dich-vu-dat-lich.php?' + new URLSearchParams({action, ...(body && !['danh-sach','chi-tiet','tong-quan','nhan-vien','phong'].includes(action) ? {} : body)}), body && !['danh-sach','chi-tiet','tong-quan','nhan-vien','phong'].includes(action) ? {method:'POST', body} : {});
    const button = (action, label, ct = '') => `<button class="btn secondary" type="button" data-service-action="${action}" data-ct="${esc(ct)}" ${busy ? 'disabled' : ''}>${esc(label)}</button>`;
    const date = v => P.serviceTime(v);
    const amount = v => `<span class="service-amount">${esc(money(Number(v||0)))}</span>`;
    const panel = (title, content) => `<section class="panel"><h2>${esc(title)}</h2>${content || '<p>Chưa có dữ liệu.</p>'}</section>`;
    const dashboard=['le-tan-tong-quan','care-dashboard','branch-dashboard','system-dashboard'].includes(P.page);
    const loadWeek = care && dashboard ? createCareWeek(root, request) : null;
    const today=P.date();
    const tableRows=rows=>rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
    const table=(heads,rows,empty='Chưa có dữ liệu phù hợp.',allowEmpty=false)=>rows.length||allowEmpty?
        `<div class="service-table-wrap"><table class="service-table"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${tableRows(rows)}</tbody></table></div>`:
        `<p class="service-empty">${esc(empty)}</p>`;
    const option=(v,t,selected)=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(t)}</option>`;
    const options=(labels,selected)=>Object.entries(labels).map(([v,t])=>option(v,t,selected)).join('');
    const roomName=r=>esc((r.Ten_Phong||r.Ma_Phong).replace(/^Booking demo CN\d+ /,''));
    const petNames=rows=>rows.map(p=>esc(p.Ten_TC)).join(', ');
    const customerName=r=>esc(r.Khach_Hang?.Ho_Ten||'—');
    const bookingPets=r=>petNames(r.Thu_Cung||[])||'—';
    const status=r=>r.Trang_Thai==='Chờ Duyệt'?({DANG_GIU:'Chờ đặt cọc',DA_DAT_COC:'Chờ xác nhận',HET_HAN:'Hết hạn giữ chỗ'})[r.Trang_Thai_Giu]||r.Trang_Thai:P.bookingStage(r);
    const closed=r=>P.bookingPaymentClosed(r.Trang_Thai,r.Trang_Thai_Giu);
    const paymentStatus=r=>Number(r.Can_Doi_Soat)?'Cần đối soát':closed(r)?'Không thu thêm':
        r.Hoa_Don?.Trang_Thai==='Đã Phát Hành'?(Number(r.Chi_Phi.Con_Lai)>0?'Chờ thanh toán':'Đã thanh toán đủ'):'Chưa đến kỳ thu';
    const workload=n=>`${esc(n.Ho_Ten)} — ${n.Viec_Hom_Nay} việc hôm nay — ${n.Phong_Mo} phòng`;
    function assignment(d,staff){
        if(!manage||!['Đã Xác Nhận','Đang Thực Hiện'].includes(d.Dat_Lich.Trang_Thai))return '';
        // nhan-vien is scoped by ma_dl on the server. Some DTOs omit Ma_CN.
        if(reception){
            const branch=source.admin.branchCode;
            staff=staff.filter(n=>branch&&branch===d.Dat_Lich.Ma_CN&&(!n.Ma_CN||n.Ma_CN===branch));
        }
        const load=new Map(staff.map(n=>[n.Ma_NV,Number(n.Viec_Hom_Nay)+Number(n.Grooming_Mo)+Number(n.Phong_Mo)+Number(n.So_Thu)]));
        const planned=[];
        function picker(row,prev){
            const ct=row.Ma_CT_DV||row.Ma_CT_DP,was=prev?.Ma_NV_Thuc_Hien||'';
            const noCapacity=row.Ma_CT_DV&&staff.length&&!staff[0].Cong_Suat_Grooming;
            const candidates=noCapacity?[]:staff.filter(n=>!n.Trung_Gio.includes(ct)).sort((a,b)=>load.get(a.Ma_NV)-load.get(b.Ma_NV));
            const available=candidates.filter(n=>!row.Ma_CT_DV||!planned.some(x=>x.id===n.Ma_NV&&x.from<row.Ket_Thuc_Du_Kien&&x.to>row.Bat_Dau_Du_Kien));
            const pick=available.find(n=>n.Ma_NV===was)||available[0];
            if(pick){
                const id=pick.Ma_NV;
                if(id!==was)load.set(id,load.get(id)+1+(row.Thu_Cung?.length||0));
                if(row.Ma_CT_DV)planned.push({id,from:row.Bat_Dau_Du_Kien,to:row.Ket_Thuc_Du_Kien});
            }
            const why=noCapacity?'Chi nhánh không đủ nhân sự Grooming.':!pick?(staff.length?'Trùng giờ Grooming, cần điều chỉnh phân công.':'Không có nhân viên chăm sóc đang hoạt động.'):
                was===pick.Ma_NV?'Đang phụ trách':row.Ma_CT_DV?'Trống khung giờ, ưu tiên ít việc':'Cân đối số phòng và thú đang chăm sóc';
            const current=reception?`<small>${esc(prev?.Ho_Ten||'Chưa giao')} · ${esc(prev?.Trang_Thai||row.Trang_Thai)}</small>`:'';
            return `${current}<select aria-label="Nhân viên phụ trách" required data-from="${esc(row.Bat_Dau_Du_Kien||'')}" data-to="${esc(row.Ket_Thuc_Du_Kien||'')}" data-job="${esc(ct)}" data-type="${row.Ma_CT_DV?'spa':'luu-tru'}" data-before="${esc(was)}" data-pick="${esc(pick?.Ma_NV||'')}">
                ${pick?'':'<option value="">Chưa có đề xuất</option>'}${candidates.map(n=>option(n.Ma_NV,workload(n),pick?.Ma_NV)).join('')}</select><small data-why="${esc(why)}">${esc(why)}</small>`;
        }
        const groom=d.Chi_Tiet.filter(s=>s.Trang_Thai==='Đã Giữ Chỗ').map(s=>[
            esc(s.Ten_TC),esc(s.Ten_DV),P.tableTime(s.Bat_Dau_Du_Kien),P.tableTime(s.Ket_Thuc_Du_Kien),
            picker(s,d.Phan_Cong.find(p=>p.Ma_CT_DV===s.Ma_CT_DV)),`<button class="link" type="button" data-pick-reset>Đặt lại</button>`
        ]);
        const rooms=d.Phong.filter(r=>['Đã Giữ Chỗ','Đang Lưu Trú'].includes(r.Trang_Thai)).map(r=>[
            roomName(r),petNames(r.Thu_Cung),P.tableTime(r.Nhan_Phong_Du_Kien),P.tableTime(r.Tra_Phong_Du_Kien),
            picker(r,d.Phan_Cong_Luu_Tru.find(p=>p.Ma_CT_DP===r.Ma_CT_DP))
        ]);
        if(!groom.length&&!rooms.length)return '';
        return `<form id="assignment-form" class="panel">
          ${groom.length?'<h2>Phân công Grooming</h2>'+table(['Thú cưng','Dịch vụ','Bắt đầu','Kết thúc','Nhân viên đề xuất','Thao tác'],groom):''}
          ${rooms.length?'<h2>Phân công lưu trú</h2>'+table(['Phòng','Thú cưng','Nhận phòng','Trả phòng','Nhân viên phụ trách'],rooms):''}
          <button class="btn">Xác nhận toàn bộ phân công</button></form>`;
    }
    function journal(r){
        return `<form class="service-filter" data-service-form="ghi-nhat-ky" data-ct="${esc(r.Ma_CT_DP)}">
            <label>Thú cưng<select name="ma_tc" required>${r.Thu_Cung.map(p=>option(p.Ma_TC,p.Ten_TC)).join('')}</select></label>
            <label>Hoạt động<select name="loai_hoat_dong" required><option value="">Chọn hoạt động</option>${['Ăn Uống','Vệ Sinh','Vận Động','Nghỉ Ngơi','Sức Khỏe','Khác'].map(v=>option(v,v)).join('')}</select></label>
            <label>Đánh giá nhanh<select name="rating" required><option value="">Chọn đánh giá</option>${['Tốt','Bình thường','Ổn định','Cần theo dõi'].map(v=>option(v,v)).join('')}</select></label>
            <label>Ghi chú thêm<input name="note" maxlength="1950" placeholder="Không bắt buộc"></label><button class="btn">Lưu nhật ký</button></form>`;
    }
    let drawer = null, detailVersion = 0, changed = false;
    function openBooking(id) {
        selected = id;
        drawer = ChiTiet.open(root, paymentPage ? 'Chi tiết thanh toán' : 'Chi tiết lịch đặt', '');
        drawer.oncancel = event => { if (busy) event.preventDefault(); };
        drawer.onclose = () => {
            drawer = null;
            selected = '';
            if (changed) { changed = false; void load(); }
        };
        void load();
    }
    function detail(d,staff,contact){
        const h=d.Dat_Lich,now=d.Gio_Server,active=h.Trang_Thai==='Đang Thực Hiện';
        const done=[...d.Chi_Tiet,...d.Phong].every(x=>['Hoàn Thành','Đã Hủy'].includes(x.Trang_Thai));
        const stage=paymentPage?paymentStatus({...h,Chi_Phi:d.Chi_Phi,Hoa_Don:d.Hoa_Don,Trang_Thai_Giu:d.Trang_Thai_Giu,Can_Doi_Soat:d.Thanh_Toan.some(t=>['Chưa Rõ','Thanh Toán Muộn'].includes(t.Trang_Thai))}):P.bookingStage({...h,Dang_Luu_Tru:d.Phong.some(r=>r.Trang_Thai==='Đang Lưu Trú'),Dang_Grooming:d.Chi_Tiet.some(s=>s.Trang_Thai==='Đang Thực Hiện'),Da_Xong:done,Hoa_Don:d.Hoa_Don,Chi_Phi:d.Chi_Phi,So_Phan_Cong:d.Phan_Cong.length+d.Phan_Cong_Luu_Tru.length,Can_Phan_Cong:d.Phan_Cong.length+d.Phan_Cong_Luu_Tru.length<d.Chi_Tiet.length+d.Phong.length});
        const invalid=[...d.Phan_Cong,...d.Phan_Cong_Luu_Tru].some(p=>Number(p.Can_Phan_Cong_Lai));
        let controls=invalid&&manage?'<span role="alert">Người phụ trách không còn đủ điều kiện. Kiểm tra lại phân công.</span>':'';
        if(manage){
            if(!paymentPage&&h.Trang_Thai==='Chờ Duyệt'&&d.Trang_Thai_Giu==='DA_DAT_COC')controls+=button('xac-nhan-lich','Xác nhận lịch đủ cọc');
            if(h.Trang_Thai==='Đã Xác Nhận'&&!paymentPage){
                const ready=d.Phong.length?d.Phong.every(r=>now>=r.Nhan_Phong_Du_Kien&&now<r.Tra_Phong_Du_Kien):
                    d.Chi_Tiet.map(s=>s.Bat_Dau_Du_Kien).sort()[0]?.slice(0,10)===now.slice(0,10);
                controls+=ready?button('check-in','Tiếp nhận thú cưng'):'<small>Ngoài thời gian tiếp nhận. Kiểm tra lịch dự kiến.</small>';
            }
            if(active&&done&&!d.Hoa_Don&&!d.Phu_Thu.some(x=>x.Trang_Thai==='Chờ Xác Nhận'))controls+=button('lap-hoa-don','Lập hóa đơn');
            if(active&&d.Hoa_Don?.Trang_Thai==='Đã Phát Hành')controls+=Number(d.Chi_Phi.Con_Lai)>0?button('thanh-toan-con-lai-thu','Thu tiền còn lại (thử)'):button('ban-giao','Bàn giao thú cưng');
        }
        const plan=paymentPage||(!reception&&!invalid&&active&&d.Phan_Cong.length===d.Chi_Tiet.length&&d.Phan_Cong_Luu_Tru.length===d.Phong.length)?'':assignment(d,staff);
        const services=d.Chi_Tiet.filter(s=>!plan||s.Trang_Thai!=='Đã Giữ Chỗ').map(s=>{
            const pc=d.Phan_Cong.find(p=>p.Ma_CT_DV===s.Ma_CT_DV);
            let action='';
            if(care&&active){
                if(s.Trang_Thai==='Đã Giữ Chỗ')action=now<s.Bat_Dau_Du_Kien?'Chưa đến giờ':now>=s.Ket_Thuc_Du_Kien?'Đã quá giờ hẹn':button('bat-dau-grooming','Bắt đầu',s.Ma_CT_DV);
                if(s.Trang_Thai==='Đang Thực Hiện')action=button('hoan-thanh-grooming','Hoàn thành Grooming',s.Ma_CT_DV);
            }
            const supplies=care?`<details><summary>Vật tư</summary>${s.Dinh_Muc?.length?s.Dinh_Muc.map(m=>`<p>${esc(m.Ten_SP)} · ${esc(m.Luong_Tieu_Hao)} ${esc(m.Ghi_Chu||'')}</p>`).join(''):'Chưa có định mức theo dịch vụ, loài và cân nặng.'}</details>`:'';
            return [esc(s.Ten_TC),esc(s.Ten_DV)+supplies,P.tableTime(s.Bat_Dau_Du_Kien),P.tableTime(s.Ket_Thuc_Du_Kien),P.tableTime(pc?.Bat_Dau_Thuc_Te),P.tableTime(pc?.Ket_Thuc_Thuc_Te),P.tableBadge(pc?.Trang_Thai||s.Trang_Thai),action||esc(pc?.Ho_Ten||'—')];
        });
        const rooms=d.Phong.map(r=>{
            const pc=d.Phan_Cong_Luu_Tru.find(p=>p.Ma_CT_DP===r.Ma_CT_DP);
            if(plan&&(r.Trang_Thai==='Đã Giữ Chỗ'))return '';
            const staying=active&&r.Trang_Thai==='Đang Lưu Trú'&&r.Nhan_Phong_Thuc_Te&&now>=r.Nhan_Phong_Thuc_Te&&!r.Tra_Phong_Thuc_Te;
            const checkout=manage&&staying&&pc?(now>=r.Tra_Phong_Du_Kien?button('hoan-thanh-luu-tru','Trả phòng',r.Ma_CT_DP):'Chưa đến giờ trả'):'';
            return panel(roomName(r)+' · '+r.Ten_Loai_Phong,`<div class="service-row"><b>${petNames(r.Thu_Cung)}</b>${badge(r.Trang_Thai)} ${esc(pc?.Ho_Ten||'')} ${checkout}</div>
                <p>Dự kiến ${date(r.Nhan_Phong_Du_Kien)} → ${date(r.Tra_Phong_Du_Kien)} · ${P.serviceDuration(r.Nhan_Phong_Du_Kien,r.Tra_Phong_Du_Kien)}</p>
                ${r.Nhan_Phong_Thuc_Te?`<p>Thực tế ${date(r.Nhan_Phong_Thuc_Te)} → ${date(r.Tra_Phong_Thuc_Te)}</p>`:''}${care&&staying?journal(r):''}`);
        }).join('');
        const logs=d.Nhat_Ky.map(j=>`<article class="care-log"><time>${date(j.Thoi_Diem)}</time> · <b>${esc(j.Ten_TC)} · ${esc(j.Loai_Hoat_Dong)}</b><p>${esc(j.Noi_Dung)}</p></article>`).join('');
        const pets=(d.Ho_So_Thu_Cung||[]).map(p=>`<p><b>${esc(p.Ten_TC)}</b> · ${esc([p.Loai,p.Giong,p.Can_Nang_Kg&&p.Can_Nang_Kg+' kg',p.Ghi_Chu_Suc_Khoe].filter(Boolean).join(' · '))}</p>`).join('');
        const charges=d.Chi_Phi?panel('Chi phí và hóa đơn',`<div class="service-money"><div>Tổng sau giảm<b>${amount(d.Chi_Phi.Sau_Giam)}</b></div><div>Đã trả<b>${amount(d.Chi_Phi.Da_Thanh_Toan)}</b></div><div>Còn lại<b>${P.bookingPaymentClosed(h.Trang_Thai,d.Trang_Thai_Giu)?'Không thu thêm':amount(d.Chi_Phi.Con_Lai)}</b></div></div>
            ${d.Hoa_Don?`<details><summary>${P.serviceCode(d.Hoa_Don.Ma_HD)} · ${esc(d.Hoa_Don.Trang_Thai)}</summary>${d.Hoa_Don.Chi_Tiet.map(x=>`<p>${esc(x.Ten_Khoan_Thu)} · ${amount(x.Thanh_Tien)}</p>`).join('')}</details>`:''}`)+
            panel('Lịch sử giao dịch',table(['Thời gian','Giao dịch','Số tiền','Phương thức','Trạng thái'],d.Thanh_Toan.map(t=>[P.tableTime(t.Thoi_Diem_TT||t.Ngay_Tao),esc(t.Loai_GD)+' '+P.tableCode(t.Ma_TT),amount(t.So_Tien),esc(t.Phuong_Thuc_TT)+(t.Cong_Thanh_Toan==='PAWNEST_DEMO'?' · Thử nghiệm':''),badge(t.Trang_Thai)]))):'';
        const canPrint = reception && !closed({...h, Trang_Thai_Giu:d.Trang_Thai_Giu})
            && d.Hoa_Don?.Trang_Thai === 'Đã Phát Hành' && Number(d.Chi_Phi?.Con_Lai) === 0
            && !d.Thanh_Toan.some(t => ['Chưa Rõ', 'Thanh Toán Muộn'].includes(t.Trang_Thai));
        if (canPrint) controls += '<button class="btn secondary" type="button" data-service-invoice>Xem / in hóa đơn</button>';
        const extras=d.Phu_Thu&&(d.Phu_Thu.length||manage&&active&&!d.Hoa_Don)?panel('Phụ thu',d.Phu_Thu.map(p=>`<p>${esc(p.Noi_Dung)} · ${amount(p.So_Tien)} · ${esc(p.Trang_Thai)}</p>`).join('')+(manage&&active&&!d.Hoa_Don?'<form class="service-filter" data-service-form="de-xuat-phu-thu"><label>Nội dung<input name="noi_dung" required maxlength="200"></label><label>Số tiền<input name="so_tien" required type="number" min="1" max="9999999999" step="0.01"></label><button class="btn">Đề xuất cho khách xác nhận</button></form>':'')):'';
        const target=drawer?.querySelector('.ct-content') || root;
        const back=drawer?'':'<button class="btn secondary" data-service-back>← Danh sách</button>';
        const facts=[['Mã lịch',h.Ma_DL],['Trạng thái',stage],['Chi nhánh',h.Ten_CN||h.Ma_CN]];
        if(contact?.Ho_Ten)facts.push(['Khách hàng',contact.Ho_Ten]);
        if(contact?.SDT)facts.push(['Điện thoại',contact.SDT]);
        if(h.Ngay_Tao)facts.push(['Ngày tạo',date(h.Ngay_Tao)]);
        const starts=[...d.Chi_Tiet.map(s=>s.Bat_Dau_Du_Kien),...d.Phong.map(r=>r.Nhan_Phong_Du_Kien)].filter(Boolean).sort();
        const ends=[...d.Chi_Tiet.map(s=>s.Ket_Thuc_Du_Kien),...d.Phong.map(r=>r.Tra_Phong_Du_Kien)].filter(Boolean).sort();
        if(starts.length)facts.push(['Bắt đầu dự kiến',date(starts[0])]);
        if(ends.length)facts.push(['Kết thúc dự kiến',date(ends.at(-1))]);
        target.innerHTML=`${drawer||contact?ChiTiet.fields(facts):''}<div class="service-row">${back}${drawer?'<button type="button" class="link" data-copy-code="'+esc(h.Ma_DL)+'">Sao chép mã lịch</button>':code(h.Ma_DL)+' '+badge(stage)} ${controls}<button class="link" data-service-retry>Làm mới</button></div><p id="service-error" role="alert"></p>
            ${!paymentPage&&h.Ghi_Chu?`<p class="service-note">Ghi chú · ${esc(h.Ghi_Chu)}</p>`:''}
            ${paymentPage?charges:plan+(services.length?panel('Grooming',table(['Thú cưng','Dịch vụ','Bắt đầu','Kết thúc','Bắt đầu thực tế','Kết thúc thực tế','Tiến độ','Phụ trách'],services)):'')+rooms+(pets?panel('Hồ sơ thú cưng',pets):'')+(logs?panel('Nhật ký chăm sóc',logs):'')+charges}${extras}`;
        if (canPrint) target.querySelector('[data-service-invoice]').onclick = () => {
            const invoice = d.Hoa_Don;
            const payments = d.Thanh_Toan.filter(t => t.Trang_Thai === 'Thành Công'
                && ['Đặt Cọc', 'Thanh Toán'].includes(t.Loai_GD));
            HoaDonVanHanh.open({
                id: invoice.Ma_HD,
                branch: h.Ten_CN || h.Ma_CN,
                date: invoice.Ngay_Lap,
                customer: contact?.Ho_Ten,
                booking: h.Ma_DL,
                items: invoice.Chi_Tiet.map(line => ({
                    name: line.Ten_Khoan_Thu,
                    qty: Number(line.So_Luong),
                    price: line.Don_Gia,
                    total: line.Thanh_Tien
                })),
                discount: invoice.Giam_Gia,
                total: invoice.Tong_Tien,
                paid: d.Chi_Phi.Da_Thanh_Toan,
                methods: payments.map(t => t.Phuong_Thuc_TT),
                sample: payments.some(t => t.Cong_Thanh_Toan === 'PAWNEST_DEMO')
            });
        };
        if(drawer)target.querySelectorAll('form').forEach(form=>{
            form.insertAdjacentHTML('beforeend',' <button type="button" class="btn secondary" data-cancel-edit>Hủy</button>');
        });
    }
    const careLabels={'hom-nay':'Hôm nay','sap-toi':'Sắp tới','dang-lam':'Đang làm','da-xong':'Đã xong','qua-han':'Quá hạn'};
    const shiftDay=(day,delta)=>{
        const value=new Date(day+'T00:00:00Z');
        value.setUTCDate(value.getUTCDate()+delta);
        return value.toISOString().slice(0,10);
    };
    let focusDate=today.split('/').reverse().join('-'), week=false;
    async function receptionCalendar(current){
        const monday=shiftDay(focusDate,-((new Date(focusDate).getUTCDay()+6)%7));
        const first=week?monday:focusDate, last=week?shiftDay(first,6):first;
        const items=[];
        for(let index=1;current===sequence;index++){
            const {data}=await request('danh-sach',{ngay:'dich-vu',tu_ngay:first,den_ngay:last,page:index,page_size:100});
            items.push(...data.items);
            if(index>=data.pagination.total_pages)break;
        }
        const onDay=day=>items.filter(r=>r.Gio_Giao?.slice(0,10)<=day&&r.Gio_Nhan?.slice(0,10)>=day);
        const control=(key,label,active)=>`<button type="button" data-calendar="${key}" aria-pressed="${active}">${label}</button>`;
        const days=week?`<nav class="service-tabs" aria-label="Ngày trong tuần">${Array.from({length:7},(_,i)=>{
            const day=shiftDay(first,i);
            return control(day,`${i===6?'CN':'T'+(i+2)} · ${day.slice(8)}/${day.slice(5,7)}`,day===focusDate);
        }).join('')}</nav>`:'';
        const controls=`<div class="service-row">
            <div class="service-tabs">${control('day','Ngày',!week)}${control('week','Tuần',week)}</div>
            <button class="btn secondary" data-calendar="prev" aria-label="Kỳ trước">‹</button>
            <input type="date" aria-label="Ngày xem lịch" data-calendar-date value="${focusDate}">
            <button class="btn secondary" data-calendar="next" aria-label="Kỳ sau">›</button>
        </div>`;
        const now=new Date(Date.now()+7*3600000).toISOString().slice(0,19).replace('T',' ');
        const rows=onDay(focusDate).map(r=>bookingTask(r,now))
            .sort(P.compareTasks)
            .map(({row:r,stage,rank})=>[
                P.tableTime(r.Gio_Giao),P.tableTime(r.Gio_Nhan),customerName(r),bookingPets(r),
                esc(mode(r)),P.tableBadge(stage,rank),bookingLink(r.Ma_DL)
            ]);
        const schedule=table(['Bắt đầu','Kết thúc','Khách hàng','Thú cưng','Dịch vụ','Tiến độ','Thao tác'],rows,'Không có lịch trong ngày này.');
        return controls+days+schedule;
    }
    function calendarPanel(summary,content){
        return `<section class="panel reception-calendar">
            <div class="calendar-heading"><h2>Lịch làm việc</h2>${overview(summary)}</div>
            ${content}</section>`;
    }
    function overview(summary){
        const url=key=>care?P.url('care-assignments',{viec:key}):P.url(role==='VT02'?(key==='cho-thanh-toan'?'le-tan-thanh-toan':'le-tan-lich-dat'):role==='VT05'?'branch-bookings':'system-reports',{nhom:key});
        const tile=(link,label,n)=>reception
            ?`<a href="${esc(link)}">${label}<span>${n??0}</span></a>`
            :`<a class="stat" href="${esc(link)}"><b>${n??0}</b><span>${label}</span></a>`;
        const labels=care?careLabels:{'cho-duyet':'Chờ xác nhận','den-hom-nay':'Thú dự kiến đến hôm nay','cho-phan-cong':'Cần phân công','dang-lam':'Đang thực hiện','tra-hom-nay':'Thú dự kiến trả hôm nay','cho-thanh-toan':'Chờ thanh toán'};
        const links=Object.entries(labels).map(([k,label])=>tile(url(k),label,summary.So_Thu?.[k]??(care?summary.Cong_Viec:summary.Nhom)[k]));
        if(!care){
            links.push(tile(P.url(role==='VT02'?'le-tan-lich-dat':role==='VT05'?'branch-rooms':'system-rooms',{tab:'rooms',status:'clean'}),'Phòng chờ vệ sinh',summary.Phong_Cho_Ve_Sinh));
            links.push(tile(P.url(role==='VT02'?'le-tan-don-hang':role==='VT05'?'branch-orders':'system-orders',{nhom:'dang-xu-ly'}),'Đơn đang xử lý',summary.Don_Dang_Xu_Ly));
        }
        if(reception)return `<details class="calendar-links"><summary>Truy cập nhanh</summary><nav>${links.join('')}</nav></details>`;
        return panel((care?'Công việc của tôi':'Công việc cần xử lý')+' · '+(summary.Ngay_Hom_Nay||today),`<div class="service-stats">${links.join('')}</div>`);
    }
    const bookingLink=(id,label='Chi tiết')=>`<button class="btn secondary" data-service-id="${esc(id)}">${label}</button>`;
    function workTask(row,w,now){
        const stage=w.Trang_Thai==='Đã Giữ Chỗ'?'Đã phân công':w.Trang_Thai;
        const waiting=w.Trang_Thai==='Đã Giữ Chỗ';
        const active=['Đang Thực Hiện','Đang Lưu Trú'].includes(w.Trang_Thai);
        // Bộ lọc quá hạn VT03 dùng giờ kết thúc, kể cả khi chưa bắt đầu.
        let rank=P.tableRank(stage);
        if((waiting||active)&&w.Den&&w.Den<=now)rank=0;
        else if(waiting&&w.Tu<=now)rank=1;
        return {row,w,stage,rank,due:waiting&&rank===3?w.Tu:w.Den};
    }
    function bookingTask(row,now){
        const assigned=row.Trang_Thai==='Đã Xác Nhận';
        const running=row.Trang_Thai==='Đang Thực Hiện';
        const assign=row.Can_Phan_Cong&&(assigned||running);
        let stage=paymentPage?paymentStatus(row):assign?'Cần phân công':status(row);
        const task=assign?'Phân công':stage==='Chờ xác nhận'?'Xác nhận':stage==='Chờ bàn giao'?'Bàn giao':'Chi tiết';
        const due=paymentPage||running||closed(row)||row.Trang_Thai==='Hoàn Thành'
            ?row.Gio_Nhan:stage==='Chờ đặt cọc'&&row.Han_Thanh_Toan||row.Gio_Giao;
        let rank=P.tableRank(stage);
        if(paymentPage){
            if(stage==='Chờ thanh toán'&&due&&due<now)rank=0;
        }else if(closed(row))rank=5;
        else if(row.Trang_Thai==='Hoàn Thành')rank=4;
        else {
            if(assigned&&!assign){
                rank=due&&due<=now?1:3;
                if(rank===1)stage='Chờ tiếp nhận';
            }
            if(due&&due<=now)rank=0;
        }
        return {row,stage,task,rank,due};
    }
    function prepare(items,now){
        return care?items.flatMap(r=>r.Cong_Viec.map(w=>workTask(r,w,now)))
            :items.map(r=>bookingTask(r,now));
    }
    function list(data,rowsOnly=false){
        // Tạo khung trước, BangCuon chèn các dòng từ trang đầu và các trang tiếp theo.
        const rows=rowsOnly?data.items:[];
        const hasRows=!rowsOnly && (data.pagination.total_pages>1 || data.items.some(r=>!care || r.Cong_Viec.length));
        const renderTable=rowsOnly ? (_,cells)=>tableRows(cells)
            : (heads,_,empty)=>table(heads,[],empty,hasRows);
        let body='';
        const ref=r=>`${P.tableCode(r.Ma_DL)}<small>${esc(mode(r))}${role==='VT06'?' · '+esc(r.Ten_CN):''}</small>`;
        if(care)body=renderTable(['Thú cưng','Dịch vụ / phòng','Bắt đầu','Kết thúc','Tiến độ','Thao tác'],
            rows.map(({row:r,w,stage,rank})=>[esc(w.Thu_Cung),esc(w.Ten),P.tableTime(w.Tu),P.tableTime(w.Den),
                P.tableBadge(stage,rank),bookingLink(r.Ma_DL,'Xem việc')]),'Không có công việc trong nhóm này.');
        else if(paymentPage){
            body=renderTable(['Mã lịch','Khách hàng','Thú cưng','Tổng tiền','Đã cọc','Phát sinh','Còn phải thu','Trạng thái','Thao tác'],rows.map(({row:r,stage,rank})=>[
                P.tableCode(r.Ma_DL),customerName(r),bookingPets(r),amount(r.Chi_Phi.Sau_Giam),amount(r.Da_Coc),amount(r.Phu_Thu),closed(r)?'—':amount(r.Chi_Phi.Con_Lai),P.tableBadge(stage,rank),bookingLink(r.Ma_DL)
            ]));
        }else if(reception){
            body=renderTable(['Lịch','Khách hàng','Thú cưng','Bắt đầu','Kết thúc','Tiến độ','Thao tác'],
                rows.map(({row:r,stage,task,rank})=>[
                    ref(r),customerName(r),bookingPets(r),P.tableTime(r.Gio_Giao),P.tableTime(r.Gio_Nhan),
                    P.tableBadge(stage,rank),bookingLink(r.Ma_DL,task)
                ]));
            if(!rowsOnly)body='<div class="reception-bookings">'+body+'</div>';
        }else{
            body=renderTable(['Mã lịch / loại','Khách hàng','Thú cưng','Ngày tạo','Bắt đầu','Kết thúc','Trạng thái','Thao tác'],rows.map(({row:r,stage,rank})=>[
                ref(r),customerName(r),bookingPets(r),P.tableTime(r.Ngay_Tao),P.tableTime(r.Gio_Giao),P.tableTime(r.Gio_Nhan),P.tableBadge(stage,rank),bookingLink(r.Ma_DL)
            ]));
        }
        if(rowsOnly)return body;
        const groups=care?{'':'Tất cả',...careLabels}:
            reception?{'':'Tất cả','cho-duyet':'Chờ xác nhận','den-hom-nay':'Đón hôm nay','cho-phan-cong':'Cần phân công','da-phan-cong':'Đã phân công','dang-thuc-hien':'Đã tiếp nhận','tra-hom-nay':'Trả hôm nay'}:{'':'Tất cả','sap-toi':'Sắp tới','dang-thuc-hien':'Đã tiếp nhận','hoan-thanh':'Đã bàn giao','da-huy':'Đã hủy'};
        const groupField=care?'viec':'nhom';
        const filter=`<form id="service-filter" class="panel service-filter${paymentPage?' service-payment-filter':''}">
            <input name="q" aria-label="Tìm lịch" placeholder="${care?'Mã lịch, tên thú':'Mã lịch, khách hàng, thú cưng'}" maxlength="100" value="${esc(filters.q)}">
            ${paymentPage?`<label>Trạng thái thanh toán<select name="nhom">${options({'':'Tất cả','cho-thanh-toan':'Chờ thanh toán','da-thu':'Đã thanh toán đủ','doi-soat':'Cần đối soát'},filters.nhom)}</select></label>`:''}
            ${paymentPage?'':`<label>${care?'Trạng thái công việc':'Nhóm lịch'}<select name="${groupField}">${options(groups,filters[groupField])}</select></label>`}
            ${paymentPage?'':`<label>Loại dịch vụ<select name="loai">${options({'':'Tất cả',spa:'Grooming','luu-tru':'Lưu trú',...(care?{}:{'ket-hop':'Kết hợp'})},filters.loai)}</select></label>`}
            ${care||paymentPage?'':`<label>Trạng thái<select name="trang_thai">${options({'':'Tất cả','Chờ Duyệt':'Chờ duyệt','Đã Xác Nhận':'Đã xác nhận','Đang Thực Hiện':'Đã tiếp nhận','Hoàn Thành':'Đã bàn giao','Đã Hủy':'Đã hủy','Từ Chối':'Từ chối'},filters.trang_thai)}</select></label>
            ${paymentPage?'':`<label>Lọc theo<select name="ngay">${options({'dich-vu':'Ngày thực hiện',tao:'Ngày tạo'},filters.ngay)}</select></label>`}`}
            ${care?'':`<label>${paymentPage?'Giao dịch từ':'Từ ngày'}<input type="date" name="tu_ngay" value="${filters.tu_ngay}"></label><label>Đến ngày<input type="date" name="den_ngay" value="${filters.den_ngay}"></label>`}
            <button class="btn">Tìm</button><button type="button" class="btn secondary" data-service-clear>Xóa lọc</button></form>`;
        return filter+body;
    }
    let board=[],roomId='',roomFilter={q:'',type:'',state:care?'clean':params.get('status')||''};
    const states={ready:'Sẵn sàng',soon:'Có lịch sắp tới',occupied:'Đang lưu trú',clean:'Chờ vệ sinh',off:'Bảo trì / ngừng'};
    function roomBoard(){
        const rooms=board.filter(r=>!care||r.state==='clean');
        const visible=rooms.filter(r=>(!roomFilter.type||r.Ten_Loai_Phong===roomFilter.type)&&(!roomFilter.state||r.state===roomFilter.state)&&[r.Ma_Phong,r.Ten_Phong,r.Ten_CN].join(' ').toLowerCase().includes(roomFilter.q.toLowerCase()));
        const types=[...new Set(rooms.map(r=>r.Ten_Loai_Phong))].sort();
        const search=`<form class="panel service-filter" id="room-filter"><input name="q" placeholder="Tìm phòng" aria-label="Tìm phòng" value="${esc(roomFilter.q)}"><select name="type" aria-label="Loại phòng">${option('','Tất cả loại phòng')}${types.map(t=>option(t,t,roomFilter.type)).join('')}</select>${care?'':`<select name="state" aria-label="Trạng thái">${options({'':'Tất cả trạng thái',...states},roomFilter.state)}</select>`}<button class="btn">Tìm</button></form>`;
        const focus=visible.find(r=>r.Ma_Phong===roomId);
        const detail=focus?panel(roomName(focus)+' · '+focus.Ten_Loai_Phong,`<div class="service-row"><span>Hiện tại · ${esc(focus.current?'Đang lưu trú':focus.Trang_Thai)}</span>
            ${focus.state==='clean'&&(manage||care)?`<button class="btn" data-service-room="${esc(focus.Ma_Phong)}">Xác nhận đã vệ sinh</button>`:''}<button class="link" data-open-room="">Đóng</button></div>
            ${table(['Thú cưng','Nhận dự kiến','Trả dự kiến','Phụ trách','Trạng thái','Lịch'],focus.Lich.map(x=>workTask(null,{...x,Tu:x.Nhan_Phong_Du_Kien,Den:x.Tra_Phong_Du_Kien},P.tableNow())).sort(P.compareTasks).map(({w:x,rank})=>[esc(x.Thu_Cung),P.tableTime(x.Nhan_Phong_Du_Kien),P.tableTime(x.Tra_Phong_Du_Kien),esc(x.Ho_Ten||'Chưa giao'),P.tableBadge(x.Trang_Thai,rank),`<a href="${esc(P.url(care?'care-assignments':role==='VT02'?'le-tan-chi-tiet-lich-dat':role==='VT05'?'branch-bookings':'system-reports',{id:x.Ma_DL}))}">${P.tableCode(x.Ma_DL)}</a>`]))}`):'';
        const card=r=>`<button type="button" class="room-card ${r.state}" data-open-room="${esc(r.Ma_Phong)}"><b>${roomName(r)} <small>${esc(r.Ten_Loai_Phong)}</small></b>
            <span>${r.state==='off'?esc(r.Trang_Thai):states[r.state]}</span>
            ${role==='VT06'?`<small>${esc(r.Ten_CN)}</small>`:''}
            ${r.current?`<small>${esc(r.current.Thu_Cung)} · Trả ${date(r.current.Tra_Phong_Du_Kien)}</small><small>${esc(r.current.Ho_Ten||'Chưa giao')}</small>`:r.next?`<small>${r.state==='soon'?'Đang trống · ':''}Nhận ${date(r.next.Nhan_Phong_Du_Kien)}</small>`:''}</button>`;
        return search+'<p id="service-error" role="alert"></p>'+detail+(visible.length?types.map(t=>{
            const group=visible.filter(r=>r.Ten_Loai_Phong===t);
            return group.length?`<section><h2>${esc(t)} · ${group.length}</h2><div class="room-grid">${group.map(card).join('')}</div></section>`:'';
        }).join(''):`<p class="service-empty">${care?'Không có phòng được giao cần vệ sinh.':'Không có phòng phù hợp.'}</p>`);
    }
    function bookingData(id){
        // Chi tiết không trả liên hệ. Dùng danh sách đã phân quyền và chỉ lấy đúng mã lịch.
        const contact=['VT02','VT05','VT06'].includes(role)
            ? request('danh-sach',{q:id,page_size:100})
                .then(({data})=>data.items.find(row=>row.Ma_DL===id)?.Khach_Hang)
                .catch(()=>null)
            : null;
        return Promise.all([request('chi-tiet',{id}),manage&&!paymentPage?request('nhan-vien',{ma_dl:id}):{data:[]},contact]);
    }
    async function load(quiet=false){
        if(drawer) {
            const version=++detailVersion;
            const target=drawer.querySelector('.ct-content');
            target.textContent='Đang tải lịch đặt…';
            try {
                const [{data},staff,contact]=await bookingData(selected);
                if(drawer?.open && version===detailVersion)detail(data,staff.data,contact);
            } catch(error) {
                if(version===detailVersion)target.innerHTML=`<p role="alert">${esc(error.message)}</p><button class="btn" data-service-retry>Thử lại</button>`;
            }
            return;
        }
        if(loadWeek && !selected)return loadWeek(quiet);
        const current=++sequence;
        if(!quiet)root.innerHTML='<p role="status">Đang tải dữ liệu dịch vụ…</p>';
        try{
            if(roomPage){
                const {data}=await request('phong');if(current!==sequence)return;
                board=data.map(r=>{
                    const current=r.Lich.find(x=>x.Trang_Thai==='Đang Lưu Trú'&&x.Nhan_Phong_Thuc_Te&&!x.Tra_Phong_Thuc_Te);
                    const next=r.Lich.find(x=>x.Trang_Thai==='Đã Giữ Chỗ'&&Number(x.Sap_Toi));
                    const state=current?'occupied':r.Trang_Thai==='Đang Vệ Sinh'?'clean':r.Trang_Thai!=='Sẵn Sàng'?'off':next?'soon':'ready';
                    return {...r,current,next,state};
                });
                root.innerHTML=roomBoard();
            }else if(selected){
                const [{data},staff,contact]=await bookingData(selected);
                if(current===sequence)detail(data,staff.data,contact);
            }else if(dashboard){
                const [{data},calendar]=await Promise.all([request('tong-quan'),reception?receptionCalendar(current):'']);
                if(current!==sequence)return;
                const previous=quiet&&root.querySelector('.reception-calendar .service-table-wrap');
                const left=previous?.scrollLeft,top=previous?.scrollTop;
                root.innerHTML=reception?calendarPanel(data,calendar):overview(data);
                if(previous)root.querySelector('.service-table-wrap')?.scrollTo(left,top);
            }else{
                const query=Object.fromEntries(Object.entries(filters).filter(([,v])=>v));
                const fetchPage=async page=>(await request('danh-sach',{...query,page:String(page),page_size:100})).data;
                const data=await fetchPage(1);
                if(current!==sequence)return;
                root.innerHTML=list(data);
                P.dateFields(root);
                const wrap=root.querySelector('.service-table-wrap');
                if(wrap)await P.scrollTable(wrap,data,{
                    key:'Ma_DL',fetchPage,active:()=>current===sequence,
                    prepare,
                    render:items=>list({...data,items},true)
                });
            }
        }catch(error){if(current===sequence)root.innerHTML=`<p role="alert">${esc(error.message)}</p><button class="btn" data-service-retry>Thử lại</button><button class="link" data-service-clear>Xóa lọc</button>`;}
    }
    async function mutate(action, extra={}) {
        if(busy)return;busy=true;
        const enabled=[...(drawer||root).querySelectorAll('button:not(:disabled)')];enabled.forEach(b=>b.disabled=true);
        try{await request(action,action==='xac-nhan-ve-sinh'?extra:{ma_dl:selected,...extra});busy=false;if(drawer)changed=true;await load();document.dispatchEvent(new Event('pawnest:service-changed'));notify('Đã cập nhật.');}
        catch(error){const target=root.querySelector('#service-error');if(target){target.textContent=error.message;target.scrollIntoView({block:'center'});}}
        finally{busy=false;enabled.forEach(b=>{if(b.isConnected)b.disabled=false;});}
    }
    function confirmCleaning(room) {
        const dialog = document.createElement('dialog');
        dialog.className = 'clean-dialog';
        dialog.setAttribute('aria-label', 'Xác nhận vệ sinh phòng');
        dialog.innerHTML = proofPanel(true) + '<button class="btn">Xác nhận hoàn thành</button> <button class="link">Hủy</button>';
        document.body.append(dialog);
        const prefix = JSON.stringify([source.accountId, source.admin.branchCode, room]);
        const proof = bindProof({}, prefix);
        const [submit, cancel] = dialog.querySelectorAll(':scope > button');
        cancel.onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        dialog.showModal();
        submit.onclick = async () => {
            if (!proof.ready()) return;
            submit.disabled = true;
            try {
                cancel.disabled = true;
                dialog.oncancel = event => event.preventDefault();
                const key = await proof.store(prefix);
                if (!dialog.open) return;
                dialog.close();
                await mutate('xac-nhan-ve-sinh', {ma_phong: room});
                if (board.some(r => r.Ma_Phong === room && r.state === 'clean')) return;
                const receipt = document.createElement('section');
                receipt.innerHTML = proofPanel(false);
                root.prepend(receipt);
                bindProof({proofKey:key}, prefix);
            } catch (error) {
                dialog.querySelector('[role=alert]').textContent = error.message;
                cancel.disabled = submit.disabled = false;
                dialog.oncancel = null;
            }
        };
    }
    root.addEventListener('click',e=>{
        if(busy)return;
        const b=e.target.closest('button');if(!b)return;
        if(reception&&b.dataset.calendar){
            const key=b.dataset.calendar;
            if(key==='week'||key==='day')week=key==='week';
            else if(key==='prev'||key==='next')focusDate=shiftDay(focusDate,(week?7:1)*(key==='prev'?-1:1));
            else focusDate=key;
            return load();
        }
        if(b.hasAttribute('data-open-room')){
            roomId=b.dataset.openRoom;root.innerHTML=roomBoard();root.scrollIntoView({block:'start'});return;
        }
        if(b.hasAttribute('data-pick-reset')){
            const select=b.closest('tr').querySelector('select');
            select.value=select.dataset.pick;select.dispatchEvent(new Event('change',{bubbles:true}));
        }
        if(b.hasAttribute('data-service-back')){
            if(P.page==='le-tan-chi-tiet-lich-dat'){location.assign(P.url('le-tan-lich-dat'));return;}
            selected='';history.pushState(null,'',P.url(P.page));load();
        }
        if(b.hasAttribute('data-cancel-edit'))return drawer.close();
        if(b.dataset.serviceId)return openBooking(b.dataset.serviceId);
        if(b.hasAttribute('data-service-retry'))load();
        if(b.dataset.serviceStatus){filters.trang_thai=b.dataset.serviceStatus;load();}
        if(b.hasAttribute('data-service-clear')){Object.assign(filters,defaults);load();}
        if(b.dataset.copyCode){navigator.clipboard.writeText(b.dataset.copyCode).then(()=>notify('Đã sao chép mã lịch.')).catch(()=>notify('Hãy chọn mã để sao chép.'));}
        if(b.dataset.serviceAction)mutate(b.dataset.serviceAction,b.dataset.ct?{ma_ct:b.dataset.ct}:{});
        if(b.dataset.serviceRoom && care) return confirmCleaning(b.dataset.serviceRoom);
        if(b.dataset.serviceRoom)mutate('xac-nhan-ve-sinh',{ma_phong:b.dataset.serviceRoom});
    });
    root.addEventListener('change',e=>{
        if(reception&&e.target.matches('[data-calendar-date]')){
            if(e.target.value){focusDate=e.target.value;load();}
            else e.target.value=focusDate;
            return;
        }
        if(!e.target.matches('[data-job]'))return;
        const fields=[...root.querySelectorAll('[data-job]')];
        for(const target of fields){
            const why=target.nextElementSibling;
            const clash=target.dataset.type==='spa'&&target.value&&fields.some(x=>x!==target&&x.dataset.type==='spa'&&x.value===target.value&&x.dataset.from<target.dataset.to&&x.dataset.to>target.dataset.from);
            target.setCustomValidity(clash?'Trùng giờ Grooming trong lịch này.':'');
            why.textContent=clash?'Trùng giờ Grooming trong lịch này.':target.value===target.dataset.pick?why.dataset.why:'Lễ tân đã đổi người phụ trách';
        }
    });
    root.addEventListener('submit',e=>{
        e.preventDefault();if(busy)return;
        const form=e.target, data=Object.fromEntries(new FormData(form));
        if(form.id==='room-filter'){Object.assign(roomFilter,data);roomId='';root.innerHTML=roomBoard();return;}
        if(form.id==='service-filter'){Object.assign(filters,data);load();return;}
        if(form.id==='assignment-form'){
            const phan_cong=[...form.querySelectorAll('[data-job]')].map(el=>({loai:el.dataset.type,ma_ct:el.dataset.job,ma_nv:el.value,ma_nv_truoc:el.dataset.before}));
            mutate('phan-cong',{phan_cong});return;
        }
        if(form.dataset.serviceForm==='ghi-nhat-ky'){
            if(!data.rating||!data.loai_hoat_dong)return;
            data.noi_dung=[data.rating,data.note.trim()].filter(Boolean).join(' · ');
            delete data.rating;delete data.note;
        }
        if(form.dataset.serviceForm)mutate(form.dataset.serviceForm,{...data,...(form.dataset.ct?{ma_ct:form.dataset.ct}:{})});
    });
    window.addEventListener('popstate',()=>{selected=new URLSearchParams(location.search).get('id')||'';void load();});
    P.pageRender=()=>load();load();
    // Do not replace an in-progress form while polling badges/progress.
    setInterval(()=>{if(!root.querySelector('[data-expanded],[aria-busy=true],.calendar-links[open]')&&!document.hidden&&!document.querySelector(".clean-dialog[open]")&&!busy&&!selected&&!document.activeElement?.matches('input,select,textarea,button'))load(true);},30000);
})();
