# Lit le lecteur multimédia de Windows (SMTC : Spotify, navigateur...) et envoie une ligne JSON par seconde.
param([string]$Only='')
[Console]::OutputEncoding=[Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$at=([System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Await($t,$r){$n=$at.MakeGenericMethod($r).Invoke($null,@($t));$n.Wait(-1)|Out-Null;$n.Result}
$null=[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime]
$null=[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties,Windows.Media.Control,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.IRandomAccessStreamWithContentType,Windows.Storage.Streams,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$mgr=Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
$cf=Join-Path $env:TEMP 'ibis-media.cmd'
$last='';$have=$false;$tries=0
<<<<<<< HEAD
$pats=@();if($Only){$pats=@($Only -split ','|ForEach-Object{$_.Trim()}|Where-Object{$_})}
function Pick{
  $all=@($mgr.GetSessions()|Where-Object{$_.SourceAppUserModelId -notlike '*ibis*' -and $_.SourceAppUserModelId -notlike '*electron*'})
  if($pats.Count){$all=@($all|Where-Object{$id=$_.SourceAppUserModelId;$ok=$false;foreach($p in $pats){if($id -like "*$p*"){$ok=$true}};$ok})}
  foreach($x in $all){if("$($x.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing'){return $x}}
  if($pats.Count){return ($all|Select-Object -First 1)}
=======
function Pick{
  $all=@($mgr.GetSessions()|Where-Object{$_.SourceAppUserModelId -notlike '*ibis*' -and $_.SourceAppUserModelId -notlike '*electron*'})
  if($Only){$all=@($all|Where-Object{$_.SourceAppUserModelId -like "*$Only*"})}
  foreach($x in $all){if("$($x.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing'){return $x}}
  if($Only){return ($all|Select-Object -First 1)}
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  $cur=$mgr.GetCurrentSession()
  if($cur -and $cur.SourceAppUserModelId -notlike '*ibis*' -and $cur.SourceAppUserModelId -notlike '*electron*'){return $cur}
  return ($all|Select-Object -First 1)
}
while($true){
  try{
    $s=Pick
    if(Test-Path $cf){
      $c=(Get-Content $cf -Raw).Trim();Remove-Item $cf -Force -ErrorAction SilentlyContinue
      if($s){switch($c){
        'toggle'{$null=Await ($s.TryTogglePlayPauseAsync()) ([bool])}
        'next'{$null=Await ($s.TrySkipNextAsync()) ([bool])}
        'prev'{$null=Await ($s.TrySkipPreviousAsync()) ([bool])}}}
    }
    if($s){
      $p=Await ($s.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
      $k="$($p.Title)|$($p.Artist)";$art=''
      if($k -ne $last){$last=$k;$have=$false;$tries=0}
      if(-not $have -and $tries -lt 10){
        $tries++
        try{if($p.Thumbnail){
          $st=Await ($p.Thumbnail.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
          $bytes=$null
          try{$ns=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($st);$ms=New-Object IO.MemoryStream;$ns.CopyTo($ms);$bytes=$ms.ToArray()}catch{}
          if(-not $bytes -or $bytes.Length -eq 0){
            try{$n=[uint32]$st.Size;$dr=[Windows.Storage.Streams.DataReader]::new($st);$null=Await ($dr.LoadAsync($n)) ([uint32]);$bytes=New-Object byte[] $n;$dr.ReadBytes($bytes)}catch{}
          }
          if($bytes -and $bytes.Length -gt 0){$art='data:image/jpeg;base64,'+[Convert]::ToBase64String($bytes);$have=$true}
        }}catch{}
      }
      $pi=$s.GetPlaybackInfo();$tl=$s.GetTimelineProperties()
      $pos=[math]::Max(0,$tl.Position.TotalSeconds)
      if("$($pi.PlaybackStatus)" -eq 'Playing'){$d=([DateTimeOffset]::UtcNow-$tl.LastUpdatedTime).TotalSeconds;if($d -ge 0 -and $d -lt 86400){$pos+=$d}}
      $len=$tl.EndTime.TotalSeconds-$tl.StartTime.TotalSeconds
      if($len -gt 0){$pos=[math]::Min($pos,$len)}
      [pscustomobject]@{t=$p.Title;a=$p.Artist;al=$p.AlbumTitle;st="$($pi.PlaybackStatus)";app=$s.SourceAppUserModelId;pos=[int]$pos;len=[int][math]::Max(0,$len);art=$art;k=$k}|ConvertTo-Json -Compress
    }else{'{"none":1}'}
  }catch{}
  Start-Sleep -Milliseconds 1000
}
