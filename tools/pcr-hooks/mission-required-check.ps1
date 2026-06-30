param(
    [string]$Root = (Get-Location).Path
)

$missionPath = Join-Path $Root 'state\MISSION.md'

if (-not (Test-Path -LiteralPath $missionPath)) {
    Write-Host 'WARN: Mission missing or incomplete. Consider creating state/MISSION.md before implementation.'
    exit 0
}

$content = Get-Content -LiteralPath $missionPath -ErrorAction SilentlyContinue
$required = @(
    'North Star',
    'Current Phase',
    'Active Objective',
    'Done When',
    'Forbidden Scope',
    'Next Human Decision',
    'Next Agent Action'
)

$missing = foreach ($item in $required) {
    if (-not ($content -match [regex]::Escape($item))) {
        $item
    }
}

if ($missing.Count -gt 0) {
    Write-Host ('WARN: Mission missing or incomplete. Missing fields: ' + ($missing -join ', ') + '.')
}

exit 0
