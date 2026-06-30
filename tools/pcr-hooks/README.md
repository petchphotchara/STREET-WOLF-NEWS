# PCR Hooks

Warning-only, read-only helper scripts for this repository.

Recommended profile: `big`

These helpers do not install Git hooks, change Git config, edit files, create work-orders, or mutate repository state.

## Files

- `mission-required-check.ps1`
- `scope-drift-check.ps1`
- `parking-lot-check.ps1`
- `validation-evidence-check.ps1`
- `run-all-checks.ps1`

## Usage

Run the bundle with:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/pcr-hooks/run-all-checks.ps1
```

Each helper prints warnings only. Missing Git, missing docs, and missing state files are handled gracefully.
