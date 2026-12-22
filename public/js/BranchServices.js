'use strict';
/* VT05 V1.2 read-only presentation. Aggregates/period labels require a reviewed,
 * server-authorized source. This internal model is not an approved HTTP contract. */
window.BranchServices = (() => {
    const mounts=new WeakMap();
    const groups={grooming:'Grooming',boarding:'Lưu trú'};
    const periods={today:'Hôm nay',week:'Tuần này',month:'Tháng này',previousMonth:'Tháng trước'};
    const offerings={active:'Đang cung cấp',paused:'Tạm ngừng',unknown:'Chưa xác định'};
    const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLocaleLowerCase('vi').trim();
    const known=v=>Number.isSafeInteger(v)&&v>=0;
    const num=v=>known(v)?v.toLocaleString('vi-VN'):'—';
    const growth=(current,previous)=>known(current)&&known(previous)&&previous>0?(current-previous)/previous*100:null;
    const percent=v=>Number.isFinite(v)?(v>0?'+':'')+new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(Object.is(v,-0)?0:v)+'%':'—';
    const delta=(current,previous)=>{const v=growth(current,previous);return `<span class="bs-delta ${v===null||v===0?'bs-neutral':v>0?'bs-positive':'bs-negative'}">${percent(v)}</span>`;};
    const key=r=>r.group+':'+r.id;
    const button=(label,action,attributes='')=>`<button type="button" data-action="${action}" ${attributes}>${label}</button>`;
    const reason=state=>({blocked:'Chưa kết nối dữ liệu dịch vụ.',loading:'Đang tải dữ liệu dịch vụ…',error:'Không tải được dữ liệu dịch vụ.',forbidden:'Bạn không có quyền truy cập dữ liệu dịch vụ.',expired:'Phiên đăng nhập đã hết hạn.',offline:'Mất kết nối dữ liệu.',incomplete:'Dữ liệu dịch vụ chưa đầy đủ.'}[state]||'Chưa có dữ liệu dịch vụ.');
    function mount(root,initial={status:'blocked'}) {
        mounts.get(root)?.destroy();
        const controller=new AbortController(),signal=controller.signal;
        const state={period:'month',tab:'grooming',search:'',filter:'',sort:'current',direction:-1,selected:null};
        let model=null,sourceState='blocked',expectedBranch=typeof source==='undefined'?null:source.reception?.branchCode;
        const paths=typeof source==='undefined'?{}:source.paths||{};
        const icon=name=>{const path=paths[name==='calendar'?'clock':name];return path?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${e(path)}"/></svg>`:'';};
        function accept(value) {
            model=null;sourceState=value?.status||'blocked';
            if(!['ready','incomplete'].includes(sourceState))return;
            try {
                const copy=JSON.parse(JSON.stringify(value));
                if(typeof copy.branch!=='string'||!copy.branch||expectedBranch&&copy.branch!==expectedBranch||!Array.isArray(copy.services)||!copy.periods||typeof copy.periods!=='object')throw Error();
                if(copy.branchName!=null&&typeof copy.branchName!=='string')throw Error();
                const keys=new Set();
                for(const row of copy.services){
                    if(!row||typeof row.id!=='string'||!row.id||!Object.hasOwn(groups,row.group)||row.branch!==copy.branch||keys.has(key(row)))throw Error();
                    keys.add(key(row));
                    if(typeof row.name!=='string')throw Error();
                    if(!Object.hasOwn(offerings,row.offering))row.offering='unknown';
                    if(row.prices!=null&&(!Array.isArray(row.prices)||row.prices.some(p=>!p||typeof p.label!=='string'||p.unit!=null&&typeof p.unit!=='string'||typeof p.amount!=='number'||!Number.isFinite(p.amount)||p.amount<0)))throw Error();
                }
                for(const period of Object.values(copy.periods)){
                    if(!period||!Array.isArray(period.metrics))throw Error();
                    for(const field of ['currentLabel','previousLabel','comparisonLabel','rangeLabel','commonUnit'])if(period[field]!=null&&typeof period[field]!=='string')throw Error();
                    if(period.units!=null&&Object.values(period.units).some(v=>typeof v!=='string'))throw Error();
                    const ids=new Set();
                    for(const metric of period.metrics){
                        if(!metric||!keys.has(key(metric))||ids.has(key(metric))||metric.branch&&metric.branch!==copy.branch)throw Error();
                        if(metric.unit!=null&&typeof metric.unit!=='string')throw Error();
                        ids.add(key(metric));
                        for(const field of ['current','previous'])if(!known(metric[field]))metric[field]=null;
                    }
                }
                expectedBranch=copy.branch;model=copy;
            }catch{sourceState='incomplete';}
        }
        const services=()=>model?.services||[];
        const period=()=>model?.periods[state.period];
        const ready=()=>period()?.status==='ready';
        const metric=row=>ready()?period().metrics.find(m=>key(m)===key(row)):null;
        const unit=row=>metric(row)?.unit||period()?.units?.[row.group]||'';
        const value=row=>metric(row)?.current??null;
        const previous=row=>metric(row)?.previous??null;
        const selected=()=>services().find(r=>key(r)===state.selected);
        function aggregate(group,field) {
            if(!ready())return null;
            const list=services().filter(r=>r.group===group),unit=period().units?.[group];
            if(!unit||list.some(r=>metric(r)?.unit!==unit||!known(metric(r)?.[field])))return null;
            const total=list.reduce((sum,r)=>sum+metric(r)[field],0);
            return known(total)?total:null;
        }
        function common() {
            const p=period();
            return ready()&&typeof p.commonUnit==='string'&&p.commonUnit.length>0&&Object.keys(groups).every(g=>p.units?.[g]===p.commonUnit&&known(aggregate(g,'current')));
        }
        function total(field) {
            if(!common())return null;
            const values=Object.keys(groups).map(g=>aggregate(g,field));
            const sum=values.every(known)?values.reduce((a,b)=>a+b,0):null;
            return known(sum)?sum:null;
        }
        function filtered() {
            const query=normalize(state.search);
            return services().filter(r=>r.group===state.tab&&(!state.filter||r.offering===state.filter)&&normalize(r.id+' '+r.name).includes(query)).sort((a,b)=>{
                const av=state.sort==='current'?value(a):state.sort==='growth'?growth(value(a),previous(a)):a.id;
                const bv=state.sort==='current'?value(b):state.sort==='growth'?growth(value(b),previous(b)):b.id;
                if(av==null||bv==null)return av==null&&bv==null?a.id.localeCompare(b.id,'vi',{numeric:true}):av==null?1:-1;
                const compare=state.sort==='id'?av.localeCompare(bv,'vi',{numeric:true}):av-bv;
                return compare*state.direction||a.id.localeCompare(b.id,'vi',{numeric:true});
            });
        }
        root.innerHTML=`<section class="bs-overview" aria-labelledby="bs-overview-title"><div class="vt05-section-heading"><h2 id="bs-overview-title">Tổng quan dịch vụ</h2><label class="bs-period">${icon('calendar')}<span class="be-sr">Kỳ thống kê</span><select aria-label="Kỳ thống kê">${Object.entries(periods).map(([id,label])=>`<option value="${id}" ${id===state.period?'selected':''}>${label}</option>`).join('')}</select></label></div><div class="bs-summary"></div></section><section class="bs-list" aria-labelledby="bs-list-title"><div class="bs-toolbar"><h2 id="bs-list-title">Danh sách dịch vụ</h2><div class="bs-tools"><label class="be-search">${icon('search')}<input type="search" placeholder="Tìm dịch vụ…" aria-label="Tìm dịch vụ"></label><details class="be-dropdown bs-filter"><summary aria-label="Lọc trạng thái dịch vụ">${icon('menu')}<span class="bs-filter-mark" hidden></span></summary><div class="be-options">${Object.entries({'':'Tất cả trạng thái',active:'Đang cung cấp',paused:'Tạm ngừng'}).map(([id,label])=>button(label,'filter',`data-filter="${id}" aria-pressed="false"`)).join('')}</div></details></div></div><div class="bs-tabs" role="tablist" aria-label="Nhóm dịch vụ">${Object.entries(groups).map(([id,label])=>button(`${label} <small>—</small>`,'tab',`role="tab" id="bs-tab-${id}" data-group="${id}" aria-controls="bs-table-region"`)).join('')}<i class="bs-tab-indicator" aria-hidden="true"></i></div><div class="bs-chips"></div><div class="be-table-scroll bs-table-region" id="bs-table-region" role="tabpanel"><table class="be-table bs-table"><colgroup><col style="width:12%"><col style="width:27%"><col style="width:31%"><col style="width:14%"><col style="width:16%"></colgroup><thead><tr><th scope="col" data-sort-head="id">${button('Mã DV <span></span>','sort','data-sort="id"')}</th><th scope="col">Tên dịch vụ</th><th scope="col" data-sort-head="current">${button('Lượt sử dụng <span></span>','sort','data-sort="current"')}</th><th scope="col" data-sort-head="growth">${button('Biến động <span></span>','sort','data-sort="growth"')}</th><th scope="col">Trạng thái</th></tr></thead><tbody></tbody></table><p class="be-empty bs-message" role="status"></p></div><footer class="be-footer bs-footer" aria-live="polite"></footer></section><aside class="be-panel bs-panel" role="dialog" aria-modal="false" aria-labelledby="bs-panel-title" hidden><header><span>Chi tiết dịch vụ</span>${button('×','close','aria-label="Đóng chi tiết dịch vụ"')}</header><div class="be-panel-body"></div></aside>`;
        const panel=root.querySelector('.bs-panel'),tableBody=root.querySelector('tbody'),search=root.querySelector('input[type=search]'),filter=root.querySelector('.bs-filter');
        function renderSummary() {
            const all=services(),active=!model||all.some(r=>r.offering==='unknown')?null:all.filter(r=>r.offering==='active').length;
            const usage=total('current'),old=total('previous');
            const canCompose=common()&&usage>0;
            const composition=`${canCompose?`<div class="bs-stacked" aria-label="Cơ cấu sử dụng">${Object.entries(groups).map(([id,label])=>{const n=aggregate(id,'current'),ratio=n/usage*100;return n>0?button('', 'tab',`class="bs-segment bs-${id}" data-group="${id}" style="width:${ratio}%" aria-label="${label}: ${num(n)} ${e(period().commonUnit)}, ${ratio.toLocaleString('vi-VN',{maximumFractionDigits:1})}%" title="${label}: ${num(n)} ${e(period().commonUnit)}, ${ratio.toLocaleString('vi-VN',{maximumFractionDigits:1})}%"`):'';}).join('')}</div>`:'<div class="bs-composition-empty">'+(common()?'Chưa có lượt sử dụng.':'Chưa xác nhận đơn vị thống kê chung.')+'</div>'}<div class="bs-composition-rows">${Object.entries(groups).map(([id,label])=>{const n=aggregate(id,'current');return `<div><span class="bs-group-label"><i class="bs-${id}" aria-hidden="true"></i>${label}</span><span>${num(n)}${!common()&&period()?.units?.[id]?' '+e(period().units[id]):''}</span><span>${common()&&usage>0?(n/usage*100).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%':'—'}</span></div>`;}).join('')}</div>`;
            root.querySelector('.bs-summary').innerHTML=`<article><h3>Dịch vụ đang cung cấp</h3><div class="bs-value">${num(active)}<small>/ ${model?num(all.length):'—'} dịch vụ</small></div></article><article><h3>Lượt sử dụng</h3><div class="bs-value">${num(usage)}<small>${e(common()?period().commonUnit:'lượt')}</small></div><p class="bs-comparison">${delta(usage,old)} <span>${e(period()?.comparisonLabel||'Chưa có kỳ đối chiếu')}</span></p></article><article><h3>Cơ cấu sử dụng</h3>${composition}</article>`;
            root.querySelector('.bs-source-state')?.remove();
            if(model&&(!ready()||sourceState==='incomplete')){
                const message=document.createElement('p');message.className='bs-source-state';message.setAttribute('role','status');message.textContent=reason(sourceState==='incomplete'?'incomplete':period()?.status||'blocked');root.querySelector('.bs-summary').after(message);
            }
        }
        function renderTable() {
            const rows=filtered(),groupRows=services().filter(r=>r.group===state.tab);
            const max=ready()&&groupRows.every(r=>known(value(r)))?Math.max(0,...groupRows.map(value)):null;
            tableBody.innerHTML=rows.map(row=>`<tr tabindex="0" data-key="${e(key(row))}" aria-selected="${state.selected===key(row)}" aria-expanded="${state.selected===key(row)}" aria-controls="bs-panel-title" class="${state.selected===key(row)?'is-selected':''}"><td>${e(row.id)}</td><td>${e(row.name)}</td><td><div class="bs-data-cell">${known(value(row))&&max!==null?`<span class="bs-track" aria-hidden="true"><i style="width:${max?value(row)/max*100:0}%"></i></span>`:'<span class="bs-track-missing"></span>'}<span class="bs-use-value" title="${e(unit(row))}">${num(value(row))}</span></div></td><td>${delta(value(row),previous(row))}</td><td><span class="bs-offering bs-${row.offering}">${offerings[row.offering]}</span></td></tr>`).join('');
            const message=root.querySelector('.bs-message');
            message.hidden=!!model&&rows.length>0;
            message.textContent=!model?reason(sourceState):!groupRows.length?'Không có dịch vụ trong nhóm này.':'Không có dịch vụ phù hợp.';
            root.querySelector('.bs-footer').innerHTML=`<span>${model?rows.length+'/'+groupRows.length:'—/—'} dịch vụ</span><span>${e(period()?.comparisonLabel||'Chưa có kỳ đối chiếu')}</span>`;
            for(const head of root.querySelectorAll('[data-sort-head]')){
                const sorted=head.dataset.sortHead===state.sort;
                head.setAttribute('aria-sort',sorted?(state.direction===1?'ascending':'descending'):'none');
                head.querySelector('button span').textContent=sorted?(state.direction===1?'↑':'↓'):'';
            }
        }
        const pair=(label,value)=>`<div><dt>${e(label)}</dt><dd>${value}</dd></div>`;
        function renderPanel() {
            const row=selected();panel.hidden=!row;
            if(!row)return;
            const current=value(row),old=previous(row),max=known(current)&&known(old)?Math.max(current,old):null;
            const chart=max===null?'<p class="bs-missing">Chưa đủ dữ liệu so sánh hai kỳ.</p>':`<div class="bs-columns" role="img" aria-label="${e(period()?.previousLabel||'Kỳ trước')}: ${num(old)}; ${e(period()?.currentLabel||'Kỳ hiện tại')}: ${num(current)} ${e(unit(row))}">${[[old,'previous',period()?.previousLabel||'Kỳ trước'],[current,'current',period()?.currentLabel||'Kỳ hiện tại']].map(([n,id,label])=>`<div class="bs-column"><div class="bs-column-plot"><div class="bs-column-value" style="height:${max?n/max*100:0}%"><span>${num(n)}</span><i class="bs-column-${id}"></i></div></div><span class="bs-column-label">${e(label)}</span></div>`).join('')}</div>`;
            const prices=row.prices?.length?row.prices.map(price=>pair(price.label,`${new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(price.amount)} ₫${price.unit?' / '+e(price.unit):''}`)).join(''):pair('Giá tham khảo','Chưa có thông tin giá');
            panel.querySelector('.be-panel-body').innerHTML=`<div class="bs-identity"><p>${e(row.id)} · ${groups[row.group]}</p><h2 id="bs-panel-title">${e(row.name)}</h2><span class="bs-offering bs-${row.offering}">${offerings[row.offering]}</span></div><section class="bs-panel-section"><h3>Thông tin dịch vụ</h3><dl>${pair('Chi nhánh',e(model.branchName||model.branch))}${prices}${pair('Nhóm dịch vụ',groups[row.group])}</dl></section><section class="bs-panel-section"><h3>Mức độ sử dụng</h3><dl>${pair(period()?.currentLabel||periods[state.period],num(current)+(unit(row)?' '+e(unit(row)):''))}${pair(period()?.previousLabel||'Kỳ trước',num(old)+(unit(row)?' '+e(unit(row)):''))}${pair('Biến động',delta(current,old))}</dl>${period()?.rangeLabel?`<p class="bs-range">${e(period().rangeLabel)}</p>`:''}${chart}</section>`;
        }
        function indicator() {
            const active=root.querySelector('[role=tab][aria-selected=true]'),tabs=root.querySelector('.bs-tabs'),line=tabs.querySelector('.bs-tab-indicator');
            if(!active)return;
            line.style.width=active.offsetWidth+'px';line.style.transform=`translateX(${active.offsetLeft}px)`;
        }
        function draw() {
            if(state.selected&&!filtered().some(r=>key(r)===state.selected))state.selected=null;
            root.dataset.state=model?'ready':sourceState;
            root.setAttribute('aria-busy',String(sourceState==='loading'||period()?.status==='loading'));
            renderSummary();renderTable();renderPanel();
            for(const tab of root.querySelectorAll('[role=tab]')){
                const active=tab.dataset.group===state.tab;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
                tab.querySelector('small').textContent=model?services().filter(r=>r.group===tab.dataset.group).length:'—';
            }
            root.querySelector('#bs-table-region').setAttribute('aria-labelledby','bs-tab-'+state.tab);
            root.querySelectorAll('[data-action=filter]').forEach(b=>b.setAttribute('aria-pressed',String(state.filter===b.dataset.filter)));
            root.querySelector('.bs-filter-mark').hidden=!state.filter;
            root.querySelector('.bs-chips').innerHTML=state.filter?button(`${offerings[state.filter]} ×`,'filter','data-filter="" aria-label="Bỏ lọc trạng thái"'):'';
            root.querySelector('select').value=state.period;search.value=state.search;indicator();
        }
        function closePanel(restore=true) {
            const id=state.selected;state.selected=null;draw();
            if(restore&&id)root.querySelector(`[data-key="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
        }
        function chooseTab(group) {
            if(!Object.hasOwn(groups,group)||state.tab===group)return;
            state.tab=group;state.search='';state.filter='';state.sort='current';state.direction=-1;state.selected=null;filter.open=false;draw();
        }
        root.addEventListener('click',event=>{
            const b=event.target.closest('[data-action]');
            if(b){
                switch(b.dataset.action){
                    case 'tab':chooseTab(b.dataset.group);break;
                    case 'sort':state.direction=state.sort===b.dataset.sort?-state.direction:b.dataset.sort==='id'?1:-1;state.sort=b.dataset.sort;draw();break;
                    case 'filter':state.filter=b.dataset.filter;filter.open=false;draw();filter.querySelector('summary').focus();break;
                    case 'close':closePanel();break;
                }return;
            }
            const row=event.target.closest('[data-key]');
            if(!row)return;
            if(state.selected===row.dataset.key){closePanel();return;}
            state.selected=row.dataset.key;draw();panel.querySelector('[data-action=close]').focus({preventScroll:true});
        },{signal});
        search.addEventListener('input',()=>{state.search=search.value;draw();},{signal});
        root.querySelector('select').addEventListener('change',event=>{state.period=event.target.value;draw();},{signal});
        document.addEventListener('click',event=>{if(filter.open&&!filter.contains(event.target))filter.open=false;},{signal});
        document.addEventListener('keydown',event=>{
            if(event.key==='Escape'){if(filter.open){filter.open=false;filter.querySelector('summary').focus();}else if(state.selected)closePanel();}
            if(!root.contains(event.target))return;
            if(event.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
                event.preventDefault();const group=event.key==='Home'?'grooming':event.key==='End'?'boarding':state.tab==='grooming'?'boarding':'grooming';chooseTab(group);root.querySelector('#bs-tab-'+group).focus();
            }else if(event.target.matches('[data-key]')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.click();}
        },{signal});
        const observer=new ResizeObserver(indicator);observer.observe(root);
        const api={update(value){accept(value);draw();},destroy(){controller.abort();observer.disconnect();root.replaceChildren();mounts.delete(root);}};
        mounts.set(root,api);accept(initial);draw();return api;
    }
    document.addEventListener('DOMContentLoaded',()=>{const root=document.getElementById('branch-services');if(root)mount(root);},{once:true});
    return {mount,growth};
})();
