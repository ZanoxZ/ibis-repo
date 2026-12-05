# Aide à l'injection clavier/souris pour le contrôle à distance (Remote Play). Lit des commandes sur l'entrée standard :
#   K <scancode> <1=relâcher|0=appuyer> <1=touche étendue|0>      M <x> <y> <flags> <données>
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class Inj {
  [StructLayout(LayoutKind.Sequential)] public struct MI { public int dx; public int dy; public uint mouseData; public uint dwFlags; public uint time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Sequential)] public struct KI { public ushort wVk; public ushort wScan; public uint dwFlags; public uint time; public IntPtr dwExtraInfo; }
  [StructLayout(LayoutKind.Explicit)] public struct U { [FieldOffset(0)] public MI mi; [FieldOffset(0)] public KI ki; }
  [StructLayout(LayoutKind.Sequential)] public struct INPUT { public uint type; public U u; }
  [DllImport("user32.dll", SetLastError = true)] static extern uint SendInput(uint n, INPUT[] i, int size);
  public static void Key(ushort sc, bool up, bool ext) {
    INPUT[] a = new INPUT[1]; a[0].type = 1; a[0].u.ki.wScan = sc;
    uint f = 0x8; if (up) f |= 0x2; if (ext) f |= 0x1; a[0].u.ki.dwFlags = f;
    SendInput(1, a, Marshal.SizeOf(typeof(INPUT)));
  }
  public static void Mouse(int x, int y, uint flags, uint data) {
    INPUT[] a = new INPUT[1]; a[0].type = 0; a[0].u.mi.dx = x; a[0].u.mi.dy = y; a[0].u.mi.dwFlags = flags; a[0].u.mi.mouseData = data;
    SendInput(1, a, Marshal.SizeOf(typeof(INPUT)));
  }
}
"@
while($true){
  $l=[Console]::In.ReadLine(); if($null -eq $l){break}
  $p=$l.Split(' ')
  try{
    if($p[0] -eq 'K'){[Inj]::Key([uint16]$p[1],($p[2] -eq '1'),($p[3] -eq '1'))}
    elseif($p[0] -eq 'M'){[Inj]::Mouse([int]$p[1],[int]$p[2],[uint32]$p[3],[uint32]$p[4])}
  }catch{}
}
