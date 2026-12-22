const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const out=__dirname, origin='http://127.0.0.1:60937', route=origin+'/index.php?trang=branch-dashboard&previewRole=VT05';
const results=[],errors=[],requests=[];
function check(name,value){results.push({name,status:value?'PASS':'FAIL'});}
(async()=>{
 fs.mkdirSync(path.join(out,'screenshots'),{recursive:true});
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>requests.push(request.url()));
 const shot=async name=>page.screenshot({path:path.join(out,'screenshots',name+'.png'),fullPage:true});
 const start=Date.now();await page.goto(route);await page.locator('#vt05-overview').waitFor();
 const loadMs=Date.now()-start;
 check('VT05 root mounts',await page.locator('#vt05-overview').count()===1);
 check('Four KPI correct order',(await page.locator('[data-kpi] h3').allTextContents()).join('|')==='Doanh thu|Lợi nhuận gộp|Đơn hàng|Lượt thú cưng phục vụ');
 check('Default month',await page.locator('#vt05-period').inputValue()==='month');
 check('No business zero fallback',(await page.locator('.vt05-value').allTextContents()).every(x=>x==='—'));
 check('No StaffDemo Management AdminConsole execution',await page.locator('script[src*="StaffDemo"],script[src*="Management.js"],script[src*="AdminConsole.js"]').count()===0);
 check('Session branch code instead of hardcoded name',!(await page.locator('.staff-role-card').textContent()).includes('Thảo Điền'));
 await shot('01-default-blocked');
 await page.locator('#staff-menu-toggle').click();check('Sidebar collapses',await page.locator('.staff-shell.is-collapsed').count()===1);await shot('02-sidebar-collapsed');await page.locator('#staff-menu-toggle').click();
 await page.locator('#vt05-period').focus();await shot('03-period-focus');
 const ops=await page.locator('.vt05-operations').textContent();
 for(const [value,name] of [['today','04-today-blocked'],['last7','05-last7-blocked'],['previousMonth','06-previous-month-blocked']]){await page.selectOption('#vt05-period',value);await shot(name);check('Period '+value,await page.locator('#vt05-range').textContent()!==''&&await page.locator('.vt05-operations').textContent()===ops);}
 await page.selectOption('#vt05-period','month');
 await page.locator('[data-kpi="profit"] .vt05-tip-anchor').focus();check('Tooltip on focus',await page.locator('#vt05-tip-profit').isVisible());await shot('07-profit-blocked-tooltip');await page.keyboard.press('Escape');check('Tooltip dismisses Escape',!await page.locator('#vt05-tip-profit').isVisible());
 await page.locator('#vt05-period').focus();await shot('08-line-unavailable');await shot('09-donut-unavailable');
 check('Unavailable donut legend disabled',await page.locator('[data-source]:disabled').count()===3);await shot('10-legend-disabled');
 const rect=await page.locator('.vt05-middle').boundingBox();
 for(const [key,name] of [['receipts','11-panel-receipts-blocked'],['counts','12-panel-counts-blocked'],['late','13-panel-late-blocked'],['stock','14-panel-stock-blocked']]){await page.locator((key==='receipts'?'.vt05-action':'.vt05-panel-groups button')+'[data-panel="'+key+'"]').click();check('Panel '+key,await page.locator('#vt05-panel').isVisible());await shot(name);}
 const rectAfter=await page.locator('.vt05-middle').boundingBox();check('Panel overlays without moving dashboard',JSON.stringify(rect)===JSON.stringify(rectAfter));
 await page.locator('.vt05-panel-groups [data-panel="stock"]').click();check('Same group closes panel',!await page.locator('#vt05-panel').isVisible());
 await page.locator('.vt05-action[data-panel="receipts"]').click();await page.keyboard.press('Escape');check('Panel Escape close restores focus',!await page.locator('#vt05-panel').isVisible()&&await page.locator('.vt05-action[data-panel="receipts"]').evaluate(el=>el===document.activeElement));
 await page.locator('.vt05-action[data-panel="counts"]').click();await page.locator('#vt05-panel-close').click();check('Panel X closes',!await page.locator('#vt05-panel').isVisible());
 await shot('15-workload-unavailable');await shot('16-whole-dashboard-blocked');
 for(const [w,h,name] of [[1366,768,'17-laptop-1366'],[1920,1080,'18-desktop-1920'],[390,844,'19-mobile-390'],[960,600,'20-effective-150-percent-1440']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(250);await shot(name);check('No horizontal overflow '+w,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(w===390){console.log(await page.locator('#staff-sidebar').evaluate(el=>({transform:getComputedStyle(el).transform,cls:el.className,left:el.getBoundingClientRect().left})));}}
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.vt05-action[data-panel="receipts"]').click();check('Reduced motion disables panel animation',await page.locator('#vt05-panel').evaluate(el=>getComputedStyle(el).animationName==='none'));await shot('21-reduced-motion-panel');
 // No credentials, no seeded accounts and no database writes. Preview cannot certify live ACL.
 const noAuth=await page.request.get(origin+'/index.php?trang=branch-dashboard',{maxRedirects:0});check('Unauthenticated route redirects',noAuth.status()===302);
 check('No analytics requests',requests.every(url=>!url.includes('/api/')));
 check('No JS errors',errors.length===0);
 const report={environment:'Local development preview only; no live dataset',loadMs,requestCount:requests.length,errors,results};
 fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(report,null,2));
 await browser.close();console.log(JSON.stringify(report,null,2));
 if(results.some(x=>x.status==='FAIL'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
