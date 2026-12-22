// Isolated UI fixture. Never imported by public runtime. No database writes.
const at=(day,time='09:00')=>`2026-12-${String(day).padStart(2,'0')}T${time}:00+07:00`;
const dog={id:'pet-dog',name:'Milo',species:'Chó',breed:'Golden Retriever',image:'tainguyen/images/banners/dog.jpg'};
const cats=[{id:'cat-1',name:'Mochi',species:'Mèo',breed:'Anh lông ngắn'},{id:'cat-2',name:'Miu',species:'Mèo',breed:'Mèo ta'}];
const booking=(id,list)=>({id,stayId:'stay-'+id,customer:{name:'Khách kiểm thử',phone:'0900000000'},pets:list,service:'Grooming + Lưu trú',status:'Đã tiếp nhận',expectedStart:at(19),actualStart:at(19,'09:12'),expectedEnd:at(20,'10:00'),staff:['Nhân viên kiểm thử'],diary:[]});
const one=booking('booking-dog',[dog]);
one.diary=[{stayId:one.stayId,petId:dog.id,at:at(20,'08:00'),content:'Kiểm tra sức khỏe',note:'Sinh hoạt bình thường.',staff:'Nhân viên kiểm thử'},{stayId:'another-stay',petId:dog.id,at:at(20),content:'MUST_NOT_LEAK'}];
const types=[{id:'cozy',name:'Cozy'},{id:'nest',name:'Nest'},{id:'suite',name:'Suite'}];
const rooms=types.flatMap((t,index)=>Array.from({length:[10,5,3][index]},(_,i)=>({id:`${t.id}-${i+1}`,name:[['A001','A002'],['B001','B002'],['C001','C002']][index][i]||`${t.name} ${i+1}`,typeId:t.id,branch:'CN01',state:'ready',current:[],next:[],history:[]})));
rooms[0].next=[{...booking('upcoming',[dog]),expectedStart:at(24),expectedEnd:at(25),actualStart:null,status:'Đã xác nhận'}];
rooms[10].state='occupied';rooms[10].current=[one];
rooms[13].state='occupied';rooms[13].current=[booking('booking-cats',cats)];
rooms[17].state='cleaning';rooms[17].cleaning={staff:['Nhân viên vệ sinh kiểm thử'],progress:'Đang thực hiện',start:at(20,'10:45')};
rooms[10].history=Array.from({length:60},(_,i)=>({pet:{...dog,name:`Lượt ${i+1}`},actualStart:new Date(Date.parse(at(18))-i*86400000).toISOString(),actualEnd:new Date(Date.parse(at(19))-i*86400000).toISOString()}));
rooms[10].history.push({pet:{...dog,name:'CANCELLED_MUST_NOT_APPEAR'},cancelled:true,actualStart:at(18),actualEnd:at(19)},{pet:{...dog,name:'ACTIVE_MUST_NOT_APPEAR'},actualStart:at(19),actualEnd:null});
module.exports={branch:'CN01',types,rooms};
