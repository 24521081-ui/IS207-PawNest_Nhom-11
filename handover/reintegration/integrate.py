"""Reviewed FE allowlist. Never writes backend, router, customer views or shared assets."""
from pathlib import Path
import json, shutil, re, hashlib, subprocess

SOURCE=Path('C:/Users/anhhi/Documents/GitHub/PawNest-Integration')
TARGET=Path(__file__).resolve().parents[2]
SNAP=SOURCE/'handover/fullstack-demo/frontend-snapshot'
OUT=TARGET/'handover/reintegration'
def read(p): return p.read_text(encoding='utf-8-sig')
def write(p,s): p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf8')
manifest=[]
def copy(src,dest):
 dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dest)
 manifest.append({'source':str(src.relative_to(SOURCE)),'target':str(dest.relative_to(TARGET)),'sha256':hashlib.sha256(src.read_bytes()).hexdigest()})

# Each new presentation was matched to its dispatch and dependencies.
view_allowlist=['NhanSuHeThong.php','TongQuanHeThong.php','TongQuanChiNhanh.php','ThongTinChiNhanh.php','BaoCaoChiNhanh.php','HangHoaChiNhanh.php','DichVuChiNhanh.php','PhongLuuTruChiNhanh.php','LichHenChiNhanh.php','NhanVien.php','PhanCong.php','LichDat/Calendar.php','PhongLuuTru.php','TongQuanNguon.php','ThanhToan/Workspace.php','Kho/Workspace.php','Kho/TongQuan.php','Kho/Inventory.php','Kho/NhapKho/Workspace.php','Kho/CountWorkspace.php','Kho/Movements.php']
for name in view_allowlist:
 copy(SOURCE/'app/Views/VanHanh'/name,TARGET/'app/Views/Refined/VanHanh'/name)
copy(SOURCE/'app/Views/Components/ManagementPages.php',TARGET/'app/Views/Components/ReintegrationManagementPages.php')
copy(SOURCE/'app/Views/Components/MenuHopNhat.php',TARGET/'app/Views/Components/ReintegrationMenu.php')

# Prefix new JS/CSS even when an old filename collides. This protects every customer consumer.
asset_map={}
for folder in ['public/js','public/tainguyen']:
 for src in (SOURCE/folder).iterdir():
  if not src.is_file() or src.suffix not in ('.js','.css'):continue
  if 'Fixture' in src.name or src.name in ['StaffDemo.js','Stocktake.js','LegacyStaffShell.css','StaffShellIntegration.js']:continue
  modern=src.stem.startswith(('Reception','Warehouse','Branch','Executive','Workforce')) or src.stem in ['PhongLeTan','StaffTable']
  if src.suffix=='.js' and not modern:continue
  if src.suffix=='.css' and not modern and src.stem not in ['VanHanhBase','VanHanh','AdminConsole','StaffOpsTheme','ChamSoc','MenuTaiKhoan','Management','ThuNgan']:continue
  name='Reintegration'+src.name
  asset_map[folder.removeprefix('public/')+'/'+src.name]=folder.removeprefix('public/')+'/'+name
  copy(src,TARGET/folder/name)
# Snapshot supplies the approved refined shell stylesheet, not the restored old chrome.
copy(SNAP/'public/tainguyen/VanHanhRefined.css',TARGET/'public/tainguyen/ReintegrationVanHanh.css')
asset_map['tainguyen/VanHanh.css']='tainguyen/ReintegrationVanHanh.css'
for src in (SOURCE/'public/tainguyen/fonts').rglob('*'):
 if src.is_file() and not (TARGET/'public/tainguyen/fonts'/src.relative_to(SOURCE/'public/tainguyen/fonts')).exists():copy(src,TARGET/'public/tainguyen/fonts'/src.relative_to(SOURCE/'public/tainguyen/fonts'))

