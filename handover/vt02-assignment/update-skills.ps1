$ErrorActionPreference = 'Stop'
$taskRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$utf8 = New-Object System.Text.UTF8Encoding($false)
$updates = ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'skill-links.json'), $utf8))
foreach ($entry in $updates) {
    $target = [IO.Path]::GetFullPath((Join-Path $taskRoot $entry.File))
    if (-not $target.StartsWith($taskRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'Outside workspace' }
    $content = [IO.File]::ReadAllText($target, $utf8)
    if (-not $content.Contains($entry.Marker)) {
        [IO.File]::WriteAllText($target, $content + $entry.Text, $utf8)
        Write-Output $entry.File
    }
}
