import pathlib,shutil
out=pathlib.Path(__file__).resolve().parent;root=out.parents[1];target=out/'runtime'
for name in ['app/Services/TongQuanChiNhanh.php','app/Services/KyBaoCaoChiNhanh.php','app/Views/VanHanh/TongQuanChiNhanh.php','public/js/BranchOverview.js','public/tainguyen/BranchOverview.css']:
 (target/name).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/name,target/name)
layout=target/'app/Views/layouts/KhungNoiBoMoi.php';s=layout.read_text(encoding='utf-8-sig')
marker="if ($branchOverview) $branchName = (string) ($user['Ten_CN'] ?? ('Chi nhánh ' . $branchCode));"
replacement='''if ($branchOverview && empty($adminPreview)) {
    require_once THU_MUC_GOC . '/app/Services/TongQuanChiNhanh.php';
    try { $vt05Snapshot = TongQuanChiNhanh::read(database(), $user); $branchName=$vt05Snapshot['branchName']; }
    catch (Throwable $error) { $vt05Snapshot=['state'=>'ERROR','message'=>'Impossible de charger']; error_log('VT05 snapshot: '.get_class($error)); }
}'''.replace('Impossible de charger','Không tải được snapshot Tổng quan. Vui lòng tải lại trang.')
if marker in s:s=s.replace(marker,replacement)
s=s.replace("if ($branchOverview) {\n    require_once THU_MUC_GOC . '/app/Services/TongQuanChiNhanh.php';", "if ($branchOverview && empty($adminPreview)) {\n    require_once THU_MUC_GOC . '/app/Services/TongQuanChiNhanh.php';")
needle='<script src="js/IntegratedOverview.js" defer></script>'
s=s.replace(needle,'<?php if (!$branchOverview): ?>'+needle+'<?php endif; ?>') if '<?php if (!$branchOverview): ?>'+needle not in s else s
layout.write_text(s,encoding='utf8')
shutil.copy2(root/'public/js/BranchAnalytics.js',target/'public/js/BranchAnalytics.js')
if 'js/BranchAnalytics.js' not in s:
 s=s.replace('<script src="js/BranchOverview.js" defer></script>', '<script src="js/BranchAnalytics.js" defer></script><script src="js/BranchOverview.js" defer></script>');layout.write_text(s,encoding='utf8')
print('VT05 read-only server snapshot connected; no endpoint or database change.')
