"""Overlay reviewed workspace UI, retaining upstream backend/action contracts unchanged."""
import pathlib,shutil,re
root=pathlib.Path(__file__).resolve().parents[2];out=root/'handover/fullstack-demo';target=out/'runtime'
for folder in ['public/js','public/tainguyen']:
 for pattern in ['Warehouse*','BranchOverview*','StaffTable*']:
  for f in (root/folder).glob(pattern):
   if f.is_file() and 'Fixture' not in f.name: shutil.copy2(f,target/folder/f.name)
for folder in ['app/Views/VanHanh/Kho']:
 for name in ['Workspace.php','TongQuan.php','Inventory.php','CountWorkspace.php','NhapKho/Workspace.php']:
  (target/folder/name).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/folder/name,target/folder/name)
for name in ['TongQuanChiNhanh.php']:
 shutil.copy2(root/'app/Views/VanHanh'/name,target/'app/Views/VanHanh'/name)
for name in ['ManagementPages.php','MenuKho.php','MenuQuanTri.php']:
 shutil.copy2(root/'app/Views/Components'/name,target/'app/Views/Components'/('Refined'+name))
# Clone local shell, not router/Auth; no fixtures on live sessions.
shell=(root/'app/Views/layouts/KhungVanHanh.php').read_text(encoding='utf-8-sig')
shell=shell.replace("'/Components/ManagementPages.php'","'/Components/RefinedManagementPages.php'").replace("'MenuKho.php'","'RefinedMenuKho.php'").replace("'MenuQuanTri.php'","'RefinedMenuQuanTri.php'")
shell=shell.replace('tainguyen/VanHanh.css','tainguyen/VanHanhRefined.css')
shell=shell.replace("'js/", "'js/")
# Keep signed-in logout on the established Vietnamese Auth endpoint.
shell=shell.replace("'api/auth.php?action=logout'","'api/xac-thuc.php?action=dang-xuat'")
# New warehouse consumes an explicitly named live source, never a preview fixture.
start=shell.index('    <?php if ($warehouseWorkspace): ?><script src="js/WarehouseStatus.js"')
# Leave styles and pure modules; replace the deferred execution tail with awaited bootstrap.
tail='''<?php if ($warehouseWorkspace): ?><script src="js/WarehouseOverview.js" defer></script><?php endif; ?>'''
shell=shell.replace(tail,'')
shell=re.sub(r'<\?php if \(\$warehouseWorkspace\): \?><script src="js/WarehouseInventory.js".*?<\?php endif; \?>','',shell)
shell=shell.replace('</body>','<script src="js/IntegratedOverview.js" defer></script>\n</body>')
shell=shell.replace("($warehouseWorkspace || $warehouseMovements ||", "($warehouseWorkspace || $warehouseMovements ||")
(target/'app/Views/layouts/KhungNoiBoMoi.php').write_text(shell,encoding='utf8')
backend=target/'app/Views/layouts/KhungVanHanh.php';text=backend.read_text(encoding='utf-8-sig')
gate="<?php\nif (empty($adminPreview) && thamSo('backend') !== '1' && ((($user['Ma_VT'] ?? '') === 'VT05' && $trang === 'branch-dashboard' && thamSo('view') === '') || (($user['Ma_VT'] ?? '') === 'VT04' && in_array($trang, ['warehouse-dashboard','warehouse-inventory','warehouse-inbound','warehouse-stocktake'], true)))) { require __DIR__.'/KhungNoiBoMoi.php'; return; }\n?>\n"
if 'KhungNoiBoMoi.php' not in text:backend.write_text(gate+text,encoding='utf8')
for name in ['Workspace.php','TongQuan.php']:
 f=target/'app/Views/VanHanh/Kho'/name;text=f.read_text(encoding='utf-8-sig');text=re.sub(r'<\?php if \([^\n]*Preview[^\n]*\): \?><script[^\n]*Fixture[^\n]*\n?','',text);f.write_text(text,encoding='utf8')
for name in ['WarehouseOverview.js','WarehouseInventory.js','WarehouseReceipts.js','WarehouseCount.js']:
 f=target/'public/js'/name;t=f.read_text(encoding='utf-8-sig').replace('warehouseOverviewFixture','warehouseOverviewLive').replace('warehouseReceiptFixture','warehouseReceiptLive').replace('warehouseCountFixture','warehouseCountLive')
 t=t.replace("root.dataset.preview==='true'","!!window.warehouseOverviewLive").replace("host.dataset.preview==='true'","!!window.warehouseOverviewLive")
 f.write_text(t,encoding='utf8')
shutil.copy2(out/'IntegratedOverview.js',target/'public/js/IntegratedOverview.js')
shutil.copy2(out/'demo.html',target/'public/demo.html')
print('Refined VT04/VT05 mounted with explicit live adapters; upstream backend workflows retained via backend=1.')
