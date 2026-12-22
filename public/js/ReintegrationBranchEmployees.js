'use strict';
/* Presentation model only; not an API contract. Runtime starts disconnected.
 * Fixtures belong exclusively to handover/vt05-employees. */
(() => {
    const roles = {VT03:'Chăm sóc', VT02:'Lễ tân', VT04:'Nhân viên kho'};
    const columns = {
        VT03:[['grooming','Grooming'],['boarding','Lưu trú'],['cleaning','Vệ sinh'],['onTime','Đúng giờ']],
        VT02:[['appointments','Lịch hẹn đã xử lý'],['intake','Tiếp nhận'],['handover','Bàn giao'],['invoices','Hóa đơn']],
        VT04:[['receipts','Phiếu nhập đã lập'],['counts','Phiếu kiểm kê đã lập'],['approved','Chứng từ được duyệt'],['rejected','Chứng từ bị từ chối']]
    };
    const issues = {late:['Công việc hoàn thành trễ','Đã hoàn tất'],overdue:['Công việc quá hạn','Chưa hoàn thành'],loss:['Hao hụt vật tư','Ngoài định mức']};
    const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const normalize = value => String(value).trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
    const number = value => value === null || value === undefined ? '—' : typeof value === 'number' ? value.toLocaleString('vi-VN') : e(value);
    const iso = d => d.toISOString().slice(0,10);
    const date = value => value ? value.slice(0,10).split('-').reverse().join('/') : 'Chưa có dữ liệu';
    const addDays = (value, days) => {const d=new Date(value+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+days); return iso(d);};
    const weekStart = value => {const d=new Date(value+'T12:00:00Z'); return addDays(value,-((d.getUTCDay()+6)%7));};
    const section = (title, body) => `<section class="be-section"><h3>${e(title)}</h3>${body}</section>`;
    const pairs = rows => `<dl>${rows.map(([label,value])=>`<div><dt>${e(label)}</dt><dd>${value === null || value === undefined || value === '' ? 'Chưa có dữ liệu' : e(value)}</dd></div>`).join('')}</dl>`;
    const identity = staff => `<div class="be-identity"><span class="be-avatar" aria-hidden="true">${e(staff.name.split(' ').slice(-2).map(x=>x[0]).join(''))}</span><div><h2>${e(staff.name)}</h2><small>${e(staff.id)} · ${e(roles[staff.role])}</small></div></div>`;
    const contact = staff => section('Thông tin liên hệ',pairs([['Số điện thoại',staff.phone],['Email',staff.email]]));
    const status = staff => staff.status === 'Đang Làm Việc' ? '<span class="be-status active">Hoạt động</span>' : staff.status === 'Nghỉ Việc' ? '<span class="be-status">Ngừng hoạt động</span>' : 'Chưa có dữ liệu';
    const button = (label, action, extra='') => `<button type="button" data-action="${action}" ${extra}>${label}</button>`;
    function mount(root, model={}) {
        if (!root || root.dataset.mounted) return;
        root.dataset.mounted='true';
        // No snapshot is passed by PHP. An eventual server adapter must enforce branch ACL first.
        const state = {tab:'list',search:'',role:'',status:'',page:1,week:weekStart(model.today || iso(new Date())),scheduleRole:'',resultRole:'VT03',period:'month',panel:null};
        const today=model.today || iso(new Date());
        const staff=(model.staff || []).filter(s=>roles[s.role]);
        const pageSize=15;
        let returnFocus=null;
        root.innerHTML=`<div class="be-tabs" role="tablist" aria-label="Nhân viên">${[['list','Danh sách nhân viên'],['schedule','Lịch ca'],['results','Kết quả làm việc']].map(([key,label])=>button(e(label),'tab',`id="be-tab-${key}" role="tab" data-tab="${key}" aria-controls="be-content"`)).join('')}</div><div id="be-content" role="tabpanel"></div><aside class="be-panel" role="dialog" aria-modal="false" aria-labelledby="be-panel-title" hidden><header><span id="be-panel-title"></span>${button('×','close','aria-label="Đóng chi tiết"')}</header><div class="be-panel-body"></div></aside>`;
        const content=root.querySelector('#be-content'),panel=root.querySelector('.be-panel'),body=panel.querySelector('.be-panel-body');
        const available = key => model[key]?.status === 'ready';
        const notice = (key, empty) => {
            const data=model[key] || {};
            const messages={loading:'Đang tải dữ liệu…',error:'Không tải được dữ liệu. Vui lòng thử lại sau.',offline:'Mất kết nối dữ liệu.',forbidden:'Bạn không có quyền xem dữ liệu này.',blocked:'Nguồn dữ liệu chưa được kết nối.'};
            return `<p class="be-empty" role="status">${e(data.status==='ready' ? empty : messages[data.status] || messages.blocked)}</p>`;
        };
        function dropdown(key,label,options) {
            const selected=options.find(([value])=>value===state[key]);
            return `<details class="be-dropdown"><summary aria-label="${e(label)}">${e(selected?.[1] || label)}<span aria-hidden="true">⌄</span></summary><div class="be-options">${options.map(([value,text])=>button(e(text),'filter',`data-key="${key}" data-value="${e(value)}" aria-pressed="${value===state[key]}"`)).join('')}</div></details>`;
        }
        const roleFilter = key => dropdown(key,'Vai trò',[['','Tất cả vai trò'],...Object.entries(roles)]);
        function row(staff, cells, key='employee') {
            const id=key+':'+staff.id;
            return `<tr class="${state.panel===id?'is-selected':''}"><td>${button(e(key==='employee'?staff.id:staff.name),key,`data-id="${e(staff.id)}" aria-expanded="${state.panel===id}"`)}</td>${cells.map(value=>`<td>${value}</td>`).join('')}<td class="be-chevron" aria-hidden="true">›</td></tr>`;
        }
        const table = (heads,rows,cls='') => `<div class="be-table-scroll"><table class="be-table ${cls}"><thead><tr>${heads.map(h=>`<th scope="col">${e(h)}</th>`).join('')}<th scope="col"><span class="be-sr">Chi tiết</span></th></tr></thead><tbody>${rows}</tbody></table></div>`;
        function renderList() {
            const filtered=staff.filter(s=>(!state.role||s.role===state.role)&&(!state.status||s.status===state.status)&&normalize(s.id+' '+s.name).includes(normalize(state.search)));
            const start=(state.page-1)*pageSize;
            content.innerHTML=`<div class="be-toolbar"><label class="be-search"><span aria-hidden="true">⌕</span><input aria-label="Tìm tên, mã nhân viên" placeholder="Tìm tên, mã nhân viên…" value="${e(state.search)}" type="search">${button('×','clear','aria-label="Xóa từ khóa" '+(!state.search?'hidden':''))}</label><div class="be-filters">${roleFilter('role')}${dropdown('status','Trạng thái',[['','Trạng thái'],['Đang Làm Việc','Hoạt động'],['Nghỉ Việc','Ngừng hoạt động']])}</div></div>${table(['Mã NV','Họ và tên','Vai trò','Ngày vào làm','Trạng thái'],available('directory')?filtered.slice(start,start+pageSize).map(s=>row(s,[e(s.name),e(roles[s.role]),date(s.joined),status(s)])).join(''):'','be-directory')}${!available('directory')||!filtered.length?notice('directory','Không tìm thấy nhân viên phù hợp.'):''}<div class="be-footer" aria-live="polite">${available('directory')?`Hiển thị ${filtered.length?start+1:0}–${Math.min(start+pageSize,filtered.length)} / ${filtered.length} nhân viên`: 'Chưa có dữ liệu nhân viên'}${filtered.length>pageSize?`<div>${button('‹','page','data-step="-1" aria-label="Trang trước" '+(state.page===1?'disabled':''))}<span>${state.page}</span>${button('›','page','data-step="1" aria-label="Trang sau" '+(start+pageSize>=filtered.length?'disabled':''))}</div>`:''}</div>`;
        }
        const days = () => Array.from({length:7},(_,i)=>addDays(state.week,i));
        const shiftFor = (id, day) => (model.schedule?.shifts || []).filter(x=>x.employee===id&&x.date===day);
        const shiftText = shift => shift.off ? 'Nghỉ' : `${shift.start}–${shift.end}`;
        function shiftButton(s,day,shifts) {
            if(!available('schedule') || !shifts.length) return '<span class="be-unknown" title="Chưa có dữ liệu lịch ca">—</span>';
            return button(shifts.map(x=>`<span class="be-shift ${['morning','middle','afternoon'].includes(x.kind)?x.kind:''} ${x.off?'off':''}">${e(shiftText(x))}</span>`).join(''),'shift',`data-id="${e(s.id)}" data-date="${day}" aria-label="${e(s.name+' · '+date(day)+' · '+shifts.map(shiftText).join(', '))}" aria-expanded="${state.panel==='shift:'+s.id+':'+day}"`);
        }
        function renderSchedule() {
            const rows=staff.filter(s=>!state.scheduleRole||s.role===state.scheduleRole);
            const dates=days();
            content.innerHTML=`<div class="be-toolbar"><div class="be-week">${button('Tuần này','today')}${button('‹','week','data-step="-1" aria-label="Tuần trước"')}<span>${date(state.week)} – ${date(dates[6])}</span>${button('›','week','data-step="1" aria-label="Tuần sau"')}</div>${roleFilter('scheduleRole')}</div><div class="be-table-scroll"><table class="be-table be-schedule"><thead><tr><th scope="col">Nhân viên</th>${dates.map((day,i)=>`<th scope="col" class="${day===today?'is-today':''}">${['T2','T3','T4','T5','T6','T7','CN'][i]}<span>${date(day).slice(0,5)}</span></th>`).join('')}</tr></thead><tbody>${rows.map(s=>`<tr><th scope="row">${e(s.name)}<small>${e(roles[s.role])}</small></th>${dates.map(day=>`<td class="${day===today?'is-today':''}">${shiftButton(s,day,shiftFor(s.id,day))}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th colspan="8">Nhân sự được bố trí theo ngày</th></tr>${Object.entries(roles).filter(([role])=>!state.scheduleRole||state.scheduleRole===role).map(([role,label])=>`<tr><th scope="row">${e(label)}</th>${dates.map(day=>`<td>${available('schedule')&&staff.filter(s=>s.role===role).every(s=>shiftFor(s.id,day).length)?new Set((model.schedule.shifts||[]).filter(x=>x.date===day&&!x.off&&staff.some(s=>s.id===x.employee&&s.role===role)).map(x=>x.employee)).size:'—'}</td>`).join('')}</tr>`).join('')}</tfoot></table></div>${!available('schedule')||!rows.length?notice('schedule','Không có dữ liệu lịch ca.'):''}<div class="be-legend"><span><i class="morning"></i>Ca sáng</span><span><i class="middle"></i>Ca giữa</span><span><i class="afternoon"></i>Ca chiều</span></div>`;
        }
        const report = () => model.results?.[state.resultRole]?.[state.period] || {};
        function renderResults() {
            const data=report(), cols=columns[state.resultRole];
            const labels=state.resultRole==='VT03'?['Lượt thú cưng phục vụ','Công việc hoàn thành','Hoàn thành đúng giờ','Doanh thu Grooming']:cols.map(x=>x[1]);
            content.innerHTML=`<div class="be-toolbar">${dropdown('resultRole','Vai trò',Object.entries(roles))}<div class="be-filters"><span class="be-range">${e(data.range || 'Chưa có khoảng thời gian được xác nhận')}</span>${dropdown('period','Kỳ báo cáo',[['month','Tháng này'],['previousMonth','Tháng trước']])}</div></div><div class="be-kpis">${labels.map((label,i)=>`<article><h3>${e(label)}</h3><div>${number(data.kpis?.[i])}</div>${i===3&&data.growth!=null?`<small>${e(data.growth)}</small>`:''}</article>`).join('')}</div><div class="be-analysis"><section>${section('Phân bố công việc theo khung giờ',data.heatmap?.length?`<div class="be-heat-scroll"><div class="be-heat" style="--hours:${data.hours.length}"><span></span>${data.hours.map(h=>`<small>${e(h)}h</small>`).join('')}${data.heatmap.map((values,day)=>`<small>${['T2','T3','T4','T5','T6','T7','CN'][day]}</small>${values.map((count,hour)=>button('', 'heat',`class="be-heat-cell level-${Math.min(5,Math.max(0,count))}" data-day="${day}" data-hour="${hour}" title="${['T2','T3','T4','T5','T6','T7','CN'][day]} · ${data.hours[hour]}h · ${count} việc" aria-label="${['T2','T3','T4','T5','T6','T7','CN'][day]} · ${data.hours[hour]}h · ${count} việc" aria-expanded="${state.panel==='heat:'+day+':'+hour}"`)).join('')}`).join('')}</div></div><div class="be-heat-legend">0 ${[0,1,2,3,4,5].map(i=>`<i class="level-${i}"></i>`).join('')} ${number(Math.max(...data.heatmap.flat()))} việc</div>`:notice('analytics','Không có công việc trong kỳ.'))}</section><section>${section('Cần xem xét',Object.entries(data.issues||{}).map(([key,issue])=>issues[key]?button(`<i class="be-dot ${key}"></i><span>${e(issues[key][0])}<small>${e(issues[key][1])}</small></span><strong>${number(issue.count)}</strong><span aria-hidden="true">›</span>`,'issue',`class="be-issue" data-issue="${key}" aria-expanded="${state.panel==='issue:'+key}"`):'').join('') || notice('analytics','Không có vấn đề cần xem xét.'))}</section></div>${section('Kết quả theo nhân viên',table(['Nhân viên',...cols.map(x=>x[1])],(data.employees||[]).map(result=>{const s=staff.find(x=>x.id===result.id);return s?row(s,cols.map(([key])=>number(result[key])),'result'):'';}).join(''))+(!(data.employees||[]).length?notice('analytics','Không có công việc trong kỳ.') : ''))}`;
        }
        function draw() {
            root.querySelectorAll('[role=tab]').forEach(tab=>{const active=tab.dataset.tab===state.tab;tab.setAttribute('aria-selected',String(active)); tab.tabIndex=active?0:-1;});
            content.setAttribute('aria-labelledby','be-tab-'+state.tab);
            ({list:renderList,schedule:renderSchedule,results:renderResults})[state.tab]();
        }
        function closePanel(restore=true) {
            state.panel=null; panel.hidden=true; draw();
            if(restore&&returnFocus){const target=root.querySelector(returnFocus);target?.focus();}
        }
        function personalResult(s, includeRange=true) {
            const data=report(),result=(data.employees||[]).find(x=>x.id===s.id)||{};
            return (includeRange?section('Trong kỳ đang xem',`<p>${e(data.range||'Chưa có dữ liệu')}</p>`):'')+section('Kết quả công việc',pairs(columns[s.role].map(([key,label])=>[label,number(result[key])])));
        }
        function setPanel(key,title,html,trigger) {
            if(state.panel===key){closePanel();return;}
            const opening=panel.hidden;
            state.panel=key;
            if(trigger) returnFocus=`[data-action="${trigger.dataset.action}"]${trigger.dataset.id?'[data-id="'+CSS.escape(trigger.dataset.id)+'"]':''}${trigger.dataset.date?'[data-date="'+trigger.dataset.date+'"]':''}${trigger.dataset.issue?'[data-issue="'+trigger.dataset.issue+'"]':''}${trigger.dataset.day?'[data-day="'+trigger.dataset.day+'"][data-hour="'+trigger.dataset.hour+'"]':''}`;
            panel.querySelector('#be-panel-title').textContent=title;
            body.innerHTML=html; body.scrollTop=0; panel.hidden=false; draw();
            if(opening) panel.querySelector('[data-action=close]').focus();
        }
        function openEmployee(id,trigger,result=false) {
            const s=staff.find(x=>x.id===id);if(!s)return;
            const info=result?personalResult(s):`${section('Thông tin công việc',pairs([['Ngày vào làm',s.joined?date(s.joined):null],['Chi nhánh',s.branchName],['Vai trò',roles[s.role]]]))}${section('Năng lực chuyên môn',s.skills?.length?`<p>${s.skills.map(e).join(' · ')}</p>`:'<p>Chưa có dữ liệu năng lực chuyên môn.</p>')}`;
            setPanel((result?'result:':'employee:')+id,result?'Kết quả theo nhân viên':'Hồ sơ nhân viên',identity(s)+(result?'':`<p>${status(s)}</p>`)+contact(s)+info,trigger);
        }
        function openIssue(key,trigger) {
            const issue=report().issues?.[key]; if(!issue||!issues[key])return;
            setPanel('issue:'+key,'Cần xem xét',`<h2>${e(issues[key][0])}</h2><p>${e(report().range)}</p><div class="be-issue-kpis"><div><small>${e(issues[key][0])}</small><strong>${number(issue.count)}${issue.total!=null?`<small> / ${number(issue.total)} việc</small>`:''}</strong></div>${issue.rate!=null?`<div><small>Tỷ lệ trễ</small><strong>${e(issue.rate)}</strong></div>`:''}</div>${section('Theo loại công việc',(issue.types||[]).map(x=>`<div class="be-breakdown"><span>${e(x.label)}</span><span>${number(x.count)}</span><div><i style="width:${issue.count>0?Math.min(100,x.count/issue.count*100):0}%"></i></div></div>`).join(''))}${section(key==='loss'?'Theo người ghi nhận':'Theo nhân viên',table(['Nhân viên',key==='late'?'Trễ / Tổng':'Số lượng','Tỷ lệ'],(issue.employees||[]).map(item=>{const s=staff.find(x=>x.id===item.id);return s?`<tr><td>${button(e(s.name),'issueEmployee',`data-id="${e(s.id)}" aria-expanded="false"`)}</td><td>${number(item.count)}${item.total!=null?'/'+number(item.total):''}</td><td>${number(item.rate)}</td><td aria-hidden="true">›</td></tr>`:'';}).join('')))}<div class="be-issue-person"></div>`,trigger);
        }
        root.addEventListener('input',event=>{
            if(!event.target.matches('input[type=search]'))return;
            const position=event.target.selectionStart; state.search=event.target.value;state.page=1;closePanel(false);
            const input=content.querySelector('input');input.focus();try{input.setSelectionRange(position,position);}catch(_){}
        });
        root.addEventListener('click',event=>{
            let target=event.target.closest('[data-action]');
            if(!target){const tr=event.target.closest('tbody tr'); target=tr?.querySelector('[data-action=employee],[data-action=result],[data-action=issueEmployee]');}
            if(!target)return;
            const action=target.dataset.action;
            if(action==='close')closePanel();
            else if(action==='tab'){state.tab=target.dataset.tab;closePanel(false);root.querySelector('#be-tab-'+state.tab).focus();}
            else if(action==='clear'){state.search='';state.page=1;closePanel(false);content.querySelector('input').focus();}
            else if(action==='filter'){state[target.dataset.key]=target.dataset.value;state.page=1;closePanel(false);}
            else if(action==='week'||action==='today'){state.week=action==='today'?weekStart(today):addDays(state.week,Number(target.dataset.step)*7);closePanel(false);}
            else if(action==='page'){state.page+=Number(target.dataset.step);closePanel(false);}
            else if(action==='employee'||action==='result')openEmployee(target.dataset.id,target,action==='result');
            else if(action==='shift'){
                const s=staff.find(x=>x.id===target.dataset.id),day=target.dataset.date;
                const shifts=shiftFor(s.id,day);const weekly=(model.schedule.shifts||[]).filter(x=>x.employee===s.id&&days().includes(x.date));
                const duration=shifts.filter(x=>!x.off).map(x=>{const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));let total=minutes(x.end)-minutes(x.start);if(total<0)total+=1440;return total/60;}).reduce((sum,h)=>sum+h,0);
                setPanel('shift:'+s.id+':'+day,'Lịch ca · '+date(day),identity(s)+section('Ca làm việc',pairs([['Ngày',date(day)],['Ca',shifts.map(x=>x.off?'Nghỉ':x.label).join(', ')],['Khoảng giờ',shifts.map(shiftText).join(', ')],['Thời lượng theo lịch',duration?duration+' giờ':'—']]))+section('Lịch cá nhân trong tuần',`<div class="be-personal-week">${days().map(d=>`<div class="${day===d?'is-selected':''}"><small>${date(d).slice(0,5)}</small>${shiftButton(s,d,shiftFor(s.id,d))}</div>`).join('')}</div>`+pairs([['Số ca trong tuần',weekly.filter(x=>!x.off).length],['Số ngày nghỉ trong tuần',new Set(weekly.filter(x=>x.off).map(x=>x.date)).size]]))+contact(s),target);
            }
            else if(action==='issue')openIssue(target.dataset.issue,target);
            else if(action==='heat'){
                const data=report(),day=Number(target.dataset.day),hour=Number(target.dataset.hour);
                setPanel('heat:'+day+':'+hour,'Phân bố công việc',pairs([['Ngày trong tuần',['T2','T3','T4','T5','T6','T7','CN'][day]],['Khung giờ',data.hours[hour]+':00 – '+(Number(data.hours[hour])+1)+':00'],['Số công việc',data.heatmap[day][hour]],['Kỳ',data.range]]),target);
            }
            else if(action==='issueEmployee'){
                const slot=body.querySelector('.be-issue-person'),s=staff.find(x=>x.id===target.dataset.id);if(!slot||!s)return;
                const selected=slot.dataset.employee===s.id;
                body.querySelectorAll('[data-action=issueEmployee]').forEach(b=>{const active=!selected&&b.dataset.id===s.id;b.setAttribute('aria-expanded',String(active));b.closest('tr').classList.toggle('is-selected',active);});
                slot.dataset.employee=selected?'':s.id;
                const key=state.panel.split(':')[1], item=report().issues[key].employees.find(x=>x.id===s.id);
                slot.innerHTML=selected?'':identity(s)+contact(s)+section('Trong kỳ đang xem',`<p>${e(report().range || 'Chưa có dữ liệu')}</p>`+pairs([[issues[key][0],item.count],['Tổng có đủ dữ liệu',item.total],['Tỷ lệ',item.rate]]))+personalResult(s,false);
                if(!selected)slot.scrollIntoView({block:'nearest'});
            }
        });
        root.addEventListener('keydown',event=>{
            if(event.key==='Escape'){
                const opened=root.querySelector('details[open]');if(opened){opened.open=false;opened.querySelector('summary').focus();}else if(!panel.hidden)closePanel();
            }
            if(event.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
                event.preventDefault();const tabs=['list','schedule','results'];let i=tabs.indexOf(state.tab);i=event.key==='Home'?0:event.key==='End'?2:(i+(event.key==='ArrowRight'?1:2))%3;state.tab=tabs[i];closePanel(false);root.querySelector('#be-tab-'+state.tab).focus();
            }
        });
        root.addEventListener('toggle',event=>{if(event.target.matches('details[open]'))root.querySelectorAll('details[open]').forEach(item=>{if(item!==event.target)item.open=false;});},true);
        document.addEventListener('click',event=>root.querySelectorAll('details[open]').forEach(item=>{if(!item.contains(event.target))item.open=false;}));
        draw();
    }
    window.BranchEmployees = Object.freeze({mount,normalize,weekStart});
    if(source.admin?.preview)mount(document.getElementById('branch-employees'));
})();
