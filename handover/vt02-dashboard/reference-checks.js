'use strict';
window.addEventListener('load',()=>{
    const checks=[];
    const check=(name,pass)=>checks.push({name,status:pass?'PASS':'FAIL'});
    const tasks=[...document.querySelectorAll('.reception-task strong')].map(x=>Number(x.textContent));
    check('Reference task values are derived from fixture bookings',JSON.stringify(tasks)==='[15,4]');
    check('18 pets serving, grouped 4 / 12 / 2',document.querySelector('.reception-serving-total strong')?.textContent==='18'&&[...document.querySelectorAll('.reception-serving dd')].map(x=>x.textContent).join(',')==='4,12,2');
    check('Room donut has 20 rooms; legend is 6 / 12 / 2',document.querySelector('.reception-ring-total')?.textContent==='20'&&[...document.querySelectorAll('.reception-rooms dd')].map(x=>x.textContent).join(',')==='6,12,2');
    check('Donut keeps a square chart rather than inheriting icon height',Math.abs(document.querySelector('.reception-room-ring svg').getBoundingClientRect().width-document.querySelector('.reception-room-ring svg').getBoundingClientRect().height)<1&&document.querySelector('.reception-room-ring svg').getBoundingClientRect().height>=65);
    check('Sample revenue is 8,450,000',document.querySelector('.reception-revenue strong')?.textContent===leTanMoney(8450000,false));
    const schedule=ReceptionDashboard.schedule(leTanAppointments(),document.querySelector('#staff-app').chartWindow);
    check('Reference chart has 3 paired slots with 6/2, 1/0, 2/1',JSON.stringify(schedule.map(x=>[x.receive,x.handover]))==='[[6,2],[1,0],[2,1]]'&&document.querySelectorAll('.reception-chart-group').length===3);
    check('Six activities show customer names and times',document.querySelectorAll('.reception-activity li').length===6&&document.querySelector('.reception-customer')?.textContent==='Nguyễn Hoàng Anh');
    check('Desktop keeps sidebar and three operational columns',innerWidth<1100||getComputedStyle(document.querySelector('.staff-sidebar')).position==='sticky'&&document.querySelector('.reception-activity').getBoundingClientRect().left>document.querySelector('.reception-rooms').getBoundingClientRect().left);
    check('No horizontal overflow',document.documentElement.scrollWidth<=innerWidth);
    const output=document.createElement('pre');output.id='test-results';
    output.textContent=JSON.stringify({width:innerWidth,passed:checks.filter(x=>x.status==='PASS').length,total:checks.length,checks},null,2);
    document.body.append(output);
});
