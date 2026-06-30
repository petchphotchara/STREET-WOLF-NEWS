param(
    [string]$Root = (Get-Location).Path
)

$scripts = @(
    'mission-required-check.ps1',
    'scope-drift-check.ps1',
    'parking-lot-check.ps1',
    'validation-evidence-check.ps1'
)

foreach ($script in $scripts) {
    $path = Join-Path $PSScriptRoot $script
    if (Test-Path -LiteralPath $path) {
        & $path -Root $Root
    } else {
        Write-Host "INFO: Missing helper skipped: $script"
    }
}

exit 0
