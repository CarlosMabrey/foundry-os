$ErrorActionPreference = "Stop"

function Invoke-Checked {
    param([scriptblock]$Command, [string]$Label)
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "$Label failed with exit code $LASTEXITCODE" }
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$cargoCommand = Get-Command cargo -ErrorAction SilentlyContinue
$cargoExe = if ($cargoCommand) { $cargoCommand.Source } else { Join-Path ([Environment]::GetFolderPath("UserProfile")) ".cargo\bin\cargo.exe" }
if (-not (Test-Path -LiteralPath $cargoExe)) { throw "cargo is required but was not found on PATH or in the standard rustup location" }
Push-Location $repoRoot
try {
    Invoke-Checked { node scripts/check-protocol-contract.mjs } "Protocol schema check"
    Invoke-Checked { node scripts/check-boundaries.mjs } "Dependency boundary check"
    Invoke-Checked { npm run check } "Node workspace verification"
    Invoke-Checked { & $cargoExe fmt --all -- --check } "Rust formatting"
    Invoke-Checked { & $cargoExe clippy --workspace --all-targets -- -D warnings } "Rust lint"
    Invoke-Checked { & $cargoExe test --workspace --all-targets } "Rust tests"
} finally {
    Pop-Location
}
