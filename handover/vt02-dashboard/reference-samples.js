'use strict';
// Visual comparison fixture. All sample records are held only in this tab.
(() => {
    const root=document.querySelector('#staff-app');
    if(root?.dataset.view!=='dashboard')return;
    root.chartWindow={count:3,minutes:15,leadMinutes:15-Number(StaffDemo.now().slice(-2))%15};
    const bins=ReceptionDashboard.schedule([],root.chartWindow);
    const shift=(value,minutes)=>new Date(Date.parse(value.replace(' ','T')+':00+07:00')+minutes*60000)
        .toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).slice(0,16);
    const appointments=[],pets=[],customers=[],rooms=[];
    let serial=0;
    function booking({count=1,kind='Grooming',status='Đã Xác Nhận',stamp=bins[2].to,room='',ready=false,name,petName}) {
        const id='REF-'+String(++serial).padStart(3,'0');
        const customer={id:id+'-KH',name:name||'Khách mẫu '+serial,phone:'090000'+String(serial).padStart(4,'0')};
        customers.push(customer);
        const ids=Array.from({length:count},(_,i)=>{
            const pet={id:id+'-TC'+i,ownerId:customer.id,name:petName||['Bông','Milo','Miu','Lucy','Mochi','Max'][serial%6],species:'Chó',breed:'Poodle',weight:4};
            pets.push(pet);return pet.id;
        });
        const active=status==='Đang Thực Hiện';
        const start=active?shift(StaffDemo.now(),-90):stamp;
        const details=[];
        if(kind!=='Lưu trú')details.push({id:id+'-DV',name:'Grooming',price:180000,qty:count,room:false,employee:id+'-NV',status:ready?'Hoàn thành':active?'Đang thực hiện':'Chờ thực hiện'});
        if(room)details.push({id:id+'-P',name:'Lưu trú',price:250000,qty:1,room:true,status:active?'Đang lưu trú':'Chờ thực hiện'});
        const amount=details.reduce((s,d)=>s+d.price*d.qty,0);
        const item={id,branchCode:leTanBranch,customerId:customer.id,petId:ids[0],petIds:ids,kind,service:kind,
            date:start.slice(0,10),time:start.slice(11),end:active?stamp:shift(stamp,90),room,amount,
            depositRequired:0,depositPaid:0,prepaid:ready?amount:0,status,
            receptionStatus:active?'Đã tiếp nhận':'Chưa tiếp nhận',serviceStatus:ready?'Hoàn Thành':active?'Đang phục vụ':'Đã Giữ Chỗ',
            available:true,capacity:10,details,fees:[]};
        appointments.push(item);return item;
    }
    // Twenty physical rooms: 6 ready, 12 occupied, 2 awaiting cleaning.
    for(let i=0;i<20;i++)rooms.push({id:'REF-P'+String(i+1).padStart(2,'0'),title:'Phòng '+(i+1),status:i>=18?'Chờ vệ sinh':'Sẵn sàng'});
    const serving=[];
    for(let i=0;i<4;i++)serving.push(booking({status:'Đang Thực Hiện',ready:true,stamp:bins[i<2?0:2].from,kind:'Grooming'}));
    // 12 lodging pets in 10 rooms, plus 2 combined stays in 2 rooms.
    for(let i=0;i<10;i++)serving.push(booking({count:i<2?2:1,kind:'Lưu trú',status:'Đang Thực Hiện',room:rooms[6+i].id,stamp:shift(bins[2].to,240)}));
    for(let i=0;i<2;i++)serving.push(booking({kind:'Kết hợp',status:'Đang Thực Hiện',room:rooms[16+i].id,stamp:shift(bins[2].to,240)}));
    // Only 3 departures fall inside these three chart intervals: 2 / 0 / 1.
    serving[3].end=shift(bins[2].to,60);
    const arrivals=[];
    [6,1,2].forEach((total,index)=>{
        for(let i=0;i<total;i++)arrivals.push(booking({stamp:shift(bins[index].from,3)}));
    });
    for(let i=0;i<6;i++)arrivals.push(booking({stamp:shift(bins[2].to,60+i*15)}));
    for(let i=0;i<8;i++)booking({status:'Chờ Duyệt',stamp:shift(bins[2].to,180+i*15)});
    const names=['Nguyễn Hoàng Anh','Trần Minh Thu','Phạm Minh An','Lê Ngọc Mai','Trần Ngọc Hà','Nguyễn Thanh Tâm'];
    const petNames=['Bông','Milo','Lucy','Miu','Mochi và Miu','Max'];
    const pastHandover=booking({status:'Hoàn Thành',stamp:shift(StaffDemo.now(),-120)});
    pastHandover.receptionStatus='Đã bàn giao';
    const activityItems=[arrivals[0],arrivals[1],arrivals[2],appointments.find(x=>x.status==='Chờ Duyệt'),serving[4],pastHandover];
    activityItems.forEach((item,i)=>{
        customers.find(c=>c.id===item.customerId).name=names[i];
        pets.find(p=>p.id===item.petId).name=petNames[i];
        const field=i===3?'rejectedAt':i===4?'checkedInAt':i===5?'handedOverAt':'approvedAt';
        item[field]=shift(StaffDemo.now(),-1-i*7);
        if(i===3)item.status='Từ Chối';
    });
    // Keep eight genuinely pending requests after the activity example is rejected.
    booking({status:'Chờ Duyệt',stamp:shift(bins[2].to,360)});
    const receipt={id:'REF-HD01',branchCode:leTanBranch,transactions:[{date:StaffDemo.today()+' 00:01',status:'Thành Công',amount:8450000}]};
    leTanState={...leTanState,appointments,pets,customers,posReceipts:[receipt]};
    root.roomCatalog={rooms,types:[]};
    renderLeTan();
    // Identity is explicitly fictional in this reference-only fixture.
    document.querySelector('.reception-brand small').textContent='Quận 1';
    document.querySelector('.reception-profile strong').textContent='Nguyễn An';
    document.querySelector('.reception-profile .staff-avatar').textContent='NA';
})();
