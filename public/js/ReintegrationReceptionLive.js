'use strict';
// Adapter for BE/minhforFE service-lifecycle contract. Uses P.api and the real session.
window.ReceptionLive = (() => {
    const zone='Asia/Ho_Chi_Minh';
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
    function calendarModel(branch,rows,details){
        const bookings=[];let unscheduled=0;
        for(const row of rows){
            const receiveAt=instant(row.Gio_Giao),handoverAt=instant(row.Gio_Nhan);
            if(!receiveAt||!handoverAt){unscheduled++;continue;}
            const detail=details.get(row.Ma_DL),profiles=detail?.Ho_So_Thu_Cung || [];
            bookings.push({id:row.Ma_DL,branch:row.Ma_CN,kind:kind(row),status:cancelled(row)?'cancelled':row.Trang_Thai,statusLabel:row.Trang_Thai,
                customer:{name:row.Khach_Hang?.Ho_Ten,phone:row.Khach_Hang?.SDT},receiveAt,handoverAt,
                received:received(row),handedOver:row.Trang_Thai==='Hoàn Thành',deposit:row.Da_Coc,
                canConfirm:row.Trang_Thai==='Chờ Duyệt'&&row.Trang_Thai_Giu==='DA_DAT_COC',canCheckIn:row.Trang_Thai==='Đã Xác Nhận',
                serviceUrl:P.url('le-tan-chi-tiet-lich-dat',{id:row.Ma_DL}),
                pets:(row.Thu_Cung || []).map(p=>{
                    const grooming=detail?.Chi_Tiet?.filter(s=>s.Ma_TC===p.Ma_TC) || [];
                    const rooms=detail?.Phong?.filter(r=>r.Thu_Cung?.some(x=>x.Ma_TC===p.Ma_TC)) || [];
                    const staff=[...(detail?.Phan_Cong || []).filter(pc=>grooming.some(s=>s.Ma_CT_DV===pc.Ma_CT_DV)),...(detail?.Phan_Cong_Luu_Tru || []).filter(pc=>rooms.some(r=>r.Ma_CT_DP===pc.Ma_CT_DP))];
                    return {...pet(p,profiles),service:detail?[...grooming.map(s=>s.Ten_DV),...rooms.map(r=>r.Ten_Loai_Phong)].join(' · '):kind(row),room:rooms.map(r=>r.Ten_Phong).join(', '),employeeName:detail?[...new Set(staff.map(s=>s.Ho_Ten).filter(Boolean))].join(', '):'Đang tải phân công…',completed:detail?[...grooming,...rooms].every(s=>s.Trang_Thai==='Hoàn Thành'):bool(row.Da_Xong)};
                })});
        }
        return {branch,bookings,unscheduled};
    }
    function roomModel(branch,catalog,physical,rows,details,failures){
        const types=[...new Map(catalog.map(r=>[r.Ma_Loai_Phong,{id:r.Ma_Loai_Phong,name:r.Ten_Loai_Phong}])).values()];
        const now=Date.now();
        const rooms=catalog.map(r=>{
            const schedule=physical.find(p=>p.Ma_Phong===r.Ma_Phong)?.Lich || [],current=[],next=[],history=[];
            let historyReady=true;
            for(const visit of schedule){
                const header=rows.find(b=>b.Ma_DL===visit.Ma_DL);
                if(!header||cancelled(header))continue;
                const detail=details.get(visit.Ma_DL);
                if(!detail){
                    if(visit.Tra_Phong_Thuc_Te)historyReady=false;
                    const b={id:visit.Ma_DL,branch,expectedStart:instant(visit.Nhan_Phong_Du_Kien),expectedEnd:instant(visit.Tra_Phong_Du_Kien),actualStart:instant(visit.Nhan_Phong_Thuc_Te),endedAt:instant(visit.Tra_Phong_Thuc_Te),service:kind(header),status:header.Trang_Thai};
                    if(visit.Trang_Thai==='Đang Lưu Trú'||visit.Nhan_Phong_Thuc_Te&&!visit.Tra_Phong_Thuc_Te)current.push(b);
                    else if(visit.Trang_Thai==='Đã Giữ Chỗ'&&Date.parse(b.expectedEnd)>now)next.push(b);
                    continue;
                }
                for(const stay of detail.Phong || []){
                    if(stay.Ma_Phong!==r.Ma_Phong||stay.Trang_Thai==='Đã Hủy')continue;
                    const b={id:visit.Ma_DL,stayId:stay.Ma_CT_DP,branch,customer:{name:header.Khach_Hang?.Ho_Ten,phone:header.Khach_Hang?.SDT},
                        pets:(stay.Thu_Cung || []).map(p=>pet(p,detail.Ho_So_Thu_Cung)),service:kind(header),status:header.Trang_Thai,
                        expectedStart:instant(stay.Nhan_Phong_Du_Kien),expectedEnd:instant(stay.Tra_Phong_Du_Kien),actualStart:instant(stay.Nhan_Phong_Thuc_Te),endedAt:instant(stay.Tra_Phong_Thuc_Te),
                        staff:(detail.Phan_Cong_Luu_Tru || []).filter(pc=>pc.Ma_CT_DP===stay.Ma_CT_DP).map(pc=>pc.Ho_Ten+(bool(pc.Can_Phan_Cong_Lai)?' · Cần phân công lại':'')),
                        diary:(detail.Nhat_Ky || []).filter(j=>j.Ma_CT_DP===stay.Ma_CT_DP).map(j=>({stayId:j.Ma_CT_DP,petId:j.Ma_TC,at:instant(j.Thoi_Diem),content:j.Loai_Hoat_Dong,note:j.Noi_Dung}))};
                    if(stay.Trang_Thai==='Đang Lưu Trú'||stay.Nhan_Phong_Thuc_Te&&!stay.Tra_Phong_Thuc_Te)current.push(b);
                    else if(stay.Trang_Thai==='Đã Giữ Chỗ'&&Date.parse(b.expectedEnd)>now)next.push(b);
                    else if(stay.Nhan_Phong_Thuc_Te&&stay.Tra_Phong_Thuc_Te)for(const p of b.pets)history.push({stayId:b.stayId,pet:p,actualStart:b.actualStart,actualEnd:b.endedAt});
                }
            }
            // The aggregate can contain multiple room-detail rows of one parent booking.
            const unique=list=>[...new Map(list.map(b=>[b.stayId || b.id,b])).values()];
            const ordered=unique(next).sort((a,b)=>Date.parse(a.expectedStart)-Date.parse(b.expectedStart));
            const earliest=ordered.length?ordered.filter(b=>b.expectedStart===ordered[0].expectedStart):[];
            const state=current.length?'occupied':r.Trang_Thai==='Đang Vệ Sinh'?'cleaning':r.Trang_Thai==='Sẵn Sàng'?'ready':'unknown';
            const failed=schedule.some(v=>failures.has(v.Ma_DL));
            const result={id:r.Ma_Phong,name:r.Ten_Phong,typeId:r.Ma_Loai_Phong,branch,state,current:unique(current),next:earliest,
                history:historyReady?[...new Map(history.map(h=>[`${h.stayId}:${h.pet.id}:${h.actualStart}:${h.actualEnd}`,h])).values()]:undefined,
                errors:failed?['diary','booking','history']:[]};
            if(state==='unknown')result.stateLabel=r.Trang_Thai;
            return result;
        });
        return {branch,types,rooms};
    }
    function assignmentModel(branch,summary,details){
        const employees=(summary.Nhan_Su || []).map(e=>({id:e.Ma_NV,name:e.Ho_Ten,branch,role:'VT03',active:true,shifts:{}}));
        const tasks=[];
        for(const detail of details.values()){
            const h=detail.Dat_Lich;if(h.Ma_CN!==branch||cancelled(h))continue;
            for(const [key,links,idKey,startKey,endKey,type] of [
                ['Chi_Tiet','Phan_Cong','Ma_CT_DV','Bat_Dau_Du_Kien','Ket_Thuc_Du_Kien','grooming'],
                ['Phong','Phan_Cong_Luu_Tru','Ma_CT_DP','Nhan_Phong_Du_Kien','Tra_Phong_Du_Kien','stay']]){
                for(const line of detail[key] || []){
                    const assigned=detail[links]?.find(pc=>pc[idKey]===line[idKey]);if(!assigned||line.Trang_Thai==='Đã Hủy')continue;
                    const start=instant(line[startKey]),end=instant(line[endKey]);if(!start||!end)continue;
                    // Preserve each actual service interval, with a row for each day it intersects.
                    const first=day(start),last=day(end);
                    for(let date=first;date<=last;date=day(new Date(Date.parse(date+'T12:00:00+07:00')+86400000))){
                        const status=line.Trang_Thai==='Hoàn Thành'?'completed':['Đang Thực Hiện','Đang Lưu Trú'].includes(line.Trang_Thai)?'running':'assigned';
                        const clock=v=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(v));
                        tasks.push({id:line[idKey]+':'+date,bookingId:h.Ma_DL,employee:assigned.Ma_NV_Thuc_Hien,branch,date,kind:type,skill:type,
                            start:date===first?clock(start):'00:00',end:date===last?clock(end):'23:59',status,
                            title:type==='grooming'?line.Ten_TC:(line.Thu_Cung || []).map(p=>p.Ten_TC).join(', '),service:line.Ten_DV || line.Ten_Phong});
                    }
                }
            }
        }
        return {branch,employees,tasks,shiftSourceAvailable:false,cleaningSourceAvailable:false};
    }
    async function start(){
        if(typeof source==='undefined'||source.role!=='VT02'||!source.reception?.serviceApi)return;
        const calendar=document.getElementById('reception-calendar'),rooms=document.getElementById('reception-rooms'),assignment=document.getElementById('reception-assignment'),overview=document.querySelector('.reception-dashboard');
        if(!calendar&&!rooms&&!assignment&&!overview)return;
        const branch=source.reception.branchCode,endpoint=source.reception.serviceApi;
        let rows=[],catalog=[],physical=[],summary={},dailyCash=null,details=new Map(),pending=new Map(),failures=new Set(),epoch=0,inFlight=null,selectedRoom=null,selectedBooking=null;
        const host=calendar || rooms || assignment || overview,status=document.createElement('div');
        status.className='reception-live-status';status.setAttribute('role','status');host.before(status);
        const read=async(action,query={})=>(await P.api(endpoint+'?'+new URLSearchParams({action,...query}))).data;
        const scope=list=>{if(list.some(r=>r.Ma_CN!==branch))throw Error('Dữ liệu nằm ngoài chi nhánh đăng nhập.');return list;};
        const ensureDetail=(id,version=epoch)=>{
            if(details.has(id))return Promise.resolve(details.get(id));
            if(pending.has(id))return pending.get(id);
            const promise=read('chi-tiet',{id}).then(result=>{
                if(version!==epoch)return null;
                if(result.Dat_Lich?.Ma_DL!==id||result.Dat_Lich?.Ma_CN!==branch)throw Error('Chi tiết lịch đặt không đúng phạm vi.');
                details.set(id,result);failures.delete(id);return result;
            }).catch(error=>{if(version===epoch)failures.add(id);throw error;}).finally(()=>{if(version===epoch)pending.delete(id);});
            pending.set(id,promise);return promise;
        };
        const selectBooking=async id=>{selectedBooking=id;await ensureDetail(id);render();};
        const selectRoom=async id=>{
            selectedRoom=id;const ids=[...new Set((physical.find(r=>r.Ma_Phong===id)?.Lich || []).map(v=>v.Ma_DL))];
            await Promise.allSettled(ids.map(id=>ensureDetail(id)));render();
        };
        const action=async(name,id)=>{
            if(!['check-in','xac-nhan-lich'].includes(name))throw Error('Thao tác không được hỗ trợ.');
            await P.api(endpoint+'?'+new URLSearchParams({action:name}),{method:'POST',body:{ma_dl:id}});
            notify(name==='check-in'?'Đã tiếp nhận theo kết quả backend.':'Đã xác nhận lịch.');
            if(inFlight)await inFlight;await refresh();
        };
        const calendarView=calendar?ReceptionCalendar.mount(calendar,{loadState:'loading',onAction:action,onSelectBooking:selectBooking}):null;
        const roomView=rooms?ReceptionRoomMonitor.mount(rooms,{loadState:'loading',onSelectRoom:selectRoom}):null;
        const assignmentView=assignment?ReceptionAssignment.mount(assignment):null;
        function render(){
            const notifications=document.querySelector('.reception-notifications>div');
            if(notifications){
                notifications.replaceChildren();
                for(const note of summary.Thong_Bao || []){
                    const item=document.createElement(note.Ma_DL?'a':'p');item.textContent=note.Noi_Dung;
                    if(note.Ma_DL)item.href=P.url('le-tan-chi-tiet-lich-dat',{id:note.Ma_DL});
                    notifications.append(item);
                }
                if(!notifications.childElementCount)notifications.textContent='Chưa có thông báo.';
            }
            const calendarData=calendarModel(branch,rows,details);
            calendarView?.update(calendarData);
            const roomData=roomModel(branch,catalog,physical,rows,details,failures);
            roomView?.update(roomData);
            assignmentView?.update(assignmentModel(branch,summary,details));
            if(overview)renderOverview(overview,calendarData,roomData,summary,dailyCash);
            status.hidden=calendarData.unscheduled===0&&!failures.size;
            status.textContent=calendarData.unscheduled?`${calendarData.unscheduled} lịch chưa đủ thời gian để hiển thị trên Calendar.`:failures.size?'Một số chi tiết chưa tải được. Vui lòng thử lại.':'';
        }
        async function list(){
            const all=[];let page=1,pages=1;
            do{
                const result=await read('danh-sach',{page:String(page),page_size:'100',ngay:'dich-vu'});
                if(!Array.isArray(result.items)||!Number.isInteger(result.pagination?.total_pages)||result.pagination.total_pages>100000)throw Error('Phản hồi phân trang lịch hẹn không hợp lệ.');
                all.push(...scope(result.items));pages=result.pagination.total_pages;page++;
            }while(page<=pages);
            return [...new Map(all.map(r=>[r.Ma_DL,r])).values()];
        }
        function refresh(){
            if(inFlight)return inFlight;
            const version=++epoch;pending=new Map();details=new Map();failures=new Set();
            inFlight=(async()=>{
                try{
                    // Calendar depends on bookings, not the room catalogue or dashboard endpoints.
                    const values=calendar
                        ? [await list(),[],[],{},null]
                        : await Promise.all([list(),P.api('api/phong.php?action=danh-sach').then(r=>r.data),read('phong'),read('tong-quan'),overview?read('danh-sach',{page:'1',page_size:'1',ngay:'giao-dich',tu_ngay:day(new Date()),den_ngay:day(new Date())}):Promise.resolve(null)]);
                    if(version!==epoch)return;
                    [rows,catalog,physical,summary,dailyCash]=values;scope(catalog);scope(physical);
                    const needed=new Set();
                    if(assignment)rows.forEach(r=>needed.add(r.Ma_DL));
                    for(const r of physical)for(const v of r.Lich || [])if(v.Trang_Thai==='Đang Lưu Trú'||v.Nhan_Phong_Thuc_Te&&!v.Tra_Phong_Thuc_Te||r.Ma_Phong===selectedRoom)needed.add(v.Ma_DL);
                    if(selectedBooking)needed.add(selectedBooking);
                    // Bounded concurrency; details are shared across every room of the same booking.
                    const ids=[...needed];
                    for(let i=0;i<ids.length;i+=4)await Promise.allSettled(ids.slice(i,i+4).map(id=>ensureDetail(id,version)));
                    render();
                }catch(error){
                    calendarView?.update(null,{state:'error',error:error.message});roomView?.update(null,{state:'error'});
                    assignmentView?.update(null);
                    if(overview){
                        overview.querySelectorAll('strong').forEach(node=>{node.textContent='—';});
                        overview.querySelectorAll('.reception-activity ul,.reception-schedule-data').forEach(node=>node.remove());
                        const roomStatus=overview.querySelector('.reception-rooms>.reception-empty');if(roomStatus)roomStatus.textContent='Không tải được dữ liệu phòng.';
                    }
                    status.hidden=false;status.replaceChildren(document.createTextNode(error.message+' '));
                    const retry=document.createElement('button');retry.type='button';retry.textContent='Thử lại';retry.onclick=()=>refresh();status.append(retry);
                    if(error.status===401){const link=document.createElement('a');link.textContent='Đăng nhập';link.href=P.url('dang-nhap',{next:source.page});status.append(link);}
                }
            })().finally(()=>{inFlight=null;});
            return inFlight;
        }
        document.addEventListener('reception-retry',refresh);
        document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
        await refresh();
        const polling=()=>setInterval(()=>{if(!document.hidden)refresh();},30000);
        let timer=polling();
        window.addEventListener('pagehide',()=>clearInterval(timer));
        window.addEventListener('pageshow',event=>{if(event.persisted){refresh();timer=polling();}});
    }
    function renderOverview(root,calendar,rooms,summary,dailyCash){
        const today=day(new Date()),pending=type=>calendar.bookings.filter(b=>b.status!=='cancelled'&&day(type==='receive'?b.receiveAt:b.handoverAt)===today&&!(type==='receive'?b.received:b.handedOver));
        const count=list=>new Set(list.flatMap(b=>b.pets.map(p=>p.id))).size;
        root.querySelector(':scope>[role=status]')?.remove();
        const values=[count(pending('receive')),count(pending('handover'))];
        root.querySelectorAll('.reception-task strong').forEach((el,i)=>{el.textContent=values[i];});
        if(dailyCash?.Tong_Giao_Dich){
            const cents=value=>{const match=/^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value));if(!match)throw Error('Số tiền backend không hợp lệ.');return BigInt(match[1])*100n+BigInt((match[2] || '').padEnd(2,'0'));};
            const totals=dailyCash.Tong_Giao_Dich,total=cents(totals.Coc)+cents(totals.Con_Lai)-cents(totals.Hoan);
            root.querySelector('.reception-revenue h2').textContent='Thực thu dịch vụ hôm nay';
            root.querySelector('.reception-revenue strong').textContent=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(Number(total)/100);
        }
        const serving=calendar.bookings.filter(b=>b.received&&!b.handedOver&&b.status!=='cancelled');
        root.querySelector('.reception-serving-total strong').textContent=count(serving);
        const servingMessage=root.querySelector('.reception-serving>.reception-empty');if(servingMessage)servingMessage.textContent=`${serving.length} lịch đang thực hiện`;
        const roomSection=root.querySelector('.reception-rooms>.reception-empty');if(roomSection)roomSection.textContent=`${rooms.rooms.filter(r=>r.state==='ready').length} sẵn sàng · ${rooms.rooms.filter(r=>r.state==='occupied').length} đang lưu trú · ${rooms.rooms.filter(r=>r.state==='cleaning').length} cần vệ sinh`;
        const activity=root.querySelector('.reception-activity');activity.querySelector('.reception-empty')?.remove();activity.querySelector('ul')?.remove();
        const ul=document.createElement('ul');
        for(const note of (summary.Thong_Bao || []).slice(0,5)){const li=document.createElement('li');li.textContent=note.Noi_Dung;const small=document.createElement('small');small.textContent=instant(note.Thoi_Diem)?new Date(instant(note.Thoi_Diem)).toLocaleString('vi-VN',{timeZone:zone}):'';li.append(small);ul.append(li);}activity.append(ul);
        const schedule=root.querySelector('.reception-schedule');schedule.querySelector('.reception-empty')?.remove();schedule.querySelector('.reception-schedule-data')?.remove();
        const list=document.createElement('div');list.className='reception-schedule-data';
        for(const b of calendar.bookings.filter(b=>!b.received&&b.status!=='cancelled'&&Date.parse(b.receiveAt)>=Date.now()).sort((a,b)=>Date.parse(a.receiveAt)-Date.parse(b.receiveAt)).slice(0,5)){
            const link=document.createElement('a');link.href=P.url('le-tan-lich-dat',{date:day(b.receiveAt),q:b.id});link.textContent=[b.customer.name,new Date(b.receiveAt).toLocaleString('vi-VN',{timeZone:zone}),b.kind].filter(Boolean).join(' · ');list.append(link);
        }
        if(!list.childElementCount)list.textContent='Chưa có lịch hẹn sắp tới.';schedule.append(list);
    }
    document.addEventListener('DOMContentLoaded',()=>setTimeout(start,0),{once:true});
    return {instant,calendarModel,roomModel,assignmentModel};
})();
