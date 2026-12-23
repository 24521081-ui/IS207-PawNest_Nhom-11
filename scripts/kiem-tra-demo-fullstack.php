<?php

declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$tenDemo = $argv[1] ?? 'pawnest_fullstack_demo_20261223_v2';
if (!preg_match('/\Apawnest_fullstack_demo_[a-z0-9_]{1,40}\z/', $tenDemo)) throw new RuntimeException('Sai tên database demo.');
putenv('PAWNEST_DB_NAME='.$tenDemo);
require dirname(__DIR__).'/Config/database.php';
$pdo=database();
$checks=[];
$queries=[
    'khach_hang'=>['SELECT COUNT(*) FROM Khach_Hang',20],
    'thu_cung'=>['SELECT COUNT(*) FROM Thu_Cung',30],
    'dich_vu'=>['SELECT COUNT(*) FROM Dich_Vu',15],
    'phan_cong'=>['SELECT (SELECT COUNT(*) FROM PC_DV)+(SELECT COUNT(*) FROM PC_Luu_Tru)',25],
    'dang_luu_tru'=>["SELECT COUNT(*) FROM CT_TC_Dat_Phong JOIN CT_Dat_Phong USING(Ma_CT_DP) WHERE Trang_Thai='Đang Lưu Trú'",10],
    'san_pham'=>['SELECT COUNT(*) FROM San_Pham',40],
    'nha_cung_cap'=>['SELECT COUNT(DISTINCT Nha_Cung_Cap) FROM Phieu_NH',6],
    'phieu_nhap'=>['SELECT COUNT(*) FROM Phieu_NH',20],
    'chung_tu_xuat'=>['SELECT COUNT(*) FROM Don_Hang',15],
    'bien_dong'=>['SELECT COUNT(*) FROM Bien_Dong_TK',60],
    'sap_het'=>['SELECT COUNT(*) FROM Ton_Kho WHERE SL_Kha_Dung>0 AND SL_Kha_Dung<=Dinh_Muc_Ton_Toi_Thieu',8],
    'het_hang'=>['SELECT COUNT(*) FROM Ton_Kho WHERE SL_Ton_Thuc_Te=0 AND SL_Kha_Dung=0',4],
    'kiem_ke'=>["SELECT COUNT(*) FROM Phieu_Kiem_Ke WHERE Ma_PKK LIKE 'VT04-%'",5],
    'ton_so_lech'=>['SELECT COUNT(*) FROM Ton_Kho t LEFT JOIN (SELECT Ma_Kho,Ma_SKU,SUM(SL_Bien_Dong_Thuc_Te) a,SUM(SL_Bien_Dong_Giu_Cho) b FROM Bien_Dong_TK GROUP BY Ma_Kho,Ma_SKU) l USING(Ma_Kho,Ma_SKU) WHERE t.SL_Ton_Thuc_Te<>COALESCE(l.a,0) OR t.SL_Giu_Cho<>COALESCE(l.b,0)',0],
    'tong_tien_lich_lech'=>['SELECT COUNT(*) FROM Dat_Lich d WHERE d.Tong_Tien<>COALESCE((SELECT SUM(Don_Gia_Khi_Dat) FROM CT_Dat_DV WHERE Ma_DL=d.Ma_DL),0)+COALESCE((SELECT SUM(Thanh_Tien) FROM CT_Dat_Phong WHERE Ma_DL=d.Ma_DL),0)',0],
    'lich_nhan_vien_trung'=>["SELECT COUNT(*) FROM PC_DV a JOIN CT_Dat_DV x ON x.Ma_CT_DV=a.Ma_CT_DV JOIN PC_DV b ON a.Ma_NV_Thuc_Hien=b.Ma_NV_Thuc_Hien AND a.Ma_PC_DV<b.Ma_PC_DV JOIN CT_Dat_DV y ON y.Ma_CT_DV=b.Ma_CT_DV WHERE x.Bat_Dau_Du_Kien<y.Ket_Thuc_Du_Kien AND x.Ket_Thuc_Du_Kien>y.Bat_Dau_Du_Kien",0],
    'phong_trung'=>["SELECT COUNT(*) FROM CT_Dat_Phong a JOIN CT_Dat_Phong b ON a.Ma_Phong=b.Ma_Phong AND a.Ma_CT_DP<b.Ma_CT_DP WHERE a.Nhan_Phong_Du_Kien<b.Tra_Phong_Du_Kien AND a.Tra_Phong_Du_Kien>b.Nhan_Phong_Du_Kien",0],
    'phan_cong_sai_chi_nhanh'=>['SELECT COUNT(*) FROM PC_DV p JOIN CT_Dat_DV c USING(Ma_CT_DV) JOIN Dat_Lich d USING(Ma_DL) JOIN Nhan_Vien n ON n.Ma_NV=p.Ma_NV_Thuc_Hien WHERE n.Ma_CN<>d.Ma_CN',0],
];
foreach($queries as $name=>[$sql,$expected]) {
    $actual=(int)$pdo->query($sql)->fetchColumn();
    $checks[$name]=['expected'=>$expected,'actual'=>$actual,'pass'=>$actual===$expected];
}
$fks=$pdo->query("SELECT TABLE_NAME,CONSTRAINT_NAME,REFERENCED_TABLE_NAME,GROUP_CONCAT(CONCAT('c.`',COLUMN_NAME,'`=p.`',REFERENCED_COLUMN_NAME,'`') ORDER BY ORDINAL_POSITION SEPARATOR ' AND ') j,GROUP_CONCAT(CONCAT('c.`',COLUMN_NAME,'` IS NOT NULL') ORDER BY ORDINAL_POSITION SEPARATOR ' AND ') present,MIN(REFERENCED_COLUMN_NAME) pk FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL GROUP BY TABLE_NAME,CONSTRAINT_NAME,REFERENCED_TABLE_NAME")->fetchAll();
$orphans=0;
foreach($fks as $fk) $orphans+=(int)$pdo->query("SELECT COUNT(*) FROM `{$fk['TABLE_NAME']}` c LEFT JOIN `{$fk['REFERENCED_TABLE_NAME']}` p ON {$fk['j']} WHERE {$fk['present']} AND p.`{$fk['pk']}` IS NULL")->fetchColumn();
$checks['khoa_ngoai']=['constraints'=>count($fks),'orphans'=>$orphans,'pass'=>$orphans===0];
$checks['nhat_ky']=$pdo->query('SELECT Loai_Hoat_Dong,COUNT(*) total FROM Nhat_Ky_Luu_Tru GROUP BY Loai_Hoat_Dong')->fetchAll();
$checks['lich_theo_ngay']=$pdo->query('SELECT DATE(Bat_Dau_Du_Kien) ngay,COUNT(*) total FROM CT_Dat_DV GROUP BY DATE(Bat_Dau_Du_Kien)')->fetchAll();
$checks['tien_do']=$pdo->query('SELECT Trang_Thai,COUNT(*) total FROM CT_Dat_DV GROUP BY Trang_Thai')->fetchAll();
echo json_encode(['database'=>$tenDemo,'checks'=>$checks],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT),"\n";
foreach($checks as $check) if(isset($check['pass'])&&!$check['pass']) exit(1);
