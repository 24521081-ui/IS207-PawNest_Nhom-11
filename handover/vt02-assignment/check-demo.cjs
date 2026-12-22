const {chromium} = require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch({channel:'chrome',headless:true});
    try {
        const page = await browser.newPage({viewport:{width:1366,height:768}});
        const errors = [];
        page.on('pageerror',e => errors.push(e.message));
        await page.goto(process.argv[2]);
        await page.waitForSelector('.assignment-task');
        assert.equal(await page.locator('.assignment-task').count(),11);
        await page.locator('[data-task="bap"]').click();
        assert.equal(await page.locator('.assignment-panel').count(),1);
        assert.deepEqual(errors,[]);
        console.log('Demo smoke PASS: 11 tasks, task panel, no JavaScript errors.');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