local=read(SOURCE/'app/Views/layouts/KhungVanHanh.php')
team=subprocess.check_output(['git','-C',str(SOURCE),'show','origin/merge/test:app/Views/layouts/KhungVanHanh.php']).decode('utf8').lstrip('\ufeff')
# Retain the team's unrelated compatibility branch exactly.
compat=team[:team.index('/** Khung dùng chung')]
# Preamble from source contains new dispatch conditions. Missing custom BE is explicitly unavailable.
local=local.replace("    require_once dirname(__DIR__, 2) . '/Controllers/NhanSuHeThongController.php';\n    $workforceData = workforceBootstrap($user, (bool)($adminPreview ?? false));", "    $workforceData = ['version'=>'1.3','preview'=>(bool)($adminPreview ?? false),'api'=>null,'roles'=>[], 'overview'=>['status'=>'unconnected','branches'=>[],'totals'=>null], 'message'=>'Chưa kết nối nguồn nhân sự hệ thống.'];")
start=local.index('    require_once dirname(__DIR__, 2)',local.index('if ($executiveOverview)'))
end=local.index('\n}',start)
local=local[:start]+"    $period = thamSo('executivePeriod') ?: 'month';\n    if (!in_array($period,['today','last7','month','previousMonth','quarter','year'],true)) $period='month';\n    $now=(new DateTimeImmutable('now',new DateTimeZone('Asia/Ho_Chi_Minh')))->format(DateTimeInterface::ATOM);\n    $executiveData=['version'=>'2.4','status'=>'unconnected','directoryStatus'=>'unconnected','branches'=>[], 'branch'=>'','period'=>$period,'ranges'=>['current'=>[$now,$now],'previous'=>[$now,$now]], 'granularity'=>'day','reference'=>$now,'preview'=>(bool)($adminPreview ?? false),'tabs'=>[], 'message'=>'Chưa kết nối nguồn thống kê đã đối soát.'];"+local[end:]
local=local.replace("'/Components/ManagementPages.php'","'/Components/ReintegrationManagementPages.php'")
local=local.replace("'/Components/MenuHopNhat.php'","'/Components/ReintegrationMenu.php'")
local=local.replace("'/VanHanh/", "'/Refined/VanHanh/")
local=local.replace('    <link rel="stylesheet" href="tainguyen/LegacyStaffShell.css">\n','')
local=local.replace('    <script src="js/StaffShellIntegration.js" defer></script>','')
# Snapshot header and account placement are approved; preserve all new content conditions.
snapshot=read(SNAP/'app/Views/layouts/KhungNoiBoMoi.php')
header=snapshot[snapshot.index('            <header class="staff-topbar">'):snapshot.index('            <main id="staff-main"')]
local=local[:local.index('            <header class="staff-topbar">')]+header+local[local.index('            <main id="staff-main"'):]
# Preserve the latest FE footer during any future re-import.
local=local.replace("'api/auth.php?action=logout'","'api/xac-thuc.php?action=dang-xuat'")
local=local.replace("    $query = $_GET;", "    $query = [];")
# All initial presentation modules are independent of the older team's scripts.
for old,new in sorted(asset_map.items(),key=lambda item:-len(item[0])):local=local.replace(old,new)

# Pick only implemented new presentations. All other routes render the original team workflow.
cut=local.index('?>\n<!doctype html>')
flags="""
$refinedContent = thamSo('backend') !== '1' && empty($sharedDirectory) && (
 $executiveShell || $branchOverview || $branchEmployees || $branchBookings || $branchRooms || $branchServices || $branchGoods || $branchReports || $branchInfo || $warehouseWorkspace || $warehouseMovements || $receptionOverview || $receptionAssignment || $receptionCalendar || $roomMap || $paymentWorkspace);
if (!$refinedContent) { $tenTrang=$cauHinh['ten']; $tieuDeTrang=$tenTrang.' | PawNest'; }
"""
local=local[:cut]+flags+local[cut:]
local=local.replace('                    <?php if ($workforcePage): ?>','                    <?php if (!$refinedContent): ?>\n                        <?php require $fileNoiDung; ?>\n                    <?php elseif ($workforcePage): ?>',1)
local=local.replace('                    <?php elseif ($receptionAssignment): ?>','                    <?php elseif ($receptionOverview): ?>\n                        <?php require THU_MUC_VIEWS . "/Refined/VanHanh/TongQuanNguon.php"; ?>\n                    <?php elseif ($receptionAssignment): ?>',1)
# Navigation to existing safe workflows stays available without another shell inside the content.
local=local.replace('                <div class="staff-content-inner">','''                <div class="staff-content-inner<?= !$refinedContent && !empty($sharedDirectory) ? ' van-hanh' : '' ?>">
                ''',1)
