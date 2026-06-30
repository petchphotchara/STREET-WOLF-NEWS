param(
    [string]$Root = (Get-Location).Path
)

$missionPath = Join-Path $Root 'state\MISSION.md'
$parkingLotPath = Join-Path $Root 'state\PLAN.md'
$patterns = @(
    'dashboard',
    'advanced',
    'beautiful',
    'polish',
    'export',
    'multi-format',
    'rule editor',
    'optimization',
    'refactor',
    'new architecture',
    'also add',
    'while here',
    'nice to have',
    'maybe we can'
)

if (-not (Test-Path -LiteralPath $missionPath)) {
    Write-Host 'INFO: state/MISSION.md is missing, so scope-drift checks are limited.'
    exit 0
}

if (Test-Path -LiteralPath $parkingLotPath) {
    $plan = Get-Content -LiteralPath $parkingLotPath -ErrorAction SilentlyContinue -Raw
    foreach ($pattern in $patterns) {
        if ($plan -match [regex]::Escape($pattern)) {
            Write-Host 'WARN: Possible scope drift. Verify against Done When and consider the Parking Lot if unrelated.'
            exit 0
        }
    }
}

exit 0
