'use strict';

window.ReceptionRoomMonitor = (() => {
    const mounts=new WeakMap();
    const labels={ready:'Sẵn sàng',occupied:'Đang lưu trú',cleaning:'Cần vệ sinh'};
    const views={diary:'Nhật ký chăm sóc',booking:'Chi tiết lịch đặt',history:'Lịch sử lưu trú'};
    const e=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const zone='Asia/Ho_Chi_Minh';
    const clock=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const date=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'2-digit',month:'2-digit',year:'numeric'});
    const shortDate=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'2-digit',month:'2-digit'});
    const valid=value=>value && Number.isFinite(Date.parse(value));
    const stamp=value=>clock.format(new Date(value))+' · '+shortDate.format(new Date(value));
    const message=text=>'<p class="rm-empty" role="status">'+e(text)+'</p>';
    const collator=new Intl.Collator('vi',{numeric:true});
    const pets=booking=>booking?.pets||[];
    const nameList=list=>list.map(pet=>pet.name).join(', ');
    const latest=entries=>entries.filter(entry=>valid(entry.at)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
    function species(booking) {
        const counts=new Map();
        for(const pet of pets(booking)) {
            const kind=pet.species?.toLocaleLowerCase('vi');
            if(kind)counts.set(kind,(counts.get(kind)||0)+1);
        }
        return [...counts].map(([kind,n])=>n+' '+kind).join(' · ');
    }
    function interval(title,value,warning=false) {
        return '<div><span>'+title+'</span><strong>'+(valid(value)?clock.format(new Date(value)):'—')+'</strong>'
            +(valid(value)?'<small>'+date.format(new Date(value))+'</small>':'')
            +(warning?'<small class="rm-exception">Quá giờ</small>':'')+'</div>';
    }
    function mount(root,{snapshot=null,now=()=>new Date(),loadState='unconnected',onSelectRoom=null,bookingOptions=null}={}) {
        mounts.get(root)?.destroy();
        const controller=new AbortController(),signal=controller.signal;
        const initialFilter=new URLSearchParams(location.search).get('roomState');
        let data=snapshot, state=loadState, selected=null, view=null, listMarkup='', previousPanelMarkup='';
        let filter=Object.hasOwn(labels,initialFilter)||initialFilter==='unknown'?initialFilter:'';
        const listHost=document.createElement('div'), panelHost=document.createElement('div');
        root.replaceChildren(listHost,panelHost);
        const room=()=>data?.rooms.find(row=>row.id===selected);
        const current=row=>row.current?.length===1?row.current[0]:null;
        const next=row=>row.next?.[0];
        const overdue=row=>row.state==='occupied' && row.current?.some(stay=>valid(stay.actualStart)
            && Date.parse(stay.actualStart)<=+now() && valid(stay.expectedEnd) && !stay.endedAt
            && Date.parse(stay.expectedEnd)<+now());
        const status=row=>'<span class="rm-status rm-'+e(row.state)+'">'+e(row.stateLabel||labels[row.state]||'Chưa rõ trạng thái')+'</span>';

        let bookingHost, bookingPanel;
        if(bookingOptions) {
            bookingHost=document.createElement('div');
            bookingHost.id='reception-booking-panel';
            root.after(bookingHost);
            bookingPanel=ReceptionCalendar.mount(bookingHost,{panelOnly:true,loadState:'ready',...bookingOptions,
                onBack(){
                    view=null;
                    bookingPanel.close();
                    render('[data-view="booking"]');
                },
                onClose(){if(view==='booking')close();}
            });
        }

        function mainDetails(row) {
            let body='', links=['history'];
            if(row.state==='occupied') {
                const stay=current(row);
                if(!stay) body=message('Chưa xác định được lượt lưu trú hiện tại.');
                else {
                    const recent=latest(stay.diary||[])[0];
                    const seen=recent && (date.format(new Date(recent.at))===date.format(now())
                        ? clock.format(new Date(recent.at))+' hôm nay' : stamp(recent.at));
                    body=(stay.customer?.name?'<h3 class="rm-customer">'+e(stay.customer.name)+'</h3>':'')
                        +(stay.customer?.phone?'<p class="rm-muted">'+e(stay.customer.phone)+'</p>':'')
                        +'<div class="rm-pets">'+pets(stay).map(pet=>'<div class="rm-pet"><strong>'+e(pet.name)+'</strong><small>'
                            +e([pet.species,pet.breed].filter(Boolean).join(' · '))+'</small></div>').join('')+'</div>'
                        +'<div class="rm-times">'+interval('Đã nhận phòng',stay.actualStart)
                        +interval('Trả phòng dự kiến',stay.expectedEnd,overdue(row))+'</div>'
                        +(stay.staff?.length||seen?'<section class="rm-care"><h3>Nhân viên chăm sóc</h3>'
                            +(stay.staff?.length?'<p>'+e(stay.staff.join(', '))+'</p>':'')
                            +(seen?'<small>Chăm sóc gần nhất · '+e(seen)+'</small>':'')+'</section>':'');
                    links=bookingPanel?['diary','booking','history']:['diary','history'];
                }
            } else if(row.state==='ready') {
                body=next(row)?'<section class="rm-care"><h3>Nhận phòng tiếp theo</h3><p>'+e(stamp(next(row).expectedStart))+'</p></section>'
                    :message('Chưa có lịch đặt');
            } else if(row.state==='cleaning' && row.cleaning) {
                body=(row.cleaning.staff?.length?'<section class="rm-care"><h3>Nhân viên vệ sinh</h3><p>'+e(row.cleaning.staff.join(', '))+'</p></section>':'')
                    +(valid(row.cleaning.planned)?'<section class="rm-care"><h3>Vệ sinh dự kiến</h3><p>'+e(stamp(row.cleaning.planned))+'</p></section>':'');
            }
            return body+'<nav class="rm-navigation" aria-label="Tra cứu phòng">'+links.map(key=>'<button type="button" data-view="'+key+'">'+views[key]+'<span aria-hidden="true">›</span></button>').join('')+'</nav>';
        }
        function subview(row) {
            if(row.errors?.includes(view))return message('Không tải được dữ liệu.');
            if(view==='history'){
                if(!Array.isArray(row.history))return message('Đang tải lịch sử lưu trú…');
                return [...row.history].filter(visit=>valid(visit.actualStart)&&valid(visit.actualEnd)&&Date.parse(visit.actualEnd)<=+now())
                    .sort((a,b)=>Date.parse(b.actualEnd)-Date.parse(a.actualEnd)).map(visit=>'<article class="rm-history"><strong>'
                        +e(visit.pets?nameList(visit.pets):visit.pet?.name)+'</strong>'
                        +(visit.customer?.name?'<p>'+e(visit.customer.name)+'</p>':'')
                        +'<small>'+e(date.format(new Date(visit.actualStart))+' – '+date.format(new Date(visit.actualEnd)))+'</small>'
                        +(visit.status?'<p class="rm-muted">'+e(visit.status)+'</p>':'')+'</article>').join('')||message('Chưa có lịch sử lưu trú.');
            }
            const stay=current(row);
            if(stay?.loading)return message('Đang tải nhật ký chăm sóc…');
            const groups=new Map();
            for(const entry of latest(stay?.diary||[])){
                const pet=pets(stay).find(item=>item.id===entry.petId);
                if(!pet||entry.stayId!==stay.stayId)continue;
                const key=pet.id+'|'+date.format(new Date(entry.at));
                if(!groups.has(key))groups.set(key,{title:pet.name+' · '+date.format(new Date(entry.at)),entries:[]});
                groups.get(key).entries.push(entry);
            }
            return [...groups.values()].map(group=>'<section class="rm-diary"><h3>'+e(group.title)+'</h3>'+group.entries.map(entry=>'<article><strong>'
                +e(clock.format(new Date(entry.at))+' — '+entry.content)+'</strong>'+(entry.note?'<p>'+e(entry.note)+'</p>':'')
                +(entry.staff?'<small>'+e(entry.staff)+'</small>':'')+'</article>').join('')+'</section>').join('')||message('Chưa có nhật ký chăm sóc.');
        }
        function panel(){
            const row=room();if(!row||view==='booking')return '';
            return '<aside id="rm-room-panel" class="rm-panel" aria-label="Chi tiết phòng '+e(row.name)+'"><header>'
                +(view?'<button type="button" data-back aria-label="Quay lại chi tiết phòng">←</button>':'')
                +'<div><h2>'+e(view?views[view]:row.name)+'</h2><p>'+e(view?row.name:data.types.find(type=>type.id===row.typeId)?.name)+'</p>'
                +(view?'':status(row))+'</div><button type="button" data-close aria-label="Đóng chi tiết phòng">×</button></header>'
                +'<div class="rm-panel-content">'+(view?subview(row):mainDetails(row))+'</div></aside>';
        }
        function card(row) {
            const stay=current(row), nextStay=next(row), count=species(stay);
            return '<button type="button" class="rm-tile" data-room="'+e(row.id)+'" aria-pressed="'+(selected===row.id)+'"><strong>'+e(row.name)+'</strong>'+status(row)
                +(row.state==='occupied'&&count?'<small>'+e(count)+'</small>':'')
                +(overdue(row)?'<small class="rm-exception">Quá giờ</small>'
                    :row.state==='occupied'&&valid(stay?.expectedEnd)?'<small>'+e(stamp(stay.expectedEnd))+'</small>'
                    :row.state==='ready'&&valid(nextStay?.expectedStart)?'<small>'+e(stamp(nextStay.expectedStart))+'</small>':'')+'</button>';
        }
        function groups() {
            const rooms=data.rooms.filter(row=>!filter||row.state===filter);
            return data.types.map(type=>{
                const list=rooms.filter(row=>row.typeId===type.id).sort((a,b)=>collator.compare(a.name,b.name));
                return list.length?'<section class="rm-group"><h3>'+e(type.name)+' <small>· '
                    +data.rooms.filter(row=>row.typeId===type.id).length+' phòng</small></h3><div class="rm-grid">'+list.map(card).join('')+'</div></section>':'';
            }).join('')||message('Không có phòng phù hợp.');
        }
        function render(focus=null){
            const active=document.activeElement;
            if(!focus && root.contains(active)) {
                for(const attr of ['data-room','data-filter','data-view','data-back','data-close']) if(active.hasAttribute(attr)){
                    focus='['+attr+'="'+CSS.escape(active.getAttribute(attr))+'"]';break;
                }
            }
            const panelTop=root.querySelector('.rm-panel-content')?.scrollTop||0;
            const container=root.closest('#staff-main'), top=container?.scrollTop;
            const markup='<div class="rm-counts" aria-label="Trạng thái phòng">'+Object.entries(labels).map(([key,label])=>
                '<button type="button" data-filter="'+key+'" aria-pressed="'+(filter===key)+'"><span>'+label+'</span><div><strong>'
                +(data?data.rooms.filter(row=>row.state===key).length:'—')+'</strong><small>/ '+(data?data.rooms.length:'—')+' phòng</small></div></button>').join('')
                +'</div><header class="rm-toolbar"><h2>Danh sách phòng</h2></header>'
                +(state==='loading'?message('Đang tải phòng lưu trú…'):state==='error'?message('Không tải được phòng lưu trú.')
                    :data?groups():message('Chưa có dữ liệu phòng.'));
            if(markup!==listMarkup){listHost.innerHTML=markup;listMarkup=markup;}
            const panelMarkup=panel();
            if(panelMarkup!==previousPanelMarkup){
                const previous=panelHost.firstElementChild;
                if(previous&&panelMarkup){
                    const template=document.createElement('template');template.innerHTML=panelMarkup;
                    const next=template.content.firstElementChild;
                    previous.setAttribute('aria-label',next.getAttribute('aria-label'));
                    previous.replaceChildren(...next.children);
                }else panelHost.innerHTML=panelMarkup;
                previousPanelMarkup=panelMarkup;
            }
            root.setAttribute('aria-busy',String(state==='loading'));
            if(container)container.scrollTop=top;
            const section=root.querySelector('.rm-panel-content');if(section)section.scrollTop=panelTop;
            if(focus)root.querySelector(focus)?.focus({preventScroll:true});
        }
        function close(){
            const id=selected, hadBooking=view==='booking';
            selected=null;view=null;
            if(hadBooking)bookingPanel.close();
            render(id?'[data-room="'+CSS.escape(id)+'"]':null);
        }
        root.addEventListener('click',event=>{
            const button=event.target.closest('button');if(!button)return;
            if(button.dataset.filter){
                filter=filter===button.dataset.filter?'':button.dataset.filter;
                if(selected&&filter&&room()?.state!==filter)close();
                render('[data-filter="'+button.dataset.filter+'"]');
            } else if(button.dataset.room){
                if(selected===button.dataset.room){close();return;}
                if(view==='booking'){view=null;bookingPanel.close();}
                selected=button.dataset.room;view=null;render('[data-close]');
                if(onSelectRoom)void onSelectRoom(selected);
            } else if(button.hasAttribute('data-close')) close();
            else if(button.dataset.view==='booking'&&bookingPanel){
                const stay=current(room());if(!stay)return;
                view='booking';render();bookingPanel.openBooking(stay.id);
            } else if(button.dataset.view){
                view=button.dataset.view;render('[data-back]');
            } else if(button.hasAttribute('data-back')){
                const previous=view;view=null;render('[data-view="'+previous+'"]');
            }
        },{signal});
        document.addEventListener('keydown',event=>{
            if(event.key==='Escape'&&selected&&view!=='booking'&&!document.querySelector('.desktop-app dialog[open]'))close();
        },{signal});
        render();
        const timer=setInterval(()=>{if(data)render();},60000);
        const api={update(value,{state:nextState='ready'}={}){data=value;state=nextState;if(selected&&!room())close();else render();},
            destroy(){clearInterval(timer);controller.abort();bookingPanel?.destroy();bookingHost?.remove();root.replaceChildren();mounts.delete(root);}};
        mounts.set(root,api);return api;
    }
    return {mount};
})();
