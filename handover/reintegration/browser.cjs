const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base='http://127.0.0.1:60972',out=__dirname;
const old=fs.readFileSync('C:/Users/anhhi/Documents/GitHub/PawNest-Integration/handover/fullstack-demo/smoke.cjs','utf8');
const password=process.env.PAWNEST_TEST_PASSWORD||old.match(/name=password[^;]+\.fill\('([^']+)'\)/)[1];
const roles=[['VT02','lt01@pawnest.test','le-tan-lich-dat'],['VT03','cs01@pawnest.test','care-dashboard'],['VT04','k01@pawnest.test','warehouse-dashboard'],['VT05','ql01@pawnest.test','branch-dashboard'],['VT06','admin@pawnest.test','system-dashboard']];
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true});const results=[];
for(const [role,email,route] of roles){
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],failed=[],apis=[];
 page.on('pageerror',e=>errors.push({url:page.url(),stack:e.stack}));page.on('response',r=>{if(r.status()>=400)failed.push({url:r.url().replace(base,''),status:r.status()});if(r.url().includes('/api/'))apis.push({url:r.url().replace(base,''),status:r.status()});});
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await page.goto(base+'/index.php?trang=dang-nhap');
 await page.locator('[name=identifier]').fill(email);await page.locator('[name=password]').fill(password);await page.locator('#auth-form [type=submit]').click();await page.waitForTimeout(700);
 const login=!page.url().includes('dang-nhap');
 await page.goto(base+'/index.php?trang='+route);await page.waitForTimeout(1000);
 await page.screenshot({path:path.join(out,role+'-1440.png'),fullPage:true});
 const links=await page.locator('.staff-nav a').evaluateAll(nodes=>nodes.map(n=>({href:n.href,label:n.textContent.trim()})));
 const navigations=[];
 for(const link of links){await page.goto(link.href);await page.waitForLoadState('networkidle');navigations.push({label:link.label,route:page.url().replace(base,''),shells:await page.locator('.staff-sidebar').count(),text:(await page.locator('#staff-main').innerText().catch(()=>page.locator('body').innerText())).slice(0,220)});}
 const responsive=[];
 for(const width of [1366,800,390]){await page.setViewportSize({width,height:900});await page.goto(base+'/index.php?trang='+route);await page.waitForTimeout(350);responsive.push({width,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});if(width===390)await page.screenshot({path:path.join(out,role+'-390.png'),fullPage:true});}
 await page.goto(base+'/index.php?trang='+route);await page.reload();const refresh=!page.url().includes('dang-nhap');
 const logout=await page.evaluate(async()=>{try{await P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'});return true;}catch{return false;}});
 await page.goto(base+'/index.php?trang='+route);const logoutProtected=page.url().includes('dang-nhap');
 results.push({role,email,login,refresh,logout,logoutProtected,links:links.length,duplicateLinks:links.length-new Set(links.map(n=>n.href)).size,navigations,responsive,errors,failed,apis});await page.close();
 fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(results,null,2));
 console.log(JSON.stringify({role,login,errors,failed:failed.filter(x=>x.status>=500),responsive}));
}
await browser.close();
})().catch(e=>{console.error(e.message);process.exitCode=1;});
