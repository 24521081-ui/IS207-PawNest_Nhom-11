$ErrorActionPreference = 'Stop'
$taskRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$utf8 = New-Object System.Text.UTF8Encoding($false)
$allowed = @('.agents/skills/pawnest-fe/SKILL.md','.agents/skills/pawnest-integration/SKILL.md','.agents/skills/pawnest-integration/references/vt02-schema-freeze-learn.md')
$updates = ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'skill-updates.json'), $utf8))
foreach ($entry in $updates) {
    if ($entry.File -notin $allowed) { throw 'File outside task allowlist' }
    $target = [IO.Path]::GetFullPath((Join-Path $taskRoot $entry.File))
    if (-not $target.StartsWith($taskRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'Outside workspace' }
    $content = [IO.File]::ReadAllText($target, $utf8)
    if (-not $content.Contains($entry.Marker)) {
        [IO.File]::WriteAllText($target, $content + $entry.Text, $utf8)
        Write-Output $entry.File
    }
}
