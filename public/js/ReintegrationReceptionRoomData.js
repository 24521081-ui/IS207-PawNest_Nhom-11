'use strict';
const ReceptionRooms = {
    project(catalog, appointments, data, now, branch) {
        const normalize=s=>String(s||'').toLocaleLowerCase('vi');
        function roomStays(appointments){
            const stays=[];
            for(const booking of appointments){
                if(['Đã Hủy','Từ Chối','Chờ Duyệt'].includes(booking.status))continue;
                for(const line of booking.details||[]){
                    if(!line.room || line.status==='Đã Hủy')continue;
                    const id=line.Ma_Phong||line.roomId||booking.room;
                    if(!id)continue;
                    const checkIn=line.Nhan_Phong_Thuc_Te||booking.checkIn||booking.checkedInAt;
                    const checkOut=line.Tra_Phong_Thuc_Te||booking.checkOut;
                    const start=line.Nhan_Phong_Du_Kien||booking.date+' '+booking.time;
                    const end=line.Tra_Phong_Du_Kien||booking.end;
                    const active=!checkOut && (booking.receptionStatus==='Đã tiếp nhận'||normalize(line.status)==='đang lưu trú');
                    const held=!active&&!checkOut&&(booking.status==='Đã Xác Nhận'||line.status==='Đã Giữ Chỗ');
                    if(active||held||checkOut)stays.push({id,booking,line,checkIn,checkOut,start,end,active,held});
                }
            }
            return stays.sort((a,b)=>a.start.localeCompare(b.start));
        }

        function roomData(room,stays,cleaning){
            const visits=stays.filter(x=>x.id===room.id);
            const current=visits.find(x=>x.active);
            const last=visits.filter(x=>x.checkOut).sort((a,b)=>b.checkOut.localeCompare(a.checkOut))[0];
            const next=visits.find(x=>x.held&&x.end>now);
            const type=catalog.types.find(t=>t.id===room.Ma_Loai_Phong)||
                catalog.types.find(t=>normalize(room.title).startsWith(normalize(t.title.replace(/^Phòng /,''))));
            const status=normalize(room.Trang_Thai||room.status);
            const closed=['bảo trì','ngừng hoạt động'].includes(status);
            const history=(cleaning?.cleanHistory||[]).filter(Boolean).map(s=>s.split(' · '));
            const action=history.at(-1);
            const started=cleaning?.start||history.findLast(a=>a[2]==='Đang vệ sinh')?.[0];
            const finished=cleaning?.finish||(action?.[2]==='Sẵn sàng'?action[0]:null);
            const actor=cleaning?.employee||action?.[1];
            const cleanStatus=normalize(cleaning?.status||last?.booking.roomStatus||room.Trang_Thai||room.status);
            const pending=last && !(finished>=last.checkOut) && normalize(last.booking.roomStatus)!=='sẵn sàng';
            const cleaningNow=['đang vệ sinh','chờ vệ sinh'].includes(cleanStatus)||pending;
            const state=closed?'closed':current?'stay':cleaningNow?'clean':'free';
            const cleanLabel=cleanStatus==='đang vệ sinh'?'Đang vệ sinh':
                pending&&!cleanStatus?'Chưa xác nhận vệ sinh':'Chờ vệ sinh';
            const events=[];
            for(const v of visits){
                const code=v.booking.id;
                if(v.held){
                    events.push({kind:'held',title:'Đã đặt · '+code,from:v.start,to:v.end});
                    if(v.end>now)events.push({kind:'clean',from:v.end,title:'Chờ vệ sinh sau trả phòng',estimated:true});
                }
                else {
                    const from=v.checkIn||v.start;
                    events.push({kind:'stay',title:(v.active?'Đang lưu trú':'Đã lưu trú')+' · '+code,
                        from,to:v.checkOut|| (v.end>now?v.end:null),estimated:!v.checkOut});
                    if(v.active&&v.end>now)events.push({kind:'clean',from:v.end,title:'Chờ vệ sinh sau trả phòng',estimated:true});
                }
            }
            if(last && (pending||started>=last.checkOut||finished>=last.checkOut)){
                const until=started>=last.checkOut?started:finished>=last.checkOut?finished:null;
                if(!until||until>last.checkOut)events.push({kind:'clean',
                    title:pending&&!cleanStatus?cleanLabel:'Chờ vệ sinh',from:last.checkOut,to:until});
            }
            if(started&&(!last||started>=last.checkOut||finished)){
                events.push({kind:'clean',title:'Vệ sinh phòng',from:started,to:finished});
            }else if(state==='clean'&&!pending){
                events.push({kind:'clean',title:cleanLabel,from:now,unknown:true});
            }
            if(closed)events.push({kind:'closed',title:room.Trang_Thai||room.status,from:room.closedAt||now,
                unknown:!room.closedAt,to:room.reopenAt,estimated:true});
            events.sort((a,b)=>a.from.localeCompare(b.from));
            return {...room,state,current,next,type,events,actor,started,finished,cleanLabel,
                group:type?.title||room.roomType||'Chưa rõ loại phòng'};
        }

        const visits=roomStays(appointments);
        const list=new Map(catalog.rooms.map(r=>[r.id,r]));
        for(const r of data.rooms||[]){
            const id=r.Ma_Phong||r.id;
            if(id && (r.Ma_CN||r.branchCode||r.branch)===branch) list.set(id,{...list.get(id),...r,id});
        }
        for(const {id,booking,line} of visits){
            if(list.has(id))continue;
            const type=catalog.types.find(t=>normalize(line.name).includes(normalize(t.title.replace(/^Phòng /,''))));
            list.set(id,{id,title:booking.roomName||line.name||id,Ma_Loai_Phong:type?.id,roomType:booking.roomType});
        }
        return [...list.values()].map(r=>roomData(r,visits,data.cleaning?.[r.id]));
    }
};