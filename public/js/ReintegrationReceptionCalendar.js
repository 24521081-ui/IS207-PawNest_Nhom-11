'use strict';

// Calendar presentation. The live adapter owns server actions and reloads the affected data.
window.ReceptionCalendar = (() => {
    const mounted = new WeakMap(), ZONE = 'Asia/Ho_Chi_Minh';
    const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const day = value => new Intl.DateTimeFormat('sv-SE',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
    const time = value => new Intl.DateTimeFormat('en-GB',{timeZone:ZONE,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value));
    const label = date => date.split('-').reverse().join('/');
    function weekLabel(from, to) {
        if (from.slice(0,7) === to.slice(0,7)) return `${from.slice(8)}–${label(to)}`;
        if (from.slice(0,4) === to.slice(0,4)) return `${label(from).slice(0,5)}–${label(to)}`;
        return `${label(from)}–${label(to)}`;
    }
    const addDays = (date,n) => day(new Date(Date.parse(`${date}T12:00:00+07:00`)+n*86400000));
    const weekStart = date => addDays(date,-new Date(`${date}T12:00:00+07:00`).getUTCDay());
    const minutes = clock => Number(clock.slice(0,2))*60+Number(clock.slice(3,5));
    const money = value => value == null ? 'Chưa có đơn giá' : `${new Intl.NumberFormat('vi-VN').format(Number(value))} ₫`;
    const paths = {
        in:'M3 3v18M21 12H7m5-5-5 5 5 5',out:'M3 3v18M7 12h14m-5-5 5 5-5 5',
        warning:'m12 3 10 18H2L12 3Z M12 8v6m0 3v1',search:'m21 21-5-5M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14',
        filter:'M4 6h16M7 12h10m-7 6h4', left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6', close:'m6 6 12 12M6 18 18 6'
    };
    const icon = name => window.DesktopApp && !['left','right'].includes(name)
        ? DesktopApp.icon(({in:'receive',out:'handover',warning:'alert'})[name] || name).firstElementChild.outerHTML
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || ''}"/></svg>`;
    const stampValid = value => typeof value === 'string' && /(?:Z|[+-]\d\d:\d\d)$/.test(value) && Number.isFinite(Date.parse(value));

    const searchKey = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'')
        .toLowerCase().replace(/đ/g,'d').trim().replace(/\s+/g,' ');
    function operatingMinute(at,type) {
        const clock=minutes(time(at));
        const end=minutes(source.reception.hours.close);
        return type==='handover' && clock===end && new Date(at).getUTCSeconds()===0 ? clock-1 : clock;
    }

    function mount(root, {snapshot = null, now = () => new Date(), bucketMinutes = 60, loadState = 'unconnected',
        onRange = null, onAction = null, onSelectBooking = null, onClose = null, panelOnly = false,
        onOptions = null, onReschedule = null, onBack = null} = {}) {
        mounted.get(root)?.destroy();
        const controller = new AbortController(), signal = controller.signal;
        let data = null, invalid = false, sourceState = loadState, sourceError = '', busyAction = false;
        function accept(snapshot) { try {
            data=null;invalid=false;
            if (snapshot) {
                data = JSON.parse(JSON.stringify(snapshot));
                if (!data.branch || !Array.isArray(data.bookings) || data.bookings.some(b=>!b.id || !stampValid(b.receiveAt) || !stampValid(b.handoverAt))) throw Error('Invalid view model');
                if (data.bookings.some(b=>b.branch!==data.branch) || new Set(data.bookings.map(b=>b.id)).size!==data.bookings.length) throw Error('Invalid booking identity');
            }
        } catch { data=null; invalid=true; }
        }
        accept(snapshot);
        const query = new URLSearchParams(location.search);
        const viewKey = !panelOnly && typeof source!=='undefined' && source.accountId
            ? `pawnest.calendar.view:${source.accountId}:${source.reception?.branchCode}` : '';
        const directView=['date','q','kind','view','queue','serving','pending','upcoming','slot'].some(key=>query.has(key));
        let saved={};
        try { if(viewKey && !directView) saved=JSON.parse(sessionStorage.getItem(viewKey)||'{}')||{}; } catch {}
        const storedDate=query.get('date')||saved.date;
        let date = /^\d{4}-\d{2}-\d{2}$/.test(storedDate || '') && Number.isFinite(Date.parse(storedDate)) ? storedDate : day(now());
        let view = ['day','list'].includes(query.get('view')||saved.view) ? 'day' : 'week';
        let search = query.get('q') || saved.search || '', kind = ['Grooming','Lưu trú','Kết hợp'].includes(query.get('kind')||saved.kind) ? query.get('kind')||saved.kind : 'all';
        let eventType = ['receive','handover'].includes(query.get('queue')||saved.eventType) ? query.get('queue')||saved.eventType : 'all';
        const serviceGroup = ['grooming','stay','combined'].includes(query.get('group')) ? query.get('group') : '';
        let servingOnly = query.get('serving') === '1';
        let pendingOnly = query.get('pending') === '1';
        let upcomingOnly = query.get('upcoming') === '1';
        let slotFilter = /^([01]\d|2[0-3]):00$/.test(query.get('slot') ?? '') ? minutes(query.get('slot')) : null;
        let attention = saved.attention===true, filtersOpen = false, selectedGroup = null, selectedBooking = null, editing = false, cancelling = false;
        let cancelOrigin = '', cancelReason = '';
        let draftDate = null, draftSlot = null, rescheduleKey = null;

        let quote = null, quoteVersion = 0, quoteBusy = false, quoteError = '', quoteLimit = null;
        let returnKey = null, opener = null, tooltipTimer, panelNotice = '', searchOpen = false;
        let currentDetail, detailError = '', detailPending = false, detailRequest = 0;
        const seen = new Set();
        const seenKey = typeof source !== 'undefined' && onAction ? `pawnest.calendar.seen:${source.accountId}:${source.reception?.branchCode}` : '';
        if (seenKey) {
            try { for (const key of JSON.parse(sessionStorage.getItem(seenKey) || '[]')) seen.add(key); } catch {}
        }
        const bookingVersion = b => `${b.id}:${b.receiveAt}:${b.handoverAt}`;
        const unread = b => b.unread === true && !seen.has(bookingVersion(b));
        function markSeen(booking) {
            if (!booking) return;
            seen.add(bookingVersion(booking));
            if (seenKey) {
                try { sessionStorage.setItem(seenKey, JSON.stringify([...seen].slice(-1000))); } catch {}
            }
        }
        let panelScroll = 0;
        const bucket = [30,60,120].includes(bucketMinutes) ? bucketMinutes : 60;
        const hours = typeof source !== 'undefined' ? source.reception?.hours : null;
        const open = minutes(hours?.open ?? ''), endOfDay = minutes(hours?.close ?? '');
        const allBookings = () => data?.bookings || [];
        const bookingById = id => allBookings().find(b=>b.id===id);
        const detailBooking = () => currentDetail ?? bookingById(selectedBooking);
        let lastRange='';
        const range = () => view === 'day' ? [date,date] : [weekStart(date),addDays(weekStart(date),6)];
        const cancelled = b => b.status === 'cancelled';
        const received = b => b.received === true || !!b.receivedAt;
        const handed = b => b.handedOver === true || !!b.handedOverAt;
        function warning(b,type) {
            if (cancelled(b) || handed(b) || !b.receiveAt || !b.handoverAt) return '';
            const stamp = now().getTime();
            if (type==='receive' && !received(b) && b.canCheckIn!==false && stamp>Date.parse(b.receiveAt)) {
                const current=minutes(time(stamp));
                if(day(stamp)!==day(b.receiveAt) || !(current>=open && current<endOfDay))return 'Quá giờ tiếp nhận';
                const delay = Math.floor((stamp-Date.parse(b.receiveAt))/60000);
                if (!delay) return 'Đến trễ dưới 1 phút';
                return delay>=60 ? `Đến trễ ${Math.floor(delay/60)} giờ ${delay%60} phút` : `Đến trễ ${delay} phút`;
            }
            if (type==='handover' && received(b) && !handed(b)) {
                if (stamp>Date.parse(b.handoverAt)) return 'Quá giờ bàn giao';
                if (b.roomDue && stamp>Date.parse(b.roomDue)) return 'Quá giờ trả phòng';
                if (b.groomingDue && stamp>Date.parse(b.groomingDue)) return 'Grooming quá giờ dự kiến';
            }
            return '';
        }
        function status(b,type) {
            if (cancelled(b)) return b.statusLabel || 'Đã hủy';
            if (type === 'receive') return received(b) ? 'Đã tiếp nhận' : b.status === 'Chờ Duyệt' ? 'Chờ xác nhận' : 'Chờ tiếp nhận';
            if (handed(b)) return 'Đã bàn giao';
            if (!received(b)) return 'Chưa tiếp nhận';
            if (['Chờ lập hóa đơn','Chờ thanh toán','Chờ bàn giao'].includes(b.stage)) return b.stage;
            if (b.active || (b.active === undefined && b.pets?.some(p=>!p.completed))) return 'Đang phục vụ';
            return b.pets?.some(p=>!p.completed) ? 'Chờ phục vụ' : 'Chờ bàn giao';
        }
        function statusMarkup(booking, type) {
            const value = status(booking,type);
            const tone = value==='Đã bàn giao' ? 'done' : ['Đã tiếp nhận','Đang phục vụ'].includes(value) ? 'active' : 'pending';
            return `<span class="calendar-state" data-tone="${tone}">${escape(value)}</span>`;
        }
        function checkInBlocked(booking) {
            if (!booking.receiveAt || !booking.handoverAt) return true;
            if (booking.kind === 'Grooming') return day(booking.receiveAt) !== day(now());
            if (+now() < Date.parse(booking.receiveAt) || +now() >= Date.parse(booking.handoverAt)) return true;
            return false;
        }
        function needsGroomingReschedule(booking) {
            return booking.kind==='Grooming' && !received(booking) && !cancelled(booking)
                && (booking.canCheckIn || !onAction) && Date.parse(booking.receiveAt)<Math.floor(+now()/60000)*60000;
        }
        function canEditGrooming(booking) {
            return needsGroomingReschedule(booking) || booking.kind==='Grooming' && booking.canCheckIn && Number(booking.rescheduleFees)>0;
        }
        function events() {
            const [from,to] = range(), q=searchKey(search);
            const phoneQuery = /^[+\d(). -]+$/.test(q) ? q.replace(/\D/g,'') : '';
            return allBookings().filter(b=>!cancelled(b) && (kind === 'all' || b.kind===kind || kind==='Grooming' && b.kind==='Kết hợp') &&
                (!servingOnly || (b.active && !cancelled(b) && !handed(b) && (!serviceGroup || b.servingGroups?.includes(serviceGroup)))) &&
                (!q || [b.id,b.customer?.name,b.customer?.phone,...(b.pets || []).map(p=>p.name)].some(value=>searchKey(value).includes(q))
                    || (phoneQuery && String(b.customer?.phone ?? '').replace(/\D/g,'').includes(phoneQuery))))
                .flatMap(b=>{
                    const current=b.appointments??[{id:b.id+':receive',type:'receive',at:b.receiveAt},{id:b.id+':handover',type:'handover',at:b.handoverAt}];
                    return current.filter(({type})=>(!servingOnly||type==='handover')&&(eventType==='all'||type===eventType)).map(event=>({
                        ...event,booking:b,pending:!(event.type==='receive'?received(b):handed(b))
                    }));
                }).filter(e=>{
                    if (attention && !warning(e.booking,e.type)) return false;
                    if (!servingOnly && (day(e.at)<from || day(e.at)>to)) return false;
                    if (slotFilter !== null && Math.floor(operatingMinute(e.at,e.type)/60)*60 !== slotFilter) return false;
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
                const minute=operatingMinute(event.at,event.type);
                if (minute<open || minute>=endOfDay) continue;
                const slot = open+Math.floor((minute-open)/bucket)*bucket, key=`${day(event.at)}:${slot}`;
                if (!groups.has(key)) groups.set(key,{key,date:day(event.at),slot,events:[]});
                groups.get(key).events.push(event);
            }
            return [...groups.values()];
        }
        function searchMarkup(list) {
            const matches = [...new Map(list.map(event=>[event.booking.id,event.booking])).values()];
            return `<div class="calendar-search">
                <button type="button" data-search-toggle aria-expanded="${searchOpen}" aria-controls="calendar-search-options">${icon('search')}Tìm kiếm</button>
                <div id="calendar-search-options" class="calendar-search-popover" ${searchOpen?'':'hidden'}>
                    <div class="calendar-search-field">
                        <input type="text" role="searchbox" value="${escape(search)}" placeholder="Nhập từ khóa" aria-label="Tìm lịch hẹn" autocomplete="off">
                        ${search?'<button type="button" data-search-clear aria-label="Xóa từ khóa">'+icon('close')+'</button>':''}
                    </div>
                    ${search.trim()?`<div class="calendar-search-results" aria-label="Kết quả tìm kiếm">${matches.map(b=>`<button type="button" data-booking="${escape(b.id)}"><span>${escape(b.customer?.name || b.id)}</span><small>${escape((b.pets ?? []).map(p=>p.name).join(', '))}</small></button>`).join('') || '<p role="status">Không có lịch phù hợp.</p>'}</div>`:''}
                </div>
            </div>`;
        }
        const clockLabel = minute => `${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}`;
        const count = (list,type) => { const entries=list.filter(e=>e.type===type); return `${entries.filter(e=>e.pending).length}/${entries.length}`; };
        function ratio(group,type) { return group.events.some(e=>e.type===type) ? `<span class="calendar-${type}">${icon(type==='receive'?'in':'out')}${count(group.events,type)}</span>` : ''; }
        function saveScroll() {
            const viewport=root.querySelector('.calendar-viewport');
            return {left:viewport?.scrollLeft || 0,top:viewport?.scrollTop || 0};
        }
        function rememberView() {
            if (!viewKey || directView) return;
            try { sessionStorage.setItem(viewKey,JSON.stringify({date,view,search,kind,eventType,attention,scroll:saveScroll()})); } catch {}
        }
        function hideTooltip() {
            clearTimeout(tooltipTimer);
            root.querySelectorAll('[aria-describedby="calendar-tooltip"]').forEach(el=>el.removeAttribute('aria-describedby'));
            const tooltip=root.querySelector('.calendar-tooltip'); if (tooltip) tooltip.hidden=true;
        }
        function positionFilters() {
            if (!filtersOpen) return;
            const popup = root.querySelector('#calendar-filters');
            const trigger = root.querySelector('[data-filters]');
            if (!popup || !trigger) return;
            const inset = 8, gap = 4;
            const anchor = trigger.getBoundingClientRect();
            const vw = document.documentElement.clientWidth;
            const vh = document.documentElement.clientHeight;
            const width = popup.offsetWidth;
            const height = popup.scrollHeight + popup.offsetHeight - popup.clientHeight;
            const below = Math.max(0,vh - anchor.bottom - gap - inset);
            const above = Math.max(0,anchor.top - gap - inset);
            const openAbove = height > below && above > below;
            const available = openAbove ? above : below;
            popup.style.left = `${Math.max(inset, Math.min(anchor.right - width, vw - width - inset))}px`;
            popup.style.top = `${openAbove ? Math.max(inset,anchor.top - gap - Math.min(height,available)) : anchor.bottom + gap}px`;
            popup.style.maxHeight = `${available}px`;
        }
        function render({focus = null} = {}) {
            if (panelOnly) {
                const entering = !root.querySelector('.calendar-panel');
                root.className = 'calendar-workspace calendar-panel-host';
                root.innerHTML = selectedBooking ? panel(entering) : '';
                const content = root.querySelector('.calendar-panel-content');
                if (content) content.scrollTop=panelScroll;
                if (focus) root.querySelector(focus)?.focus({preventScroll:true});
                return;
            }
            hideTooltip(); const scroll=saveScroll();
            const [from,to]=range();
            if(onRange && lastRange!==from+to) {
                lastRange=from+to;
                queueMicrotask(()=>{if(!signal.aborted && lastRange===from+to)onRange(from,to);});
            }
            const list=events(), grouped=groups();
            const entering = !root.querySelector('.calendar-panel');
            const filterCount=[kind!=='all',attention,eventType!=='all',slotFilter!==null,pendingOnly||upcomingOnly||servingOnly].filter(Boolean).length;
            root.className=`calendar-workspace ${selectedGroup || selectedBooking ? 'has-panel' : ''}`;
            root.innerHTML=`<div class="calendar-toolbar">
                <button type="button" data-nav="today">Hôm nay</button>
                <button type="button" data-nav="previous" aria-label="Trước">${icon('left')}</button><button type="button" data-nav="next" aria-label="Sau">${icon('right')}</button>
                <label class="calendar-date"><span aria-hidden="true">${view==='day'?label(date):weekLabel(from,to)}</span><input type="date" value="${date}" aria-label="Ngày đang xem"></label>
                ${searchMarkup(list)}
                <div class="calendar-filter-anchor">
                <button type="button" data-filters aria-expanded="${filtersOpen}" aria-controls="calendar-filters">${icon('filter')}Bộ lọc${filterCount?' ('+filterCount+')':''}</button>
                <div class="calendar-filters" id="calendar-filters" popover="manual" ${filtersOpen?'':'hidden'}>
                <label>Dịch vụ<select aria-label="Lọc dịch vụ"><option value="all">Tất cả dịch vụ</option>${['Grooming','Lưu trú','Kết hợp'].map(k=>`<option ${kind===k?'selected':''}>${k}</option>`).join('')}</select></label>
                <label class="calendar-check"><input type="checkbox" data-attention ${attention?'checked':''}>Cần kiểm tra</label>
                <button type="button" data-clear-filters>Xóa lọc</button>
                </div></div>
                <select aria-label="Chế độ xem"><option value="week" ${view==='week'?'selected':''}>Tuần</option><option value="day" ${view==='day'?'selected':''}>Ngày</option></select>
            </div>
            <div class="calendar-body"><div class="calendar-viewport" tabindex="0" aria-label="${view==='week'?'Calendar tuần':'Danh sách lịch hẹn'}">
                ${view==='week'?grid(grouped):table(list)}
                ${sourceState==='loading'?'<p class="calendar-empty" role="status">Đang tải lịch hẹn…</p>':sourceState==='error'?`<p class="calendar-empty" role="alert">${escape(sourceError || 'Không tải được lịch hẹn.')} <button type="button" data-source-retry>Thử lại</button></p>`:!data?`<p class="calendar-empty" role="status">${invalid?'Dữ liệu lịch hẹn chưa hợp lệ.':'Chưa kết nối nguồn lịch hẹn.'}</p>`:!(view==='week'?grouped:list).length?'<p class="calendar-empty" role="status">Không có lịch phù hợp.</p>':''}
            </div>${selectedGroup || selectedBooking ? panel(entering) : ''}</div>
            ${view==='week'?`<div class="calendar-legend" aria-label="Chú giải"><span class="calendar-receive">${icon('in')}Tiếp nhận</span><span class="calendar-handover">${icon('out')}Bàn giao</span><span><i class="calendar-unread" aria-hidden="true"></i>Chưa xem</span><span class="calendar-warning">${icon('warning')}Cần kiểm tra</span></div>`:''}
            <div class="calendar-tooltip" id="calendar-tooltip" role="tooltip" hidden></div>`;
            const filters = root.querySelector('#calendar-filters');
            if (filtersOpen) {
                filters.showPopover?.();
                positionFilters();
            }
            const viewport=root.querySelector('.calendar-viewport');
            const position=saved.scroll && sourceState!=='loading' ? saved.scroll : scroll;
            viewport.scrollLeft=position.left;
            viewport.scrollTop=position.top;
            if(sourceState==='ready') delete saved.scroll;
            const panelList=root.querySelector('.calendar-panel-content'); if(panelList) panelList.scrollTop=panelScroll;
            if(focus) root.querySelector(focus)?.focus({preventScroll:true});
            if(sourceState==='ready') rememberView();
        }
        function grid(grouped) {
            const start=open, end=endOfDay;
            if (end<=start) return '<p class="calendar-empty" role="status">Chưa có cấu hình giờ hoạt động.</p>';
            const ticks=Array.from({length:Math.ceil((end-start)/60)},(_,i)=>start+i*60).concat(end);
            const days=Array.from({length:7},(_,i)=>addDays(weekStart(date),i));
            const current=now(), currentMinute=minutes(time(current));
            const position = (index, minute) => `--calendar-day-index:${index};--calendar-slot-top:${(minute-start)/(end-start)*100}%`;
            return `<div class="calendar-canvas" style="--calendar-min-grid:${Math.ceil((end-start)/bucket)*38}px;--calendar-slot-height:${bucket/(end-start)*100}%">
                <div class="calendar-days"><div></div>${days.map((d,i)=>`<div><small>${['CN','T2','T3','T4','T5','T6','T7'][i]}</small><span class="${d===day(current)?'is-today':''}">${Number(d.slice(-2))}</span></div>`).join('')}</div>
                <div class="calendar-grid" data-start="${start}" data-end="${end}"><div class="calendar-time-axis">${ticks.map(minute=>`<time style="top:${(minute-start)/(end-start)*100}%">${clockLabel(minute)}</time>`).join('')}</div>
                    <div class="calendar-columns">${days.map(d=>`<div class="calendar-day-column" data-date="${d}"></div>`).join('')}</div>
                    ${ticks.map(minute=>`<div class="calendar-hour-line" style="top:${minute===end?'calc(100% - 1px)':(minute-start)/(end-start)*100+'%'}" aria-hidden="true"></div>`).join('')}
                    ${grouped.map(g=>{
                        const total=new Set(g.events.map(e=>e.booking.id)).size;
                        return `<button type="button" data-group="${g.key}" class="calendar-group ${selectedGroup===g.key?'is-selected':''} ${g.events.every(e=>!e.pending)?'is-settled':''}" style="${position(days.indexOf(g.date),g.slot)}" aria-pressed="${selectedGroup===g.key}" aria-label="${label(g.date)} ${clockLabel(g.slot)}, ${total} lịch hẹn">
                            <span>${total} lịch hẹn</span><span class="calendar-ratios">${ratio(g,'receive')}${ratio(g,'handover')}</span>
                            ${g.events.some(e=>unread(e.booking))?'<i class="calendar-unread" aria-label="Có lịch chưa xem"></i>':''}
                            ${g.events.some(e=>warning(e.booking,e.type))?`<i class="calendar-group-warning calendar-warning" aria-label="Cần kiểm tra">${icon('warning')}</i>`:''}
                        </button>`;
                    }).join('')}
                    ${days.includes(day(current))&&currentMinute>=start&&currentMinute<end?`<div class="calendar-current" style="${position(days.indexOf(day(current)),currentMinute)}" aria-hidden="true"></div>`:''}
                </div></div>`;
        }
        function table(list) {
            return `<table class="calendar-list"><thead><tr><th>Thời gian</th><th>Khách hàng</th><th>Loại lịch</th><th>Trạng thái</th></tr></thead><tbody>${list.map(e=>`<tr data-calendar-row data-event-id="${escape(e.id)}" class="${unread(e.booking)?'is-unread':''}"><td><time datetime="${escape(e.at)}">${time(e.at)}${day(e.at)!==date?`<small>${label(day(e.at))}</small>`:''}</time></td><td><button type="button" data-booking="${escape(e.booking.id)}" data-event-type="${e.type}">${escape(e.booking.customer?.name || 'Chưa có tên khách')}</button><small>${escape(e.booking.kind)} · ${e.booking.pets?.length>1?e.booking.pets.length+' thú cưng':escape((e.booking.pets || []).map(p=>p.name).join(', '))}</small></td><td class="calendar-${e.type}">${icon(e.type==='receive'?'in':'out')}${e.type==='receive'?'Tiếp nhận':'Bàn giao'}</td><td>${statusMarkup(e.booking,e.type)}${warning(e.booking,e.type)?`<small class="calendar-warning">${icon('warning')}${escape(warning(e.booking,e.type))}</small>`:''}</td></tr>`).join('')}</tbody></table>`;
        }
        function customer(booking, showPetSummary = true) {
            const summary = showPetSummary ? [booking.kind,(booking.pets || []).map(p=>p.name).join(', ')] : [booking.id];
            return `<h3>${escape(booking.customer?.name || 'Chưa có tên khách')}</h3>${booking.customer?.phone ? `<p>${escape(booking.customer.phone)}</p>` : ''}
                <p class="calendar-kind">${summary.filter(Boolean).map(escape).join(' · ')}</p>`;
        }
        function liveButton(action, label, disabled = false) {
            return `<button type="button" class="calendar-primary" data-live-action="${action}" ${disabled || busyAction || sourceState !== 'ready' ? 'disabled' : ''}>${label}</button>`;
        }
        function petMarkup(booking) {
            const list=(booking.pets||[]).map(pet=>{
                const services = [...new Set((pet.service || '').split(' · ').filter(Boolean))].map(escape).join(' · ');
                const assignment = [pet.time,pet.employeeName].filter(Boolean).map(escape).join(' · ');
                return `<li><div class="calendar-pet-heading"><span>${escape(pet.name)}</span></div>
                    ${services ? `<span>${services}</span>` : ''}${assignment ? `<small>${assignment}</small>` : ''}</li>`;
            }).join('');
            return list ? `<h4 class="calendar-pet-heading">Thú cưng & dịch vụ</h4><ul class="calendar-pets">${list}</ul>` : '';
        }
        function panel(entering) {
            const group=selectedGroup ? groups().find(g=>g.key===selectedGroup) : null, booking=detailBooking();
            let title=selectedBooking?'Chi tiết lịch hẹn':group?`${clockLabel(group.slot)} · ${label(group.date)}`:'Nhóm lịch hẹn';
            let content='',footer='';
            if (selectedBooking && (detailPending || detailError)) {
                content=detailError?`<p role="alert">${escape(detailError)}</p>`:'<p role="status">Đang tải chi tiết lịch hẹn…</p>';
                if (detailError) footer='<button type="button" data-retry-detail>Thử lại</button>';
            } else if(booking && editing) {
                ({content,footer}=editor(booking));
            } else if(booking && cancelling) {
                ({content,footer}=cancelEditor(booking));
            } else if(booking) {
                const statusTime = (type, heading, planned, actual, showDate = true) => planned || actual ? `<div><small>${heading}</small>
                    ${planned ? `<strong>${time(planned)}</strong>${showDate ? `<small>${label(day(planned))}</small>` : ''}` : ''}${statusMarkup(booking,type)}
                    ${actual ? `<small>Thực tế · ${time(actual)}${planned && day(actual) === day(planned) ? '' : ` · ${label(day(actual))}`}</small>` : ''}</div>` : '';
                const times = statusTime('receive','Tiếp nhận dự kiến',booking.receiveAt,booking.receivedAt)
                    + statusTime('handover','Bàn giao dự kiến',booking.handoverAt,booking.handedOverAt,
                        !booking.receiveAt || !booking.handoverAt || day(booking.receiveAt)!==day(booking.handoverAt));
                const alert=warning(booking,'receive') || warning(booking,'handover');
                content=`${selectedGroup?`<button type="button" class="calendar-back" data-back>${icon('left')} Quay lại</button>`:''}
                    ${customer(booking,false)}
                    ${panelNotice?`<p class="calendar-panel-notice" role="status">${escape(panelNotice)}</p>`:''}
                    ${times ? `<div class="calendar-booking-times">${times}</div>` : ''}
                    ${alert?`<p class="calendar-warning">${icon('warning')}${escape(alert)}</p>`:''}
                    ${petMarkup(booking)}
                    ${booking.deposit!=null?`<p class="calendar-finance">Đã đặt cọc <span>${money(booking.deposit)}</span></p>`:''}
                    ${Number(booking.rescheduleFees)>0?`<p class="calendar-finance">Phụ phí điều chỉnh lịch <span>${money(booking.rescheduleFees)}</span></p>`:''}`;
                const adjustment = needsGroomingReschedule(booking);
                if (canEditGrooming(booking)) {
                    footer='<button type="button" data-edit class="calendar-primary">Điều chỉnh giờ Grooming</button>';
                }
                if(onAction && !cancelled(booking)){
                    if ((booking.canCheckIn || booking.canConfirm) && !received(booking)) {
                        footer += `<button type="button" class="calendar-destructive-secondary" data-cancel-booking ${busyAction || sourceState !== 'ready' ? 'disabled' : ''}>Hủy lịch hẹn</button>`;
                    }
                    if (booking.canConfirm) footer += liveButton('xac-nhan-lich','Xác nhận lịch');
                    if (booking.canCheckIn && !adjustment) {
                        const blocked = checkInBlocked(booking);
                        if (blocked) footer += '<p class="calendar-blocked">Chưa đủ điều kiện tiếp nhận trong khung giờ hiện tại.</p>';
                        footer += liveButton('check-in',`Tiếp nhận ${booking.pets.length} thú cưng`,blocked||!booking.pets.length);
                    }
                    if (received(booking) && !handed(booking)) {
                        if (!booking.readyForHandover) footer += '<p class="calendar-blocked">Cần hoàn tất dịch vụ và thanh toán trước khi bàn giao.</p>';
                        footer += liveButton('ban-giao','Bàn giao thú cưng',!booking.readyForHandover);
                    }
                }
            } else if(group) {
                content=['receive','handover'].filter(type=>group.events.some(e=>e.type===type)).map(type=>`<section class="calendar-group-section"><h3 class="calendar-${type}">${icon(type==='receive'?'in':'out')}${type==='receive'?'Tiếp nhận':'Bàn giao'}<small>${count(group.events,type)}</small></h3>
                    ${group.events.filter(e=>e.type===type).map(e=>`<button type="button" data-booking="${escape(e.booking.id)}" data-event-type="${type}" data-event-id="${escape(e.id)}" class="calendar-booking-row ${unread(e.booking)?'is-unread':''}"><span>${escape(e.booking.customer?.name)}</span><small>${time(e.at)} · ${escape(e.booking.kind)} · ${e.booking.pets?.length || 0} thú cưng</small>${statusMarkup(e.booking,type)}${unread(e.booking)?'<i class="calendar-unread" aria-label="Chưa xem"></i>':''}${warning(e.booking,e.type)?`<small class="calendar-warning">${icon('warning')}${escape(warning(e.booking,e.type))}</small>`:''}</button>`).join('')}</section>`).join('');
            }
            return `<aside class="calendar-panel${entering?' calendar-enter':''}" aria-labelledby="calendar-panel-title"><header>${onBack&&!editing&&!cancelling?'<button type="button" data-host-back aria-label="Quay lại chi tiết phòng">'+icon('left')+'</button>':''}<h2 id="calendar-panel-title" tabindex="-1">${title}</h2><button type="button" data-close aria-label="Đóng chi tiết">${icon('close')}</button></header><div class="calendar-panel-content">${content}</div><footer>${footer}</footer></aside>`;
        }
        function cancelEditor(booking) {
            return {
                content: `<div class="calendar-cancel-form">
                    ${customer(booking, false)}
                    <label class="calendar-field">
                        <span>Bên yêu cầu hủy</span>
                        <select required data-origin ${busyAction ? 'disabled' : ''}>
                            <option value="">Chọn bên hủy</option>
                            <option value="khach-hang" ${cancelOrigin==='khach-hang'?'selected':''}>Khách hàng · mất cọc</option>
                            <option value="chi-nhanh" ${cancelOrigin==='chi-nhanh'?'selected':''}>Chi nhánh · hoàn cọc</option>
                        </select>
                    </label>
                    <label class="calendar-field">
                        <span>Lý do hủy</span>
                        <textarea maxlength="1000" data-reason placeholder="Bắt buộc khi chi nhánh hủy" ${busyAction ? 'disabled' : ''}>${escape(cancelReason)}</textarea>
                    </label>
                </div>`,
                footer: `<button type="button" class="calendar-secondary" data-cancel-back ${busyAction ? 'disabled' : ''}>Quay lại</button>`
                    + `<button type="button" class="calendar-destructive" data-live-action="huy-lich" ${busyAction || sourceState !== 'ready' ? 'disabled' : ''}>Xác nhận hủy lịch</button>`
            };
        }
        async function loadOptions(dayValue, tryTomorrow = false) {
            draftDate=dayValue;draftSlot=null;rescheduleKey=null;
            quote=null;quoteError='';quoteBusy=!!onOptions;
            const version=++quoteVersion, id=selectedBooking;
            render({focus:'#calendar-panel-title'});
            if (!onOptions) return;
            try {
                const result=await onOptions(id,dayValue);
                if (version!==quoteVersion || !editing || selectedBooking!==id) return;
                quote=result;quoteLimit=result.Den_Ngay;
                if(tryTomorrow)draftSlot=availableOptions()[0]?.id??null;
                if (tryTomorrow && !availableOptions().length && dayValue<quoteLimit) {
                    return await loadOptions(addDays(dayValue,1),true);
                }
            } catch (error) {
                if (version===quoteVersion) quoteError=error.message;
            } finally {
                if (version===quoteVersion && editing && selectedBooking===id) {
                    quoteBusy=false;
                    render();
                }
            }
        }
        function availableOptions() {
            return (quote?.slots||[]).map(slot=>({...slot,startAt:slot.startAt.replace(' ','T')+'+07:00',endAt:slot.endAt.replace(' ','T')+'+07:00'}))
                .filter(slot=>Date.parse(slot.startAt)>+now());
        }
        function editor(booking) {
            const today=day(now()), options=availableOptions(), selected=options.find(o=>o.id===draftSlot);
            const dateText=draftDate.split('-').reverse().join('/');
            const dayText=draftDate===today?'Hôm nay':draftDate===addDays(today,1)?'Ngày mai':'';
            const controls='<div class="calendar-option-navigation"><button type="button" data-option-day="-1" aria-label="Ngày trước" '+(draftDate<=today||busyAction?'disabled':'')+'>'+icon('left')+'</button>'
                +'<span>Ngày '+dateText+(dayText?'<small>'+dayText+'</small>':'')+'</span>'
                +'<button type="button" data-option-day="1" aria-label="Ngày sau" '+(!quoteLimit||draftDate>=quoteLimit||busyAction?'disabled':'')+'>'+icon('right')+'</button></div>';
            const slots=quoteBusy?'<p role="status">Đang tìm khung giờ…</p>'
                :quoteError?'<p role="alert">'+escape(quoteError)+'</p>'
                :!onOptions?'<p role="status">Chưa kết nối nguồn điều chỉnh giờ.</p>'
                :!options.length?`<p role="status">${quote?.Ly_Do==='CHUA_CO_CA'?'Ngày này chưa có ca làm việc.':quote?.Ly_Do==='THIEU_CHUYEN_MON'?'Ngày này chưa có nhân viên đủ chuyên môn.':'Ngày này không còn khung giờ khả dụng.'}</p>`
                :'<h4>Giờ bắt đầu</h4><div class="calendar-option-slots" role="radiogroup" aria-label="Giờ bắt đầu">'
                    +options.map(o=>'<label><input type="radio" name="calendar-slot" value="'+escape(o.id)+'" '+(o.id===draftSlot?'checked ':'')+(busyAction?'disabled':'')+'><span>'+time(o.startAt)+'</span></label>').join('')+'</div>';
            const terms=selected?'<p class="calendar-finance">Tiếp nhận mới <span>'+time(selected.startAt)+'</span></p>'
                +'<p class="calendar-finance">Bàn giao dự kiến <span>'+time(selected.endAt)+'</span></p>'
                +'<p class="calendar-finance">Phụ phí điều chỉnh lịch <span>'+money(quote.Phi)+'</span></p>':'';
            return {content:'<div class="calendar-reschedule"><button type="button" class="calendar-back" data-back '+(busyAction?'disabled':'')+'>'+icon('left')+' Quay lại</button>'+customer(booking)
                +'<p class="calendar-warning">'+icon('warning')+'Cần điều chỉnh giờ Grooming</p>'+controls+slots+terms+'</div>',
                footer:'<button type="button" class="calendar-primary" data-confirm-reschedule '+(!selected||!onReschedule||busyAction?'disabled':'')+'>Xác nhận lịch mới</button>'};
        }


        function close() {
            resetPanel(); render();
            if (panelOnly) {
                const target=opener?.isConnected ? opener : [...document.querySelectorAll('[data-overview-booking]')]
                    .find(node=>node.dataset.overviewEvent===opener?.dataset.overviewEvent);
                target?.focus({preventScroll:true});
                opener=null;
            } else if(returnKey) {
                const target=returnKey.type==='search' ? root.querySelector('[data-search-toggle]') : [...root.querySelectorAll('[data-group],[data-booking]')]
                    .find(el=>el.dataset[returnKey.type]===returnKey.id && (!returnKey.eventType || el.dataset.eventType===returnKey.eventType));
                target?.focus({preventScroll:true});
            }
            onClose?.();
        }
        function resetDetail() { detailRequest++; currentDetail=null; detailError=''; detailPending=false; }
        function resetPanel() { selectedGroup=selectedBooking=null; editing=false; cancelling=false; cancelOrigin=''; cancelReason=''; panelScroll=0; panelNotice=''; resetDetail(); }
        async function requestBooking(id) {
            if (!onSelectBooking) return;
            const request=++detailRequest;
            detailPending=true; detailError='';
            render({focus:'#calendar-panel-title'});
            try {
                const booking=await onSelectBooking(id);
                if (request!==detailRequest) return;
                currentDetail=booking;
                markSeen(booking);
            } catch(error) {
                if (request===detailRequest) detailError=error.message || 'Không tải được chi tiết lịch hẹn.';
            } finally {
                if (request===detailRequest) {
                    detailPending=false;
                    render({focus:document.activeElement?.id==='calendar-panel-title'?'#calendar-panel-title':null});
                }
            }
        }
        function openBooking(id, trigger = null) {
            resetDetail();
            opener=trigger;
            panelScroll=0; panelNotice=''; selectedBooking=id; editing=false; cancelling=false; cancelOrigin=''; cancelReason='';
            if (onSelectBooking) void requestBooking(id);
            else {
                markSeen(bookingById(id));
                render({focus:'#calendar-panel-title'});
            }
        }
        function tooltipFor(button) {
            if(selectedGroup || selectedBooking) return;
            hideTooltip(); tooltipTimer=setTimeout(()=>{
                const group=groups().find(g=>g.key===button.dataset.group); if(!group||!button.isConnected) return;
                const tooltip=root.querySelector('.calendar-tooltip');
                tooltip.textContent=`${label(group.date)} · ${clockLabel(group.slot)}–${clockLabel(group.slot+bucket)} · Tiếp nhận ${group.events.filter(e=>e.type==='receive').length} · Bàn giao ${group.events.filter(e=>e.type==='handover').length}${group.events.some(e=>warning(e.booking,e.type))?' · Cần kiểm tra':''}`;
                tooltip.hidden=false; const box=button.getBoundingClientRect(), tip=tooltip.getBoundingClientRect();
                tooltip.style.left=`${Math.max(8,Math.min(innerWidth-tip.width-8,box.left))}px`;
                tooltip.style.top=`${box.bottom+tip.height+12<innerHeight?box.bottom+8:Math.max(8,box.top-tip.height-8)}px`;
                button.setAttribute('aria-describedby','calendar-tooltip');
            },425);
        }
        root.addEventListener('click',event=>{
            const dateField=event.target.closest('.calendar-date');
            if(dateField) {try{dateField.querySelector('input').showPicker?.();}catch{dateField.querySelector('input').focus();} return;}
            const button=event.target.closest('button') || event.target.closest('[data-calendar-row]')?.querySelector('[data-booking]');
            if(!button||button.disabled) return;
            if(button.hasAttribute('data-confirm-reschedule') && onReschedule && !busyAction && availableOptions().some(slot=>slot.id===draftSlot)) {
                const id=selectedBooking, nextDate=draftDate;
                rescheduleKey ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),value=>value.toString(16).padStart(2,'0')).join('');
                busyAction=true;render();
                Promise.resolve(onReschedule(id,draftSlot,rescheduleKey,quote.Gio_Hen_Hien_Tai)).then(result=>{
                    if (id!==selectedBooking || !editing) return;
                    editing=false;
                    selectedGroup=null;
                    if (!panelOnly) date=result?.booking?.receiveAt?day(result.booking.receiveAt):nextDate;
                    panelNotice=result?.message??result;
                    if (result?.booking) {
                        currentDetail=result.booking;
                        markSeen(currentDetail);
                        return;
                    }
                    return requestBooking(id);
                }).catch(error=>{
                    if (id===selectedBooking && editing) {
                        notify(error.message);
                        if (error.status===409) return loadOptions(nextDate);
                    }
                }).finally(()=>{busyAction=false;render();});
                return;
            }
            if (button.hasAttribute('data-search-toggle') || button.hasAttribute('data-search-clear')) {
                if (button.hasAttribute('data-search-clear')) search='';
                else searchOpen=!searchOpen;
                render({focus:searchOpen?'.calendar-search input':'[data-search-toggle]'});
                return;
            }
            if (button.hasAttribute('data-retry-detail')) {void requestBooking(selectedBooking);return;}
            if(button.hasAttribute('data-source-retry')){root.dispatchEvent(new CustomEvent('reception-retry',{bubbles:true}));return;}
            if (button.hasAttribute('data-cancel-booking')) {
                cancelling=true; editing=false; cancelOrigin=''; cancelReason=''; panelScroll=0; panelNotice='';
                render({focus:'[data-origin]'});
                return;
            }
            if (button.hasAttribute('data-cancel-back')) {
                cancelling=false; cancelOrigin=''; cancelReason=''; panelScroll=0;
                render({focus:'#calendar-panel-title'});
                return;
            }
            const action=button.dataset.liveAction;
            if(action&&onAction&&!busyAction&&sourceState==='ready'){
                const id=selectedBooking, booking=detailBooking();
                if (!booking || (action==='check-in' && (received(booking)||needsGroomingReschedule(booking)||checkInBlocked(booking)))
                    || (action==='ban-giao' && !booking.readyForHandover)) return;
                const fields={};
                if (action==='huy-lich') {
                    const origin=root.querySelector('[data-origin]'), reason=root.querySelector('[data-reason]');
                    if (!origin.reportValidity()) return;
                    reason.required=origin.value==='chi-nhanh';
                    reason.value=reason.value.trim();
                    if (!reason.reportValidity()) return;
                    fields.ben_huy=origin.value;
                    fields.ly_do=reason.value;
                }
                busyAction=true;panelNotice='';render({focus:'#calendar-panel-title'});
                Promise.resolve().then(()=>onAction(action,id,fields)).then(message=>{
                    if (selectedBooking===id) {
                        if(action==='huy-lich'){close();notify(message);return;}
                        panelNotice=message;
                        return requestBooking(id);
                    }
                }).catch(error=>notify(error.message)).finally(()=>{busyAction=false;render({focus:selectedBooking===id?'#calendar-panel-title':null});});return;
            }
            if(button.hasAttribute('data-close')) return close();
            if(button.hasAttribute('data-host-back')&&onBack) return onBack();
            if(button.hasAttribute('data-back')) {
                if(!editing&&!cancelling&&!selectedGroup) return close();
                if(editing) editing=false;
                else if(cancelling) {cancelling=false; cancelOrigin=''; cancelReason='';}
                else {selectedBooking=null;resetDetail();}
                panelScroll=0;panelNotice='';render({focus:'#calendar-panel-title'});return;
            }
            if(button.dataset.nav) {
                date=button.dataset.nav==='today'?day(now()):addDays(date,(button.dataset.nav==='next'?1:-1)*(view==='day'?1:7));
                resetPanel(); render({focus:`[data-nav="${button.dataset.nav}"]`}); return;
            }
            if(button.hasAttribute('data-filters')) {filtersOpen=!filtersOpen;render({focus:'[data-filters]'});return;}
            if(button.hasAttribute('data-clear-filters')) {kind='all';eventType='all';attention=pendingOnly=upcomingOnly=servingOnly=false;slotFilter=null;resetPanel();render({focus:'[data-clear-filters]'});return;}
            if(button.dataset.group) {
                if(selectedGroup===button.dataset.group) return close();
                resetDetail();
                selectedGroup=button.dataset.group; selectedBooking=null;editing=false;cancelling=false;cancelOrigin='';cancelReason='';panelScroll=0;panelNotice='';returnKey={type:'group',id:selectedGroup};
                render({focus:'#calendar-panel-title'});return;
            }
            if(button.dataset.booking) {
                if (selectedBooking === button.dataset.booking) return close();
                const fromSearch=!!button.closest('.calendar-search-results');
                if (fromSearch) {selectedGroup=null;searchOpen=false;}
                if(!selectedGroup) returnKey={type:fromSearch?'search':'booking',id:button.dataset.booking,eventType:button.dataset.eventType};
                openBooking(button.dataset.booking);return;
            }
            if(button.hasAttribute('data-edit')) {
                const b=detailBooking(); if(!b||!canEditGrooming(b)) return;
                editing=true;cancelling=false;cancelOrigin='';cancelReason='';quoteLimit=null;panelScroll=0;void loadOptions(day(now()),true);return;
            }
            if(button.dataset.optionDay) {
                const next=addDays(draftDate,Number(button.dataset.optionDay));
                if(next>=day(now()) && (!quoteLimit||next<=quoteLimit)) void loadOptions(next);
            }
        },{signal});
        root.addEventListener('input',event=>{
            if(event.target.matches('[data-reason]')) { cancelReason=event.target.value; return; }
            if(!event.target.matches('.calendar-search input') || event.isComposing) return;
            search=event.target.value;
            const start=event.target.selectionStart,end=event.target.selectionEnd;
            resetPanel();
            render({focus:'.calendar-search input'});
            root.querySelector('.calendar-search input')?.setSelectionRange(start,end);
        },{signal});
        root.addEventListener('change',event=>{
            const el=event.target;
            if(el.matches('[data-origin]')) { cancelOrigin=el.value; return; }
            if(el.matches('.calendar-date input')) {if(el.value){date=el.value;resetPanel();render();}return;}
            if(el.matches('[aria-label="Chế độ xem"]')) {view=el.value;resetPanel();render({focus:'[aria-label="Chế độ xem"]'});return;}
            if(el.matches('[aria-label="Lọc dịch vụ"]')) {kind=el.value;resetPanel();render({focus:'[aria-label="Lọc dịch vụ"]'});return;}
            if(el.hasAttribute('data-attention')) {attention=el.checked;resetPanel();render({focus:'[data-attention]'});return;}
            if(el.name==='calendar-slot') {
                if(draftSlot!==el.value) rescheduleKey=null;
                draftSlot=el.value;render({focus:`[name="calendar-slot"][value="${CSS.escape(draftSlot)}"]`});
            }
        },{signal});
        root.addEventListener('pointerover',event=>{const el=event.target.closest('[data-group]');if(el&&!el.contains(event.relatedTarget))tooltipFor(el);},{signal});
        root.addEventListener('pointerout',event=>{const el=event.target.closest('[data-group]');if(el&&!el.contains(event.relatedTarget))hideTooltip();},{signal});
        root.addEventListener('focusin',event=>{if(event.target.matches('[data-group]'))tooltipFor(event.target);},{signal});
        root.addEventListener('focusout',hideTooltip,{signal});
        root.addEventListener('scroll',event=>{
            hideTooltip();
            if(event.target.matches('.calendar-panel-content')) panelScroll=event.target.scrollTop;
            if(event.target.matches('.calendar-viewport')) rememberView();
        },{signal,capture:true});
        window.addEventListener('resize',positionFilters,{signal});
        window.addEventListener('scroll',positionFilters,{signal,capture:true});
        document.addEventListener('pointerdown',event=>{
            if (searchOpen && !event.target.closest('.calendar-search')) {searchOpen=false;root.querySelector('#calendar-search-options').hidden=true;root.querySelector('[data-search-toggle]').setAttribute('aria-expanded','false');}
            if (filtersOpen && !event.target.closest('.calendar-filter-anchor')) {
                filtersOpen=false;
                const popup = root.querySelector('#calendar-filters');
                popup.hidePopover?.();
                popup.hidden = true;
                root.querySelector('[data-filters]').setAttribute('aria-expanded','false');
            }
        },{signal});
        document.addEventListener('keydown',event=>{
            if(event.key!=='Escape' || document.querySelector('.desktop-app dialog[open]')) return;
            if(filtersOpen) {filtersOpen=false;render({focus:'[data-filters]'});}
            else if(selectedGroup||selectedBooking) close();
            else if(searchOpen) {searchOpen=false;render({focus:'[data-search-toggle]'});}
        },{signal});
        render();
        const timer=panelOnly?null:setInterval(()=>{if(!editing&&!cancelling&&!selectedBooking&&!root.contains(document.activeElement))render();},60000);
        const api={
            openBooking,
            close,
            update(snapshot,{state='ready',error=''}={}){
                if(snapshot || state==='ready') accept(snapshot);
                sourceState=state;sourceError=error;
                if(selectedBooking&&!currentDetail&&!detailPending&&!bookingById(selectedBooking)) resetPanel();
                if (editing || cancelling) return;
                const active = document.activeElement;
                if (active?.matches('.calendar-toolbar input') && root.contains(active) && !onRange) return;
                render({focus:active?.id==='calendar-panel-title'?'#calendar-panel-title':null});
            },
            destroy(){clearInterval(timer);resetDetail();hideTooltip();controller.abort();root.replaceChildren();mounted.delete(root);}
        };
        mounted.set(root,api);return api;
    }
    document.addEventListener('DOMContentLoaded',()=>{
        const root=document.getElementById('reception-calendar');
        if(root && !root.hasAttribute('data-calendar-fixture') && !window.ReceptionLive) mount(root);
    },{once:true});
    return {mount,operatingMinute};
})();
