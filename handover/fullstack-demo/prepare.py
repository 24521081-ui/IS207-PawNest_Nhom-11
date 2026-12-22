import pathlib,zipfile,json,shutil
root=pathlib.Path(__file__).resolve().parents[2]
out=root/'handover/fullstack-demo'
target=out/'runtime'
if target.exists(): raise SystemExit('Runtime already exists; refusing overwrite')
target.mkdir()
with zipfile.ZipFile(out/'backend.zip') as z:z.extractall(target)
old=pathlib.Path(json.loads((root/'handover/backend-connected/environment.json').read_text())['testRoot'])
# Reuse the existing isolated demo DB. Never copy its datadir or seed/reset it.
shutil.copy2(old/'Config/database.local.php',target/'Config/database.local.php')
for prefix in ['public/js','public/tainguyen']:
 for file in (root/prefix).glob('Reception*'):
  if file.is_file():shutil.copy2(file,target/prefix/file.name)
for name in ['public/js/PhongLeTan.js','public/tainguyen/PhongLeTan.css','public/tainguyen/VanHanhBase.css','public/tainguyen/VanHanh.css','public/tainguyen/StaffOpsTheme.css','app/Views/VanHanh/PhongLuuTru.php','app/Views/VanHanh/PhanCong.php','app/Views/VanHanh/LichDat/Calendar.php','app/Views/VanHanh/TongQuanNguon.php']:
 (target/name).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/name,target/name)
shutil.copytree(root/'public/tainguyen/fonts',target/'public/tainguyen/fonts',dirs_exist_ok=True)
# The prior connected layout is already validated with session/Auth/lifecycle API. Adapt only its route boundary.
shutil.copy2(old/'app/Views/layouts/KhungLeTanRefined.php',target/'app/Views/layouts/KhungLeTanRefined.php')
shutil.copy2(old/'app/Views/Components/MenuReceptionRefined.php',target/'app/Views/Components/MenuReceptionRefined.php')
layout=target/'app/Views/layouts/KhungVanHanh.php'
layout.write_text("<?php\nif (($user['Ma_VT'] ?? '') === 'VT02' && in_array($trang, ['le-tan-tong-quan','le-tan-lich-dat','le-tan-chi-tiet-lich-dat','le-tan-phan-cong','le-tan-thanh-toan'], true) && !in_array(thamSo('tab'), ['services','history'], true) && ($trang !== 'le-tan-tong-quan' || thamSo('tab') === 'overview')) { require __DIR__.'/KhungLeTanRefined.php'; return; }\n?>\n"+layout.read_text(encoding='utf-8-sig'),encoding='utf8')
# Keep the backend's own operation theme for non-refined roles; stylesheet copied above is for reception only.
with zipfile.ZipFile(out/'backend.zip') as z:
 for name in ['public/tainguyen/VanHanh.css','public/tainguyen/StaffOpsTheme.css']:
  (target/name).write_bytes(z.read(name)) if name in z.namelist() else None
# Refined layout consumes a distinct local stylesheet so newer backend screens keep their original CSS.
shutil.copy2(root/'public/tainguyen/VanHanh.css',target/'public/tainguyen/VanHanhRefined.css')
refined=target/'app/Views/layouts/KhungLeTanRefined.php'
refined.write_text(refined.read_text(encoding='utf-8-sig').replace('tainguyen/VanHanh.css','tainguyen/VanHanhRefined.css'),encoding='utf8')
refined.write_text(refined.read_text(encoding='utf8').replace('                    <?php if ($receptionServiceLive): ?>','                    <?php if ($receptionOverview): ?><?php require THU_MUC_VIEWS . "/VanHanh/TongQuanNguon.php"; ?><?php elseif ($receptionServiceLive): ?>',1),encoding='utf8')
(target/'sessions').mkdir()
(out/'environment.json').write_text(json.dumps({'base':'origin/merge/test','commit':'1f00e3e','customerSource':'origin/fe/merge-20/12 (Dinh customer + merged backend)','localUIHead':'acc30858','runtime':str(target),'url':'http://127.0.0.1:60940/','databasePort':64559,'database':'existing isolated demo; no reset/seed'},indent=2),encoding='utf8')
print('Prepared isolated integration runtime; original working tree preserved.')
