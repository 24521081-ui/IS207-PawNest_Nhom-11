const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base='http://localhost:8013',results=[];
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();page.setDefaultTimeout(15000);
 await page.goto(base+'/index.php?trang=dang-nhap');await page.locator('[name=identifier]').fill('letan.demo@pawnest.local');await page.locator('[name=password]').fill(require('./credentials-local.cjs')());await page.locator('#auth-form [type=submit]').click();await page.waitForURL(url=>url.searchParams.get('trang')!=='dang-nhap');
 await page.goto(base+'/index.php?trang=le-tan-pos');await page.waitForLoadState('networkidle');
 const reads=await page.evaluate(async()=>{const r=[];for(const endpoint of ['kho.php?phan_he=ton-kho&action=danh-sach','san-pham.php?action=danh-sach','dich-vu-dat-lich.php?action=danh-sach','nhan-vien.php?action=danh-sach']){try{const {data}=await P.api('api/'+endpoint);r.push({endpoint,status:200,rows:data.items?.length??data.length});}catch(e){r.push({endpoint,status:e.status,message:e.message});}}return r;});results.push({name:'VT02 API contracts',reads});
 const enabled=page.locator('.pay-table [data-pay=add]:not(:disabled)');if(!await enabled.count()){results.push({name:'Cash POS',status:'BLOCKED',reason:await page.locator('#staff-main').innerText()});return;}
 const sku=await enabled.first().getAttribute('data-id');
 const readStock=()=>page.evaluate(async sku=>(await ReintegrationData.paged('kho.php?phan_he=ton-kho&action=danh-sach')).find(r=>r.Ma_SKU===sku).SL_Ton_Thuc_Te,sku);
 const before=await readStock();await enabled.first().click();await page.locator('.pay-submit').click();await page.locator('#pay-tender').fill('999999999');await page.locator('.pay-dialog-actions .pay-primary').click();await page.waitForFunction(()=>document.querySelector('.pay-dialog-actions .pay-primary')?.textContent==='Xác nhận thanh toán');
 results.push({name:'Cash POS quote',status:'PASSED',sku,before});
 if(process.env.PAWNEST_RUN_CASH!=='1')return;
 let payload;page.on('request',r=>{if(r.url().includes('phan_he=pos&action=hoan-tat'))payload=r.postDataJSON();});
 const pending=page.waitForResponse(r=>r.url().includes('phan_he=pos&action=hoan-tat')).then(r=>r.json());await page.locator('.pay-dialog-actions .pay-primary').click();const res=await pending;assert(res.success,res.message);assert.equal(res.data.Trang_Thai,'Hoàn Thành');
 const replay=await page.evaluate(async body=>(await P.api('api/kho.php?phan_he=pos&action=hoan-tat',{method:'POST',body})).data,payload);assert.equal(replay.Ma_DH,res.data.Ma_DH);assert.equal(replay.co_lap_lai,true);const after=await readStock();assert.equal(Number(before)-Number(after),1);
 results.push({name:'Cash POS complete and replay',status:'PASSED',sku,order:res.data.Ma_DH,before,after});await page.screenshot({path:path.join(__dirname,'current-cash-pos.png')});
}catch(e){results.push({name:'Business test exception',status:'FAILED',error:e.stack});}finally{await browser.close();fs.writeFileSync(path.join(__dirname,'current-business-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));}})();
