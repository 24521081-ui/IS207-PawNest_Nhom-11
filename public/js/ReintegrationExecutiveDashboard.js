'use strict';
(() => {
    const root=document.getElementById('executive-dashboard');
    if(!root)return;
    const D=window.ExecutiveCharts,esc=D.escape;
    const model=JSON.parse(document.getElementById('executive-data').textContent);
    // Presentation model is private to this page. It is NOT an approved analytics HTTP contract.
    const configurations={
        summary:{kpis:[['revenue','Doanh thu','tr.'],['profit','Lợi nhuận gộp','tr.'],['orders','Đơn hàng','đơn'],['pets','Lượt thú cưng phục vụ','lượt']],columns:[['revenue','Doanh thu','tr.'],['cost','Giá vốn','tr.'],['profit','Lợi nhuận gộp','tr.'],['margin','Biên gộp','%'],['pets','Thú cưng','lượt'],['revenueChange','Biến động DT','%']],left:'Xu hướng doanh thu & lợi nhuận',right:'So sánh chi nhánh',rightOptions:{revenue:'Doanh thu',profit:'Lợi nhuận',orders:'Đơn hàng',pets:'Thú cưng'}},
        services:{kpis:[['grooming','Lượt Grooming','lượt'],['stays','Lượt lưu trú','lượt'],['combined','Sử dụng kết hợp','lượt'],['revenue','Doanh thu dịch vụ','tr.']],columns:[['grooming','Grooming','lượt'],['stays','Lưu trú','lượt'],['combined','Kết hợp','lượt'],['revenue','Doanh thu DV','tr.'],['revenueChange','Biến động DT','%']],left:'Mật độ sử dụng dịch vụ',right:'Nhu cầu theo loại phòng',leftOptions:{all:'Tất cả',grooming:'Grooming',stays:'Lưu trú',combined:'Kết hợp'},rightOptions:{count:'Số lượt',share:'Tỷ trọng'}},
        goods:{kpis:[['revenue','Doanh thu hàng hóa','tr.'],['sold','Sản phẩm đã bán','sản phẩm'],['average','Giá trị đơn trung bình','nghìn'],['share','Tỷ trọng doanh thu hàng hóa','%']],columns:[['sold','Đã bán','sản phẩm'],['revenue','Doanh thu HH','tr.'],['average','Giá trị đơn TB','nghìn'],['share','Tỷ trọng DT','%'],['revenueChange','Biến động DT','%']],left:'Kết quả bán theo sản phẩm',right:'Cơ cấu hàng hóa theo chi nhánh',leftOptions:{revenue:'Doanh thu',quantity:'Số lượng'},rightOptions:{revenue:'Doanh thu',share:'Tỷ trọng'}},
        customers:{kpis:[['customers','Khách phát sinh giao dịch','khách'],['new','Khách hàng mới','khách'],['old','Khách hàng cũ','khách'],['oldShare','Tỷ lệ khách cũ','%']],columns:[['customers','Tổng khách','khách'],['new','Khách mới','khách'],['old','Khách cũ','khách'],['oldShare','Tỷ lệ khách cũ','%'],['customerChange','Biến động KH','%']],left:'Khách hàng mới và khách cũ',right:'Tần suất giao dịch trong kỳ',leftOptions:{share:'Tỷ trọng',count:'Số khách'}}
    };
    const state={tab:'summary',modes:{summary:{right:'revenue'},services:{left:'all',right:'count'},goods:{left:'revenue',right:'revenue'},customers:{left:'share'}},sort:'name',direction:1,page:0,selected:null,focus:null,hidden:new Set()};
    const select=selector=>root.querySelector(selector),pageSize=4;
    const panel=document.getElementById('exec-detail'),panelBody=document.getElementById('exec-detail-body');
    const tooltip=document.createElement('div');tooltip.className='exec-tooltip';tooltip.id='exec-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;document.body.append(tooltip);
    let tipKey='',tipTarget=null,frame=0,position=null,charts={},lastDownload=null;
    const values=()=>model.tabs?.[state.tab]||{};
    const metric=(row,key)=>row?.[key]||{current:null,previous:null};
    const format=(value,unit)=>D.valid(value)?D.number(value)+(unit==='%'?'%':''):'—';
    const isRatio=unit=>unit==='%';
    function hideTooltip(){tooltip.hidden=true;tipKey='';tipTarget?.removeAttribute('aria-describedby');tipTarget=null;if(frame)cancelAnimationFrame(frame);frame=0;for(const side of ['left','right']){select(`#exec-${side} [data-hover-fill]`)?.setAttribute('d','');const markers=select(`#exec-${side} [data-hover-markers]`);if(markers)markers.innerHTML='';}}
    function positionTooltip(x,y){position={x,y};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const {width,height}=tooltip.getBoundingClientRect(),gap=15,margin=8;let left=position.x+gap,top=position.y+gap;if(left+width>innerWidth-margin)left=position.x-width-gap;if(top+height>innerHeight-margin)top=position.y-height-gap;left=Math.max(margin,Math.min(left,innerWidth-width-margin));top=Math.max(margin,Math.min(top,innerHeight-height-margin));tooltip.style.transform=`translate3d(${left}px,${top}px,0)`;});}
    function showTooltip(target,event){const plot=target.closest('.exec-plot');if(!plot)return;const side=plot.id==='exec-left'?'left':'right',item=charts[side]?.tips[Number(target.dataset.tip)];if(!item)return;const key=side+':'+target.dataset.tip;if(tipKey!==key){tipTarget?.removeAttribute('aria-describedby');tooltip.innerHTML=`<strong>${esc(item.title)}</strong><dl>${item.rows.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;tipKey=key;tipTarget=target;target.setAttribute('aria-describedby',tooltip.id);}tooltip.hidden=false;const rect=target.getBoundingClientRect();positionTooltip(event?.clientX??rect.x+rect.width/2,event?.clientY??rect.y+rect.height/2);if(target.dataset.point!==undefined)charts[side].highlight?.(plot.querySelector('svg'),Number(target.dataset.point));}
    function control(side,options){select(`#exec-${side}-control`).innerHTML=options?`<select data-mode="${side}" aria-label="${esc(configurations[state.tab][side])}">${Object.entries(options).map(([key,name])=>`<option value="${key}" ${state.modes[state.tab][side]===key?'selected':''}>${esc(name)}</option>`).join('')}</select>`:'';}
    function renderCharts(){hideTooltip();const tab=state.tab,data=values().charts||{},modes=state.modes[tab],missing=model.status==='error'?'Không thể tải dữ liệu thống kê':model.status==='loading'?'Đang tải dữ liệu thống kê…':model.status==='unconnected'?'Chưa kết nối nguồn thống kê':'Không có dữ liệu trong kỳ';
        if(tab==='summary'){charts.left=D.line(data.trend,state.hidden);charts.right=D.bars(data.comparison?.[modes.right],{unit:['revenue','profit'].includes(modes.right)?' tr.':''});}
        if(tab==='services'){charts.left=D.heatmap(data.heatmap?.[modes.left]);charts.right=D.bars(data.rooms?.[modes.right],{room:true,percent:modes.right==='share',unit:modes.right==='share'?'%':' lượt'});}
        if(tab==='goods'){charts.left=D.grouped(data.products?.[modes.left],{unit:modes.left==='revenue'?' tr.':'',total:data.productTotals?.[modes.left]});charts.right=D.stacked(data.composition,{percent:modes.right==='share',categories:data.categories});}
        if(tab==='customers'){charts.left=D.stacked(data.composition,{percent:modes.left==='share',customers:true});charts.right=D.frequency(data.frequency);}
        for(const side of ['left','right']){if(!charts[side].tips.length)charts[side]=D.empty(missing);select(`#exec-${side}`).innerHTML=charts[side].html;}
    }
    const rawRows=()=>values().rows||model.branches.filter(b=>!model.branch||b.id===model.branch).map(b=>({id:b.id,name:b.name}));
    function sortedRows(){return [...rawRows()].sort((a,b)=>{if(state.sort==='name')return state.direction*(a.name.localeCompare(b.name,'vi')||a.id.localeCompare(b.id));const av=metric(a,state.sort).current,bv=metric(b,state.sort).current;if(!D.valid(av))return D.valid(bv)?1:a.name.localeCompare(b.name,'vi');if(!D.valid(bv))return -1;return state.direction*(av-bv)||a.name.localeCompare(b.name,'vi');});}
    function renderTable(){const config=configurations[state.tab],rows=sortedRows(),pages=Math.max(1,Math.ceil(rows.length/pageSize));state.page=Math.min(state.page,pages-1);
        select('#exec-table thead').innerHTML='<tr>'+[['name','Chi nhánh',''],...config.columns].map(([key,name,unit])=>`<th scope="col" aria-sort="${state.sort===key?(state.direction===1?'ascending':'descending'):'none'}"><button type="button" data-sort="${key}">${esc(name)}${unit&&unit!=='%'?`<span class="exec-unit"> (${esc(unit)})</span>`:''}<span class="exec-sort" aria-hidden="true">${state.sort===key?(state.direction===1?'↑':'↓'):''}</span></button></th>`).join('')+'</tr>';
        select('#exec-table tbody').innerHTML=rows.length?rows.slice(state.page*pageSize,(state.page+1)*pageSize).map(row=>`<tr data-row="${esc(row.id)}" aria-selected="${state.selected===row.id}"><td><button type="button" data-branch="${esc(row.id)}" aria-expanded="${state.selected===row.id}" aria-controls="exec-detail">${esc(row.name)}</button></td>${config.columns.map(([key,,unit])=>`<td>${format(metric(row,key).current,unit)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${config.columns.length+1}">${model.directoryStatus==='error'?'Không thể tải danh sách chi nhánh':model.directoryStatus==='unconnected'?'Chưa kết nối danh sách chi nhánh':'Chưa có chi nhánh trong phạm vi'}</td></tr>`;
        select('#exec-table tfoot').innerHTML=`<tr><td>Tổng cộng</td>${config.columns.map(([key,,unit])=>`<td>${format(metric(values().totals,key).current,unit)}</td>`).join('')}</tr>`;
        select('#exec-page').textContent=rows.length?`${state.page*pageSize+1}–${Math.min((state.page+1)*pageSize,rows.length)} / ${rows.length} chi nhánh`:'—';select('#exec-prev').disabled=state.page===0;select('#exec-next').disabled=state.page>=pages-1;
        // Export is only enabled by an explicitly supplied, verified server projection.
        select('#exec-export').disabled=model.preview||model.status!=='ready'||values().exportable!==true||!rows.length;
    }
    function renderPanel(){if(!state.selected)return;const row=rawRows().find(r=>r.id===state.selected);if(!row){closePanel();return;}const config=configurations[state.tab];panelBody.innerHTML=`<h3>${esc(row.name)}</h3>${config.kpis.map(([key,name,unit])=>{const value=metric(row,key);return `<article><h4>${esc(name)}</h4><dl><dt>Hiện tại (${esc(unit)})</dt><dd>${format(value.current,unit)}</dd><dt>Kỳ trước</dt><dd>${format(value.previous,unit)}</dd><dt>Biến động</dt><dd>${esc(D.change(value.current,value.previous,isRatio(unit)))}</dd></dl></article>`;}).join('')}`;}
    function closePanel(){panel.hidden=true;state.selected=null;renderTable();if(state.focus?.isConnected)state.focus.focus();else if(state.focus)select(`[data-tab="${state.tab}"]`)?.focus();state.focus=null;}
    function togglePanel(id,opener){hideTooltip();if(state.selected===id){closePanel();return;}if(!rawRows().some(row=>row.id===id))return;state.selected=id;state.focus=opener;panel.hidden=false;renderPanel();renderTable();document.getElementById('exec-close').focus();}
    function render(){const config=configurations[state.tab];select('#exec-panel').setAttribute('aria-labelledby',`exec-tab-${state.tab}`);root.querySelectorAll('[data-tab]').forEach(button=>{const active=button.dataset.tab===state.tab;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;});
        const trendIcon=delta=>!D.valid(delta)||delta===0?'':delta>0?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>';
        select('#exec-kpis').innerHTML=config.kpis.map(([key,name,unit])=>{const value=metric(values().kpis,key),delta=D.valid(value.current)&&D.valid(value.previous)?value.current-value.previous:null;return `<article><h3>${esc(name)}</h3><div class="exec-value">${format(value.current,unit)}${unit!=='%'?`<small>${esc(unit)}</small>`:''}</div><span class="exec-change ${D.valid(delta)&&delta!==0?'exec-'+(delta>0?'positive':'negative'):''}">${trendIcon(delta)}${esc(D.change(value.current,value.previous,isRatio(unit)))}</span></article>`;}).join('');
        for(const side of ['left','right']){select(`#exec-${side}-title`).textContent=config[side];control(side,config[side+'Options']);}renderCharts();renderTable();renderPanel();
    }
    function exportCsv(){if(select('#exec-export').disabled)return;const config=configurations[state.tab],name=model.branches.find(b=>b.id===model.branch)?.name||'Toàn hệ thống';const cell=value=>{let text=String(value??'');if(/^[\s]*[=+\-@]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';};const value=(row,key)=>D.valid(metric(row,key).current)?metric(row,key).current:'Chưa có dữ liệu';
        const rows=[['PawNest',configurations[state.tab]===config?select(`[data-tab="${state.tab}"]`).textContent:'',name],['Kỳ phân tích',...model.ranges.current],['Kỳ đối chiếu',...model.ranges.previous],['Chi nhánh',...config.columns.map(([,label,unit])=>label+` (${unit})`)],...sortedRows().map(row=>[row.name,...config.columns.map(([key])=>value(row,key))]),['Tổng cộng',...config.columns.map(([key])=>value(values().totals,key))]];
        if(lastDownload)URL.revokeObjectURL(lastDownload);lastDownload=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8;'}));const anchor=document.createElement('a');anchor.href=lastDownload;anchor.download=`PawNest-${state.tab}-${model.period}.csv`;anchor.click();
    }
    root.addEventListener('click',event=>{const tab=event.target.closest('[data-tab]'),sort=event.target.closest('[data-sort]'),branch=event.target.closest('[data-branch]'),row=event.target.closest('[data-row]'),series=event.target.closest('[data-series]');if(tab){hideTooltip();state.tab=tab.dataset.tab;state.page=0;state.sort='name';state.direction=1;render();}else if(sort){state.direction=state.sort===sort.dataset.sort?-state.direction:1;state.sort=sort.dataset.sort;state.page=0;renderTable();select(`[data-sort="${state.sort}"]`).focus();}else if(branch||row){togglePanel(branch?.dataset.branch||row.dataset.row,branch||row.querySelector('button'));}else if(series){const key=series.dataset.series;if(state.hidden.has(key))state.hidden.delete(key);else if(state.hidden.size<2)state.hidden.add(key);renderCharts();select(`[data-series="${key}"]`)?.focus();}else if(event.target.closest('#exec-prev')){state.page--;renderTable();}else if(event.target.closest('#exec-next')){state.page++;renderTable();}else if(event.target.closest('#exec-export'))exportCsv();});
    root.addEventListener('change',event=>{if(event.target.matches('[data-mode]')){state.modes[state.tab][event.target.dataset.mode]=event.target.value;renderCharts();}});
    root.querySelector('.exec-tabs').addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;const buttons=[...root.querySelectorAll('[data-tab]')],index=buttons.indexOf(document.activeElement);if(index<0)return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();buttons[next].focus();});
    root.addEventListener('pointermove',event=>{const target=event.target.closest('[data-tip]');if(target)showTooltip(target,event);else if(event.target.closest('.exec-plot'))hideTooltip();});
    root.addEventListener('focusin',event=>{const target=event.target.closest('[data-tip]');if(target)showTooltip(target);});
    root.addEventListener('focusout',event=>{if(event.target.closest('[data-tip]'))hideTooltip();});
    root.addEventListener('pointerdown',event=>{if(event.pointerType==='touch'){const target=event.target.closest('[data-tip]');if(target)showTooltip(target,event);}});
    root.querySelectorAll('.exec-plot').forEach(plot=>plot.addEventListener('pointerleave',hideTooltip));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'){hideTooltip();if(!panel.hidden)closePanel();}});
    document.getElementById('exec-close').addEventListener('click',closePanel);
    document.getElementById('exec-isolate').addEventListener('click',()=>{const branch=state.selected;closePanel();select('[name=executiveBranch]').value=branch;submitFilters();});
    let loadEpoch=0;
    function syncBranchOptions(){
        const branchSelect=select('[name=executiveBranch]');
        if(!branchSelect||!Array.isArray(model.branches))return;
        branchSelect.innerHTML='<option value="">Toàn hệ thống</option>'+model.branches.map(b=>`<option value="${esc(b.id)}" ${b.id===model.branch?'selected':''}>${esc(b.name)}</option>`).join('');
        branchSelect.value=model.branch||'';
    }
    function syncUrl(){
        const url=new URL(location.href);
        if(model.branch)url.searchParams.set('executiveBranch',model.branch);else url.searchParams.delete('executiveBranch');
        if(model.period&&model.period!=='month')url.searchParams.set('executivePeriod',model.period);else url.searchParams.delete('executivePeriod');
        if(state.tab&&state.tab!=='summary')url.searchParams.set('executiveTab',state.tab);else url.searchParams.delete('executiveTab');
        history.replaceState(null,'',url);
    }
    async function loadLive(nextBranch=model.branch,nextPeriod=model.period){
        if(model.preview||model.fixture||typeof window.ReintegrationData?.executive!=='function')return;
        const epoch=++loadEpoch;
        model.branch=nextBranch;model.period=nextPeriod;model.status='loading';
        root.setAttribute('aria-busy','true');
        select('#exec-export').disabled=true;
        select('#exec-status').textContent='Đang tải dữ liệu thống kê hệ thống…';
        render();
        try{
            const live=await window.ReintegrationData.executive({branch:nextBranch,period:nextPeriod});
            if(epoch!==loadEpoch)return;
            Object.assign(model,live);
            state.page=0;
            syncBranchOptions();
            syncUrl();
            rangeLabel();
            render();
            select('#exec-status').textContent=model.message||'';
        }catch(error){
            if(epoch!==loadEpoch)return;
            model.status='error';
            if(!model.branches?.length)model.directoryStatus='error';
            if(error?.status===401&&typeof P?.profileError==='function')P.profileError(error);
            render();
            select('#exec-status').textContent=error?.message||'Không thể tải dữ liệu thống kê hệ thống.';
        }finally{
            if(epoch===loadEpoch)root.removeAttribute('aria-busy');
        }
    }
    function submitFilters(event){
        if(event)event.preventDefault();
        hideTooltip();panel.hidden=true;state.selected=null;
        const form=select('.exec-filters');
        if(!model.preview&&!model.fixture&&typeof window.ReintegrationData?.executive==='function'){
            void loadLive(select('[name=executiveBranch]')?.value||'',select('[name=executivePeriod]')?.value||'month');
            return;
        }
        let tab=form.querySelector('[name=executiveTab]');if(!tab){tab=document.createElement('input');tab.type='hidden';tab.name='executiveTab';form.append(tab);}tab.value=state.tab;root.setAttribute('aria-busy','true');select('#exec-export').disabled=true;select('#exec-status').textContent='Đang cập nhật phạm vi phân tích…';form.requestSubmit();
    }
    select('.exec-filters').addEventListener('change',submitFilters);
    select('.exec-filters').addEventListener('submit',submitFilters);
    const params=new URLSearchParams(location.search),requested=params.get('executiveTab');if(Object.hasOwn(configurations,requested))state.tab=requested;
    function rangeLabel(){const labels={today:'hôm qua',last7:'7 ngày liền trước',month:'tháng trước',previousMonth:'tháng liền trước',quarter:'quý trước',year:'năm trước'},date=value=>new Date(value).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric'});const range=model.ranges.current,prev=model.ranges.previous,displayEnd=model.period==='previousMonth'?new Date(new Date(range[1]).getTime()-1).toISOString():range[1];select('#exec-range').textContent=`${date(range[0])}–${date(displayEnd)} · So với ${labels[model.period]}`;select('#exec-range').title=`Kỳ hiện tại: ${range.join(' → ')}\nKỳ đối chiếu: ${prev.join(' → ')}\nLịch hiển thị theo giờ Việt Nam; chính sách cutoff báo cáo đang chờ xác nhận.`;}
    const clock=document.getElementById('reception-clock'),tick=()=>{if(clock){clock.dateTime=new Date().toISOString();clock.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());}};tick();const clockTimer=setInterval(tick,30000);
    document.addEventListener('scroll',hideTooltip,true);window.addEventListener('resize',hideTooltip);window.addEventListener('pagehide',()=>{hideTooltip();clearInterval(clockTimer);if(lastDownload)URL.revokeObjectURL(lastDownload);});
    select('#exec-status').textContent=model.fixture?'FIXTURE KIỂM THỬ — không phải dữ liệu vận hành.':model.message||'';rangeLabel();render();
    if(!model.preview&&!model.fixture)void loadLive(model.branch||'',model.period||'month');
})();
