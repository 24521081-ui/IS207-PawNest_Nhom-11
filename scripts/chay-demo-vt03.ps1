param([string]$Database = 'pn_s2', [int]$Port = 8028)
$ErrorActionPreference = 'Stop'
if ($Database -notmatch '^pn_[a-z0-9_]{1,40}$') { throw 'Invalid VT03 demo database name.' }
if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Invalid local port.' }
# Inspect both TCP and TCPv6: -p tcp misses a PHP server bound to ::1.
if (netstat -ano | Select-String (':'+$Port+'\s+.*LISTENING')) { throw "Port $Port is already in use. Existing servers were left running." }
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$runtimeDirectory = Join-Path $projectRoot 'var/vt03-care-tasks'
# PHP CLI on Windows can misread accented project paths in -d session.save_path.
$sessionDirectory = Join-Path ([IO.Path]::GetTempPath()) "PawNest-Sessions\$Database\$Port"
New-Item -ItemType Directory -Path $runtimeDirectory -Force | Out-Null
New-Item -ItemType Directory -Path $sessionDirectory -Force | Out-Null
$phpExecutable = 'C:/xampp/php/php.exe'
if (-not (Test-Path -LiteralPath $phpExecutable)) { $phpExecutable = (Get-Command php.exe).Source }
$oldDatabase = $env:PAWNEST_DB_NAME
$oldEnvironment = $env:PAWNEST_ENV
try {
    $env:PAWNEST_DB_NAME = $Database
    $env:PAWNEST_ENV = 'development'
    $phpArguments = @('-d', ('session.save_path="' + $sessionDirectory + '"'), '-d', 'date.timezone=Asia/Ho_Chi_Minh', '-S', ('localhost:' + $Port), '-t', ('"' + (Join-Path $projectRoot 'public') + '"'))
    $serverProcess = Start-Process -FilePath $phpExecutable -ArgumentList $phpArguments -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimeDirectory 'stdout.log') -RedirectStandardError (Join-Path $runtimeDirectory 'stderr.log') -PassThru
    Start-Sleep -Milliseconds 800
    if ($serverProcess.HasExited) { throw 'PHP did not start; inspect var/vt03-care-tasks/stderr.log.' }
    @{port=$Port;database=$Database;pid=$serverProcess.Id} | ConvertTo-Json | Set-Content -Encoding utf8 -LiteralPath (Join-Path $runtimeDirectory 'server.json')
    Write-Output "VT03: http://localhost:$Port/index.php?trang=dang-nhap&next=care-stays ; PID=$($serverProcess.Id) ; DB=$Database"
} finally {
    $env:PAWNEST_DB_NAME = $oldDatabase
    $env:PAWNEST_ENV = $oldEnvironment
}
