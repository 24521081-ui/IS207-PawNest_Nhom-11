<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') exit(1);
$name = $argv[1] ?? '';
if (!preg_match('/\Apn_[a-z0-9_]{1,40}\z/', $name)) {
    throw new InvalidArgumentException('Cần tên schema mới dạng pn_ten.');
}
$root = dirname(__DIR__);
$path = $root.'/Config/database.local.php';
$config = is_file($path) ? require $path : [];
$host = getenv('PAWNEST_DB_HOST') ?: ($config['host'] ?? '127.0.0.1');
$port = getenv('PAWNEST_DB_PORT') ?: ($config['port'] ?? 3306);
$user = getenv('PAWNEST_DB_USER') ?: ($config['user'] ?? '');
$password = getenv('PAWNEST_DB_PASSWORD');
if ($password === false) $password = $config['password'] ?? '';
$client = getenv('PAWNEST_MYSQL') ?: 'mysql';
$pdo = new PDO("mysql:host=$host;port=$port;charset=utf8mb4", $user, $password);
$pdo->exec("SET time_zone='+07:00'");
if ($pdo->query('SELECT NOW()')->fetchColumn() < '2026-12-24 18:00:00') {
    throw new RuntimeException('Chưa tới ngày chốt lịch sử S2.');
}
$files = ['01_Tables','02_Functions','03_Triggers','04_Procedures','05_Views',
    '06_Events','07_Master_Data','08_Final_Sample_Data','09_Verify_Data'];
$start = microtime(true);
// CREATE không có IF NOT EXISTS để dừng ngay khi đích đã có dữ liệu.
$pdo->exec("CREATE DATABASE `$name` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci");
foreach ($files as $file) {
    $t = microtime(true);
    $path = "$root/database/$file.sql";
    $cmd = [$client,'--no-defaults','--protocol=TCP',"--host=$host","--port=$port","--user=$user",
        '--default-character-set=utf8mb4','--batch','--skip-column-names','--silent',$name];
    $process = proc_open($cmd,[['file',$path,'r'],['pipe','w'],STDERR],$pipes,null,
        ['MYSQL_PWD'=>$password]+getenv());
    if (!$process) throw new RuntimeException('Không mở được MySQL client.');
    $output = stream_get_contents($pipes[1]);
    fclose($pipes[1]);
    $code = proc_close($process);
    printf("%s %d B %.3f s\n%s",$file,filesize($path),microtime(true)-$t,$output);
    if ($code !== 0) throw new RuntimeException("Lỗi nạp $file trên $name");
    if ($file==='09_Verify_Data') {
        $checks = preg_split('/\R/',trim($output));
        if (count($checks)!==35 || count(array_unique($checks))!==35
            || preg_grep('/^[^\t]+\t0$/D',$checks,PREG_GREP_INVERT)) {
            throw new RuntimeException('Kiểm tra S2 thất bại.');
        }
    }
}
printf("%s %.3f s\n",$name,microtime(true)-$start);
