import json,pathlib,shutil
root=pathlib.Path(__file__).resolve().parents[2]
target=pathlib.Path(json.loads((root/'handover/backend-connected/environment.json').read_text())['testRoot'])
assert target.name.startswith('PawNest-backend-live-')
for prefix in ['public/js','public/tainguyen']:
    for file in (root/prefix).glob('Reception*'):
        if file.is_file():shutil.copy2(file,target/prefix/file.name)
for name in ['public/js/PhongLeTan.js','public/tainguyen/PhongLeTan.css','public/tainguyen/VanHanhBase.css','public/tainguyen/VanHanh.css','public/tainguyen/StaffOpsTheme.css','app/Views/VanHanh/PhongLuuTru.php','app/Views/VanHanh/PhanCong.php','app/Views/VanHanh/LichDat/Calendar.php','app/Views/VanHanh/TongQuan.php','app/Views/VanHanh/TongQuanNguon.php']:
    (target/name).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/name,target/name)
shutil.copytree(root/'public/tainguyen/fonts',target/'public/tainguyen/fonts',dirs_exist_ok=True)
shutil.copy2(root/'app/Views/Components/MenuVanHanh.php',target/'app/Views/Components/MenuReceptionRefined.php')
layout=(root/'app/Views/layouts/KhungVanHanh.php').read_text(encoding='utf-8-sig').replace("'MenuVanHanh.php'","'MenuReceptionRefined.php'")
(target/'app/Views/layouts/KhungLeTanRefined.php').write_text(layout,encoding='utf-8')
original=target/'app/Views/layouts/KhungVanHanh.php'
text=original.read_text(encoding='utf-8-sig')
wrapper="<?php\nif (($user['Ma_VT'] ?? '') === 'VT02' && in_array($trang, ['le-tan-tong-quan','le-tan-lich-dat','le-tan-chi-tiet-lich-dat','le-tan-phan-cong','le-tan-thanh-toan'], true)) { require __DIR__.'/KhungLeTanRefined.php'; return; }\n?>\n"
if 'KhungLeTanRefined.php' not in text:original.write_text(wrapper+text,encoding='utf-8')
print('Frontend synchronized; upstream backend and other role layouts retained.')
