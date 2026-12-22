'use strict';
window.addEventListener('load', () => {
    const results = [];
    const check = (name, fn) => { try { if (!fn()) throw Error('Assertion failed'); results.push({name,status:'PASS'}); } catch(error) { results.push({name,status:'FAIL',error:error.message}); } };
    const original = structuredClone(leTanState);
    check('Dashboard mounted without fallback error', () => !!document.querySelector('.reception-dashboard'));
    check('Exactly two work queues and five primary menu entries', () => document.querySelectorAll('.reception-task').length===2 && document.querySelectorAll('.staff-nav-link').length===5);
    check('No duplicate main page title', () => document.querySelectorAll('h1').length===1 && !document.querySelector('#staff-app h1'));
    check('No horizontal overflow', () => document.documentElement.scrollWidth <= innerWidth);
    check('White main and sidebar', () => getComputedStyle(document.querySelector('.staff-content')).backgroundColor==='rgb(255, 255, 255)' && getComputedStyle(document.querySelector('.staff-sidebar')).backgroundColor==='rgb(255, 255, 255)');
    check('Vietnam clock is populated', () => /\d{2}:\d{2} · \d{2}\/\d{2}\/\d{4}/.test(document.querySelector('#reception-clock').textContent));
    check('Multiple pets counted once per unique pet', () => ReceptionDashboard.petCount([{petId:'a',petIds:['a','b']},{petId:'b'},{petId:'c'}])===3);
    const candidate = structuredClone(leTanAppointments().find(x=>x.id==='DL01'));
    candidate.id='TEST';candidate.status='Đã Xác Nhận';candidate.date=StaffDemo.today();candidate.time='02:00';candidate.end=StaffDemo.today()+' 03:00';
    check('Reception excludes insufficient deposit and unavailable resources', () => {
        candidate.depositPaid=0;candidate.depositRequired=100; if(ReceptionDashboard.canReceive(candidate)) return false;
        candidate.depositRequired=0;candidate.available=false;return !ReceptionDashboard.canReceive(candidate);
    });
    check('Reception excludes future, cancelled and already received bookings', () => {
        candidate.available=true;candidate.date=StaffDemo.day(1);if(ReceptionDashboard.canReceive(candidate))return false;
        candidate.date=StaffDemo.today();candidate.status='Đã Hủy';if(ReceptionDashboard.canReceive(candidate))return false;
        candidate.status='Đã Xác Nhận';candidate.receptionStatus='Đã tiếp nhận';return !ReceptionDashboard.canReceive(candidate);
    });
    check('Handover requires complete care, no pending fee, settled balance and no draft', () => {
        const item=structuredClone(leTanAppointments().find(x=>x.id==='DL08'));
        if(!ReceptionDashboard.canHandover(item))return false;
        item.prepaid=0;if(ReceptionDashboard.canHandover(item))return false;
        item.prepaid=item.amount;item.billingDraft={collected:0};return !ReceptionDashboard.canHandover(item);
    });
    check('Combined booking with unfinished grooming cannot be handed over', () => {
        const item=structuredClone(leTanAppointments().find(x=>x.kind==='Kết hợp'));
        item.status='Đang Thực Hiện';item.receptionStatus='Đã tiếp nhận';item.prepaid=item.amount-item.depositPaid;
        item.details.find(d=>d.room).status='Đang lưu trú';item.details.find(d=>!d.room).status='Đang thực hiện';
        return !ReceptionDashboard.canHandover(item);
    });
    check('Revenue excludes failed, previous-day, duplicate invoices and other branches', () => {
        const bill={id:'B1',branchCode:leTanBranch,transactions:[{date:StaffDemo.now(),status:'Thành Công',amount:120000},{date:StaffDemo.now(),status:'Thất Bại',amount:500000},{date:StaffDemo.day(-1)+' 09:00',status:'Thành Công',amount:900000}]};
        leTanState.posReceipts=[bill,{id:'OTHER',branchCode:'CN99',transactions:[{date:StaffDemo.now(),status:'Thành Công',amount:999999}]}];
        leTanState.appointments[0].invoice=bill;renderLeTan();
        return document.querySelector('.reception-revenue strong').textContent===leTanMoney(120000,false);
    });
    check('Recent activity does not manufacture timestamps', () => ReceptionDashboard.activity([{id:'X',date:StaffDemo.today(),time:'09:00',status:'Chờ Duyệt'}],[]).length===0);
    check('Existing locale and ISO activity dates parsed', () => ReceptionDashboard.timestamp('09:15:00 20/12/2026')==='2026-12-20 09:15' && ReceptionDashboard.timestamp('20/12/2026, 09:15:00')==='2026-12-20 09:15' && ReceptionDashboard.timestamp('2026-12-20 09:15')==='2026-12-20 09:15');
    check('Upcoming chart separates arrivals and departures by future intervals', () => {
        const bins=ReceptionDashboard.schedule([]);
        const from=bins[1].from;
        const rows=[{petId:'a',petIds:['a','b'],date:from.slice(0,10),time:from.slice(11),status:'Đã Xác Nhận',receptionStatus:'Chưa tiếp nhận'},
            {petId:'c',end:from,status:'Đang Thực Hiện',receptionStatus:'Đã tiếp nhận'},
            {petId:'d',date:from.slice(0,10),time:from.slice(11),status:'Đã Hủy',receptionStatus:'Chưa tiếp nhận'}];
        const result=ReceptionDashboard.schedule(rows);
        return result[1].receive===2&&result[1].handover===1&&result[0].receive===0;
    });
    check('Room projection reconciles active stays, cleaning and maintenance', () => {
        const catalog={rooms:[{id:'A',status:'Sẵn sàng'},{id:'B',status:'Sẵn sàng'},{id:'C',status:'Bảo trì'},{id:'D',status:'Sẵn sàng'}],types:[]};
        const rows=ReceptionRooms.project(catalog,[{id:'X',status:'Đang Thực Hiện',receptionStatus:'Đã tiếp nhận',room:'A',date:StaffDemo.today(),time:'09:00',details:[{room:true,status:'Đang lưu trú'}]}],{cleaning:{B:{status:'Chờ vệ sinh'}}},StaffDemo.now(),leTanBranch);
        return rows.map(r=>r.state).join(',')==='stay,clean,closed,free';
    });
    leTanState=structuredClone(original);renderLeTan();
    check('Profile opens from sidebar', () => { document.querySelector('.reception-profile').click();const opened=!!document.querySelector('#staff-profile');closeModal();return opened; });
    check('Notifications open and Escape closes', () => { const detail=document.querySelector('.reception-notifications');detail.querySelector('summary').click();const opened=detail.open;document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));return opened&&!detail.open; });
    check('Sidebar toggle preserves layout and navigation', () => { const button=document.querySelector('#staff-menu-toggle');button.click();const open=innerWidth>760?document.querySelector('.staff-shell').classList.contains('is-collapsed'):document.querySelector('#staff-sidebar').classList.contains('is-open');button.click();return open&&document.documentElement.scrollWidth<=innerWidth; });
    check('Empty dashboard renders explicit states', () => { leTanState.appointments=[];leTanState.posReceipts=[];renderLeTan();const empty=document.querySelector('.reception-activity').textContent.includes('Chưa có hoạt động');leTanState=structuredClone(original);renderLeTan();return empty; });
    check('Storage read fallback still renders the dashboard', () => {
        const saved=leTanSavedSnapshot,warning=window.leTanStorageWarning;
        leTanSavedSnapshot='{';window.leTanStorageWarning='Test read failure';renderLeTan();
        const visible=!!document.querySelector('.reception-dashboard');
        leTanSavedSnapshot=saved;window.leTanStorageWarning=warning;renderLeTan();return visible;
    });
    const output=document.createElement('pre');output.id='test-results';output.textContent=JSON.stringify({width:innerWidth,passed:results.filter(x=>x.status==='PASS').length,total:results.length,results},null,2);document.body.append(output);
});
