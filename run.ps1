$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$launcher = Get-Command py -ErrorAction SilentlyContinue
if ($launcher) {
  & $launcher.Source -m http.server 4173 --bind 127.0.0.1
  exit $LASTEXITCODE
}

$launcher = Get-Command python -ErrorAction SilentlyContinue
if ($launcher -and $launcher.Source -notmatch 'WindowsApps') {
  & $launcher.Source -m http.server 4173 --bind 127.0.0.1
  exit $LASTEXITCODE
}

$launcher = Get-Command node -ErrorAction SilentlyContinue
if ($launcher) {
  & $launcher.Source (Join-Path $PSScriptRoot 'preview-server.cjs')
  exit $LASTEXITCODE
}

throw 'Instala Python o Node.js para iniciar la vista previa local.'
