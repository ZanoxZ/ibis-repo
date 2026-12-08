const {app,BrowserWindow,ipcMain,dialog,shell,nativeImage,clipboard,globalShortcut,screen,desktopCapturer,Notification,session,protocol,net}=require('electron');
protocol.registerSchemesAsPrivileged([{scheme:'ibisrom',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);
const fs=require('fs'),path=require('path'),{spawn,exec,execFile}=require('child_process'),os=require('os');
const LA=require('./build/launchers.js');   // Epic, GOG, Xbox, EA, Ubisoft, Battle.net
const dbFile=()=>path.join(app.getPath('userData'),'db.json');
const D={games:[],cols:[],emus:{},cfg:{},friends:[],profile:{name:'Joueur',emoji:'🎮',status:''}};
const load=()=>{try{return{...D,...JSON.parse(fs.readFileSync(dbFile(),'utf8'))}}catch{return structuredClone(D)}};
const save=d=>{const f=dbFile();fs.writeFileSync(f+'.tmp',JSON.stringify(d));fs.renameSync(f+'.tmp',f)}; // écriture sécurisée
let win;
// ibis ne doit pas apparaître comme un lecteur multimédia dans Windows (sinon sa propre musique se voit dans le lecteur)
app.commandLine.appendSwitch('disable-features','HardwareMediaKeyHandling,MediaSessionService,WebRtcHideLocalIpsWithMdns');
app.setAppUserModelId('dev.ibis.launcher');
// Version installée : une seule fenêtre ibis à la fois (un double-clic sur le raccourci ramène la fenêtre existante)
const NOLOCK=app.isPackaged&&!app.requestSingleInstanceLock();if(NOLOCK)app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.show();win.focus()}});
app.whenReady().then(()=>{
  if(NOLOCK)return;
  try{const old=path.join(app.getPath('appData'),'glassbox','db.json');if(!fs.existsSync(dbFile())&&fs.existsSync(old)){fs.mkdirSync(path.dirname(dbFile()),{recursive:true});fs.copyFileSync(old,dbFile())}}catch{}
  try{if(load().cfg.autobak!==false)autoBak()}catch{}
  const a=load().cfg.acrylic,ic=path.join(__dirname,'build','icon.ico');
  win=new BrowserWindow({...(fs.existsSync(ic)?{icon:ic}:{}),width:1280,height:720,minWidth:900,minHeight:560,frame:false,
    backgroundColor:a?'#00000000':'#0b0f1a',...(a?{backgroundMaterial:'acrylic'}:{}),
    webPreferences:{preload:path.join(__dirname,'preload.js')}});
  win.setMenuBarVisibility(false);win.loadFile('renderer/index.html');win.webContents.setWebRTCIPHandlingPolicy('default_public_and_private_interfaces');
  // Remote Play : la source d'écran choisie dans ibis est donnée directement à getDisplayMedia (avec le son du système)
  session.defaultSession.setDisplayMediaRequestHandler(async(req,cb)=>{try{const s=(await desktopCapturer.getSources({types:['screen','window']})).find(x=>x.id===rpChosen);if(!s)return cb({});cb({video:s,audio:'loopback'})}catch{cb({})}});
  globalShortcut.register('Control+Alt+M',()=>win.webContents.send('vckey','mute'));
  globalShortcut.register('Control+Alt+D',()=>win.webContents.send('vckey','deaf'));
  globalShortcut.register('Control+Alt+R',()=>win.webContents.send('rpkey','stop'));
  globalShortcut.register('Control+Alt+C',()=>win.webContents.send('rpkey','ctl'));
  // Raccourcis globaux : revenir à ibis / quitter le jeu en cours (même en plein jeu)
  globalShortcut.register('Control+Alt+I',()=>{win.restore();win.show();win.focus()});
  globalShortcut.register('Control+Alt+Q',()=>{if(cur)exec('taskkill /PID '+cur.pid+' /T /F',{windowsHide:true});else killWatched()});
  // Capture d'écran : Ctrl+Alt+S (peut être noire en plein écran exclusif)
  globalShortcut.register('Control+Alt+S',async()=>{try{const d=screen.getPrimaryDisplay(),sz={width:Math.round(d.size.width*d.scaleFactor),height:Math.round(d.size.height*d.scaleFactor)};
    const src=await desktopCapturer.getSources({types:['screen'],thumbnailSize:sz}),img=src[0]?.thumbnail;if(!img||img.isEmpty())return;
    const dir=path.join(app.getPath('userData'),'shots');fs.mkdirSync(dir,{recursive:true});const f=path.join(dir,Date.now()+'.png');fs.writeFileSync(f,img.toPNG());win.webContents.send('shot',f)}catch{}});
});
app.on('window-all-closed',()=>app.quit());
app.on('will-quit',()=>{globalShortcut.unregisterAll();mediaStop()});

function steamGames(extra){
  const roots=[(process.env['ProgramFiles(x86)']||'C:\\Program Files (x86)')+'\\Steam',extra].filter(Boolean),libs=new Set(roots),out=[];
  for(const r of roots)try{for(const m of fs.readFileSync(path.join(r,'steamapps','libraryfolders.vdf'),'utf8').matchAll(/"path"\s+"([^"]+)"/g))libs.add(m[1].replace(/\\\\/g,'\\'))}catch{}
  for(const l of libs){const dir=path.join(l,'steamapps');let fl=[];try{fl=fs.readdirSync(dir)}catch{continue}
    for(const f of fl){if(!/^appmanifest_\d+\.acf$/.test(f))continue;
      const t=fs.readFileSync(path.join(dir,f),'utf8'),id=/"appid"\s+"(\d+)"/.exec(t)?.[1],name=/"name"\s+"([^"]+)"/.exec(t)?.[1];
      if(id&&name&&!/Steamworks|Redistributable|Proton|Steam Linux/i.test(name)){const c=`https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/`;
        out.push({id:'steam:'+id,type:'steam',name,appid:id,cover:c+'library_600x900.jpg',bg:c+'library_hero.jpg'})}}}
  return out;
}
// Détecte la fin d'un jeu Steam via la clé de registre RunningAppID
function watchSteam(g){let t0=0,n=0;const iv=setInterval(()=>exec('reg query "HKCU\\Software\\Valve\\Steam" /v RunningAppID',(e,o)=>{
  const id=parseInt((/0x([0-9a-f]+)/i.exec(o||'')||[])[1]||'0',16);
  if(String(id)===g.appid&&!t0)t0=Date.now();
  if(t0&&id===0){clearInterval(iv);ended(g.id,Date.now()-t0)}
  if(!t0&&++n>24)clearInterval(iv)}),5000)}
function ended(id,ms){gmEnd();cur=null;if(win.isMinimized())win.restore();win.focus();win.webContents.send('ended',{id,ms})}

ipcMain.handle('load',()=>load());ipcMain.handle('save',(e,d)=>save(d));
ipcMain.on('win',(e,a)=>a==='min'?win.minimize():a==='full'?win.setFullScreen(!win.isFullScreen()):app.quit());
ipcMain.handle('pick',async(e,k,f)=>{const r=await dialog.showOpenDialog(win,{properties:[k==='dir'?'openDirectory':'openFile'],filters:f});return r.canceled?null:r.filePaths[0]});
ipcMain.handle('steam',(e,x)=>steamGames(x));
ipcMain.handle('roms',(e,d,x)=>{const out=[];const w=(p,n)=>{let l=[];try{l=fs.readdirSync(p,{withFileTypes:true})}catch{return}
  for(const f of l){const q=path.join(p,f.name);if(f.isDirectory()){if(n<3)w(q,n+1)}else if(x.includes(path.extname(f.name).slice(1).toLowerCase()))out.push(q)}};w(d,0);return out});
let cur=null;
ipcMain.handle('launch',async(e,g,step,gm,opt)=>{
  const info=gm?await gmStart(gm):null;
  if(opt)optStart(g,opt);
  if(step)win.minimize();
  if(g.type==='steam'){shell.openExternal('steam://rungameid/'+g.appid);watchSteam(g);return info}
  if(LA.TYPES.includes(g.type)){const r=launchExt(g);if(r?.error){gmEnd();return{...info,error:r.error}}watchDir(g);return info}
  const t0=Date.now(),rom=g.type==='rom',exe=rom?g.emu.exe:g.path,xa=g.type==='recomp'&&g.rcArgs?String(g.rcArgs).replace(/\{game\}/g,()=>g.rom||'').replace(/\{install\}/g,()=>path.dirname(exe)).replace(/[&|<>^%\r\n]/g,''):'';
  // "start /wait /high" : attend la fin du jeu et peut lui donner la priorité élevée
  cur=spawn(`start "" /wait ${gm?.boost?'/high ':''}"${exe}" ${rom?g.emu.args.replace('{rom}',()=>g.path):xa}`,{shell:true,cwd:path.dirname(exe),windowsVerbatimArguments:true,stdio:'ignore'});
  cur.on('exit',()=>ended(g.id,Date.now()-t0));
  return info});

