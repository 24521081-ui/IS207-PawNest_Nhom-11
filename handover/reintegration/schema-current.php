<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
require_once __DIR__.'/../../Config/database.php';
$pdo=database();$sql=file_get_contents(__DIR__.'/../../database/01_Tables.sql');
$expected=[];
preg_match_all('/CREATE TABLE ([A-Za-z0-9_]+)\s*\((.*?)\n\)/s',$sql,$tables,PREG_SET_ORDER);
foreach($tables as $table){
    $columns=[];
    foreach(explode("\n",$table[2]) as $line){
        if(preg_match('/^\s*([A-Za-z0-9_]+)\s+((?:VAR)?CHAR|INT|BIGINT|TINYINT|SMALLINT|DECIMAL|DATETIME|TIMESTAMP|DATE|TIME|TEXT|ENUM|JSON|BOOLEAN)\b/i',$line,$m))$columns[]=$m[1];
    }
    $expected[$table[1]]=$columns;
}
$live=[];
foreach($pdo->query('SELECT TABLE_NAME,COLUMN_NAME,COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME,ORDINAL_POSITION') as $row)$live[strtolower($row['TABLE_NAME'])][strtolower($row['COLUMN_NAME'])]=$row['COLUMN_TYPE'];
$missingTables=[];$missingColumns=[];
foreach($expected as $name=>$columns){
    if(!isset($live[strtolower($name)])){$missingTables[]=$name;continue;}
    foreach($columns as $column)if(!isset($live[strtolower($name)][strtolower($column)]))$missingColumns[]=$name.'.'.$column;
}
$counts=[];
foreach(['San_Pham','Phien_Ban_SP','Ton_Kho','Dat_Lich','Don_Hang','Phieu_NH','Phieu_Kiem_Ke'] as $name)$counts[$name]=(int)$pdo->query('SELECT COUNT(*) FROM `'.$name.'`')->fetchColumn();
$report=['identity'=>$pdo->query('SELECT VERSION() version,DATABASE() db,@@port port')->fetch(),'expected_table_count'=>count($expected),'missing_tables'=>$missingTables,'missing_columns'=>$missingColumns,'counts'=>$counts,'live_views'=>$pdo->query("SELECT TABLE_NAME FROM information_schema.VIEWS WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME")->fetchAll(PDO::FETCH_COLUMN),'schema_file_sha256'=>hash_file('sha256',__DIR__.'/../../database/01_Tables.sql'),'changes_applied'=>false];
file_put_contents(__DIR__.'/schema-current.json',json_encode($report,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));
echo json_encode($report,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
