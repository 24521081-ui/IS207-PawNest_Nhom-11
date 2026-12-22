const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'));
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const results={databaseUnchanged:Object.entries(baseline.database).every(([file,before])=>hash(file)===before),head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),nonPayment:[],lint:[]};
assert.ok(results.databaseUnchanged);assert.equal(results.head,baseline.head);
const ownFiles=['app/Views/layouts/KhungVanHanh.php','app/Views/Components/MenuVanHanh.php','public/js/ReceptionShell.js','.agents/skills/pawnest-fe/SKILL.md','.agents/skills/pawnest-integration/SKILL.md','app/Views/VanHanh/ThanhToan/Workspace.php','public/js/ReceptionPayment.js','public/tainguyen/ReceptionPayment.css','docs/integration/vt02-payment-learn.md'];
results.files=ownFiles;
for(const file of ownFiles.filter(file=>file.endsWith('.php')||file.endsWith('.js'))){
    const php=file.endsWith('.php');
    execFileSync(php?'C:/xampp/php/php.exe':process.execPath,[php?'-l':'--check',path.join(root,file)],{encoding:'utf8'});results.lint.push(file);
}
execFileSync('git',['diff','--check'],{cwd:root,encoding:'utf8',stdio:'pipe'});
function render(mode,before){
    let harness=fs.readFileSync(path.join(root,'handover/vt02-calendar/render-fixture.php'),'utf8');
    const slash=root.replace(/\\/g,'/');
    harness=harness.replace("dirname(__DIR__, 2) . '/app/Views'",JSON.stringify(slash+'/app/Views'));
    harness=harness.replace("$mode = $argv[1] ?? 'calendar';",`$mode = '${mode}';`);
    if(mode==='history'){
        harness=harness.replace("$_GET = ['tab'=>['overview'=>'overview','services'=>'services','assignments'=>'assignments','rooms'=>'rooms'][$mode] ?? ''];","$_GET = ['tab'=>'history'];");
        harness=harness.replace("$trang = $mode === 'overview' ? 'le-tan-tong-quan' : 'le-tan-lich-dat';","$trang = 'le-tan-tong-quan';");
        harness=harness.replace("$fileNoiDung = THU_MUC_VIEWS . ($mode === 'overview' ? '/VanHanh/TongQuan.php' : '/VanHanh/LichDat/DanhSach.php');","$fileNoiDung = THU_MUC_VIEWS . '/VanHanh/TongQuan.php';");
    }
    if(before){
        let layout=fs.readFileSync(path.join(__dirname,'before/app/Views/layouts/KhungVanHanh.php'),'utf8');
        const menu=path.join(__dirname,'before/app/Views/Components/MenuVanHanh.php').replace(/\\/g,'/');
        layout=layout.replace("THU_MUC_VIEWS . '/Components/' . ($roleCode === 'VT02' ? 'MenuVanHanh.php' : 'MenuQuanTri.php')",JSON.stringify(menu));
        harness=harness.replace("require THU_MUC_VIEWS . '/layouts/KhungVanHanh.php';",`eval('?>' . base64_decode('${Buffer.from(layout).toString('base64')}'));`);
    }
    return execFileSync('C:/xampp/php/php.exe',[],{cwd:root,input:harness,encoding:'utf8'}).replace(/\s+/g,' ').trim();
}
for(const mode of ['calendar','overview','services','assignments','rooms','history']){
    assert.equal(render(mode,false),render(mode,true),mode+' rendered output changed outside payment');results.nonPayment.push({mode,status:'IDENTICAL (normalized whitespace)'});
}
fs.writeFileSync(path.join(__dirname,'verification.json'),JSON.stringify(results,null,2)+'\n');
fs.writeFileSync(path.join(__dirname,'status-after.txt'),execFileSync('git',['status','--short'],{cwd:root,encoding:'utf8'}));
console.log(JSON.stringify({databaseUnchanged:results.databaseUnchanged,headUnchanged:results.head===baseline.head,nonPaymentConsumers:results.nonPayment.length,lint:results.lint.length}));
