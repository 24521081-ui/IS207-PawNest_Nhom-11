param([string]$Database = 'pn_s2', [int]$Port = 8016)
$ErrorActionPreference = 'Stop'
if ($Database -notmatch '^pn_[a-z0-9_]{1,40}$') { throw 'Invalid demo database name.' }
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Invalid local port.' }
if (netstat -ano | Select-String (':'+$Port+'\s+.*LISTENING')) { throw ('Port ' + $Port + ' is already in use. Stop the demo server before restarting.'); }
$phpExecutable = 'C:/xampp/php/php.exe'
if (-not (Test-Path -LiteralPath $phpExecutable)) { $phpExecutable = (Get-Command php.exe).Source }
$runtimeDirectory = Join-Path $projectRoot 'var/vt04-demo'
# PHP CLI on Windows can misread accented project paths in -d session.save_path.
$sessionDirectory = Join-Path ([IO.Path]::GetTempPath()) "PawNest-Sessions\$Database\$Port"
New-Item -ItemType Directory -Path $runtimeDirectory -Force | Out-Null
New-Item -ItemType Directory -Path $sessionDirectory -Force | Out-Null
$env:PAWNEST_DB_NAME = $Database
$env:PAWNEST_ENV = 'development'
$phpArguments = @('-d', ('session.save_path="' + $sessionDirectory + '"'), '-d', 'date.timezone=Asia/Ho_Chi_Minh', '-S', ('127.0.0.1:' + $Port), '-t', ('"' + (Join-Path $projectRoot 'public') + '"'))
$serverProcess = Start-Process -FilePath $phpExecutable -ArgumentList $phpArguments -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimeDirectory 'stdout.log') -RedirectStandardError (Join-Path $runtimeDirectory 'stderr.log') -PassThru
Start-Sleep -Milliseconds 800
if ($serverProcess.HasExited) { throw 'PHP did not start; inspect var/vt04-demo/stderr.log.' }
$serverProcess.Id | Set-Content -LiteralPath (Join-Path $runtimeDirectory 'server.pid')
Write-Output ('Demo VT04: http://127.0.0.1:' + $Port + '/index.php?trang=dang-nhap&next=warehouse-dashboard ; PID=' + $serverProcess.Id + ' ; DB=' + $Database)
