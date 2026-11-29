const {app,BrowserWindow,ipcMain,dialog,shell,nativeImage,clipboard,globalShortcut,screen,desktopCapturer,Notification}=require('electron');
const fs=require('fs'),path=require('path'),{spawn,exec,execFile}=require('child_process'),os=require('os');
const dbFile=()=>path.join(app.getPath('userData'),'db.json');
const D={games:[],cols:[],emus:{},cfg:{},friends:[],profile:{name:'Joueur',emoji:'🎮',status:''}};
const load=()=>{try{return{...D,...JSON.parse(fs.readFileSync(dbFile(),'utf8'))}}catch{return structuredClone(D)}};
const save=d=>fs.writeFileSync(dbFile(),JSON.stringify(d));
let win;
// ibis ne doit pas apparaître comme un lecteur multimédia dans Windows (sinon sa propre musique se voit dans le lecteur)
app.commandLine.appendSwitch('disable-features','HardwareMediaKeyHandling,MediaSessionService');
app.setAppUserModelId('dev.ibis.launcher');
app.whenReady().then(()=>{
  try{const old=path.join(app.getPath('appData'),'glassbox','db.json');if(!fs.existsSync(dbFile())&&fs.existsSync(old)){fs.mkdirSync(path.dirname(dbFile()),{recursive:true});fs.copyFileSync(old,dbFile())}}catch{}
  const a=load().cfg.acrylic,ic=path.join(__dirname,'build','icon.ico');
  win=new BrowserWindow({...(fs.existsSync(ic)?{icon:ic}:{}),width:1280,height:720,minWidth:900,minHeight:560,frame:false,
    backgroundColor:a?'#00000000':'#0b0f1a',...(a?{backgroundMaterial:'acrylic'}:{}),
    webPreferences:{preload:path.join(__dirname,'preload.js')}});
  win.setMenuBarVisibility(false);win.loadFile('renderer/index.html');
  // Raccourcis globaux : revenir à ibis / quitter le jeu en cours (même en plein jeu)
  globalShortcut.register('Control+Alt+I',()=>{win.restore();win.show();win.focus()});
  globalShortcut.register('Control+Alt+Q',()=>{if(cur)exec('taskkill /PID '+cur.pid+' /T /F',{windowsHide:true})});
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
ipcMain.handle('launch',async(e,g,step,gm)=>{
  const info=gm?await gmStart(gm):null;
  if(step)win.minimize();
  if(g.type==='steam'){shell.openExternal('steam://rungameid/'+g.appid);watchSteam(g);return info}
  const t0=Date.now(),rom=g.type==='rom',exe=rom?g.emu.exe:g.path;
  // "start /wait /high" : attend la fin du jeu et peut lui donner la priorité élevée
  cur=spawn(`start "" /wait ${gm?.boost?'/high ':''}"${exe}" ${rom?g.emu.args.replace('{rom}',()=>g.path):''}`,{shell:true,cwd:path.dirname(exe),windowsVerbatimArguments:true,stdio:'ignore'});
  cur.on('exit',()=>ended(g.id,Date.now()-t0));
  return info});

// Avatar : recadrage carré + miniature pour les amis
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
async function gmEnd(){if(!GM)return;const g=GM;GM=null;
  if(g.scheme)await sh('powercfg /setactive '+g.scheme);
  for(const p of g.paths)try{spawn(p,[],{detached:true,stdio:'ignore'}).unref()}catch{}}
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
  const f=path.join(app.getPath('userData'),'media.ps1');fs.writeFileSync(f,fs.readFileSync(path.join(__dirname,'media.ps1')));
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
