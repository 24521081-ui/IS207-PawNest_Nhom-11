<?php
declare(strict_types=1);
require_once __DIR__ . '/../../app/Controllers/NhanSuHeThongController.php';
$checks = [];
function check(bool $condition, string $name): void { global $checks; if (!$condition) throw new RuntimeException($name); $checks[]=$name; }

// PDO trace double: verifies bound inputs and read/query boundaries without a database or schema changes.
final class WorkforceTestPDO extends PDO
{
    public array $trace=[];
    public bool $active=false;
    public bool $fail=false;
    public function __construct() {}
    public function exec(string $statement): int|false { $this->trace[]=['sql'=>$statement]; return 0; }
    public function beginTransaction(): bool { $this->active=true; return true; }
    public function inTransaction(): bool { return $this->active; }
    public function commit(): bool { $this->trace[]=['commit'=>true]; $this->active=false; return true; }
    public function rollBack(): bool { $this->trace[]=['rollback'=>true]; $this->active=false; return true; }
    public function prepare(string $query, array $options=[]): PDOStatement|false { return new WorkforceTestStatement($this,$query); }
    public function query(string $query, ?int $fetchMode=null, mixed ...$fetchModeArgs): PDOStatement|false { $statement=new WorkforceTestStatement($this,$query); $statement->execute(); return $statement; }
}
final class WorkforceTestStatement extends PDOStatement
{
    private array $bound=[];
    public function __construct(private WorkforceTestPDO $owner,private string $sql) {}
    public function bindValue(string|int $param,mixed $value,int $type=PDO::PARAM_STR): bool { $this->bound[ltrim((string)$param,':')]=['value'=>$value,'type'=>$type]; return true; }
    public function execute(?array $params=null): bool { $this->owner->trace[]=['sql'=>$this->sql,'params'=>$params,'bound'=>$this->bound]; if($this->owner->fail)throw new PDOException('synthetic test failure'); return true; }
    public function fetchAll(int $mode=PDO::FETCH_DEFAULT,mixed ...$args): array {
        if(str_contains($this->sql,'GROUP BY'))return [['branchId'=>'TEST01','roleId'=>'VT03','count'=>'2'],['branchId'=>'TEST01','roleId'=>'VT05','count'=>'1']];
        if(str_contains($this->sql,'AS branchId, n.Ma_NV'))return [['branchId'=>'TEST01','id'=>'M1','name'=>'Quản lý thử']];
        if(str_contains($this->sql,'FROM Chi_Nhanh ORDER BY'))return [['id'=>'TEST01','name'=>'Chi nhánh thử'],['id'=>'TEST02','name'=>'Chi nhánh trống']];
        return [['id'=>'N1','name'=>'Đỗ An','branchId'=>'TEST01','branchName'=>'Chi nhánh thử','roleId'=>'VT03','roleName'=>'Chăm sóc','status'=>'Nghỉ Việc']];
    }
    public function fetchColumn(int $column=0): mixed { return str_contains($this->sql,'COUNT(*)')?15:1; }
    public function fetch(int $mode=PDO::FETCH_DEFAULT,int $cursorOrientation=PDO::FETCH_ORI_NEXT,int $cursorOffset=0): mixed { return false; }
}

