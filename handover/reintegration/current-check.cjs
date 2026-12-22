const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base='http://localhost:8013',out=__dirname;
const roles=process.env.PAWNEST_TEST_PASSWORD?['VT02','VT03','VT04','VT05','VT06']:['VT02'];
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});const results=[];
 try{for(const role of roles){
  const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();page.setDefaultTimeout(15000);
  const email=process.env.PAWNEST_TEST_PASSWORD?'test.'+role.toLowerCase()+'@pawnest.local':'letan.demo@pawnest.local';
  const password=process.env.PAWNEST_TEST_PASSWORD||require('./credentials-local.cjs')();
  const r={role,email,errors:[],httpErrors:[],routes:[],checks:[]};results.push(r);
  page.on('pageerror',e=>r.errors.push({url:page.url(),message:e.message}));page.on('response',res=>{if(res.status()>=400)r.httpErrors.push({url:res.url().replace(base,''),status:res.status()});});
  try{
   await page.goto(base+'/index.php?trang=dang-nhap');
   const guest=await context.request.get(base+'/api/xac-thuc.php?action=thong-tin-ca-nhan');const bootstrap=await guest.json();assert.equal(guest.status(),401);assert(bootstrap.csrf_token);r.checks.push({name:'guest-bootstrap',status:guest.status()});
   const noCsrf=await context.request.post(base+'/api/xac-thuc.php?action=dang-nhap',{data:{identifier:email,password}});assert.equal(noCsrf.status(),403);r.checks.push({name:'missing-csrf',status:noCsrf.status()});
   const wrongPassword=await context.request.post(base+'/api/xac-thuc.php?action=dang-nhap',{headers:{'X-CSRF-Token':bootstrap.csrf_token},data:{identifier:email,password:'intentionally-incorrect-functional-check'}});assert.equal(wrongPassword.status(),401);r.checks.push({name:'incorrect-password',status:wrongPassword.status()});
   const asset=await context.request.get(base+'/js/ReintegrationData.js');
   r.correctWorktree=asset.status()===200&&crypto.createHash('sha256').update(await asset.body()).digest('hex')===crypto.createHash('sha256').update(fs.readFileSync(path.join(out,'../../public/js/ReintegrationData.js'))).digest('hex');
   assert(r.correctWorktree,'8013 must serve this worktree');
   await page.locator('[name=identifier]').fill(email);await page.locator('[name=password]').fill(password);
   const pending=page.waitForResponse(res=>res.url().includes('xac-thuc.php?action=dang-nhap')).then(res=>res.status());
   await page.locator('#auth-form [type=submit]').click();const status=await pending;r.login={status};assert.equal(status,200,'Login failed');
   await page.waitForURL(url=>!url.searchParams.get('trang')?.includes('dang-nhap'));await page.waitForLoadState('networkidle');
   r.me=await page.evaluate(async()=>{const res=await P.api('api/xac-thuc.php?action=thong-tin-ca-nhan');return {role:res.data.Ma_VT,branch:res.data.Ma_CN};});assert.equal(r.me.role,role);
   const links=await page.locator('.staff-nav a').evaluateAll(nodes=>nodes.map(n=>({url:n.href,label:n.textContent.trim()})));
   for(const link of links){const response=await page.goto(link.url);await page.waitForLoadState('networkidle');const data=await page.evaluate(()=>({header:document.querySelectorAll('.staff-topbar').length,sidebar:document.querySelectorAll('.staff-sidebar').length,footer:document.querySelectorAll('.staff-footer').length,active:[...document.querySelectorAll('.staff-nav [aria-current=page]')].map(x=>x.textContent.trim()),text:document.querySelector('#staff-main')?.innerText.slice(-350)}));r.routes.push({label:link.label,url:page.url().replace(base,''),status:response.status(),...data});}
   const route={VT02:'le-tan-lich-dat',VT03:'care-dashboard',VT04:'warehouse-dashboard',VT05:'branch-dashboard',VT06:'system-dashboard'}[role];
   for(const width of [1440,390]){await page.setViewportSize({width,height:900});await page.goto(base+'/index.php?trang='+route);await page.waitForLoadState('networkidle');r.checks.push({name:'responsive',width,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});await page.screenshot({path:path.join(out,'current-'+role+'-'+width+'.png'),fullPage:true});}
   await page.reload();r.checks.push({name:'refresh',passed:!page.url().includes('dang-nhap')});
   const wrong=await context.request.get(base+'/index.php?trang='+(role==='VT06'?'branch-dashboard':'system-dashboard'));r.checks.push({name:'wrong-role',status:wrong.status()});
   await page.evaluate(()=>P.api('api/xac-thuc.php?action=dang-xuat',{method:'POST'}));const me=await context.request.get(base+'/api/xac-thuc.php?action=thong-tin-ca-nhan');r.checks.push({name:'logout',status:me.status()});
  }catch(e){r.failure=e.stack;}
  r.status=r.failure?'FAILED':r.httpErrors.some(x=>x.status>=500)?'PARTIAL':'PASSED';
  await context.close();fs.writeFileSync(path.join(out,'current-browser-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({role,email,status:r.status,login:r.login,failure:r.failure,errors:r.errors,routes:r.routes.length,http500:r.httpErrors.filter(x=>x.status>=500).length,checks:r.checks}));
 }}finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
