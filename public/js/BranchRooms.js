'use strict';
// Derived from VT02 PhongLeTan.js for isolated VT05 V1.9 presentation; not a confirmed API DTO. No StaffDemo/storage fallback.
window.BranchRooms = (() => {
    const mounts=new WeakMap(), zone='Asia/Ho_Chi_Minh';
    const labels={occupied:'Đang sử dụng',ready:'Sẵn sàng',cleaning:'Đang vệ sinh',maintenance:'Bảo trì',inactive:'Ngừng hoạt động'};
    const kpis={'':'Tổng số phòng',occupied:'Đang sử dụng',ready:'Sẵn sàng',unavailable:'Không khả dụng'};
    const unavailable=r=>['cleaning','maintenance','inactive'].includes(r.state);
    const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLocaleLowerCase('vi');
    const views={diary:'Nhật ký chăm sóc',booking:'Chi tiết lịch đặt',history:'Lịch sử lưu trú'};
    const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const valid=v=>typeof v==='string'&&/(?:Z|[+-]\d\d:\d\d)$/.test(v)&&Number.isFinite(Date.parse(v));
    const stamp=v=>valid(v)?new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(v))+' · '+new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(v)):'Chưa có thông tin';
    const dateParts=v=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date(v)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
    function stayRange(start,end){
        const a=dateParts(start),b=dateParts(end),full=p=>`${p.day}/${p.month}/${p.year}`;
        if(a.year!==b.year)return `${full(a)} – ${full(b)}`;
        if(a.month!==b.month)return `${a.day}/${a.month} – ${full(b)}`;
        return a.day===b.day?full(b):`${a.day} – ${full(b)}`;
    }
    const message=t=>`<p class="rm-empty" role="status">${e(t)}</p>`;
    const field=(k,v)=>`<div><dt>${e(k)}</dt><dd>${e(v??'Chưa có thông tin')}</dd></div>`;
    const image=(file,alt)=>typeof file==='string'&&/^tainguyen\/images\/[\w./-]+$/.test(file)&&!file.includes('..')?`<img src="${e(typeof P==='undefined'?file:P.img(file))}" alt="${e(alt)}" loading="lazy">`:'';
    const pets=b=>Array.isArray(b?.pets)?b.pets:null;
    function species(b) {
        if(!pets(b))return '';
        const counts=new Map();
        for(const p of pets(b))counts.set(p.species||'chưa rõ loài',(counts.get(p.species||'chưa rõ loài')||0)+1);
        return [...counts].map(([s,n])=>`${n} ${s.toLocaleLowerCase('vi')}`).join(' · ');
    }
    function mount(root,{snapshot=null,now=()=>new Date(),loadState='unconnected'}={}) {
        mounts.get(root)?.destroy();
        const controller=new AbortController(),signal=controller.signal;
        let data=null,failed=false,selected=null,view=null,filter='',popover=false,canvasWidth=0,query='',sourceState=loadState;
        let loading=loadState==='loading';
        function accept(value) {
            if(value===null){data=null;failed=false;return;}
            try {
                const copy=JSON.parse(JSON.stringify(value));
                if(!copy.branch||!Array.isArray(copy.rooms)||!Array.isArray(copy.types))throw Error();
                if(copy.types.some(t=>!t||!t.id))throw Error();
                const ids=new Set(),types=new Set(copy.types.map(t=>t.id));
                if(types.size!==copy.types.length)throw Error();
                for(const r of copy.rooms){
                    if(!r||!r.id||ids.has(r.id)||r.branch!==copy.branch||!types.has(r.typeId))throw Error();
                    ids.add(r.id);
                    for(const key of ['current','next'])if(Array.isArray(r[key])){
                        for(const b of r[key]){
                            if(!b||!b.id||b.branch&&b.branch!==copy.branch)throw Error();
                            if(pets(b)?.some(p=>!p||!p.id))throw Error();
                            if(b.diary!=null&&(!Array.isArray(b.diary)||b.diary.some(d=>!d)))throw Error();
                            if(b.staff!=null&&!Array.isArray(b.staff))throw Error();
                        }
                    }
                    if(r.history!=null&&(!Array.isArray(r.history)||r.history.some(h=>!h||!h.pet)))throw Error();
                    if(r.cleaning?.staff!=null&&!Array.isArray(r.cleaning.staff))throw Error();
                    for(const key of ['loading','errors'])if(r[key]!=null&&!Array.isArray(r[key]))throw Error();
                    // Verified physical state must come from a future source adapter, never from time.
                    if(!Object.hasOwn(labels,r.state))r.state='unknown';
                }
                data=copy;failed=false;
            } catch {data=null;failed=true;selected=null;view=null;}
        }
        accept(snapshot);
        if(loadState==='error'){data=null;failed=true;}
        const room=()=>data?.rooms.find(r=>r.id===selected);
        const current=r=>Array.isArray(r.current)&&r.current.length===1?r.current[0]:null;
        const next=r=>Array.isArray(r.next)&&r.next.length===1?r.next[0]:null;
        const cardStamp=v=>{
            if(!valid(v))return '';
            const a=dateParts(v),b=dateParts(now());
            if(a.day===b.day&&a.month===b.month&&a.year===b.year)return stamp(v).slice(0,5);
            return `${a.day.padStart(2,'0')}/${a.month.padStart(2,'0')}${a.year===b.year?'':'/'+a.year}`;
        };
        const matches=r=>!filter||(filter==='unavailable'?unavailable(r):r.state===filter);
        const searchable=r=>normalize([r.id,r.name,data.types.find(t=>t.id===r.typeId)?.name,...(pets(current(r))||[]).map(p=>p.name)].join(' ')).includes(normalize(query));
        const visible=()=>data?data.rooms.filter(r=>matches(r)&&searchable(r)):[];
        const count=key=>!data?'—':key===''?data.rooms.length:data.rooms.some(r=>r.state==='unknown')?'—':data.rooms.filter(r=>key==='unavailable'?unavailable(r):r.state===key).length;
        const context=r=>r.state==='occupied'?[pets(current(r))?.map(p=>p.name).join(', '),cardStamp(current(r)?.expectedEnd)].filter(Boolean).join(' · '):r.state==='ready'&&next(r)&&valid(next(r).expectedStart)?'Nhận '+cardStamp(next(r).expectedStart):r.state==='cleaning'&&valid(r.cleaning?.start)?'Từ '+cardStamp(r.cleaning.start):r.state==='maintenance'?r.maintenance?.reason||'':'';
        const overdue=r=>r.state==='occupied'&&current(r)&&!current(r).endedAt&&valid(current(r).expectedEnd)&&Date.parse(current(r).expectedEnd)<now().getTime();
        const status=r=>`<span class="rm-status rm-${e(r.state)}">${e(r.stateLabel||labels[r.state]||'Chưa rõ trạng thái')}</span>`;
        function petRows(list){return list===null?message('Chưa kết nối thông tin thú cưng.'):list.map(p=>`<div class="rm-pet">${image(p.image,p.name)}<div><strong>${e(p.name)}</strong><small>${e([p.species,p.breed].filter(Boolean).join(' · '))}</small></div></div>`).join('');}
        function bookingDetails(b){return `<dl>${field('Mã lịch đặt',b.id)}${field('Khách hàng',b.customer?.name)}${field('Số điện thoại',b.customer?.phone)}${field('Loại dịch vụ',b.service)}${field('Trạng thái lịch đặt',b.status)}${field('Nhận phòng dự kiến',stamp(b.expectedStart))}${b.actualStart?field('Nhận phòng thực tế',stamp(b.actualStart)):''}${field('Trả phòng dự kiến',stamp(b.expectedEnd))}</dl>${petRows(pets(b))}`;}
        function nextDetails(r){
            if(!Array.isArray(r.next))return message('Chưa kết nối lịch đặt tiếp theo.');
            if(!r.next.length)return message('Chưa có lịch đặt tiếp theo.');
            if(r.next.length>1)return message('Có nhiều lượt đặt liên quan. Chưa xác định được lượt tiếp theo.');
            const b=next(r);
            return `<dl>${field('Khách hàng',b.customer?.name)}${field('Thú cưng',pets(b)?.map(p=>p.name).join(', '))}${field('Số lượng và loài',species(b)||null)}${field('Nhận phòng dự kiến',stamp(b.expectedStart))}${field('Trả phòng dự kiến',stamp(b.expectedEnd))}</dl>`;
        }
        function mainDetails(r){
            let content='';
            if(r.state==='occupied'){
                const b=current(r);
                content=!b?message('Chưa xác định được lượt lưu trú hiện tại.'):`<h3>Khách hàng</h3><dl>${field('Họ tên',b.customer?.name)}${field('Số điện thoại',b.customer?.phone)}</dl><h3>Thú cưng đang sử dụng phòng</h3>${petRows(pets(b))}<h3>Thời gian</h3><dl>${field('Nhận phòng dự kiến',stamp(b.expectedStart))}${field('Nhận phòng thực tế',stamp(b.actualStart))}${field('Trả phòng dự kiến',stamp(b.expectedEnd))}</dl>${overdue(r)?'<p class="rm-exception">Quá giờ</p>':''}<h3>Nhân viên chăm sóc</h3>${Array.isArray(b.staff)?(b.staff.length?`<p>${e(b.staff.join(', '))}</p>`:message('Chưa có phân công.')):message('Chưa kết nối thông tin phân công.')}`;
            }else if(r.state==='cleaning'){
                content='<h3>Công việc vệ sinh</h3>'+(r.cleaning?`<dl>${field('Nhân viên vệ sinh',r.cleaning.staff?.join(', ')||'Chưa có thông tin phân công vệ sinh.')}${field('Tiến độ',r.cleaning.progress)}${r.cleaning.start?field('Bắt đầu thực tế',stamp(r.cleaning.start)):''}${r.cleaning.end?field('Kết thúc thực tế',stamp(r.cleaning.end)):''}</dl>`:message('Chưa có thông tin phân công vệ sinh.'))+'<h3>Lượt sử dụng tiếp theo</h3>'+nextDetails(r);
            }else if(r.state==='ready')content='<h3>Lượt sử dụng tiếp theo</h3>'+nextDetails(r);
            else if(r.state==='maintenance')content=r.maintenance?.reason?`<dl>${field('Nội dung bảo trì',r.maintenance.reason)}</dl>`:message('Chưa có thông tin bảo trì.');
            else if(r.state==='inactive')content=message('Phòng ngừng hoạt động.');
            else content=message('Chưa có thông tin trạng thái phòng.');
            return `<div class="rm-detail-image rm-type-image">${image(data.types.find(t=>t.id===r.typeId)?.image,'Ảnh loại phòng')||'<span>Chưa có ảnh loại phòng</span>'}</div>`+content+`<nav class="rm-navigation" aria-label="Tra cứu phòng">${Object.entries(views).map(([key,title])=>`<button type="button" data-view="${key}">${title}<span aria-hidden="true">›</span></button>`).join('')}</nav>`;
        }
        function subview(r){
            if(r.loading?.includes(view))return message('Đang tải dữ liệu…');
            if(r.errors?.includes(view))return message('Không tải được dữ liệu.');
            if(view==='history'){
                if(!Array.isArray(r.history))return message('Chưa kết nối lịch sử lưu trú.');
                const history=r.history.filter(h=>valid(h.actualStart)&&valid(h.actualEnd)&&Date.parse(h.actualEnd)>=Date.parse(h.actualStart)&&Date.parse(h.actualEnd)<=now().getTime()&&h.cancelled!==true).sort((a,b)=>Date.parse(b.actualEnd)-Date.parse(a.actualEnd));
                return history.map(h=>`<article class="rm-history">${petRows([h.pet])}<p>${e(stayRange(h.actualStart,h.actualEnd))}</p></article>`).join('')||message('Chưa có lịch sử lưu trú.');
            }
            if(view==='booking'){
                const list=r.state==='occupied'?r.current:r.next;
                if(!Array.isArray(list))return message('Chưa kết nối chi tiết lịch đặt.');
                if(list.length>1)return message('Có nhiều lượt đặt liên quan. Chưa xác định được lượt cần xem.');
                return list.length?bookingDetails(list[0]):message('Hiện tại chưa có lịch đặt.');
            }
            if(r.state!=='occupied')return message('Hiện tại chưa có thú cưng nào lưu trú.');
            const b=current(r);
            if(!b||!pets(b))return message('Chưa kết nối thông tin lượt lưu trú.');
            if(!pets(b).length)return message('Hiện tại chưa có thú cưng nào lưu trú.');
            if(!b.stayId)return message('Chưa xác định được lượt lưu trú để tra nhật ký.');
            if(!Array.isArray(b.diary))return message('Chưa kết nối nhật ký chăm sóc.');
            return pets(b).map(p=>{
                const entries=b.diary.filter(d=>d.petId===p.id&&d.stayId===b.stayId).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
                return `<section class="rm-diary"><h3>${e(p.name)}</h3>${entries.map(d=>`<article><time>${e(stamp(d.at))}</time><p>${e(d.content)}</p>${d.note?`<p>${e(d.note)}</p>`:''}<small>${e(d.staff??'Chưa có thông tin nhân viên')}</small></article>`).join('')||message('Chưa có nhật ký chăm sóc.')}</section>`;
            }).join('');
        }
        function panel(){
            const r=room();if(!r)return '';
            return `<aside id="rm-room-panel" class="rm-panel" aria-label="Chi tiết phòng ${e(r.name||r.id)}"><header>${view?'<button type="button" data-back aria-label="Quay lại chi tiết phòng">←</button>':''}<div><h2>${e(view?views[view]:(r.name||r.id))}</h2><p>${e(view?(r.name||r.id):data.types.find(t=>t.id===r.typeId)?.name)}</p>${view?'':status(r)}</div><button type="button" data-close aria-label="Đóng chi tiết phòng">×</button></header><div class="rm-panel-content">${view?subview(r):mainDetails(r)}</div></aside>`;
        }
        function groups(){
            const rooms=visible();
            if(!rooms.length)return message(data.rooms.length?'Không có phòng phù hợp với bộ lọc.':'Chi nhánh chưa có dữ liệu phòng.');
            return data.types.map(t=>{
                const list=rooms.filter(r=>r.typeId===t.id);if(!list.length)return '';
                return `<section class="rm-group"><h3>${e(t.name)} <small>· ${data.rooms.filter(r=>r.typeId===t.id).length} phòng</small></h3><div class="rm-group-layout"><div class="rm-type-image">${image(t.image,'Ảnh loại phòng '+t.name)||'<span>Chưa có ảnh loại phòng</span>'}</div><div class="rm-grid">${list.map(r=>`<button type="button" class="rm-tile" data-room="${e(r.id)}" aria-pressed="${selected===r.id}" aria-controls="rm-room-panel"><strong>${e(r.name||r.id)}</strong>${status(r)}<small title="${e(context(r))}">${e(context(r))||'&nbsp;'}</small></button>`).join('')}</div></div></section>`;
            }).join('');
        }
        function render({focus=null}={}){
            const active=root.contains(document.activeElement)?document.activeElement:null;
            if(!focus&&active?.matches('input[type=search]'))focus='input[type=search]';
            if(!focus&&active)for(const attribute of ['data-room','data-filter','data-choice','data-view','data-popover','data-back','data-close']){
                if(active.hasAttribute(attribute)){focus=`[${attribute}="${CSS.escape(active.getAttribute(attribute))}"]`;break;}
            }
            const hadPanel=!!root.querySelector('.rm-panel');
            const scroll=root.querySelector('.rm-viewport'),left=scroll?.scrollLeft||0,top=scroll?.scrollTop||0;
            const panelTop=root.querySelector('.rm-panel-content')?.scrollTop||0;
            const sourceMessage=failed?'Không tải được dữ liệu phòng.':({loading:'Đang tải phòng lưu trú…',forbidden:'Bạn không có quyền truy cập dữ liệu phòng.',expired:'Phiên đăng nhập đã hết hạn.',offline:'Không có kết nối mạng.',incomplete:'Dữ liệu phòng chưa đầy đủ.',unconnected:'Chưa kết nối dữ liệu phòng.'}[sourceState]||'Chưa kết nối dữ liệu phòng.');
            root.innerHTML=`<div class="rm-counts" aria-label="Trạng thái phòng">${Object.entries(kpis).map(([key,label])=>`<button type="button" data-filter="${key}" aria-pressed="${filter===key}"><span>${label}</span><div><strong>${count(key)}</strong><small>${key?'/ '+(data?data.rooms.length:'—')+' ':''}phòng</small></div></button>`).join('')}</div><header class="rm-toolbar"><h2>Danh sách phòng</h2><label class="rm-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input type="search" aria-label="Tìm phòng" placeholder="Tìm phòng…" value="${e(query)}"></label><button type="button" data-popover aria-label="Lọc trạng thái phòng" aria-expanded="${popover}" aria-controls="rm-filter-menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4"/></svg>${filter?'<span class="rm-filter-dot"></span>':''}</button><div id="rm-filter-menu" class="rm-popover" ${popover?'':'hidden'} role="group" aria-label="Trạng thái phòng">${Object.entries({'':'Tất cả trạng thái',...labels,unavailable:'Không khả dụng'}).map(([key,label])=>`<button type="button" data-choice="${key}" aria-pressed="${filter===key}">${label}<span>${filter===key?'✓':''}</span></button>`).join('')}</div></header>${filter?`<div class="rm-active-filter"><button type="button" data-choice="">${e(labels[filter]||kpis[filter])} ×</button></div>`:''}<div class="rm-viewport ${selected?'rm-with-panel':''}"><div class="rm-canvas" style="min-width:${canvasWidth}px">${data?groups():message(sourceMessage)}</div></div><footer class="rm-footer" aria-live="polite"><span>${data?visible().length+'/'+data.rooms.length:'—/—'} phòng</span><div>${Object.entries(labels).map(([key,label])=>`<span><i class="rm-${key}" aria-hidden="true"></i>${label}</span>`).join('')}</div></footer>${panel()}`;
            if(loading)root.querySelector('.rm-canvas').innerHTML=message('Đang tải phòng lưu trú…');
            root.setAttribute('aria-busy',String(loading));
            if(!hadPanel)root.querySelector('.rm-panel')?.classList.add('rm-enter');
            root.querySelector('.rm-viewport').scrollTo(left,top);
            const content=root.querySelector('.rm-panel-content');if(content)content.scrollTop=panelTop;
            if(focus)root.querySelector(focus)?.focus({preventScroll:true});
        }
        function close(){const id=selected;selected=null;view=null;render({focus:`[data-room="${CSS.escape(id||'')}"]`});}
        root.addEventListener('click',event=>{
            const b=event.target.closest('button');if(!b||!root.contains(b))return;
            if(b.hasAttribute('data-filter')||b.hasAttribute('data-choice')){
                const kpi=b.hasAttribute('data-filter'),key=kpi?b.dataset.filter:b.dataset.choice;
                filter=kpi&&filter===key?'':key;popover=false;
                if(selected&&filter&&!matches(room())){selected=null;view=null;}
                render({focus:kpi?`[data-filter="${key}"]`:'[data-popover]'});
            }else if(b.hasAttribute('data-popover')){popover=!popover;render({focus:popover?'[data-choice][aria-pressed="true"]':'[data-popover]'});}
            else if(b.hasAttribute('data-room')){
                if(selected===b.dataset.room){close();return;}
                selected=b.dataset.room;view=null;render();
                root.querySelector(`[data-room="${CSS.escape(selected)}"]`)?.scrollIntoView({block:'nearest',inline:'nearest'});
                root.querySelector('[data-close]')?.focus({preventScroll:true});
            }else if(b.hasAttribute('data-close'))close();
            else if(b.hasAttribute('data-view')){view=b.dataset.view;render({focus:'[data-back]'});root.querySelector('.rm-panel-content').scrollTop=0;}
            else if(b.hasAttribute('data-back')){const previous=view;view=null;render({focus:`[data-view="${previous}"]`});root.querySelector('.rm-panel-content').scrollTop=0;}
        },{signal});
        root.addEventListener('input',event=>{if(event.target.matches('input[type=search]')){query=event.target.value;if(selected&&!searchable(room())){selected=null;view=null;}render();root.querySelector('input[type=search]').focus({preventScroll:true});}},{signal});
        document.addEventListener('click',event=>{if(popover&&!event.target.closest('.rm-toolbar')){popover=false;render();}},{signal});
        document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(popover){popover=false;render({focus:'[data-popover]'});}else if(selected)close();}},{signal});
        root.addEventListener('error',event=>{if(event.target.tagName==='IMG'){const img=event.target;img.replaceWith(document.createTextNode(img.alt.startsWith('Ảnh loại')?'Chưa có ảnh loại phòng':''));}},{signal,capture:true});
        let resizeTimer;
        const observer=new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(canvasWidth!==root.clientWidth){canvasWidth=root.clientWidth;render();}},80);});
        observer.observe(root);canvasWidth=root.clientWidth;render();
        const timer=setInterval(()=>{if(data)render();},60000);
        const api={update(value,{state='ready'}={}){sourceState=state;loading=state==='loading';accept(['ready','incomplete'].includes(state)?value:null);if(state==='error'){data=null;failed=true;}if(selected&&(!room()||filter&&!matches(room()))){selected=null;view=null;}render();},destroy(){clearInterval(timer);clearTimeout(resizeTimer);observer.disconnect();controller.abort();root.replaceChildren();mounts.delete(root);}};
        mounts.set(root,api);return api;
    }
    document.addEventListener('DOMContentLoaded',()=>{const root=document.getElementById('branch-rooms');if(root)mount(root);},{once:true});
    return {mount};
})();
