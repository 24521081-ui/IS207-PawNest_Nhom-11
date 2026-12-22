<?php
require __DIR__ . '/../../app/Services/KyBaoCaoChiNhanh.php';
$results=[];
function check($name,$condition) { global $results; $results[]=['name'=>$name,'status'=>$condition?'PASS':'FAIL']; }
$tz=new DateTimeZone('Asia/Ho_Chi_Minh'); // Explicit TEST input; not a live timezone certification.
$now=new DateTimeImmutable('2026-03-31 11:58:12.123456',$tz);
$m=KyBaoCaoChiNhanh::ranges('month',$now);
check('MTD begins at local midnight',$m['current'][0]->format('Y-m-d H:i:s')==='2026-03-01 00:00:00');
check('MTD cutoff preserves microseconds',$m['current'][1]===$now);
check('Short comparison month clamps day and preserves clock',$m['previous'][1]->format('Y-m-d H:i:s.u')==='2026-02-28 11:58:12.123456');
$leap=KyBaoCaoChiNhanh::ranges('month',new DateTimeImmutable('2024-03-31 09:15:00',$tz));
check('Leap year February',$leap['previous'][1]->format('Y-m-d H:i')==='2024-02-29 09:15');
$year=KyBaoCaoChiNhanh::ranges('previousMonth',new DateTimeImmutable('2027-01-01 12:00:00',$tz));
check('Previous full month across year',$year['current'][0]->format('Y-m-d')==='2026-12-01'&&$year['current'][1]->format('Y-m-d')==='2027-01-01');
check('Full comparison month',$year['previous'][0]->format('Y-m-d')==='2026-11-01'&&$year['previous'][1]->format('Y-m-d')==='2026-12-01');
$today=KyBaoCaoChiNhanh::ranges('today',$now);
check('Today same cutoff yesterday',$today['previous'][1]->format('Y-m-d H:i:s')==='2026-03-30 11:58:12');
$week=KyBaoCaoChiNhanh::ranges('last7',$now);
check('Last seven inclusive calendar days',$week['current'][0]->format('Y-m-d')==='2026-03-25');
check('Previous seven same cutoff',$week['previous'][0]->format('Y-m-d')==='2026-03-18'&&$week['previous'][1]->format('Y-m-d H:i:s')==='2026-03-24 11:58:12');
try{KyBaoCaoChiNhanh::ranges('invalid',$now);check('Reject invalid enum',false);}catch(InvalidArgumentException $e){check('Reject invalid enum',true);}
check('Growth positive',abs(KyBaoCaoChiNhanh::growth(120,100)-20)<0.0001);
check('Growth negative',KyBaoCaoChiNhanh::growth(80,100)===-20.0);
check('Growth neutral',KyBaoCaoChiNhanh::growth(100,100)===0.0);
check('Zero previous unavailable',KyBaoCaoChiNhanh::growth(100,0)===null);
check('Negative previous unavailable',KyBaoCaoChiNhanh::growth(100,-10)===null);
check('Missing comparison unavailable',KyBaoCaoChiNhanh::growth(100,null)===null);
check('Missing current unavailable',KyBaoCaoChiNhanh::growth(null,100)===null);
echo json_encode($results,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
exit(count(array_filter($results,fn($r)=>$r['status']==='FAIL'))?1:0);
