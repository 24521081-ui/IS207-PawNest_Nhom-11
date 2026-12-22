const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const out=__dirname,results=[],errors=[],requests=[];
const check=(name,ok)=>{results.push({name,status:ok?'PASS':'FAIL'});};
// Isolated test input. Never served or imported by the operational application.
const fixture={branch:'CN01',types:[{id:'T1',name:'Cozy'},{id:'T2',name:'Nest'},{id:'T3',name:'Suite'}],rooms:[]};
for(let i=0;i<18;i++){
 const typeId=i<10?'T1':i<15?'T2':'T3',id=(i<10?'C':i<15?'N':'S')+String(i<10?i+1:i<15?i-9:i-14).padStart(2,'0');
 const state=i<9?'occupied':i<15?'ready':i<17?'cleaning':'maintenance';
 fixture.rooms.push({id,name:id,typeId,branch:'CN01',state,current:state==='occupied'?[{id:'B'+i,stayId:'ST'+i,pets:[{id:'P'+i,name:i===0?'Đậu':'Pet '+i}],customer:{name:'Test customer'},expectedEnd:'2026-12-22T17:30:00+07:00',actualStart:'2026-12-21T08:00:00+07:00',diary:[]}]:[],next:[],history:[]});
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:1366,height:768}});page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push({url:r.url(),method:r.method()}));
 await page.goto('http://127.0.0.1:60956/index.php?trang=branch-rooms&previewRole=VT05');
 await page.locator('#branch-rooms .rm-counts').waitFor();
 const shot=name=>page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 check('Runtime unconnected, no fake zero', (await page.locator('.rm-counts strong').allTextContents()).every(x=>x==='—'));
 check('Demo scripts absent on VT05 room route',await page.locator('script[src$="StaffDemo.js"],script[src$="Management.js"],script[src$="AdminConsole.js"]').count()===0);
 await shot('runtime-1366');
 await page.evaluate(f=>{window.testRooms=BranchRooms.mount(document.getElementById('branch-rooms'),{snapshot:f,now:()=>new Date('2026-12-22T09:00:00+07:00')});const label=document.createElement('p');label.textContent='TEST FIXTURE — không phải dữ liệu vận hành';label.style='position:fixed;top:0;right:340px;font-size:11px;z-index:30;background:white';document.body.append(label);},fixture);
 await page.waitForTimeout(250);
 check('Unique physical room KPI',JSON.stringify(await page.locator('.rm-counts strong').allTextContents())==='["18","9","6","3"]');
 check('One image per type',await page.locator('.rm-group .rm-type-image').count()===3);
 check('Three KPI separators',await page.locator('.rm-counts button').evaluateAll(bs=>bs.filter(b=>parseFloat(getComputedStyle(b).borderRightWidth)>0).length)===3);
 for(const [w,h] of [[1366,768],[1440,900],[390,844]]){
  await page.setViewportSize({width:w,height:h});await page.waitForTimeout(250);await shot('fixture-'+w);
  check('No page overflow '+w,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(w>1000){check('Five columns '+w,await page.locator('.rm-grid').first().evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length===5));check('Gallery fits '+w,await page.locator('.rm-viewport').evaluate(el=>el.scrollHeight<=el.clientHeight));}
 }
 await page.setViewportSize({width:1366,height:768});await page.waitForTimeout(200);
 await page.locator('[data-filter=occupied]').click();check('KPI filter',await page.locator('[data-room]').count()===9);
 check('KPIs stay global',JSON.stringify(await page.locator('.rm-counts strong').allTextContents())==='["18","9","6","3"]');
 await page.getByRole('searchbox').fill('dau');check('Accent-insensitive combined search',await page.locator('[data-room]').count()===1);
 await page.getByRole('searchbox').fill('absent');check('No search results',await page.locator('[data-room]').count()===0);
 await page.getByRole('searchbox').fill('');await page.locator('[data-filter=occupied]').click();check('Repeat KPI clears filter',await page.locator('[data-room]').count()===18);
 await page.locator('[data-popover]').click();await page.locator('[data-choice=unavailable]').click();check('Unavailable aggregate',await page.locator('[data-room]').count()===3);
 await page.locator('.rm-active-filter button').click();
 await page.locator('[data-room=C01]').click();check('Correct panel opens',(await page.locator('.rm-panel h2').textContent())==='C01');
 await shot('panel');
 await page.locator('[data-view=booking]').click();check('Booking view',await page.locator('.rm-panel-content').textContent().then(t=>t.includes('B0')));
 await page.locator('[data-back]').click();await page.locator('[data-view=diary]').click();check('Diary empty is explicit',(await page.locator('.rm-panel-content').textContent()).includes('Chưa có nhật ký'));
 await page.locator('[data-back]').click();await page.locator('[data-view=history]').click();check('History empty is explicit',(await page.locator('.rm-panel-content').textContent()).includes('Chưa có lịch sử'));
 await page.keyboard.press('Escape');check('Escape closes panel',await page.locator('.rm-panel').count()===0);
 await page.locator('[data-room=C01]').click();await page.locator('[data-room=C01]').click();check('Repeat card closes',await page.locator('.rm-panel').count()===0);
 await page.locator('[data-room=C01]').click();await page.locator('[data-room=C02]').click();check('Switch room',await page.locator('.rm-panel h2').textContent()==='C02');await page.locator('[data-close]').click();
 for(const state of ['loading','forbidden','expired','offline','error','incomplete']){
  await page.evaluate(state=>window.testRooms.update(null,{state}),state);check('State '+state,(await page.locator('.rm-counts strong').allTextContents()).every(x=>x==='—'));await shot('state-'+state);
 }
 await page.evaluate(f=>window.testRooms.update({...f,rooms:[...f.rooms,f.rooms[0]]}),fixture);check('Duplicate IDs rejected',await page.locator('[data-room]').count()===0);
 await page.evaluate(f=>window.testRooms.update({...f,rooms:f.rooms.map((r,i)=>i===0?{...r,branch:'CN02'}:r)}),fixture);check('Mixed branch snapshot rejected',await page.locator('[data-room]').count()===0);
 await page.evaluate(f=>window.testRooms.update({...f,rooms:f.rooms.map((r,i)=>i===0?{...r,state:'unknown'}:r)}),fixture);check('Unknown does not become ready/zero',JSON.stringify(await page.locator('.rm-counts strong').allTextContents())==='["18","—","—","—"]');
 await page.evaluate(()=>window.testRooms.update({branch:'CN01',types:[],rooms:[]}));check('Confirmed empty is zero',JSON.stringify(await page.locator('.rm-counts strong').allTextContents())==='["0","0","0","0"]');
 const details=JSON.parse(JSON.stringify(fixture));
 details.rooms[0].current[0].diary=[{stayId:'ST0',petId:'P0',at:'2026-12-22T07:00:00+07:00',content:'Đã ăn',staff:'Test staff'},{stayId:'OTHER',petId:'P0',at:'2026-12-22T07:00:00+07:00',content:'WRONG_STAY'}];
 details.rooms[0].history=[{pet:{id:'old',name:'Old pet'},actualStart:'2026-12-19T07:00:00+07:00',actualEnd:'2026-12-20T07:00:00+07:00'}];
 details.rooms[9].next=[{id:'NEXT',pets:[],expectedStart:'2026-12-22T18:30:00+07:00'}];
 await page.evaluate(f=>window.testRooms.update(f),details);
 check('Ready card shows next intake',(await page.locator('[data-room=C10]').textContent()).includes('Nhận 18:30'));
 await page.locator('[data-room=C01]').click();await page.locator('[data-view=diary]').click();
 const diaryText=await page.locator('.rm-panel-content').textContent();check('Diary uses stay AND pet identity',diaryText.includes('Đã ăn')&&!diaryText.includes('WRONG_STAY'));
 await page.locator('[data-back]').click();await page.locator('[data-view=history]').click();check('Actual room history rendered',(await page.locator('.rm-panel-content').textContent()).includes('Old pet'));await page.keyboard.press('Escape');
 check('No business mutation requests',!requests.some(r=>r.method!=='GET'));check('No JS errors',errors.length===0);
 for(const [route,selector] of [['branch-dashboard','#vt05-overview'],['branch-employees','#branch-employees'],['branch-bookings','#branch-bookings'],['le-tan-lich-dat&tab=rooms','#reception-rooms'],['care-assignments','.staff-shell']]){
  const role=route.startsWith('branch')?'VT05':route.startsWith('care')?'VT03':'VT02';
  const response=await page.goto('http://127.0.0.1:60956/index.php?trang='+route+'&previewRole='+role);
  check('Regression route '+route,response.status()===200&&await page.locator(selector).count()>0);
 }
 fs.writeFileSync(path.join(out,'test-results.json'),JSON.stringify({environment:'local PHP 8.2 + Edge headless; fixture UI only; live API/ACL BLOCKED',results,errors},null,2));
 await browser.close();console.log(JSON.stringify({results,errors},null,2));if(results.some(r=>r.status==='FAIL'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1);});
