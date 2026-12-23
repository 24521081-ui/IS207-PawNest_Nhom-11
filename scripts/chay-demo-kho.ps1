param([string]$Database = 'pawnest_vt04_demo_20261222_v2', [int]$Port = 8016)
$ErrorActionPreference = 'Stop'
if ($Database -notmatch '^pawnest_vt04_demo_[a-z0-9_]{1,40}$') { throw 'Invalid demo database name.' }
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { throw ('Port ' + $Port + ' is already in use. Stop the demo server before restarting.'); }
$phpExecutable = 'C:/xampp/php/php.exe'
if (-not (Test-Path -LiteralPath $phpExecutable)) { $phpExecutable = (Get-Command php.exe).Source }
$runtimeDirectory = Join-Path $projectRoot 'var/vt04-demo'
$sessionDirectory = Join-Path $runtimeDirectory 'sessions'
New-Item -ItemType Directory -Path $sessionDirectory -Force | Out-Null
$env:PAWNEST_DB_NAME = $Database
$env:PAWNEST_ENV = 'development'
$phpArguments = @('-d', ('session.save_path="' + $sessionDirectory + '"'), '-d', 'date.timezone=Asia/Ho_Chi_Minh', '-S', ('127.0.0.1:' + $Port), '-t', ('"' + (Join-Path $projectRoot 'public') + '"'))
$serverProcess = Start-Process -FilePath $phpExecutable -ArgumentList $phpArguments -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimeDirectory 'stdout.log') -RedirectStandardError (Join-Path $runtimeDirectory 'stderr.log') -PassThru
$serverProcess.Id | Set-Content -LiteralPath (Join-Path $runtimeDirectory 'server.pid')
Write-Output ('Demo VT04: http://127.0.0.1:' + $Port + '/index.php?trang=dang-nhap&next=warehouse-dashboard ; PID=' + $serverProcess.Id + ' ; DB=' + $Database)
