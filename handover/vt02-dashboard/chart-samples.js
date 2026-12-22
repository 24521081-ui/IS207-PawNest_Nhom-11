'use strict';

// Opt-in fixture only. All records stay in this tab's memory; no storage/API writes.
const chartSampleFixture = (() => {
    const beforeStorage = localStorage.getItem(leTanStorageKey);
    const receive = [6, 12, 4, 9];
    const handover = [3, 7, 10, 5];
    const bins = ReceptionDashboard.schedule([]);
    const pets = [];
    const appointments = [];
    const customer = {id:'CHART-KH',name:'Khách mẫu biểu đồ',phone:'0900000099',email:'chart@example.local',address:'Địa chỉ mô phỏng'};
    let serial = 0;
    const shift = (stamp, minutes) => new Date(Date.parse(stamp.replace(' ','T')+':00+07:00')+minutes*60000)
        .toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).slice(0,16);
    function addBooking(stamp, count, arriving, status) {
        const id = 'CHART-' + String(++serial).padStart(3,'0');
        const petIds = Array.from({length:count},(_,i) => {
            const petId = `${id}-TC${i+1}`;
            pets.push({id:petId,ownerId:customer.id,name:`${['Bông','Mochi','Milo','Đậu','Mây','Coco'][serial%6]} ${serial}.${i+1}`,
                species:serial%2?'Chó':'Mèo',breed:serial%2?'Poodle':'Anh lông ngắn',weight:3+serial%8,note:'Dữ liệu mẫu kiểm tra biểu đồ.'});
            return petId;
        });
        const start = arriving ? stamp : shift(StaffDemo.now(),-90-serial);
        const finished = !arriving && serial%3===0;
        const amount = count*180000;
        const booking = {id,branchCode:leTanBranch,customerId:customer.id,petId:petIds[0],petIds,
            kind:'Grooming',service:'Tắm & vệ sinh cơ bản',date:start.slice(0,10),time:start.slice(11),
            end:arriving?shift(stamp,90):stamp,room:'',amount,depositRequired:0,depositPaid:0,prepaid:finished?amount:0,
            status:status || (arriving?'Đã Xác Nhận':'Đang Thực Hiện'),
            receptionStatus:arriving?'Chưa tiếp nhận':'Đã tiếp nhận',serviceStatus:finished?'Hoàn Thành':arriving?'Đã Giữ Chỗ':'Đang phục vụ',
            available:true,capacity:10,note:'Lịch mẫu biểu đồ, không giữ chỗ thực tế.',
            details:[{id:id+'-DV',name:'Tắm & vệ sinh cơ bản',price:180000,qty:count,room:false,
                employee:'CHART-NV-'+serial,status:finished?'Hoàn thành':arriving?'Chờ thực hiện':'Đang thực hiện'}]};
        if(!arriving) booking.checkedInAt=start;
        else booking.approvedAt=shift(StaffDemo.now(),-serial);
        appointments.push(booking);
    }
    // Two pets per booking where possible, so pet counts differ from booking counts.
    bins.forEach((bin,index) => {
        for(const [arriving,total] of [[true,receive[index]],[false,handover[index]]]) {
            let remaining=total;
            let offset=35;
            while(remaining>0) {
                const count=Math.min(2,remaining);
                addBooking(shift(bin.from,offset),count,arriving);
                remaining-=count;
                offset+=5;
            }
        }
    });
    // Exclusion cases: these must never inflate either chart series.
    addBooking(shift(bins[0].from,45),2,true,'Đã Hủy');
    addBooking(shift(bins[1].from,45),1,true,'Chờ Duyệt');
    addBooking(shift(bins[3].to,60),2,true);
    leTanState={...leTanState,appointments,customers:[customer],pets,posReceipts:[]};
    renderLeTan();
    return {receive,handover,appointments:appointments.length,pets:pets.length,beforeStorage};
})();