// Avatar : recadrage carré + miniature pour les amis
// Lit une image (GIF, WebP, PNG, JPEG) et la rend en data URL : le renderer en tire une image fixe pour les amis
ipcMain.handle('fileData',(e,p)=>{try{const b=fs.readFileSync(p);if(b.length>30e6)return null;const mt={gif:'image/gif',webp:'image/webp',png:'image/png',apng:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg'}[path.extname(p).slice(1).toLowerCase()];return mt?`data:${mt};base64,${b.toString('base64')}`:null}catch{return null}});
ipcMain.handle('avatar',(e,p)=>{let i=nativeImage.createFromPath(p);if(i.isEmpty())return null;
  const{width:w,height:h}=i.getSize(),s=Math.min(w,h);i=i.crop({x:(w-s)>>1,y:(h-s)>>1,width:s,height:s});
  const j=(n,q)=>'data:image/jpeg;base64,'+i.resize({width:n,height:n,quality:'best'}).toJPEG(q).toString('base64');
  return{big:j(192,88),thumb:j(64,80)}});
// Copie un fichier (ex. son perso) dans le dossier de données de l'appli
ipcMain.handle('copy',(e,p,sub)=>{const d=path.join(app.getPath('userData'),sub);fs.mkdirSync(d,{recursive:true});const t=path.join(d,Date.now()+path.extname(p));fs.copyFileSync(p,t);return t});

// SteamGridDB : cherche pochette + fond d'un jeu et les télécharge en local
const SG='https://www.steamgriddb.com/api/v2';
async function sg(key,p){const r=await fetch(SG+p,{headers:{Authorization:'Bearer '+key}});if(!r.ok)throw new Error(String(r.status));return(await r.json()).data||[]}
async function dl(u){const d=path.join(app.getPath('userData'),'art');fs.mkdirSync(d,{recursive:true});
  const f=path.join(d,require('crypto').createHash('md5').update(u).digest('hex')+path.extname(new URL(u).pathname));
  if(!fs.existsSync(f))fs.writeFileSync(f,Buffer.from(await(await fetch(u)).arrayBuffer()));return f}
// Nettoie un nom de fichier ("Zelda64Recompiled" -> "Zelda64") et vérifie que le résultat ressemble vraiment au jeu cherché
const clean=n=>n.replace(/([a-z0-9])([A-Z][a-z])/g,'$1 $2').replace(/[_.\-]+/g,' ').replace(/\b(recomp(iled|ilation)?|decomp)\b/gi,'').replace(/\s+/g,' ').trim();
const nz=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const bi=s=>{const a=new Set();for(let i=0;i<s.length-1;i++)a.add(s.slice(i,i+2));return a};
function sim(a,b){a=nz(a);b=nz(b);if(!a||!b)return 0;if(a.includes(b)||b.includes(a))return 1;const x=bi(a),y=bi(b);let c=0;for(const k of x)if(y.has(k))c++;return 2*c/(x.size+y.size)}
const err=e=>({error:String(e.message||e)});
async function artFor(key,id,url){
  const[g,h]=await Promise.all([url?[{url}]:sg(key,`/grids/game/${id}?dimensions=600x900&types=static`).catch(()=>[]),sg(key,`/heroes/game/${id}?types=static`).catch(()=>[])]);
  return{cover:g[0]?await dl(g[0].url):null,bg:h[0]?await dl(h[0].url):null}}
ipcMain.handle('artclean',(e,n)=>clean(n));
ipcMain.handle('art',async(e,name,key)=>{try{const q=clean(name),s=(await sg(key,'/search/autocomplete/'+encodeURIComponent(q))).slice(0,6),m=s.find(x=>sim(q,x.name)>=.6);return m?await artFor(key,m.id):null}catch(x){return err(x)}});
ipcMain.handle('artsearch',async(e,term,key)=>{try{return(await sg(key,'/search/autocomplete/'+encodeURIComponent(term))).slice(0,8).map(x=>({id:x.id,name:x.name}))}catch(x){return err(x)}});
ipcMain.handle('artgrids',async(e,id,key)=>{try{let g=await sg(key,`/grids/game/${id}?dimensions=600x900&types=static`).catch(()=>[]);if(!g.length)g=await sg(key,`/grids/game/${id}?types=static`);return g.slice(0,12).map(x=>({url:x.url,thumb:x.thumb||x.url}))}catch(x){return err(x)}});
ipcMain.handle('artapply',async(e,id,url,key)=>{try{return await artFor(key,id,url)}catch(x){return err(x)}});
ipcMain.handle('clip',()=>{const i=clipboard.readImage();if(i.isEmpty())return null;const d=path.join(app.getPath('userData'),'art');fs.mkdirSync(d,{recursive:true});const f=path.join(d,'clip'+Date.now()+'.png');fs.writeFileSync(f,i.toPNG());return f});
ipcMain.on('open',(e,u)=>{if(/^https:\/\//.test(u))shell.openExternal(u)});

// ---------- Mode jeu : libère la RAM, priorité, alimentation ----------
const PROTECT=new Set(['explorer','system','winlogon','csrss','svchost','dwm','lsass','services','taskmgr','electron','ibis','steam','steamwebhelper','textinputhost','searchhost','startmenuexperiencehost','shellexperiencehost','applicationframehost','sihost','ctfmon','smss','wininit','fontdrvhost','conhost','cmd','powershell','msedgewebview2']);
const ps=c=>new Promise(r=>execFile('powershell.exe',['-NoProfile','-Command','[Console]::OutputEncoding=[Text.Encoding]::UTF8;'+c],{windowsHide:true,maxBuffer:1e7},(e,o)=>r(e?'':String(o))));
const sh=c=>new Promise(r=>exec(c,{windowsHide:true},(e,o)=>r(e?'':String(o))));
let GM=null;
async function gmStart(o){
  const names=(o.kill||[]).map(n=>n.replace(/\.exe$/i,'')).filter(n=>/^[\w .\-]+$/.test(n)&&!PROTECT.has(n.toLowerCase()));
  GM={paths:[],scheme:null};const before=os.freemem();
  if(names.length){
    const out=await ps(`Get-Process -Name ${names.map(n=>`'${n}'`).join(',')} -ErrorAction SilentlyContinue|Where-Object{$_.Path}|Select-Object -ExpandProperty Path -Unique`);
    GM.paths=o.relaunch?out.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):[];
    for(const n of names)await sh(`taskkill /IM "${n}.exe"${o.force?' /F':''}`);
    await new Promise(r=>setTimeout(r,2500));
  }
  if(o.power){const m=/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.exec(await sh('powercfg /getactivescheme'));if(m){GM.scheme=m[0];await sh('powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c')}}
  return{n:names.length,freed:Math.max(0,os.freemem()-before)}}
async function gmEnd(){boostStop();if(!GM)return;const g=GM;GM=null;
  if(g.scheme)await sh('powercfg /setactive '+g.scheme);
  for(const p of g.paths)try{spawn(p,[],{detached:true,stdio:'ignore'}).unref()}catch{}}

// ---- Optimisation des performances pendant une partie (tout est annulé à la fin) ----
// Priorité CPU élevée sur les vrais processus du jeu (Steam et autres launchers compris), GPU haute performance,
// Mode jeu Windows, et mise en veille d'ibis (priorité réduite) pour lui laisser toutes les ressources.
let OPT=null;
const REG=a=>new Promise(r=>execFile('reg',a,{windowsHide:true},(e,o)=>r(e?null:String(o||''))));
const regGet=async(k,v)=>{const o=await REG(['query',k,'/v',v]);if(o==null)return null;const m=/REG_DWORD\s+0x([0-9a-f]+)/i.exec(o);return m?parseInt(m[1],16):null};
const regDw=async(S,k,v,n)=>{const old=await regGet(k,v);if(old===n)return;S.saved.push([k,v,old]);await REG(['add',k,'/v',v,'/t','REG_DWORD','/d',String(n),'/f'])};
const regBackArgs=([k,v,old])=>old==null?['delete',k,'/v',v,'/f']:['add',k,'/v',v,'/t','REG_DWORD','/d',String(old),'/f'];
const GPUK='HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences';
async function gpuPref(S,exe){if(!exe||!/\.exe$/i.test(exe)||S.gpu.has(exe))return;S.gpu.add(exe);
  if(await REG(['query',GPUK,'/v',exe])!=null)return;        // une préférence existe déjà : on la respecte
  await REG(['add',GPUK,'/v',exe,'/t','REG_SZ','/d','GpuPreference=2;','/f'])}
// dossier d'installation d'un jeu Steam d'après son manifeste
function steamDir(appid){const lib=new Set([(process.env['ProgramFiles(x86)']||'C:\\Program Files (x86)')+'\\Steam']);
  for(const r of [...lib])try{for(const m of fs.readFileSync(path.join(r,'steamapps','libraryfolders.vdf'),'utf8').matchAll(/"path"\s+"([^"]+)"/g))lib.add(m[1].replace(/\\\\/g,'\\'))}catch{}
  for(const l of lib)try{const d=/"installdir"\s+"([^"]+)"/.exec(fs.readFileSync(path.join(l,'steamapps',`appmanifest_${appid}.acf`),'utf8'))?.[1];if(d)return path.join(l,'steamapps','common',d)}catch{}
  return''}
// Refuse les dossiers trop larges (racine d'un disque, Windows, Program Files…) : on n'élève jamais « tout » un dossier système
function safeDir(d){if(!d)return'';const r=path.win32.resolve(d).replace(/[\\/]+$/,'');
  if(path.win32.parse(r).root.replace(/[\\/]+$/,'')===r||r.split('\\').length<3)return'';
  const bad=[process.env.windir,process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.SystemDrive&&process.env.SystemDrive+'\\Users',os.homedir()].filter(Boolean).map(x=>path.win32.resolve(x).toLowerCase());
  return bad.includes(r.toLowerCase())?'':r+'\\'}
function setLow(S,low){if(!S.ui)return;try{const P=os.constants.priority;for(const m of app.getAppMetrics())try{os.setPriority(m.pid,low?P.PRIORITY_BELOW_NORMAL:P.PRIORITY_NORMAL)}catch{}S.low=low}catch{}}
function optStart(g,o){boostStop();
  const S=OPT={saved:[],gpu:new Set(),low:false,proc:null,ui:!!o.ui};
  const exe=g.type==='rom'?g.emu?.exe:g.path,dirs=[];
  if(g.type==='rom'&&g.emu?.exe)dirs.push(path.dirname(g.emu.exe));
  else if(g.type==='steam'){if(/^\d+$/.test(g.appid||''))dirs.push(steamDir(g.appid))}
  else if(g.dir)dirs.push(g.dir);else if(g.path)dirs.push(path.dirname(g.path));
  (async()=>{
    if(o.gm){await regDw(S,'HKCU\\Software\\Microsoft\\GameBar','AutoGameModeEnabled',1);await regDw(S,'HKCU\\Software\\Microsoft\\GameBar','AllowAutoGameMode',1)}
    if(o.dvr){await regDw(S,'HKCU\\System\\GameConfigStore','GameDVR_Enabled',0);await regDw(S,'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR','AppCaptureEnabled',0)}
    if(OPT!==S){await Promise.all(S.saved.map(x=>REG(regBackArgs(x))));return}      // la partie s'est déjà terminée
    if(o.gpu)await gpuPref(S,exe)})().catch(()=>{});
  const ds=[...new Set(dirs.map(safeDir).filter(Boolean))];
  if(!o.prio||!ds.length){if(o.ui)setTimeout(()=>{if(OPT===S)setLow(S,true)},15000);return}
  // surveille les processus lancés depuis le dossier du jeu : priorité « Élevée » (jamais « Temps réel »)
  const ex=[...PROTECT].map(psq).join(',');
  const script=`$d=@(${ds.map(psq).join(',')});$x=@(${ex});$me=${process.pid};$seen=@{};while($true){Get-Process -ErrorAction SilentlyContinue|Where-Object{$_.Path -and $_.Id -ne $me -and ($x -notcontains $_.ProcessName.ToLower())}|ForEach-Object{$p=$_.Path;foreach($k in $d){if($p.StartsWith($k,[StringComparison]::OrdinalIgnoreCase)){if(-not $seen.ContainsKey($_.Id)){$seen[$_.Id]=1;try{$_.PriorityClass='High'}catch{};[Console]::Out.WriteLine('P|'+$p)};break}}};Start-Sleep 4}`;
  try{const pr=S.proc=spawn('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',psEnc(script)],{windowsHide:true,stdio:['ignore','pipe','ignore']});
    let buf='';pr.stdout.setEncoding('utf8');pr.on('error',()=>{});
    pr.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);
      if(l.startsWith('P|')&&OPT===S){if(!S.low)setLow(S,true);if(o.gpu)gpuPref(S,l.slice(2))}}})}catch{}}
function boostStop(){const S=OPT;if(!S)return;OPT=null;try{S.proc?.kill()}catch{}
  if(S.low)setLow(S,false);
  (async()=>{for(const x of S.saved)await REG(regBackArgs(x))})().catch(()=>{})}
app.on('before-quit',()=>{const S=OPT;OPT=null;if(!S)return;try{S.proc?.kill()}catch{}for(const x of S.saved)try{require('child_process').execFileSync('reg',regBackArgs(x),{windowsHide:true})}catch{}});
app.on('before-quit',()=>{if(GM?.scheme)try{require('child_process').execSync('powercfg /setactive '+GM.scheme)}catch{}});
ipcMain.handle('gmRunning',async(e,names)=>{const out=await sh('tasklist /fo csv /nh'),run=new Set([...out.matchAll(/^"([^"]+)"/gm)].map(m=>m[1].toLowerCase().replace(/\.exe$/,'')));
  return(names||[]).filter(n=>run.has(n.toLowerCase().replace(/\.exe$/,'')))});
ipcMain.handle('gmList',async()=>{const o=await ps('Get-Process|Where-Object{$_.MainWindowTitle}|Select-Object ProcessName,MainWindowTitle|ConvertTo-Json -Compress');let a=[];try{a=[].concat(JSON.parse(o||'[]'))}catch{}
  const seen=new Set();return a.filter(x=>x&&x.ProcessName&&!PROTECT.has(x.ProcessName.toLowerCase())&&!seen.has(x.ProcessName.toLowerCase())&&seen.add(x.ProcessName.toLowerCase())).map(x=>({name:x.ProcessName,title:x.MainWindowTitle||''}))});
ipcMain.handle('autostart',(e,b)=>app.setLoginItemSettings({openAtLogin:!!b}));
ipcMain.on('fs',(e,b)=>win.setFullScreen(!!b));

// ---------- Lecteur multimédia (SMTC Windows via PowerShell) ----------
let mp=null;
function mediaStop(){try{mp?.kill()}catch{}mp=null}
function mediaStart(only){mediaStop();
  const f=path.join(app.getPath('userData'),'media.ps1');try{fs.writeFileSync(f,fs.readFileSync(path.join(__dirname,'media.ps1')))}catch{return}
  mp=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',f,...(only?['-Only',only]:[])],{windowsHide:true});
  let buf='';mp.stdout.setEncoding('utf8');
  mp.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(l[0]==='{')try{win?.webContents.send('media',JSON.parse(l))}catch{}}});
  mp.on('error',()=>{});mp.on('exit',()=>{mp=null})}
