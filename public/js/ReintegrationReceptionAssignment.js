'use strict';

/* Presentation model only, NOT an API contract. No write adapter exists in this checkout. */
window.ReceptionAssignment = (() => {
    const mounted = new WeakMap();
    const START = 480, END = 1200, RANGE = END - START;
    const text = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const today = now => new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
    const minute = value => Number(value.slice(0,2)) * 60 + Number(value.slice(3,5));
    const instant = (date, time) => new Date(`${date}T${time}:00+07:00`).getTime();
    const percent = n => Math.max(0, Math.min(100, (n - START) / RANGE * 100));
    const dateLabel = date => date.split('-').reverse().join('/');
    const overlaps = (a,b) => minute(a.start) < minute(b.end) && minute(b.start) < minute(a.end);
    const icons = {
        clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>',
        status:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
        clean:'<path d="m14 3-3 9M7 11l9 3-3 7-9-3zM7 17l-1 3m5-2-1 3"/>'
    };
    const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icons[name]}</svg>`;
    const labels = {assigned:'Đã phân công',running:'Đang thực hiện',completed:'Hoàn thành',overdue:'Quá giờ'};

    function mount(root, {snapshot = null, now = () => new Date()} = {}) {
        mounted.get(root)?.destroy();
        // Isolate the view from fixture mutation. The runtime deliberately passes no snapshot.
        let model = snapshot ? JSON.parse(JSON.stringify(snapshot)) : null;
        let date = today(now()), kind = 'all', selected = null, mode = 'detail', choice = null;
        let returnFocus = null, tooltipTimer, timer;
        const controller = new AbortController();
        const listen = (node, event, fn) => node.addEventListener(event, fn, {signal:controller.signal});
        const employees = () => (model?.employees || []).filter(e => e.branch === model.branch && e.role === 'VT03' && e.active);
        const tasks = () => (model?.tasks || []).filter(t => t.date === date && t.branch === model.branch && t.status !== 'cancelled');
        const shift = e => e.shifts?.[date] || null; // Never invent a shift from booking times.
        const state = t => t.status !== 'completed' && instant(t.date,t.end) < now().getTime() ? 'overdue' : t.status;
        const movable = t => t.status === 'assigned' && instant(t.date,t.start) > now().getTime();
        function fits(task, employee, ignored = []) {
            const s = shift(employee);
            return employee.active && employee.role === 'VT03' && employee.branch === task.branch && s &&
                employee.skills?.includes(task.skill) && minute(s.start) <= minute(task.start) && minute(s.end) >= minute(task.end) &&
                !tasks().some(other => other.employee === employee.id && !ignored.includes(other.id) &&
                    (overlaps(task,other) || (state(other) === 'overdue' && other.status !== 'completed' && minute(other.start) < minute(task.end))));
        }
        function candidates(task) {
            if (!movable(task)) return [];
            if (mode === 'reassign') return employees().filter(e => e.id !== task.employee && fits(task,e,[task.id]));
            return tasks().filter(other => other.id !== task.id && other.employee !== task.employee && movable(other) &&
                fits(task, employees().find(e => e.id === other.employee) || {}, [task.id,other.id]) &&
                fits(other, employees().find(e => e.id === task.employee) || {}, [task.id,other.id]));
        }
        function totals(list, type) {
            const filtered = list.filter(t => t.kind === type);
            return `${filtered.filter(t => t.status === 'completed').length} / ${filtered.length} công việc`;
        }
        function kpi(title, value, denominator, unit) {
            return `<article class="assignment-kpi"><h2>${title}</h2><div><strong>${value}</strong><span>/ ${denominator} ${unit}</span></div></article>`;
        }
        function laneTasks(list) {
            const ends = [];
            return [...list].sort((a,b) => minute(a.start)-minute(b.start)).map(task => {
                let lane = ends.findIndex(end => end <= minute(task.start));
                if (lane < 0) lane = ends.length;
                ends[lane] = minute(task.end);
                return {task,lane};
            });
        }
        function rows() {
            return employees().map(e => {
                const all = tasks().filter(t => t.employee === e.id), s = shift(e);
                const duration = all.reduce((sum,t) => sum + minute(t.end)-minute(t.start),0);
                const load = s ? Math.round(duration/(minute(s.end)-minute(s.start))*100) : null;
                const entries = laneTasks(all); // Keep lanes stable when filtering.
                const lanes = Math.max(1,...entries.map(x => x.lane+1));
                const selectedTask = selected?.type === 'task' ? tasks().find(t => t.id === selected.id) : null;
                let preview = '';
                if (selectedTask && mode === 'reassign' && candidates(selectedTask).some(c => c.id === e.id)) {
                    preview = `<div class="assignment-slot ${choice === e.id ? 'is-choice' : ''}" style="left:${percent(minute(selectedTask.start))}%;width:${percent(minute(selectedTask.end))-percent(minute(selectedTask.start))}%" aria-hidden="true"></div>`;
                }
                return `<div class="assignment-row" style="--lanes:${lanes}"><div class="assignment-employee">
                    <button type="button" data-employee="${text(e.id)}" aria-pressed="${selected?.type === 'employee' && selected.id === e.id}">${text(e.name)}</button>
                    <small>${s ? `${text(s.start)} – ${text(s.end)}` : 'Chưa có ca'}</small>
                    ${load === null ? '' : `<div class="assignment-load"><span><i style="width:${Math.min(100,load)}%"></i></span><small>${load}%</small></div>`}
                </div><div class="assignment-track">
                    ${s ? `<div class="assignment-on-shift" style="left:${percent(minute(s.start))}%;width:${percent(minute(s.end))-percent(minute(s.start))}%"></div>` : ''}
                    <div class="assignment-grid" aria-hidden="true"></div>${preview}
                    ${entries.filter(({task:t}) => (kind === 'all' || t.kind === kind) && minute(t.end)>START && minute(t.start)<END).map(({task:t,lane}) =>
                        `<button type="button" class="assignment-task is-${text(state(t))} ${selected?.type === 'task' && selected.id === t.id ? 'is-selected' : ''} ${mode === 'swap' && choice === t.id ? 'is-preview' : ''}"
                            data-task="${text(t.id)}" style="left:${percent(minute(t.start))}%;width:${percent(minute(t.end))-percent(minute(t.start))}%;top:calc(24px + ${lane} * 62px)"
                            aria-label="${text(`${t.title}, ${t.service}, ${t.start} – ${t.end}, ${e.name}, ${labels[state(t)]}`)}" aria-pressed="${selected?.type === 'task' && selected.id === t.id}">
                            <span>${t.kind === 'cleaning' ? icon('clean') : ''}${text(t.title)}</span><small>${text(t.service)}</small>
                        </button>`).join('')}
                    <div class="assignment-now" aria-hidden="true" hidden></div>
                </div></div>`;
            }).join('');
        }
        function render() {
            hideTooltip();
            const scroll = root.querySelector('.assignment-timeline')?.scrollLeft || 0;
            const total = type => tasks().filter(t => t.kind === type);
            const staff = employees(), stamp = now().getTime();
            const onDuty = staff.filter(e => { const s = shift(e); return s && stamp >= instant(date,s.start) && stamp < instant(date,s.end); }).length;
            root.className = `assignment-workspace ${selected ? 'has-panel' : ''}`;
            root.innerHTML = `<div class="assignment-board"><div class="assignment-kpis">
                ${kpi('Nhân sự trong ca', model && model.shiftSourceAvailable!==false ? onDuty : '—', model ? staff.length : '—','nhân viên')}
                ${kpi('Tiến độ Grooming', model ? total('grooming').filter(t => t.status === 'completed').length : '—',model ? total('grooming').length : '—','công việc')}
                ${kpi('Tiến độ dọn phòng', model && model.cleaningSourceAvailable!==false ? total('cleaning').filter(t => t.status === 'completed').length : '—',model && model.cleaningSourceAvailable!==false ? total('cleaning').length : '—','công việc')}
                </div><div class="assignment-toolbar"><button type="button" data-day="today">Hôm nay</button>
                    <button type="button" data-day="-1" aria-label="Ngày trước">‹</button><button type="button" data-day="1" aria-label="Ngày sau">›</button>
                    <label class="assignment-date"><span aria-hidden="true">${dateLabel(date)}</span><input type="date" aria-label="Ngày đang xem" value="${date}"></label>
                    <select aria-label="Lọc công việc"><option value="all">Tất cả công việc</option><option value="grooming" ${kind === 'grooming' ? 'selected' : ''}>Grooming</option><option value="cleaning" ${kind === 'cleaning' ? 'selected' : ''}>Dọn phòng</option></select>
                </div><div class="assignment-timeline" tabindex="0" aria-label="Timeline công việc 08:00 đến 20:00"><div class="assignment-timeline-inner">
                    <div class="assignment-axis"><span>Nhân viên</span><div>${Array.from({length:13},(_,i) => `<time style="left:${i/12*100}%">${String(i+8).padStart(2,'0')}:00</time>`).join('')}</div></div>
                    ${rows()}
                    ${!model ? '<p class="assignment-empty" role="status">Chưa kết nối nguồn phân công.</p>' : !staff.length ? '<p class="assignment-empty" role="status">Chưa có nhân viên chăm sóc tại chi nhánh.</p>' : ''}
                </div></div></div>${selected ? panel() : ''}<div class="assignment-tooltip" role="tooltip" id="assignment-tooltip" hidden></div>`;
            root.querySelector('.assignment-timeline').scrollLeft = scroll;
            updateClock();
        }
        function panel() {
            const task = selected.type === 'task' ? tasks().find(t => t.id === selected.id) : null;
            const employee = employees().find(e => e.id === (task?.employee || selected.id));
            const title = mode === 'reassign' ? 'Đổi nhân viên phụ trách' : mode === 'swap' ? 'Hoán đổi công việc' : task ? 'Chi tiết công việc' : 'Chi tiết nhân viên';
            let body = '', footer = '';
            if (mode !== 'detail' && task) {
                const list = candidates(task);
                body = `<h3>${text(task.title)}</h3><p>${text(task.start)} – ${text(task.end)}</p><div class="assignment-options" role="radiogroup" aria-label="${title}">
                    ${list.length ? list.map(c => {
                        const e = mode === 'reassign' ? c : employees().find(e => e.id === c.employee);
                        return `<label><input type="radio" name="assignment-choice" value="${text(c.id)}" ${choice === c.id ? 'checked' : ''}><span>${text(e.name)}<small>${mode === 'swap' ? `${text(c.title)} · ${text(c.start)} – ${text(c.end)}` : `${text(shift(e).start)} – ${text(shift(e).end)}`}</small></span></label>`;
                    }).join('') : '<p>Không có lựa chọn phù hợp.</p>'}</div>
                    ${choice ? `<div class="assignment-preview" role="status">${mode === 'reassign' ? `${text(task.title)} → ${text(employees().find(e => e.id === choice)?.name)}` : `${text(task.title)} ↔ ${text(tasks().find(t => t.id === choice)?.title)}`}<small>Giữ nguyên thời gian công việc</small></div>` : ''}`;
                footer = '<p class="assignment-unavailable">Chưa kết nối thao tác điều phối.</p><button type="button" disabled>Xác nhận</button>';
            } else if (task) {
                body = `<h3>${text(task.title)}</h3><p>${text(task.service)}</p><div class="assignment-facts">
                    <div>${icon('clock')}<span>${text(task.start)} – ${text(task.end)}</span></div>
                    <div>${icon('person')}<span>${text(employee?.name)}</span></div>
                    <div>${icon('status')}<span>${labels[state(task)]}</span></div></div>`;
                if (movable(task)) footer = '<button type="button" data-mode="reassign">Đổi nhân viên phụ trách</button><button type="button" data-mode="swap">Hoán đổi công việc</button>';
            } else if (employee) {
                const s = shift(employee), list = tasks().filter(t => t.employee === employee.id);
                body = `<h3>${text(employee.name)}</h3><p>${s ? `${text(s.start)} – ${text(s.end)}` : 'Chưa có ca'}</p><dl class="assignment-counts"><div><dt>Grooming</dt><dd>${totals(list,'grooming')}</dd></div><div><dt>Dọn phòng</dt><dd>${totals(list,'cleaning')}</dd></div></dl>`;
                // BLOCKED: no date-scoped shift persistence or atomic shift-swap endpoint.
                footer = '<button type="button" disabled>Hoán đổi ca làm việc</button>';
            }
            return `<aside class="assignment-panel" aria-labelledby="assignment-panel-title"><header>${mode !== 'detail' ? '<button type="button" data-back aria-label="Quay lại">‹</button>' : ''}<h2 id="assignment-panel-title" tabindex="-1">${title}</h2><button type="button" data-close aria-label="Đóng chi tiết">×</button></header><div class="assignment-panel-body">${body}</div><footer>${footer}</footer></aside>`;
        }
        function hideTooltip() {
            clearTimeout(tooltipTimer);
            root.querySelectorAll('[aria-describedby="assignment-tooltip"]').forEach(el => el.removeAttribute('aria-describedby'));
            const tooltip = root.querySelector('.assignment-tooltip');
            if (tooltip) tooltip.hidden = true;
        }
        function tooltipFor(button) {
            hideTooltip();
            tooltipTimer = setTimeout(() => {
                if (!button.isConnected) return;
                const tooltip = root.querySelector('.assignment-tooltip'), t = tasks().find(t => t.id === button.dataset.task);
                const e = employees().find(e => e.id === t.employee);
                tooltip.textContent = `${t.title} · ${t.service} · ${t.start} – ${t.end} · ${e?.name || ''}`;
                tooltip.hidden = false;
                const box = button.getBoundingClientRect(), tip = tooltip.getBoundingClientRect();
                tooltip.style.left = `${Math.max(8,Math.min(box.left,innerWidth-tip.width-8))}px`;
                tooltip.style.top = `${box.bottom+tip.height+12 < innerHeight ? box.bottom+8 : Math.max(8,box.top-tip.height-8)}px`;
                button.setAttribute('aria-describedby','assignment-tooltip');
            },400);
        }
        function close() {
            selected = null; mode = 'detail'; choice = null; render();
            if (returnFocus) [...root.querySelectorAll('[data-task],[data-employee]')].find(el => el.dataset[returnFocus.type] === returnFocus.id)?.focus({preventScroll:true});
        }
        function changeDay(value) {
            date = value; selected = null; mode = 'detail'; choice = null; render();
            root.querySelector('input[type="date"]').focus({preventScroll:true});
        }
        function updateClock() {
            const stamp = now(), parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(stamp);
            const current = minute(parts), show = today(stamp) === date && current >= START && current <= END;
            root.querySelectorAll('.assignment-now').forEach(line => { line.hidden = !show; line.style.left = `${percent(current)}%`; });
        }
        listen(root,'click',event => {
            if (event.target.closest('.assignment-date')) {
                const input = root.querySelector('input[type="date"]');
                try { input.showPicker?.(); } catch { input.focus(); }
                return;
            }
            const button = event.target.closest('button');
            if (!button || button.disabled) return;
            if (button.hasAttribute('data-close')) return close();
            if (button.hasAttribute('data-back')) { mode = 'detail'; choice = null; render(); root.querySelector('#assignment-panel-title')?.focus(); return; }
            if (button.dataset.day) {
                const d = new Date(`${date}T12:00:00+07:00`); d.setUTCDate(d.getUTCDate()+Number(button.dataset.day === 'today' ? 0 : button.dataset.day));
                changeDay(button.dataset.day === 'today' ? today(now()) : today(d)); return;
            }
            if (button.dataset.mode) { mode = button.dataset.mode; choice = null; render(); root.querySelector('#assignment-panel-title')?.focus(); return; }
            const type = button.dataset.task ? 'task' : button.dataset.employee ? 'employee' : null;
            if (type) {
                const id = button.dataset[type];
                if (selected?.id === id && selected.type === type) return close();
                selected = {type,id}; returnFocus = {type,id}; mode = 'detail'; choice = null; render();
                root.querySelector('#assignment-panel-title')?.focus({preventScroll:true});
            }
        });
        listen(root,'change',event => {
            if (event.target.matches('input[type="date"]') && /^\d{4}-\d{2}-\d{2}$/.test(event.target.value)) return changeDay(event.target.value);
            if (event.target.matches('select')) { kind = event.target.value; selected = null; mode = 'detail'; choice = null; render(); root.querySelector('select').focus(); }
            if (event.target.name === 'assignment-choice') {
                choice = event.target.value; render();
                [...root.querySelectorAll('[name="assignment-choice"]')].find(el => el.value === choice)?.focus({preventScroll:true});
            }
        });
        listen(root,'pointerover',e => { const button = e.target.closest('[data-task]'); if (button && !button.contains(e.relatedTarget)) tooltipFor(button); });
        listen(root,'pointerout',e => { const button = e.target.closest('[data-task]'); if (button && !button.contains(e.relatedTarget)) hideTooltip(); });
        listen(root,'focusin',e => { if (e.target.matches('[data-task]')) tooltipFor(e.target); });
        listen(root,'focusout',hideTooltip);
        root.addEventListener('scroll',hideTooltip,{capture:true,signal:controller.signal});
        listen(document,'keydown',e => { if (e.key === 'Escape' && selected) close(); });
        listen(window,'resize',hideTooltip);
        render();
        timer = setInterval(() => {
            const active = root.contains(document.activeElement) ? document.activeElement : null;
            const focusKey = active?.dataset.task ? ['task',active.dataset.task] : active?.dataset.employee ? ['employee',active.dataset.employee] : null;
            // Avoid destroying a date picker/radio interaction. Refresh time-derived states when idle.
            if (!selected && !active) render(); else updateClock();
            if (focusKey) root.querySelector(`[data-${focusKey[0]}="${CSS.escape(focusKey[1])}"]`)?.focus({preventScroll:true});
        },60000);
        const view = {update(snapshot){model=snapshot?JSON.parse(JSON.stringify(snapshot)):null;render();},destroy() { clearInterval(timer); hideTooltip(); controller.abort(); root.replaceChildren(); mounted.delete(root); }};
        mounted.set(root, view);
        return view;
    }
    document.addEventListener('DOMContentLoaded', () => {
        const root = document.getElementById('reception-assignment');
        if (root) mount(root);
    }, {once:true});
    return {mount};
})();