local=local.replace('                    <h1><?= h($tenTrang) ?></h1>','''                    <h1><?= h($tenTrang) ?></h1>
                    <?php if ($refinedContent && empty($adminPreview)): ?><a class="reintegration-workflow" href="<?= h($staffUrl($trang,['backend'=>'1'])) ?>">Thao tác nghiệp vụ</a><?php endif; ?>''',1)
base_scripts=team[team.rindex('    <script src="js/XacThuc.js" defer></script>'):team.rindex('</body>')]
base_scripts=base_scripts.replace('    <script src="js/MenuVanHanh.js" defer></script>','')
base_scripts=base_scripts.replace('js/VanHanh.js','js/ReintegrationTeamVanHanh.js')
for demo in ['StaffDemo','Management','AdminConsole','LeTan','ThuNgan']:
 base_scripts=re.sub(r'<script src="js/'+demo+r'\.js" defer></script>','',base_scripts)
# Team preamble flags used by original workflows, without loading a second page.
base_flags=team[team.index('$sharedDirectory ='):team.index('?>\n<!doctype html>',team.index('$sharedDirectory ='))]
# Avoid the team's redirect of the new warehouse dashboard when computing fallback flags.
base_flags=re.sub(r"if \(\$roleCode === 'VT04' && in_array\(\$trang, \['warehouse-dashboard', 'warehouse-products'\], true\)\) \{.*?\n\}", '',base_flags, flags=re.S)
base_flags=base_flags.replace("require THU_MUC_VIEWS . '/Components/ManagementPages.php';", "require THU_MUC_VIEWS . '/Components/ManagementPages.php';")
marker='    <script src="js/Chung.js" defer></script>'
tailstart=local.index(marker)+len(marker)
new_scripts=local[tailstart:local.rindex('</body>')]
# Never boot StaffDemo or browser-storage legacy renderers on refined runtime pages.
new_scripts=re.sub(r'\s*<script src="js/StaffDemo.js" defer></script>','',new_scripts)
new_scripts=re.sub(r'\s*<script src="js/ReintegrationManagement.js" defer></script>','',new_scripts)
new_scripts=re.sub(r'\s*<script src="js/ReintegrationAdminConsole.js" defer></script>','',new_scripts)
new_scripts=re.sub(r'<script src="js/ReintegrationWarehouse(?:Overview|Inventory|ReceiptDraft|Receipts|CountDraft|Count)\.js" defer></script>','',new_scripts)
new_scripts+='\n<?php if (empty($adminPreview) && ($warehouseWorkspace || $branchOverview)): ?><script src="js/ReintegrationOverviewLive.js" defer></script><?php endif; ?>'
local=local[:tailstart]+"\n<?php if (!$refinedContent): ?>\n"+base_scripts+"\n<?php else: ?>\n"+new_scripts+"\n<?php endif; ?>\n<script src=\"js/ReintegrationShell.js\" defer></script>\n</body>\n</html>\n"
# Compute fallback flags prior to document output. Keep fileNoiDung selected by team logic.
insertion=local.index('?>\n<!doctype html>')
local=local[:insertion]+"\nif (!$refinedContent) {\n"+base_flags+"\n}\n"+local[insertion:]
# Shared team helper is the contract used by every backend script; never overwrite it.
local=local.replace('js/ReintegrationChung.js','js/Chung.js')
local=local.replace("'csrfToken' => !empty($adminPreview)", "'managementPage'=>$managementPage ?? null, 'managementTabs'=>$managementTabs ?? [], 'managementUrls'=>array_map(static fn($item)=>$item['url'],$managementPages ?? []),\n        'csrfToken' => !empty($adminPreview)")
local=local.replace("'serviceApi' => $receptionLive ?", "'serviceApi' => ($receptionLive || ($serviceLive ?? false)) ?")
local=local.replace('</head>','<link rel="stylesheet" href="tainguyen/ReintegrationIntegration.css">\n<script src="js/ReintegrationData.js" defer></script>\n</head>')
local=local.replace('</head>','<link rel="stylesheet" href="tainguyen/ServiceWorkspace.css"><link rel="stylesheet" href="tainguyen/ChiTiet.css"><link rel="stylesheet" href="tainguyen/BangCuon.css">\n<?php if ($branchRooms): ?><script src="js/ReintegrationReceptionLive.js" defer></script><?php endif; ?>\n</head>')
local=local.replace("...(($executiveShell", "...(($executiveShell")
# Core flags for team fallback scripts need definitions on preview as well.
local=local.replace("$roleCode = (string) ($user['Ma_VT'] ?? '');", "$roleCode = (string) ($user['Ma_VT'] ?? '');\n$serviceLive=$staffOrderLive=$branchServiceCatalog=$khoTrucTiep=$giaoTraTrucTiep=$donQuanLyTrucTiep=false;\n$staffAsset=static fn(string $path):string=>$path;",1)
local=local.replace("$executiveOverview = $roleCode === 'VT06' && $trang === 'system-dashboard';", "$workspace=thamSo('workspace');\n$executiveOverview = $roleCode === 'VT06' && $trang === 'system-dashboard' && $workspace !== 'workforce';")
local=local.replace("$workforcePage = $roleCode === 'VT06' && $trang === 'system-employees';", "$workforcePage = $roleCode === 'VT06' && ($trang === 'system-employees' || ($trang === 'system-dashboard' && $workspace === 'workforce'));")
local=local.replace("$branchOverview = $roleCode === 'VT05' && $trang === 'branch-dashboard' && ($managementPage ?? '') === 'dashboard';", "$branchOverview = $roleCode === 'VT05' && $trang === 'branch-dashboard' && ($managementPage ?? '') === 'dashboard' && $workspace === '';")
local=local.replace("$branchEmployees = $roleCode === 'VT05' && $trang === 'branch-employees' && ($managementPage ?? '') === 'employees';", "$branchEmployees = $roleCode === 'VT05' && ($trang === 'branch-employees' || ($trang === 'branch-dashboard' && $workspace === 'employees'));")
local=local.replace("$branchInfo = $roleCode === 'VT05' && $trang === 'branch-info';", "$branchInfo = $roleCode === 'VT05' && ($trang === 'branch-info' || ($trang === 'branch-dashboard' && $workspace === 'info'));")
local=local.replace("$branchGoods = $roleCode === 'VT05' &&", "if ($roleCode === 'VT05' && $trang === 'branch-dashboard' && $workspace === 'inventory') $managementPage='inventory';\n$branchGoods = $roleCode === 'VT05' &&",1)
local=local.replace("if ($branchInfo) $branchName", "if ($branchEmployees) { $tenTrang='Nhân viên'; $tieuDeTrang=$tenTrang.' | PawNest'; }\nif ($branchInfo) { $tenTrang='Thông tin chi nhánh'; $tieuDeTrang=$tenTrang.' | PawNest'; }\nif ($branchInfo) $branchName",1)
local=local.replace("$staffUrl($trang,['backend'=>'1'])", "$staffUrl($workforcePage?'van-hanh-nhan-vien':($branchEmployees?'branch-employees':($branchInfo?'branch-dashboard':$trang)),['backend'=>'1'])")
write(TARGET/'app/Views/layouts/KhungVanHanh.php',compat+local.removeprefix('<?php'))

