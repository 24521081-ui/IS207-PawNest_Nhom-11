const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const cases=JSON.parse(fs.readFileSync(path.join(__dirname,'../route-integration-audit/evidence.json'),'utf8')).render;
const results=[],errors=[]; const origin='http://127.0.0.1:60963';
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:1366,height:768}});
 let current='';page.on('pageerror',e=>errors.push({route:current,error:e.message}));
 for(const item of cases){current=new URLSearchParams(item.query).toString();await page.goto(origin+'/index.php?'+current);await page.waitForTimeout(90);
 const data=await page.evaluate(()=>({headers:document.querySelectorAll('.staff-topbar').length,sidebars:document.querySelectorAll('.staff-sidebar').length,footers:document.querySelectorAll('.staff-footer').length,logo:!!document.querySelector('.staff-brand-mark'),active:[...document.querySelectorAll('.staff-nav [aria-current=page]')].map(n=>n.textContent.trim()),links:[...document.querySelectorAll('.staff-nav a')].map(n=>n.href),background:getComputedStyle(document.querySelector('.staff-sidebar')).backgroundColor,sidebarWidth:document.querySelector('.staff-sidebar').getBoundingClientRect().width,overflow:document.documentElement.scrollWidth>innerWidth+1,h1:document.querySelector('h1')?.textContent}));
 results.push({route:current,...data,pass:data.headers===1&&data.sidebars===1&&data.footers===1&&data.logo&&data.active.length===1&&data.links.length===new Set(data.links).size&&!data.overflow});
 }
 // Visit every merged sidebar entry, including routes absent from the old reduced menu.
 for(const role of ['VT02','VT03','VT04','VT05','VT06']){
 const start={VT02:'le-tan-pos',VT03:'care-assignments',VT04:'warehouse-dashboard',VT05:'branch-dashboard',VT06:'system-dashboard'}[role];
 await page.goto(origin+`/index.php?trang=${start}&previewRole=${role}`);
 const links=await page.locator('.staff-nav a').evaluateAll(ns=>ns.map(n=>({url:n.href,label:n.textContent.trim()})));
 for(const link of links){current=role+' menu '+link.label;await page.goto(link.url);await page.waitForTimeout(50);const active=await page.locator('.staff-nav [aria-current=page]').allTextContents();results.push({route:current,pass:active.length===1&&active[0].trim()===link.label});}
 }
 // Changing modern content tabs must preserve exactly one original shell.
 for(const [route,role,selector] of [['le-tan-pos','VT02','#reception-payment [role=tab]'],['branch-dashboard&view=products','VT05','.bg-tabs [role=tab]'],['system-employees','VT06','[data-hr-tab]'],['system-dashboard','VT06','.exec-tabs [role=tab]']]){
 current=role+' content tabs';await page.goto(origin+`/index.php?trang=${route}&previewRole=${role}`);const tabs=page.locator(selector);const count=await tabs.count();
 results.push({route:current+' available',pass:count>=2});
 for(let i=0;i<count;i++){await tabs.nth(i).click();await page.waitForTimeout(70);results.push({route:current+' '+i,pass:await page.locator('.staff-topbar').count()===1&&await page.locator('.staff-sidebar').count()===1&&await page.locator('.staff-footer').count()===1});}
 }
 for(const role of ['VT02','VT03','VT04','VT05','VT06']){
 const route={VT02:'le-tan-tong-quan',VT03:'care-assignments',VT04:'warehouse-dashboard',VT05:'branch-dashboard',VT06:'system-dashboard'}[role];current=role;
 for(const width of [1280,1366,1440,1920,800,390]){await page.setViewportSize({width,height:width===1280?720:width===1366?768:width===1920?1080:900});await page.goto(origin+`/index.php?trang=${route}&previewRole=${role}`);await page.waitForTimeout(100);
 results.push({route:role+' responsive '+width,pass:await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)});
 if(width<=800){await page.locator('#staff-menu-toggle').click();await page.waitForTimeout(260);const visible=await page.locator('#staff-sidebar').evaluate(n=>n.getBoundingClientRect().x>=-1);await page.keyboard.press('Escape');await page.waitForTimeout(260);results.push({route:role+' mobile menu '+width,pass:visible&&!await page.locator('#staff-sidebar').evaluate(n=>n.classList.contains('is-open'))});}
 else await page.screenshot({path:path.join(__dirname,`${role}-${width}.png`),fullPage:true});
 }
 }
 await browser.close();fs.writeFileSync(path.join(__dirname,'browser-results.json'),JSON.stringify({results,errors},null,2));console.log(JSON.stringify({cases:results.length,failed:results.filter(r=>!r.pass),errors}));
})().catch(e=>{console.error(e);process.exitCode=1;});
