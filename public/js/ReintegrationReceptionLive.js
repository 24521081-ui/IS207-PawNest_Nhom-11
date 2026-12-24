'use strict';
// Adapter for BE/minhforFE service-lifecycle contract. Uses P.api and the real session.
window.ReceptionLive = (() => {
    const zone='Asia/Ho_Chi_Minh';
    const clock=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const day=value=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
    function instant(value){
        if(!value)return null;
        const text=String(value),local=/^\d{4}-\d\d-\d\d[ T]\d\d:\d\d(?::\d\d(?:\.\d{1,6})?)?$/.test(text);
        if(!local&&!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,6})?)?(?:Z|[+-]\d\d:\d\d)$/.test(text))return null;
        const offset=local?text.replace(' ','T')+(text.length===16?':00':'')+'+07:00':text;
        return Number.isFinite(Date.parse(offset))?offset:null;
    }
    const kind=row=>({spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Kết hợp'}[row.Hinh_Thuc] || 'Dịch vụ');
    const received=row=>['Đang Thực Hiện','Hoàn Thành'].includes(row.Trang_Thai);
    const cancelled=row=>['Đã Hủy','Từ Chối'].includes(row.Trang_Thai);
    const bool=value=>value===true||value===1||value==='1';
    const pet=(row,profiles=[])=>{const profile=profiles.find(p=>p.Ma_TC===row.Ma_TC);return {id:row.Ma_TC,name:row.Ten_TC,species:row.Loai,breed:profile?.Giong};};
    async function readService(action, query = {}) {
        return (await P.api(source.reception.serviceApi+'?'+new URLSearchParams({action,...query}))).data;
    }
    async function loadDetail(id) {
        const path=source.reception.serviceApi+'?'+new URLSearchParams({action:'chi-tiet',id});
        const detail=(await P.api(path,{signal:AbortSignal.timeout(15000)})).data;
        if (detail?.Dat_Lich?.Ma_DL !== id || detail.Dat_Lich.Ma_CN !== source.reception.branchCode) {
            throw Error('Chi tiết lịch đặt không đúng phạm vi.');
        }
        return detail;
    }
    async function writeAction(action,id,fields = {}) {
        const messages={'huy-lich':'Đã hủy lịch hẹn.','check-in':'Đã tiếp nhận.','xac-nhan-lich':'Đã xác nhận lịch.','ban-giao':'Đã bàn giao.'};
        if (!Object.hasOwn(messages,action)) throw Error('Thao tác không được hỗ trợ.');
        await P.api(source.reception.serviceApi+'?'+new URLSearchParams({action}),{method:'POST',body:{ma_dl:id,...fields}});
        return messages[action];
    }
    const groomingOptions=(id,day)=>readService('khung-gio-doi-grooming',{ma_dl:id,ngay:day});
    async function rescheduleGrooming(id,slot,requestId,currentTime) {
        return (await P.api(source.reception.serviceApi+'?action=doi-gio-grooming',
            {method:'POST',body:{ma_dl:id,bat_dau:slot,ma_yeu_cau:requestId,gio_hen_hien_tai:currentTime}})).data;
    }
    function detailBooking(detail, fallback) {
        const {Dat_Lich: header} = detail;
        const services=detail.Chi_Tiet.filter(line=>line.Trang_Thai!=='Đã Hủy');
        const rooms=detail.Phong.filter(line=>line.Trang_Thai!=='Đã Hủy');
        const petIds=new Set([...services.map(line=>line.Ma_TC),...rooms.flatMap(room=>room.Thu_Cung.map(pet=>pet.Ma_TC))]);
        const row = {
            ...header,
            Gio_Giao: detail.Gio_Giao,
            Gio_Tiep_Nhan_Thuc_Te: detail.Tiep_Nhan?.Thoi_Diem,
            Gio_Ban_Giao_Thuc_Te: detail.Ban_Giao?.Thoi_Diem,
            Gio_Nhan: detail.Gio_Nhan,
            Su_Kien_Le_Tan: detail.Su_Kien_Le_Tan,
            Khach_Hang: detail.Khach_Hang ?? fallback?.Khach_Hang,
            Thu_Cung: (detail.Ho_So_Thu_Cung ?? fallback?.Thu_Cung ?? []).filter(pet=>petIds.has(pet.Ma_TC)),
            Hinh_Thuc: rooms.length ? (services.length ? 'ket-hop' : 'luu-tru') : 'spa',
            Da_Xong: [...services,...rooms].every(line=>['Hoàn Thành','Đã Hủy'].includes(line.Trang_Thai)),
            Dang_Grooming: services.some(line=>line.Trang_Thai==='Đang Thực Hiện'),
            Dang_Luu_Tru: rooms.some(line=>line.Trang_Thai==='Đang Lưu Trú'),
            Hoa_Don: detail.Hoa_Don,
            Chi_Phi: detail.Chi_Phi,
            Da_Coc: (detail.Thanh_Toan ?? []).filter(payment=>payment.Loai_GD==='Đặt Cọc' && payment.Trang_Thai==='Thành Công')
                .reduce((total,payment)=>total+Number(payment.So_Tien),0),
            Trang_Thai_Giu: detail.Trang_Thai_Giu,
            Han_Grooming: services.filter(line=>['Đã Giữ Chỗ','Đang Thực Hiện'].includes(line.Trang_Thai)).map(line=>line.Ket_Thuc_Du_Kien).filter(Boolean).sort()[0],
            Han_Tra_Phong: rooms.filter(line=>line.Trang_Thai==='Đang Lưu Trú'&&!line.Tra_Phong_Thuc_Te).map(line=>line.Tra_Phong_Du_Kien).filter(Boolean).sort()[0],
        };
        const booking = calendarModel(header.Ma_CN,[row],new Map([[header.Ma_DL,detail]]),true).bookings[0];
        return booking;
    }
    function calendarModel(branch,rows,details,allowUnscheduled=false){
        const bookings=[];let unscheduled=0;
        for(const row of rows){
            const appointments=(row.Su_Kien_Le_Tan||[]).map(event=>({
                id:event.Ma_Su_Kien,type:event.Loai,at:instant(event.Du_Kien),actualAt:instant(event.Thuc_Te),
            }));
            const receiveAt=appointments.find(event=>event.type==='receive')?.at;
            const handoverAt=appointments.find(event=>event.type==='handover')?.at;
            if(cancelled(row)&&!allowUnscheduled)continue;
            if(!receiveAt||!handoverAt){unscheduled++;if(!allowUnscheduled)continue;}
            const detail=details.get(row.Ma_DL),profiles=detail?.Ho_So_Thu_Cung || [];
            bookings.push({id:row.Ma_DL,branch:row.Ma_CN,kind:kind(row),status:cancelled(row)?'cancelled':row.Trang_Thai,statusLabel:row.Trang_Thai,stage:P.bookingStage(row),
                customer:{name:row.Khach_Hang?.Ho_Ten,phone:row.Khach_Hang?.SDT},receiveAt,handoverAt,appointments,
                groomingDue:instant(row.Han_Grooming),roomDue:instant(row.Han_Tra_Phong),
                received:received(row),handedOver:row.Trang_Thai==='Hoàn Thành',deposit:row.Da_Coc,
                rescheduleFees:detail?.Phi_Doi_Gio_Grooming,
                receivedAt:appointments.find(event=>event.type==='receive')?.actualAt,handedOverAt:appointments.find(event=>event.type==='handover')?.actualAt,
                unread:!received(row)&&!cancelled(row),
                groomingAt:instant((detail?.Chi_Tiet || []).filter(line=>line.Trang_Thai==='Đã Giữ Chỗ')
                    .map(line=>line.Bat_Dau_Du_Kien).filter(Boolean).sort()[0]),
                readyForHandover:window.DesktopApp?.readyForHandover(row),
                active:bool(row.Dang_Grooming)||bool(row.Dang_Luu_Tru),
                servingGroups:detail&&window.DesktopApp?DesktopApp.servingPets([detail]).map(p=>p.group):[],
                canConfirm:row.Trang_Thai==='Chờ Duyệt'&&row.Trang_Thai_Giu==='DA_DAT_COC',canCheckIn:row.Trang_Thai==='Đã Xác Nhận'&&!row.Gio_Tiep_Nhan_Thuc_Te,
                pets:(row.Thu_Cung || []).map(p=>{
                    const grooming=detail?.Chi_Tiet?.filter(s=>s.Ma_TC===p.Ma_TC&&s.Trang_Thai!=='Đã Hủy') || [];
                    const rooms=detail?.Phong?.filter(r=>r.Trang_Thai!=='Đã Hủy'&&r.Thu_Cung?.some(x=>x.Ma_TC===p.Ma_TC)) || [];
                    const staff=[...(detail?.Phan_Cong || []).filter(pc=>grooming.some(s=>s.Ma_CT_DV===pc.Ma_CT_DV)),...(detail?.Phan_Cong_Luu_Tru || []).filter(pc=>rooms.some(r=>r.Ma_CT_DP===pc.Ma_CT_DP))];
                    const starts=grooming.map(line=>instant(line.Bat_Dau_Du_Kien)).filter(Boolean).sort();
                    const ends=grooming.map(line=>instant(line.Ket_Thuc_Du_Kien)).filter(Boolean).sort();
                    const time=starts.length && ends.length ? clock.format(new Date(starts[0]))+'–'+clock.format(new Date(ends.at(-1))) : '';
                    return {...pet(p,profiles),time,service:detail?[...grooming.map(s=>s.Ten_DV),...rooms.map(r=>r.Ten_Loai_Phong)].join(' · '):kind(row),room:rooms.map(r=>r.Ten_Phong).join(', '),employeeName:detail?[...new Set(staff.map(s=>s.Ho_Ten).filter(Boolean))].join(', '):'Đang tải phân công…',completed:detail?[...grooming,...rooms].every(s=>s.Trang_Thai==='Hoàn Thành'):bool(row.Da_Xong)};
                })});
        }
        return {branch,bookings,unscheduled};
    }
    function roomModel(branch,physical,details,failures){
        const types=[...new Map(physical.map(r=>[r.Ma_Loai_Phong,{id:r.Ma_Loai_Phong,name:r.Ten_Loai_Phong}])).values()];
        const now=Date.now();
        const rooms=physical.map(r=>{
            const current=[],next=[],history=[];
            let historyReady=true,historyError=false,diaryError=false;
            for(const visit of r.Lich||[]){
                const detail=details.get(visit.Ma_DL);
                const stay=detail?.Phong.find(line=>line.Ma_CT_DP===visit.Ma_CT_DP);
                const actualStart=instant(visit.Nhan_Phong_Thuc_Te), endedAt=instant(visit.Tra_Phong_Thuc_Te);
                const b={id:visit.Ma_DL,stayId:visit.Ma_CT_DP,branch,actualStart,endedAt,
                    expectedStart:instant(visit.Nhan_Phong_Du_Kien),expectedEnd:instant(visit.Tra_Phong_Du_Kien),
                    customer:{name:detail?.Khach_Hang?.Ho_Ten,phone:detail?.Khach_Hang?.SDT},
                    pets:(stay?.Thu_Cung||[]).map(item=>pet(item,detail.Ho_So_Thu_Cung)),
                    staff:(detail?.Phan_Cong_Luu_Tru||[]).filter(pc=>pc.Ma_CT_DP===visit.Ma_CT_DP).map(pc=>pc.Ho_Ten),
                    diary:(detail?.Nhat_Ky||[]).filter(j=>j.Ma_CT_DP===visit.Ma_CT_DP).map(j=>({
                        stayId:j.Ma_CT_DP,petId:j.Ma_TC,at:instant(j.Thoi_Diem),content:j.Loai_Hoat_Dong,note:j.Noi_Dung,staff:j.Ho_Ten_Nhan_Vien,
                    }))};
                if(visit.Trang_Thai==='Đang Lưu Trú'&&actualStart&&!endedAt) {
                    b.loading=!stay&&!failures.has(visit.Ma_DL);
                    diaryError ||= failures.has(visit.Ma_DL);
                    current.push(b);
                }
                else if(visit.Trang_Thai==='Đã Giữ Chỗ'&&Date.parse(b.expectedStart)>=now) next.push(b);
                else if(visit.Trang_Thai==='Hoàn Thành'&&actualStart&&endedAt) {
                    if(!stay) historyReady=false;
                    else history.push({...b,actualEnd:endedAt,status:visit.Trang_Thai});
                    historyError ||= failures.has(visit.Ma_DL);
                }
            }
            next.sort((a,b)=>Date.parse(a.expectedStart)-Date.parse(b.expectedStart));
            const state=current.length?'occupied':r.Trang_Thai==='Đang Vệ Sinh'?'cleaning':r.Trang_Thai==='Sẵn Sàng'?'ready':'unknown';
            const cleaning=r.Ve_Sinh && {staff:r.Ve_Sinh.Ho_Ten?[r.Ve_Sinh.Ho_Ten]:[],planned:instant(r.Ve_Sinh.Bat_Dau_Du_Kien)};
            return {id:r.Ma_Phong,name:r.Ten_Phong,typeId:r.Ma_Loai_Phong,branch,state,current,next,cleaning,
                stateLabel:state==='unknown'?r.Trang_Thai:null,history:historyReady?history:undefined,
                errors:[...(historyError?['history']:[]),...(diaryError?['diary']:[])]};
        });
        return {branch,types,rooms};
    }

    async function start(){
        if(typeof source==='undefined'||source.role!=='VT02'||!source.reception?.serviceApi)return;
        const calendar=document.getElementById('reception-calendar'),rooms=document.getElementById('reception-rooms');
        if(!calendar&&!rooms)return;
        if(rooms&&source.admin?.preview)return;
        const branch=source.reception.branchCode;
        const serving=calendar&&new URLSearchParams(location.search).get('serving')==='1';
        let rows=[],physical=[],details=new Map(),pending=new Map(),failures=new Set(),epoch=0,selectedRoom=null,selectedBooking=null;
        const host=calendar || rooms,status=document.createElement('div');
        status.className='reception-live-status';status.setAttribute('role','status');host.before(status);
        const read=readService;
        let range={};
        const scope=list=>{if(list.some(r=>r.Ma_CN!==branch))throw Error('Dữ liệu nằm ngoài chi nhánh đăng nhập.');return list;};
        const ensureDetail=(id,version=epoch)=>{
            if(details.has(id))return Promise.resolve(details.get(id));
            if(pending.has(id))return pending.get(id);
            const promise=loadDetail(id).then(result=>{
                if(version!==epoch)return null;
                details.set(id,result);failures.delete(id);return result;
            }).catch(error=>{if(version===epoch)failures.add(id);throw error;}).finally(()=>{if(version===epoch)pending.delete(id);});
            pending.set(id,promise);return promise;
        };
        const selectBooking=async id=>{
            selectedBooking=id;
            const detail=await ensureDetail(id);
            if(!detail)throw Error('Phạm vi lịch đã thay đổi.');
            return detailBooking(detail, rows.find(row=>row.Ma_DL===id));
        };
        const selectRoom=async id=>{
            selectedRoom=id;
            const visits=physical.find(r=>r.Ma_Phong===id)?.Lich||[];
            const ids=[...new Set(visits.filter(visit=>visit.Trang_Thai==='Đang Lưu Trú'
                || visit.Trang_Thai==='Hoàn Thành'&&visit.Tra_Phong_Thuc_Te).map(visit=>visit.Ma_DL))];
            for(let i=0;i<ids.length&&selectedRoom===id;i+=4)await Promise.allSettled(ids.slice(i,i+4).map(bookingId=>ensureDetail(bookingId)));
            if(selectedRoom===id)render();
        };
        const action=async(name,id,fields)=>{
            try {
                const message=await writeAction(name,id,fields);
                await refresh();
                return message;
            } catch(error) {
                if(error.status===409){await refresh();if(selectedBooking===id)calendarView?.openBooking(id);}
                throw error;
            }
        };
        const calendarView=calendar?ReceptionCalendar.mount(calendar,{
            loadState:'loading',onAction:action,onSelectBooking:selectBooking,
            onClose:()=>{selectedBooking=null;},
            onRange:(tu_ngay,den_ngay)=>{selectedBooking=null;range={tu_ngay,den_ngay};void refresh();},
            onOptions:groomingOptions,
            onReschedule:async (id,slot,requestId,currentTime)=>{
                const saved=await rescheduleGrooming(id,slot,requestId,currentTime).catch(async error=>{
                    if(error.status===409){await refresh();if(selectedBooking===id)calendarView?.openBooking(id);}
                    throw error;
                });
                await refresh();
                return {message:'Đã đổi giờ Grooming.',booking:detailBooking(details.get(id)??saved,rows.find(row=>row.Ma_DL===id))};
            },
        }):null;
        const roomView=rooms?ReceptionRoomMonitor.mount(rooms,{loadState:'loading',onSelectRoom:selectRoom,
            bookingOptions:{onSelectBooking:selectBooking,onAction:action},
        }):null;
        function render(){
            const calendarData=calendarModel(branch,rows,details);
            calendarView?.update(calendarData);
            const roomData=roomModel(branch,physical,details,failures);
            roomView?.update(roomData);
            status.hidden=calendarData.unscheduled===0&&!failures.size;
            status.textContent=calendarData.unscheduled?`${calendarData.unscheduled} lịch chưa đủ thời gian để hiển thị trên Calendar.`:failures.size?'Một số chi tiết chưa tải được. Vui lòng thử lại.':'';
        }
        async function list(version){
            const all=[];let page=1,pages=1;
            const filters={...range,...(serving?{nhom:'dang-lam'}:{})};
            viewCache.clear('calendar');
            do{
                const path=source.reception.serviceApi+'?'+new URLSearchParams({
                    action:'danh-sach',page,page_size:100,ngay:'dich-vu',...filters
                });
                const result=await viewCache.read('calendar',path,async()=>{
                    const {data}=await P.api(path,{signal:AbortSignal.timeout(15000)});
                    if(!Array.isArray(data?.items)||!Number.isInteger(data.pagination?.total_pages))
                        throw Error('Phản hồi phân trang lịch hẹn không hợp lệ.');
                    scope(data.items);
                    return data;
                },false);
                if(version!==epoch)return [];
                all.push(...scope(result.items));pages=result.pagination.total_pages;page++;
            }while(page<=pages);
            return all;
        }
        function refresh(){
            const version=++epoch;pending=new Map();details=new Map();failures=new Set();
            return (async()=>{
                try{
                    // Calendar depends on bookings, not the room catalogue or dashboard endpoints.
                    const values=calendar ? [await list(version),[]] : [[],await read('phong')];
                    if(version!==epoch)return;
                    [rows,physical]=values;scope(physical);
                    const needed=new Set();
                    if(serving)rows.forEach(r=>needed.add(r.Ma_DL));
                    for(const r of physical)for(const v of r.Lich || [])if(v.Trang_Thai==='Đang Lưu Trú'||v.Nhan_Phong_Thuc_Te&&!v.Tra_Phong_Thuc_Te||r.Ma_Phong===selectedRoom)needed.add(v.Ma_DL);
                    if(selectedBooking && rows.some(r=>r.Ma_DL===selectedBooking))needed.add(selectedBooking);
                    // Bounded concurrency; details are shared across every room of the same booking.
                    const ids=[...needed];
                    for(let i=0;i<ids.length;i+=4)await Promise.allSettled(ids.slice(i,i+4).map(id=>ensureDetail(id,version)));
                    if(version===epoch)render();
                }catch(error){
                    if(version!==epoch)return;
                    calendarView?.update(null,{state:'error',error:error.message});roomView?.update(null,{state:'error'});
                    if(calendar)return;
                    status.hidden=false;status.replaceChildren(document.createTextNode(error.message+' '));
                    const retry=document.createElement('button');retry.type='button';retry.textContent='Thử lại';retry.onclick=()=>refresh();status.append(retry);
                    if(error.status===401){const link=document.createElement('a');link.textContent='Đăng nhập';link.href=P.url('dang-nhap',{next:source.page});status.append(link);}
                }
            })();
        }
        document.addEventListener('reception-retry',refresh);
        let lastSync = 0;
        const syncRefresh = () => {
            const nowMs = Date.now();
            if (nowMs - lastSync < 1500) return;
            lastSync = nowMs;
            if (!calendar || range.tu_ngay) void refresh();
        };
        window.addEventListener('pawnest:view-sync', event => {
            const groups = event.detail?.groups || [];
            if (!groups.length || groups.includes('calendar')) syncRefresh();
        });
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') syncRefresh();
        });
        if(rooms)await refresh();
    }
    document.addEventListener('DOMContentLoaded',start,{once:true});
    return {instant,calendarModel,roomModel,loadDetail,detailBooking,writeAction,groomingOptions,rescheduleGrooming};
})();
