<?php
/** CLI-only presentation harness. No Auth bootstrap, database or writes. */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('THU_MUC_GOC', __DIR__.'/runtime');
define('THU_MUC_VIEWS', THU_MUC_GOC.'/app/Views');
function h($value): string { return htmlspecialchars((string)$value,ENT_QUOTES,'UTF-8'); }
function thamSo(string $key,string $default=''):string{return $_GET[$key]??$default;}
function url(string $page,array $params=[]):string{return 'index.php?'.http_build_query(['trang'=>$page]+$params);}
function icon(string $name):string{return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 11h12v10H6z"/></svg>';}
$_GET=[];$trang='branch-dashboard';$adminPreview=true;
$user=['Ma_CN'=>'CN01','Ma_VT'=>'VT05','Ma_TK'=>'HARNESS','Ma_NV'=>'HARNESS','Ho_Ten'=>'Presentation fixture','Ten_VT'=>'Quản lý chi nhánh','Email'=>'fixture@example.invalid','SDT'=>null];
$duLieuBanDau=['profile'=>['name'=>'Presentation fixture','email'=>'fixture@example.invalid','phone'=>''],'cart'=>[],'pets'=>[],'orders'=>[],'bookings'=>[],'donations'=>[]];
$products=$groups=$branches=$addresses=$services=$rooms=$paths=[];
$previewDashboards=['VT05'=>'branch-dashboard'];$tenTrang='Tổng quan';$tieuDeTrang='VT05 presentation harness';$cauHinh=['adminPage'=>'dashboard'];$fileNoiDung=THU_MUC_VIEWS.'/VanHanh/Portal.php';
require THU_MUC_VIEWS.'/layouts/KhungNoiBoMoi.php';
