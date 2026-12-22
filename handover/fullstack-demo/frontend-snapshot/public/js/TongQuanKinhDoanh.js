'use strict';
(() => {
    const root = document.getElementById('sales-overview');
    if (!root || !['VT05','VT06'].includes(source.role)) return;
    const system = source.role === 'VT06';
    const branch = source.admin.branchCode;
    const today = P.date().split('/').reverse().join('-');
    const branches = new Map();
    const requested = new URLSearchParams(location.search).get('scope');
    const service = 'api/dich-vu-dat-lich.php?action=';
    const link = (url, text) => url ? `<a href="${esc(url)}">${text}</a>` : `<span>${text}</span>`;
    const panel = (title, body, note = '', cls = '') => `<section class="${cls}">
        <h2>${title}${note ? `<small>${esc(note)}</small>` : ''}</h2>${body}</section>`;
    const empty = text => `<p class="pn-empty">${text}</p>`;
    const percent = (n,total) => total ? (100*n/total).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%' : '—';
    const sum = (rows,field) => rows.reduce((n,r)=>n+r[field],0);
    root.innerHTML = `${system?'':'<div id="pn-now" aria-live="polite"></div>'}
        <form>
            <b>${system?'Kết quả kinh doanh':esc(source.admin.branchName || branch)}</b>
            <label>Từ ngày<input required type="date" name="start" value="${today.slice(0,7)}-01"></label>
            <label>Đến ngày<input required type="date" name="end" value="${today}"></label>
            ${system?'<label>Chi nhánh<select name="scope"><option value="">Toàn hệ thống</option></select></label>':''}
            <button>Áp dụng</button>
        </form><div id="pn-output" aria-live="polite"></div>`;
    const form = root.querySelector('form');
    const out = root.querySelector('#pn-output');
    const now = root.querySelector('#pn-now');
    let revision = 0, latestSnapshot = 0;

    // Hai API đều trả bản ghi mới nhất trước. Đơn trực tuyến chưa có bộ lọc ngày.
    async function collect(endpoint,query,start,end,scope,current) {
        const rows = new Map();
        for (let page=1; current===revision; page++) {
            const {data} = await P.api('api/'+endpoint+'.php?'+new URLSearchParams({...query,page}));
            for (const row of data.items) {
                const day = row.Ngay_Tao.slice(0,10);
                if (day<start) return [...rows.values()];
                if (day>end || (scope && row.Ma_CN!==scope)) continue;
                if (row.Kenh_Ban != null && row.Kenh_Ban!=='Trực Tuyến') continue;
                rows.set(row.Ma_DL ?? row.Ma_DH,row);
            }
            if (page>=data.pagination.total_pages) break;
        }
        return [...rows.values()];
    }

    function tasks(data) {
        const items = [
            ['cho-duyet','Chờ xác nhận'],['cho-phan-cong','Cần phân công'],
            ['cho-thanh-toan','Chờ thanh toán'],['den-hom-nay','Thú đến hôm nay'],['tra-hom-nay','Thú về hôm nay']
        ].map(([key,label])=>[P.url('branch-bookings',{nhom:key}),label,data.So_Thu?.[key] ?? data.Nhom[key]]);
        items.push([P.url('branch-orders',{nhom:'dang-xu-ly'}),'Đơn đang xử lý',data.Don_Dang_Xu_Ly]);
        const links = items.map(([url,label,n])=>link(url,`<b>${esc(n)}</b>${label}`)).join('');
        return panel('Việc cần xử lý',`<div class="pn-tasks">${links}</div>`,data.Ngay_Hom_Nay);
    }

    // Dùng chung tooltip cho chuột, bàn phím và màn hình cảm ứng.
    const tip = document.createElement('div');
    tip.className = 'pn-tip';
    tip.hidden = true;
    tip.setAttribute('aria-hidden','true');
    document.body.append(tip);
    let activeMark;
    const mark = text => `tabindex="0" data-tip="${esc(text)}" aria-label="${esc(text)}"`;
    function hideTip() {
        activeMark = null;
        tip.hidden = true;
        root.querySelectorAll('.pn-active').forEach(el=>el.classList.remove('pn-active'));
    }
    function showTip(event) {
        const el = event.target.closest('[data-tip]');
        hideTip();
        if (!el) return;
        if (el.dataset.slice) {
            el.closest('section').querySelectorAll('[data-slice="'+el.dataset.slice+'"]')
                .forEach(item=>item.classList.add('pn-active'));
        }
        activeMark = el;
        tip.textContent = el.dataset.tip;
        tip.hidden = false;
        const rect = el.getBoundingClientRect();
        const x = rect.left + rect.width/2 - tip.offsetWidth/2;
        tip.style.left = Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,x))+'px';
        tip.style.top = (rect.top>tip.offsetHeight+12 ? rect.top-tip.offsetHeight-8 : rect.bottom+8)+'px';
    }
    for (const type of ['pointerover','focusin','click']) root.addEventListener(type,showTip);
    root.addEventListener('pointerleave',hideTip);
    root.addEventListener('focusout',hideTip);
    document.addEventListener('pointerdown',hideTip);
    document.addEventListener('keydown',e=>{if(e.key==='Escape') hideTip();});
    window.addEventListener('scroll',()=>{
        if (!activeMark) return;
        const rect = activeMark.getBoundingClientRect();
        if (rect.bottom<0 || rect.top>innerHeight || !activeMark.matches(':hover,:focus-visible')) hideTip();
        else showTip({target:activeMark});
    },true);
    window.addEventListener('resize',hideTip);

    function bars(items,format=String,scale=0) {
        const max = scale || Math.max(1,...items.map(([,n])=>n));
        return items.length ? `<div class="pn-list">${items.map(([label,n,extra])=>
            `<div ${mark([label,format(n),extra].filter(Boolean).join(' · '))}><span>${esc(label)}</span>
                <i><i style="width:${100*n/max}%"></i></i><b>${esc(format(n))}</b></div>`
        ).join('')}</div>` : empty('Chưa có dữ liệu');
    }

    function columns(items) {
        const max = Math.max(1,...items.map(([,n])=>n));
        return `<div class="pn-columns">${items.map(([label,n])=>`
            <div ${mark(label+' · '+n+' lượt')}>
                <i style="height:${100*n/max}%"><b>${n}</b></i><span>${label}</span>
            </div>`).join('')}</div>`;
    }

    function mix(services,online) {
        const total = services+online;
        if (!total) return empty('Chưa phát sinh doanh thu');
        const parts = [['Dịch vụ',services],['Trực tuyến',online]];
        const attrs = (label,n,i) => `data-slice="${i}" class="pn-c${i}" ${mark(label+' · '+money(n)+' · '+percent(n,total))}`;
        return `<div class="pn-ring"><svg viewBox="0 0 100 100">
            ${parts.map(([label,n],i)=>n ? `<circle ${attrs(label,n,i)} cx="50" cy="50" r="41"
                pathLength="100" stroke-dasharray="${100*n/total} 100"
                stroke-dashoffset="${i?-100*services/total:0}" transform="rotate(-90 50 50)"/>` : '').join('')}
            </svg><div><b>${percent(services,total)}</b><small>Dịch vụ</small></div></div>
            ${parts.map(([label,n],i)=>`<div class="pn-key"><span ${attrs(label,n,i)}>${label}</span>
                <b>${money(n)}</b></div>`).join('')}`;
    }

    // Điền cả ngày không phát sinh. Kỳ dài được chia thành tối đa 60 khoảng liên tiếp.
    function trendChart(trend,start,end) {
        const day = 86400000;
        const days = 1+(Date.parse(end)-Date.parse(start))/day;
        const step = Math.ceil(days/60);
        const values = Array(Math.ceil(days/step)).fill(0);
        for (const [key,n] of trend) values[Math.floor((Date.parse(key)-Date.parse(start))/day/step)]+=n;
        const max = Math.max(...values);
        if (!max) return panel('Xu hướng doanh thu',empty('Chưa phát sinh doanh thu'));
        const last = values.length-1;
        const x = i => last ? 100*i/last : 50;
        const y = n => 100-100*n/max;
        const date = i => new Date(Date.parse(start)+i*day).toISOString().slice(0,10)
            .split('-').reverse().slice(0,days>365?3:2).join('/');
        const label = i => date(i*step)+(step>1?' – '+date(Math.min(days-1,(i+1)*step-1)):'');
        const ticks = Math.min(last,days>365?1:3);
        const axis = Array.from({length:ticks+1},(_,i)=>date(Math.round(i/(ticks||1)*last)*step));
        const points = values.map((n,i)=>x(i)+','+y(n)).join(' ');
        const peak = values.indexOf(max);
        const unit = max>=1e9?1e9:max>=1e6?1e6:max>=1000?1000:1;
        const grid = [4,3,2,1,0].map(v=>`<span>${(v*max/4/unit).toLocaleString('vi-VN',{maximumFractionDigits:2})}</span>`).join('');
        return panel('Xu hướng doanh thu',`<div class="pn-plot"><div class="pn-y">${grid}</div>
            <div class="pn-graph"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polygon points="0,100 ${points} 100,100" fill="var(--sea)" opacity="${last ? 0.09 : 0}"/>
                <polyline points="${points}" fill="none" stroke="var(--sea)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
            </svg>
            ${values.map((n,i)=>`<span ${mark(label(i)+' · '+money(n))} class="pn-point ${i===peak?'peak':''}"
                style="left:${x(i)}%;top:${y(n)}%;width:${last?100/last:100}%"></span>`).join('')}
            <div class="pn-x">${axis.map(d=>'<span>'+d+'</span>').join('')}</div></div></div>`,
            (step===1?'Ngày':step+' ngày')+' · '+({1:'₫',1000:'nghìn ₫',1000000:'triệu ₫',1000000000:'tỷ ₫'})[unit]);
    }

    function table(head,rows) {
        return `<div class="mg-scroll"><table><thead><tr>${head.map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
            <tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
    }

    // Chỉ đọc chi tiết khi người quản lý yêu cầu. Không công bố kết quả thiếu trang.
    async function completion(visits,button) {
        const target=button.nextElementSibling;
        if (target.childElementCount) {
            target.hidden=!target.hidden;
            button.setAttribute('aria-expanded',String(!target.hidden));
            return;
        }
        const staff=new Map();
        const assigned=visits.filter(r=>Number(r.So_Phan_Cong)>0 && !['Đã Hủy','Từ Chối'].includes(r.Trang_Thai));
        button.disabled=true;
        button.setAttribute('aria-expanded','true');
        try {
            for (const [i,row] of assigned.entries()) {
                if (!button.isConnected) return;
                target.textContent='Đang đọc lịch '+(i+1)+' / '+assigned.length;
                const {data}=await P.api(service+'chi-tiet&id='+encodeURIComponent(row.Ma_DL));
                if (data.Dat_Lich.Ma_CN!==branch || data.Dat_Lich.Ma_DL!==row.Ma_DL) throw new Error();
                for (const [jobs,people,key] of [
                    [data.Chi_Tiet,data.Phan_Cong,'Ma_CT_DV'],
                    [data.Phong,data.Phan_Cong_Luu_Tru,'Ma_CT_DP']
                ]) {
                    const owners=new Map(people.map(p=>[p[key],p]));
                    for (const job of jobs) {
                        const person=owners.get(job[key]);
                        if (!person || job.Trang_Thai==='Đã Hủy') continue;
                        const id=person.Ma_NV_Thuc_Hien;
                        const stat=staff.get(id) || {name:person.Ho_Ten,done:0,total:0};
                        stat.total++;
                        if (job.Trang_Thai==='Hoàn Thành') stat.done++;
                        staff.set(id,stat);
                    }
                }
            }
            const rows=Array.from(staff.values(),s=>[s.name+' · '+s.done+'/'+s.total,100*s.done/s.total]);
            target.innerHTML=rows.length ? bars(rows,n=>percent(n,100),100) : empty('Chưa có việc được giao trong kỳ');
        } catch {
            target.textContent='Không tải đủ chi tiết lịch. Vui lòng thử lại.';
        } finally {
            button.disabled=false;
        }
    }


    function render(visits,orders,rooms,summary,scope,start,end) {
        const groups = new Map(), trend = new Map(), states = new Map(), orderStates = new Map();
        const add = (map,key,n)=>map.set(key,(map.get(key)||0)+n);
        function group(id,name) {
            if (!groups.has(id)) groups.set(id,{
                name:branches.get(id)||name||id,visits:0,orders:0,completed:0,services:0,online:0,
                collected:0,other:0,rooms:0,occupied:0
            });
            return groups.get(id);
        }
        for (const [id,name] of branches) if (!scope || id===scope) group(id,name);
        let grooming=0,stays=0;
        for (const row of visits) {
            const g=group(row.Ma_CN,row.Ten_CN);
            const issued=row.Hoa_Don?.Trang_Thai==='Đã Phát Hành';
            const value=issued ? Number(row.Hoa_Don.Tong_Tien) : 0;
            g.visits++;
            g.services+=value;
            g[issued?'collected':'other']+=Number(row.Chi_Phi.Da_Thanh_Toan);
            grooming+=Number(row.So_Dich_Vu);
            stays+=Number(row.So_Phong);
            add(states,row.Trang_Thai,1);
            add(trend,row.Ngay_Tao.slice(0,10),value);
        }
        for (const row of orders) {
            const g=group(row.Ma_CN,row.Ten_CN);
            g.orders++;
            add(orderStates,row.Trang_Thai,1);
            if (row.Trang_Thai!=='Hoàn Thành') continue;
            g.completed++;
            g.online+=Number(row.Tong_Tien);
            add(trend,row.Ngay_Tao.slice(0,10),Number(row.Tong_Tien));
        }
        const counts=[0,0,0,0,0];
        for (const room of rooms || []) {
            if (scope && room.Ma_CN!==scope) continue;
            const g=group(room.Ma_CN,room.Ten_CN);
            const active=room.Lich.some(r=>r.Trang_Thai==='Đang Lưu Trú' && r.Nhan_Phong_Thuc_Te && !r.Tra_Phong_Thuc_Te);
            const index=active?0:room.Trang_Thai==='Đang Vệ Sinh'?3:room.Trang_Thai!=='Sẵn Sàng'?4:
                room.Lich.some(r=>r.Trang_Thai==='Đã Giữ Chỗ' && Number(r.Sap_Toi))?2:1;
            counts[index]++;
            g.rooms++;
            if (active) g.occupied++;
        }
        const revenue=g=>g.services+g.online;
        const list=[...groups.values()].sort((a,b)=>revenue(b)-revenue(a));
        const services=sum(list,'services'), online=sum(list,'online'), totalRooms=sum(list,'rooms');
        const kpis=[
            [system && !scope?'Doanh thu hệ thống':'Doanh thu chi nhánh',money(services+online),'#pn-revenue'],
            ['Lịch đặt',visits.length,source.managementUrls.bookings],
            ['Đơn trực tuyến',orders.length,source.managementUrls.orders],
            ['Công suất hiện tại',percent(counts[0],totalRooms),source.managementUrls.rooms]
        ];
        const roomLabels=['Đang lưu trú','Sẵn sàng','Có lịch sắp tới','Chờ vệ sinh','Bảo trì hoặc ngừng'];
        if (!system) roomLabels[3]=link(P.url('branch-rooms',{tab:'rooms',status:'clean'}),roomLabels[3]);
        const roomPanel=panel('Phòng lưu trú',rooms ? `<div class="pn-strip" aria-hidden="true">${counts.map((n,i)=>
            `<i class="pn-c${i}" style="width:${totalRooms?100*n/totalRooms:0}%"></i>`).join('')}</div>`+
            roomLabels.map((name,i)=>`<div class="pn-key" ${mark(counts[i]+' phòng · '+percent(counts[i],totalRooms))}>
                <i class="pn-c${i}"></i>${name}<b>${counts[i]}</b></div>`).join('')
            : empty('Không tải được trạng thái phòng'), 'Hiện tại · '+(rooms?totalRooms+' phòng':'—'));
        const team=summary?.Nhan_Su.map(r=>[r.Ho_Ten,Number(r.Viec_Hom_Nay)]).sort((a,b)=>b[1]-a[1]);
        const status=panel('Trạng thái lịch đặt',bars([...states]));
        const ranking=system && !scope && panel('Xếp hạng chi nhánh',bars(list.map(g=>[
            (1+list.filter(other=>revenue(other)>revenue(g)).length)+'. '+g.name,
            revenue(g),percent(revenue(g),services+online)
        ]),money));
        const panels=[
            trendChart(trend,start,end),
            system ? (scope ? panel('Trạng thái đơn',bars([...orderStates])) : ranking) : status,
            panel('Cơ cấu doanh thu',mix(services,online)),
            panel('Lượt đặt dịch vụ',columns([['Grooming',grooming],['Lưu trú',stays]])),
            system ? status : panel('Việc theo nhân viên',(team?bars(team):empty('Không tải được phân công'))+
                '<button type="button" id="pn-completion" aria-expanded="false">Xem tỷ lệ hoàn thành</button><div></div>','Hôm nay'),
            roomPanel
        ];
        const comparison=system && list.length ? panel('Hiệu quả chi nhánh',table(
            ['Chi nhánh','Doanh thu','Lịch đặt','Đơn hoàn thành / tổng','Tỷ trọng doanh thu','Giá trị TB / đơn hoàn thành','Phòng đang dùng / tổng hiện tại'],
            list.map(g=>[g.name,money(revenue(g)),g.visits,g.completed+' / '+g.orders,percent(revenue(g),services+online),
                g.completed?money(Math.round(g.online/g.completed)):'—',rooms?g.occupied+' / '+g.rooms:'—'])
        )):'';
        const reconciliation=visits.length ? `<details><summary>Đối soát dịch vụ</summary>
            <p>Thực thu gồm cọc và thanh toán trừ hoàn tiền của các lịch trong kỳ, kể cả giao dịch ngoài kỳ.</p>
            ${table(['Chi nhánh','Hóa đơn đã phát hành','Đã thu của hóa đơn','Thu ngoài hóa đơn','Thực thu'],
                list.filter(g=>g.visits).map(g=>[g.name,...[g.services,g.collected,g.other,g.collected+g.other].map(money)]))}
            </details>`:'';
        out.innerHTML=`<div class="pn-kpis">${kpis.map(([label,n,url])=>
            `<div class="pn-kpi">${link(url,label+'<strong>'+n+'</strong>')}</div>`).join('')}</div>
            ${visits.length || orders.length?'':empty('Không có lịch hoặc đơn trong kỳ')}
            <div id="pn-revenue">${panels.join('')}</div>
            <small>Theo ngày tạo · Chưa gồm POS</small>
            ${comparison}${reconciliation}`;
        const button=out.querySelector('#pn-completion');
        if (button) button.onclick=()=>completion(visits,button);
    }

    async function refresh() {
        hideTip();
        const current=++revision;
        const {start,end}=Object.fromEntries(new FormData(form));
        if (start>end) {out.textContent='Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.';return;}
        out.textContent='Đang tổng hợp kết quả…';
        try {
            if (!system && !branch) throw new Error('Thiếu chi nhánh phụ trách.');
            if (system && !branches.size) {
                const {data}=await P.api('api/chi-nhanh.php?action=danh-sach');
                if (current!==revision) return;
                for (const row of data) {
                    branches.set(row.Ma_CN,row.Ten_CN);
                    form.elements.scope.add(new Option(row.Ten_CN,row.Ma_CN,false,requested===row.Ma_CN));
                }
            }
            const scope=system?form.elements.scope.value:branch;
            const query={action:'danh-sach',ngay:'tao',tu_ngay:start,den_ngay:end,page_size:100};
            if (scope) query.ma_cn=scope;
            latestSnapshot=current;
            if (now) now.textContent='Đang tải việc cần xử lý…';
            const snapshot=system?null:P.api(service+'tong-quan').then(({data})=>{
                if (current===latestSnapshot) now.innerHTML=tasks(data);
                return data;
            }).catch(()=>{
                if (current===latestSnapshot) now.textContent='Không tải được việc cần xử lý';
                return null;
            });
            const [summary,rooms,visits,orders]=await Promise.all([
                snapshot,P.api(service+'phong').then(r=>r.data).catch(()=>null),
                collect('dich-vu-dat-lich',query,start,end,scope,current),
                collect('don-hang',{action:'danh-sach-van-hanh'},start,end,scope,current)
            ]);
            if (current===revision) render(visits,orders,rooms,summary,scope,start,end);
        } catch (error) {
            if (current===revision) out.textContent='Không tải được báo cáo. '+error.message;
        }
    }
    form.onchange=()=>{
        hideTip();
        ++revision;
        out.textContent='Chọn “Áp dụng” để xem kết quả theo bộ lọc.';
    };
    form.onsubmit=e=>{e.preventDefault();refresh();};
    refresh();
})();
