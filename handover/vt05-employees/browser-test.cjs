const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fixture=require('./fixture.cjs');
const results=[],errors=[];const out=__dirname,origin='http://127.0.0.1:60948';
const check=(name,ok)=>results.push({name,status:ok?'PASS':'FAIL'});
(async()=>{
 fs.mkdirSync(path.join(out,'screenshots'),{recursive:true});
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.setDefaultTimeout(7000);
 page.on('pageerror',error=>errors.push(error.message));
 const url=origin+'/index.php?trang=branch-employees&previewRole=VT05';
 await page.goto(url);await page.locator('.be-tabs').waitFor();
 const shot=name=>page.screenshot({path:path.join(out,'screenshots',name+'.png'),fullPage:true});
 check('Runtime contains three tabs',await page.locator('[role=tab]').count()===3);
 check('Runtime no employee fixture',await page.locator('.be-directory tbody tr').count()===0);
 check('No legacy business demo scripts',await page.locator('script[src*="StaffDemo"],script[src*="Management.js"],script[src*="AdminConsole.js"]').count()===0);
 await shot('00-runtime-blocked');
 // Save a local review harness using the real rendered PHP shell, clearly labeled.
 let html=await page.content();
 html=html.replace(/(href|src)="(tainguyen|js)\//g,'$1="../../public/$2/');
 html=html.replace('</body>','<script src="review-fixture.js" defer></script></body>');
 fs.writeFileSync(path.join(out,'demo.html'),html);
 fs.writeFileSync(path.join(out,'review-fixture.js'),'const fixture='+JSON.stringify(fixture)+';\nconst old=document.getElementById("branch-employees");const root=old.cloneNode(false);root.removeAttribute("data-mounted");old.replaceWith(root);BranchEmployees.mount(root,fixture);document.title="VT05 V2.2 · TEST FIXTURE";const label=document.createElement("p");label.textContent="Dữ liệu minh họa kiểm thử · Không phải dữ liệu vận hành";label.style="font-size:11px;color:#737373";root.before(label);');
 async function mount(model=fixture){await page.evaluate(model=>{const old=document.getElementById('branch-employees'),root=old.cloneNode(false);delete root.dataset.mounted;old.replaceWith(root);BranchEmployees.mount(root,model);if(!document.getElementById('fixture-label')){const label=document.createElement('p');label.id='fixture-label';label.textContent='TEST FIXTURE · Dữ liệu minh họa, không phải dữ liệu vận hành';label.style='font-size:11px;color:#737373';root.before(label);}},model);}
 await mount();await shot('01-directory-fixture');
 await page.getByRole('searchbox').fill('  nguyen minh tu ');check('Vietnamese normalized search',await page.locator('.be-directory tbody tr').count()===1);await shot('02-search-fixture');
 await page.getByRole('button',{name:'Xóa từ khóa'}).click();
 await page.locator('.be-dropdown').first().locator('summary').click();await shot('03-role-dropdown');
 await page.getByRole('button',{name:'Lễ tân',exact:true}).click();check('Role filter',await page.locator('.be-directory tbody tr').count()===3);
 await page.locator('.be-dropdown').first().locator('summary').click();await page.getByRole('button',{name:'Tất cả vai trò',exact:true}).click();
 await page.locator('.be-dropdown').last().locator('summary').click();await shot('04-status-dropdown');await page.keyboard.press('Escape');
 check('Escape dropdown',await page.locator('details[open]').count()===0);
 await page.locator('.be-directory tbody tr').first().click();check('Row opens profile',await page.locator('.be-panel').isVisible());await shot('05-profile');
 check('Full contact',await page.locator('.be-panel').textContent().then(x=>x.includes('090 000 0001')&&x.includes('nv001@example.com')));
 const width=await page.locator('.be-directory').boundingBox();await page.locator('.be-directory tbody tr').first().click();check('Same row toggles closed',await page.locator('.be-panel').isHidden());
 await page.getByRole('tab',{name:'Lịch ca',exact:true}).click();await shot('06-schedule');
 check('Seven dates',await page.locator('.be-schedule thead th').count()===8);
 check('Coverage excludes off days',(await page.locator('.be-schedule tfoot tr').nth(1).locator('td').allTextContents()).join(',')==='4,3,3,3,3,4,4');
 for(const [kind,name] of [['morning','07-morning'],['middle','08-middle'],['afternoon','09-afternoon'],['off','10-day-off']]){await page.locator('.be-schedule .be-shift.'+kind).first().click();await shot(name);check('Shift panel '+kind,await page.locator('.be-panel').isVisible());await page.keyboard.press('Escape');}
 await page.getByRole('button',{name:'Tuần trước',exact:true}).click();await shot('11-previous-week');check('Unknown week not marked rest',(await page.locator('.be-schedule tbody').textContent()).includes('—'));
 await page.getByRole('button',{name:'Tuần này',exact:true}).click();
 await page.locator('.be-dropdown summary').click();await page.getByRole('button',{name:'Lễ tân',exact:true}).click();await shot('12-schedule-role');check('Schedule role filter',await page.locator('.be-schedule tbody tr').count()===3);
 await page.getByRole('tab',{name:'Kết quả làm việc',exact:true}).click();await shot('13-results-care');
 check('Care total reconciles',fixture.results.VT03.month.employees.reduce((n,s)=>n+s.grooming+s.boarding+s.cleaning,0)===518);
 check('No individual revenue column',!(await page.locator('#be-content .be-section').last().locator('thead').textContent()).includes('Doanh thu'));
 await page.locator('[data-action=heat]').first().click();await shot('14-heatmap');await page.locator('[data-action=heat]').first().click();check('Heat toggle',await page.locator('.be-panel').isHidden());
 const resultWidth=(await page.locator('#be-content .be-table').boundingBox()).width;
 await page.locator('[data-action=result]').first().click();await shot('15-personal-result');
 check('Panel does not resize table',Math.abs((await page.locator('#be-content .be-table').boundingBox()).width-resultWidth)<1);
 await page.keyboard.press('Escape');
 await page.locator('[data-issue=late]').click();await shot('16-late');
 check('Breakdown is read only',await page.locator('.be-breakdown button,.be-breakdown a').count()===0);
 await page.locator('[data-action=issueEmployee]').first().click();await shot('17-issue-person');
 check('Single panel',await page.locator('.be-panel:visible').count()===1);
 await page.locator('[data-action=issueEmployee]').first().click();check('Nested employee collapses',await page.locator('.be-issue-person .be-identity').count()===0);
 await page.keyboard.press('Escape');
 for(const [key,name]of [['overdue','18-overdue'],['loss','19-loss']]){await page.locator('[data-issue='+key+']').click();await shot(name);await page.keyboard.press('Escape');}
 await page.keyboard.press('Escape');
 for(const [role,name]of [['Lễ tân','20-reception'],['Nhân viên kho','21-warehouse']]){await page.locator('.be-dropdown summary').first().click();await page.getByRole('button',{name:role,exact:true}).click();await shot(name);check('Unknown metrics '+role,(await page.locator('.be-kpis article>div').allTextContents()).every(x=>x==='—'));}
 await page.locator('.be-dropdown summary').last().click();await page.getByRole('button',{name:'Tháng trước',exact:true}).click();await shot('22-previous-period');
 await page.getByRole('tab',{name:'Danh sách nhân viên',exact:true}).click();await page.getByRole('searchbox').fill('not-found');await shot('23-empty');check('Empty filtered list',await page.getByText('Không tìm thấy nhân viên phù hợp.').isVisible());
 await page.getByRole('button',{name:'Xóa từ khóa'}).click();await page.locator('#staff-menu-toggle').click();await shot('24-sidebar-collapsed');check('Sidebar collapse',await page.locator('.staff-shell.is-collapsed').count()===1);await page.locator('#staff-menu-toggle').click();
 for(const [width,height]of [[1366,768],[1440,900],[1920,1080],[1280,720],[1024,576],[853,480],[390,844]]){await page.setViewportSize({width,height});await page.waitForTimeout(350);await shot('25-viewport-'+width);check('No page overflow '+width,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 await page.setViewportSize({width:1440,height:900});
 const more=JSON.parse(JSON.stringify(fixture));more.staff=Array.from({length:32},(_,i)=>({...fixture.staff[0],id:'NV'+i,name:'Đặng Nhân Viên '+i,status:i===31?'Nghỉ Việc':'Đang Làm Việc'}));await mount(more);check('Real pagination size',await page.locator('.be-directory tbody tr').count()===15);await page.getByRole('button',{name:'Trang sau',exact:true}).click();check('Next page',await page.locator('.be-footer').textContent().then(x=>x.includes('16–30 / 32')));await page.getByRole('searchbox').fill('dang nhan vien 31');check('Search entire dataset and resets page',await page.locator('.be-directory tbody tr').count()===1);
 check('Đ normalization',await page.evaluate(()=>BranchEmployees.normalize(' ĐẶNG '))==='dang');
 const malicious=JSON.parse(JSON.stringify(fixture));malicious.staff[0].name='<img src=x onerror=alert(1)>';await mount(malicious);check('Escaped untrusted identity',await page.locator('.be-directory img').count()===0);
 for(const status of ['loading','error','offline','forbidden','blocked']){await mount({directory:{status}});check('Directory state '+status,await page.locator('.be-empty[role=status]').isVisible());}
 await page.goto(origin+'/index.php?trang=branch-dashboard&previewRole=VT05');check('Overview still mounts',await page.locator('#vt05-overview').count()===1&&await page.locator('#branch-employees').count()===0);
 await page.goto(origin+'/index.php?trang=branch-dashboard&view=services&previewRole=VT05');check('Services unchanged legacy mount',await page.locator('script[src="js/Management.js"]').count()===1&&await page.locator('#branch-employees').count()===0);
 for(const [role,route]of [['VT02','le-tan-lich-dat'],['VT03','care-dashboard'],['VT04','warehouse-inventory'],['VT06','system-dashboard']]){await page.goto(origin+'/index.php?trang='+route+'&previewRole='+role);check('No employee mount on '+role,await page.locator('#branch-employees').count()===0);}
 check('No browser errors',errors.length===0);
 fs.writeFileSync(path.join(out,'test-results.json'),JSON.stringify({environment:'PHP development preview; fixture mounted only by test; effective viewport tests are not native browser zoom',results,errors,live:'BLOCKED: no employee API in checkout'},null,2));
 await browser.close();console.log(JSON.stringify({total:results.length,failed:results.filter(x=>x.status==='FAIL'),errors},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
