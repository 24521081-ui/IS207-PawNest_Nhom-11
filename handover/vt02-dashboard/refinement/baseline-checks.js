window.refinementResults = (() => {
    const results=[];
    const check=(name,pass)=>results.push({name,status:pass?'PASS':'FAIL'});
    const css=selector=>getComputedStyle(document.querySelector(selector));
    const rect=selector=>document.querySelector(selector).getBoundingClientRect();
    check('Inter local face loaded, Vietnamese sample available at 400 and 500',
        document.fonts.check('400 34px Inter','Tiếp nhận thú cưng ₫') && document.fonts.check('500 14px Inter','Phòng lưu trú') && css('.reception-dashboard').fontFamily.startsWith('Inter'));
    check('Main KPI locked to 34px / 400', ['.reception-task strong','.reception-revenue strong','.reception-serving-total strong'].every(s=>css(s).fontSize==='34px'&&css(s).fontWeight==='400'));
    check('Page title locked to 19px / 500',css('h1').fontSize==='19px'&&css('h1').fontWeight==='500');
    check('Two work KPIs only',document.querySelectorAll('.reception-task').length===2&&!document.querySelector('.reception-tasks').textContent.includes('Duyệt lịch'));
    check('Number/unit use baseline and gap 8px',css('.reception-task>div').alignItems==='baseline'&&css('.reception-task>div').gap==='8px');
    check('No global horizontal overflow',document.documentElement.scrollWidth<=innerWidth);
    check('Donut diameter 123px, weight 400',Math.abs(rect('.reception-room-ring').width-123)<1&&css('.reception-ring-total').fontWeight==='400');
    check('Stacked bar matches 4 / 12 / 2 proportions', [...document.querySelectorAll('.reception-stacked-bar i')].every((node,i)=>Math.abs(node.getBoundingClientRect().width/rect('.reception-stacked-bar').width-[4/18,12/18,2/18][i])<.005));
    const legend=[...document.querySelectorAll('.reception-serving-legend>div')];
    check('Serving legend follows the supplied image: three horizontal groups, value below label',legend.length===3&&legend.every(node=>Math.abs(node.getBoundingClientRect().top-legend[0].getBoundingClientRect().top)<1&&node.querySelector('dd').getBoundingClientRect().top>=node.querySelector('dt').getBoundingClientRect().bottom));
    check('Event first with three text lines and time',document.querySelector('.reception-event strong').textContent==='Duyệt lịch'&&!!document.querySelector('.reception-customer')&&!!document.querySelector('.reception-event small')&&!!document.querySelector('.reception-activity time'));
    check('No decorative navigation arrows',!document.querySelector('.reception-task-arrow,.reception-activity-arrow,.reception-section-heading a span'));
    check('Chart has accessible data table',!!document.querySelector('.reception-schedule-data caption')&&document.querySelectorAll('.reception-schedule-data tbody tr').length===3);
    check('Header geometry and sidebar at desktop',innerWidth<761||(rect('.staff-topbar').height===58&&rect('.staff-sidebar').width===184));
    const source=document.querySelector('.reception-task strong');
    const value=source.textContent;
    for(const text of ['0','8','31','125']) {
        source.textContent=text;
        check(`Pet value ${text} stays within queue`,source.getBoundingClientRect().right<=source.closest('.reception-task').getBoundingClientRect().right);
    }
    source.textContent=value;
    const revenue=document.querySelector('.reception-revenue strong');
    const money=revenue.textContent;
    for(const text of ['0','8.450.000','125.450.000']) {
        revenue.textContent=text;
        check(`Revenue ${text} stays in viewport`,revenue.getBoundingClientRect().right<=innerWidth);
    }
    revenue.textContent=money;
    const empty=ReceptionDashboard.roomRing([]);
    check('Zero-room chart has no NaN/Infinity',!/(NaN|Infinity)/.test(empty)&&empty.includes('>0</text>'));
    return {width:innerWidth,height:innerHeight,passed:results.filter(r=>r.status==='PASS').length,total:results.length,results};
})()
