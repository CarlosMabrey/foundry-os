$ErrorActionPreference = "Stop"

function Invoke-Checked {
    param([scriptblock]$Command, [string]$Label)
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "$Label failed with exit code $LASTEXITCODE" }
}

$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot
try {
    Invoke-Checked { node scripts/check-protocol-contract.mjs } "Protocol schema check"
    Invoke-Checked { node scripts/check-boundaries.mjs } "Dependency boundary check"
    Invoke-Checked { npm run check } "Node workspace verification"
} finally {
    Pop-Location
}
