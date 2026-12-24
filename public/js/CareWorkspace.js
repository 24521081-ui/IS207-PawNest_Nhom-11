'use strict';
// One server-backed collection for the schedule, stays and their drawers.
(() => {
    const root = document.getElementById('care-workspace');
    if (!root) return;
    const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const escape = v => escapeHtml(String(v ?? '').replace(/\bgrooming\b/gi, 'chăm sóc lông').replace(/microfiber/gi, 'sợi nhỏ'));
    // Hide fixture-only clauses at presentation time; retain care instructions and stored data.
    const note = value => String(value ?? '').split(/\s*[;·\n]\s*/).filter(part => !/\b(?:demo|sample|mock|test)\b/i.test(part)).join('; ').replace(/\bgrooming\b/gi, 'chăm sóc lông').trim();
    const api = (action, query = {}, body) => P.api('api/dich-vu-dat-lich.php?' + new URLSearchParams({action,...query}), body ? {method:'POST',body} : {});
    const instant = v => Date.parse(String(v).replace(' ', 'T') + (/Z$|[+]\d\d:\d\d$/.test(v) ? '' : '+07:00'));
    const localDate = () => new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()+offset));
    const clock = v => v ? String(v).slice(11,16) : '—';
    const date = v => v ? String(v).slice(0,10).split('-').reverse().join('/') + ' · ' + clock(v) : '—';
    const taskTime = v => v?.slice(0,10) === selectedDate ? clock(v) : date(v);
    const completion = action => ['hoan-thanh-grooming','xac-nhan-nhiem-vu-luu-tru'].includes(action);
    const taskNote = () => '<label>Ghi chú<textarea data-task-note maxlength="2000" placeholder="Nhập ghi chú công việc..."></textarea></label>';
    function savedNote(job,assignment) {
        if(job.kind!=='stay')return assignment?.Ghi_Chu;
        const log=job.detail.Nhat_Ky.find(n=>job.line.Ma_NK!=null && String(n.Ma_NK)===String(job.line.Ma_NK));
        const value=log?.Noi_Dung||'';
        const [heading,...rest]=value.split(/\r?\n/);
        return heading==='Hoàn thành: '+job.line.Ten_Cong_Viec ? rest.join('\n') : value;
    }
    const profileText = p => [p?.Giong, p?.Can_Nang_Kg != null && new Intl.NumberFormat('vi-VN', {maximumFractionDigits:2}).format(p.Can_Nang_Kg)+' kg'].filter(Boolean).join(' · ');
    const facts = entries => `<dl class="care-facts">${entries.filter(([,v])=>v && v!=='—').map(([k,v])=>`<div><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('')}</dl>`;
    let collection = [], jobs = [], pets = [], drawer, selected, loading = false, busy = false, offset = 0;
    let currentShift;
    let selectedDate = new URL(location.href).searchParams.get('ngay') || localDate();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) selectedDate = localDate();
    let route = source.page === 'care-stays' ? 'care-stays' : 'care-assignments';
    const state = (s, booking) => s === 'Hoàn Thành' ? ['done','Hoàn thành'] : s === 'Đang Thực Hiện' ? ['running','Đang thực hiện'] : s === 'Đã Hủy' ? ['cancelled','Đã hủy'] : s === 'Chưa Thực Hiện' ? ['pending','Chưa thực hiện'] : s === 'Đã Giữ Chỗ' ? (booking === 'Đang Thực Hiện' ? ['pending','Chưa thực hiện'] : ['pending','Chờ tiếp nhận']) : ['pending',s];
    const badge = (s,b) => {const [key,label]=state(s,b);return `<span class="care-state ${key}"><i></i>${escape(label)}</span>`;};
    function derive() {
        jobs = []; pets = [];
        for (const d of collection) {
            if (['Đã Hủy','Từ Chối'].includes(d.Dat_Lich.Trang_Thai)) continue;
            // chi-tiet already scopes these service lines and rooms to the signed-in worker.
            // Planned stay tasks are separate from the journal of actual activity.
            for (const s of d.Chi_Tiet.filter(s => Number.isFinite(instant(s.Bat_Dau_Du_Kien)) && Number.isFinite(instant(s.Ket_Thuc_Du_Kien)) && d.Phan_Cong.some(p=>p.Ma_CT_DV===s.Ma_CT_DV&&p.Ma_NV_Thuc_Hien===source.admin.employeeId))) jobs.push({id:s.Ma_CT_DV,booking:d.Dat_Lich.Ma_DL,title:s.Ten_TC+' — '+s.Ten_DV,from:s.Bat_Dau_Du_Kien,to:s.Ket_Thuc_Du_Kien,status:s.Trang_Thai,bookingStatus:d.Dat_Lich.Trang_Thai,detail:d,line:s});
            for (const v of d.Nhiem_Vu_Luu_Tru || []) {
                if(v.Ma_NV_Thuc_Hien!==source.admin.employeeId)continue;
                jobs.push({id:v.Ma_NVLT,kind:'stay',booking:d.Dat_Lich.Ma_DL,title:v.Ten_TC+' — '+v.Ten_Cong_Viec,from:v.Bat_Dau_Du_Kien,to:v.Ket_Thuc_Du_Kien,status:v.Trang_Thai,bookingStatus:d.Dat_Lich.Trang_Thai,detail:d,line:{...v,Ten_DV:v.Ten_Cong_Viec}});
            }
            for (const r of d.Phong.filter(r => r.Trang_Thai === 'Đang Lưu Trú' && r.Nhan_Phong_Du_Kien.slice(0,10) <= selectedDate && r.Tra_Phong_Du_Kien.slice(0,10) >= selectedDate)) {
                for (const pet of r.Thu_Cung) pets.push({key:r.Ma_CT_DP+':'+pet.Ma_TC,...pet,profile:d.Ho_So_Thu_Cung?.find(p=>p.Ma_TC===pet.Ma_TC),room:r,detail:d});
            }
        }
        jobs.sort((a,b)=>a.from.localeCompare(b.from)||a.id.localeCompare(b.id));
    }
    const petTasks = p => jobs.filter(j=>j.kind==='stay'&&j.line.Ma_CT_DP===p.room.Ma_CT_DP&&j.line.Ma_TC===p.Ma_TC&&j.from.slice(0,10)===selectedDate&&j.status!=='Đã Hủy');
    function progress(p) {
        const tasks=petTasks(p),done=tasks.filter(j=>j.status==='Hoàn Thành').length;
        return tasks.length?`<div class="care-progress"><span>${done}/${tasks.length}</span><progress max="${tasks.length}" value="${done}" aria-label="Tiến độ chăm sóc ${escape(p.Ten_TC)}">${done}/${tasks.length}</progress></div>`:'<span class="care-muted">Chưa có lịch chăm sóc</span>';
    }
    function nextTask(p) {
        const next=petTasks(p).find(j=>j.status!=='Hoàn Thành');
        return next?`<strong>${escape(next.line.Ten_Cong_Viec)}</strong><small>${clock(next.from)} · ${escape(state(next.status)[1])}${next.status==='Chưa Thực Hiện'&&instant(next.to)<Date.now()+offset?' · Quá giờ dự kiến':''}</small>`:petTasks(p).length?'Đã hoàn thành hôm nay':'Chưa có lịch chăm sóc';
    }
    function taskList(p) {
        const tasks=petTasks(p);
        return `<section class="care-section" aria-label="Nhiệm vụ chăm sóc"><h4>Chăm sóc hôm nay</h4>${progress(p)}<div class="care-stay-list">${tasks.map(j=>{
            const a=stayAction(j), saved=savedNote(j);
            return `<article class="care-stay-item" data-stay-item="${escape(j.id)}"><div><time>${clock(j.from)} – ${clock(j.to)}</time>
                <strong>${escape(j.line.Ten_Cong_Viec)}</strong>${badge(j.status)}
                ${j.line.Bat_Dau_Thuc_Te?'<small>Bắt đầu: '+escape(taskTime(j.line.Bat_Dau_Thuc_Te))+'</small>':''}
                ${j.line.Ket_Thuc_Thuc_Te?'<small>Hoàn thành: '+escape(taskTime(j.line.Ket_Thuc_Thuc_Te))+'</small>':''}
                ${saved ? `<p class="care-task-note">${escapeHtml(saved)}</p>` : ''}
                ${a.reason&&j.status!=='Hoàn Thành'?'<small>'+escape(a.reason)+'</small>':''}
                ${completion(a.action)?taskNote():''}</div>
                ${a.action?`<button type="button" class="desktop-button${completion(a.action)?' desktop-primary-button':''}" data-stay-task="${escape(j.id)}" data-task-action="${a.action}">${escape(a.label)}</button>`:''}</article>`;
        }).join('')}</div></section>`;
    }
    function render() {
        const today=selectedDate, label=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',weekday:'long'}).format(new Date(today+'T12:00:00+07:00'));
        const daily=jobs.filter(j=>j.from.slice(0,10)<=today&&j.to.slice(0,10)>=today);
        const starts=daily.map(j=>clock(j.from)).sort(), ends=daily.map(j=>clock(j.to)).sort();
        root.innerHTML=`<header class="care-day"><div><strong>${escape(label)}</strong><small>${route==='care-stays'?new Set(pets.map(p=>p.Ma_TC)).size+' thú cưng đang phụ trách':currentShift?'Ca làm '+currentShift.Bat_Dau.slice(0,5)+' – '+currentShift.Ket_Thuc.slice(0,5):starts.length?'Lịch dự kiến '+starts[0]+' – '+ends.at(-1):'Chưa có khung giờ công việc hôm nay'}</small></div><button type="button" data-care-refresh>Làm mới</button></header>`+(route==='care-stays'?
            `<div class="care-scroll"><table class="care-table"><thead><tr><th scope="col">Thú cưng</th><th scope="col">Phòng</th><th scope="col">Bàn giao dự kiến</th><th scope="col">Chăm sóc hôm nay</th><th scope="col">Tiếp theo</th></tr></thead><tbody>${pets.map(p=>`<tr data-care-pet="${escape(p.key)}"><td><button data-pet="${escape(p.key)}" aria-label="Chăm sóc lưu trú: ${escape(p.Ten_TC)}"><strong>${escape(p.Ten_TC)}</strong>${profileText(p.profile)?'<small>'+escape(profileText(p.profile))+'</small>':''}</button></td><td><strong>${escape(p.room.Ma_Phong)}</strong></td><td>${date(p.room.Tra_Phong_Du_Kien)}</td><td>${progress(p)}</td><td><button data-pet-open="${escape(p.key)}" class="care-next" aria-label="Mở chi tiết ${escape(p.Ten_TC)}"><span>${nextTask(p)}</span><span aria-hidden="true">›</span></button></td></tr>`).join('')}</tbody></table>${pets.length?'':'<p class="care-empty">Không có thú cưng đang lưu trú được phân công.</p>'}</div>`:
            `<div class="care-columns"><span>Thời gian dự kiến</span><span>Công việc</span><span>Trạng thái</span></div><div class="care-scroll care-timeline">${daily.map(j=>{const [key]=state(j.status,j.bookingStatus),profile=j.detail.Ho_So_Thu_Cung?.find(p=>p.Ma_TC===j.line.Ma_TC);return `<div class="care-slot ${key}" data-slot="${escape(j.id)}"><time>${clock(j.from)+' – '+clock(j.to)}</time><span class="care-axis"></span><button class="care-task ${key}" data-job="${escape(j.id)}"><span><strong>${escape(j.title)}</strong><small>${escape([j.kind==='stay'?'Phòng '+j.line.Ma_Phong:'',profileText(profile),j.booking].filter(Boolean).join(' · '))}</small></span>${badge(j.status,j.bookingStatus)}</button></div>`;}).join('')}${daily.length?'':'<p class="care-empty">Không có công việc được phân công hôm nay.</p>'}<div class="care-now" hidden><time></time><i></i></div></div>`);
        const controls=document.createElement('label');controls.textContent='Ngày làm việc ';
        const input=document.createElement('input');input.type='date';input.value=selectedDate;input.setAttribute('aria-label','Ngày làm việc');
        input.onchange=()=>{if(!input.value||loading){input.value=selectedDate;return;}selectedDate=input.value;const u=new URL(location.href);u.searchParams.set('ngay',selectedDate);history.replaceState({},'',u);void load();};
        controls.append(input);root.querySelector('.care-day').insertBefore(controls,root.querySelector('[data-care-refresh]'));
        updateMarker();
    }
    function updateMarker() {
        const marker=root.querySelector('.care-now');if(!marker)return;
        marker.hidden=true;
        if(selectedDate!==localDate())return;
        const now=Date.now()+offset;
        const slots=[...root.querySelectorAll('[data-slot]')].map(slot=>({slot,job:jobs.find(j=>j.id===slot.dataset.slot)}));
        if(!slots.length)return;
        // Every start label is an anchor. Interpolate between adjacent starts even
        // when services overlap; using their end times would move the marker backwards.
        const timeline=marker.parentElement;
        timeline.querySelector('.care-time-boundary')?.remove();
        const anchors=slots.map(({slot,job})=>({time:instant(job.from),y:slot.offsetTop+25}));
        const last=slots.at(-1),end=Math.max(...slots.map(({job})=>instant(job.to)));
        anchors.push({time:end,y:last.slot.offsetTop+last.slot.offsetHeight});
        if(now<anchors[0].time||now>end){
            const boundary=document.createElement('div');boundary.className='care-time-boundary';boundary.setAttribute('aria-hidden','true');
            if(now<anchors[0].time)timeline.prepend(boundary);else timeline.insertBefore(boundary,marker);
            marker.style.top=(boundary.offsetTop+22)+'px';
        }else{
            const right=anchors.findIndex(p=>p.time>now),left=right<0?anchors.at(-1):anchors[Math.max(0,right-1)],next=right<0?left:anchors[right];
            const top=left.y+(next.y-left.y)*(next.time===left.time?0:(now-left.time)/(next.time-left.time));
            marker.style.top=top+'px';
        }
        marker.querySelector('time').textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'}).format(new Date(now));marker.hidden=false;
    }
    async function load() {
        if(loading||busy)return;loading=true;
        const requestedDate=selectedDate;
        root.setAttribute('aria-busy','true');
        root.querySelectorAll('button,input').forEach(n=>n.disabled=true);
        if(!collection.length)root.innerHTML='<p role="status">Đang tải công việc…</p>';
        try {
            if(source.admin.preview){root.innerHTML='<p>Đăng nhập để xem công việc được phân công.</p>';return;}
            const rows=[],today=requestedDate;
            const schedule = (await api('ca-lam',{ngay:today})).data;
            currentShift = schedule.find(row => row.Ngay === today);
            for(let page=1;page<=1000;page++){
                const data=(await api('danh-sach',{page:String(page),page_size:'100',ngay:'dich-vu',tu_ngay:today,den_ngay:today})).data;rows.push(...data.items);
                if(page>=(data.pagination?.total_pages||1))break;
                if(page===1000)throw Error('Danh sách vượt giới hạn tải.');
            }
            const next=[];
            // Bound detail requests; PHP session requests are serialized by the existing API.
            for(const row of rows)next.push((await api('chi-tiet',{id:row.Ma_DL})).data);
            if(requestedDate!==selectedDate)return;
            collection=next;
            if(next[0]?.Gio_Server)offset=instant(next[0].Gio_Server)-Date.now();
            derive();render();
        }catch(e){collection=[];jobs=[];pets=[];root.innerHTML=`<p role="alert">${escape(e.message)}</p><button data-care-refresh>Thử lại</button>`;}
        finally{loading=false;root.removeAttribute('aria-busy');root.querySelectorAll('button,input').forEach(n=>n.disabled=false);if(requestedDate!==selectedDate)void load();}
    }
    function show(job,pet) {
        if(loading||busy||(!job&&!pet))return;
        if(drawer){
            const same=job ? selected.job?.id===job.id : selected.pet?.key===pet.key;
            drawer.close();drawer=null;selected=null;
            if(same)return;
        }
        selected={job,pet};
        const d=job?.detail||pet.detail,r=job?.line||pet.room;
        const profile=pet?.profile||d.Ho_So_Thu_Cung?.find(p=>p.Ma_TC===r.Ma_TC);
        const pc=job?.kind==='stay'?r:job&&d.Phan_Cong.find(p=>p.Ma_CT_DV===r.Ma_CT_DV);
        const saved=job&&savedNote(job,pc);
        const content=`<h3>${escape(job?.line.Ten_TC||pet.Ten_TC)}</h3>${job?`<p class="care-service-name">${escape(r.Ten_DV)}</p>`:''}${profileText(profile)?'<p class="care-muted care-profile">'+escape(profileText(profile))+'</p>':''}${job?badge(r.Trang_Thai,d.Dat_Lich.Trang_Thai):''}${facts(job?[
            ['Mã lịch hẹn',job.booking],['Phòng',job.kind==='stay'&&(r.Ten_Phong||r.Ma_Phong)],
            ['Thời gian dự kiến',`${taskTime(r.Bat_Dau_Du_Kien)} – ${taskTime(r.Ket_Thuc_Du_Kien)}`],
            ['Bắt đầu thực tế',pc?.Bat_Dau_Thuc_Te&&taskTime(pc.Bat_Dau_Thuc_Te)],['Hoàn thành thực tế',pc?.Ket_Thuc_Thuc_Te&&taskTime(pc.Ket_Thuc_Thuc_Te)]
        ]:[['Phòng',r.Ten_Phong||r.Ma_Phong],['Bàn giao dự kiến',date(r.Tra_Phong_Du_Kien)]])}${note(profile?.Ghi_Chu_Suc_Khoe)?'<section class="care-section"><h4>Hướng dẫn chăm sóc</h4><p>'+escape(note(profile.Ghi_Chu_Suc_Khoe))+'</p></section>':''}${note(d.Dat_Lich.Ghi_Chu)?'<section class="care-section"><h4>Ghi chú</h4><p>'+escape(note(d.Dat_Lich.Ghi_Chu))+'</p></section>':''}`;
        drawer=document.createElement('dialog');drawer.className='desktop-drawer care-drawer';
        drawer.setAttribute('aria-label',pet?'Chăm sóc lưu trú':'Chi tiết công việc');
        drawer.innerHTML='<header><h2>'+escape(drawer.getAttribute('aria-label'))+'</h2><button type="button" class="desktop-icon-button" aria-label="Đóng">×</button></header><div class="desktop-drawer-body ct-content">'+content+'</div><footer class="care-drawer-footer"><p data-care-feedback role="status"></p><p data-care-error role="alert"></p><div class="business-form-actions"></div></footer>';
        root.parentElement.append(drawer);const openedDrawer=drawer;drawer.querySelector('header button').onclick=()=>{if(!busy)openedDrawer.close();};drawer.addEventListener('close',()=>openedDrawer.remove(),{once:true});drawer.showModal();
        const body=drawer.querySelector('.ct-content');
        if(job){
            if(saved)body.insertAdjacentHTML('beforeend',`<section class="care-section"><h4>Ghi chú công việc</h4><p class="care-task-note">${escapeHtml(saved)}</p></section>`);
            body.insertAdjacentHTML('beforeend','<div data-job-note-region></div>');
            updateJobAction();
        }else{
            const logs=d.Nhat_Ky.filter(n=>n.Ma_CT_DP===r.Ma_CT_DP&&n.Ma_TC===pet.Ma_TC&&n.Thoi_Diem.slice(0,10)===selectedDate);
            body.insertAdjacentHTML('beforeend',taskList(pet)+`<details class="care-section" data-care-journal-region><summary>Nhật ký chăm sóc · ${logs.length}</summary>${logs.map(n=>`<article class="care-log"><time>${clock(n.Thoi_Diem)}</time><strong>${escape(n.Loai_Hoat_Dong)}</strong><p>${escape(note(n.Noi_Dung))}</p></article>`).join('')||'<p>Chưa có nhật ký trong ngày.</p>'}</details>`);
            if(selectedDate===localDate()&&d.Dat_Lich.Trang_Thai==='Đang Thực Hiện'&&r.Nhan_Phong_Thuc_Te&&!r.Tra_Phong_Thuc_Te){
                body.querySelector('[data-care-journal-region]').insertAdjacentHTML('beforeend',`<form id="care-journal"><label>Hoạt động<select name="loai_hoat_dong">${['Ăn Uống','Vệ Sinh','Vận Động','Nghỉ Ngơi','Sức Khỏe','Khác'].map(v=>`<option>${v}</option>`).join('')}</select></label><label>Nội dung<textarea name="noi_dung" required maxlength="2000"></textarea></label></form>`);
                drawer.querySelector('.business-form-actions').innerHTML='<button class="desktop-button desktop-primary-button" type="submit" form="care-journal">Lưu nhật ký</button>';
                const journal=body.querySelector('[data-care-journal-region]'),save=drawer.querySelector('[form="care-journal"]');
                save.hidden=!journal.open;journal.addEventListener('toggle',()=>{save.hidden=!journal.open;});
                body.querySelector('form').onsubmit=e=>{e.preventDefault();void mutate('ghi-nhat-ky',{ma_dl:d.Dat_Lich.Ma_DL,ma_ct:r.Ma_CT_DP,ma_tc:pet.Ma_TC,...Object.fromEntries(new FormData(e.target))});};
            }
        }
        drawer.oncancel=e=>{if(busy)e.preventDefault();};
        drawer.onclose=()=>{if(drawer===openedDrawer){drawer=null;selected=null;}};
    }
    function stayAction(job) {
        const v=job.line,r=job.detail.Phong.find(r=>r.Ma_CT_DP===v.Ma_CT_DP),pc=job.detail.Phan_Cong_Luu_Tru.find(p=>p.Ma_CT_DP===v.Ma_CT_DP);
        if(job.status==='Hoàn Thành')return {reason:'Công việc đã hoàn thành.'};
        if(job.status==='Đã Hủy')return {reason:'Công việc đã hủy.'};
        if(!pc||Number(pc.Can_Phan_Cong_Lai)||pc.Ma_NV_Thuc_Hien!==source.admin.employeeId)return {reason:'Phân công không còn hợp lệ. Cần kiểm tra lại với lễ tân.'};
        if(job.from.slice(0,10)!==localDate())return {reason:'Chỉ thực hiện trong ngày được giao.'};
        if(job.bookingStatus!=='Đang Thực Hiện'||r?.Trang_Thai!=='Đang Lưu Trú'||!r.Nhan_Phong_Thuc_Te||r.Tra_Phong_Thuc_Te)return {reason:'Thú cưng chưa tiếp nhận hoặc đã kết thúc lưu trú.'};
        if(job.status==='Đang Thực Hiện')return v.Ma_NV_Bat_Dau===source.admin.employeeId?{action:'xac-nhan-nhiem-vu-luu-tru',label:'Hoàn thành công việc'}:{reason:'Người bắt đầu nhiệm vụ khác người đang phụ trách. Cần kiểm tra lại.'};
        return job.status==='Chưa Thực Hiện'?{action:'bat-dau-nhiem-vu-luu-tru',label:'Bắt đầu'}:{reason:'Trạng thái nhiệm vụ không hợp lệ.'};
    }
    function jobAction(job) {
        if(job.kind==='stay')return stayAction(job);
        const pc=job.detail.Phan_Cong.find(p=>p.Ma_CT_DV===job.id),now=Date.now()+offset;
        if(job.status==='Đã Hủy')return {reason:'Công việc đã hủy.'};
        if(job.status==='Hoàn Thành')return {reason:'Công việc đã hoàn thành.'};
        if(!pc||!source.admin.employeeId||pc.Ma_NV_Thuc_Hien!==source.admin.employeeId||Number(pc.Can_Phan_Cong_Lai))return {reason:'Phân công không còn hợp lệ. Cần kiểm tra lại với lễ tân.'};
        if(job.bookingStatus!=='Đang Thực Hiện')return {reason:'Thú cưng chưa được tiếp nhận. Cần lễ tân tiếp nhận trước khi thực hiện.'};
        if(job.status==='Đang Thực Hiện')return pc.Trang_Thai==='Đang Thực Hiện'&&pc.Bat_Dau_Thuc_Te&&now>=instant(pc.Bat_Dau_Thuc_Te)?{action:'hoan-thanh-grooming',label:'Hoàn thành công việc'}:{reason:'Chưa có thời gian bắt đầu thực tế hợp lệ. Cần kiểm tra lại.'};
        if(job.status!=='Đã Giữ Chỗ'||pc.Trang_Thai!=='Đã Phân Công')return {reason:'Trạng thái công việc chưa cho phép bắt đầu.'};
        if(now<instant(job.from))return {reason:'Chưa đến giờ thực hiện dự kiến.'};
        if(now>=instant(job.to))return {reason:'Đã quá khung giờ dự kiến. Cần lễ tân điều chỉnh lịch.'};
        if(collection.some(d=>d.Phan_Cong.some(p=>p.Ma_NV_Thuc_Hien===pc.Ma_NV_Thuc_Hien&&p.Ma_CT_DV!==job.id&&p.Trang_Thai==='Đang Thực Hiện')))return {reason:'Bạn đang thực hiện một công việc khác.'};
        return {action:'bat-dau-grooming',label:'Bắt đầu công việc'};
    }
    function updateJobAction() {
        if(!drawer||!selected?.job||busy||drawer.dataset.uncertain)return;
        const {action,label,reason}=jobAction(selected.job),actions=drawer.querySelector('.business-form-actions');
        drawer.querySelector('[data-care-feedback]').textContent=reason||'';
        const noteRegion = drawer.querySelector('[data-job-note-region]');
        if(completion(action) && !noteRegion.firstElementChild)noteRegion.innerHTML=taskNote();
        noteRegion.hidden=!completion(action);
        if(actions.querySelector('button')?.dataset.careAction!==action)actions.innerHTML=action?`<button type="button" class="desktop-button desktop-primary-button" data-care-action="${action}">${label}</button>`:'';
    }
    async function mutate(action,body){
        if(busy||loading||!drawer||drawer.dataset.uncertain)return;busy=true;const dialog=drawer;
        dialog.querySelector('[data-care-error]').textContent='';
        dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
        dialog.querySelector('.ct-content').inert=true;
        try{
            const response=(await api(action,{},body)).data;
            // The write response is the committed server projection, including actual timestamps.
            const index=collection.findIndex(d=>d.Dat_Lich.Ma_DL===response.Dat_Lich.Ma_DL);
            if(index<0)collection.push(response);else collection[index]=response;
            if(response.Gio_Server)offset=instant(response.Gio_Server)-Date.now();
            const previous=selected, scroll=root.querySelector('.care-scroll')?.scrollTop;
            derive();render();
            if(scroll)root.querySelector('.care-scroll').scrollTop=scroll;
            if(action==='ghi-nhat-ky')dialog.close();
            else{
                const next=previous.job&&jobs.find(j=>j.id===previous.job.id);
                const nextPet=previous.pet&&pets.find(p=>p.key===previous.pet.key);
                dialog.close();drawer=null;selected=null;busy=false;
                if(next||nextPet)show(next,nextPet);
            }
            document.dispatchEvent(new Event('pawnest:service-changed'));
        }
        catch(e){
            const uncertain=(!e.status||e.status>=500)&&!completion(action);
            if(uncertain)dialog.dataset.uncertain='true';
            dialog.querySelector('[data-care-error]').textContent=uncertain?'Chưa xác định kết quả lưu. Đóng và làm mới để kiểm tra lại.':
                e.status>=400&&e.status<500?e.message:'Chưa xác định kết quả lưu. Bạn có thể thử lại.';
        }
        finally{busy=false;dialog.querySelector('.ct-content').inert=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=!!dialog.dataset.uncertain&&(b.type==='submit'||b.hasAttribute('data-care-action')||b.hasAttribute('data-task-action')));updateJobAction();}
    }
    root.parentElement.addEventListener('click',e=>{
        const b=e.target.closest('button');
        if(!b){
            const petKey=e.target.closest('[data-care-pet]')?.dataset.carePet;
            const jobId=e.target.closest('[data-slot]')?.dataset.slot;
            if(petKey||jobId)show(jobs.find(j=>j.id===jobId),pets.find(p=>p.key===petKey));
            return;
        }
        if(b.hasAttribute('data-care-refresh'))void load();
        if(b.dataset.job)show(jobs.find(j=>j.id===b.dataset.job));
        const petKey=b.dataset.pet||b.dataset.petOpen;
        if(petKey)show(null,pets.find(p=>p.key===petKey));
        if(b.dataset.careAction&&selected?.job){
            const permitted=jobAction(selected.job);
            if(permitted.action!==b.dataset.careAction){updateJobAction();return;}
            const body={ma_dl:selected.job.booking,[selected.job.kind==='stay'?'ma_nvlt':'ma_ct']:selected.job.id};
            if(completion(permitted.action))body.ghi_chu=drawer.querySelector('[data-task-note]').value;
            void mutate(permitted.action,body);
        }
        if(b.dataset.stayTask){
            const job=jobs.find(j=>j.id===b.dataset.stayTask);
            if(job&&stayAction(job).action===b.dataset.taskAction){
                const body={ma_dl:job.booking,ma_nvlt:job.id};
                if(completion(b.dataset.taskAction))body.ghi_chu=b.closest('[data-stay-item]').querySelector('[data-task-note]').value;
                void mutate(b.dataset.taskAction,body);
            }
        }
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer?.open&&!busy)drawer.close();});
    document.addEventListener('click',e=>{
        const link=e.target.closest('.desktop-nav a');
        if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
        const url=new URL(link.href);
        if(url.origin!==location.origin||!['care-assignments','care-stays'].includes(url.searchParams.get('trang')))return;
        e.preventDefault();url.searchParams.set('ngay',selectedDate);location.assign(url);
    });
    addEventListener('resize',updateMarker);setInterval(()=>{updateMarker();updateJobAction();},15000);void load();
})();
