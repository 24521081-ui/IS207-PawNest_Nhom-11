<?php
declare(strict_types=1);
require_once __DIR__.'/LichGrooming.php';

// Điều phối F27; giữ nguyên engine/checker F25. Phút nguyên, khoảng nửa mở.
function deXuatGroomingTrongLuuTru(array $jobs,array $windows,?array $capacity,array $occupied=[],array $options=[]):array
{
    $result=static fn($status,$plan=[],$nodes=0,$phase=null)=>['status'=>$status,'plan'=>$plan,'nodes'=>$nodes,'phase'=>$phase,'optimal'=>false];
    $budget=$options['max_nodes']??chinhSachGrooming()['max_nodes'];
    if(!is_int($budget)||$budget<0)return $result('INVALID_INPUT');
    // Dùng validator gốc, không tiêu thụ ngân sách tìm kiếm và không bỏ qua UNKNOWN.
    $valid=deXuatLichGrooming($jobs,$windows,$capacity,$occupied,['max_nodes'=>0]);
    if($valid['status']!=='SEARCH_LIMIT')return $result($valid['status']);
    usort($windows,static fn($a,$b)=>$a['start']<=>$b['start']);
    $left=$windows[0]['start'];$right=max(array_column($windows,'end'));
    $clip=static function(array $rows)use($left,$right):array{
        $out=[];foreach($rows as $r){$r['start']=max($left,$r['start']);$r['end']=min($right,$r['end']);if($r['start']<$r['end'])$out[]=$r;}return $out;
    };
    // Phản xạ trục thời gian biến forward F25 thành tìm từ cuối thời gian lưu trú.
    $reflect=static fn(array $rows)=>array_map(static fn($r)=>[...$r,'start'=>$right-$r['end'],'end'=>$right-$r['start']],$rows);
    $calendar=$reflect($clip($capacity));$busy=$reflect($clip($occupied));$nodes=0;
    $attempt=static function(array $ws,string $phase)use($jobs,$windows,$capacity,$occupied,$reflect,$calendar,$busy,$right,&$nodes,$budget,$result):array{
        $r=deXuatLichGrooming($jobs,$reflect($ws),$calendar,$busy,['max_nodes'=>max(0,$budget-$nodes)]);$nodes+=$r['nodes'];
        $plan=array_map(static fn($p)=>[...$p,'start'=>$right-$p['end'],'end'=>$right-$p['start']],$r['plan']);
        if($r['status']==='FEASIBLE'&&!kiemTraPhuongAnGrooming($jobs,$windows,$capacity,$occupied,$plan))throw new LogicException('Invalid reflected grooming plan');
        return $result($r['status'],$plan,$nodes,$phase);
    };
    foreach(array_reverse($windows) as $w){
        $r=$attempt([$w],'MOT_NGAY');
        if($r['status']!=='INFEASIBLE')return $r;
    }
    return $attempt($windows,'NHIEU_NGAY');
}

function cuaSoGroomingTrongLuuTru(DateTimeImmutable $start,DateTimeImmutable $end):array
{
    $tz=new DateTimeZone(chinhSachGrooming()['timezone']);$start=$start->setTimezone($tz);$end=$end->setTimezone($tz);$out=[];
    [$oh,$om]=array_map('intval',explode(':',chinhSachGrooming()['gio_mo']));[$ch,$cm]=array_map('intval',explode(':',chinhSachGrooming()['gio_dong']));
    for($day=$start->setTime(0,0);$day<$end;$day=$day->modify('+1 day')){
        $a=max($start,$day->setTime($oh,$om));$b=min($end,$day->setTime($ch,$cm));
        if($a<$b)$out[]=['start'=>intdiv($a->getTimestamp()+59,60),'end'=>intdiv($b->getTimestamp(),60)];
    }
    return $out;
}
