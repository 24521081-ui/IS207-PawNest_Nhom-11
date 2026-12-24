param([string]$Database = 'pn_s2', [int]$Port = 8015)
$ErrorActionPreference = 'Stop'
if ($Database -notmatch '^pn_[a-z0-9_]{1,40}$') { throw 'Invalid demo database name.' }
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if ($Port -lt 1024 -or $Port -gt 65535) { throw 'Invalid local port.' }
if (netstat -ano | Select-String (':'+$Port+'\s+.*LISTENING')) { throw "Port $Port is already in use. Stop the known demo process before restarting." }
$phpExecutable = 'C:/xampp/php/php.exe'
if (-not (Test-Path -LiteralPath $phpExecutable)) { $phpExecutable = (Get-Command php.exe).Source }
$runtimeDirectory = Join-Path $projectRoot 'var/fullstack-demo'
# PHP CLI on Windows can misread accented project paths in -d session.save_path.
$sessionDirectory = Join-Path ([IO.Path]::GetTempPath()) "PawNest-Sessions\$Database\$Port"
New-Item -ItemType Directory -Path $runtimeDirectory -Force | Out-Null
New-Item -ItemType Directory -Path $sessionDirectory -Force | Out-Null
$oldDatabase = $env:PAWNEST_DB_NAME
$variables = @('APP_ENV','PAWNEST_DEMO_PAYMENT','PAWNEST_DEMO_PAYMENT_SECRET','PAWNEST_DEMO_DEPOSIT_PERCENT')
$previous = @{}
foreach ($variable in $variables) {
    $previous[$variable] = [Environment]::GetEnvironmentVariable($variable, 'Process')
}
try {
    $env:PAWNEST_DB_NAME = $Database
    $env:APP_ENV = 'development'
    $env:PAWNEST_DEMO_PAYMENT = '1'
    $env:PAWNEST_DEMO_PAYMENT_SECRET = [Guid]::NewGuid().ToString('N')
    $env:PAWNEST_DEMO_DEPOSIT_PERCENT = '50'
    $phpArguments = @('-d', ('session.save_path="' + $sessionDirectory + '"'), '-d', 'date.timezone=Asia/Ho_Chi_Minh', '-S', ('localhost:' + $Port), '-t', ('"' + (Join-Path $projectRoot 'public') + '"'))
    $serverProcess = Start-Process -FilePath $phpExecutable -ArgumentList $phpArguments -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimeDirectory 'stdout.log') -RedirectStandardError (Join-Path $runtimeDirectory 'stderr.log') -PassThru
    Start-Sleep -Milliseconds 800
    if ($serverProcess.HasExited) { throw 'PHP did not start; inspect var/fullstack-demo/stderr.log.' }
    $serverProcess.Id | Set-Content -LiteralPath (Join-Path $runtimeDirectory 'server.pid')
    Write-Output "Demo S2: http://localhost:$Port/index.php?trang=dang-nhap ; PID=$($serverProcess.Id) ; DB=$Database"
} finally {
    $env:PAWNEST_DB_NAME = $oldDatabase
    foreach ($variable in $variables) {
        [Environment]::SetEnvironmentVariable($variable, $previous[$variable], 'Process')
    }
}
