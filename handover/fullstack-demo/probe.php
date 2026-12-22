<?php
require __DIR__.'/runtime/Config/database.php';
$db=database();
echo json_encode(['accounts'=>$db->query("SELECT t.Email,t.Ma_VT,n.Ma_CN FROM Tai_Khoan t LEFT JOIN Nhan_Vien n USING(Ma_TK) WHERE t.Email LIKE '%pawnest.test' ORDER BY t.Ma_VT")->fetchAll(PDO::FETCH_ASSOC),'counts'=>['bookings'=>$db->query('SELECT COUNT(*) FROM Dat_Lich')->fetchColumn(),'products'=>$db->query('SELECT COUNT(*) FROM Phien_Ban_SP')->fetchColumn()]],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT);