ipcMain.handle('media',(e,cmd,arg)=>{if(cmd==='start')mediaStart(arg);else if(cmd==='stop')mediaStop();else if(['toggle','next','prev'].includes(cmd))fs.writeFileSync(path.join(os.tmpdir(),'ibis-media.cmd'),cmd)});
// ---------- Infos des jeux : Steam (sans clé) ou RAWG (clé optionnelle) ----------
const strip=s=>s.replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#39;/g,"'");
ipcMain.handle('meta',async(e,g,key)=>{try{
  if(g.type==='steam'){const r=await(await fetch(`https://store.steampowered.com/api/appdetails?appids=${g.appid}&l=french`)).json(),d=r[g.appid]?.data;if(!d)return null;
    return{src:'steam',desc:strip(d.short_description||''),genres:(d.genres||[]).map(x=>x.description),year:(/\d{4}/.exec(d.release_date?.date||'')||[''])[0],dev:(d.developers||[])[0]||'',score:d.metacritic?.score||'',
      shots:(d.screenshots||[]).slice(0,8).map(x=>x.path_full),trailer:d.movies?.[0]?.mp4?.max||d.movies?.[0]?.webm?.max||''}}
  if(!key)return null;
  const q=clean(g.name),s=(await(await fetch(`https://api.rawg.io/api/games?key=${key}&search=${encodeURIComponent(q)}&page_size=5`)).json()).results||[],m=s.find(x=>sim(q,x.name)>=.6);if(!m)return null;
  const d=await(await fetch(`https://api.rawg.io/api/games/${m.id}?key=${key}`)).json();
  return{src:'rawg',desc:(d.description_raw||'').slice(0,900),genres:(d.genres||[]).map(x=>x.name),year:(d.released||'').slice(0,4),dev:(d.developers||[])[0]?.name||'',score:d.metacritic||'',shots:(m.short_screenshots||[]).slice(1,7).map(x=>x.image),trailer:''}
}catch(x){return err(x)}});

ipcMain.on('notify',(e,t,b)=>{try{new Notification({title:t,body:b}).show()}catch{}});

// ---------- Sauvegarde / restauration / mises à jour ----------
const TAR=path.join(process.env.SystemRoot||'C:\\Windows','System32','tar.exe');
const run=(cmd,args)=>new Promise((res,rej)=>execFile(cmd,args,{windowsHide:true,maxBuffer:1e7},(e,o,er)=>e?rej(new Error(String(er||e.message).slice(0,200))):res(o)));
const UD=()=>app.getPath('userData'),DATA_DIRS=['art','shots','walls','music','sounds'],rmrf=p=>fs.rmSync(p,{recursive:true,force:true});
function autoBak(){const d=path.join(UD(),'backups');fs.mkdirSync(d,{recursive:true});
  const f=path.join(d,'db-'+new Date().toISOString().slice(0,10)+'.json');if(!fs.existsSync(f)&&fs.existsSync(dbFile()))fs.copyFileSync(dbFile(),f);
  const L=fs.readdirSync(d).filter(x=>/^db-\d{4}/.test(x)).sort();while(L.length>7)fs.unlinkSync(path.join(d,L.shift()))}