foreach(['VT01','VT02','VT03','VT04','VT05',''] as $role){try{workforceAuthorize(['Ma_VT'=>$role]);throw new LogicException('accepted');}catch(RuntimeException $error){check($error->getCode()===403,'Reject wrong role '.$role);}}
workforceAuthorize(['Ma_VT'=>'VT06']);check(true,'VT06 allowed by dedicated controller guard');
foreach([['action'=>[]],['action'=>'delete'],['q'=>[]],['action'=>'directory','role'=>'VT06'],['action'=>'directory','page'=>'0'],['action'=>'directory','page'=>'-1'],['action'=>'directory','page'=>'1 OR 1'],['action'=>'directory','size'=>'1000'],['action'=>'directory','branch'=>str_repeat('a',21)],['action'=>'directory','q'=>str_repeat('á',101)],['action'=>'employee','id'=>''],['action'=>'employee','id'=>[]],['action'=>'overview','previewRole'=>'VT06'],['action'=>'directory','sort'=>'salary'],['action'=>'directory','q'=>"bad\0string"]] as $index=>$input){try{workforceFilters($input);throw new LogicException('accepted');}catch(InvalidArgumentException $error){check($error->getCode()===400,'Reject invalid filter '.$index);}}
$input=workforceFilters(['action'=>'directory','q'=>'  Đỗ An  ','branch'=>'TEST01','role'=>'VT03','size'=>'6','page'=>'2']);check($input['q']==='Đỗ An'&&$input['page']===2,'Normalize valid filters, no loss of Vietnamese');
$db=new WorkforceTestPDO();$overview=workforceRead(['Ma_VT'=>'VT06'],['action'=>'overview'],$db);
check($overview['totals']['total']===3,'System count is sum of same-scope grouped rows');
check($overview['totals']['branches']===2,'Directory branches includes empty branches');
check($overview['totals']['roles']['VT03']===2&&$overview['totals']['roles']['VT05']===1,'Role totals reconcile');
check($overview['branches'][1]['total']===0,'Verified empty branch remains zero');
check($overview['branches'][0]['managers'][0]['id']==='M1','Branch manager identity reused without inventing direct manager');
check(!$db->inTransaction(),'Overview snapshot commits');
$sql=implode("\n",array_column($db->trace,'sql'));
check(str_contains($sql,'REPEATABLE READ')&&str_contains($sql,'READ ONLY'),'Snapshot is repeatable-read and read-only');
check(str_contains($sql,'COUNT(DISTINCT n.Ma_NV)'),'Overview avoids join multiplication');
check(str_contains($sql,"('VT02','VT03','VT04','VT05')"),'Overview role scope excludes VT06 and customer');
check(!str_contains($sql,'t.Trang_Thai'),'Locked account is not excluded by workforce scope');
check(!preg_match('/Luong|CCCD|Ngay_Sinh|Mat_Khau|Ghi_Chu|t.Email|t.SDT/',$sql),'Overview does not retrieve contacts or sensitive fields');
check(count(array_filter($db->trace,fn($item)=>isset($item['sql'])&&str_contains($item['sql'],'SELECT')))===3,'Overview uses three fixed queries, no per-branch N+1');
$db=new WorkforceTestPDO();$model=new NhanSuHeThong($db);$directory=$model->directory(workforceFilters(['action'=>'directory','q'=>'_%=','branch'=>'TEST01','role'=>'VT03','page'=>'99','size'=>'6']));
check($directory['page']===3&&$directory['total']===15,'Directory clamps page to available results');
$select=array_values(array_filter($db->trace,fn($item)=>isset($item['bound'])&&str_contains($item['sql'],'LIMIT')))[0];
check($select['bound']['name']['value']==='%=_=%==%','Search escapes literal percent, underscore and escape character');
check($select['bound']['limit']['type']===PDO::PARAM_INT&&$select['bound']['offset']['value']===12,'Limit and offset bound as integers');
check($select['bound']['branch']['value']==='TEST01'&&$select['bound']['role']['value']==='VT03','Branch and role combined through prepared AND filters');
check(str_contains($select['sql'],'utf8mb4_unicode_ci'),'Unicode accent-insensitive collation selected');
check(!str_contains($select['sql'],'t.Email')&&!str_contains($select['sql'],'t.SDT'),'Paged directory omits contact fields until profile opened');
check(!str_contains($select['sql'],'n.Trang_Thai='),'Directory does not filter employment statuses');
$db=new WorkforceTestPDO();$db->fail=true;try{(new NhanSuHeThong($db))->overview();}catch(PDOException $error){}
check(!$db->inTransaction()&&isset(end($db->trace)['rollback']),'Read error rolls back snapshot instead of returning zero data');
$empty=NhanSuHeThongProjection::overview(['branches'=>[],'counts'=>[],'managers'=>[]]);check($empty['totals']['total']===0&&$empty['branches']===[],'Verified empty source is zero, not unavailable');
$bootstrap=workforceBootstrap(['Ma_VT'=>'VT06'],true);check($bootstrap['api']===null&&$bootstrap['overview']['totals']===null,'Preview has no fake data or API bypass');
try{workforceRead(['Ma_VT'=>'VT06'],['action'=>'employee','id'=>'unknown'],new WorkforceTestPDO());throw new LogicException('accepted');}catch(RuntimeException $error){check($error->getCode()===404,'Employee outside allowed result is 404');}
echo json_encode(['passed'=>count($checks),'checks'=>$checks,'database'=>'PDO trace double, no live DB or schema creation','mysqlCollationAndLiveAcl'=>'NOT_TESTED'],JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . PHP_EOL;
