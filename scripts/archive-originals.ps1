$ErrorActionPreference='Stop'
$root=(Resolve-Path 'C:\Project\vitrinaavto\tsymbalovautodemo').Path
$src=(Resolve-Path (Join-Path $root 'originals')).Path
$dest=[IO.Path]::GetFullPath('D:\project archives\tsymbalov-demo\originals')
if($src -ne (Join-Path $root 'originals') -or $dest -ne 'D:\project archives\tsymbalov-demo\originals'){throw 'Unexpected target'}
$items=Get-ChildItem -LiteralPath $src -Recurse -File
$bytes=($items|Measure-Object Length -Sum).Sum
if((Get-PSDrive D).Free -lt $bytes+100MB){throw 'Insufficient space on D'}
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$manifest=@()
foreach($file in $items){
 $relative=$file.FullName.Substring($src.Length+1)
 $target=Join-Path $dest $relative
 New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
 $hash=(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
 if(Test-Path -LiteralPath $target){if((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -ne $hash){throw "Destination conflict: $target"}}else{Copy-Item -LiteralPath $file.FullName -Destination $target}
 if((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -ne $hash){throw "Hash mismatch: $target"}
 $manifest+= [pscustomobject]@{source=$file.FullName;destination=$target;bytes=$file.Length;sha256=$hash}
}
$manifest|ConvertTo-Json -Depth 4|Set-Content -Encoding utf8 (Join-Path $root 'research/archive-manifest.json')
foreach($item in $manifest){if((Get-FileHash -LiteralPath $item.source).Hash -ne $item.sha256 -or (Get-FileHash -LiteralPath $item.destination).Hash -ne $item.sha256){throw 'Recheck failed'}}
foreach($item in $manifest){Remove-Item -LiteralPath $item.source}
Get-ChildItem -LiteralPath $src -Recurse -Directory|Sort-Object { $_.FullName.Length } -Descending|ForEach-Object {if(@(Get-ChildItem -LiteralPath $_.FullName -Force).Count -eq 0){Remove-Item -LiteralPath $_.FullName}}
if(@(Get-ChildItem -LiteralPath $src -Force).Count -eq 0){Remove-Item -LiteralPath $src}
Write-Output "Verified and moved $($manifest.Count) files; $bytes bytes"
