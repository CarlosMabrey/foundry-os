$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$cargoCommand = Get-Command cargo -ErrorAction SilentlyContinue
if (-not $cargoCommand) {
    $rustBin = Join-Path ([Environment]::GetFolderPath("UserProfile")) ".cargo\bin"
    $cargoExe = Join-Path $rustBin "cargo.exe"
    if (-not (Test-Path -LiteralPath $cargoExe)) {
        throw "Rust is required. Install the stable MSVC toolchain with rustup before running the native host."
    }
    $env:PATH = "$rustBin;$env:PATH"
}

Push-Location $repoRoot
try {
    npm run tauri --workspace @foundry/desktop -- dev
    if ($LASTEXITCODE -ne 0) { throw "Tauri development host exited with code $LASTEXITCODE" }
} finally {
    Pop-Location
}
