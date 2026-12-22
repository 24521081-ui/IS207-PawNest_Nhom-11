const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base='http://127.0.0.1:60972',results=[],errors=[];
const old=fs.readFileSync('C:/Users/anhhi/Documents/GitHub/PawNest-Integration/handover/fullstack-demo/smoke.cjs','utf8');
const password=process.env.PAWNEST_TEST_PASSWORD||old.match(/name=password[^;]+\.fill\('([^']+)'\)/)[1];
const pass=(name,details={})=>results.push({name,passed:true,...details});
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push({url:page.url(),stack:e.stack}));
 async function login(email){await page.goto(base+'/index.php?trang=dang-nhap');await page.locator('[name=identifier]').fill(email);await page.locator('[name=password]').fill(password);await page.locator('#auth-form [type=submit]').click();await page.waitForLoadState('networkidle');}
 await login('lt01@pawnest.test');
 if(!process.env.PAWNEST_SKIP_POS){
 await page.goto(base+'/index.php?trang=le-tan-pos');await page.waitForLoadState('networkidle');
 await page.locator('.pay-table [data-pay=add]:not(:disabled)').first().waitFor();
 const sku=await page.locator('.pay-table [data-pay=add]:not(:disabled)').first().getAttribute('data-id');
 const before=await page.evaluate(async sku=>{const rows=await ReintegrationData.paged('kho.php?phan_he=ton-kho&action=danh-sach');return rows.find(r=>r.Ma_SKU===sku).SL_Ton_Thuc_Te;},sku);
 await page.locator('.pay-table [data-pay=add]:not(:disabled)').first().click();await page.locator('.pay-submit').click();await page.locator('#pay-tender').fill('999999999');
 await page.locator('.pay-dialog-actions .pay-primary').click();await page.waitForFunction(()=>document.querySelector('.pay-dialog-actions .pay-primary')?.textContent==='Xác nhận thanh toán');
 let payload;page.on('request',r=>{if(r.url().includes('phan_he=pos&action=hoan-tat'))payload=r.postDataJSON();});
 const response=page.waitForResponse(r=>r.url().includes('phan_he=pos&action=hoan-tat'));await page.locator('.pay-dialog-actions .pay-primary').click();const raw=await (await response).json();assert.equal(raw.success,true,raw.message);assert(raw.data.Ma_DH);assert.equal(raw.data.Trang_Thai,'Hoàn Thành');
 await page.waitForSelector('#pay-dialog-title');assert.match(await page.locator('.pay-dialog').innerText(),/Thanh toán thành công/);
 const replay=await page.evaluate(async body=>(await P.api('api/kho.php?phan_he=pos&action=hoan-tat',{method:'POST',body})).data,payload);assert.equal(replay.Ma_DH,raw.data.Ma_DH);assert.equal(replay.co_lap_lai,true);
 const after=await page.evaluate(async sku=>{const rows=await ReintegrationData.paged('kho.php?phan_he=ton-kho&action=danh-sach');return rows.find(r=>r.Ma_SKU===sku).SL_Ton_Thuc_Te;},sku);assert.equal(Number(before)-Number(after),1);pass('New payment UI: quote, cash POS, repeat request, stock changes once',{sku,order:raw.data.Ma_DH,before,after});
 await page.screenshot({path:path.join(__dirname,'VT02-pos-success.png')});
 }
 await page.evaluate(()=>P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'}));await login('ql01@pawnest.test');
 for(const [route,selector] of [['branch-dashboard&workspace=employees','#branch-employees tbody tr'],['branch-dashboard&workspace=info','.bi-identity'],['branch-rooms','[data-room]'],['branch-dashboard&view=services','.bs-table tbody tr'],['branch-dashboard&workspace=inventory','.bg-table tbody tr']]){
  await page.goto(base+'/index.php?trang='+route);await page.waitForLoadState('networkidle');const count=await page.locator(selector).count();results.push({name:'VT05 live '+route,passed:count>0,count,text:(await page.locator('#staff-main').innerText()).slice(-250)});
 }
 await page.evaluate(()=>P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'}));await login('admin@pawnest.test');await page.goto(base+'/index.php?trang=system-dashboard&workspace=workforce');await page.waitForLoadState('networkidle');assert(await page.locator('#hr-structure-table tbody [data-branch-row]').count()>0);await page.locator('#hr-tab-directory').click();await page.waitForLoadState('networkidle');assert(await page.locator('#hr-directory-table tbody [data-employee-row]').count()>0);pass('VT06 personnel overview and directory use existing real APIs');await page.screenshot({path:path.join(__dirname,'VT06-personnel.png')});
 await page.evaluate(()=>P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'}));await login('cs01@pawnest.test');
 const denied=await page.evaluate(async()=>{try{await P.api('api/nhan-vien.php?action=danh-sach');return 200;}catch(e){return e.status;}});assert.equal(denied,403);pass('VT03 cannot read management employee API');
}catch(e){results.push({name:'Live test exception',passed:false,error:e.stack});}finally{await browser.close();fs.writeFileSync(path.join(__dirname,'live-results.json'),JSON.stringify({results,errors},null,2));console.log(JSON.stringify({results,errors},null,2));if(errors.length||results.some(r=>!r.passed))process.exitCode=1;}})();