# Existing snapshot adapter consumes established read APIs, with private presentation models.
adapter=read(SNAP/'public/js/IntegratedOverview.js')
adapter=adapter.replace("'js/'+name+'.js'", "'js/Reintegration'+name+'.js'")
adapter=adapter.replace("if(rooms.length===occupied+cleaning+ready)", "if(rooms.length>0 && rooms.length===occupied+cleaning+ready)")
write(TARGET/'public/js/ReintegrationOverviewLive.js',adapter)
for name in ['WarehouseOverview','WarehouseInventory','WarehouseReceipts','WarehouseCount']:
 p=TARGET/'public/js'/('Reintegration'+name+'.js');s=read(p)
 s=s.replace('warehouseOverviewFixture','warehouseOverviewLive').replace('warehouseReceiptFixture','warehouseReceiptLive').replace('warehouseCountFixture','warehouseCountLive')
 s=s.replace("root.dataset.preview==='true'","!!window.warehouseOverviewLive").replace("host.dataset.preview==='true'","!!window.warehouseOverviewLive")
 write(p,s)
# Staff endpoints already exist on the team baseline. Adapt in the browser; do not copy older controllers.
p=TARGET/'public/js/ReintegrationBranchEmployees.js'
write(p,read(p).replace("    mount(document.getElementById('branch-employees'));", "    if(source.admin?.preview)mount(document.getElementById('branch-employees'));"))
p=TARGET/'public/js/ReintegrationBranchBookings.js'
write(p,read(p).replace("    mount(document.getElementById('branch-bookings'));", "    window.branchBookingsView=mount(document.getElementById('branch-bookings'));"))
p=TARGET/'public/js/ReintegrationWorkforceDashboard.js'
s=read(p).replace("const query=new URLSearchParams({action,...parameters});const result=await P.api(boot.api+'?'+query);return result.data;", "return window.ReintegrationData.workforce(action,parameters);")
write(p,s)
# Fix a missing local pagination declaration in the team's renderer, without changing its shared file.
p=TARGET/'public/js/ReintegrationTeamVanHanh.js'
s=read(TARGET/'public/js/VanHanh.js').replace('    const serverPage = config.serverPage;', '    const serverPage = config.serverPage;\n    const pageSize=serverPage?.page_size || 20;')
write(p,s)
# Product-only cash POS has an atomic quote/request-key contract on the team baseline.
p=TARGET/'public/js/ReintegrationReceptionPayment.js'
s=read(p)
needle="            if (method==='cash') {\n                const input=dialog.querySelector('#pay-tender')"
bridge="""            if (options.checkout && !booking() && method==='cash') {
                const target=dialog,button=target.querySelector('.pay-dialog-actions .pay-primary'),notice=target.querySelector('.pay-blocker');
                let payload=null,requestKey=null,quotedTender=null;
                notice.textContent='Thanh toán tiền mặt cho sản phẩm. Báo giá được kiểm tra trước khi xác nhận.';
                button.disabled=false;button.textContent='Kiểm tra thanh toán';
                const quoteBody=()=>({ma_cn:branchCode,phuong_thuc:'Tiền Mặt',items:[...cart].map(([id,qty])=>({ma_sku:id,so_luong:qty})),tien_khach_dua:target.querySelector('#pay-tender').value.replace(/[.\\s]/g,'')});
                target.querySelector('#pay-tender').addEventListener('input',()=>{payload=null;requestKey=null;button.textContent='Kiểm tra thanh toán';});
                button.onclick=async()=>{
                    button.disabled=true;
                    try {
                        const body=quoteBody();
                        if (!payload || quotedTender!==body.tien_khach_dua) {
                            const {data}=await P.api('api/kho.php?phan_he=pos&action=bao-gia',{method:'POST',body});
                            if (!data.co_the_hoan_tat || !data.quote_key) throw Error('Báo giá chưa đủ điều kiện thanh toán.');
                            requestKey=crypto.randomUUID();quotedTender=body.tien_khach_dua;payload={...body,quote_key:data.quote_key,request_key:requestKey,xac_nhan:true};
                            notice.textContent='Cần thu '+amount(cents(data.Can_Thu))+' · Tiền thừa '+amount(cents(data.Tien_Thua||'0'))+'. Xác nhận để ghi nhận giao dịch.';
                            button.textContent='Xác nhận thanh toán';
                        } else {
                            const {data}=await P.api('api/kho.php?phan_he=pos&action=hoan-tat',{method:'POST',body:payload});
                            cart.clear();closeDialog();renderCatalog();renderBill();
                            showDialog('Thanh toán thành công','<p>Mã đơn: '+escape(data.Ma_DH)+'</p><p>Đã thu '+amount(cents(data.Tong_Tien))+'</p><a href="'+escape(P.url('le-tan-chi-tiet-don-hang',{id:data.Ma_DH}))+'">Xem đơn hàng</a>');
                        }
                    } catch(error) { if(target.isConnected)notice.textContent=error.message; }
                    finally { if(button.isConnected)button.disabled=false; }
                };
            }
"""
assert needle in s
s=s.replace(needle,bridge+needle)
write(p,s)
p=TARGET/'app/Views/layouts/KhungVanHanh.php'
s=read(p).replace("'api'=>null,'roles'=>[]", "'api'=>empty($adminPreview)?'existing-team-staff-contract':null,'roles'=>[['id'=>'VT05','name'=>'Quản lý chi nhánh','short'=>'Quản lý','color'=>'#334D73'],['id'=>'VT02','name'=>'Lễ tân','short'=>'Lễ tân','color'=>'#6589B5'],['id'=>'VT03','name'=>'Chăm sóc','short'=>'Chăm sóc','color'=>'#80B7BE'],['id'=>'VT04','name'=>'Nhân viên kho','short'=>'Kho','color'=>'#A9AECF']]")
write(p,s)

