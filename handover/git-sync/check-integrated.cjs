const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base='http://127.0.0.1:60924',results=[],errors=[];
const pass=name=>results.push({name,status:'PASS'});
async function main(){
    const browser=await chromium.launch({channel:'chrome',headless:true});
    try{
        const page=await browser.newPage({viewport:{width:1366,height:768}});
        page.on('pageerror',e=>errors.push(e.message));
        const protectedRoute=await page.request.get(base+'/index.php?trang=le-tan-lich-dat&tab=rooms',{maxRedirects:0});
        assert.equal(protectedRoute.status(),302);
        assert.match(protectedRoute.headers().location,/dang-nhap/);
        pass('Real UI room route requires login without explicit local development preview');
        for(const route of ['api/phong.php?action=danh-sach','api/phong.php?action=chi-tiet&ma_phong=P001','api/loai-phong.php?action=danh-sach','api/auth.php?action=me']){
            const response=await page.request.get(base+'/'+route);
            assert.equal(response.status(),401,route);
            const body=await response.json();assert.equal(body.success,false);
        }
        pass('Upstream room/type/Auth read APIs run and return 401 without a real session');
        await page.goto(base+'/index.php?trang=le-tan-lich-dat&tab=rooms&previewRole=VT02');
        await page.waitForSelector('.rm-counts');
        assert.equal(await page.locator('h1').textContent(),'Phòng lưu trú');
        assert.deepEqual(await page.locator('.rm-counts strong').allTextContents(),['—','—','—']);
        assert.match(await page.locator('.rm-empty').textContent(),/Chưa kết nối/);
        pass('Actual PHP entry point renders refined room UI honestly without a monitoring source');
        await page.goto(base+'/__room-demo');await page.waitForSelector('.rm-tile');
        assert.equal(await page.locator('.rm-tile').count(),18);
        assert.deepEqual(await page.locator('.rm-counts strong').allTextContents(),['15','2','1']);
        await page.screenshot({path:path.join(__dirname,'integrated-rooms-1366.png')});
        await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(150);
        await page.screenshot({path:path.join(__dirname,'integrated-rooms-1440.png')});
        await page.locator('[data-room="nest-1"]').click();
        assert.match(await page.locator('.rm-panel').textContent(),/Nguyễn Hoàng Mai/);
        await page.locator('[data-view="diary"]').click();
        assert.match(await page.locator('.rm-panel').textContent(),/Cho ăn bữa sáng/);
        await page.locator('[data-back]').click();await page.locator('[data-view="history"]').click();
        assert.equal(await page.locator('.rm-history').count(),60);
        await page.waitForTimeout(280);await page.screenshot({path:path.join(__dirname,'integrated-history.png')});
        await page.keyboard.press('Escape');assert.equal(await page.locator('.rm-panel').count(),0);
        pass('Actual PHP shell plus isolated fixture: 18 rooms, diary, 60 completed history entries, Escape');
        for(const [query,selector] of [
            ['trang=le-tan-tong-quan&tab=overview&previewRole=VT02','.reception-dashboard'],
            ['trang=le-tan-lich-dat&previewRole=VT02','#reception-calendar'],
            ['trang=le-tan-lich-dat&tab=assignments&previewRole=VT02','#reception-assignment']
        ]){
            const response=await page.goto(base+'/index.php?'+query);
            assert.equal(response.status(),200);await page.waitForSelector(selector);
        }
        pass('Overview, Calendar and Assignment load through real PHP routing');
        await page.goto(base+'/index.php?trang=dang-nhap');await page.waitForSelector('#auth-form');
        assert.equal(await page.locator('input[name=email]').count(),1);
        pass('Real login page renders with upstream Auth backend available; no credentials submitted');
        assert.deepEqual(errors,[]);pass('No browser JavaScript exceptions across integrated routes');
    }finally{await browser.close();}
    const report={base,results,errors,limits:['No database credentials configured; authenticated DB/business E2E not performed','Demo route injects fixtures only into local preview UI; upstream API/Auth is unmodified','No DB migrations, seed or business writes performed']};
    fs.writeFileSync(path.join(__dirname,'integrated-results.json'),JSON.stringify(report,null,2));
    console.log(JSON.stringify({passed:results.length,errors,base}));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
