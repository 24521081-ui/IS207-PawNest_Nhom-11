"""Use the approved reception frame around upstream VT02 content without replacing its workflow."""
import pathlib,re,shutil
out=pathlib.Path(__file__).resolve().parent;root=out.parents[1];target=out/'runtime'
layout=target/'app/Views/layouts/KhungVanHanh.php'
text=layout.read_text(encoding='utf-8-sig')
marker='/** Khung dùng chung cho các trang vận hành. */'
if '$vt02UseUnifiedFrame =' not in text:
 text=text.replace(marker,"$vt02UseUnifiedFrame = ($user['Ma_VT'] ?? '') === 'VT02';\nif ($vt02UseUnifiedFrame) ob_start();\n"+marker,1)
 text+='\n<?php if (!empty($vt02UseUnifiedFrame)) { $vt02Html = ob_get_clean(); require __DIR__ . "/FrameLeTanMoi.php"; } ?>\n'
 layout.write_text(text,encoding='utf8')
refined=(target/'app/Views/layouts/KhungLeTanRefined.php').read_text(encoding='utf-8-sig')
header=re.search(r'            <header class="staff-topbar">.*?</header>',refined,re.S).group(0)
helper='''<?php
/** Presentation-only composition: keep original content, JSON, API scripts and role guards. */
$receptionOverview = $trang === 'le-tan-tong-quan' && thamSo('tab') === 'overview';
$receptionAssignment = $trang === 'le-tan-phan-cong' || ($trang === 'le-tan-lich-dat' && thamSo('tab') === 'assignments');
$receptionCalendar = false;
$receptionServices = !$roomMap && ($serviceLive || in_array($trang, ['le-tan-tong-quan','le-tan-thanh-toan','le-tan-pos','le-tan-don-hang','le-tan-chi-tiet-don-hang','le-tan-ton-kho'], true));
$paymentWorkspace = in_array($trang, ['le-tan-tong-quan','le-tan-thanh-toan'], true) && !$receptionOverview;
if ($trang === 'van-hanh-khach-hang') $tenTrang = 'Khách hàng';
elseif ($trang === 'le-tan-lich-dat' && thamSo('tab') === 'services') $tenTrang = 'Dịch vụ';
elseif ($paymentWorkspace) $tenTrang = thamSo('tab') === 'history' ? 'Lịch sử giao dịch' : 'Thanh toán';
ob_start(); require THU_MUC_VIEWS . '/Components/MenuReceptionRefined.php'; $vt02Menu = ob_get_clean();
ob_start(); ?>
HEADER
<?php $vt02Header = ob_get_clean();
$vt02Html = preg_replace('~(<aside\\b[^>]*id="staff-sidebar"[^>]*>).*?</aside>~s', '$1' . $vt02Menu . '</aside>', $vt02Html, 1);
$vt02Html = preg_replace('~(<div class="staff-main-column">)\\s*<button\\b[^>]*id="staff-menu-toggle".*?</button>~s', '$1' . $vt02Header, $vt02Html, 1);
$vt02Html = preg_replace('~(<body class=")([^"]*)(")~', '$1$2 reception-overview vt02-unified$3', $vt02Html, 1);
$vt02Html = str_replace('</head>', '<link rel="stylesheet" href="tainguyen/ReceptionDashboard.css"><link rel="stylesheet" href="tainguyen/ReceptionOverview.css"><link rel="stylesheet" href="tainguyen/ReceptionUnified.css"></head>', $vt02Html);
$vt02Html = str_replace('<script src="js/MenuVanHanh.js" defer></script>', '<script src="js/ReceptionUnified.js" defer></script>', $vt02Html);
$vt02Html = str_replace('js/DongHoVanHanh.js', 'js/DongHoVanHanh.js', $vt02Html);
echo $vt02Html;
'''.replace('HEADER',header)
(target/'app/Views/layouts/FrameLeTanMoi.php').write_text(helper,encoding='utf8')
menu=target/'app/Views/Components/MenuReceptionRefined.php';s=menu.read_text(encoding='utf-8-sig')
s=s.replace("['le-tan-khach-hang','le-tan-chi-tiet-khach-hang']","['le-tan-khach-hang','le-tan-chi-tiet-khach-hang','van-hanh-khach-hang']")
menu.write_text(s,encoding='utf8')
shell=(root/'public/js/ReceptionShell.js').read_text(encoding='utf-8-sig').replace("        if(document.getElementById('service-workspace'))return;\n",'')
shell+='''
(() => {
const clock=document.getElementById('reception-clock');
function tick(){if(clock)clock.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());}
tick();setInterval(tick,30000);
})();
'''
(target/'public/js/ReceptionUnified.js').write_text(shell,encoding='utf8')
shutil.copy2(out/'ReceptionUnified.css',target/'public/tainguyen/ReceptionUnified.css')
print('Unified VT02 frame for backend screens; existing refined routes keep the same approved frame.')
