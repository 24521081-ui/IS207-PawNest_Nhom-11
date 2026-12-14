(() => {
'use strict';
const root=document.querySelector('#reception-rooms');
if(!root || source.role!=='VT02' || !leTanBranch)return;
const catalog=root.roomCatalog;
if(!catalog){
    root.textContent='Không tải được danh mục phòng. Vui lòng tải lại trang.';
    return;
}
const states={free:'Phòng trống',stay:'Đang có thú cưng',clean:'Đang dọn dẹp',closed:'Đóng / bảo trì'};
const symbols={free:'check',stay:'paw',clean:'clock',closed:'shield'};
const bed=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 19v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 16h18M5 11V6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v5M8 11V9h8v2"/></svg>`;
const stamp=v=>v?leTanDateTime(v):'Chưa ghi nhận';
const normalize=s=>String(s||'').toLocaleLowerCase('vi');
const shift=(day,n)=>new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
const monday=day=>shift(day,-((new Date(day).getUTCDay()+6)%7));
const dayNames=['T2','T3','T4','T5','T6','T7','CN'];
let rows=[],selected,day=StaffDemo.today(),now;

// Cùng giờ địa phương với StaffDemo. Khoảng thời gian bao gồm giờ đầu, loại trừ giờ cuối.
function roomStays(appointments){
    const stays=[];
    for(const booking of appointments){
        if(['Đã Hủy','Từ Chối','Chờ Duyệt'].includes(booking.status))continue;
        for(const line of booking.details||[]){
            if(!line.room || line.status==='Đã Hủy')continue;
            const id=line.Ma_Phong||line.roomId||booking.room;
            if(!id)continue;
            const checkIn=line.Nhan_Phong_Thuc_Te||booking.checkIn||booking.checkedInAt;
            const checkOut=line.Tra_Phong_Thuc_Te||booking.checkOut;
            const start=line.Nhan_Phong_Du_Kien||booking.date+' '+booking.time;
            const end=line.Tra_Phong_Du_Kien||booking.end;
            const active=!checkOut && (booking.receptionStatus==='Đã tiếp nhận'||normalize(line.status)==='đang lưu trú');
            const held=!active&&!checkOut&&(booking.status==='Đã Xác Nhận'||line.status==='Đã Giữ Chỗ');
            if(active||held||checkOut)stays.push({id,booking,line,checkIn,checkOut,start,end,active,held});
        }
    }
    return stays.sort((a,b)=>a.start.localeCompare(b.start));
}

function roomData(room,stays,cleaning){
    const visits=stays.filter(x=>x.id===room.id);
    const current=visits.find(x=>x.active);
    const last=visits.filter(x=>x.checkOut).sort((a,b)=>b.checkOut.localeCompare(a.checkOut))[0];
    const next=visits.find(x=>x.held&&x.end>now);
    const type=catalog.types.find(t=>t.id===room.Ma_Loai_Phong)||
        catalog.types.find(t=>normalize(room.title).startsWith(normalize(t.title.replace(/^Phòng /,''))));
    const status=normalize(room.Trang_Thai||room.status);
    const closed=['bảo trì','ngừng hoạt động'].includes(status);
    const history=(cleaning?.cleanHistory||[]).filter(Boolean).map(s=>s.split(' · '));
    const action=history.at(-1);
    const started=cleaning?.start||history.findLast(a=>a[2]==='Đang vệ sinh')?.[0];
    const finished=cleaning?.finish||(action?.[2]==='Sẵn sàng'?action[0]:null);
    const actor=cleaning?.employee||action?.[1];
    const cleanStatus=normalize(cleaning?.status||last?.booking.roomStatus||room.Trang_Thai||room.status);
    const pending=last && !(finished>=last.checkOut) && normalize(last.booking.roomStatus)!=='sẵn sàng';
    const cleaningNow=['đang vệ sinh','chờ vệ sinh'].includes(cleanStatus)||pending;
    const state=closed?'closed':current?'stay':cleaningNow?'clean':'free';
    const cleanLabel=cleanStatus==='đang vệ sinh'?'Đang vệ sinh':
        pending&&!cleanStatus?'Chưa xác nhận vệ sinh':'Chờ vệ sinh';
    const events=[];
    for(const v of visits){
        const code=v.booking.id;
        if(v.held){
            events.push({kind:'held',title:'Đã đặt · '+code,from:v.start,to:v.end});
            if(v.end>now)events.push({kind:'clean',from:v.end,title:'Chờ vệ sinh sau trả phòng',estimated:true});
        }
        else {
            const from=v.checkIn||v.start;
            events.push({kind:'stay',title:(v.active?'Đang lưu trú':'Đã lưu trú')+' · '+code,
                from,to:v.checkOut|| (v.end>now?v.end:null),estimated:!v.checkOut});
            if(v.active&&v.end>now)events.push({kind:'clean',from:v.end,title:'Chờ vệ sinh sau trả phòng',estimated:true});
        }
    }
    if(last && (pending||started>=last.checkOut||finished>=last.checkOut)){
        const until=started>=last.checkOut?started:finished>=last.checkOut?finished:null;
        if(!until||until>last.checkOut)events.push({kind:'clean',
            title:pending&&!cleanStatus?cleanLabel:'Chờ vệ sinh',from:last.checkOut,to:until});
    }
    if(started&&(!last||started>=last.checkOut||finished)){
        events.push({kind:'clean',title:'Vệ sinh phòng',from:started,to:finished});
    }else if(state==='clean'&&!pending){
        events.push({kind:'clean',title:cleanLabel,from:now,unknown:true});
    }
    if(closed)events.push({kind:'closed',title:room.Trang_Thai||room.status,from:room.closedAt||now,
        unknown:!room.closedAt,to:room.reopenAt,estimated:true});
    events.sort((a,b)=>a.from.localeCompare(b.from));
    return {...room,state,current,next,type,events,actor,started,finished,cleanLabel,
        group:type?.title||room.roomType||'Chưa rõ loại phòng'};
}

function getRows(){
    now=StaffDemo.now();
    const snapshot=localStorage.getItem(leTanStorageKey);
    const data=StaffDemo.parse(snapshot);
    if(snapshot!==leTanSavedSnapshot)leTanState=loadLeTanData();
    const visits=roomStays(leTanAppointments());
    const list=new Map(catalog.rooms.map(r=>[r.id,r]));
    for(const r of data.rooms||[]){
        const id=r.Ma_Phong||r.id;
        if(id && (r.Ma_CN||r.branchCode||r.branch)===leTanBranch)
            list.set(id,{...list.get(id),...r,id});
    }
    // Lịch cũ có thể tham chiếu phòng ngoài danh mục hiện tại.
    for(const {id,booking,line} of visits){
        if(list.has(id))continue;
        const type=catalog.types.find(t=>normalize(line.name).includes(normalize(t.title.replace(/^Phòng /,''))));
        list.set(id,{id,title:booking.roomName||line.name||id,Ma_Loai_Phong:type?.id,roomType:booking.roomType});
    }
    return [...list.values()].map(r=>roomData(r,visits,data.cleaning?.[r.id]));
}

root.innerHTML=`<div class="rm-counts" aria-label="Số phòng theo trạng thái"></div>
<section class="staff-card rm-map">
    <header><h2>Sơ đồ phòng</h2><span id="rm-total" role="status"></span></header>
    <div class="rm-filters">
        <label>Tìm mã phòng<input type="search" placeholder="Nhập mã phòng" id="rm-search"></label>
        <label>Loại phòng<select id="rm-type"></select></label>
        <label>Trạng thái<select id="rm-state"><option value="">Tất cả trạng thái</option>
        ${Object.entries(states).map(([k,label])=>`<option value="${k}">${label}</option>`).join('')}</select></label>
        <button class="staff-button staff-button-light" id="rm-clear">Xóa bộ lọc</button>
    </div>
    <div class="rm-key">${Object.entries(states).map(([k,title])=>`<span class="rm-${k}">${title}</span>`).join('')}</div>
    <div class="rm-groups"></div>
</section>`;
const search=root.querySelector('#rm-search'),typeFilter=root.querySelector('#rm-type'),stateFilter=root.querySelector('#rm-state');
function draw(){
    const query=normalize(search.value.trim());
    const visible=rows.filter(r=>normalize(r.id).includes(query)&&(!typeFilter.value||typeFilter.value===r.group)
        &&(!stateFilter.value||stateFilter.value===r.state));
    root.querySelector('#rm-total').textContent=visible.length+' / '+rows.length+' phòng';
    root.querySelector('.rm-groups').innerHTML=[...new Set(visible.map(r=>r.group))].map(group=>{
        const members=visible.filter(r=>r.group===group);
        return `<section><h3>${esc(group)} <small>${members.length} phòng</small></h3><div class="rm-grid">
            ${members.map(r=>`<button type="button" class="rm-tile rm-${r.state}" data-room="${esc(r.id)}" aria-haspopup="dialog">
                ${bed}<strong>${esc(r.id)}</strong><span>${r.state==='clean'?r.cleanLabel:states[r.state]}</span>
                <small>${esc(hint(r))}</small></button>`).join('')}</div></section>`;
    }).join('')||`<p class="rm-empty">${rows.length?'Không có phòng khớp với bộ lọc.':'Chi nhánh chưa có dữ liệu phòng.'}</p>`;
}
function hint(r){
    if(r.state==='free')return r.next?(r.next.start<=now?'Đang giữ chỗ':'Đặt lúc '+r.next.start.slice(11,16)+' · '+leTanDate(r.next.start).slice(0,5)):'Chưa có lịch tiếp';
    if(r.state==='stay')return r.current.booking.id;
    if(r.state==='clean')return r.cleanLabel==='Đang vệ sinh'&&r.started?'Từ '+r.started.slice(11,16):'Chưa thể nhận thú';
    return r.Trang_Thai||r.status;
}
function refresh(){
    try{
        rows=getRows();
    }catch{
        rows=[];
        if(document.querySelector('#rm-detail'))closeModal();
        root.querySelector('.rm-counts').replaceChildren();
        root.querySelector('#rm-total').textContent='';
        root.querySelector('.rm-groups').textContent='Không đọc được tình trạng phòng. Vui lòng tải lại trang.';
        return;
    }
    const chosen=typeFilter.value;
    typeFilter.innerHTML='<option value="">Tất cả loại phòng</option>'+[...new Set(rows.map(r=>r.group))]
        .map(group=>`<option>${esc(group)}</option>`).join('');
    if([...typeFilter.options].some(o=>o.value===chosen))typeFilter.value=chosen;
    root.querySelector('.rm-counts').innerHTML=Object.entries(states).map(([k,title])=>`
        <div class="staff-card rm-${k}"><i>${icon(symbols[k])}</i><span>${title}</span>
        <strong>${rows.filter(r=>r.state===k).length}</strong></div>`).join('');
    draw();
    if(document.querySelector('#rm-detail')){
        const room=rows.find(r=>r.id===selected);
        if(room)show(room);else closeModal();
    }
}

function fields(r){
    if(r.state==='closed')return [['Lý do đóng',r.reason||r.Trang_Thai||r.status],['Dự kiến mở lại',stamp(r.reopenAt)]];
    if(r.state==='clean')return [['Nhân viên phụ trách',leTanLabel(r.actor)||'Chưa phân công'],
        ['Bắt đầu vệ sinh',stamp(r.started)]];
    if(r.state==='stay'){
        const {booking,line,checkIn,end}=r.current;
        const owner=leTanCustomer(booking.customerId);
        const ids=line.pets?.map(p=>p.Ma_TC||p.id)||[line.Ma_TC||line.petId||booking.petId];
        const pets=ids.map(leTanPet).filter(p=>p&&p.ownerId===booking.customerId);
        return [['Mã lịch đặt',booking.id],['Khách hàng',[owner?.name,owner?.phone].filter(Boolean).join(' · ')],
            ...pets.map(p=>['Thú cưng',[p.name,p.id,p.breed,p.weight&&p.weight+' kg'].filter(Boolean).join(' · ')]),
            ['Nhận phòng',stamp(checkIn)],['Dự kiến trả phòng',stamp(end)]];
    }
    const limit=r.next?.start;
    return [['Trống từ',stamp(r.finished||r.readyAt)],['Còn khả dụng',!limit?'Chưa có lịch tiếp theo':
        limit<=now?'Đang giữ chỗ':`Từ bây giờ đến ${stamp(limit)}`]];
}
function schedule(r){
    const begin=day+' 00:00',end=shift(day,1)+' 00:00';
    const events=r.events.filter(e=>e.from<end&&(!e.to||e.to>begin));
    const ready=r.finished||r.readyAt;
    if(ready && ready>begin && ready<end && !events.some(e=>e.to===ready)){
        events.push({from:ready,to:ready,boundary:true});
        events.sort((a,b)=>a.from.localeCompare(b.from));
    }
    let cursor=begin;
    const items=[];
    function gap(to){
        if(to<=cursor)return;
        const unknown=cursor<now && !(r.finished && cursor>=r.finished) && !(r.readyAt && cursor>=r.readyAt);
        if(unknown&&to>now){
            items.push({kind:'closed',title:'Chưa có dữ liệu',from:cursor,to:now});
            cursor=now;
        }
        items.push({kind:unknown&&to<=now?'closed':'free',
            title:unknown&&to<=now?'Chưa có dữ liệu':cursor>now?'Trống theo lịch':'Phòng trống',from:cursor,to});
    }
    for(const e of events){
        gap(e.from);
        if(!e.boundary)items.push(e);
        if(!e.to||e.to>cursor)cursor=e.to||end;
    }
    gap(end);
    const week=monday(day);
    const weekButtons=dayNames.map((label,i)=>{
        const date=shift(week,i);
        return `<button data-day="${date}" aria-pressed="${date===day}">${label}<b>${date.slice(8)}</b></button>`;
    }).join('');
    const html=items.map(e=>`<li class="rm-${e.kind}"><b>${esc(e.title)}</b>
        <span>${e.unknown?'Chưa rõ giờ bắt đầu':esc(stamp(e.from))} → ${e.to?esc(stamp(e.to)):'Chưa xác định'}${e.estimated?' (dự kiến)':''}</span></li>`).join('');
    return `<div class="rm-week"><button data-shift="-7" aria-label="Tuần trước">${icon('chevron')}</button>
        <strong>${leTanDate(week).slice(0,5)} – ${leTanDate(shift(week,6))}</strong>
        <button data-shift="7" aria-label="Tuần sau">${icon('chevron')}</button></div>
        <div class="rm-days">${weekButtons}</div><ol class="rm-line" aria-live="polite">${html}</ol>`;
}
function show(r){
    selected=r.id;
    const hourly=r.type?.Gia_Theo_Gio,nightly=r.type?.Gia_Theo_Dem??r.type?.price;
    const rates=[hourly!=null&&leTanMoney(hourly)+'/giờ',nightly!=null&&leTanMoney(nightly)+'/đêm'].filter(Boolean);
    const info=[['Loại phòng',r.group],['Sức chứa',r.capacity||r.type?.capacity],
        ['Giá lưu trú',rates.join(' · ')],['Khu vực',r.Khu_Vuc||leTanBranchName],...fields(r)];
    modal(`<section id="rm-detail">
        <header class="rm-${r.state}"><i>${bed}</i><div><h2>${esc(r.id)}${r.title&&r.title!==r.id?' · '+esc(r.title):''}</h2>
        <strong>${r.state==='clean'?r.cleanLabel:states[r.state]}</strong></div></header>
        <dl>${info.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value||'Chưa cập nhật')}</dd></div>`).join('')}</dl>
        ${r.next?`<button class="rm-upcoming" data-day="${esc(r.next.start.slice(0,10))}">
            <b>${r.next.start>now?'Lịch tiếp theo':'Đã giữ chỗ'} · ${esc(r.next.booking.id)}</b>
            <span>${esc(stamp(r.next.start))} → ${esc(stamp(r.next.end))}</span>${icon('chevron')}</button>`:''}
        <div class="rm-tools"><h3>Lịch sử dụng phòng</h3>
            <input type="date" aria-label="Ngày cần xem" value="${day}" min="1900-01-01" max="9998-12-31"></div>
        <div id="rm-calendar">${schedule(r)}</div></section>`);
    const box=document.querySelector('#rm-detail'),date=box.querySelector('input');
    function changeDay(value,focus){
        if(!value||value<'1900-01-01'||value>'9998-12-31')return;
        day=value;
        date.value=day;
        box.querySelector('#rm-calendar').innerHTML=schedule(r);
        if(focus)box.querySelector(focus)?.focus({preventScroll:true});
    }
    box.addEventListener('click',e=>{
        const button=e.target.closest('button');
        if(!button)return;
        const step=button.dataset.shift;
        if(step)changeDay(shift(day,Number(step)),`[data-shift="${step}"]`);
        else changeDay(button.dataset.day,'.rm-days [aria-pressed=true]');
    });
    date.onchange=()=>changeDay(date.value);
}
search.oninput=typeFilter.onchange=stateFilter.onchange=draw;
root.querySelector('#rm-clear').onclick=()=>{
    search.value=typeFilter.value=stateFilter.value='';
    draw();
};
root.addEventListener('click',e=>{
    const tile=e.target.closest('[data-room]');
    if(!tile)return;
    if(now!==StaffDemo.now())refresh();
    const r=rows.find(x=>x.id===tile.dataset.room);
    if(r){day=StaffDemo.today();show(r);}
});
window.addEventListener('storage',e=>{if(e.key===leTanStorageKey||!e.key)refresh();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
refresh();
})();
