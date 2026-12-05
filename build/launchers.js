// ibis — détection des jeux installés via les autres launchers :
// Epic Games, GOG, Xbox / Game Pass, EA, Ubisoft Connect, Battle.net.
// Lecture seule : manifestes sur disque + registre Windows / paquets Xbox (via PowerShell).
// Aucun réseau, aucune écriture. Chaque launcher est isolé : une panne n'empêche pas les autres.
const fs=require('fs'),path=require('path');

const TYPES=['epic','gog','xbox','ea','ubisoft','bnet'];
// Liens de lancement acceptés (le renderer ne peut pas faire ouvrir n'importe quel protocole)
const URI_OK=/^(com\.epicgames\.launcher|uplay|battlenet|goggalaxy):\/\/[\w%:\-\/?=&.]+$/;
const AUMID_OK=/^[\w.\-]+_[a-z0-9]+![\w.\-]+$/i;

const J=x=>[].concat(x??[]).filter(Boolean);
const exists=p=>{try{return!!p&&fs.existsSync(p)}catch{return false}};
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const noSlash=p=>String(p||'').replace(/[\\/]+$/,'');
const bn=p=>path.win32.basename(noSlash(p));
const tidy=s=>String(s||'').replace(/[™®©]/g,'').replace(/&amp;/g,'&').replace(/&apos;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();

// --- similarité de noms (même principe que la recherche de pochettes) ---
const nz=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const bi=s=>{const a=new Set();for(let i=0;i<s.length-1;i++)a.add(s.slice(i,i+2));return a};
function sim(a,b){a=nz(a);b=nz(b);if(!a||!b)return 0;if(a.includes(b)||b.includes(a))return 1;const x=bi(a),y=bi(b);let c=0;for(const k of x)if(y.has(k))c++;return 2*c/(x.size+y.size)}

// Cherche l'exécutable principal d'un dossier de jeu (2 niveaux max) en écartant désinstalleurs, redistribuables, anti-triche…
const BAD=/(unins|uninst|setup|install|crash|report|redist|vcredist|dxsetup|dotnet|cleanup|activation|anticheat|easyanticheat|battleye|helper|updater|support|handler|diagnos|prereq)/i;
const SKIPDIR=/^(redist|_commonredist|commonredist|directx|__installer|support|engine|\.git)$/i;
function pickExe(dir,hint=''){
  const c=[];
  const walk=(d,n)=>{let l=[];try{l=fs.readdirSync(d,{withFileTypes:true})}catch{return}
    for(const e of l){const p=path.join(d,e.name);
      if(e.isDirectory()){if(n<2&&!SKIPDIR.test(e.name))walk(p,n+1)}
      else if(/\.exe$/i.test(e.name)&&!BAD.test(e.name)){let s=0;try{s=fs.statSync(p).size}catch{}c.push({p,s,sc:sim(e.name.replace(/\.exe$/i,''),hint)})}}};
  walk(dir,0);
  const near=c.filter(x=>x.sc>=.6),pool=near.length?near:c;
  pool.sort((a,b)=>b.s-a.s);
  return pool[0]?.p||'';
}

// ---------- Epic Games : manifestes JSON (*.item) ----------
function epic(env){
  const dir=path.join(env.ProgramData||'C:\\ProgramData','Epic','EpicGamesLauncher','Data','Manifests');
  let files;try{files=fs.readdirSync(dir).filter(f=>/\.item$/i.test(f))}catch{return[]}
  const out=[];
  for(const f of files){let m;try{m=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))}catch{continue}
    if(!m.DisplayName||!m.AppName||!m.LaunchExecutable||m.bIsIncompleteInstall)continue;
    const cat=J(m.AppCategories).map(s=>String(s).toLowerCase());
    if(cat.length&&(!cat.includes('games')||cat.includes('addons')))continue;      // ignore DLC, moteurs, outils
    if(m.MainGameAppName&&m.MainGameAppName!==m.AppName)continue;                  // ignore les extensions
    if(!exists(m.InstallLocation))continue;                                         // manifeste resté après désinstallation
    const exe=path.join(m.InstallLocation,m.LaunchExecutable);
    out.push({id:'epic:'+m.AppName,type:'epic',name:tidy(m.DisplayName),dir:m.InstallLocation,...(exists(exe)?{path:exe}:{}),
      ...(m.CatalogNamespace&&m.CatalogItemId?{uri:`com.epicgames.launcher://apps/${m.CatalogNamespace}%3A${m.CatalogItemId}%3A${m.AppName}?action=launch&silent=true`}:{})});
  }
  return out;
}

