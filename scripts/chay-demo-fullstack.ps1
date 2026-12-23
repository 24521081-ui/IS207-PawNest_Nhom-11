param([string]$Database = 'pawnest_fullstack_demo_20261223_v2', [int]$Port = 8015)
$ErrorActionPreference = 'Stop'
if ($Database -notmatch '^pawnest_fullstack_demo_[a-z0-9_]{1,40}$') { throw 'Invalid demo database name.' }
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (netstat -ano -p tcp | Select-String (':'+$Port+'\s+.*LISTENING')) { throw "Port $Port is already in use. Stop the known demo process before restarting." }
$phpExecutable = 'C:/xampp/php/php.exe'
if (-not (Test-Path -LiteralPath $phpExecutable)) { $phpExecutable = (Get-Command php.exe).Source }
$runtimeDirectory = Join-Path $projectRoot 'var/fullstack-demo'
$sessionDirectory = Join-Path $runtimeDirectory 'sessions'
New-Item -ItemType Directory -Path $sessionDirectory -Force | Out-Null
$oldDatabase = $env:PAWNEST_DB_NAME
$oldEnvironment = $env:PAWNEST_ENV
try {
    $env:PAWNEST_DB_NAME = $Database
    $env:PAWNEST_ENV = 'development'
    $phpArguments = @('-d', ('session.save_path="' + $sessionDirectory + '"'), '-d', 'date.timezone=Asia/Ho_Chi_Minh', '-S', ('localhost:' + $Port), '-t', ('"' + (Join-Path $projectRoot 'public') + '"'))
    $serverProcess = Start-Process -FilePath $phpExecutable -ArgumentList $phpArguments -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimeDirectory 'stdout.log') -RedirectStandardError (Join-Path $runtimeDirectory 'stderr.log') -PassThru
    Start-Sleep -Milliseconds 800
    if ($serverProcess.HasExited) { throw 'PHP did not start; inspect var/fullstack-demo/stderr.log.' }
    $serverProcess.Id | Set-Content -LiteralPath (Join-Path $runtimeDirectory 'server.pid')
    Write-Output "Demo VT03/VT04: http://localhost:$Port/index.php?trang=dang-nhap ; PID=$($serverProcess.Id) ; DB=$Database"
} finally {
    $env:PAWNEST_DB_NAME = $oldDatabase
    $env:PAWNEST_ENV = $oldEnvironment
}
