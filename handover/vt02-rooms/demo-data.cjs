// Visual review data only. Never loaded by the application or written to a DB.
const data=structuredClone(require('./fixture.cjs'));
const at=(day,time='09:00')=>`2026-12-${String(day).padStart(2,'0')}T${time}:00+07:00`;
const dog=data.rooms[10].current[0];
dog.customer={name:'Nguyễn Hoàng Mai',phone:'0900000001'};
dog.staff=['Trần Minh Tú'];
dog.diary=[
    {stayId:dog.stayId,petId:dog.pets[0].id,at:at(20,'10:00'),content:'Kiểm tra sức khỏe',note:'Tỉnh táo, sinh hoạt bình thường.',staff:'Trần Minh Tú'},
    {stayId:dog.stayId,petId:dog.pets[0].id,at:at(20,'08:00'),content:'Cho ăn bữa sáng',note:'Ăn hết khẩu phần, đã thay nước sạch.',staff:'Trần Minh Tú'},
    {stayId:dog.stayId,petId:dog.pets[0].id,at:at(19,'16:30'),content:'Vận động và làm quen không gian',note:'Hợp tác tốt, không có biểu hiện căng thẳng.',staff:'Lê Ngọc An'}
];
const cats=data.rooms[13].current[0];
cats.customer={name:'Lê Thanh Trúc',phone:'0900000002'};
cats.staff=['Lê Ngọc An'];
cats.service='Lưu trú';
// This occupied room intentionally has an empty diary for contextual empty-state review.
cats.diary=[];
const customers=['Phạm Gia Hân','Trần Quốc Minh','Nguyễn Thảo Vy','Lê Hoàng Nam'];
for(let i=0;i<9;i++){
    const booking=structuredClone(data.rooms[0].next[0]);
    booking.id=`DEMO-DL-${String(i+1).padStart(3,'0')}`;
    booking.stayId=`DEMO-STAY-${i+1}`;
    booking.customer={name:customers[i%customers.length],phone:'0900000003'};
    booking.pets=[{id:`demo-pet-${i+1}`,name:['Bông','Bắp','Đậu','Coco'][i%4],species:i%2?'Mèo':'Chó',breed:i%2?'Anh lông ngắn':'Poodle'}];
    booking.service='Lưu trú';
    booking.expectedStart=at(24);booking.expectedEnd=at(26,'17:00');
    booking.diary=[];booking.staff=[];
    data.rooms[i].next=[booking];
}
data.rooms[11].next=[{...structuredClone(data.rooms[1].next[0]),id:'DEMO-DL-010',stayId:'DEMO-STAY-10',expectedStart:at(30,'10:00'),expectedEnd:'2027-01-02T17:00:00+07:00'}];
data.rooms[17].cleaning={staff:['Phạm Thu Hà'],progress:'Đang thực hiện',start:at(20,'10:45')};
data.rooms[10].history=data.rooms[10].history.filter(h=>h.actualEnd&&!h.cancelled).map((h,i)=>({
    ...h,pet:{id:`demo-history-pet-${i%4}`,name:['Mochi','Bông','Bắp','Đậu'][i%4],species:i%2?'Mèo':'Chó',breed:i%2?'Anh lông ngắn':'Golden Retriever'}
}));
module.exports=data;
