const {chromium} = require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const fixture = require('./fixture.cjs');
const workspace = path.resolve(__dirname,'../..');
const html = execFileSync('C:/xampp/php/php.exe',[path.join(__dirname,'render-fixture.php')],{encoding:'utf8'});
const fullHtml = execFileSync('C:/xampp/php/php.exe',[path.join(__dirname,'render-fixture.php'),'assignments','full'],{encoding:'utf8'});
const legacyHtml = execFileSync('C:/xampp/php/php.exe',[path.join(__dirname,'render-fixture.php'),'services'],{encoding:'utf8'});
const appointmentHtml = execFileSync('C:/xampp/php/php.exe',[path.join(__dirname,'render-fixture.php'),''],{encoding:'utf8'});
const results = [], errors = [];
let browser, server;
const record = (name, details = {}) => results.push({name,status:'PASS',...details});
const mime = {'.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.svg':'image/svg+xml'};
async function main() {
    server = http.createServer((req,res) => {
        const relative = decodeURIComponent(req.url.split('?')[0]);
        if (relative === '/') { res.setHeader('Content-Type','text/html; charset=utf-8'); return res.end(html); }
        if (relative === '/full') { res.setHeader('Content-Type','text/html; charset=utf-8'); return res.end(fullHtml); }
        if (!/^\/(tainguyen|js)\//.test(relative)) { res.statusCode=404; return res.end(); }
        const file = path.resolve(workspace,'public','.'+relative);
        if (!file.startsWith(path.join(workspace,'public')+path.sep) || !fs.existsSync(file)) { res.statusCode=404; return res.end(); }
        res.setHeader('Content-Type',mime[path.extname(file)] || 'application/octet-stream');
        res.end(fs.readFileSync(file));
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    browser = await chromium.launch({channel:'chrome',headless:true});
    const page = await browser.newPage({viewport:{width:1366,height:768},timezoneId:'America/Los_Angeles'});
    page.on('pageerror',error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/full`);
    await page.waitForSelector('.assignment-kpi');
    assert.deepEqual(errors,[]);
    assert.equal(await page.locator('.assignment-task').count(),0);
    await page.getByRole('button',{name:'Mở menu',exact:true}).click();
    assert.equal(await page.locator('.staff-shell.is-collapsed').count(),1);
    await page.getByRole('button',{name:'Mở menu',exact:true}).click();
    await page.locator('.assignment-legacy-links summary').click();
    assert.equal(await page.locator('.assignment-legacy-links a').count(),4);
    record('Assignment bootstrap with all existing shared JS; sidebar toggle and preserved transaction links');
    assert.match(legacyHtml,/data-view="appointments"/);
    assert.match(appointmentHtml,/id="reception-calendar"/); // Calendar refinement now owns the default appointments page.
    assert.doesNotMatch(legacyHtml,/id="reception-assignment"/);
    assert.doesNotMatch(appointmentHtml,/ReceptionAssignment\.js/);
    record('PHP view isolation: services retains existing renderer; default appointments uses Calendar; assignment assets only on assignment');
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    await page.waitForSelector('.assignment-kpi');
    assert.match(await page.locator('.assignment-empty').textContent(),/Chưa kết nối/);
    assert.equal(await page.locator('.assignment-kpi').count(),3);
    assert.equal(await page.locator('.assignment-task').count(),0);
    assert.equal(await page.locator('.assignment-panel').count(),0);
    assert.deepEqual(await page.locator('.assignment-kpi strong').allTextContents(),['—','—','—']);
    await page.screenshot({path:path.join(__dirname,'production-unconnected-1366.png')});
    record('Production bootstrap: no fixture, unknown KPI, no fake records');
    const mount = async (data = fixture, stamp = '2026-12-20T11:05:00+07:00') => {
        await page.evaluate(({data,stamp}) => {
            window.testStamp = stamp;
            window.ReceptionAssignment.mount(document.getElementById('reception-assignment'),{snapshot:data,now:()=>new Date(window.testStamp)});
        },{data,stamp});
    };
    const shot = async name => { await page.waitForTimeout(300); await page.screenshot({path:path.join(__dirname,`${name}.png`)}); };
    const fit = async name => {
        const dimensions = await page.evaluate(() => {
            const root = document.documentElement, timeline = document.querySelector('.assignment-timeline');
            const box = timeline.getBoundingClientRect();
            return {width:innerWidth,height:innerHeight,pageWidth:root.scrollWidth,pageHeight:root.scrollHeight,
                timelineBottom:box.bottom, timelineHeight:box.height, scrollWidth:timeline.scrollWidth, clientWidth:timeline.clientWidth,
                employees:document.querySelectorAll('.assignment-employee').length,
                panel:!!document.querySelector('.assignment-panel'),
                footer:document.querySelector('.assignment-panel footer')?.getBoundingClientRect().bottom || 0};
        });
        if (dimensions.pageWidth > dimensions.width+1) {
            dimensions.boxes = await page.locator('.staff-content,.staff-content-inner,.assignment-workspace,.assignment-board,.assignment-panel').evaluateAll(els=>els.map(el=>({class:el.className,width:el.getBoundingClientRect().width,left:el.getBoundingClientRect().left,cssWidth:getComputedStyle(el).width,flex:getComputedStyle(el).flex})));
        }
        assert.ok(dimensions.pageWidth <= dimensions.width+1,`${name}: horizontal page overflow ${JSON.stringify(dimensions)}`);
        assert.ok(dimensions.pageHeight <= dimensions.height+1,`${name}: vertical page overflow ${JSON.stringify(dimensions)}`);
        assert.ok(dimensions.timelineBottom <= dimensions.height+1,`${name}: clipped timeline`);
        assert.ok(dimensions.footer <= dimensions.height+1,`${name}: footer clipped`);
        if (dimensions.width>=1280 && dimensions.height>=720 && dimensions.employees===4) {
            assert.ok(await page.locator('.assignment-timeline').evaluate(el=>el.scrollHeight<=el.clientHeight+1),`${name}: four rows must fit vertically`);
        }
        record(name,dimensions);
    };
    await mount();
    assert.deepEqual(await page.locator('.assignment-kpi strong').allTextContents(),['3','3','0']);
    assert.equal(await page.locator('.assignment-task').count(),11);
    record('KPI derived from day and effective shifts in Vietnam, independent of browser timezone');
    for (const [width,height] of [[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[1093,614],[911,512]]) {
        await page.setViewportSize({width,height});
        await mount();
        await fit(`Closed ${width}x${height}`);
        if (width>=1280) assert.ok(await page.locator('.assignment-timeline').evaluate(el => el.scrollWidth <= el.clientWidth+1),'full 08–20 laptop range');
        await page.locator('[data-task="bap"]').click();
        await fit(`Task detail ${width}x${height}`);
        await page.getByRole('button',{name:'Đổi nhân viên phụ trách',exact:true}).click();
        await fit(`Reassignment ${width}x${height}`);
        await page.getByRole('button',{name:'Quay lại',exact:true}).click();
        await page.getByRole('button',{name:'Hoán đổi công việc',exact:true}).click();
        await fit(`Swap ${width}x${height}`);
    }
    await page.setViewportSize({width:1366,height:768}); await mount();
    await shot('01-timeline-fixture-1366');
    await page.locator('[data-task="bong"]').click();
    assert.equal(await page.locator('[data-mode]').count(),0);
    await shot('02-running-detail-fixture-1366');
    await page.keyboard.press('Escape');
    await page.locator('[data-task="mochi"]').click();
    assert.equal(await page.locator('[data-mode]').count(),0);
    await shot('03-completed-detail-fixture-1366');
    await page.keyboard.press('Escape');
    await page.locator('[data-employee="vy"]').click();
    assert.equal(await page.getByRole('button',{name:'Hoán đổi ca làm việc'}).isDisabled(),true);
    await shot('04-employee-disabled-fixture-1366');
    record('Started/completed actions absent; shift action visible and disabled for unsupported persistence');
    await page.keyboard.press('Escape');
    await page.locator('[data-task="bap"]').click();
    await shot('05-assigned-detail-fixture-1366');
    await page.getByRole('button',{name:'Đổi nhân viên phụ trách',exact:true}).click();
    const radios = page.locator('[name="assignment-choice"]');
    assert.equal(await radios.count(),1); // Hà overlaps Miu; Vy is the only free, skilled employee in shift.
    await page.locator('[name="assignment-choice"][value="vy"]').check();
    assert.equal(await page.locator('.assignment-slot.is-choice').count(),1);
    assert.equal(await page.getByRole('button',{name:'Xác nhận',exact:true}).isDisabled(),true);
    await shot('06-reassign-preview-fixture-1366');
    await page.getByRole('button',{name:'Quay lại',exact:true}).click();
    await page.getByRole('button',{name:'Hoán đổi công việc',exact:true}).click();
    await page.locator('[name="assignment-choice"][value="miu"]').check();
    assert.equal(await page.locator('.assignment-preview').count(),1);
    await shot('07-swap-preview-fixture-1366');
    record('Preview validates shift, capability, overlap, overdue work and both swap directions; commit stays disabled');
    await page.keyboard.press('Escape');
    await page.locator('select[aria-label="Lọc công việc"]').selectOption('cleaning');
    assert.equal(await page.locator('.assignment-task').count(),0);
    assert.deepEqual(await page.locator('.assignment-kpi strong').allTextContents(),['3','3','0']);
    await page.getByRole('button',{name:'Ngày sau',exact:true}).click();
    assert.equal(await page.locator('input[type="date"]').inputValue(),'2026-12-21');
    assert.equal(await page.locator('.assignment-now:not([hidden])').count(),0);
    await page.getByRole('button',{name:'Hôm nay',exact:true}).click();
    assert.equal(await page.locator('input[type="date"]').inputValue(),'2026-12-20');
    record('Filtering preserves KPI; date navigation and today use Vietnam date; current line only on today');
    await mount();
    const task = page.locator('[data-task="bap"]');
    const before = await task.evaluate(el => {const s=getComputedStyle(el);return {border:s.borderStyle,weight:s.fontWeight,width:el.offsetWidth};});
    await task.hover(); await page.waitForTimeout(450);
    assert.equal(await page.locator('[role="tooltip"]').isVisible(),true);
    const after = await task.evaluate(el => {const s=getComputedStyle(el);return {border:s.borderStyle,weight:s.fontWeight,width:el.offsetWidth};});
    assert.deepEqual(before,after);
    await page.mouse.move(0,0); assert.equal(await page.locator('[role="tooltip"]').isVisible(),false);
    record('Delayed tooltip and stable hover typography/border/size');
    const cleaning = JSON.parse(JSON.stringify(fixture));
    cleaning.tasks.push({id:'clean',employee:'vy',date:'2026-12-20',branch:'CN01',title:'P.101',service:'Vệ sinh phòng',start:'12:00',end:'12:30',status:'assigned',kind:'cleaning',skill:'cleaning'});
    await mount(cleaning); await page.locator('[data-task="clean"]').click();
    assert.equal(await page.locator('[data-task="clean"] svg').count(),1);
    await shot('08-cleaning-detail-fixture-1366');
    cleaning.tasks.find(t=>t.id==='clean').status='completed';
    await mount(cleaning); await page.locator('[data-task="clean"]').click();
    assert.equal(await page.locator('.assignment-kpi strong').last().textContent(),'1');
    await shot('09-cleaning-completed-fixture-1366');
    record('Cleaning icon/state/KPI rendering only, fixtures supplied externally; no lifecycle or room mutation');
    const long = JSON.parse(JSON.stringify(fixture));
    for(let i=0;i<30;i++) long.employees.push({...long.employees[3],id:`extra-${i}`,name:`Nhân viên ${i}`});
    await mount(long); await page.locator('[data-task="bap"]').click();
    await page.getByRole('button',{name:'Đổi nhân viên phụ trách',exact:true}).click();
    await fit('Long selection list');
    assert.ok(await page.locator('.assignment-options').evaluate(el=>el.scrollHeight>el.clientHeight));
    record('Long candidate list scrolls separately with confirmation in viewport');
    const unsafe = JSON.parse(JSON.stringify(fixture)); unsafe.tasks[2].title='<img src=x onerror=alert(1)>';
    await mount(unsafe);
    assert.equal(await page.locator('.assignment-task img').count(),0);
    record('Escaped model text does not inject HTML');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('[data-task="bap"]').click();
    assert.equal(await page.locator('.assignment-panel').evaluate(el=>getComputedStyle(el).animationName),'none');
    record('Reduced motion disables panel animation');
    const boundary = JSON.parse(JSON.stringify(fixture));
    boundary.employees = boundary.employees.concat([
        {...boundary.employees[3],id:'wrong-branch',branch:'CN02'},
        {...boundary.employees[3],id:'inactive',active:false},
        {...boundary.employees[3],id:'wrong-role',role:'VT02'},
        {...boundary.employees[3],id:'no-skill',skills:[]},
        {...boundary.employees[3],id:'outside-shift',shifts:{'2026-12-20':{start:'14:00',end:'20:00'}}},
    ]);
    await mount(boundary); await page.locator('[data-task="bap"]').click();
    await page.getByRole('button',{name:'Đổi nhân viên phụ trách',exact:true}).click();
    assert.deepEqual(await page.locator('[name="assignment-choice"]').evaluateAll(els=>els.map(el=>el.value)),['vy']);
    record('Preview excludes inactive, different branch/role, missing capability and out-of-shift employees');
    const asymmetric = JSON.parse(JSON.stringify(fixture));
    asymmetric.tasks.find(t=>t.id==='miu').end='15:00';
    await mount(asymmetric); await page.locator('[data-task="bap"]').click();
    await page.getByRole('button',{name:'Hoán đổi công việc',exact:true}).click();
    assert.equal(await page.locator('[name="assignment-choice"][value="miu"]').count(),0);
    record('Swap preview rejects an invalid reverse transfer with unequal durations');
    await mount(fixture,'2026-12-20T00:05:00+07:00');
    assert.equal(await page.locator('input[type="date"]').inputValue(),'2026-12-20');
    assert.deepEqual(await page.locator('.assignment-kpi strong').allTextContents(),['0','3','0']);
    assert.equal(await page.locator('.assignment-now:not([hidden])').count(),0);
    await page.getByRole('button',{name:'Ngày trước',exact:true}).click();
    assert.equal(await page.locator('input[type="date"]').inputValue(),'2026-12-19');
    record('Midnight/date boundary uses full Vietnam date, never browser local day or hours alone');
    const crowded = JSON.parse(JSON.stringify(fixture));
    crowded.tasks.push({...crowded.tasks[2],id:'overlap',start:'08:00',end:'16:00'});
    await mount(crowded);
    assert.match(await page.locator('.assignment-employee').first().textContent(),/172%/);
    const positions=await page.locator('[data-task="overlap"],[data-task="bap"]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().top));
    assert.notEqual(positions[0],positions[1]);
    record('Overallocated workload remains visible above 100%; conflicting tasks get separate lanes');
    await mount();
    await page.locator('[data-employee="tu"]').click();
    await page.locator('[data-employee="tu"]').click();
    assert.equal(await page.locator('.assignment-panel').count(),0);
    await page.locator('[data-task="bap"]').focus(); await page.keyboard.press('Enter');
    assert.equal(await page.locator('.assignment-panel').count(),1);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-task="bap"]').evaluate(el=>document.activeElement===el),true);
    record('Toggle same object, keyboard Enter/Escape and restore focus');
    for (const [id,style,color] of [['bong','dashed','rgb(0, 52, 89)'],['lucky','dashed','rgb(181, 75, 75)'],['bap','solid','rgb(200, 209, 218)']]) {
        const actual=await page.locator(`[data-task="${id}"]`).evaluate(el=>{const s=getComputedStyle(el);return {style:s.borderTopStyle,color:s.borderTopColor};});
        assert.deepEqual(actual,{style,color});
    }
    record('Running/overdue/assigned border semantics match approved tokens');
    const fonts=await page.evaluate(async()=>{await document.fonts.ready;return document.fonts.check('13px Inter','Nguyễn Thảo Vy');});
    assert.equal(fonts,true);
    record('Local Inter font loaded for Vietnamese text (not a full glyph/accessibility audit)');
    assert.deepEqual(errors,[]);
    record('No JavaScript page errors in isolated assignment shell');
}
main().catch(error => { results.push({name:'Run failure',status:'FAIL',message:error.stack}); process.exitCode=1; }).finally(async()=>{
    await browser?.close(); if(server) await new Promise(resolve=>server.close(resolve));
    fs.writeFileSync(path.join(__dirname,'ui-results.json'),JSON.stringify({scope:'Presentation fixture; NOT live API/DB or authenticated E2E',results,errors},null,2));
    console.log(JSON.stringify({pass:results.filter(x=>x.status==='PASS').length,fail:results.filter(x=>x.status==='FAIL'),errors},null,2));
});