ipcMain.handle('ver',()=>app.getVersion());
ipcMain.handle('bkdir',()=>{const d=path.join(UD(),'backups');fs.mkdirSync(d,{recursive:true});shell.openPath(d)});
ipcMain.handle('backup',async(e,o)=>{try{
  const r=await dialog.showSaveDialog(win,{defaultPath:`ibis-sauvegarde-${new Date().toISOString().slice(0,10)}.zip`,filters:[{name:'Sauvegarde ibis',extensions:['zip']}]});
  if(r.canceled)return{canceled:true};
  const db=load();delete db.cfg.token;delete db.cfg.pin;if(!o?.keys){delete db.cfg.sgdb;delete db.cfg.rawg}
  const st=path.join(os.tmpdir(),'ibis-bk-'+Date.now());fs.mkdirSync(st,{recursive:true});
  fs.writeFileSync(path.join(st,'db.json'),JSON.stringify(db));fs.writeFileSync(path.join(st,'manifest.json'),JSON.stringify({app:'ibis',v:app.getVersion(),ts:Date.now(),ud:UD()}));
  const dirs=DATA_DIRS.filter(x=>fs.existsSync(path.join(UD(),x)));
  if(fs.existsSync(r.filePath))fs.unlinkSync(r.filePath);
  await run(TAR,['-a','-c','-f',r.filePath,'-C',st,'db.json','manifest.json',...(dirs.length?['-C',UD(),...dirs]:[])]);
  rmrf(st);return{size:fs.statSync(r.filePath).size}
}catch(x){return err(x)}});
ipcMain.handle('restore',async()=>{try{
  const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'Sauvegarde ibis',extensions:['zip']}]});
  if(r.canceled)return{canceled:true};
  const tmp=path.join(os.tmpdir(),'ibis-rs-'+Date.now());fs.mkdirSync(tmp,{recursive:true});
  await run(TAR,['-x','-f',r.filePaths[0],'-C',tmp]);
  const mf=JSON.parse(fs.readFileSync(path.join(tmp,'manifest.json'),'utf8'));if(mf.app!=='ibis')throw new Error('Ce fichier n’est pas une sauvegarde ibis');
  let txt=fs.readFileSync(path.join(tmp,'db.json'),'utf8');
  const jb=s=>s.replace(/\\/g,'\\\\'),fw=s=>s.replace(/\\/g,'/');   // chemins des pochettes/sons : on remplace l'ancien dossier de données par le nouveau
  if(mf.ud&&mf.ud!==UD())txt=txt.split(jb(mf.ud)).join(jb(UD())).split(fw(mf.ud)).join(fw(UD()));
  const nd=JSON.parse(txt);if(!Array.isArray(nd.games))throw new Error('Sauvegarde illisible');
  const cur=load();fs.mkdirSync(path.join(UD(),'backups'),{recursive:true});
  fs.writeFileSync(path.join(UD(),'backups','avant-restauration-'+Date.now()+'.json'),JSON.stringify(cur));
  nd.cfg={...nd.cfg};
  for(const k of['token','user','pin'])if(cur.cfg[k]!==undefined)nd.cfg[k]=cur.cfg[k];else delete nd.cfg[k];
  for(const k of['sgdb','rawg'])if(nd.cfg[k]===undefined&&cur.cfg[k]!==undefined)nd.cfg[k]=cur.cfg[k];
  for(const x of DATA_DIRS)if(fs.existsSync(path.join(tmp,x)))fs.cpSync(path.join(tmp,x),path.join(UD(),x),{recursive:true,force:true});
  save({...D,...nd});rmrf(tmp);return{ok:true}
}catch(x){return err(x)}});
// Mise à jour depuis un .zip (mode développement) avec copie de la version précédente
const APPFILES=['main.js','preload.js','media.ps1','package.json','CHANGELOG.md','README.md','renderer','server','build'];
const cpApp=(from,to)=>{for(const x of APPFILES){const s=path.join(from,x);if(fs.existsSync(s))fs.cpSync(s,path.join(to,x),{recursive:true,force:true,filter:p=>!/data\.json$/.test(p)&&!/node_modules/.test(p)})}};
const findRoot=t=>{const ok=d=>fs.existsSync(path.join(d,'main.js'))&&fs.existsSync(path.join(d,'package.json'));if(ok(t))return t;for(const n of fs.readdirSync(t)){const d=path.join(t,n);if(fs.statSync(d).isDirectory()&&ok(d))return d}return null};
const pj=d=>JSON.parse(fs.readFileSync(path.join(d,'package.json'),'utf8')),dep=p=>JSON.stringify([p.dependencies,p.devDependencies]);
function snap(){const base=path.join(UD(),'rollback'),d=path.join(base,`${pj(__dirname).version}-${Date.now()}`);fs.mkdirSync(d,{recursive:true});cpApp(__dirname,d);
  const L=fs.readdirSync(base).sort();while(L.length>5)rmrf(path.join(base,L.shift()))}
ipcMain.handle('updInspect',async()=>{try{
  if(app.isPackaged)throw new Error('Disponible uniquement en mode développement (npm start)');
  const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'Mise à jour ibis',extensions:['zip']}]});if(r.canceled)return{canceled:true};
  const tmp=path.join(os.tmpdir(),'ibis-up-'+Date.now());fs.mkdirSync(tmp,{recursive:true});await run(TAR,['-x','-f',r.filePaths[0],'-C',tmp]);
  const root=findRoot(tmp);if(!root||!fs.existsSync(path.join(root,'renderer','app.js')))throw new Error('Ce zip ne ressemble pas à une version d’ibis');
  const np=pj(root),op=pj(__dirname);let notes='';try{notes=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8').split('\n').slice(0,22).join('\n')}catch{}
  return{tmp,root,from:op.version,to:np.version,notes,depsChanged:dep(np)!==dep(op)}
}catch(x){return err(x)}});
ipcMain.handle('updApply',(e,tmp,root)=>{try{
  if(!tmp||!root||!root.startsWith(os.tmpdir()))throw new Error('Mise à jour invalide');
  const dc=dep(pj(root))!==dep(pj(__dirname));snap();cpApp(root,__dirname);rmrf(tmp);return{depsChanged:dc}
}catch(x){return err(x)}});
ipcMain.handle('rollbacks',()=>{try{return fs.readdirSync(path.join(UD(),'rollback')).sort().reverse().map(n=>({name:n,ver:n.split('-')[0],ts:+n.split('-')[1]||0}))}catch{return[]}});
ipcMain.handle('rollback',(e,name)=>{try{const s=path.join(UD(),'rollback',path.basename(name));if(!fs.existsSync(path.join(s,'main.js')))throw new Error('Version introuvable');snap();cpApp(s,__dirname);return{ok:true}}catch(x){return err(x)}});
ipcMain.on('relaunch',()=>{app.relaunch();app.exit(0)});

// ---------- Remote Play (partage d'écran + contrôle clavier/souris) ----------
let rpChosen=null,inj=null;
ipcMain.handle('rpSources',async()=>(await desktopCapturer.getSources({types:['screen','window'],thumbnailSize:{width:320,height:180},fetchWindowIcons:false})).map(s=>({id:s.id,name:s.name,thumb:s.thumbnail.toDataURL()})));
ipcMain.handle('rpPick',(e,id)=>{rpChosen=id});
function injStart(){if(inj)return;const f=path.join(UD(),'inject.ps1');fs.writeFileSync(f,fs.readFileSync(path.join(__dirname,'build','inject.ps1')));
  inj=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',f],{windowsHide:true,stdio:['pipe','ignore','ignore']});inj.on('exit',()=>{inj=null});inj.on('error',()=>{inj=null})}
function injStop(){try{inj?.stdin.end();inj?.kill()}catch{}inj=null}
ipcMain.on('rpinjstart',()=>{try{injStart()}catch{}});
ipcMain.on('rpinjstop',injStop);
ipcMain.on('rpinj',(e,l)=>{if(typeof l!=='string'||!/^[KM][ \d-]+$/.test(l))return;try{injStart();inj.stdin.write(l+'\n')}catch{}});
app.on('will-quit',injStop);

// ---------- Autres launchers : détection et lancement (Epic, GOG, Xbox / Game Pass, EA, Ubisoft, Battle.net) ----------
const psEnc=c=>Buffer.from('$ProgressPreference=\'SilentlyContinue\';[Console]::OutputEncoding=[Text.Encoding]::UTF8;'+c,'utf16le').toString('base64');
const psT=(c,ms=45000)=>new Promise(r=>execFile('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',psEnc(c)],{windowsHide:true,maxBuffer:2e7,timeout:ms},(e,o)=>r(e?'':String(o))));
ipcMain.handle('launchers',async()=>{try{return await LA.scan({ps:psT})}catch(x){return err(x)}});
const fire=(cmd,args,o)=>{const p=spawn(cmd,args,{detached:true,stdio:'ignore',...o});p.on('error',()=>{});p.unref()};
// Lance le jeu par le moyen le plus fiable pour son launcher : lien du launcher, application Xbox, ou exécutable direct
function launchExt(g){try{
  if(g.uri){if(!LA.URI_OK.test(g.uri))return{error:'Lien de lancement invalide'};shell.openExternal(g.uri).catch(()=>{});return{}}
  if(g.aumid){if(!LA.AUMID_OK.test(g.aumid))return{error:'Identifiant Xbox invalide'};fire('explorer.exe',['shell:AppsFolder\\'+g.aumid]);return{}}
  if(g.path&&fs.existsSync(g.path)){fire(g.path,[],{cwd:path.dirname(g.path)});return{}}
  return{error:'Jeu introuvable : est-il toujours installé ?'}
}catch(x){return err(x)}}
// Le launcher démarre le jeu à sa façon : on suit donc les processus lancés depuis le dossier d'installation du jeu
const psq=s=>"'"+String(s).replace(/'/g,"''")+"'";
let wd=null;
function stopWatch(){try{wd?.p.kill()}catch{}wd=null}
function watchDir(g){stopWatch();if(!safeDir(g.dir))return;
  const script=`$d=(${psq(safeDir(g.dir))}).TrimEnd('\\')+'\\';while($true){$n=@(Get-Process -ErrorAction SilentlyContinue|Where-Object{$_.Path -and $_.Path.StartsWith($d,[StringComparison]::OrdinalIgnoreCase)}).Count;[Console]::Out.WriteLine($n);Start-Sleep 4}`;
  const w={g,t:Date.now(),t0:0,zero:0,p:spawn('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',psEnc(script)],{windowsHide:true,stdio:['ignore','pipe','ignore']})};
  let buf='';w.p.stdout.setEncoding('utf8');w.p.on('error',()=>{});
  w.p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const n=parseInt(buf.slice(0,i),10);buf=buf.slice(i+1);if(wd===w&&!isNaN(n))tick(w,n)}});
  wd=w}
