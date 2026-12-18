'use strict';
(() => {
    const root = document.getElementById('service-workspace');
    if (!root) return;
    const menu=document.getElementById('staff-menu-toggle'),sidebar=document.getElementById('staff-sidebar'),backdrop=document.getElementById('staff-sidebar-backdrop');
    const closeMenu=()=>{sidebar?.classList.remove('is-open');if(backdrop)backdrop.hidden=true;menu?.setAttribute('aria-expanded','false');};
    menu?.addEventListener('click',()=>{
        if(matchMedia('(min-width:901px)').matches){const collapsed=document.querySelector('.staff-shell')?.classList.toggle('is-collapsed');menu.setAttribute('aria-expanded',String(!collapsed));return;}
        const open=sidebar?.classList.toggle('is-open');if(backdrop)backdrop.hidden=!open;menu.setAttribute('aria-expanded',String(!!open));
    });
    backdrop?.addEventListener('click',closeMenu);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
    const role = source.role, care = role === 'VT03', manage = ['VT02', 'VT05'].includes(role);
    const roomPage=['care-rooms','branch-rooms','system-rooms'].includes(P.page)||(P.page==='le-tan-lich-dat'&&new URLSearchParams(location.search).get('tab')==='rooms');
    let selected = new URLSearchParams(location.search).get('id') || '', page = 1, sequence = 0, busy = false;
    const params=new URLSearchParams(location.search);
    const assignmentPage=P.page==='le-tan-phan-cong';
    const paymentPage=P.page==='le-tan-thanh-toan';
    const filters = {q:'',trang_thai:'',nhom:params.get('nhom')??(assignmentPage?'cho-phan-cong':''),viec:params.get('viec')||'',loai:P.page==='care-services'?'spa':P.page==='care-stays'?'luu-tru':'',tu_ngay:'',den_ngay:'',ngay:paymentPage?'giao-dich':care?'':'dich-vu'};
    const defaults={...filters,nhom:assignmentPage?'cho-phan-cong':'',viec:''};
    const mode=r=>({spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Lưu trú & Grooming'})[r.Hinh_Thuc]||'Dịch vụ';
    const badge=s=>`<span class="service-badge" data-status="${esc(s)}">${esc(s)}</span>`;
    const code=id=>P.serviceCode(id)+` <button class="link" type="button" title="Sao chép mã lịch" aria-label="Sao chép mã lịch" data-copy-code="${esc(id)}">⧉</button>`;
    const request = (action, body) => P.api('api/dich-vu-dat-lich.php?' + new URLSearchParams({action, ...(body && !['danh-sach','chi-tiet','tong-quan','nhan-vien','phong'].includes(action) ? {} : body)}), body && !['danh-sach','chi-tiet','tong-quan','nhan-vien','phong'].includes(action) ? {method:'POST', body} : {});
    const button = (action, label, ct = '') => `<button class="btn secondary" type="button" data-service-action="${action}" data-ct="${esc(ct)}" ${busy ? 'disabled' : ''}>${esc(label)}</button>`;
    const date = v => P.serviceTime(v);
    const amount = v => `<span class="service-amount">${esc(money(Number(v||0)))}</span>`;
    const panel = (title, content) => `<section class="panel"><h2>${esc(title)}</h2>${content || '<p>Chưa có dữ liệu.</p>'}</section>`;
    const dashboard=['le-tan-tong-quan','care-dashboard','branch-dashboard','system-dashboard'].includes(P.page);
    const today=P.date();
    const table=(heads,rows,empty='Chưa có dữ liệu phù hợp.')=>rows.length?
        `<div class="service-table-wrap"><table class="service-table"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:
        `<p class="service-empty">${esc(empty)}</p>`;
    const fmtRange=(a,b)=>`${date(a)}<small>→ ${a?.slice(0,10)===b?.slice(0,10)?date(b).slice(-5):date(b)}</small>`;
    const option=(v,t,selected)=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(t)}</option>`;
    const options=(labels,selected)=>Object.entries(labels).map(([v,t])=>option(v,t,selected)).join('');
    const roomName=r=>esc((r.Ten_Phong||r.Ma_Phong).replace(/^Booking demo CN\d+ /,''));
    const petNames=rows=>rows.map(p=>esc(p.Ten_TC)).join(', ');
    const status=r=>r.Trang_Thai==='Chờ Duyệt'?({DANG_GIU:'Chờ đặt cọc',DA_DAT_COC:'Chờ xác nhận',HET_HAN:'Hết hạn giữ chỗ'})[r.Trang_Thai_Giu]||r.Trang_Thai:P.bookingStage(r);
    const closed=r=>P.bookingPaymentClosed(r.Trang_Thai,r.Trang_Thai_Giu);
    const paymentStatus=r=>Number(r.Can_Doi_Soat)?'Cần đối soát':closed(r)?'Không thu thêm':
        r.Hoa_Don?.Trang_Thai==='Đã Phát Hành'?(Number(r.Chi_Phi.Con_Lai)>0?'Chờ thanh toán':'Đã thanh toán đủ'):'Chưa đến kỳ thu';
    const workload=n=>`${esc(n.Ho_Ten)} — ${n.Viec_Hom_Nay} việc hôm nay — ${n.Phong_Mo} phòng`;
    function assignment(d,staff){
        if(!manage||!['Đã Xác Nhận','Đang Thực Hiện'].includes(d.Dat_Lich.Trang_Thai))return '';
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
            return `<select aria-label="Nhân viên phụ trách" required data-from="${esc(row.Bat_Dau_Du_Kien||'')}" data-to="${esc(row.Ket_Thuc_Du_Kien||'')}" data-job="${esc(ct)}" data-type="${row.Ma_CT_DV?'spa':'luu-tru'}" data-before="${esc(was)}" data-pick="${esc(pick?.Ma_NV||'')}">
                ${pick?'':'<option value="">Chưa có đề xuất</option>'}${candidates.map(n=>option(n.Ma_NV,workload(n),pick?.Ma_NV)).join('')}</select><small data-why="${esc(why)}">${esc(why)}</small>`;
        }
        const groom=d.Chi_Tiet.filter(s=>s.Trang_Thai==='Đã Giữ Chỗ').map(s=>[
            esc(s.Ten_TC),esc(s.Ten_DV),fmtRange(s.Bat_Dau_Du_Kien,s.Ket_Thuc_Du_Kien),
            picker(s,d.Phan_Cong.find(p=>p.Ma_CT_DV===s.Ma_CT_DV)),`<button class="link" type="button" data-pick-reset>Đặt lại</button>`
        ]);
        const rooms=d.Phong.filter(r=>['Đã Giữ Chỗ','Đang Lưu Trú'].includes(r.Trang_Thai)).map(r=>[
            roomName(r),petNames(r.Thu_Cung),date(r.Nhan_Phong_Du_Kien),date(r.Tra_Phong_Du_Kien),
            picker(r,d.Phan_Cong_Luu_Tru.find(p=>p.Ma_CT_DP===r.Ma_CT_DP))
        ]);
        if(!groom.length&&!rooms.length)return '';
        return `<form id="assignment-form" class="panel">
          ${groom.length?'<h2>Phân công Grooming</h2>'+table(['Thú cưng','Dịch vụ','Thời gian','Nhân viên đề xuất','Thao tác'],groom):''}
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
    function detail(d,staff){
        const h=d.Dat_Lich,now=d.Gio_Server,active=h.Trang_Thai==='Đang Thực Hiện';
        const done=[...d.Chi_Tiet,...d.Phong].every(x=>['Hoàn Thành','Đã Hủy'].includes(x.Trang_Thai));
        const stage=paymentPage?paymentStatus({...h,Chi_Phi:d.Chi_Phi,Hoa_Don:d.Hoa_Don,Trang_Thai_Giu:d.Trang_Thai_Giu,Can_Doi_Soat:d.Thanh_Toan.some(t=>['Chưa Rõ','Thanh Toán Muộn'].includes(t.Trang_Thai))}):P.bookingStage({...h,Dang_Luu_Tru:d.Phong.some(r=>r.Trang_Thai==='Đang Lưu Trú'),Dang_Grooming:d.Chi_Tiet.some(s=>s.Trang_Thai==='Đang Thực Hiện'),Da_Xong:done,Hoa_Don:d.Hoa_Don,Chi_Phi:d.Chi_Phi,So_Phan_Cong:d.Phan_Cong.length+d.Phan_Cong_Luu_Tru.length,Can_Phan_Cong:d.Phan_Cong.length+d.Phan_Cong_Luu_Tru.length<d.Chi_Tiet.length+d.Phong.length});
        const invalid=[...d.Phan_Cong,...d.Phan_Cong_Luu_Tru].some(p=>Number(p.Can_Phan_Cong_Lai));
        let controls=invalid&&manage?'<span role="alert">Người phụ trách không còn đủ điều kiện. Kiểm tra lại phân công.</span>':'';
        if(manage){
            if(!paymentPage&&h.Trang_Thai==='Chờ Duyệt'&&d.Trang_Thai_Giu==='DA_DAT_COC')controls+=button('xac-nhan-lich','Xác nhận lịch đủ cọc');
            if(h.Trang_Thai==='Đã Xác Nhận'&&!assignmentPage&&!paymentPage){
                const ready=d.Phong.length?d.Phong.every(r=>now>=r.Nhan_Phong_Du_Kien&&now<r.Tra_Phong_Du_Kien):
                    d.Chi_Tiet.map(s=>s.Bat_Dau_Du_Kien).sort()[0]?.slice(0,10)===now.slice(0,10);
                controls+=ready?button('check-in','Tiếp nhận thú cưng'):'<small>Ngoài thời gian tiếp nhận. Kiểm tra lịch dự kiến.</small>';
            }
            if(!assignmentPage&&active&&done&&!d.Hoa_Don&&!d.Phu_Thu.some(x=>x.Trang_Thai==='Chờ Xác Nhận'))controls+=button('lap-hoa-don','Lập hóa đơn');
            if(!assignmentPage&&active&&d.Hoa_Don?.Trang_Thai==='Đã Phát Hành')controls+=Number(d.Chi_Phi.Con_Lai)>0?button('thanh-toan-con-lai-thu','Thu tiền còn lại (thử)'):button('ban-giao','Bàn giao thú cưng');
        }
        const plan=paymentPage||(!invalid&&!assignmentPage&&active&&d.Phan_Cong.length===d.Chi_Tiet.length&&d.Phan_Cong_Luu_Tru.length===d.Phong.length)?'':assignment(d,staff);
        const services=d.Chi_Tiet.filter(s=>!plan||s.Trang_Thai!=='Đã Giữ Chỗ').map(s=>{
            const pc=d.Phan_Cong.find(p=>p.Ma_CT_DV===s.Ma_CT_DV);
            let action='';
            if(care&&active){
                if(s.Trang_Thai==='Đã Giữ Chỗ')action=now<s.Bat_Dau_Du_Kien?'Chưa đến giờ':now>=s.Ket_Thuc_Du_Kien?'Đã quá giờ hẹn':button('bat-dau-grooming','Bắt đầu',s.Ma_CT_DV);
                if(s.Trang_Thai==='Đang Thực Hiện')action=button('hoan-thanh-grooming','Hoàn thành Grooming',s.Ma_CT_DV);
            }
            const supplies=care?`<details><summary>Vật tư</summary>${s.Dinh_Muc?.length?s.Dinh_Muc.map(m=>`<p>${esc(m.Ten_SP)} · ${esc(m.Luong_Tieu_Hao)} ${esc(m.Ghi_Chu||'')}</p>`).join(''):'Chưa có định mức theo dịch vụ, loài và cân nặng.'}</details>`:'';
            return [esc(s.Ten_TC),esc(s.Ten_DV)+supplies,fmtRange(s.Bat_Dau_Du_Kien,s.Ket_Thuc_Du_Kien),pc?.Bat_Dau_Thuc_Te?fmtRange(pc.Bat_Dau_Thuc_Te,pc.Ket_Thuc_Thuc_Te):'—',badge(pc?.Trang_Thai||s.Trang_Thai),action||esc(pc?.Ho_Ten||'—')];
        });
        const rooms=d.Phong.map(r=>{
            const pc=d.Phan_Cong_Luu_Tru.find(p=>p.Ma_CT_DP===r.Ma_CT_DP);
            if(plan&&(r.Trang_Thai==='Đã Giữ Chỗ'||assignmentPage))return '';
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
            panel('Lịch sử giao dịch',table(['Thời gian','Giao dịch','Số tiền','Phương thức','Trạng thái'],d.Thanh_Toan.map(t=>[date(t.Thoi_Diem_TT||t.Ngay_Tao),esc(t.Loai_GD)+' '+P.serviceCode(t.Ma_TT),amount(t.So_Tien),esc(t.Phuong_Thuc_TT)+(t.Cong_Thanh_Toan==='PAWNEST_DEMO'?' · Thử nghiệm':''),badge(t.Trang_Thai)]))):'';
        const extras=d.Phu_Thu&&(d.Phu_Thu.length||manage&&active&&!d.Hoa_Don)?panel('Phụ thu',d.Phu_Thu.map(p=>`<p>${esc(p.Noi_Dung)} · ${amount(p.So_Tien)} · ${esc(p.Trang_Thai)}</p>`).join('')+(manage&&active&&!d.Hoa_Don?'<form class="service-filter" data-service-form="de-xuat-phu-thu"><label>Nội dung<input name="noi_dung" required maxlength="200"></label><label>Số tiền<input name="so_tien" required type="number" min="1" max="9999999999" step="0.01"></label><button class="btn">Đề xuất cho khách xác nhận</button></form>':'')):'';
        root.innerHTML=`<div class="service-row"><button class="btn secondary" data-service-back>← Danh sách</button>${code(h.Ma_DL)} ${badge(stage)} ${controls}<button class="link" data-service-retry>Làm mới</button></div><p id="service-error" role="alert"></p>
            ${!paymentPage&&h.Ghi_Chu?`<p class="service-note">Ghi chú · ${esc(h.Ghi_Chu)}</p>`:''}
            ${paymentPage?charges:plan+(services.length?panel('Grooming',table(['Thú cưng','Dịch vụ','Dự kiến','Thực tế','Tiến độ','Phụ trách'],services)):'')+rooms+(pets?panel('Hồ sơ thú cưng',pets):'')+(logs?panel('Nhật ký chăm sóc',logs):'')+(!assignmentPage?charges:'')}${assignmentPage?'':extras}`;
    }
    const careLabels={'hom-nay':'Hôm nay','sap-toi':'Sắp tới','dang-lam':'Đang làm','da-xong':'Đã xong','qua-han':'Quá hạn'};
    function overview(summary){
        const url=key=>care?P.url('care-assignments',{viec:key}):P.url(role==='VT02'?(key==='cho-phan-cong'?'le-tan-phan-cong':key==='cho-thanh-toan'?'le-tan-thanh-toan':'le-tan-lich-dat'):role==='VT05'?'branch-bookings':'system-reports',{nhom:key});
        const tile=(link,label,n)=>`<a class="stat" href="${esc(link)}"><b>${n??0}</b><span>${label}</span></a>`;
        const labels=care?careLabels:{'cho-duyet':'Chờ xác nhận','den-hom-nay':'Thú dự kiến đến hôm nay','cho-phan-cong':'Cần phân công','dang-lam':'Đang thực hiện','tra-hom-nay':'Thú dự kiến trả hôm nay','cho-thanh-toan':'Chờ thanh toán'};
        const links=Object.entries(labels).map(([k,label])=>tile(url(k),label,summary.So_Thu?.[k]??(care?summary.Cong_Viec:summary.Nhom)[k]));
        if(!care){
            links.push(tile(P.url(role==='VT02'?'le-tan-lich-dat':role==='VT05'?'branch-rooms':'system-rooms',{tab:'rooms',status:'clean'}),'Phòng chờ vệ sinh',summary.Phong_Cho_Ve_Sinh));
            links.push(tile(P.url(role==='VT02'?'le-tan-don-hang':role==='VT05'?'branch-orders':'system-orders',{nhom:'dang-xu-ly'}),'Đơn đang xử lý',summary.Don_Dang_Xu_Ly));
        }
        return panel((care?'Công việc của tôi':'Công việc cần xử lý')+' · '+(summary.Ngay_Hom_Nay||today),`<div class="service-stats">${links.join('')}</div>`);
    }
    const bookingLink=(id,label='Chi tiết')=>`<button class="btn secondary" data-service-id="${esc(id)}">${label}</button>`;
    function workList(items){
        return table(['Thú cưng','Dịch vụ / phòng','Khung giờ','Thời lượng','Tiến độ','Thao tác'],items.flatMap(r=>r.Cong_Viec.map(w=>{
            return [esc(w.Thu_Cung),esc(w.Ten),fmtRange(w.Tu,w.Den),P.serviceDuration(w.Tu,w.Den),badge(w.Trang_Thai==='Đã Giữ Chỗ'?'Đã phân công':w.Trang_Thai),bookingLink(r.Ma_DL,'Xem việc')];
        })),'Không có công việc trong nhóm này.');
    }
    function list(data,summary){
        const rows=data.items;
        let body='',top='';
        const customer=r=>`<b>${esc(r.Khach_Hang?.Ho_Ten||'—')}</b><small>${esc(r.Khach_Hang?.SDT||'')}</small>`;
        const ref=r=>`${P.serviceCode(r.Ma_DL)}<small>${esc(mode(r))}${role==='VT06'?' · '+esc(r.Ten_CN):''}</small>`;
        if(care)body=workList(rows);
        else if(paymentPage){
            const t=data.Tong_Giao_Dich;
            top=panel('Giao dịch thành công trong kỳ',`<div class="service-money"><div>Cọc<b>${amount(t.Coc)}</b></div><div>Thu phần còn lại<b>${amount(t.Con_Lai)}</b></div><div>Hoàn tiền<b>${amount(t.Hoan)}</b></div><div>Thực thu<b>${amount(Number(t.Coc)+Number(t.Con_Lai)-Number(t.Hoan))}</b></div></div>`);
            body=table(['Mã lịch','Khách hàng','Tổng tiền','Đã cọc','Phát sinh','Còn phải thu','Trạng thái','Thao tác'],rows.map(r=>[
                P.serviceCode(r.Ma_DL),customer(r),amount(r.Chi_Phi.Sau_Giam),amount(r.Da_Coc),amount(r.Phu_Thu),closed(r)?'—':amount(r.Chi_Phi.Con_Lai),badge(paymentStatus(r)),bookingLink(r.Ma_DL)
            ]));
        }else if(assignmentPage){
            top=panel('Nhân viên chăm sóc',`<div class="workload">${summary.Nhan_Su.map(n=>`<span><b>${esc(n.Ho_Ten)}</b><small>${n.Viec_Hom_Nay} việc hôm nay · ${n.Phong_Mo} phòng · ${n.So_Thu} thú</small></span>`).join('')||'Không có nhân viên hoạt động.'}</div>`);
            body=table(['Lịch','Thú cưng','Thực hiện','Phân công','Thao tác'],rows.map(r=>[ref(r),petNames(r.Thu_Cung),fmtRange(r.Gio_Giao,r.Gio_Nhan),badge(r.Can_Phan_Cong?r.So_Phan_Cong?'Chưa đủ':'Chưa giao':'Đã phân công'),bookingLink(r.Ma_DL,r.Can_Phan_Cong?'Phân công':'Điều chỉnh')]));
        }else{
            body=table(['Mã lịch / loại','Khách hàng','Thú cưng','Ngày tạo','Thực hiện dự kiến','Trạng thái','Thao tác'],rows.map(r=>[
                ref(r),customer(r),petNames(r.Thu_Cung),date(r.Ngay_Tao),fmtRange(r.Gio_Giao,r.Gio_Nhan),badge(status(r)),bookingLink(r.Ma_DL)
            ]));
            if(P.page.includes('reports'))top=panel('Đối soát dịch vụ · toàn thời gian',table(['Chi nhánh','Hóa đơn đã phát hành','Đã thu của hóa đơn','Thu ngoài hóa đơn','Tổng thực thu'],summary.Chi_Nhanh.map(n=>[esc(n.Ten_CN),amount(n.Gia_Tri_Hoa_Don),amount(n.Da_Thu_Hoa_Don),amount(n.Da_Thu-n.Da_Thu_Hoa_Don),amount(n.Da_Thu)])));
        }
        const tabs=care?{'':'Tất cả',...careLabels}:paymentPage?{'':'Tất cả','cho-thanh-toan':'Chờ thanh toán','da-thu':'Đã thanh toán đủ','doi-soat':'Cần đối soát'}:
            assignmentPage?{'cho-phan-cong':'Chưa giao / chưa đủ','da-phan-cong':'Đã phân công'}:{'':'Tất cả','sap-toi':'Sắp tới','dang-thuc-hien':'Đã tiếp nhận','hoan-thanh':'Đã bàn giao','da-huy':'Đã hủy'};
        const chosen=filters[care?'viec':'nhom'];
        const groups=`<nav class="service-tabs">${Object.entries(tabs).map(([key,label])=>`<button data-service-group="${key}" aria-pressed="${chosen===key}">${label}</button>`).join('')}</nav>`;
        const filter=`<form id="service-filter" class="panel service-filter">
            <input name="q" aria-label="Tìm lịch" placeholder="${care?'Mã lịch, tên thú':'Mã lịch, khách hàng, thú cưng'}" maxlength="100" value="${esc(filters.q)}">
            ${care||paymentPage?'':`<label>Loại dịch vụ<select name="loai">${options({'':'Tất cả',spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Kết hợp'},filters.loai)}</select></label>`}
            ${care||paymentPage||assignmentPage?'':`<label>Trạng thái<select name="trang_thai">${options({'':'Tất cả','Chờ Duyệt':'Chờ duyệt','Đã Xác Nhận':'Đã xác nhận','Đang Thực Hiện':'Đã tiếp nhận','Hoàn Thành':'Đã bàn giao','Đã Hủy':'Đã hủy','Từ Chối':'Từ chối'},filters.trang_thai)}</select></label>
            <label>Lọc theo<select name="ngay">${options({'dich-vu':'Ngày thực hiện',tao:'Ngày tạo'},filters.ngay)}</select></label>`}
            ${care?'':`<label>${paymentPage?'Giao dịch từ':'Từ ngày'}<input type="date" name="tu_ngay" value="${filters.tu_ngay}"></label><label>Đến ngày<input type="date" name="den_ngay" value="${filters.den_ngay}"></label>`}
            <button class="btn">Tìm</button><button type="button" class="btn secondary" data-service-clear>Xóa lọc</button></form>`;
        const label=({'den-hom-nay':'Đón thú hôm nay','tra-hom-nay':'Thú dự kiến trả hôm nay','cho-duyet':'Chờ xác nhận','dang-lam':'Đang thực hiện'})[chosen];
        return top+groups+filter+`<p>${label?label+' · ':''}${data.pagination.total} lịch</p>`+body+
            `<nav><button class="btn secondary" data-service-page="${page-1}" ${page<=1?'disabled':''}>Trước</button> Trang ${page} / ${Math.max(1,data.pagination.total_pages)} <button class="btn secondary" data-service-page="${page+1}" ${page>=data.pagination.total_pages?'disabled':''}>Sau</button></nav>`;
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
            ${table(['Thú cưng','Nhận dự kiến','Trả dự kiến','Phụ trách','Trạng thái','Lịch'],focus.Lich.map(x=>[esc(x.Thu_Cung),date(x.Nhan_Phong_Du_Kien),date(x.Tra_Phong_Du_Kien),esc(x.Ho_Ten||'Chưa giao'),badge(x.Trang_Thai),`<a href="${esc(P.url(care?'care-assignments':role==='VT02'?'le-tan-chi-tiet-lich-dat':role==='VT05'?'branch-bookings':'system-reports',{id:x.Ma_DL}))}">${P.serviceCode(x.Ma_DL)}</a>`]))}`):'';
        const card=r=>`<button type="button" class="room-card ${r.state}" data-open-room="${esc(r.Ma_Phong)}"><b>${roomName(r)} <small>${esc(r.Ten_Loai_Phong)}</small></b>
            <span>${r.state==='off'?esc(r.Trang_Thai):states[r.state]}</span>
            ${role==='VT06'?`<small>${esc(r.Ten_CN)}</small>`:''}
            ${r.current?`<small>${esc(r.current.Thu_Cung)} · Trả ${date(r.current.Tra_Phong_Du_Kien)}</small><small>${esc(r.current.Ho_Ten||'Chưa giao')}</small>`:r.next?`<small>${r.state==='soon'?'Đang trống · ':''}Nhận ${date(r.next.Nhan_Phong_Du_Kien)}</small>`:''}</button>`;
        return search+'<p id="service-error" role="alert"></p>'+detail+(visible.length?types.map(t=>{
            const group=visible.filter(r=>r.Ten_Loai_Phong===t);
            return group.length?`<section><h2>${esc(t)} · ${group.length}</h2><div class="room-grid">${group.map(card).join('')}</div></section>`:'';
        }).join(''):`<p class="service-empty">${care?'Không có phòng được giao cần vệ sinh.':'Không có phòng phù hợp.'}</p>`);
    }
    async function load(quiet=false){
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
                const [{data},staff]=await Promise.all([request('chi-tiet',{id:selected}),manage&&!paymentPage?request('nhan-vien',{ma_dl:selected}):{data:[]}]);
                if(current===sequence)detail(data,staff.data);
            }else if(dashboard){
                const [{data},work]=await Promise.all([request('tong-quan'),care?request('danh-sach',{viec:'hom-nay',page_size:'100'}):null]);
                if(current===sequence)root.innerHTML=overview(data)+(work?panel('Lịch hôm nay',workList(work.data.items)):'');
            }else{
                const [{data},summary]=await Promise.all([request('danh-sach',{page:String(page),...Object.fromEntries(Object.entries(filters).filter(([,v])=>v))}),assignmentPage||P.page.includes('reports')?request('tong-quan'):null]);
                if(current===sequence){root.innerHTML=list(data,summary?.data);P.dateFields(root);}
            }
        }catch(error){if(current===sequence)root.innerHTML=`<p role="alert">${esc(error.message)}</p><button class="btn" data-service-retry>Thử lại</button><button class="link" data-service-clear>Xóa lọc</button>`;}
    }
    async function mutate(action, extra={}) {
        if(busy)return;busy=true;
        const enabled=[...root.querySelectorAll('button:not(:disabled)')];enabled.forEach(b=>b.disabled=true);
        try{await request(action,action==='xac-nhan-ve-sinh'?extra:{ma_dl:selected,...extra});busy=false;await load();document.dispatchEvent(new Event('pawnest:service-changed'));notify('Đã cập nhật.');}
        catch(error){const target=root.querySelector('#service-error');if(target){target.textContent=error.message;target.scrollIntoView({block:'center'});}}
        finally{busy=false;enabled.forEach(b=>{if(b.isConnected)b.disabled=false;});}
    }
    root.addEventListener('click',e=>{
        if(busy)return;
        const b=e.target.closest('button');if(!b)return;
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
        if(b.dataset.serviceId&&dashboard){location.assign(P.url('care-assignments',{id:b.dataset.serviceId}));return;}
        if(b.dataset.serviceId){selected=b.dataset.serviceId;history.pushState(null,'',P.url(P.page,{id:selected}));load();}
        if(b.hasAttribute('data-service-retry'))load();
        if(b.dataset.servicePage){page=Number(b.dataset.servicePage);load();}
        if(b.dataset.serviceStatus){filters.trang_thai=b.dataset.serviceStatus;page=1;load();}
        if(b.hasAttribute('data-service-clear')){Object.assign(filters,defaults);page=1;load();}
        if(b.hasAttribute('data-service-group')){filters[care?'viec':'nhom']=b.dataset.serviceGroup;page=1;load();}
        if(b.dataset.copyCode){navigator.clipboard.writeText(b.dataset.copyCode).then(()=>notify('Đã sao chép mã lịch.')).catch(()=>notify('Hãy chọn mã để sao chép.'));}
        if(b.dataset.serviceAction)mutate(b.dataset.serviceAction,b.dataset.ct?{ma_ct:b.dataset.ct}:{});
        if(b.dataset.serviceRoom)mutate('xac-nhan-ve-sinh',{ma_phong:b.dataset.serviceRoom});
    });
    root.addEventListener('change',e=>{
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
        if(form.id==='service-filter'){Object.assign(filters,data);page=1;load();return;}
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
    setInterval(()=>{if(!document.hidden&&!busy&&!selected&&!document.activeElement?.matches('input,select,textarea,button'))load(true);},30000);
})();
