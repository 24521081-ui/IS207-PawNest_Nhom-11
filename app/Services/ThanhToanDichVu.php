<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/MaDinhDanh.php';

/** Shared development adapter. Real providers must supply their own verified adapter. */
function yeuCauCongThanhToanDichVuThu():void
{
    if(!cauHinhDatCocThu()['Bat_Thu_Nghiem']||(PHP_SAPI!=='cli'&&!in_array($_SERVER['REMOTE_ADDR']??'',['127.0.0.1','::1'],true)))throw new LoiXacThuc('Thanh toán thử nghiệm chưa được bật.',404);
}

function kyKetQuaThanhToanDichVuThu(array $event):string
{
    yeuCauCongThanhToanDichVuThu();
    return hash_hmac('sha256',json_encode($event,JSON_THROW_ON_ERROR),(string)getenv('PAWNEST_DEMO_PAYMENT_SECRET'));
}

/** The caller locks the booking and computes the remaining amount from its invoice. */
function ghiThanhToanConLaiThu(PDO $pdo,string $booking,string $amount):void
{
    yeuCauCongThanhToanDichVuThu();
    if(!$pdo->inTransaction())throw new LogicException('Thanh toán phải nằm trong transaction lịch.');
    if((int)str_replace('.','',$amount)<=0)return;
    $event=['Ma_DL'=>$booking,'Muc_Dich'=>'Thanh Toán','So_Tien'=>$amount];
    $reference='FINAL-'.substr(kyKetQuaThanhToanDichVuThu($event),0,64);
    $q=$pdo->prepare("INSERT INTO Thanh_Toan(Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,Ma_Tham_Chieu_GD,Request_Key,Trang_Thai,Thoi_Diem_TT) VALUES(?,?,'Thanh Toán','Trực Tuyến',?,'PAWNEST_DEMO',?,?,'Thành Công',NOW())");
    $q->execute([capMaDinhDanh($pdo,'TT'),$booking,$amount,$reference,'service-final-'.$booking]);
}
