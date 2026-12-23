const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),path=require('path');
const output=path.join(__dirname,'staff-workspace');fs.mkdirSync(output,{recursive:true});
const routes=['warehouse-dashboard','warehouse-inventory','warehouse-inbound','warehouse-stocktake','warehouse-movements'];
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'}),context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[],results=[];
 page.on('pageerror',e=>{console.log('PAGEERROR',e.message);errors.push({url:page.url(),message:e.message,stack:e.stack});});
 console.log('Browser ready');
 await page.goto('http://127.0.0.1:8016/index.php?trang=dang-nhap&next=warehouse-dashboard');
 await page.locator('[name=identifier]').fill('kho.demo@pawnest.test');await page.locator('[name=password]').fill('PawNestKho!2026');await page.locator('button[type=submit]').click();await page.waitForURL(u=>u.searchParams.get('trang')==='warehouse-dashboard');await page.waitForLoadState('networkidle');
 fs.writeFileSync(path.join(output,'overview-geometry.json'),JSON.stringify(await page.locator('#wo-low').evaluate(n=>[n,...n.querySelectorAll('*')].map(n=>({tag:n.tagName,c:n.className,text:n.innerText?.slice(0,30),rect:n.getBoundingClientRect().toJSON(),css:{width:getComputedStyle(n).width,min:getComputedStyle(n).minWidth,padding:getComputedStyle(n).padding,box:getComputedStyle(n).boxSizing}}))),null,2));
 for(const [width,height] of (process.env.STAFF_QUICK?[]:[[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080]])){
  await page.setViewportSize({width,height});
  for(const route of routes){
   await page.goto('http://127.0.0.1:8016/index.php?trang='+route);await page.waitForLoadState('networkidle');
   const data=await page.evaluate(()=>({title:document.title,menus:[...document.querySelectorAll('.desktop-nav a')].map(a=>a.title),active:document.querySelectorAll('.desktop-nav [aria-current=page]').length,body:{w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight},viewport:{w:innerWidth,h:innerHeight},main:{h:document.querySelector('#staff-main').clientHeight,scroll:document.querySelector('#staff-main').scrollHeight},overflow:[...document.querySelectorAll('#staff-main *')].filter(n=>n.getClientRects().length&&n.scrollWidth>n.clientWidth+2&&getComputedStyle(n).overflowX==='auto').map(n=>({tag:n.tagName,id:n.id,class:n.className,w:n.clientWidth,scroll:n.scrollWidth})),lists:[...document.querySelectorAll('.wi-table-scroll,.wr-scroll,#wo-low,#wo-docs,#wo-activity')].filter(n=>n.getClientRects().length).map(n=>({id:n.id,class:n.className,client:n.clientHeight,scroll:n.scrollHeight})),rows:document.querySelectorAll('tbody tr').length,text:document.querySelector('#staff-main').innerText}));
   results.push({width,height,route,...data});await page.screenshot({animations:'disabled',path:path.join(output,route+'-'+width+'.png')});
  }
 }
 if(results.length)fs.writeFileSync(path.join(output,'viewports.json'),JSON.stringify({results,errors},null,2));
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://127.0.0.1:8016/index.php?trang=warehouse-stocktake');await page.waitForLoadState('networkidle');await page.locator('#wc-create').click();await page.screenshot({animations:'disabled',path:path.join(output,'count-create.png')});await page.getByRole('dialog',{name:'Lập phiếu kiểm kê'}).getByRole('button',{name:'Hủy',exact:true}).click();
 await page.locator('[data-wc-detail="VT04-KK2"]').click();await page.screenshot({animations:'disabled',path:path.join(output,'count-detail.png')});await page.getByRole('button',{name:'Ghi kết quả kiểm đếm',exact:true}).click();await page.locator('#warehouse-count-edit').waitFor();await page.screenshot({animations:'disabled',path:path.join(output,'count-edit.png')});await page.locator('dialog[open] header button').click();
 await page.goto('http://127.0.0.1:8016/index.php?trang=warehouse-inventory');await page.waitForLoadState('networkidle');await page.locator('#wi-search').fill('SKU041');await page.locator('#wi-rows [data-detail]').click();await page.screenshot({animations:'disabled',path:path.join(output,'inventory-detail.png')});await page.locator('dialog[open] header button').click();
 await page.locator('.desktop-nav a[href*="warehouse-inbound"]').click();await page.locator('[data-receipt="VT04-N15"]').click();await page.screenshot({animations:'disabled',path:path.join(output,'receipt-detail.png')});
 await page.goto('http://127.0.0.1:8016/index.php?trang=warehouse-movements');await page.waitForLoadState('networkidle');await page.locator('#wm-rows tr').first().click();await page.screenshot({animations:'disabled',path:path.join(output,'movement-detail.png')});
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({results,errors},null,2));console.log(JSON.stringify({errors,results:results.map(({text,...r})=>r)},null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
