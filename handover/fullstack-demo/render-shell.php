<?php
if(PHP_SAPI!=='cli')exit;
define('THU_MUC_GOC',__DIR__.'/runtime');define('THU_MUC_VIEWS',THU_MUC_GOC.'/app/Views');
function h($v):string{return htmlspecialchars((string)$v,ENT_QUOTES,'UTF-8');}
function thamSo(string $k,string $default=''):string{return $_GET[$k]??$default;}
function url(string $route,array $p=[]):string{return 'index.php?'.http_build_query(['trang'=>$route]+$p);}
function icon(string $k):string{return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18v18H3z"/></svg>';}
function layCsrfToken():string{return 'HARNESS-NOT-A-SESSION-TOKEN';}
function database(){return new class{function prepare($q){return new class{function execute($p){}function fetchColumn(){return 'Chi nhánh fixture';}};}};}
$trang='van-hanh-khach-hang';$_GET=[];$user=['Ma_VT'=>'VT02','Ma_CN'=>'CN01','Ma_NV'=>'HARNESS-NV','Ma_TK'=>'HARNESS','Ho_Ten'=>'Lễ tân fixture','Email'=>'fixture@example.invalid','SDT'=>null];$adminPreview=false;
$tenTrang='Khách hàng';$tieuDeTrang='Shell fixture';$cauHinh=['role'=>'VT02','ten'=>'Khách hàng','file'=>'VanHanh/DanhSach.php'];$sharedDirectory=true;$screenData=[];
$products=$groups=$branches=$addresses=$services=$rooms=$paths=[];$previewDashboards=['VT02'=>'le-tan-tong-quan'];
$duLieuBanDau=['profile'=>['name'=>'Lễ tân fixture','email'=>'fixture@example.invalid','phone'=>''],'cart'=>[],'pets'=>[],'orders'=>[],'bookings'=>[],'donations'=>[]];
$fileNoiDung=__DIR__.'/shell-content-fixture.php';
require THU_MUC_VIEWS.'/layouts/KhungVanHanh.php';
