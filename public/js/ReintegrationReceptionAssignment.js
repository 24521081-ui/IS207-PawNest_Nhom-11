'use strict';

window.ReceptionAssignment = (() => {
    const START = 480, END = 1200, RANGE = END - START;
    const endpoint = 'api/dich-vu-dat-lich.php?action=';
    const zone = 'Asia/Ho_Chi_Minh';
    const dayFormat = new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
    const clockFormat = new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const text = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const minute = value => Number(value.slice(0,2))*60+Number(value.slice(3,5));
    const time = value => value?.slice(11,16) || '—';
    const clock = value => value?.slice(0,5) || '—';
    const stamp = value => value ? Date.parse(value.replace(' ','T')+'+07:00') : NaN;
    const position = value => Math.max(0,Math.min(RANGE,value-START))*2;
    const labels = {assigned:'Đã phân công',running:'Đang thực hiện',completed:'Hoàn thành',overdue:'Quá giờ'};
    const state = (task, now=Date.now()) => task.Trang_Thai!=='completed' && stamp(task.Ket_Thuc_Du_Kien)<now ? 'overdue' : task.Trang_Thai;
    const windowText = (start,end) => start || end ? time(start)+' – '+time(end) : 'Chưa ghi nhận';
    const shiftText = shift => shift ? clock(shift.Bat_Dau)+' – '+clock(shift.Ket_Thuc) : 'Chưa có ca';
    const read = day => {
        const path=endpoint+'phan-cong-le-tan&'+new URLSearchParams({ngay:day});
        viewCache.clear('assignment');
        return viewCache.read('assignment',path,async()=>(await P.api(path)).data,false);
    };
    const taskTitle = task => task.Tieu_De;
    const taskService = task => task.Loai==='cleaning' ? 'Dọn phòng' : task.Dich_Vu;
    const taskStatus = (task, now) => task.Ma_NV ? labels[state(task,now)] : 'Chờ phân công';
    const fitsTimeline = task => task.Bat_Dau_Du_Kien && task.Ket_Thuc_Du_Kien
        && minute(time(task.Ket_Thuc_Du_Kien))>START && minute(time(task.Bat_Dau_Du_Kien))<END;
    const fact = (label,value) => value ? '<div><dt>'+text(label)+'</dt><dd>'+text(value)+'</dd></div>' : '';
    const dateText = value => value.slice(0,10).split('-').reverse().join('/');
    const copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
    const cleaningIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3-4 9M8 10l8 4-3 6-8-4zM8 17l2-4m1 6 2-4"/></svg>';

    function compactRoom(task) {
        const name = task.Ten_Phong?.trim();
        const shortName = name?.match(/(?:^|\s)([A-Z]+\d{1,4}|\d{2,4})$/i)?.[1];
        if (name && name.length<=5) return name;
        if (shortName && shortName.length<=5) return shortName;
        const code = taskTitle(task);
        // Show a recognizable suffix when a room has no short display name.
        return code.length<=5 ? code : code.slice(-4);
    }

    function copyValue(value, label) {
        return '<span class="assignment-copy-value"><span>'+text(value)+'</span>'
            +'<button type="button" data-task-copy="'+text(value)+'" aria-label="'+label+'" title="'+label+'">'+copyIcon+'</button></span>';
    }

    async function copyTaskValue(button) {
        try {
            await navigator.clipboard.writeText(button.dataset.taskCopy);
            notify('Đã sao chép.');
        } catch {
            notify('Không sao chép được. Bạn có thể chọn và sao chép nội dung.');
        }
    }

    function lateLabel(task, now) {
        const delay = now - stamp(task.Ket_Thuc_Du_Kien);
        if (task.Trang_Thai==='completed' || !(delay>0)) return '';
        const minutes = Math.floor(delay/60000);
        const hours = Math.floor(minutes/60);
        const remainder = minutes%60;
        return 'Quá hạn '+(hours ? hours+' giờ'+(remainder?' '+remainder+' phút':'')
            : minutes ? minutes+' phút' : 'dưới 1 phút');
    }

    function taskProgress(task) {
        const done = task.Trang_Thai==='completed', running = task.Trang_Thai==='running';
        const milestones = [
            ['Đã phân công',task.Thoi_Diem_Giao,done||running||task.Ma_NV?'done':'pending'],
            ['Bắt đầu thực hiện',task.Bat_Dau_Thuc_Te,done?'done':running?'current':'pending'],
            ['Hoàn thành',task.Ket_Thuc_Thuc_Te,done?'done':'pending'],
        ];
        return '<ol class="assignment-task-progress">'+milestones.map(([label,actual,status],index)=>
            '<li data-progress="'+status+'" class="'+(done||running&&index===0?'is-passed':'')+'"><span>'+label+'</span>'
            +(actual?'<time datetime="'+text(actual.replace(' ','T')+'+07:00')+'">'+text(time(actual)+' · '+dateText(actual))+'</time>':'')
            +'</li>').join('')+'</ol>';
    }

    function workload(tasks, shift) {
        const start = minute(shift.Bat_Dau), end = minute(shift.Ket_Thuc);
        const intervals = tasks.filter(fitsTimeline).map(task => [
            Math.max(start,minute(time(task.Bat_Dau_Du_Kien))),
            Math.min(end,minute(time(task.Ket_Thuc_Du_Kien))),
        ]).filter(([from,to])=>to>from).sort((a,b)=>a[0]-b[0]);
        let next = start, used = 0, overlap = false;
        for (const [from,to] of intervals) {
            if (from<next) overlap = true;
            used += Math.max(0,to-Math.max(from,next));
            next = Math.max(next,to);
        }
        return {used,total:end-start,overlap,ratio:Math.round(100*used/(end-start))};
    }

    function taskContent(task, employee, now) {
        const start = task.Bat_Dau_Du_Kien, end = task.Ket_Thuc_Du_Kien;
        const duration = (stamp(end)-stamp(start))/60000;
        const days = [...new Set([start,end].filter(Boolean).map(dateText))];
        const cleaning = task.Loai==='cleaning';
        const pet = [task.Loai_Thu,task.Giong,task.Can_Nang_Kg==null?'':Number(task.Can_Nang_Kg)+' kg'].filter(Boolean).join(' · ');
        const current = task.Ma_NV || task.Trang_Thai!=='assigned' ? labels[task.Trang_Thai] : 'Chờ phân công';
        const warning = lateLabel(task,now);
        const employeeName = employee?.Ho_Ten;
        const initials = employeeName?.trim().split(/\s+/).slice(-2).map(part=>Array.from(part)[0]).join('').toLocaleUpperCase('vi');
        return '<div class="assignment-task-detail">'
            +'<h3>'+text(taskTitle(task))+'</h3>'
            +(!cleaning&&pet?'<p class="assignment-task-meta">'+text(pet)+'</p>':'')
            +(task.Dich_Vu?'<p class="assignment-task-service">'+text(task.Dich_Vu)+'</p>':'')
            +'<section class="assignment-task-section"><dl class="assignment-task-times">'
            +fact('Bắt đầu dự kiến',time(start))+fact('Kết thúc dự kiến',time(end))+'</dl>'
            +(days.length?'<p class="assignment-task-meta">'+text([...days,Number.isFinite(duration)?duration+' phút':''].filter(Boolean).join(' · '))+'</p>':'')
            +'<p class="assignment-task-status">'+text(current)+'</p><p class="assignment-task-warning" data-task-warning'+(warning?'':' hidden')+'>'+text(warning)+'</p></section>'
            +'<section class="assignment-task-section"><h4>Tiến trình thực hiện</h4>'+taskProgress(task)+'</section>'
            +'<section class="assignment-task-section"><h4>Nhân viên phụ trách</h4>'
            +(employeeName?'<div class="assignment-task-person"><span class="assignment-task-avatar" aria-hidden="true">'+text(initials)+'</span><div>'
                +'<strong>'+text(employeeName)+'</strong>'+(employee.SDT?copyValue(employee.SDT,'Sao chép số điện thoại nhân viên'):'')
                +'</div></div><p class="assignment-task-meta">Ca làm việc · '+text(shiftText(employee.Ca))+'</p>'
                :'<p>'+ (task.Ma_NV?'Chưa có thông tin nhân viên':'Chưa phân công')+'</p>')+'</section>'
            +(cleaning ? '<section class="assignment-task-section"><h4>Tình trạng phòng</h4><p>'+text(task.Trang_Thai_Phong)+'</p></section>'
                : '<section class="assignment-task-section"><h4>Khách hàng</h4><strong>'+text(task.Khach_Hang)+'</strong>'
                    +(task.SDT_Khach_Hang?copyValue(task.SDT_Khach_Hang,'Sao chép số điện thoại khách hàng'):'')
                    +(task.Ma_DL?'<p class="assignment-task-booking">Mã lịch hẹn '+copyValue(task.Ma_DL,'Sao chép mã lịch hẹn')+'</p>':'')
                    +'</section>'
                    +(task.Ghi_Chu_Suc_Khoe?.trim()?'<section class="assignment-task-section"><h4>Lưu ý chăm sóc</h4><p class="assignment-task-note">'+text(task.Ghi_Chu_Suc_Khoe)+'</p></section>':''))
            +'</div>';
    }

    function drawer(title,body,footer='',back=false) {
        return '<aside class="assignment-panel" aria-labelledby="assignment-panel-title"><header>'
            +(back?'<button type="button" data-back aria-label="Quay lại">‹</button>':'')
            +'<h2 id="assignment-panel-title" tabindex="-1">'+text(title)+'</h2><button type="button" data-close aria-label="Đóng chi tiết">×</button></header>'
            +'<div class="assignment-panel-body">'+body+'</div>'+(footer?'<footer>'+footer+'</footer>':'')+'</aside>';
    }

    function previewData(snapshot, day) {
        const at = time => time ? day+' '+time+':00' : null;
        return {
            Co_Nguon_Ca:snapshot.shiftSourceAvailable!==false,
            Nhan_Vien:snapshot.employees.filter(e=>e.active && e.branch===snapshot.branch).map(e=>({
                Ma_NV:e.id, Ho_Ten:e.name, Hoan_Doi:[],
                Ca:e.shifts?.[day] ? {Bat_Dau:e.shifts[day].start+':00',Ket_Thuc:e.shifts[day].end+':00'} : null,
            })),
            Cong_Viec:snapshot.tasks.filter(t=>t.date===day && t.branch===snapshot.branch && ['grooming','cleaning'].includes(t.kind) && t.status!=='cancelled')
                .map(t=>({Id:t.id,Ma_NV:t.employee,Tieu_De:t.title,Dich_Vu:t.service,Loai:t.kind,Ma_DL:t.bookingId,
                    Trang_Thai:t.status,Bat_Dau_Du_Kien:at(t.start),Ket_Thuc_Du_Kien:at(t.end)})),
        };
    }

    function mount(root, {snapshot = null, now = () => new Date()} = {}) {
        let date = dayFormat.format(now()), kind = 'all', model, error = '', pending = false, request = 0;
        const scope=!snapshot && typeof source!=='undefined' && source.accountId
            ? `${source.accountId}:${source.reception?.branchCode}` : '';
        if (scope) {
            try {
                const saved=JSON.parse(sessionStorage.getItem('pawnest.calendar.view:'+scope)||'{}');
                const value=sessionStorage.getItem('pawnest.assignment.date:'+scope)||saved?.date;
                if (/^20\d\d-\d\d-\d\d$/.test(value||'')) date=value;
            } catch {}
        }
        let selected, mode = 'detail', choice, saving = false, panelError = '';
        const staff = () => model?.Nhan_Vien || [];
        const tasks = () => model?.Cong_Viec || [];
        const taskList = id => tasks().filter(task=>task.Ma_NV===id);
        const stats = (list,type) => {
            const filtered = list.filter(task=>task.Loai===type);
            return [filtered.filter(task=>task.Trang_Thai==='completed').length,filtered.length];
        };
        const kpi = (title,value,total,unit) => '<article class="assignment-kpi"><h2>'+title+'</h2><div><strong>'+value+'</strong><span>/ '+total+' '+unit+'</span></div></article>';
        const timed = task => windowText(task.Bat_Dau_Du_Kien,task.Ket_Thuc_Du_Kien);
        const tip = task => [taskTitle(task),task.Ten_Phong,taskService(task),
            task.Loai==='cleaning'?task.Dich_Vu:null,timed(task),taskStatus(task,+now()),
            staff().find(employee=>employee.Ma_NV===task.Ma_NV)?.Ho_Ten].filter(Boolean).join(' · ');

        function taskBox(task,lane) {
            const left = position(minute(time(task.Bat_Dau_Du_Kien))), right = position(minute(time(task.Ket_Thuc_Du_Kien)));
            const width = right-left;
            const compact = width<100, cleaning = task.Loai==='cleaning';
            const content = compact && cleaning
                ? '<span class="assignment-room-compact">'+cleaningIcon+(width>=52?'<b>'+text(compactRoom(task))+'</b>':'')+'</span>'
                : '<span>'+text(taskTitle(task))+'</span>'+(!compact?'<small>'+text(taskService(task))+'</small>':'');
            return '<button type="button" class="assignment-task is-'+state(task,+now())+(compact?' is-compact':'')+'" data-task="'+text(task.Id)+'" aria-pressed="false"'
                +' style="left:'+left+'px;width:'+width+'px;top:'+(16+lane*62)+'px" aria-label="'+text(tip(task))+'">'
                +content+'</button>';
        }

        function row(employee) {
            const all = taskList(employee.Ma_NV), shift = employee.Ca;
            const load = shift && workload(all,shift);
            const laneEnds = [];
            const entry = all.filter(fitsTimeline).sort((a,b)=>String(a.Bat_Dau_Du_Kien).localeCompare(b.Bat_Dau_Du_Kien)).map(task=>{
                const start = minute(time(task.Bat_Dau_Du_Kien));
                let lane = laneEnds.findIndex(end=>end<=start);
                if (lane<0) lane = laneEnds.length;
                laneEnds[lane] = minute(time(task.Ket_Thuc_Du_Kien));
                return {task,lane};
            });
            const start = shift && position(minute(shift.Bat_Dau)), end = shift && position(minute(shift.Ket_Thuc));
            const loadTip = load && (load.used+' / '+load.total+' phút'+(load.overlap?' · Có công việc trùng giờ':''));
            return '<div class="assignment-row" style="--lanes:'+Math.max(1,laneEnds.length)+'"><div class="assignment-employee">'
                +'<button type="button" data-employee="'+text(employee.Ma_NV)+'" aria-pressed="false">'+text(employee.Ho_Ten)+'</button><small>'+shiftText(shift)+'</small>'
                +(load?'<div class="assignment-load" tabindex="0" title="'+text(loadTip)+'" aria-label="'+text(loadTip)+'"><span><i style="width:'+load.ratio+'%"></i></span><small>'+load.ratio+'%</small></div>':'')
                +'</div><div class="assignment-track">'+(shift?'<div class="assignment-on-shift" style="left:'+start+'px;width:'+(end-start)+'px"></div>':'')
                +'<div class="assignment-grid" aria-hidden="true"></div>'+entry.filter(({task})=>kind==='all'||task.Loai===kind).map(({task,lane})=>taskBox(task,lane)).join('')
                +'<div class="assignment-now" aria-hidden="true" hidden></div></div></div>';
        }

        function updateClock() {
            const currentTime = now(), current = minute(clockFormat.format(currentTime));
            const viewingToday = date===dayFormat.format(currentTime);
            root.querySelectorAll('.assignment-now').forEach(line=>{
                line.hidden = !viewingToday || current<START || current>END;
                line.style.left = position(current)+'px';
            });
            const duty = staff().filter(({Ca})=>Ca && stamp(date+' '+Ca.Bat_Dau)<=+currentTime && +currentTime<stamp(date+' '+Ca.Ket_Thuc)).length;
            const firstKpi = root.querySelector('.assignment-kpi strong');
            if (firstKpi && model?.Co_Nguon_Ca) firstKpi.textContent = duty;
            for (const box of root.querySelectorAll('.assignment-track [data-task]')) {
                const task = tasks().find(t=>t.Id===box.dataset.task);
                for (const status of Object.keys(labels)) box.classList.toggle('is-'+status,state(task,+currentTime)===status);
                box.setAttribute('aria-label',tip(task));
            }
            const warning = root.querySelector('[data-task-warning]');
            if (warning) {
                const task = tasks().find(t=>t.Id===selected?.id);
                if (task) {
                    const label = lateLabel(task,+currentTime);
                    warning.textContent = label;
                    warning.hidden = !label;
                }
            }
            const swap = root.querySelector('[data-swap]');
            const employee = staff().find(e=>e.Ma_NV===selected?.id);
            if (swap && employee?.Ca && stamp(date+' '+employee.Ca.Bat_Dau)<=+currentTime) swap.disabled = true;
        }

        const hint=document.createElement('div');
        hint.className='assignment-task-tooltip';
        hint.hidden=true;
        hint.setAttribute('role','tooltip');
        document.body.append(hint);
        const hideHint=()=>{hint.hidden=true;};
        function showHint(event) {
            const box=event.target.closest('.assignment-task');
            if(!box)return;
            hint.textContent=box.getAttribute('aria-label');
            hint.hidden=false;
            const rect=box.getBoundingClientRect();
            hint.style.left=Math.max(8,Math.min(rect.left,innerWidth-hint.offsetWidth-8))+'px';
            hint.style.top=Math.max(8,rect.top>hint.offsetHeight+12?rect.top-hint.offsetHeight-6:
                Math.min(innerHeight-hint.offsetHeight-8,rect.bottom+6))+'px';
        }
        root.addEventListener('pointerover',showHint);
        root.addEventListener('focusin',showHint);
        for(const event of ['pointerout','focusout','click'])root.addEventListener(event,hideHint);
        root.addEventListener('keydown',event=>{if(event.key==='Escape')hideHint();});
        root.addEventListener('scroll',hideHint,true);
        window.addEventListener('resize',hideHint);
        function sizeTask(box) {
            const title=box.querySelector('span');
            if(!title || title.classList.contains('assignment-room-compact'))return;
            box.classList.remove('is-tiny');
            box.classList.toggle('is-tiny',title.scrollWidth>title.clientWidth);
        }
        const sizes=new ResizeObserver(entries=>entries.forEach(({target})=>sizeTask(target)));
        function renderBoard() {
            hideHint();
            sizes.disconnect();
            const scroller = root.querySelector('.assignment-timeline');
            const x = scroller?.scrollLeft || 0, y = scroller?.scrollTop || 0;
            const [groomed,grooming] = stats(tasks(),'grooming'), [cleaned,cleaning] = stats(tasks(),'cleaning');
            const status = pending ? 'Đang tải phân công…' : error || (!staff().length ? 'Chưa có nhân viên chăm sóc.' : '');
            const unplanned = tasks().filter(t=>(!fitsTimeline(t) || !staff().some(e=>e.Ma_NV===t.Ma_NV))
                && (kind==='all'||kind===t.Loai));
            root.innerHTML = '<div class="assignment-board"><div class="assignment-kpis">'
                +kpi('Nhân sự trong ca','—',model?.Co_Nguon_Ca ? staff().filter(e=>e.Ca).length:'—','nhân viên')
                +kpi('Tiến độ Grooming',model?groomed:'—',model?grooming:'—','công việc')
                +kpi('Tiến độ dọn phòng',model?.Co_Nguon_Ca?cleaned:'—',model?.Co_Nguon_Ca?cleaning:'—','công việc')
                +'</div><div class="assignment-toolbar"><button type="button" data-day="today">Hôm nay</button>'
                +'<button type="button" data-day="-1" aria-label="Ngày trước">‹</button><button type="button" data-day="1" aria-label="Ngày sau">›</button>'
                +'<label class="assignment-date"><span aria-hidden="true">'+date.split('-').reverse().join('/')+'</span><input type="date" min="2000-01-01" max="2099-12-31" aria-label="Ngày đang xem" value="'+date+'"></label>'
                +'<select aria-label="Lọc công việc"><option value="all">Tất cả công việc</option><option value="grooming">Grooming</option><option value="cleaning">Dọn phòng</option></select></div>'
                +(status?'<div class="assignment-empty" role="status">'+text(status)+(error?' <button type="button" data-retry>Thử lại</button>':'')+'</div>':'')
                +'<div class="assignment-timeline" tabindex="0" aria-label="Timeline công việc 08:00 đến 20:00"><div class="assignment-timeline-inner">'
                +'<div class="assignment-axis"><span>Nhân viên</span><div>'+Array.from({length:13},(_,i)=>'<time style="left:'+i*120+'px">'+String(i+8).padStart(2,'0')+':00</time>').join('')+'</div></div>'
                +staff().map(row).join('')+'</div></div>'
                +(unplanned.length?'<div class="assignment-unplanned" aria-label="Công việc ngoài Timeline">'+unplanned.map(t=>'<button type="button" data-task="'+text(t.Id)+'" aria-pressed="false">'+text(taskTitle(t)+' · '+(t.Ma_NV?'Chưa xếp giờ':'Chờ phân công'))+'</button>').join('')+'</div>':'')
                +'</div><div data-assignment-drawer></div>';
            root.querySelector('select').value = kind;
            root.querySelector('.assignment-timeline').scrollLeft = x;
            root.querySelector('.assignment-timeline').scrollTop = y;
            root.querySelectorAll('.assignment-task').forEach(box=>sizes.observe(box));
            document.fonts.ready.then(()=>root.querySelectorAll('.assignment-task').forEach(sizeTask));
            renderPanel();
            updateClock();
        }

        function renderPanel(focus = false) {
            const host = root.querySelector('[data-assignment-drawer]');
            const task = selected?.type==='task' ? tasks().find(t=>t.Id===selected.id) : null;
            const employee = staff().find(e=>e.Ma_NV===(task?.Ma_NV || selected?.id));
            const options = employee?.Hoan_Doi || [];
            if (!task && !employee) selected = null;
            const scroll = host.querySelector('.assignment-panel-body')?.scrollTop || 0;
            if (!selected) host.innerHTML = '';
            else if (task) host.innerHTML = drawer('Chi tiết công việc',taskContent(task,employee,+now()));
            else if (mode==='swap') {
                const target = options.find(e=>e.Ma_NV===choice);
                const body = '<h3>'+text(employee.Ho_Ten)+'</h3><p>'+shiftText(employee.Ca)+'</p>'
                    +'<div class="assignment-options" role="radiogroup" aria-label="Nhân viên có thể hoán đổi">'
                    +options.map(e=>'<label><input type="radio" name="assignment-choice" value="'+text(e.Ma_NV)+'" '+(choice===e.Ma_NV?'checked':'')+(saving?' disabled':'')+'><span>'
                        +text(e.Ho_Ten)+'<small>'+shiftText(e.Ca)+'</small></span></label>').join('')+'</div>'
                    +(target?'<dl class="assignment-counts">'+fact(employee.Ho_Ten,shiftText(target.Ca))+fact(target.Ho_Ten,shiftText(employee.Ca))+'</dl>':'');
                host.innerHTML = drawer('Hoán đổi ca làm việc',body,(panelError?'<p role="alert">'+text(panelError)+'</p>':'')
                    +'<button type="button" data-confirm '+(!target||saving?'disabled':'')+'>'+(saving?'Đang cập nhật…':'Xác nhận')+'</button>',true);
            } else {
                const list = taskList(employee.Ma_NV).sort((a,b)=>String(a.Bat_Dau_Du_Kien||'~').localeCompare(b.Bat_Dau_Du_Kien||'~'));
                const body = '<h3>'+text(employee.Ho_Ten)+'</h3><p>Chăm sóc thú cưng · '+shiftText(employee.Ca)+'</p>'
                    +'<dl class="assignment-counts">'+fact('Grooming',stats(list,'grooming').join(' / '))+fact('Dọn phòng',stats(list,'cleaning').join(' / '))+'</dl>'
                    +(list.length?'<ul class="assignment-employee-tasks">'+list.map(t=>'<li><button type="button" data-task="'+text(t.Id)+'">'
                        +text(taskTitle(t)+' · '+taskService(t))+'<small>'+text(timed(t)+' · '+taskStatus(t,+now()))+'</small></button></li>').join('')+'</ul>':'');
                host.innerHTML = drawer('Chi tiết nhân viên',body,'<button type="button" data-swap '+(!options.length?'disabled':'')+'>Hoán đổi ca làm việc</button>');
            }
            const area = host.querySelector('.assignment-panel-body');
            if (area) area.scrollTop = scroll;
            for (const el of root.querySelectorAll('[aria-pressed][data-task],[aria-pressed][data-employee]')) {
                const active = el.dataset[selected?.type]===selected?.id && !!selected;
                el.setAttribute('aria-pressed',String(active));
                el.classList.toggle('is-selected',active);
            }
            if (focus) host.querySelector('h2')?.focus({preventScroll:true});
        }

        function close() {
            if (saving) return;
            const last = selected;
            selected = null; mode = 'detail'; choice = null; panelError = '';
            renderPanel();
            if (last) root.querySelector('[data-'+last.type+'="'+CSS.escape(last.id)+'"]')?.focus({preventScroll:true});
        }

        async function load(day = date, {silent = false} = {}) {
            const version = ++request;
            if (day!==date) { date = day; selected = null; mode = 'detail'; choice = null; model = null; }
            try { if(scope) sessionStorage.setItem('pawnest.assignment.date:'+scope,date); } catch {}
            if (!silent) { pending = true; error = ''; renderBoard(); }
            try {
                const result = snapshot ? previewData(snapshot,day) : await read(day);
                if (version===request) { model = result; error = ''; }
            } catch (failure) {
                if (version===request && !silent) error = failure.message || 'Không tải được phân công.';
            } finally {
                if (version===request) { pending = false; renderBoard(); }
            }
        }

        async function confirmSwap() {
            const employee = staff().find(e=>e.Ma_NV===selected?.id), target = employee?.Hoan_Doi.find(e=>e.Ma_NV===choice);
            if (!target || saving) return;
            saving = true; panelError = ''; renderPanel();
            try {
                model = (await P.api(endpoint+'hoan-doi-ca',{method:'POST',body:{
                    ngay:date, ma_nv:employee.Ma_NV, ma_nv_doi:target.Ma_NV,
                    phien_ban:Number(employee.Ca.Phien_Ban), phien_ban_doi:Number(target.Ca.Phien_Ban),
                }})).data;
                mode = 'detail'; choice = null;
            } catch (failure) {
                panelError = failure.message || 'Chưa hoán đổi được ca.';
                if (failure.status===409) {
                    try { model = await read(date); } catch {}
                    choice = null;
                }
            } finally {
                saving = false; renderBoard();
                root.querySelector('#assignment-panel-title')?.focus({preventScroll:true});
            }
        }

        root.classList.add('assignment-workspace');
        root.addEventListener('click',event=>{
            if (event.target.closest('.assignment-date') && event.target.tagName!=='INPUT') {
                const input = root.querySelector('input[type="date"]');
                try { input.showPicker(); } catch { input.focus(); }
                return;
            }
            const button = event.target.closest('button');
            if (!button || button.disabled || saving) return;
            if (button.hasAttribute('data-task-copy')) return void copyTaskValue(button);
            if (button.hasAttribute('data-close')) return close();
            if (button.hasAttribute('data-retry')) return void load();
            if (button.hasAttribute('data-confirm')) return void confirmSwap();
            if (button.hasAttribute('data-back') || button.hasAttribute('data-swap')) {
                mode = button.hasAttribute('data-back')?'detail':'swap'; choice = null; panelError = ''; renderPanel(true); return;
            }
            if (button.dataset.day) {
                const middle = new Date(date+'T12:00:00+07:00');
                middle.setUTCDate(middle.getUTCDate()+Number(button.dataset.day==='today'?0:button.dataset.day));
                return void load(dayFormat.format(button.dataset.day==='today'?now():middle));
            }
            const type = button.dataset.task?'task':button.dataset.employee?'employee':null;
            if (!type) return;
            const id = button.dataset[type];
            if (selected?.type===type && selected.id===id) return close();
            selected = {type,id}; mode = 'detail'; choice = null; panelError = ''; renderPanel(true);
        });
        root.addEventListener('change',event=>{
            const input = event.target;
            if (input.type==='date' && input.value && input.validity.valid && !saving) return void load(input.value);
            if (input.tagName==='SELECT') { kind = input.value; renderBoard(); root.querySelector('select').focus({preventScroll:true}); }
            if (input.name==='assignment-choice') { choice = input.value; renderPanel(); root.querySelector('[name="assignment-choice"]:checked')?.focus({preventScroll:true}); }
        });
        document.addEventListener('keydown',event=>{ if (event.key==='Escape' && selected) close(); });
        const ticker=setInterval(updateClock,20000);
        let lastSync = 0;
        const refreshQuiet = () => {
            if (snapshot || saving) return;
            const nowMs = Date.now();
            if (nowMs - lastSync < 1500) return;
            lastSync = nowMs;
            void load(date, {silent: true});
        };
        const onSync = event => {
            const groups = event.detail?.groups || [];
            if (!groups.length || groups.includes('assignment')) refreshQuiet();
        };
        const onVisible = () => { if (document.visibilityState === 'visible') refreshQuiet(); };
        window.addEventListener('pawnest:view-sync', onSync);
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('pagehide',()=>{
            clearInterval(ticker);
            window.removeEventListener('pawnest:view-sync', onSync);
            document.removeEventListener('visibilitychange', onVisible);
        },{once:true});
        void load();
    }

    async function showTask(host,day,id,onClose) {
        host.classList.add('assignment-workspace');
        const close = () => { host.replaceChildren(); onClose(); };
        const render = body => {
            host.innerHTML = drawer('Chi tiết công việc',body);
            host.querySelector('[data-close]').onclick = close;
            host.querySelectorAll('[data-task-copy]').forEach(button=>{ button.onclick = ()=>void copyTaskValue(button); });
            host.querySelector('h2').focus({preventScroll:true});
        };
        render('<p role="status">Đang tải công việc…</p>');
        const panel = host.firstElementChild;
        try {
            const data = await read(day);
            if (host.firstElementChild!==panel) return;
            const task = data.Cong_Viec.find(item=>item.Id===id);
            render(task?taskContent(task,data.Nhan_Vien.find(e=>e.Ma_NV===task.Ma_NV)):'<p role="status">Công việc đã đổi hoặc không còn trong lịch.</p>');
        } catch (error) {
            if (host.firstElementChild===panel) render('<p role="alert">'+text(error.message)+'</p>');
        }
    }

    document.addEventListener('DOMContentLoaded',()=>{
        const root = document.getElementById('reception-assignment');
        if (!root) return;
        if (source.admin.preview) {
            root.querySelector('[role="status"]').textContent = 'Chưa có dữ liệu xem trước.';
            return;
        }
        mount(root);
    },{once:true});
    return {mount,showTask};
})();
