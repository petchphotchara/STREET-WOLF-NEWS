param(
    [string]$Root = (Get-Location).Path
)

$gitDir = Join-Path $Root '.git'

if (-not (Test-Path -LiteralPath $gitDir)) {
    exit 0
}

$status = & git -C $Root status --short 2>$null

if ($status) {
    Write-Host 'INFO: Uncommitted changes exist; completion claims should include validation evidence.'
}

exit 0
