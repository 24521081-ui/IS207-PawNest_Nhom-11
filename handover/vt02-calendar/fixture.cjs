// Isolated QA presentation fixtures. Never loaded by an application route.
const at=(date,clock)=>`${date}T${clock}:00+07:00`;
const customers=['Nguyễn Hoàng Anh','Trần Minh Thư','Phạm Minh An','Lê Ngọc Mai','Võ Minh Khang','Đặng Thanh Hà'];
const bookings=customers.map((name,i)=>({
    id:`B${i}`,branch:'CN01',customer:{name,phone:'0901 234 567'},kind:i===1?'Lưu trú':i===4?'Kết hợp':'Grooming',
    receiveAt:at('2026-12-20','09:00'),handoverAt:at(i===1?'2026-12-21':'2026-12-20',i===1?'10:00':i===2?'10:30':'11:00'),
    receivedAt:i>0&&i<5?at('2026-12-20','09:00'):null,handedOverAt:null,status:'confirmed',unread:i===0||i===4,
    deposit:'240000',pets:i===0?[
        {id:'P0',name:'Bông',service:'Tắm, sấy và vệ sinh tai',employeeName:'Trần Minh Tú',completed:false},
        {id:'P1',name:'Milo',service:'Tắm và cắt tỉa lông',employeeName:'Lê Thanh Hà',completed:false},
        {id:'P2',name:'Lucky',service:'Tắm và sấy lông',employeeName:'Phạm Hoàng Nam',completed:false}
    ]:[{id:`P${10+i}`,name:['Milo','Lucky','Miu','Mochi','Đậu'][i-1],service:i===1?'Lưu trú':'Tắm, sấy',employeeName:i===5?null:'Trần Minh Tú',room:i===1?'P.101':null,completed:i===2}]
}));
let sequence=20;
for(let offset=0;offset<7;offset++) {
    const date=`2026-12-${20+offset}`;
    for(const hour of [10,11,12,13,14,15,17]) {
        if((offset+hour)%3===0) continue;
        const start=`${hour}:00`, end=`${Math.min(19,hour+2)}:00`;
        bookings.push({id:`B${sequence++}`,branch:'CN01',customer:{name:`Khách lịch ${sequence}`,phone:'0900 000 000'},kind:'Grooming',receiveAt:at(date,start),handoverAt:at(date,end),
            receivedAt:offset===0&&hour<11?at(date,start):null,handedOverAt:null,status:'confirmed',unread:offset%2===0,
            pets:[{id:`P${sequence}`,name:'Kem',service:'Tắm, sấy',employeeName:'Lê Thanh Hà',completed:false}]});
    }
}
bookings.push({id:'minute-1105',branch:'CN01',customer:{name:'Khách 11:05'},kind:'Grooming',receiveAt:at('2026-12-20','11:05'),handoverAt:at('2026-12-20','12:35'),receivedAt:null,handedOverAt:null,status:'confirmed',unread:false,pets:[{id:'px',name:'Bắp',service:'Cắt tỉa',completed:false}]});
bookings.push({...bookings[0],id:'other-branch',branch:'CN02',customer:{name:'Khách chi nhánh khác'}});
bookings.push({...bookings[0],id:'cancelled',customer:{name:'Lịch đã hủy'},receiveAt:at('2026-12-22','16:00'),handoverAt:at('2026-12-22','17:00'),status:'cancelled',unread:false});
module.exports={branch:'CN01',bookings,alternatives:{B0:[
    {id:'slot-today-1230',startAt:at('2026-12-20','12:30'),endAt:at('2026-12-20','14:30'),canHold:true,fees:{return:'50000',stay:'90000'}},
    {id:'slot-today-1430',startAt:at('2026-12-20','14:30'),endAt:at('2026-12-20','16:45'),canHold:false,fees:{return:'50000'}},
    {id:'slot-monday',startAt:at('2026-12-21','10:30'),endAt:at('2026-12-21','12:15'),canHold:false,fees:{return:'50000'}},
    {id:'slot-nextweek',startAt:at('2026-12-29','09:15'),endAt:at('2026-12-29','11:45'),canHold:false,fees:{return:'50000'}}
]}};
