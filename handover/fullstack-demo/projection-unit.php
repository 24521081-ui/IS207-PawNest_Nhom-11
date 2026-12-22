<?php
/** In-memory query-boundary tests, not MySQL/E2E evidence. No database is opened. */
require __DIR__.'/../../app/Services/TongQuanChiNhanh.php';
class ReadStatement extends PDOStatement {
    public array $rows=[];
    public function __construct(private ReadPDO $db,private string $sql){}
    public function execute(?array $params=null):bool {
        $this->db->calls[]=['sql'=>$this->sql,'params'=>$params];
        if(str_contains($this->sql,'SELECT Ten_CN'))$this->rows=[['Ten_CN'=>'Chi nhánh kiểm thử']];
        elseif(str_contains($this->sql,'FROM Don_Hang')){
            $totals=[0,0];foreach($this->db->orders as $order){if($order['branch']!==$params[4]||$order['status']!=='Hoàn Thành')continue;foreach([0,1] as $i)if($order['at']>=$params[2*$i]&&$order['at']<$params[2*$i+1])$totals[$i]++;}
            $this->rows=[['current_value'=>$totals[0],'previous_value'=>$totals[1]]];
        }elseif(str_contains($this->sql,'vw_canh_bao_ton_kho'))$this->rows=[['count_value'=>0]];
        elseif(str_contains($this->sql,'FROM Phong'))$this->rows=[['Ma_Phong'=>'R1','Trang_Thai'=>'Sẵn Sàng','occupied'=>0],['Ma_Phong'=>'R2','Trang_Thai'=>'Sẵn Sàng','occupied'=>1],['Ma_Phong'=>'R3','Trang_Thai'=>'Đang Vệ Sinh','occupied'=>0]];
        return true;
    }
    public function fetchAll(int $mode=PDO::FETCH_DEFAULT,...$args):array{return $this->rows;}
    public function fetch(int $mode=PDO::FETCH_DEFAULT,int $cursorOrientation=PDO::FETCH_ORI_NEXT,int $cursorOffset=0):mixed{return $this->rows[0]??false;}
}
class ReadPDO extends PDO {
    public bool $active=false,$committed=false,$rolledBack=false;
    public int $offset=25200;
    public array $calls=[],$orders=[['branch'=>'CN01','status'=>'Hoàn Thành','at'=>'2026-12-21 10:00:00.000000'],['branch'=>'CN01','status'=>'Đã Hủy','at'=>'2026-12-21 09:00:00.000000'],['branch'=>'CN02','status'=>'Hoàn Thành','at'=>'2026-12-21 10:00:00.000000'],['branch'=>'CN01','status'=>'Hoàn Thành','at'=>'2026-12-21 11:58:00.000000'],['branch'=>'CN01','status'=>'Hoàn Thành','at'=>'2026-11-21 10:00:00.000000']];
    public function __construct(){}
    public function inTransaction():bool{return $this->active;}
    public function beginTransaction():bool{$this->active=true;return true;}
    public function commit():bool{$this->active=false;$this->committed=true;return true;}
    public function rollBack():bool{$this->active=false;$this->rolledBack=true;return true;}
    public function exec(string $sql):int|false{$this->calls[]=['sql'=>$sql];return 0;}
    public function query(string $query,?int $fetchMode=null,...$args):PDOStatement|false{$s=new ReadStatement($this,$query);$s->rows=[['reference_time'=>'2026-12-21 11:58:00.000000','offset_seconds'=>$this->offset]];return $s;}
    public function prepare(string $query,array $options=[]):PDOStatement|false{return new ReadStatement($this,$query);}
}
$results=[];
function check($name,$condition){global $results;$results[]=['name'=>$name,'status'=>$condition?'PASS':'FAIL','scope'=>'PDO boundary test double, not live SQL'];}
$db=new ReadPDO();$data=TongQuanChiNhanh::read($db,['Ma_VT'=>'VT05','Ma_CN'=>'CN01']);
check('Count valid completed order only, exclude cross-branch/cancelled/future cutoff',$data['periods']['month']['orders']['current']===1);
check('Same cutoff comparison',$data['periods']['month']['orders']['previous']===1);
check('Room partition invariant',array_sum(array_intersect_key($data['rooms'],array_flip(['occupied','ready','cleaning','unknown'])))===$data['rooms']['total']);
check('One read-only snapshot committed',$db->committed&&$db->calls[0]['sql']==='SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
check('No unbounded history sent to frontend',!isset($data['orders'])&&count($data['periods'])===4);
check('No business mutations',count(array_filter($db->calls,fn($c)=>preg_match('/\b(INSERT|UPDATE|DELETE|ALTER|CREATE|CALL)\b/i',$c['sql'])))===0);
$db=new ReadPDO();$db->offset=0;try{TongQuanChiNhanh::read($db,['Ma_VT'=>'VT05','Ma_CN'=>'CN01']);check('Reject unverified DB timezone',false);}catch(RuntimeException $e){check('Reject unverified DB timezone',$db->rolledBack);}
foreach(['VT01','VT02','VT03','VT04','VT06'] as $role){$db=new ReadPDO();try{TongQuanChiNhanh::read($db,['Ma_VT'=>$role,'Ma_CN'=>'CN01']);check('Role boundary '.$role,false);}catch(RuntimeException $e){check('Role boundary '.$role,!$db->calls);}}
echo json_encode($results,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
exit(count(array_filter($results,fn($r)=>$r['status']==='FAIL'))?1:0);
