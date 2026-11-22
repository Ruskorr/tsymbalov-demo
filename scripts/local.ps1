param([ValidateSet('start','stop')][string]$Action='start',[switch]$NoOpen)
$ErrorActionPreference='Stop'
try {
 Set-Location (Split-Path $PSScriptRoot -Parent)
 $nodeCommand=Get-Command node.exe -ErrorAction SilentlyContinue
 $nodePath=if($nodeCommand){$nodeCommand.Source}else{Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'}
 if(-not(Test-Path -LiteralPath $nodePath)){throw 'Node.js not found. Install Node.js 22+ or run from a terminal where node is available.'}
 & $nodePath scripts/control.mjs $Action
 if($LASTEXITCODE -ne 0){throw 'Project server operation failed. See the message above and .runtime/server.log.'}
 if($Action -eq 'start' -and -not $NoOpen){Start-Process 'http://localhost:4173/'}
 exit 0
} catch {Write-Host ('ERROR: '+$_.Exception.Message) -ForegroundColor Red;exit 1}
