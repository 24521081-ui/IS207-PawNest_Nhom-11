const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
    const browser=await chromium.launch({channel:'chrome',headless:true});
    try{
        const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        await page.goto(new URL('/calendar',process.argv[2]).href);
        const group=page.locator('[data-group="2026-12-20:540"]');
        await group.waitFor();assert.match(await group.textContent(),/6 lịch hẹn/);
        await group.click();await page.locator('[data-booking="B0"]').click();await page.locator('[data-edit]').click();
        assert.equal(await page.getByRole('button',{name:'Xác nhận đổi lịch',exact:true}).isDisabled(),true);
        assert.match(await page.locator('#reception-clock').textContent(),/UI fixture/);
        await page.getByRole('link',{name:'Lịch hẹn',exact:true}).click();
        await group.waitFor();assert.match(await group.textContent(),/6 lịch hẹn/);
        await page.locator('[aria-label="Chế độ xem"]').selectOption('day');
        assert.ok(await page.locator('.calendar-list tbody tr').count()>0);
        assert.deepEqual(errors,[]);
        console.log('Calendar demo smoke PASS: group/detail/reschedule preview, no JavaScript errors, no enabled mutation.');
    }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