// ---------- GOG : registre (HKLM\...\GOG.com\Games) ----------
function gog(rows){
  return J(rows).filter(r=>r.id&&r.name&&exists(r.dir)).map(r=>({id:'gog:'+r.id,type:'gog',name:tidy(r.name),dir:noSlash(r.dir),
    path:exists(r.exe)?r.exe:pickExe(r.dir,r.name)})).filter(g=>g.path);
}

// ---------- Ubisoft Connect : registre (Ubisoft\Launcher\Installs\<id>) ----------
function ubisoft(rows){
  return J(rows).filter(r=>r.id&&exists(r.dir)).map(r=>{const dir=noSlash(r.dir),name=bn(dir);
    return{id:'ubisoft:'+r.id,type:'ubisoft',name:tidy(name),dir,uri:`uplay://launch/${r.id}/0`,path:pickExe(dir,name)}});
}

// ---------- EA app / Origin : registre + dossiers « EA Games » / « Origin Games » ----------
const NOT_GAME=/^(ea desktop|ea app|origin|ea core|ea launcher|electronic arts|ea games|origin games|ea anticheat)$/i;
function ea(rows,env){
  const dirs=new Map(),add=d=>{d=noSlash(d);if(!d||!exists(d)||NOT_GAME.test(bn(d)))return;const k=d.toLowerCase();if(!dirs.has(k))dirs.set(k,d)};
  for(const r of J(rows))add(r.dir);
  for(const pf of[env.ProgramFiles||'C:\\Program Files',env['ProgramFiles(x86)']||'C:\\Program Files (x86)'])
    for(const sub of['EA Games','Origin Games']){const root=path.join(pf,sub);let l=[];try{l=fs.readdirSync(root,{withFileTypes:true})}catch{continue}
      for(const e of l)if(e.isDirectory())add(path.join(root,e.name))}
  const out=[];
  for(const dir of dirs.values()){
    let title='';try{title=/<gameTitle[^>]*locale="en_US"[^>]*>([^<]+)</.exec(fs.readFileSync(path.join(dir,'__Installer','installerdata.xml'),'utf8'))?.[1]||''}catch{}
    const name=tidy(title||bn(dir)),exe=pickExe(dir,name);if(!exe)continue;
    out.push({id:'ea:'+slug(name),type:'ea',name,dir,path:exe});
  }
  return out;
}

// ---------- Battle.net : clés de désinstallation « Blizzard Entertainment » ----------
// Codes de lancement connus (battlenet://CODE). Sans code, ibis lance directement l'exécutable.
const BNET={'world of warcraft':'WoW','diablo iii':'D3','diablo iv':'Fen','diablo ii: resurrected':'OSI','overwatch':'Pro','overwatch 2':'Pro',
  'starcraft ii':'S2','starcraft':'S1','hearthstone':'WTCG','heroes of the storm':'Hero','warcraft iii':'W3'};
const bcode=n=>{const k=tidy(n).toLowerCase();return BNET[k]||Object.entries(BNET).find(([a])=>k.startsWith(a))?.[1]||''};
function bnet(rows){
  return J(rows).filter(r=>r.name&&exists(r.dir)&&!/^battle\.net$/i.test(tidy(r.name))).map(r=>{const name=tidy(r.name),dir=noSlash(r.dir),code=bcode(name),exe=pickExe(dir,name);
    return{id:'bnet:'+slug(name),type:'bnet',name,dir,...(exe?{path:exe}:{}),...(code?{uri:'battlenet://'+code}:{})}}).filter(g=>g.uri||g.path);
}

// ---------- Xbox / Game Pass : paquets Appx (MicrosoftGame.config ou dossier XboxGames) ----------
function xbox(rows){
  return J(rows).filter(r=>r.pfn&&r.dir&&r.app).map(r=>{
    let cfg='';try{cfg=fs.readFileSync(path.join(r.dir,'MicrosoftGame.config'),'utf8')}catch{}
    let name=tidy(/<ShellVisuals[^>]*DefaultDisplayName="([^"]+)"/.exec(cfg)?.[1]||'');
    if(!name||/^ms-resource:/i.test(name))name=tidy((/[\\/]XboxGames[\\/]([^\\/]+)[\\/]/i.exec(r.dir)||[])[1]||String(r.name||'').split('.').pop());
    return{id:'xbox:'+r.pfn,type:'xbox',name,dir:noSlash(r.dir),aumid:r.pfn+'!'+r.app}}).filter(g=>g.name&&AUMID_OK.test(g.aumid));
}

