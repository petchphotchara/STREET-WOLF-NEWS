param(
    [string]$Root = (Get-Location).Path
)

$planPath = Join-Path $Root 'state\PLAN.md'

if (-not (Test-Path -LiteralPath $planPath)) {
    exit 0
}

$content = Get-Content -LiteralPath $planPath -ErrorAction SilentlyContinue -Raw

if ($content -match '(?i)\b(todo|maybe we can|nice to have|parking lot|later)\b') {
    Write-Host 'WARN: New idea detected. Verify whether it belongs in the Parking Lot before implementation.'
}

exit 0
