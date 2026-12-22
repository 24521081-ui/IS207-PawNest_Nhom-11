const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true});const results=[];
fs.mkdirSync(path.join(__dirname,'screenshots'),{recursive:true});
for(const [role,route] of [['VT02','le-tan-lich-dat'],['VT03','care-assignments'],['VT04','warehouse-dashboard'],['VT05','branch-dashboard'],['VT06','system-dashboard']]){
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const response=await page.goto('http://127.0.0.1:60938/index.php?trang='+route+'&previewRole='+role);await page.waitForTimeout(800);
let check=await page.locator('.sample-bar').count()===1;
let details={};
if(role==='VT02'){details.calendarGroups=await page.locator('#reception-calendar [data-group]').count();details.bookings=(await (await page.request.get('http://127.0.0.1:60938/calendar-fixture.json')).json()).bookings.length;check=check&&details.calendarGroups>0&&details.bookings===78;}
if(role==='VT03'){details.rows=await page.locator('tbody tr').count();check=check&&details.rows>=18;}
if(role==='VT04'){details.rows=await page.locator('#wo-low tbody tr').count();Object.assign(details,await page.evaluate(()=>({sku:window.warehouseOverviewFixture?.inventory.length,receipts:window.warehouseReceiptFixture?.receipts.length,counts:window.warehouseCountFixture?.length})));check=check&&details.rows>0&&details.sku===84&&details.receipts===23&&details.counts===16;}
if(role==='VT05'){
details.revenue=await page.locator('[data-kpi="revenue"] .vt05-value').textContent();check=check&&details.revenue==='128,5 tr';
await page.locator('[data-source="blue"]').click();details.donutSelected=await page.locator('[data-source="blue"]').getAttribute('aria-pressed')==='true';check=check&&details.donutSelected;
await page.selectOption('#vt05-period','last7');details.periodRevenue=await page.locator('[data-kpi="revenue"] .vt05-value').textContent();check=check&&details.periodRevenue!=='128,5 tr';await page.selectOption('#vt05-period','month');
await page.locator('.vt05-action[data-panel="receipts"]').click();details.receipts=await page.locator('.sample-detail').count();check=check&&details.receipts===12;await page.keyboard.press('Escape');details.employees=await page.locator('[data-sample-employee]').count();check=check&&details.employees===8;
await page.locator('[data-sample-employee="0"]').click();details.staffPanel=await page.locator('.vt05-panel-body').innerText();check=check&&details.staffPanel.includes('Grooming:');details.staffPanel=details.staffPanel.includes('Grooming:');await page.keyboard.press('Escape');
}
if(role==='VT06'){details.content=(await page.locator('#admin-console').innerText()).slice(0,2000);details.cn03=await page.locator('tbody tr').filter({hasText:'PawNest Quận 7'}).innerText();check=check&&!details.cn03.includes('—');}
await page.screenshot({path:path.join(__dirname,'screenshots',role+'.png'),fullPage:true});results.push({role,status:response.status()===200&&check&&errors.length===0?'PASS':'FAIL',errors,details});await page.close();
}
const blocked=await fetch('http://127.0.0.1:60938/api/auth.php?action=logout',{method:'POST'});results.push({test:'POST API blocked',status:blocked.status===405?'PASS':'FAIL'});
{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:60938/index.php?trang=le-tan-tong-quan&tab=overview&previewRole=VT02');
 await page.locator('.reception-dashboard[data-ready="true"]').waitFor();
 const summary=await page.locator('.reception-dashboard').innerText();
 const revenue=await page.locator('.reception-revenue strong').textContent();
 const rooms=await page.locator('.reception-ring-total').textContent();
 const activity=await page.locator('.reception-activity li').count();
 const bars=await page.locator('.reception-chart-group').count();
 await page.screenshot({path:path.join(__dirname,'screenshots','VT02-overview.png'),fullPage:true});
 results.push({test:'VT02 Overview sample',status:revenue==='8.450.000'&&rooms==='18'&&activity>0&&bars===4&&!summary.includes('Chưa kết nối')&&errors.length===0?'PASS':'FAIL',revenue,rooms,activity,bars,errors});
 await page.locator('.reception-section-heading a').click();await page.locator('#reception-calendar [data-group]').first().waitFor();
 await page.locator('.staff-nav a').filter({hasText:'Tổng quan'}).click();await page.locator('.reception-dashboard[data-ready="true"]').waitFor();
 results.push({test:'VT02 Overview -> Calendar -> Overview keeps sample',status:(await page.locator('.reception-revenue strong').textContent())==='8.450.000'?'PASS':'FAIL'});
 await page.locator('.reception-rooms>a').click();await page.locator('#reception-rooms [data-room]').first().waitFor();
 const cards=await page.locator('#reception-rooms [data-room]').count();
 await page.screenshot({path:path.join(__dirname,'screenshots','VT02-rooms.png'),fullPage:true});
 results.push({test:'VT02 Rooms sample via Overview link',status:cards===18?'PASS':'FAIL',cards});
 await page.close();
}
const original=await (await fetch('http://127.0.0.1:60937/index.php?trang=branch-dashboard&previewRole=VT05')).text();results.push({test:'Original VT05 has no sample loader',status:!original.includes('/extra-data.js')&&!original.includes('/sample.js')?'PASS':'FAIL'});
await browser.close();fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));if(results.some(x=>x.status==='FAIL'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
