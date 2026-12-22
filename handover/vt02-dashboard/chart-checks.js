'use strict';
window.addEventListener('load',()=>{
    const checks=[];
    const check=(name,pass)=>checks.push({name,status:pass?'PASS':'FAIL'});
    const actual=ReceptionDashboard.schedule(leTanAppointments());
    check('Arrival series matches sample pet counts; cancelled/pending/outside window excluded',JSON.stringify(actual.map(x=>x.receive))===JSON.stringify(chartSampleFixture.receive));
    check('Departure series matches sample pet counts',JSON.stringify(actual.map(x=>x.handover))===JSON.stringify(chartSampleFixture.handover));
    check('All eight bars are visible with nonzero heights',document.querySelectorAll('.reception-bars i').length===8&&[...document.querySelectorAll('.reception-bars i')].every(x=>x.getBoundingClientRect().height>0));
    check('Multiple pets per booking are included',chartSampleFixture.pets>chartSampleFixture.appointments&&new Set(leTanState.pets.map(x=>x.id)).size===chartSampleFixture.pets);
    check('Fixture did not change saved demo data',localStorage.getItem(leTanStorageKey)===chartSampleFixture.beforeStorage);
    check('Dashboard has no rendering fallback',!!document.querySelector('.reception-dashboard'));
    const output=document.createElement('pre');
    output.id='test-results';
    output.textContent=JSON.stringify({passed:checks.filter(x=>x.status==='PASS').length,total:checks.length,
        bookings:chartSampleFixture.appointments,pets:chartSampleFixture.pets,series:actual,checks},null,2);
    document.body.append(output);
});
