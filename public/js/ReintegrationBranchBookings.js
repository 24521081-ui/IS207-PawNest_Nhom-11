'use strict';
/* VT05 V2.4 presentation. No backend endpoint or lifecycle mapping is invented here.
 * Summary, groups, priorities and warnings must come from a validated scoped projection.
 * Complete in-memory row sets are for isolated review only, until a list API is approved. */
(() => {
    const services={all:'Tất cả',grooming:'Grooming',boarding:'Lưu trú',combined:'Kết hợp'};
    const warningLabels={intake:'Quá giờ tiếp nhận',handover:'Quá giờ bàn giao'};
    const periods={today:'Hôm nay',yesterday:'Hôm qua',week:'Tuần này',previousWeek:'Tuần trước',date:'Chọn ngày'};
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const normalize=v=>String(v??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
    const num=v=>typeof v==='number'&&Number.isFinite(v)?v.toLocaleString('vi-VN'):'—';
    const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    const dateLabel=v=>v?v.slice(0,10).split('-').reverse().join('/'):'Chưa có dữ liệu';
    const timeLabel=(v,multiple=true)=>v?`${multiple?dateLabel(v)+' · ':''}${v.slice(11,16)}`:'Chưa có dữ liệu';
    const button=(label,action,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
    function mount(root, model={}) {
        if(!root||root.dataset.mounted)return;
        root.dataset.mounted='true';
        const paths=typeof source==='undefined'?{}:source.paths||{};
        const icon=name=>paths[name]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${esc(paths[name])}"/></svg>`:'';
        const state={period:'today',date:model.today||localDate(new Date()),service:'all',search:'',status:'',warning:'',sort:'priority',attention:false,page:1,selected:null,revision:0};
        const key=()=>state.period==='date'?'date:'+state.date:state.period;
        let snapshot=model.snapshots?.[key()] || {status:'blocked'},opener=null,tooltipDismissed=false;
        const ready=()=>snapshot.status==='ready';
        const rows=()=>ready()?(snapshot.rows||[]):[];
        const warnings=row=>(row.warnings||[]).filter(w=>warningLabels[w.kind]);
        const reason=status=>({loading:'Đang tải lịch hẹn…',blocked:'Chưa kết nối dữ liệu lịch hẹn.',error:'Không tải được lịch hẹn. Vui lòng thử lại sau.',offline:'Mất kết nối dữ liệu.',expired:'Phiên đăng nhập đã hết hạn.',forbidden:'Bạn không có quyền xem lịch hẹn này.',empty:'Không có lịch hẹn trong khoảng thời gian này.'}[status]||'Chưa có dữ liệu.');
        root.innerHTML=`<section class="bb-overview" aria-labelledby="bb-overview-title"><div class="vt05-section-heading"><h2 id="bb-overview-title">Tổng quan lịch hẹn</h2><div class="bb-period"></div></div><div class="be-kpis bb-kpis"></div></section><section class="bb-list" aria-labelledby="bb-list-title"><div class="vt05-section-heading"><h2 id="bb-list-title">Danh sách lịch hẹn</h2><div class="bb-tools"><label class="be-search">${icon('search')}<input type="search" placeholder="Tìm lịch hẹn…" aria-label="Tìm lịch hẹn"><button type="button" data-action="clearSearch" aria-label="Xóa từ khóa" hidden>×</button></label><details class="be-dropdown bb-filter"><summary>${icon('menu')}Bộ lọc</summary><div class="be-options bb-filter-body"></div></details></div></div><div class="bb-tabs" role="tablist" aria-label="Loại dịch vụ">${Object.entries(services).map(([key,label])=>button(`<span>${esc(label)} <small data-count="${key}">—</small></span>${key!=='all'?'<span class="bb-micro" aria-hidden="true"></span>':''}`,'service',`id="bb-tab-${key}" class="bb-tab" role="tab" data-service="${key}" aria-controls="bb-table-region"`)).join('')}<span class="bb-indicator" aria-hidden="true"></span></div><div class="bb-chips" aria-live="polite"></div><div class="be-table-scroll bb-table-region" id="bb-table-region" role="tabpanel"><table class="be-table bb-table"><colgroup><col style="width:11%"><col style="width:21%"><col style="width:15%"><col style="width:12%"><col style="width:12%"><col style="width:14%"><col style="width:15%"></colgroup><thead><tr><th scope="col" id="bb-code-head">${button('Mã lịch <span aria-hidden="true">↕</span>','sortCode')}</th>${['Khách hàng','Thú cưng','Dịch vụ','Tiếp nhận','Trạng thái','Cảnh báo'].map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody></tbody></table><p class="be-empty bb-message" role="status"></p></div><div class="be-footer bb-footer" aria-live="polite"></div></section><aside class="be-panel bb-panel" role="dialog" aria-modal="false" aria-labelledby="bb-panel-title" hidden><header><span id="bb-panel-title">Chi tiết lịch hẹn</span>${button('×','close','aria-label="Đóng chi tiết"')}</header><div class="be-panel-body"></div></aside><div class="bb-tooltip" role="tooltip" id="bb-micro-tip" hidden></div>`;
        const periodNode=root.querySelector('.bb-period'),kpis=root.querySelector('.bb-kpis'),tableBody=root.querySelector('tbody'),panel=root.querySelector('.bb-panel'),panelBody=panel.querySelector('.be-panel-body'),tip=root.querySelector('.bb-tooltip');
        const search=root.querySelector('input[type=search]'),tabs=root.querySelector('.bb-tabs');
        let pageSize=7;
        const section=(title,body)=>`<section class="be-section"><h3>${esc(title)}</h3>${body}</section>`;
        const pairs=list=>`<dl>${list.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value==null||value===''?'Chưa có dữ liệu':value)}</dd></div>`).join('')}</dl>`;
        function renderPeriod() {
            periodNode.innerHTML=`<details class="be-dropdown bb-period-picker"><summary>${icon('clock')}<span>${esc(periods[state.period])}${state.period==='date'?', '+dateLabel(state.date):state.period==='today'?', '+dateLabel(model.today||localDate(new Date())).slice(0,5):''}</span><span aria-hidden="true">⌄</span></summary><div class="be-options">${Object.entries(periods).map(([value,label])=>button(label,'period',`data-period="${value}" aria-pressed="${state.period===value}"`)).join('')}<label class="bb-date-label">Chọn ngày<input type="date" aria-label="Chọn ngày lịch hẹn" value="${esc(state.date)}"></label></div></details>`;
        }
        function renderSummary() {
            const summary=ready()?snapshot.summary||{}:{};
            kpis.innerHTML=`<article><h3>Lịch hẹn</h3><div>${num(summary.total)}</div></article><article><h3>Lượt thú cưng</h3><div>${num(summary.petVisits)}</div></article><article><h3>Hoàn thành</h3><div>${num(summary.completed)}<small>/${num(summary.eligible)}</small></div></article><article><button type="button" data-action="attention" aria-pressed="${state.attention}" ${!(summary.attention>0)?'disabled':''} class="${summary.attention>0?'has-attention':''}"><h3>Cần xử lý</h3><span>${num(summary.attention)}</span></button></article>`;
            Object.keys(services).forEach(service=>{
                const tab=root.querySelector('#bb-tab-'+service),group=service==='all'?null:snapshot.groups?.[service];
                tab.querySelector('small').textContent=num(ready()?(service==='all'?summary.total:group?.total):null);
                const micro=tab.querySelector('.bb-micro');
                if(micro){
                    // Projection supplies all three groups; unknown/cancel policy is not inferred.
                    const counts=[group?.completed,group?.serving,group?.pending];
                    const known=ready()&&counts.every(n=>typeof n==='number'&&n>=0);
                    const total=known?counts.reduce((a,b)=>a+b,0):0;
                    micro.innerHTML=known&&total>0?counts.map((n,i)=>`<i class="bb-segment-${i}" style="width:${n/total*100}%"></i>`).join(''):'';
                    tab.dataset.tooltip=known?`Hoàn thành: ${counts[0]}\nĐang phục vụ: ${counts[1]}\nChưa thực hiện: ${counts[2]}`:'Chưa có dữ liệu trạng thái.';
                    tab.setAttribute('aria-label',`${services[service]} · ${num(ready()?group?.total:null)} lịch. ${tab.dataset.tooltip}`);
                }
            });
        }
        const sortOptions=[['priority','Ưu tiên cần xử lý'],['codeAsc','Mã lịch tăng dần'],['codeDesc','Mã lịch giảm dần'],['intake','Thời gian tiếp nhận']];
        const warningOptions=[['','Tất cả'],['attention','Cần xử lý'],['intake','Quá giờ tiếp nhận'],['handover','Quá giờ bàn giao']];
        function renderFilters() {
            const select=(name,label,options,value)=>`<label>${label}<select data-filter="${name}" aria-label="${label}">${options.map(([v,text])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
            root.querySelector('.bb-filter-body').innerHTML=select('status','Trạng thái',[['','Tất cả'],...(snapshot.statusOptions||[]).map(value=>[value,value])],state.status)+select('warning','Cảnh báo',warningOptions,state.warning)+select('sort','Sắp xếp',sortOptions,state.sort)+button('Đặt lại','reset');
            const chips=[];
            if(state.attention)chips.push(['attention','Cần xử lý']);
            if(state.status)chips.push(['status',state.status]);
            if(state.warning&&!state.attention)chips.push(['warning',warningOptions.find(([v])=>v===state.warning)?.[1]||state.warning]);
            root.querySelector('.bb-chips').innerHTML=chips.map(([key,label])=>button(`${esc(label)} <span aria-hidden="true">×</span>`,'chip',`data-chip="${key}" aria-label="Xóa bộ lọc ${esc(label)}"`)).join('');
        }
        const overdue=row=>warnings(row).reduce((max,w)=>Math.max(max,typeof w.overdueMinutes==='number'?w.overdueMinutes:0),0);
        function filtered() {
            const query=normalize(state.search);
            return rows().filter(row=>(state.service==='all'||row.service===state.service)&&(!state.status||row.status===state.status)&&(!state.warning||(state.warning==='attention'?warnings(row).length:warnings(row).some(w=>w.kind===state.warning)))&&(!state.attention||warnings(row).length)&&normalize([row.id,row.customer?.name,row.customer?.phone,...(row.pets||[]).map(p=>p.name)].join(' ')).includes(query)).sort((a,b)=>{
                const id=()=>String(a.id).localeCompare(String(b.id),'vi',{numeric:true});
                const intake=()=>String(a.plannedIntake||'9999').localeCompare(String(b.plannedIntake||'9999'));
                if(state.sort==='codeAsc')return id();
                if(state.sort==='codeDesc')return -id();
                if(state.sort==='intake')return intake()||id();
                const priority=row=>warnings(row).length?0:({serving:1,pending:2,completed:3,cancelled:4}[row.priorityGroup]??5);
                return priority(a)-priority(b)||(warnings(a).length&&warnings(b).length?overdue(b)-overdue(a):0)||intake()||id();
            });
        }
        const warningText=row=>warnings(row).map(w=>warningLabels[w.kind]).join(' · ');
        function renderTable() {
            const items=filtered();state.page=Math.min(state.page,Math.max(1,Math.ceil(items.length/pageSize)));
            const start=(state.page-1)*pageSize;
            const multiple=state.period==='week'||state.period==='previousWeek';
            tableBody.innerHTML=items.slice(start,start+pageSize).map(row=>`<tr data-id="${esc(row.id)}" class="${state.selected===row.id?'is-selected':''}"><td>${button(esc(row.id),'booking',`data-id="${esc(row.id)}" aria-expanded="${state.selected===row.id}" aria-controls="bb-panel-title"`)}</td><td>${esc(row.customer?.name||'Chưa có dữ liệu')}</td><td title="${esc((row.pets||[]).map(p=>p.name).join(', '))}">${esc((row.pets||[]).map(p=>p.name).join(', ')||'Chưa có dữ liệu')}</td><td>${esc(services[row.service]||'Chưa có dữ liệu')}</td><td>${esc(timeLabel(row.plannedIntake,multiple))}</td><td><span class="bb-status ${['serving','pending','completed','cancelled'].includes(row.priorityGroup)?row.priorityGroup:''}">${esc(row.status||'Chưa có dữ liệu')}</span></td><td>${warnings(row).length?`<span class="bb-warning"><span aria-hidden="true">!</span>${esc(warningText(row))}</span>`:'<span class="bb-muted">—</span>'}</td></tr>`).join('');
            const message=root.querySelector('.bb-message');
            message.hidden=ready()&&items.length>0;
            message.textContent=!ready()?reason(snapshot.status):!rows().length?reason('empty'):state.attention||state.warning==='attention'?'Không có lịch cần xử lý.':'Không tìm thấy lịch hẹn phù hợp.';
            const footer=root.querySelector('.bb-footer');
            footer.innerHTML=`<span>${ready()?`Hiển thị ${items.length?start+1:0}–${Math.min(start+pageSize,items.length)} / ${items.length} lịch hẹn`:'Chưa có dữ liệu lịch hẹn'}</span><div>${button('‹','page',`data-step="-1" aria-label="Trang trước" ${state.page<=1?'disabled':''}`)}<span>${state.page} / ${Math.max(1,Math.ceil(items.length/pageSize))}</span>${button('›','page',`data-step="1" aria-label="Trang sau" ${start+pageSize>=items.length?'disabled':''}`)}</div>`;
            root.querySelector('#bb-code-head').setAttribute('aria-sort',state.sort==='codeAsc'?'ascending':state.sort==='codeDesc'?'descending':'none');
            root.querySelector('#bb-code-head button span').textContent=state.sort==='codeAsc'?'↑':state.sort==='codeDesc'?'↓':'↕';
            search.value=state.search;root.querySelector('[data-action=clearSearch]').hidden=!state.search;
        }
        function positionIndicator() {
            const selected=tabs.querySelector('[aria-selected=true]');if(!selected)return;
            const rect=selected.getBoundingClientRect(),container=tabs.getBoundingClientRect();
            tabs.querySelector('.bb-indicator').style.transform=`translateX(${rect.left-container.left+tabs.scrollLeft}px)`;
        }
        function draw() {
            root.dataset.state=snapshot.status||'blocked';renderSummary();renderFilters();renderTable();
            tabs.querySelectorAll('[role=tab]').forEach(tab=>{const active=tab.dataset.service===state.service;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});
            root.querySelector('#bb-table-region').setAttribute('aria-labelledby','bb-tab-'+state.service);
            requestAnimationFrame(positionIndicator);
        }
        function hideTip(){tip.hidden=true;tabs.querySelectorAll('[aria-describedby]').forEach(t=>t.removeAttribute('aria-describedby'));}
        function showTip(tab) {
            if(!tab?.dataset.tooltip||tooltipDismissed)return;
            tip.textContent=tab.dataset.tooltip;tip.hidden=false;tab.setAttribute('aria-describedby','bb-micro-tip');
            const rect=tab.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(rect.left,innerWidth-tip.offsetWidth-8))+'px';
            tip.style.top=(rect.bottom+8+tip.offsetHeight>innerHeight?rect.top-tip.offsetHeight-8:rect.bottom+8)+'px';
        }
        function closePanel(restore=false){
            state.selected=null;panel.hidden=true;renderTable();
            if(restore&&opener){root.querySelector(`[data-action=booking][data-id="${CSS.escape(opener)}"]`)?.focus();}
        }
        function openRow(id) {
            if(state.selected===id){closePanel(true);return;}
            const row=rows().find(x=>x.id===id);if(!row)return;
            const opening=panel.hidden;state.selected=id;opener=id;panel.hidden=false;
            const detail=row.detail||{};
            if(detail.status&&detail.status!=='ready'){
                panelBody.innerHTML=`<h2>${esc(row.id)}</h2><p role="status">${esc(detail.status==='error'?'Không tải được chi tiết lịch hẹn.':reason(detail.status))}</p>`;
            }else{
                panelBody.innerHTML=`<h2>${esc(row.id)}</h2><p>${esc(row.status)} · ${esc(timeLabel(row.plannedIntake))}</p>${warnings(row).length?section('Cảnh báo',warnings(row).map(w=>`<p class="bb-warning">${esc(warningLabels[w.kind])}${typeof w.overdueMinutes==='number'?' · '+num(w.overdueMinutes)+' phút':''}</p>${w.context?`<p>${esc(w.context)}</p>`:''}`).join('')):''}${section('Thông tin khách hàng',pairs([['Họ tên',row.customer?.name],['Số điện thoại',row.customer?.phone]]))}${section('Thú cưng và dịch vụ',(row.pets||[]).length?pairs(row.pets.map(p=>[p.name,p.services?.join(', ')||null])):'<p>Chưa có dữ liệu.</p>')}${section('Thông tin lịch hẹn',pairs([['Tiếp nhận dự kiến',timeLabel(row.plannedIntake)],['Tiếp nhận thực tế',timeLabel(detail.actualIntake)],['Bàn giao dự kiến',timeLabel(detail.plannedHandover)],['Bàn giao thực tế',timeLabel(detail.actualHandover)],['Trạng thái hiện tại',row.status]]))}${section('Đầu mối phụ trách',pairs([['Nhân viên',detail.contact?.name],['Vai trò',detail.contact?.role],['Số điện thoại',detail.contact?.phone]]))}`;
            }
            panelBody.scrollTop=0;renderTable();if(opening)panel.querySelector('[data-action=close]').focus();
        }
        function resetLocal(){state.search='';state.status='';state.warning='';state.attention=false;state.sort='priority';state.page=1;}
        function changePeriod(value) {
            state.period=value;state.page=1;state.revision++;state.selected=null;panel.hidden=true;hideTip();
            snapshot=model.snapshots?.[key()]||{status:'blocked'};
            renderPeriod();draw();
            root.dispatchEvent(new CustomEvent('branch-bookings-query',{detail:{key:key(),revision:state.revision}}));
        }
        root.addEventListener('click',event=>{
            let target=event.target.closest('[data-action]');
            if(!target){const tr=event.target.closest('tbody tr[data-id]');if(tr)target=tr.querySelector('[data-action=booking]');}
            if(!target)return;
            switch(target.dataset.action){
                case 'period':
                    if(target.dataset.period==='date'){periodNode.querySelector('input[type=date]').focus();return;}
                    changePeriod(target.dataset.period);break;
                case 'attention':
                    if(!ready()||!(snapshot.summary?.attention>0))return;
                    if(state.attention){state.attention=false;state.warning='';state.sort='priority';}
                    else{resetLocal();state.attention=true;state.service='all';state.warning='attention';}
                    closePanel();draw();break;
                case 'service':state.service=target.dataset.service;if(state.attention&&state.warning==='attention')state.warning='';state.attention=false;state.page=1;hideTip();closePanel();draw();root.querySelector('#bb-tab-'+state.service).focus();break;
                case 'clearSearch':state.search='';state.page=1;closePanel();draw();search.focus();break;
                case 'reset':resetLocal();closePanel();draw();break;
                case 'chip':
                    if(target.dataset.chip==='attention'){state.attention=false;state.warning='';state.sort='priority';}else state[target.dataset.chip]='';
                    state.page=1;closePanel();draw();break;
                case 'sortCode':state.sort=state.sort==='codeAsc'?'codeDesc':'codeAsc';state.page=1;closePanel();draw();break;
                case 'page':state.page+=Number(target.dataset.step);closePanel();draw();break;
                case 'booking':openRow(target.dataset.id);break;
                case 'close':closePanel(true);break;
            }
        });
        search.addEventListener('input',()=>{state.search=search.value;state.page=1;closePanel();draw();});
        root.addEventListener('change',event=>{
            if(event.target.matches('input[type=date]')){if(!event.target.value)return;state.date=event.target.value;changePeriod('date');}
            if(event.target.matches('[data-filter]')){state[event.target.dataset.filter]=event.target.value;state.attention=false;state.page=1;closePanel();draw();}
        });
        root.addEventListener('toggle',event=>{if(event.target.matches('details[open]'))root.querySelectorAll('details[open]').forEach(item=>{if(item!==event.target)item.open=false;});},true);
        const outside=event=>root.querySelectorAll('details[open]').forEach(item=>{if(!item.contains(event.target))item.open=false;});
        document.addEventListener('click',outside);
        const handleKey=event=>{
            if(!root.isConnected)return;
            if(event.key==='Escape'){
                hideTip();tooltipDismissed=true;const dropdown=root.querySelector('details[open]');
                if(dropdown){dropdown.open=false;dropdown.querySelector('summary').focus();}else if(!panel.hidden)closePanel(true);
            }
            if(event.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
                event.preventDefault();const keys=Object.keys(services),i=keys.indexOf(state.service),next=event.key==='Home'?0:event.key==='End'?3:(i+(event.key==='ArrowRight'?1:3))%4;root.querySelector('#bb-tab-'+keys[next]).click();
            }
        };
        document.addEventListener('keydown',handleKey);
        tabs.addEventListener('pointerover',event=>{const tab=event.target.closest('[role=tab]');tooltipDismissed=false;showTip(tab);});
        tabs.addEventListener('pointerout',event=>{if(!event.relatedTarget||!event.target.closest('[role=tab]')?.contains(event.relatedTarget))hideTip();});
        tabs.addEventListener('focusin',event=>{tooltipDismissed=false;showTip(event.target.closest('[role=tab]'));});
        tabs.addEventListener('focusout',hideTip);
        const layout=()=>{
            if(!root.isConnected)return;
            hideTip();positionIndicator();
            const region=root.querySelector('.bb-table-region');
            const computed=Math.max(1,Math.floor((region.clientHeight-42)/48));
            if(computed!==pageSize){pageSize=computed;state.page=1;renderTable();}
        };
        const observer=new ResizeObserver(layout);observer.observe(root.querySelector('.bb-table-region'));observer.observe(tabs);
        renderPeriod();draw();requestAnimationFrame(layout);
        // update is a presentation seam, not an approved HTTP contract. Reject old query results.
        return {
            query:()=>({key:key(),revision:state.revision}),
            update(next,token){
                if(token?.key!==key()||token?.revision!==state.revision)return false;
                snapshot=next;hideTip();
                if(state.selected){if(!ready()||!rows().some(row=>row.id===state.selected))closePanel();else{const id=state.selected;state.selected=null;openRow(id);}}
                draw();return true;
            },
            destroy(){observer.disconnect();document.removeEventListener('click',outside);document.removeEventListener('keydown',handleKey);}
        };
    }
    window.BranchBookings=Object.freeze({mount,normalize});
    window.branchBookingsView=mount(document.getElementById('branch-bookings'));
})();