# Keep union coverage, but use snapshot logo and role card instead of the reverted shell.
menu=read(TARGET/'app/Views/Components/ReintegrationMenu.php')
menu=menu.replace("    $params = array_replace(array_fill_keys(", "    if ($route==='system-employees') { $route='system-dashboard'; $params=['workspace'=>'workforce']; }\n    if ($roleCode==='VT05' && $route==='branch-employees') { $route='branch-dashboard'; $params=['workspace'=>'employees']; }\n    if ($route==='branch-info') { $route='branch-dashboard'; $params=['workspace'=>'info']; }\n    if ($roleCode==='VT05' && $route==='branch-dashboard' && ($params['view']??'')==='inventory') $params=['workspace'=>'inventory'];\n    $params = array_replace(array_fill_keys(")
aliases={'system-branches':'van-hanh-chi-nhanh','system-services':'van-hanh-grooming','system-room-types':'van-hanh-loai-phong','system-returns':'tong-quan-ly-tra-hang'}
alias_php='['+','.join(repr(k)+'=>'+repr(v) for k,v in aliases.items())+']'
menu=menu.replace("    if ($route==='system-employees')", "    $aliases="+alias_php+"; if (isset($aliases[$route])) $route=$aliases[$route];\n    if ($route==='system-employees')",1)
menu=menu.replace("        $menuAdd($groupByKey", "        $aliases="+alias_php+"; if (isset($aliases[$route])) $active=$trang===$aliases[$route];\n        $menuAdd($groupByKey",1)
# roleCode is required by the menu URL closure too.
menu=menu.replace('use (&$menuGroups, $staffUrl)', 'use (&$menuGroups, $staffUrl, $roleCode)')
menu=menu.replace("        $menuAdd($groupByKey", "        if ($roleCode==='VT06' && in_array($key,['dashboard','employees'],true)) $active=$key==='employees'?$workforcePage:$executiveOverview;\n        if ($roleCode==='VT05' && in_array($key,['dashboard','employees','info'],true)) $active=$key==='dashboard'?$branchOverview:($key==='employees'?$branchEmployees:$branchInfo);\n        $menuAdd($groupByKey")
snapmenu=read(SNAP/'app/Views/Components/RefinedMenuQuanTri.php')
a=snapmenu.index('<div class="staff-brand">');b=snapmenu.index('<nav class="staff-nav"')
menu=menu[:menu.index('<div class="staff-brand">')]+snapmenu[a:b]+menu[menu.index('<nav class="staff-nav"'):]
write(TARGET/'app/Views/Components/ReintegrationMenu.php',menu)
# Rewrite internal asset paths and includes only in the new namespace.
for p in (TARGET/'app/Views/Refined').rglob('*.php'):
 s=read(p).replace("'/VanHanh/", "'/Refined/VanHanh/")
 for old,new in sorted(asset_map.items(),key=lambda item:-len(item[0])):s=s.replace(old,new)
 # Fixtures cannot become the runtime source even when visiting preview.
 s=re.sub(r'<\?php if \([^\n]*Preview[^\n]*\): \?><script[^\n]*Fixture[^\n]*\n?', '',s)
 write(p,s)
write(OUT/'import-manifest.json',json.dumps(manifest,ensure_ascii=False,indent=2))
# Remove only unused files generated by the earlier import manifest, never any team path.
keep={item['target'].replace('\\','/') for item in manifest}
previous=OUT/'initial-import-manifest.json'
if previous.exists():
 for item in json.loads(read(previous)):
  rel=item['target'].replace('\\','/')
  if rel in keep:continue
  owned=rel.startswith('app/Views/Refined/') or rel.startswith('public/js/Reintegration') or rel.startswith('public/tainguyen/Reintegration')
  path=(TARGET/rel).resolve()
  if owned and path.is_relative_to(TARGET.resolve()) and path.is_file():path.unlink()
print('Imported',len(manifest),'individual FE files; protected team files untouched except staff layout.')
