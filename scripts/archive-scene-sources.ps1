$ErrorActionPreference='Stop'
$projectRoot=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$archiveRoot='D:\project archives\tsymbalov-demo\models'
if(-not (Test-Path -LiteralPath 'D:\')){throw 'Disk D unavailable; source files were not deleted.'}
New-Item -ItemType Directory -Force -Path $archiveRoot | Out-Null
$records=@()
foreach($name in @('porsche-992.glb','bmw-e34.glb')){
 $source=Join-Path $projectRoot ('assets\scenes\'+$name)
 if(-not (Test-Path -LiteralPath $source)){continue}
 $resolved=(Resolve-Path -LiteralPath $source).Path
 if(-not $resolved.StartsWith($projectRoot+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Source outside project'}
 $target=Join-Path $archiveRoot $name
 if(Test-Path -LiteralPath $target){if((Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $target).Hash){throw "Different archive already exists: $target"}}
 else{Copy-Item -LiteralPath $source -Destination $target}
 $hash=(Get-FileHash -LiteralPath $source).Hash
 if($hash -ne (Get-FileHash -LiteralPath $target).Hash){throw 'Copy integrity mismatch'}
 $records+=@{source=$source;destination=$target;sha256=$hash;bytes=(Get-Item -LiteralPath $source).Length}
 Remove-Item -LiteralPath $resolved
}
if($records.Count){$records | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $projectRoot 'research\scene-archive-manifest.json') -Encoding utf8}
$records | Format-Table