function tick(w,n){
  if(n>0){if(!w.t0)w.t0=Date.now();w.zero=0;return}
  if(w.t0){if(++w.zero>=2){const ms=Math.max(0,Date.now()-w.t0-8000);stopWatch();ended(w.g.id,ms)}}   // 2 relevés vides d'affilée = jeu fermé
  else if(Date.now()-w.t>24e4){stopWatch();gmEnd();win.webContents.send('ended',{id:w.g.id,ms:0})}  // le jeu ne s'est jamais lancé : on rend la main
}
// Ctrl+Alt+Q : ferme les processus du jeu lancé par un autre launcher
function killWatched(){if(!safeDir(wd?.g.dir))return;ps(`$d=(${psq(safeDir(wd.g.dir))}).TrimEnd('\\')+'\\';Get-Process|Where-Object{$_.Path -and $_.Path.StartsWith($d,[StringComparison]::OrdinalIgnoreCase)}|Stop-Process -Force`)}
app.on('will-quit',stopWatch);

// ---------- Mise à jour automatique (version installée avec l'installeur, via les « releases » GitHub) ----------
let AU={packaged:app.isPackaged,state:'idle',ver:'',pct:0,err:'',checked:0},au=null,auChk=()=>{};
const auSend=p=>{AU={...AU,...p};try{win?.webContents.send('au',AU)}catch{}};
function auInit(){
  if(!app.isPackaged||au)return;
  try{au=require('electron-updater').autoUpdater}catch{return}
  au.autoDownload=true;au.autoInstallOnAppQuit=true;au.allowPrerelease=false;au.logger=null;
  au.on('checking-for-update',()=>auSend({state:'checking',err:''}));
  au.on('update-available',i=>auSend({state:'downloading',ver:i.version,pct:0}));
  au.on('update-not-available',()=>auSend({state:'uptodate',checked:Date.now()}));
  au.on('download-progress',p=>auSend({state:'downloading',pct:Math.round(p.percent||0)}));
  au.on('update-downloaded',i=>{auSend({state:'ready',ver:i.version,pct:100});try{new Notification({title:'ibis',body:`La version ${i.version} est prête : elle s’installera à la fermeture d’ibis.`}).show()}catch{}});
  au.on('error',e=>auSend({state:'error',err:String(e?.message||e).split('\n')[0].slice(0,160)}));
  auChk=()=>{if(AU.state==='downloading'||AU.state==='ready')return;au.checkForUpdates().catch(()=>{})};
  setTimeout(auChk,8000);setInterval(auChk,4*36e5)}   // au démarrage, puis toutes les 4 h
app.whenReady().then(()=>setTimeout(auInit,3000));
ipcMain.handle('auState',()=>AU);
ipcMain.handle('auCheck',()=>{auChk()});
ipcMain.handle('auInstall',()=>{if(au&&AU.state==='ready'){stopWatch();au.quitAndInstall(true,true)}});   // silencieux, puis ibis se relance

// ---------- Journal de diagnostic ----------
function logLine(s){try{const f=path.join(app.getPath('userData'),'ibis.log');fs.mkdirSync(path.dirname(f),{recursive:true});
  if(fs.existsSync(f)&&fs.statSync(f).size>5e5)fs.writeFileSync(f,fs.readFileSync(f,'utf8').slice(-2e5));fs.appendFileSync(f,new Date().toISOString()+' '+s+'\n')}catch{}}
process.on('uncaughtException',e=>logLine('UNCAUGHT '+(e&&e.stack||e)));
process.on('unhandledRejection',e=>logLine('REJECT '+(e&&e.stack||e)));
ipcMain.on('log',(e,s)=>logLine('R '+String(s).slice(0,400)));
ipcMain.handle('diag',()=>{let db={};try{db=load()}catch{}const c=db.cfg||{};let L='(vide)';try{L=fs.readFileSync(path.join(app.getPath('userData'),'ibis.log'),'utf8').split('\n').slice(-60).join('\n')}catch{}
  const t=[`ibis ${app.getVersion()} · Electron ${process.versions.electron} · Chrome ${process.versions.chrome} · Node ${process.versions.node}`,
    `Windows ${os.release()} · ${os.arch()} · RAM libre ${(os.freemem()/2**30).toFixed(1)}/${(os.totalmem()/2**30).toFixed(1)} Go`,
    `Jeux ${db.games?.length||0} · collections ${db.cols?.length||0}`,
    'Réglages : '+JSON.stringify({theme:c.theme,bgmode:c.bgmode,music:c.music,media:c.media,gm:c.gm,console:c.console,osk:c.osk,pin:!!c.pin,server:!!c.server,sgdb:!!c.sgdb,rawg:!!c.rawg}),
    '--- journal ---',L].join('\n');clipboard.writeText(t);return t.length});

