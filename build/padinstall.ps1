# Télécharge le composant Nefarius.ViGEm.Client (NuGet, MIT) dans le dossier donné. Appelé seulement après accord de l'utilisateur.
param([string]$Dir)
$ErrorActionPreference='Stop'
try{
  New-Item -ItemType Directory -Force $Dir|Out-Null
  $z=Join-Path $env:TEMP 'ibis-vigem.zip';$x=Join-Path $env:TEMP 'ibis-vigem-x'
  Invoke-WebRequest 'https://www.nuget.org/api/v2/package/Nefarius.ViGEm.Client' -OutFile $z -UseBasicParsing
  if(Test-Path $x){Remove-Item $x -Recurse -Force}
  Expand-Archive $z $x -Force
  $all=@(Get-ChildItem $x -Recurse -Filter 'Nefarius.ViGEm.Client.dll')
  $m=$all|Where-Object{$_.FullName -match '[\\/](netstandard2\.0|net4\d*)[\\/]'}|Select-Object -First 1
  if(-not $m){$m=$all|Select-Object -First 1}
  if(-not $m){throw 'Nefarius.ViGEm.Client.dll introuvable dans le paquet'}
  Copy-Item $m.FullName $Dir -Force
  $n=Get-ChildItem $x -Recurse -Filter 'ViGEmClient.dll'|Where-Object{$_.FullName -match 'x64'}|Select-Object -First 1
  if($n){Copy-Item $n.FullName $Dir -Force}
  Remove-Item $z,$x -Recurse -Force -ErrorAction SilentlyContinue
  'OK'
}catch{'ERREUR '+$_.Exception.Message}
