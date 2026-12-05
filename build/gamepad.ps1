# Manette virtuelle Xbox 360 pour le Remote Play (nécessite le pilote ViGEmBus + Nefarius.ViGEm.Client.dll).
# Lit sur l'entrée standard : P <boutons> <gâchette G> <gâchette D> <stick G x> <stick G y> <stick D x> <stick D y>
param([string]$Dir)
$ErrorActionPreference='Stop'
try{
  $env:PATH="$Dir;$env:PATH"
  Add-Type -Path (Join-Path $Dir 'Nefarius.ViGEm.Client.dll')
  $client=New-Object Nefarius.ViGEm.Client.ViGEmClient
  $pad=$client.CreateXbox360Controller()
  try{$pad.AutoSubmitReport=$false}catch{}
  $pad.Connect()
  $BT=[Nefarius.ViGEm.Client.Targets.Xbox360.Xbox360Button]
  $AX=[Nefarius.ViGEm.Client.Targets.Xbox360.Xbox360Axis]
  $SL=[Nefarius.ViGEm.Client.Targets.Xbox360.Xbox360Slider]
  $names='A','B','X','Y','LeftShoulder','RightShoulder','Back','Start','LeftThumb','RightThumb','Up','Down','Left','Right','Guide'
  $btn=@();foreach($n in $names){$btn+=,($BT::$n)}
  'PRET'
}catch{'ERREUR '+$_.Exception.Message;exit 1}
function Cl16($v){[int16][math]::Max(-32768,[math]::Min(32767,[int]$v))}
function Cl8($v){[byte][math]::Max(0,[math]::Min(255,[int]$v))}
while($true){
  $l=[Console]::In.ReadLine();if($null -eq $l){break}
  $p=$l.Split(' ');if($p[0] -ne 'P' -or $p.Length -lt 8){continue}
  try{
    $m=[int]$p[1]
    for($i=0;$i -lt 15;$i++){$pad.SetButtonState($btn[$i],((($m -shr $i) -band 1) -eq 1))}
    $pad.SetSliderValue($SL::LeftTrigger,(Cl8 $p[2]));$pad.SetSliderValue($SL::RightTrigger,(Cl8 $p[3]))
    $pad.SetAxisValue($AX::LeftThumbX,(Cl16 $p[4]));$pad.SetAxisValue($AX::LeftThumbY,(Cl16 $p[5]))
    $pad.SetAxisValue($AX::RightThumbX,(Cl16 $p[6]));$pad.SetAxisValue($AX::RightThumbY,(Cl16 $p[7]))
    $pad.SubmitReport()
  }catch{}
}
try{$pad.Disconnect()}catch{}
