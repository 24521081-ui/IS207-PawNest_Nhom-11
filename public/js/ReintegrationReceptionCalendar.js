'use strict';

// Read-only presentation. No availability algorithm, reservation, business write or persistent read tracking.
window.ReceptionCalendar = (() => {
    const mounted = new WeakMap(), ZONE = 'Asia/Ho_Chi_Minh';
    const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const day = value => new Intl.DateTimeFormat('sv-SE',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
    const time = value => new Intl.DateTimeFormat('en-GB',{timeZone:ZONE,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value));
    const label = date => date.split('-').reverse().join('/');
    const addDays = (date,n) => day(new Date(Date.parse(`${date}T12:00:00+07:00`)+n*86400000));
    const weekStart = date => addDays(date,-new Date(`${date}T12:00:00+07:00`).getUTCDay());
    const minutes = clock => Number(clock.slice(0,2))*60+Number(clock.slice(3,5));
    const money = value => value == null ? 'Chưa có đơn giá' : `${new Intl.NumberFormat('vi-VN').format(Number(value))} ₫`;
    const paths = {
        in:'M3 3v18M21 12H7m5-5-5 5 5 5',out:'M3 3v18M7 12h14m-5-5 5 5-5 5',
        warning:'m12 3 10 18H2L12 3Z M12 8v6m0 3v1',search:'m21 21-5-5M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14',
        filter:'M4 6h16M7 12h10m-7 6h4'
    };
    const icon = name => window.DesktopApp
        ? DesktopApp.icon(({in:'receive',out:'handover',warning:'alert'})[name] || name).firstElementChild.outerHTML
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || ''}"/></svg>`;
    const stampValid = value => typeof value === 'string' && /(?:Z|[+-]\d\d:\d\d)$/.test(value) && Number.isFinite(Date.parse(value));

    function mount(root, {snapshot = null, now = () => new Date(), bucketMinutes = 60, loadState = 'unconnected', onAction = null, onSelectBooking = null} = {}) {
        mounted.get(root)?.destroy();
        const controller = new AbortController(), signal = controller.signal;
        let data = null, invalid = false, sourceState = loadState, sourceError = '', busyAction = false;
        function accept(snapshot) { try {
            data=null;invalid=false;
            if (snapshot) {
                data = JSON.parse(JSON.stringify(snapshot));
                if (!data.branch || !Array.isArray(data.bookings) || data.bookings.some(b=>!b.id || !stampValid(b.receiveAt) || !stampValid(b.handoverAt))) throw Error('Invalid view model');
                // Join duplicates must not inflate counts. Preserve one booking per identifier.
                data.bookings = [...new Map(data.bookings.filter(b=>b.branch===data.branch).map(b=>[b.id,b])).values()];
            }
        } catch { data=null; invalid=true; }
        }
        accept(snapshot);
        const query = new URLSearchParams(location.search);
        let date = /^\d{4}-\d{2}-\d{2}$/.test(query.get('date') || '') && Number.isFinite(Date.parse(query.get('date'))) ? query.get('date') : day(now());
        let view = ['day','week','list'].includes(query.get('view')) ? query.get('view') : 'week';
        let search = query.get('q') || '', kind = ['Grooming','Lưu trú','Kết hợp'].includes(query.get('kind')) ? query.get('kind') : 'all';
        let eventType = ['receive','handover'].includes(query.get('queue')) ? query.get('queue') : 'all';
        const serviceGroup = ['grooming','stay','combined'].includes(query.get('group')) ? query.get('group') : '';
        let servingOnly = query.get('serving') === '1';
        let pendingOnly = query.get('pending') === '1';
        let upcomingOnly = query.get('upcoming') === '1';
        let slotFilter = /^([01]\d|2[0-3]):00$/.test(query.get('slot') ?? '') ? minutes(query.get('slot')) : null;
        const launchDay = query.has('date') && (pendingOnly || upcomingOnly);
        let attention = false, filtersOpen = false, selectedGroup = null, selectedBooking = null, editing = false;
        let draftDate = null, draftSlot = null, disposition = 'return', agreed = false;
        let canvasWidth = 0, scrollBeforePanel = 0, returnKey = null, tooltipTimer, searchTimer;
        let panelScroll = 0;
        const bucket = [30,60,120].includes(bucketMinutes) ? bucketMinutes : 60;
        const allBookings = () => data?.bookings || [];
        const bookingById = id => allBookings().find(b=>b.id===id);
        const range = () => view === 'day' || (view === 'list' && launchDay) ? [date,date] : [weekStart(date),addDays(weekStart(date),6)];
        const cancelled = b => b.status === 'cancelled';
        const received = b => b.received === true || !!b.receivedAt;
        const handed = b => b.handedOver === true || !!b.handedOverAt;
        function warning(b) {
            if (cancelled(b)) return '';
            const stamp = now().getTime();
            if (!received(b) && stamp>Date.parse(b.receiveAt)) {
                const delay = Math.floor((stamp-Date.parse(b.receiveAt))/60000);
                return delay>=60 ? `Trễ ${Math.floor(delay/60)} giờ ${delay%60} phút` : `Trễ ${delay} phút`;
            }
            if (received(b) && !handed(b) && stamp>Date.parse(b.handoverAt)) {
                if (b.kind === 'Lưu trú' || b.kind === 'Kết hợp') return 'Quá giờ trả phòng';
                return b.pets?.some(p=>!p.completed) ? 'Grooming quá giờ dự kiến' : 'Chưa bàn giao sau giờ dự kiến';
            }
            return '';
        }
        function status(b,type) {
            if (cancelled(b)) return b.statusLabel || 'Đã hủy';
            if (type === 'receive') return received(b) ? 'Đã tiếp nhận' : 'Chờ tiếp nhận';
            if (handed(b)) return 'Đã bàn giao';
            if (!received(b)) return 'Chưa tiếp nhận';
            return b.pets?.some(p=>!p.completed) ? 'Đang phục vụ' : 'Chờ bàn giao';
        }
        function events() {
            const [from,to] = range(), q=search.trim().toLocaleLowerCase('vi');
            return allBookings().filter(b=>(kind === 'all' || b.kind===kind) && (!attention || warning(b)) &&
                (!servingOnly || (b.active && !cancelled(b) && !handed(b) && (!serviceGroup || b.servingGroups?.includes(serviceGroup)))) &&
                (!q || [b.id,b.customer?.name,b.customer?.phone,...(b.pets || []).map(p=>p.name)].join(' ').toLocaleLowerCase('vi').includes(q)))
                .flatMap(b=>(servingOnly?['handover']:['receive','handover']).filter(type=>eventType==='all'||type===eventType).map(type=>({
                    booking:b,type,at:type==='receive'?b.receiveAt:b.handoverAt,
                    pending:!cancelled(b) && !(type==='receive'?received(b):handed(b))
                }))).filter(e=>{
                    if (!servingOnly && (day(e.at)<from || day(e.at)>to)) return false;
                    if (slotFilter !== null && Math.floor(minutes(time(e.at))/60)*60 !== slotFilter) return false;
                    if (pendingOnly) return e.type === 'receive' ? e.booking.canCheckIn : e.booking.readyForHandover;
                    if (upcomingOnly) return e.pending && Date.parse(e.at) >= +now()
                        && (e.booking.canCheckIn || (e.type === 'handover' && e.booking.received));
                    return true;
                })
                .sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.booking.id.localeCompare(b.booking.id)||a.type.localeCompare(b.type));
        }
        function groups() {
            const groups = new Map();
            for (const event of events()) {
                const slot = Math.floor(minutes(time(event.at))/bucket)*bucket, key=`${day(event.at)}:${slot}`;
                if (!groups.has(key)) groups.set(key,{key,date:day(event.at),slot,events:[]});
                groups.get(key).events.push(event);
            }
            return [...groups.values()];
        }
        const clockLabel = minute => `${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}`;
        const count = (list,type) => { const entries=list.filter(e=>e.type===type); return `${entries.filter(e=>e.pending).length}/${entries.length}`; };
        function ratio(group,type) { return group.events.some(e=>e.type===type) ? `<span class="calendar-${type}">${icon(type==='receive'?'in':'out')}${count(group.events,type)}</span>` : ''; }
        function measure() { canvasWidth=Math.max(900,root.getBoundingClientRect().width); }
        function saveScroll() {
            const viewport=root.querySelector('.calendar-viewport');
            return {left:viewport?.scrollLeft || 0,top:viewport?.scrollTop || 0};
        }
        function hideTooltip() {
            clearTimeout(tooltipTimer);
            root.querySelectorAll('[aria-describedby="calendar-tooltip"]').forEach(el=>el.removeAttribute('aria-describedby'));
            const tooltip=root.querySelector('.calendar-tooltip'); if (tooltip) tooltip.hidden=true;
        }
        function render({focus = null, reveal = false} = {}) {
            hideTooltip(); const scroll=saveScroll();
            const [from,to]=range(), list=events(), grouped=groups();
            root.className=`calendar-workspace ${selectedGroup || selectedBooking ? 'has-panel' : ''}`;
            root.innerHTML=`<div class="calendar-toolbar">
                <button type="button" data-nav="today">Hôm nay</button>
                <button type="button" data-nav="previous" aria-label="Trước">‹</button><button type="button" data-nav="next" aria-label="Sau">›</button>
                <label class="calendar-date"><span aria-hidden="true">${view==='day'?label(date):`${label(from).slice(0,5)}–${label(to)}`}</span><input type="date" value="${date}" aria-label="Ngày đang xem"></label>
                <label class="calendar-search">${icon('search')}<input type="search" value="${escape(search)}" placeholder="Tìm kiếm" aria-label="Tìm lịch hẹn"></label>
                <button type="button" data-filters aria-expanded="${filtersOpen}" aria-controls="calendar-filters">${icon('filter')}Bộ lọc${pendingOnly || upcomingOnly || servingOnly ? ' · Đang lọc' : ''}</button>
                <select aria-label="Chế độ xem"><option value="week" ${view==='week'?'selected':''}>Tuần</option><option value="day" ${view==='day'?'selected':''}>Ngày</option><option value="list" ${view==='list'?'selected':''}>Danh sách</option></select>
            </div>
            <div class="calendar-filters" id="calendar-filters" ${filtersOpen?'':'hidden'}>
                <label>Dịch vụ<select aria-label="Lọc dịch vụ"><option value="all">Tất cả dịch vụ</option>${['Grooming','Lưu trú','Kết hợp'].map(k=>`<option ${kind===k?'selected':''}>${k}</option>`).join('')}</select></label>
                <label>Loại lịch<select aria-label="Lọc loại lịch"><option value="all">Tất cả</option><option value="receive" ${eventType==='receive'?'selected':''}>Tiếp nhận</option><option value="handover" ${eventType==='handover'?'selected':''}>Bàn giao</option></select></label>
                <label class="calendar-check"><input type="checkbox" data-attention ${attention?'checked':''}>Cần kiểm tra</label>
                <button type="button" data-clear-filters>Xóa bộ lọc</button>
            </div>
            <div class="calendar-body"><div class="calendar-viewport" tabindex="0" aria-label="${view==='week'?'Calendar tuần':'Danh sách lịch hẹn'}">
                ${view==='week'?grid(grouped):table(list)}
                ${sourceState==='loading'?'<p class="calendar-empty" role="status">Đang tải lịch hẹn…</p>':sourceState==='error'?`<p class="calendar-empty" role="alert">${escape(sourceError || 'Không tải được lịch hẹn.')} <button type="button" data-source-retry>Thử lại</button></p>`:!data?`<p class="calendar-empty" role="status">${invalid?'Dữ liệu lịch hẹn chưa hợp lệ.':'Chưa kết nối nguồn lịch hẹn.'}</p>`:!list.length?'<p class="calendar-empty" role="status">Không có lịch phù hợp.</p>':''}
            </div>${selectedGroup || selectedBooking ? panel() : ''}</div>
            <div class="calendar-legend" aria-label="Chú giải"><span class="calendar-receive">${icon('in')}Tiếp nhận</span><span class="calendar-handover">${icon('out')}Bàn giao</span><span><i class="calendar-unread" aria-hidden="true"></i>Chưa xem</span><span class="calendar-warning">${icon('warning')}Cần kiểm tra</span></div>
            <div class="calendar-tooltip" id="calendar-tooltip" role="tooltip" hidden></div>`;
            const viewport=root.querySelector('.calendar-viewport'); viewport.scrollLeft=scroll.left; viewport.scrollTop=scroll.top;
            const panelList=root.querySelector('.calendar-panel-content'); if(panelList) panelList.scrollTop=panelScroll;
            if (reveal && selectedGroup) revealGroup();
            if(focus) root.querySelector(focus)?.focus({preventScroll:true});
        }
        function grid(grouped) {
            const start=Math.min(480,...grouped.map(g=>Math.floor(g.slot/60)*60));
            const end=Math.max(1080,...grouped.map(g=>Math.ceil((g.slot+bucket)/60)*60));
            const available=root.getBoundingClientRect().height-120-(filtersOpen?68:0);
            const hourHeight=Math.max(bucket===30?88:48,available/((end-start)/60));
            const height=(end-start)/60*hourHeight, days=Array.from({length:7},(_,i)=>addDays(weekStart(date),i));
            const col=(canvasWidth-56)/7, current=now(), currentMinute=minutes(time(current));
            return `<div class="calendar-canvas" style="width:${canvasWidth}px;--hour:${hourHeight}px;--column:${col}px">
                <div class="calendar-days"><div></div>${days.map((d,i)=>`<div><small>${['CN','T2','T3','T4','T5','T6','T7'][i]}</small><span class="${d===day(current)?'is-today':''}">${Number(d.slice(-2))}</span></div>`).join('')}</div>
                <div class="calendar-grid" style="height:${height}px"><div class="calendar-time-axis">${Array.from({length:(end-start)/60+1},(_,i)=>`<time style="top:${i*hourHeight}px">${clockLabel(start+i*60)}</time>`).join('')}</div>
                    <div class="calendar-columns">${days.map(d=>`<div class="calendar-day-column" data-date="${d}"></div>`).join('')}</div>
                    ${Array.from({length:(end-start)/60+1},(_,i)=>`<div class="calendar-hour-line" style="top:${i*hourHeight}px" aria-hidden="true"></div>`).join('')}
                    ${grouped.map(g=>{
                        const total=new Set(g.events.map(e=>e.booking.id)).size;
                        return `<button type="button" data-group="${g.key}" class="calendar-group ${selectedGroup===g.key?'is-selected':''} ${g.events.every(e=>!e.pending)?'is-settled':''}" style="left:${56+days.indexOf(g.date)*col+3}px;top:${(g.slot-start)/60*hourHeight+3}px;width:${col-6}px;height:${bucket/60*hourHeight-6}px" aria-pressed="${selectedGroup===g.key}" aria-label="${label(g.date)} ${clockLabel(g.slot)}, ${total} lịch hẹn">
                            <span>${total} lịch hẹn</span><span class="calendar-ratios">${ratio(g,'receive')}${ratio(g,'handover')}</span>
                            ${g.events.some(e=>e.booking.unread===true)?'<i class="calendar-unread" aria-label="Có lịch chưa xem"></i>':''}
                            ${g.events.some(e=>warning(e.booking))?`<i class="calendar-group-warning calendar-warning" aria-label="Cần kiểm tra">${icon('warning')}</i>`:''}
                        </button>`;
                    }).join('')}
                    ${days.includes(day(current))&&currentMinute>=start&&currentMinute<end?`<div class="calendar-current" style="left:${56+days.indexOf(day(current))*col}px;width:${col}px;top:${(currentMinute-start)/60*hourHeight}px" aria-hidden="true"></div>`:''}
                </div></div>`;
        }
        function table(list) {
            return `<table class="calendar-list"><thead><tr><th>Thời gian</th><th>Khách hàng</th><th>Loại lịch</th><th>Trạng thái</th></tr></thead><tbody>${list.map(e=>`<tr class="${e.booking.unread===true?'is-unread':''}"><td><time datetime="${escape(e.at)}">${time(e.at)}<small>${label(day(e.at))}</small></time></td><td><button type="button" data-booking="${escape(e.booking.id)}" data-event-type="${e.type}">${escape(e.booking.customer?.name || 'Chưa có tên khách')}</button><small>${escape(e.booking.kind)} · ${escape((e.booking.pets || []).map(p=>p.name).join(', '))}</small></td><td class="calendar-${e.type}">${icon(e.type==='receive'?'in':'out')}${e.type==='receive'?'Tiếp nhận':'Bàn giao'}</td><td>${escape(status(e.booking,e.type))}${warning(e.booking)?`<small class="calendar-warning">${icon('warning')}${escape(warning(e.booking))}</small>`:''}</td></tr>`).join('')}</tbody></table>`;
        }
        function panel() {
            const group=groups().find(g=>g.key===selectedGroup), booking=bookingById(selectedBooking);
            let title=booking?'Chi tiết lịch hẹn':group?`${clockLabel(group.slot)} · ${label(group.date)}`:'Nhóm lịch hẹn';
            let content='',footer='';
            if(booking && editing) {
                ({content,footer}=editor(booking));
            } else if(booking) {
                content=`${selectedGroup?'<button type="button" class="calendar-back" data-back>‹ Quay lại</button>':''}
                    <h3>${escape(booking.customer?.name || 'Chưa có tên khách')}</h3><p>${escape(booking.customer?.phone || '')}</p><p class="calendar-kind">${escape(booking.kind)} · ${escape((booking.pets || []).map(p=>p.name).join(', '))}</p>
                    <div class="calendar-booking-times"><div><small>Tiếp nhận</small><strong>${time(booking.receiveAt)}</strong><small>${label(day(booking.receiveAt))}</small><small>${escape(status(booking,'receive'))}</small></div>
                        <div><small>${booking.kind==='Grooming'?'Bàn giao dự kiến':'Trả phòng dự kiến'}</small><strong>${time(booking.handoverAt)}</strong><small>${label(day(booking.handoverAt))}</small><small>${escape(status(booking,'handover'))}</small></div></div>
                    ${warning(booking)?`<p class="calendar-warning">${icon('warning')}${escape(warning(booking))}</p>`:''}
                    <h4>Thú cưng & dịch vụ</h4><ul class="calendar-pets">${(booking.pets || []).map(p=>`<li><span>${escape(p.name)}</span><span>${escape(p.service)}</span><small>${escape(p.employeeName || 'Chưa phân công')}${p.room?` · ${escape(p.room)}`:''}</small></li>`).join('')}</ul>
                    ${booking.deposit!=null?`<p class="calendar-finance">Đã đặt cọc <span>${money(booking.deposit)}</span></p>`:''}`;
                if(!cancelled(booking)&&!received(booking)) {
                    const late=now().getTime()>Date.parse(booking.receiveAt);
                    footer=`${late&&booking.kind==='Grooming'?'<button type="button" data-edit>Kiểm tra giờ Grooming</button>':''}<p class="calendar-blocked">Chưa kết nối thao tác tiếp nhận và hủy lịch.</p>`;
                }
                if(onAction){
                    footer=`${!cancelled(booking)&&!received(booking)&&booking.kind==='Grooming'?'<button type="button" data-edit>Kiểm tra giờ Grooming</button>':''}${booking.canConfirm?`<button type="button" data-live-action="xac-nhan-lich" ${busyAction||sourceState!=='ready'?'disabled':''}>Xác nhận lịch</button>`:''}${booking.canCheckIn?`<button type="button" data-live-action="check-in" ${busyAction||sourceState!=='ready'?'disabled':''}>Tiếp nhận</button>`:''}${booking.serviceUrl?`<a class="calendar-live-link" href="${escape(booking.serviceUrl)}">Xử lý lịch đặt</a>`:''}`;
                }
            } else if(group) {
                content=['receive','handover'].filter(type=>group.events.some(e=>e.type===type)).map(type=>`<section class="calendar-group-section"><h3 class="calendar-${type}">${icon(type==='receive'?'in':'out')}${type==='receive'?'Tiếp nhận':'Bàn giao'}<small>${count(group.events,type)}</small></h3>
                    ${group.events.filter(e=>e.type===type).map(e=>`<button type="button" data-booking="${escape(e.booking.id)}" data-event-type="${type}" class="calendar-booking-row ${e.booking.unread===true?'is-unread':''}"><span>${escape(e.booking.customer?.name)}</span><small>${time(e.at)} · ${escape(e.booking.kind)} · ${e.booking.pets?.length || 0} thú cưng</small><small>${escape(status(e.booking,type))}</small>${e.booking.unread===true?'<i class="calendar-unread" aria-label="Chưa xem"></i>':''}${warning(e.booking)?`<small class="calendar-warning">${escape(warning(e.booking))}</small>`:''}</button>`).join('')}</section>`).join('');
            }
            return `<aside class="calendar-panel" aria-labelledby="calendar-panel-title"><header><h2 id="calendar-panel-title" tabindex="-1">${title}</h2><button type="button" data-close aria-label="Đóng chi tiết">${window.DesktopApp ? icon('close') : '×'}</button></header><div class="calendar-panel-content">${content}</div><footer>${footer}</footer></aside>`;
        }
        function editor(booking) {
            // Alternative times and quotes are supplied data, never inferred from visible calendar events.
            const options=(data?.alternatives?.[booking.id] || []), usable=options.filter(o=>stampValid(o.startAt)&&stampValid(o.endAt)&&Date.parse(o.startAt)>=now().getTime()).sort((a,b)=>Date.parse(a.startAt)-Date.parse(b.startAt));
            const dates=[...new Set(usable.map(o=>day(o.startAt)))].sort();
            if(!draftDate) draftDate=dates[0] || day(now());
            if(!draftSlot) draftSlot=usable.find(o=>day(o.startAt)===draftDate)?.id || null;
            const selected=usable.find(o=>o.id===draftSlot);
            const start=weekStart(draftDate), dateControls=`<div class="calendar-option-navigation"><button type="button" data-option-week="-1" aria-label="Tuần phương án trước">‹</button><label><span>${label(start)}–${label(addDays(start,6))}</span><input type="date" aria-label="Ngày thay thế" value="${draftDate}"></label><button type="button" data-option-week="1" aria-label="Tuần phương án sau">›</button></div>
                <div class="calendar-option-days">${Array.from({length:7},(_,i)=>addDays(start,i)).map((d,i)=>`<button type="button" data-option-date="${d}" ${dates.includes(d)?'':'disabled'} aria-pressed="${draftDate===d}"><small>${['CN','T2','T3','T4','T5','T6','T7'][i]}</small>${Number(d.slice(-2))}</button>`).join('')}</div>`;
            const slots=usable.filter(o=>day(o.startAt)===draftDate);
            const canStay=selected?.canHold===true&&day(selected.startAt)===day(now());
            if(!canStay) disposition='return';
            return {content:`<h3>${escape(booking.customer?.name)}</h3><p class="calendar-kind">${escape(booking.kind)} · ${escape((booking.pets || []).map(p=>p.name).join(', '))}</p>
                <p class="calendar-warning">${icon('warning')}Cần điều chỉnh giờ Grooming</p><h4>Ngày thay thế</h4>${dateControls}
                ${!dates.length?'<p class="calendar-empty" role="status">Chưa có nguồn thời gian khả dụng.</p>':`<h4>Giờ bắt đầu</h4><div class="calendar-option-slots" role="radiogroup" aria-label="Giờ bắt đầu">${slots.map(o=>`<label><input type="radio" name="calendar-slot" value="${escape(o.id)}" ${draftSlot===o.id?'checked':''}><span>${time(o.startAt)}</span></label>`).join('')}</div>${!slots.length?'<p>Chưa có phương án cho ngày này.</p>':''}`}
                ${selected?`<p class="calendar-finance">Bàn giao dự kiến <span>${time(selected.endAt)} · ${label(day(selected.endAt))}</span></p><fieldset class="calendar-disposition"><legend class="calendar-sr-only">Phương án tiếp nhận</legend>
                    <label><input type="radio" name="calendar-disposition" value="return" ${disposition==='return'?'checked':''}>Khách quay lại lúc ${time(selected.startAt)}</label>
                    <label><input type="radio" name="calendar-disposition" value="stay" ${disposition==='stay'?'checked':''} ${canStay?'':'disabled'}>Gửi thú cưng tại chi nhánh</label></fieldset>
                    <p class="calendar-finance">${disposition==='stay'?'Phụ phí trông giữ':'Phụ phí đổi lịch'}<span>${money(selected.fees?.[disposition])}</span></p><p>Tiền cọc được giữ nguyên</p>
                    <label class="calendar-check"><input type="checkbox" data-agreed ${agreed?'checked':''}>Khách đồng ý phương án và phụ phí</label>`:''}`,
                footer:'<p class="calendar-blocked">Chưa kết nối xác nhận đổi lịch.</p><button type="button" disabled>Xác nhận đổi lịch</button><button type="button" data-back>Quay lại</button>'};
        }
        function revealGroup() {
            const viewport=root.querySelector('.calendar-viewport'), el=[...root.querySelectorAll('[data-group]')].find(el=>el.dataset.group===selectedGroup);
            if(!el) return;
            const box=el.getBoundingClientRect(), area=viewport.getBoundingClientRect();
            if(box.right>area.right-8) viewport.scrollLeft+=box.right-area.right+8;
            if(box.left<area.left+60) viewport.scrollLeft-=area.left+60-box.left;
        }
        function close() {
            selectedGroup=selectedBooking=null; editing=false; panelScroll=0;
            render(); const viewport=root.querySelector('.calendar-viewport'); viewport.scrollLeft=scrollBeforePanel;
            if(returnKey) [...root.querySelectorAll('[data-group],[data-booking]')].find(el=>el.dataset[returnKey.type]===returnKey.id && (!returnKey.eventType || el.dataset.eventType===returnKey.eventType))?.focus({preventScroll:true});
        }
        function resetPanel() { selectedGroup=selectedBooking=null; editing=false; panelScroll=0; }
        function tooltipFor(button) {
            if(selectedGroup || selectedBooking) return;
            hideTooltip(); tooltipTimer=setTimeout(()=>{
                const group=groups().find(g=>g.key===button.dataset.group); if(!group||!button.isConnected) return;
                const tooltip=root.querySelector('.calendar-tooltip');
                tooltip.textContent=`${label(group.date)} · ${clockLabel(group.slot)}–${clockLabel(group.slot+bucket)} · Tiếp nhận ${group.events.filter(e=>e.type==='receive').length} · Bàn giao ${group.events.filter(e=>e.type==='handover').length}${group.events.some(e=>warning(e.booking))?' · Cần kiểm tra':''}`;
                tooltip.hidden=false; const box=button.getBoundingClientRect(), tip=tooltip.getBoundingClientRect();
                tooltip.style.left=`${Math.max(8,Math.min(innerWidth-tip.width-8,box.left))}px`;
                tooltip.style.top=`${box.bottom+tip.height+12<innerHeight?box.bottom+8:Math.max(8,box.top-tip.height-8)}px`;
                button.setAttribute('aria-describedby','calendar-tooltip');
            },425);
        }
        root.addEventListener('click',event=>{
            const dateField=event.target.closest('.calendar-date,.calendar-option-navigation label');
            if(dateField) {try{dateField.querySelector('input').showPicker?.();}catch{dateField.querySelector('input').focus();} return;}
            const button=event.target.closest('button'); if(!button||button.disabled) return;
            if(button.hasAttribute('data-source-retry')){root.dispatchEvent(new CustomEvent('reception-retry',{bubbles:true}));return;}
            if(button.dataset.liveAction&&onAction&&!busyAction&&sourceState==='ready'){
                busyAction=true;const id=selectedBooking;render();
                Promise.resolve().then(()=>onAction(button.dataset.liveAction,id)).catch(error=>notify(error.message)).finally(()=>{busyAction=false;render();});return;
            }
            if(button.hasAttribute('data-close')) return close();
            if(button.hasAttribute('data-back')) {if(editing) editing=false; else selectedBooking=null; panelScroll=0; render({focus:'#calendar-panel-title'}); return;}
            if(button.dataset.nav) {
                date=button.dataset.nav==='today'?day(now()):addDays(date,(button.dataset.nav==='next'?1:-1)*(view==='day'?1:7));
                resetPanel(); render({focus:`[data-nav="${button.dataset.nav}"]`}); return;
            }
            if(button.hasAttribute('data-filters')) {filtersOpen=!filtersOpen;render({focus:'[data-filters]'});return;}
            if(button.hasAttribute('data-clear-filters')) {kind='all';eventType='all';attention=pendingOnly=upcomingOnly=servingOnly=false;slotFilter=null;resetPanel();render({focus:'[data-clear-filters]'});return;}
            if(button.dataset.group) {
                if(selectedGroup===button.dataset.group) return close();
                if(!selectedGroup&&!selectedBooking) scrollBeforePanel=saveScroll().left;
                selectedGroup=button.dataset.group; selectedBooking=null;editing=false;panelScroll=0;returnKey={type:'group',id:selectedGroup};
                render({focus:'#calendar-panel-title',reveal:true});return;
            }
            if(button.dataset.booking) {
                if(!selectedGroup&&!selectedBooking) {scrollBeforePanel=saveScroll().left;returnKey={type:'booking',id:button.dataset.booking,eventType:button.dataset.eventType};}
                panelScroll=0;selectedBooking=button.dataset.booking;editing=false;render({focus:'#calendar-panel-title'});
                if(onSelectBooking)Promise.resolve().then(()=>onSelectBooking(button.dataset.booking)).catch(error=>notify(error.message));return;
            }
            if(button.hasAttribute('data-edit')) {
                const b=bookingById(selectedBooking); if(!b||b.kind!=='Grooming'||b.receivedAt||cancelled(b)) return;
                editing=true;draftDate=draftSlot=null;agreed=false;disposition='return';panelScroll=0;render({focus:'#calendar-panel-title'});return;
            }
            if(button.dataset.optionDate) {draftDate=button.dataset.optionDate;draftSlot=null;agreed=false;render({focus:`[data-option-date="${draftDate}"]`});return;}
            if(button.dataset.optionWeek) {draftDate=addDays(weekStart(draftDate),Number(button.dataset.optionWeek)*7);draftSlot=null;agreed=false;render();}
        },{signal});
        root.addEventListener('input',event=>{
            if(event.target.matches('.calendar-search input')) {search=event.target.value;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{resetPanel();render({focus:'.calendar-search input'});},180);}
        },{signal});
        root.addEventListener('change',event=>{
            const el=event.target;
            if(el.matches('.calendar-date input')) {if(el.value){date=el.value;resetPanel();render();}return;}
            if(el.matches('[aria-label="Chế độ xem"]')) {view=el.value;resetPanel();render({focus:'[aria-label="Chế độ xem"]'});return;}
            if(el.matches('[aria-label="Lọc dịch vụ"]')) {kind=el.value;resetPanel();render({focus:'[aria-label="Lọc dịch vụ"]'});return;}
            if(el.matches('[aria-label="Lọc loại lịch"]')) {eventType=el.value;resetPanel();render({focus:'[aria-label="Lọc loại lịch"]'});return;}
            if(el.hasAttribute('data-attention')) {attention=el.checked;resetPanel();render({focus:'[data-attention]'});return;}
            if(el.matches('[aria-label="Ngày thay thế"]')) {if(el.value){draftDate=el.value;draftSlot=null;agreed=false;render();}return;}
            if(el.name==='calendar-slot') {draftSlot=el.value;agreed=false;render({focus:`[name="calendar-slot"][value="${CSS.escape(draftSlot)}"]`});return;}
            if(el.name==='calendar-disposition') {disposition=el.value;agreed=false;render({focus:`[name="calendar-disposition"][value="${disposition}"]`});return;}
            if(el.hasAttribute('data-agreed')) {agreed=el.checked;}
        },{signal});
        root.addEventListener('pointerover',event=>{const el=event.target.closest('[data-group]');if(el&&!el.contains(event.relatedTarget))tooltipFor(el);},{signal});
        root.addEventListener('pointerout',event=>{const el=event.target.closest('[data-group]');if(el&&!el.contains(event.relatedTarget))hideTooltip();},{signal});
        root.addEventListener('focusin',event=>{if(event.target.matches('[data-group]'))tooltipFor(event.target);},{signal});
        root.addEventListener('focusout',hideTooltip,{signal});
        root.addEventListener('scroll',event=>{hideTooltip();if(event.target.matches('.calendar-panel-content'))panelScroll=event.target.scrollTop;},{signal,capture:true});
        document.addEventListener('keydown',event=>{if(event.key==='Escape'&&(selectedGroup||selectedBooking)&&!document.querySelector('.desktop-app dialog[open]'))close();},{signal});
        let resizeTimer;
        const observer=new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{measure();render();},100);});
        observer.observe(root);
        measure(); render();
        const timer=setInterval(()=>{if(!editing&&!root.contains(document.activeElement))render();},60000);
        const api={update(snapshot,{state='ready',error=''}={}){if(snapshot || state==='ready')accept(snapshot);sourceState=state;sourceError=error;if(selectedBooking&&!bookingById(selectedBooking))resetPanel();render();},destroy(){clearInterval(timer);clearTimeout(resizeTimer);clearTimeout(searchTimer);hideTooltip();observer.disconnect();controller.abort();root.replaceChildren();mounted.delete(root);}};
        mounted.set(root,api);return api;
    }
    document.addEventListener('DOMContentLoaded',()=>{const root=document.getElementById('reception-calendar');if(root)mount(root);},{once:true});
    return {mount};
})();
