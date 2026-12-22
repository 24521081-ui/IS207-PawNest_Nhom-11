const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base='http://localhost:8012',out=__dirname;
(async()=>{
 if(!process.env.PAWNEST_TEST_PASSWORD)throw Error('User-supplied password environment value required.');
 const targets=JSON.parse(fs.readFileSync(path.join(out,'reset-five-results.json'),'utf8')).targets.sort((a,b)=>a.role.localeCompare(b.role));
 const browser=await chromium.launch({channel:'msedge',headless:true});const results=[];
 try{
 for(const target of targets){
 const context=await browser.newContext({viewport:{width:1366,height:768}});const page=await context.newPage();page.setDefaultTimeout(15000);
 const result={email:target.email,role:target.role,login:null,sidebar:[],errors:[],unexpectedWrites:[]};results.push(result);
 page.on('pageerror',error=>result.errors.push({url:page.url(),message:error.message}));
 page.on('request',request=>{if(!['GET','HEAD','OPTIONS'].includes(request.method())&&!request.url().includes('/api/auth.php?action=login')&&!request.url().includes('/api/auth.php?action=logout'))result.unexpectedWrites.push({url:request.url(),method:request.method()});});
 try{
 await page.goto(base+'/index.php?trang=dang-nhap');await page.locator('#auth-form').waitFor({state:'visible'});
 await page.locator('#auth-form [name=email]').fill(target.email);await page.locator('#auth-form [name=password]').fill(process.env.PAWNEST_TEST_PASSWORD);
 const loginPromise=page.waitForResponse(r=>r.url().includes('/api/auth.php?action=login')&&r.request().method()==='POST');
 await page.locator('#auth-form [type=submit]').click();const login=await loginPromise;
 if(login.status()!==200){result.login={http:login.status(),message:(await login.json()).message};throw Error('Login failed.');}
 await page.waitForURL(url=>!url.search.includes('trang=dang-nhap'));
 const me=await context.request.get(base+'/api/auth.php?action=me');const session=await me.json();
 result.login={http:login.status(),sessionHttp:me.status(),id:session.data?.Ma_TK,role:session.data?.Ma_VT,branch:session.data?.Ma_CN,url:page.url()};
 if(session.data?.Ma_TK!==target.id||session.data?.Ma_VT!==target.role||me.status()!==200)throw Error('Authenticated identity mismatch.');
 await page.reload();const refreshed=await context.request.get(base+'/api/auth.php?action=me');result.refreshHttp=refreshed.status();
 await page.screenshot({path:path.join(out,target.role+'-live-after-reset.png'),fullPage:true});
 const links=await page.locator('.staff-nav a').evaluateAll(nodes=>nodes.map(n=>({href:n.getAttribute('href'),label:n.textContent.trim()})));
 result.sidebarUnique=links.length===new Set(links.map(n=>n.href)).size;
 for(const link of links){
 const node=page.locator('.staff-nav a').filter({hasText:link.label}).first();
 const navigation=page.waitForNavigation({waitUntil:'domcontentloaded'});await node.click();const response=await navigation;
 await page.waitForTimeout(110);
 const active=await page.locator('.staff-nav [aria-current=page]').allTextContents();
 const shell=await page.evaluate(()=>({header:document.querySelectorAll('.staff-topbar').length,sidebar:document.querySelectorAll('.staff-sidebar').length,footer:document.querySelectorAll('.staff-footer').length,role:window.source?.role||null}));
 const sameDocument=response===null;
 const expectedRoute=new URL(link.href,base).searchParams.get('trang');
 const actualRoute=new URL(page.url()).searchParams.get('trang');
 result.sidebar.push({label:link.label,url:page.url(),navigation:sameDocument?'same-document':'HTTP',http:response?.status()??null,active:active.map(s=>s.trim()),shell,pass:(sameDocument||response.status()===200)&&expectedRoute===actualRoute&&active.length===1&&active[0].trim()===link.label&&shell.header===1&&shell.sidebar===1&&shell.footer===1&&!page.url().includes('previewRole')});
 }
 const current=await context.request.get(base+'/api/auth.php?action=me');const state=await current.json();result.finalRole=state.data?.Ma_VT;
 // URL guard test uses a different role, without changing session identity.
 const wrongRole=target.role==='VT06'?'branch-dashboard':'system-dashboard';const forbidden=await context.request.get(base+'/index.php?trang='+wrongRole);result.wrongRoleHttp=forbidden.status();
 const logout=await context.request.post(base+'/api/auth.php?action=logout',{headers:{'X-CSRF-Token':state.csrf_token}});result.logoutHttp=logout.status();
 const ended=await context.request.get(base+'/api/auth.php?action=me');result.afterLogoutHttp=ended.status();
 result.pass=result.refreshHttp===200&&result.sidebarUnique&&result.sidebar.length>0&&result.sidebar.every(x=>x.pass)&&result.errors.length===0&&result.unexpectedWrites.length===0&&result.finalRole===target.role&&result.wrongRoleHttp===403&&result.logoutHttp===200&&result.afterLogoutHttp===401;
 }catch(error){result.failure=error.message;result.pass=false;}
 finally{await context.close();fs.writeFileSync(path.join(out,'five-role-live-results.json'),JSON.stringify({base,results},null,2));}
 console.log(JSON.stringify({role:target.role,login:result.login?.http,sidebarEntries:result.sidebar.length,failedEntries:result.sidebar.filter(r=>!r.pass),errors:result.errors,pass:result.pass,failure:result.failure}));
 }
 }finally{await browser.close();}
 if(results.some(r=>!r.pass))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