// ---------- Manette virtuelle (Remote Play) : ViGEmBus + Nefarius.ViGEm.Client ----------
let padp=null;
const padDir=()=>path.join(app.getPath('userData'),'vigem');
function psFile(name,args){const f=path.join(app.getPath('userData'),name);fs.writeFileSync(f,fs.readFileSync(path.join(__dirname,'build',name)));return spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',f,...args],{windowsHide:true,stdio:['pipe','pipe','pipe']})}
function padStart(){if(padp)return;try{padp=psFile('gamepad.ps1',['-Dir',padDir()]);padp.stdout.setEncoding('utf8');
  padp.stdout.on('data',s=>{logLine('PAD '+s.trim().slice(0,200));if(/ERREUR/.test(s))win?.webContents.send('padmsg','Manette virtuelle : '+s.trim().replace(/^ERREUR\s*/,''))});
  padp.stderr.on('data',s=>logLine('PADERR '+String(s).slice(0,300)));padp.on('exit',()=>{padp=null});padp.on('error',()=>{padp=null})}catch(x){logLine('PADSTART '+x);padp=null}}
function padStop(){try{padp?.stdin.end();padp?.kill()}catch{}padp=null}
ipcMain.on('padstart',padStart);ipcMain.on('padstop',padStop);
ipcMain.on('padinj',(e,l)=>{if(typeof l!=='string'||!/^P( -?\d+){7}$/.test(l))return;try{padStart();padp.stdin.write(l+'\n')}catch{}});
app.on('will-quit',padStop);
ipcMain.handle('padStatus',async()=>{const drv=(await ps("if(Get-Service ViGEmBus -ErrorAction SilentlyContinue){'1'}else{'0'}")).trim()==='1';
  return{drv,dll:fs.existsSync(path.join(padDir(),'Nefarius.ViGEm.Client.dll'))}});
ipcMain.handle('padInstall',()=>new Promise(res=>{try{const p=psFile('padinstall.ps1',['-Dir',padDir()]);let o='';p.stdout.on('data',s=>o+=s);p.on('exit',()=>{logLine('PADINSTALL '+o.trim().slice(0,200));res(/OK/.test(o)?{ok:true}:{error:o.trim().replace(/^ERREUR\s*/,'')||'échec'})});p.on('error',x=>res({error:String(x.message||x)}))}catch(x){res({error:String(x.message||x)})}}));

// ---------- Pochette de secours : quand Windows ne fournit pas d'image, on la cherche (iTunes puis Deezer) ----------
const covCache=new Map();
ipcMain.handle('coverFind',async(e,title,artist)=>{try{const t=String(title||'').slice(0,120),a=String(artist||'').slice(0,120);if(!t)return null;
  const k=(a+'|'+t).toLowerCase();if(covCache.has(k))return covCache.get(k);
  const q=encodeURIComponent((a+' '+t).trim());let u=null;
  try{const r=await(await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=1&term='+q,{signal:AbortSignal.timeout(6000)})).json();u=(r.results?.[0]?.artworkUrl100||'').replace(/\/\d+x\d+bb\./,'/600x600bb.')||null}catch{}
  if(!u)try{const r=await(await fetch('https://api.deezer.com/search?limit=1&q='+q,{signal:AbortSignal.timeout(6000)})).json();u=r.data?.[0]?.album?.cover_big||null}catch{}
  if(u&&!/^https:\/\//.test(u))u=null;covCache.set(k,u);return u}catch{return null}});

// ---------- Serveur d'amis lancé depuis ibis (plus besoin de « npm run server ») ----------
let SRV=null,SRVPORT=8787;const SRVLOG=[];
const srvLog=t=>{String(t).split(/\r?\n/).filter(Boolean).forEach(l=>SRVLOG.push(l.slice(0,300)));SRVLOG.splice(0,Math.max(0,SRVLOG.length-80))};
const srvFile=()=>path.join(__dirname,'server','server.js').replace('app.asar'+path.sep,'app.asar.unpacked'+path.sep);
const lanIps=()=>{const o=[];for(const l of Object.values(os.networkInterfaces()))for(const a of l||[])if(a.family==='IPv4'&&!a.internal)o.push(a.address);return o};
let TUN=null,TURL='',TBUSY='',TERR='';
const tunBin=()=>path.join(app.getPath('userData'),'bin','cloudflared.exe');
const tunStop=()=>{const p=TUN;TUN=null;TURL='';TBUSY='';if(p){try{p.kill()}catch{}srvLog('Partage Internet arrêté')}};
async function tunGet(){const f=tunBin();if(fs.existsSync(f)&&fs.statSync(f).size>10e6)return f;
  TBUSY='Téléchargement de cloudflared (une seule fois)…';fs.mkdirSync(path.dirname(f),{recursive:true});
  const r=await fetch('https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe',{redirect:'follow'});if(!r.ok)throw new Error('Téléchargement impossible (HTTP '+r.status+')');
  const b=Buffer.from(await r.arrayBuffer());if(b.length<10e6)throw new Error('Fichier téléchargé incomplet');fs.writeFileSync(f+'.part',b);fs.renameSync(f+'.part',f);return f}
async function tunStart(){if(TUN||TBUSY)return;TERR='';
  try{if(process.platform!=='win32')throw new Error('Le partage Internet automatique est prévu pour Windows');if(!SRV)throw new Error('Démarre d’abord le serveur');
    const f=await tunGet();TBUSY='Ouverture du tunnel…';
    const p=spawn(f,['tunnel','--url','http://127.0.0.1:'+SRVPORT,'--no-autoupdate'],{windowsHide:true,stdio:['ignore','pipe','pipe']});TUN=p;
    const on=d=>{const t=String(d);const m=t.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);if(m&&!TURL){TURL=m[0].replace('https://','wss://');TBUSY='';srvLog('Partage Internet : '+TURL)}if(/ERR|error/i.test(t))srvLog('[tunnel] '+t.trim().slice(0,200))};
    p.stdout.on('data',on);p.stderr.on('data',on);
    p.on('error',er=>{TERR=er.message;if(TUN===p){TUN=null;TURL='';TBUSY=''}});p.on('exit',c=>{if(TUN===p){TUN=null;TURL='';TBUSY='';if(c)TERR='Le tunnel s’est arrêté (code '+c+')'}});
    setTimeout(()=>{if(TUN===p&&!TURL){TBUSY='';TERR='Pas de réponse de Cloudflare (vérifie ta connexion)';tunStop()}},45000)
  }catch(er){TERR=er.message;TBUSY='';TUN=null}}
const srvState=()=>({on:!!SRV,port:SRVPORT,exists:fs.existsSync(srvFile()),log:SRVLOG.slice(-14),ips:lanIps(),tun:{on:!!TURL,url:TURL,busy:TBUSY,err:TERR}});
ipcMain.handle('tunStart',()=>{tunStart();return srvState()});ipcMain.handle('tunStop',()=>{tunStop();return srvState()});
ipcMain.handle('srvStatus',()=>srvState());
ipcMain.handle('srvStart',(e,port)=>{try{if(SRV)return srvState();const f=srvFile();if(!fs.existsSync(f)){srvLog('Fichier introuvable : '+f);return srvState()}
  SRVPORT=Math.max(1024,Math.min(65535,parseInt(port)||8787));const dir=path.join(app.getPath('userData'),'server');fs.mkdirSync(dir,{recursive:true});
  const p=spawn(process.execPath,[f],{cwd:dir,windowsHide:true,env:{...process.env,ELECTRON_RUN_AS_NODE:'1',PORT:String(SRVPORT)},stdio:['ignore','pipe','pipe']});SRV=p;srvLog('Démarrage du serveur (port '+SRVPORT+')…');
  p.stdout.on('data',d=>srvLog(d));p.stderr.on('data',d=>srvLog(d));
  p.on('error',er=>{srvLog('Erreur : '+er.message);if(SRV===p)SRV=null});p.on('exit',c=>{srvLog('Serveur arrêté (code '+c+')');if(SRV===p){SRV=null;tunStop()}});
  return srvState()}catch(er){srvLog('Erreur : '+er.message);SRV=null;return srvState()}});
ipcMain.handle('srvStop',async()=>{tunStop();const p=SRV;if(p){SRV=null;try{p.kill()}catch{}srvLog('Serveur arrêté')}return srvState()});
app.on('will-quit',()=>{try{SRV?.kill()}catch{}try{TUN?.kill()}catch{}});

// ---------- Musique liée au jeu : extraits officiels (BO) via iTunes puis Deezer ----------
const ostCache=new Map();
ipcMain.handle('ostFind',async(e,name)=>{try{const n=clean(String(name||'').slice(0,100)).replace(/\s*[\[(].*?[\])]/g,'').trim();if(!n)return[];
  const k=nz(n);if(ostCache.has(k))return ostCache.get(k);const out=[],seen=new Set();
  const ok=(t,c,a)=>sim(n,c)>=.6||sim(n,t)>=.6||(nz(c+' '+t+' '+a).includes(nz(n))&&nz(n).length>3);
  const add=(t,a,u,c)=>{if(!u||!/^https:\/\//.test(u)||seen.has(u)||!t)return;seen.add(u);out.push({t:String(t).slice(0,80),a:String(a||'').slice(0,60),url:u})};
  for(const q of [n+' original soundtrack',n+' OST',n]){if(out.length>=8)break;
    try{const r=await(await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=25&term='+encodeURIComponent(q),{signal:AbortSignal.timeout(7000)})).json();
      for(const x of r.results||[])if(ok(x.trackName||'',x.collectionName||'',x.artistName||'')&&/soundtrack|ost|score|game|music|theme/i.test((x.collectionName||'')+' '+(x.primaryGenreName||'')+' '+(x.trackName||'')))add(x.trackName,x.artistName,x.previewUrl)}catch{}}
  if(out.length<3)for(const q of [n+' soundtrack',n+' ost']){
    try{const r=await(await fetch('https://api.deezer.com/search?limit=25&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(7000)})).json();
      for(const x of r.data||[])if(ok(x.title||'',x.album?.title||'',x.artist?.name||''))add(x.title,x.artist?.name,x.preview)}catch{}}
  const res=out.slice(0,10);ostCache.set(k,res);return res}catch{return[]}});

// ---------- Lien de bannière : transforme un lien de PAGE (Klipy, Tenor, Giphy…) en lien direct vers le GIF / la vidéo ----------
ipcMain.handle('resolveMedia',async(e,raw)=>{try{
  const u=new URL(String(raw).trim());if(!/^https?:$/.test(u.protocol))throw new Error('Adresse invalide');
  if(/^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[?::1)/i.test(u.hostname))throw new Error('Adresse non autorisée');
  if(/\.(gif|webp|png|jpe?g|avif|mp4|webm)$/i.test(u.pathname))return{url:u.href,video:/\.(mp4|webm)$/i.test(u.pathname)};
  const r=await fetch(u.href,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',Accept:'text/html,image/*,video/*,*/*'},redirect:'follow',signal:AbortSignal.timeout(9000)});
  const ct=r.headers.get('content-type')||'';
  if(/^image\//.test(ct))return{url:r.url,video:false};if(/^video\//.test(ct))return{url:r.url,video:true};
  const h=(await r.text()).slice(0,800000).replace(/\\u002F/gi,'/').replace(/\\\//g,'/').replace(/&amp;/g,'&');
  const meta=(...names)=>{for(const n of names){const m=h.match(new RegExp('<meta[^>]+(?:property|name)=["\']'+n+'["\'][^>]*content=["\']([^"\']+)["\']','i'))||h.match(new RegExp('<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\']'+n+'["\']','i'));if(m)return m[1]}return null};
  const abs=s=>{try{return s?new URL(s,u.href).href:null}catch{return null}};
  const cand=[abs(meta('og:image','og:image:secure_url','twitter:image')),abs(meta('og:video','og:video:secure_url','twitter:player:stream'))].filter(Boolean);
  const gif=cand.find(x=>/\.(gif|webp)(\?|#|$)/i.test(x));if(gif)return{url:gif,video:false};
  const f=h.match(/https?:\/\/[^"'\s<>\\]+\.(?:gif|mp4|webm)(?:\?[^"'\s<>\\]*)?/i);if(f)return{url:f[0],video:/\.(mp4|webm)/i.test(f[0])};
  const mp4=cand.find(x=>/\.(mp4|webm)(\?|#|$)/i.test(x));if(mp4)return{url:mp4,video:true};
  if(cand[0])return{url:cand[0],video:false};
  throw new Error('Aucune image animée trouvée sur cette page')
}catch(x){return{error:String(x.message||x)}}});

/* ---------- Recomps : installation depuis les dépôts GitHub officiels (aucun fichier de jeu fourni) ---------- */
const RC_API=process.env.RC_API||'https://api.github.com';
const RC_SEEDS=[
  {repo:'Zelda64Recomp/Zelda64Recomp',name:'The Legend of Zelda: Majora’s Mask',game:'Nintendo 64'},
  {repo:'sonicnext-dev/UnleashedRecomp',name:'Sonic Unleashed',game:'Xbox 360'}];
const rcDir=()=>path.join(UD(),'recomps'),rcSafe=r=>String(r).replace(/[^\w.\-]/g,'_');
const rcHead=t=>({'User-Agent':'ibis-launcher','Accept':'application/vnd.github+json',...(t?{Authorization:'Bearer '+t}:{})});
async function rcGet(u,t){const r=await fetch(u,{headers:rcHead(t)});if(r.status===403||r.status===429)throw new Error('Limite GitHub atteinte : ajoute un jeton GitHub (Recomps > ⚙) ou réessaie plus tard');if(!r.ok)throw new Error('GitHub a répondu '+r.status);return r.json()}
const rcRepoOk=r=>/^[\w.\-]{1,100}\/[\w.\-]{1,100}$/.test(String(r))&&!/^\.+\/|\/\.+$/.test(String(r));
const rcItem=(x,official)=>({repo:x.full_name,name:x.name,desc:x.description||'',stars:x.stargazers_count||0,url:x.html_url,updated:x.pushed_at,official:!!official,topics:x.topics||[],avatar:x.owner?.avatar_url||''});
function rcPick(assets){ // choisit le fichier Windows 64 bits le plus adapté (zip de préférence)
  let best=null,bs=-1;
  for(const a of assets||[]){const n=String(a.name).toLowerCase();
    if(!/\.(zip|exe)$/.test(n))continue;
    if(/debug|symbol|\.pdb|source|src\b|linux|macos|\bmac\b|osx|android|arm64|aarch64|appimage|flatpak|\.deb|\.rpm|steamdeck|switch|x86[-_.]?32|win32|\.sha|\.sig|\.asc|\.blockmap/.test(n))continue;
    let s=0;if(n.endsWith('.zip'))s+=3;if(/win|windows/.test(n))s+=3;if(/x64|x86[-_]?64|amd64|win64/.test(n))s+=2;
    if(n.endsWith('.exe')){if(/setup|install|installer/.test(n))s-=20;else s-=1}
    if(!/win/.test(n)&&!/x64|amd64/.test(n)&&n.endsWith('.exe'))s-=1;
    if(s>bs){bs=s;best=a}}
  return bs>=0?best:null}
function rcFiles(d,depth=3,out=[]){if(depth<0)return out;let l=[];try{l=fs.readdirSync(d,{withFileTypes:true})}catch{return out}
  for(const e of l){const p=path.join(d,e.name);if(e.isDirectory())rcFiles(p,depth-1,out);else out.push(p)}return out}
function rcFindExe(dir,repo){const all=rcFiles(dir),json=all.find(f=>/recomplauncher\.json$/i.test(f));let args='';
  if(json){try{const j=JSON.parse(fs.readFileSync(json,'utf8'));const base=path.dirname(json);args=String(j.start?.args||'');
    for(const p of [].concat(j.start?.program||[])){const f=path.resolve(base,String(p).replace(/^\.\//,''));if(f.startsWith(path.resolve(dir))&&fs.existsSync(f))return{exe:f,args}}}catch{}}
  const ex=all.filter(f=>/\.exe$/i.test(f)&&!/unins|crashpad|crashhandler|vc_?redist|vcredist|dxsetup|dotnet|updater|helper|setup|installer/i.test(path.basename(f)));
  const nm=rcSafe(repo.split('/')[1]).toLowerCase().replace(/recomp(iled)?|port/g,'');
  ex.sort((a,b)=>{const sa=(path.basename(a).toLowerCase().includes(nm)?1e12:0)+fs.statSync(a).size,sb=(path.basename(b).toLowerCase().includes(nm)?1e12:0)+fs.statSync(b).size;return sb-sa});
  return ex.length?{exe:ex[0],args}:null}
async function rcDownload(url,dest,onP){
  const u=new URL(url);if(u.protocol!=='https:'||!/(^|\.)(github\.com|githubusercontent\.com)$/.test(u.hostname)){if(!process.env.RC_API)throw new Error('Source de téléchargement refusée')}
  const r=await fetch(url,{headers:{'User-Agent':'ibis-launcher'},redirect:'follow'});if(!r.ok||!r.body)throw new Error('Téléchargement impossible ('+r.status+')');
  const tot=+r.headers.get('content-length')||0;let got=0,last=0;const ws=fs.createWriteStream(dest),h=require('crypto').createHash('sha256');
  const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;h.update(value);got+=value.length;if(!ws.write(value))await new Promise(k=>ws.once('drain',k));
    if(onP&&Date.now()-last>250){last=Date.now();onP(tot?got/tot:0)}}
  await new Promise(k=>ws.end(k));return h.digest('hex')}
async function rcUnzip(zip,dest){fs.mkdirSync(dest,{recursive:true});
  if(process.platform==='win32'){const q=s=>"'"+String(s).replace(/'/g,"''")+"'";await new Promise((ok,ko)=>execFile('powershell.exe',['-NoProfile','-NonInteractive','-Command',`Expand-Archive -LiteralPath ${q(zip)} -DestinationPath ${q(dest)} -Force`],{windowsHide:true,timeout:6e5},e=>e?ko(new Error('Extraction impossible : '+e.message)):ok()))}
  else await new Promise((ok,ko)=>execFile('unzip',['-qo',zip,'-d',dest],e=>e?ko(new Error('Extraction impossible')):ok()))}
function rcBackup(dir,repo){try{const b=path.join(rcDir(),'_sauvegardes',rcSafe(repo),String(Date.now()));let n=0;
  for(const f of rcFiles(dir,4)){const rel=path.relative(dir,f);if(/\.(json|ini|toml|cfg|conf|sav|srm|dat)$/i.test(f)||/(^|[\\/])saves?[\\/]/i.test(rel)){if(fs.statSync(f).size>5e6)continue;const t=path.join(b,rel);fs.mkdirSync(path.dirname(t),{recursive:true});fs.copyFileSync(f,t);n++}}return n}catch{return 0}}
async function rcInstall(repo,tok,send){
  if(!rcRepoOk(repo))throw new Error('Dépôt invalide');
  const P=(phase,pct=0)=>send?.({repo,phase,pct});P('Recherche de la dernière version…');
  const rel=await rcGet(`${RC_API}/repos/${repo}/releases/latest`,tok),a=rcPick(rel.assets);
  if(!a)throw new Error('Aucun fichier Windows 64 bits trouvé dans la release '+rel.tag_name+'. Ouvre la page du projet.');
  const dir=path.join(rcDir(),rcSafe(repo)),upd=fs.existsSync(dir);let saved=0;if(upd)saved=rcBackup(dir,repo);
  fs.mkdirSync(dir,{recursive:true});const tmp=path.join(dir,'.dl-'+a.name);
  P('Téléchargement de '+a.name+'…');const sum=await rcDownload(a.browser_download_url,tmp,p=>P('Téléchargement de '+a.name+'…',p));
  const want=String(a.digest||'').replace(/^sha256:/,'').toLowerCase();
  if(want&&want!==sum){try{fs.unlinkSync(tmp)}catch{}throw new Error('Somme de contrôle incorrecte : fichier rejeté')}
  P(want?'Somme de contrôle vérifiée ✔ — installation…':'Installation…',1);
  let found;if(/\.zip$/i.test(a.name)){await rcUnzip(tmp,dir);try{fs.unlinkSync(tmp)}catch{}found=rcFindExe(dir,repo)}
  else{const ex=path.join(dir,a.name);fs.renameSync(tmp,ex);found={exe:ex,args:''}}
  if(!found)throw new Error('Aucun exécutable trouvé dans l’archive');
  const meta={repo,tag:rel.tag_name,asset:a.name,exe:found.exe,args:found.args,date:Date.now(),sha256:sum,verified:!!want};
  fs.writeFileSync(path.join(dir,'ibis-recomp.json'),JSON.stringify(meta));return{...meta,dir,updated:upd,saved,page:rel.html_url}}
ipcMain.handle('rcList',async(e,tok,force)=>{try{
  const cf=path.join(UD(),'recomp-cache.json');let c=null;try{c=JSON.parse(fs.readFileSync(cf,'utf8'))}catch{}
  if(!force&&c&&Date.now()-c.t<216e5)return c;
  const seen=new Map();for(const s of RC_SEEDS){try{const x=await rcGet(`${RC_API}/repos/${s.repo}`,tok);seen.set(x.full_name.toLowerCase(),{...rcItem(x,true),title:s.name,game:s.game})}catch(x){if(/Limite/.test(x.message))throw x}}
  for(const t of['recomp','static-recompilation']){try{const r=await rcGet(`${RC_API}/search/repositories?q=topic:${t}+archived:false&sort=stars&per_page=50`,tok);
    for(const x of r.items||[]){const k=x.full_name.toLowerCase();if(!seen.has(k)&&!x.fork)seen.set(k,rcItem(x,false))}}catch(x){if(/Limite/.test(x.message)&&!seen.size)throw x}}
  const items=[...seen.values()];if(!items.length)throw new Error('Aucun résultat');
  c={t:Date.now(),items};fs.writeFileSync(cf,JSON.stringify(c));return c}catch(x){const cf=path.join(UD(),'recomp-cache.json');try{const c=JSON.parse(fs.readFileSync(cf,'utf8'));return{...c,stale:String(x.message)}}catch{}return err(x)}});
ipcMain.handle('rcInstall',async(e,repo,tok)=>{try{return await rcInstall(repo,tok,o=>win?.webContents.send('rcprog',o))}catch(x){return err(x)}});
ipcMain.handle('rcCheck',async(e,list,tok)=>{const out=[];for(const g of(list||[]).slice(0,30)){try{if(!rcRepoOk(g.repo))continue;const r=await rcGet(`${RC_API}/repos/${g.repo}/releases/latest`,tok);out.push({repo:g.repo,latest:r.tag_name,newer:r.tag_name!==g.tag})}catch(x){if(/Limite/.test(x.message))break}}return out});
ipcMain.handle('rcRemove',(e,repo)=>{try{if(!rcRepoOk(repo))return{error:'Dépôt invalide'};const d=path.join(rcDir(),rcSafe(repo));if(path.dirname(d)!==rcDir())return{error:'Chemin refusé'};rmrf(d);return{ok:1}}catch(x){return err(x)}});
ipcMain.handle('rcOpen',(e,repo)=>{if(rcRepoOk(repo))shell.openExternal('https://github.com/'+repo)});
ipcMain.handle('rcFolder',(e,repo)=>{const d=path.join(rcDir(),rcSafe(repo));if(fs.existsSync(d))shell.openPath(d)});
// Affiches des recomps : SteamGridDB si une clé est fournie, sinon Wikipédia (jaquette de l'article du jeu), sans clé ni compte
async function rcDl(u){const d=path.join(app.getPath('userData'),'art');fs.mkdirSync(d,{recursive:true});const ext=(path.extname(new URL(u).pathname)||'.jpg').toLowerCase();
  const f=path.join(d,'rc-'+require('crypto').createHash('md5').update(u).digest('hex')+ext);
  if(!fs.existsSync(f)){const r=await fetch(u,{headers:{'User-Agent':'ibis-launcher/1.0 (https://github.com/ZanoxZ/ibis-repo)'}});if(!r.ok)throw new Error('img '+r.status);fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()))}return f}
async function rcWiki(title){const q=clean(title);if(!q)return null;
  const u='https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(q+' video game')+'&gsrlimit=5&prop=pageimages&piprop=thumbnail&pithumbsize=600&format=json';
  const r=await fetch(u,{headers:{'User-Agent':'ibis-launcher/1.0 (https://github.com/ZanoxZ/ibis-repo)'}});if(!r.ok)throw new Error('wiki '+r.status);
  const pg=Object.values((await r.json()).query?.pages||{}).sort((a,b)=>a.index-b.index);
  for(const p of pg){const t=p.thumbnail?.source;if(!t||/\.svg/i.test(t))continue;if(sim(q,String(p.title).replace(/\(.*?\)/g,''))>=.45)return t}
  return null}
ipcMain.handle('rcArt',async(e,title,key)=>{try{
  if(key){try{const q=clean(title),s=(await sg(key,'/search/autocomplete/'+encodeURIComponent(q))).slice(0,6),mm=s.find(x=>sim(q,x.name)>=.6);if(mm){const a=await artFor(key,mm.id);if(a?.cover)return{cover:a.cover}}}catch(x){if(/40[13]/.test(x.message))key=''}}
  const w=await rcWiki(title);return w?{cover:await rcDl(w)}:null}catch(x){return err(x)}});

/* ---------- RetroAchievements (API web officielle, lecture seule : ibis affiche ta progression) ---------- */
const RA_API=process.env.RA_API||'https://retroachievements.org/API/';
const RA_OK=['GetUserProfile','GetUserRecentlyPlayedGames','GetUserRecentAchievements','GetGameInfoAndUserProgress','GetUserCompletionProgress','GetConsoleIDs','GetGameList','GetUserSummary'];
async function raGet(ep,params,key){if(!RA_OK.includes(ep))throw new Error('Appel refusé');if(!key)throw new Error('Clé API RetroAchievements manquante');
  const q=new URLSearchParams({...params,y:key});const r=await fetch(`${RA_API}API_${ep}.php?${q}`,{headers:{'User-Agent':'ibis-launcher/1.0','Accept':'application/json'}});
  if(r.status===401||r.status===403)throw new Error('Identifiants RetroAchievements refusés (vérifie ton pseudo et ta clé API)');if(r.status===429)throw new Error('Trop de requêtes, réessaie dans une minute');if(!r.ok)throw new Error('RetroAchievements a répondu '+r.status);
  const t=await r.text();try{return JSON.parse(t)}catch{throw new Error('Réponse illisible')}}
ipcMain.handle('raCall',async(e,ep,params,key)=>{try{const p={};for(const[k,v]of Object.entries(params||{}))p[String(k).slice(0,20)]=String(v).slice(0,80);return await raGet(ep,p,key)}catch(x){return err(x)}});
const raNorm=s=>String(s||'').toLowerCase().replace(/\s*[\(\[].*?[\)\]]/g,'').replace(/[^a-z0-9]/g,'');
const RA_ALIAS={'GameCube':['gamecube'],'Wii':['wii'],'DS':['nintendods'],'3DS':['nintendo3ds'],'PSP':['playstationportable'],'PS1':['playstation'],'PS2':['playstation2'],'GBA':['gameboyadvance'],'SNES':['snessuperfamicom','snes'],'N64':['nintendo64'],'NES':['nesfamicom','nes'],'Dreamcast':['dreamcast'],'Saturn':['segasaturn'],'Mega Drive':['megadrivegenesis'],'Game Boy':['gameboy']};
async function raConsoleId(con,key){const f=path.join(UD(),'ra-consoles.json');let L=null;try{const c=JSON.parse(fs.readFileSync(f,'utf8'));if(Date.now()-c.t<6048e5)L=c.l}catch{}
  if(!L){L=await raGet('GetConsoleIDs',{a:1,g:1},key);if(!Array.isArray(L))throw new Error('Liste des consoles illisible');fs.writeFileSync(f,JSON.stringify({t:Date.now(),l:L}))}
  const al=RA_ALIAS[con]||[raNorm(con)];const c=L.find(x=>al.includes(raNorm(x.Name||x.name)));return c?+(c.ID??c.id):null}
async function raGameList(id,key){const f=path.join(UD(),'ra-games-'+(+id)+'.json');try{const c=JSON.parse(fs.readFileSync(f,'utf8'));if(Date.now()-c.t<6048e5)return c.l}catch{}
  const L=await raGet('GetGameList',{i:id,f:1},key);if(!Array.isArray(L))throw new Error('Liste des jeux illisible');
  const l=L.filter(x=>!/^~/.test(x.Title)&&!/\[Subset/i.test(x.Title)).map(x=>({id:x.ID,t:x.Title,n:x.NumAchievements,p:x.Points,i:x.ImageIcon}));fs.writeFileSync(f,JSON.stringify({t:Date.now(),l}));return l}
ipcMain.handle('raFind',async(e,con,title,key)=>{try{const cid=await raConsoleId(con,key);if(cid==null)return{unsupported:true};
  const q=clean(String(title||'')),L=await raGameList(cid,key);
  const sc=L.map(x=>{const t=x.t.split(' | ')[0].replace(/\s*[\(\[].*?[\)\]]/g,'');return{...x,s:Math.max(sim(q,t),sim(q,x.t))}}).filter(x=>x.s>=.4).sort((a,b)=>b.s-a.s||b.n-a.n).slice(0,6);
  return{cands:sc.map(x=>({id:x.id,title:x.t,n:x.n,icon:x.i,s:+x.s.toFixed(2)}))}}catch(x){return err(x)}});
ipcMain.handle('raOpen',(e,id)=>{id=+id;if(id>0&&id<1e8)shell.openExternal('https://retroachievements.org/game/'+id)});

/* ---------- Émulation intégrée : le renderer lit les ROM via ibisrom://, jamais un chemin libre ---------- */
const EMU_EXT=new Set('nes,fds,unif,sfc,smc,fig,swc,gb,gbc,gba,n64,z64,v64,nds,bin,cue,iso,chd,pbp,img,md,gen,smd,zip,7z'.split(','));
const EMU_TOK=new Map();
app.whenReady().then(()=>{protocol.handle('ibisrom',async req=>{try{const u=new URL(req.url),tok=u.hostname,p=EMU_TOK.get(tok);if(!p||!fs.existsSync(p))return new Response('not found',{status:404});
  const h={};const rg=req.headers.get('range');if(rg)h.range=rg;const r=await net.fetch(require('url').pathToFileURL(p).toString(),{headers:h});
  const hd=new Headers(r.headers);hd.set('Access-Control-Allow-Origin','*');hd.set('Content-Type','application/octet-stream');return new Response(r.body,{status:r.status,headers:hd})}catch(x){return new Response(String(x.message),{status:500})}})});
ipcMain.handle('emuRom',(e,p)=>{try{p=String(p||'');const ext=path.extname(p).slice(1).toLowerCase();if(!EMU_EXT.has(ext))return{error:'Format non pris en charge par l’émulation intégrée (.'+ext+')'};
  if(!fs.existsSync(p)||!fs.statSync(p).isFile())return{error:'Fichier introuvable : '+p};
  const tok=require('crypto').randomBytes(12).toString('hex');EMU_TOK.set(tok,p);return{url:`ibisrom://${tok}/${encodeURIComponent(path.basename(p))}`,tok,name:path.basename(p)}}catch(x){return err(x)}});
ipcMain.handle('emuClose',(e,tok)=>{EMU_TOK.delete(String(tok))});