// Script PowerShell unique (une seule exécution) : renvoie un JSON { gog, ubisoft, ea, bnet, xbox }
const REG_SCRIPT=[
"$ErrorActionPreference='SilentlyContinue';$ProgressPreference='SilentlyContinue'",
"$o=@{gog=@();ubisoft=@();ea=@();bnet=@();xbox=@()}",
"function Kids($k){if(Test-Path -LiteralPath $k){Get-ChildItem -LiteralPath $k}}",
"function Props($i){Get-ItemProperty -LiteralPath $i.PSPath}",
"foreach($k in 'HKLM:\\SOFTWARE\\WOW6432Node\\GOG.com\\Games','HKLM:\\SOFTWARE\\GOG.com\\Games'){foreach($i in Kids $k){$p=Props $i;$o.gog+=[pscustomobject]@{id=[string]$p.gameID;name=$p.gameName;dir=$p.path;exe=$p.exe}}}",
"foreach($i in Kids 'HKLM:\\SOFTWARE\\WOW6432Node\\Ubisoft\\Launcher\\Installs'){$p=Props $i;$o.ubisoft+=[pscustomobject]@{id=$i.PSChildName;dir=$p.InstallDir}}",
"foreach($k in 'HKLM:\\SOFTWARE\\WOW6432Node\\Electronic Arts','HKLM:\\SOFTWARE\\Electronic Arts'){foreach($i in Kids $k){$p=Props $i;$d=$p.'Install Dir';if(-not $d){$d=$p.InstallDir};$o.ea+=[pscustomobject]@{name=$i.PSChildName;dir=$d}}}",
"foreach($k in 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall','HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall'){foreach($i in Kids $k){$p=Props $i;if($p.Publisher -like 'Blizzard*' -and $p.InstallLocation){$o.bnet+=[pscustomobject]@{name=$p.DisplayName;dir=$p.InstallLocation}}}}",
"foreach($pk in Get-AppxPackage){$l=$pk.InstallLocation;if($l -and (($l -like '*\\XboxGames\\*') -or (Test-Path -LiteralPath (Join-Path $l 'MicrosoftGame.config')))){$a=$null;try{$a=@((Get-AppxPackageManifest -Package $pk.PackageFullName).Package.Applications.Application)[0].Id}catch{};$o.xbox+=[pscustomobject]@{pfn=$pk.PackageFamilyName;name=$pk.Name;dir=$l;app=[string]$a}}}",
"$o|ConvertTo-Json -Depth 4 -Compress"
].join('\n');

const NAMES={epic:'Epic Games',gog:'GOG',xbox:'Xbox / Game Pass',ea:'EA',ubisoft:'Ubisoft',bnet:'Battle.net'};

// opts.ps : fonction (script) => Promise<string> exécutant PowerShell ; opts.env : variables d'environnement (tests)
async function scan({ps,env=process.env}={}){
  let reg={},psOk=false;
  try{const t=String(await ps(REG_SCRIPT)||''),i=t.indexOf('{');if(i>=0){reg=JSON.parse(t.slice(i));psOk=true}}catch{}
  const games=[],counts={},errors={},seen=new Set();
  const job={epic:()=>epic(env),gog:()=>gog(reg.gog),xbox:()=>xbox(reg.xbox),ea:()=>ea(reg.ea,env),ubisoft:()=>ubisoft(reg.ubisoft),bnet:()=>bnet(reg.bnet)};
  for(const t of TYPES){counts[t]=0;
    try{for(const g of job[t]())if(!seen.has(g.id)){seen.add(g.id);games.push(g);counts[t]++}}
    catch(e){errors[t]=String(e.message||e)}}
  games.sort((a,b)=>a.name.localeCompare(b.name));
  return{ps:psOk,games,counts,errors};
}

module.exports={scan,TYPES,NAMES,URI_OK,AUMID_OK,REG_SCRIPT,pickExe,_t:{epic,gog,ubisoft,ea,bnet,xbox,bcode}};
