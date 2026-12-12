# Run from a checkout with npm ci completed in frontend and backend.
$ErrorActionPreference = 'Stop'
$env:CI = '1'
$env:EXPO_NO_TELEMETRY = '1'
$env:SPECIFY_FEATURE = '001-student-marketplace'
$env:SPECIFY_FEATURE_DIRECTORY = 'specs/001-student-marketplace'
function Invoke-BootstrapCheck([string]$Program, [string[]]$Options) {
    & $Program @Options
    if ($LASTEXITCODE -ne 0) { throw "Check failed ($LASTEXITCODE) $Program $Options" }
}
Push-Location (Resolve-Path (Join-Path $PSScriptRoot '../..'))
try {
    Invoke-BootstrapCheck (Join-Path $PSHOME 'pwsh.exe') @('-NoProfile','-File','.specify/scripts/powershell/check-prerequisites.ps1','-Json','-RequireSpec','-RequireTasks','-IncludeTasks')
    Invoke-BootstrapCheck 'node' @('specs/001-student-marketplace/assignments/check.cjs')
    Invoke-BootstrapCheck 'node' @('specs/001-student-marketplace/contracts/build.cjs')
    Invoke-BootstrapCheck 'node' @('--test','docs/team/mock/repository.test.mjs')
    foreach ($app in 'backend','frontend') {
        Push-Location $app
        try {
            foreach ($task in 'typecheck','lint','test') {
                Invoke-BootstrapCheck 'npm' @('run',$task)
            }
            if ($app -eq 'frontend') { Invoke-BootstrapCheck 'npm' @('run','build:web') }
        } finally { Pop-Location }
    }
} finally { Pop-Location }
