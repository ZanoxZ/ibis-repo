const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// console : [émulateur, extensions de ROM, arguments ({rom} = chemin du jeu)]
const CONS={'Wii':['Dolphin','iso,rvz,wbfs','-b -e "{rom}"'],'GameCube':['Dolphin','iso,rvz,gcm,ciso','-b -e "{rom}"'],'Wii U':['Cemu','wua,wud,wux,rpx','-f -g "{rom}"'],'Switch':['Ryujinx','nsp,xci','"{rom}"'],'3DS':['Azahar','3ds,cci,cxi','"{rom}"'],'DS':['melonDS','nds','"{rom}"'],'PSP':['PPSSPP','iso,cso,pbp','"{rom}"'],'PS1':['DuckStation','cue,chd','-batch -- "{rom}"'],'PS2':['PCSX2','iso,chd','-batch -- "{rom}"'],'PS3':['RPCS3','iso','"{rom}"'],'Xbox 360':['Xenia','iso,xex','"{rom}"'],'GBA':['mGBA','gba','-f "{rom}"'],'SNES':['Snes9x','sfc,smc','"{rom}"']};
let db,S={v:'home',stack:[],id:null,q:'',f:'Tous',chat:null},ws,pres={},chats={},now=null,bgUrl='',ac;
const byId=id=>db.games.find(g=>g.id===id),save=()=>api.save(db);
<<<<<<< HEAD
const PL={steam:['Steam','#66c0f4'],recomp:['Recomp','#b07cff'],epic:['Epic Games','#dfe3ee'],gog:['GOG','#b57cf0'],xbox:['Xbox','#5fd35f'],ea:['EA','#ff5a4f'],ubisoft:['Ubisoft','#3aa0ff'],bnet:['Battle.net','#2d9bff']},LAU=['epic','gog','xbox','ea','ubisoft','bnet'];
const plat=g=>g.type==='rom'?g.con:(PL[g.type]?.[0]||'PC');
const pb=g=>LAU.includes(g.type)?`<span class=pb style="--c:${PL[g.type][1]}">${PL[g.type][0]}</span>`:'';
const hue=s=>Math.abs([...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7))%360;
const ph=n=>`<div class=ph style="background:linear-gradient(135deg,hsl(${hue(n)} 55% 45%),hsl(${hue(n)+50} 55% 22%))">${E(n.trim().slice(0,2).toUpperCase())}</div>`;
const gc=(g,i=0)=>`<div class="f card cov" tabindex=0 style="--i:${i}" data-a=game data-v="${E(g.id)}">${ph(g.name)}${g.cover?`<img src="${E(g.cover)}">`:''}${pb(g)}<span class=t>${E(g.name)}</span></div>`;
=======
const plat=g=>g.type==='rom'?g.con:g.type==='steam'?'Steam':g.type==='recomp'?'Recomp':'PC';
const hue=s=>Math.abs([...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7))%360;
const ph=n=>`<div class=ph style="background:linear-gradient(135deg,hsl(${hue(n)} 55% 45%),hsl(${hue(n)+50} 55% 22%))">${E(n.trim().slice(0,2).toUpperCase())}</div>`;
const gc=(g,i=0)=>`<div class="f card cov" tabindex=0 style="--i:${i}" data-a=game data-v="${E(g.id)}">${ph(g.name)}${g.cover?`<img src="${E(g.cover)}">`:''}<span class=t>${E(g.name)}</span></div>`;
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
const fmt=ms=>!ms?'Jamais joué':ms<36e5?Math.round(ms/6e4)+' min':(ms/36e5).toFixed(1)+' h';
const clk=()=>new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
const online=()=>Object.values(pres).filter(p=>p.on).length;
const toUrl=p=>'file:///'+p.replace(/\\/g,'/');
const vt=f=>document.startViewTransition?document.startViewTransition(f):f();
<<<<<<< HEAD
const av=(P,c='')=>P.anim?(/\.(mp4|webm)(\?|$)/i.test(P.anim)?`<video class="av ${c}" src="${E(P.anim)}" autoplay loop muted playsinline></video>`:`<img class="av ${c}" src="${E(P.anim)}">`):P.photo?`<img class="av ${c}" src="${P.photo}">`:`<span class="av ${c}">${E(P.emoji||'👤')}</span>`;
=======
const av=(P,c='')=>P.photo?`<img class="av ${c}" src="${P.photo}">`:`<span class="av ${c}">${E(P.emoji||'👤')}</span>`;
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
// Sons : mélodies de base + styles (forme d'onde, hauteur) ; chaque événement peut être remplacé par un fichier audio
const MEL={move:[[520,.05]],ok:[[660,.07],[880,.1]],back:[[440,.07],[330,.1]],play:[[523,.09],[659,.09],[784,.2]],notif:[[880,.09],[1175,.14]]};
const PACKS={doux:['sine',1],arcade:['square',1.25],cristal:['triangle',2],grave:['sawtooth',.55]};
const EVN={move:'Navigation',ok:'Validation',back:'Retour',play:'Lancer un jeu',notif:'Message reçu'};
const au={};
function snd(ev){if(db.cfg.mute)return;const v=(db.cfg.vol??50)/100,p=db.cfg.snd?.[ev];
  if(p){const a=au[p]??=new Audio(toUrl(p)),c=a.cloneNode();c.volume=v;c.play().catch(()=>{});return}
  try{ac??=new AudioContext();ac.resume();const[w,m]=PACKS[db.cfg.pack||'doux']||PACKS.doux;let t=ac.currentTime;
    for(const[f,d]of MEL[ev]){const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.value=f*m;g.gain.setValueAtTime(.14*v,t);g.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);t+=d*.9}}catch{}}
const sons=()=>`<div class="glass sec"><h3>Sons</h3><label class=line>Couper tous les sons<input type=checkbox class=f data-k=cfg.mute ${db.cfg.mute?'checked':''}></label><label class=line>Volume<input type=range min=0 max=100 data-k=cfg.vol value="${db.cfg.vol??50}"></label><label class=line>Style des sons<select class=f data-k=cfg.pack>${Object.keys(PACKS).map(k=>`<option ${k===(db.cfg.pack||'doux')?'selected':''}>${k}</option>`).join('')}</select></label>${Object.entries(EVN).map(([k,n])=>`<div class=line><b style="width:130px">${n}</b><small style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${db.cfg.snd?.[k]?E(db.cfg.snd[k].split(/[\\/]/).pop()):'Son par défaut'}</small><button class=f data-a=sndtest data-v=${k}>▶</button><button class=f data-a=sndpick data-v=${k}>Fichier…</button><button class=f data-a=sndreset data-v=${k}>↺</button></div>`).join('')}<small class=dim>Formats : wav, mp3, ogg, flac. Le fichier est copié dans ibis.</small></div>`;
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3200)};
const list=()=>db.games.filter(g=>(S.f==='Tous'||plat(g)===S.f)&&g.name.toLowerCase().includes(S.q.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name)).map(gc).join('');
<<<<<<< HEAD
const look=()=>{const s=document.documentElement.style;db.cfg.acc?s.setProperty('--acc',db.cfg.acc):s.removeProperty('--acc');document.documentElement.dataset.theme=db.cfg.theme||'nuit';db.cfg.bgblur!=null?s.setProperty('--bgblur',db.cfg.bgblur+'px'):s.removeProperty('--bgblur');db.cfg.bgdim!=null?s.setProperty('--bgbr',1-db.cfg.bgdim/100):s.removeProperty('--bgbr');s.setProperty('--blur',(db.cfg.blur??26)+'px');document.documentElement.classList.toggle('noanim',!!db.cfg.noanim);s.zoom=(db.cfg.scale||100)/100;$('#bgv')?.classList.toggle('fx',(+db.cfg.bgblur||0)>0)};
=======
const look=()=>{const s=document.documentElement.style;db.cfg.acc?s.setProperty('--acc',db.cfg.acc):s.removeProperty('--acc');document.documentElement.dataset.theme=db.cfg.theme||'nuit';db.cfg.bgblur!=null?s.setProperty('--bgblur',db.cfg.bgblur+'px'):s.removeProperty('--bgblur');db.cfg.bgdim!=null?s.setProperty('--bgbr',1-db.cfg.bgdim/100):s.removeProperty('--bgbr');s.setProperty('--blur',(db.cfg.blur??26)+'px');document.documentElement.classList.toggle('noanim',!!db.cfg.noanim);s.zoom=(db.cfg.scale||100)/100};
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843

let M=null,artBusy=0;
let askR=null,hintsGp=0,ci;
const modal=h=>{if(!h&&oskT)oskClose();if(!h&&askR){const r=askR;askR=null;r(false)}const m=$('#modal');m.innerHTML=h?`<div class="glass mbox">${h}</div>`:'';m.classList.toggle('on',!!h);if(h)setTimeout(()=>m.querySelector('input,button')?.focus(),60)};
const ct=(c,i=0)=>`<div class="f card ctile" tabindex=0 style="--i:${i};--c:${c.color||'#4fd1c5'}" data-a=col data-v="${c.id}"><div class=ci>${c.img?`<img src="${c.img}">`:E(c.icon||'📁')}</div><b>${E(c.name)}</b><small>${c.games.filter(byId).length} jeux</small></div>`;
const gl=(cid,q)=>{const c=db.cols.find(x=>x.id===cid);return[...db.games].filter(g=>g.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name)).slice(0,200).map(g=>{const on=c.games.includes(g.id);return`<button class="f mrow ${on?'sel':''}" data-a=tog data-v="${E(g.id)}"><i>${on?'✔':'＋'}</i> ${E(g.name)} <small>${plat(g)}</small></button>`}).join('')};
function colForm(id){const c=id?db.cols.find(x=>x.id===id):{name:'',icon:'📁',color:'#4fd1c5'};M={id,img:c.img||'',gid:M?.gid};
  modal(`<h3>${id?'Modifier':'Nouvelle'} collection</h3><label>Nom<input id=cn class=f value="${E(c.name)}"></label><label>Emoji<input id=ce class=f maxlength=4 value="${E(c.icon||'📁')}"></label><label class=line>Couleur<input id=cc type=color value="${c.color||'#4fd1c5'}"></label><div class=acts><button class=f data-a=cimg>🖼 Image…</button><button class=f data-a=cnoimg>Sans image</button></div><div class=acts><button class="f primary" data-a=csave>Enregistrer</button><button class=f data-a=mclose>Annuler</button></div>`)}
function csave(){const n=$('#cn').value.trim();if(!n)return toast('Donne un nom à ta collection');const o={name:n,icon:$('#ce').value||'📁',color:$('#cc').value,img:M.img};let open=0,c;
  if(M.id)Object.assign(db.cols.find(x=>x.id===M.id),o);else{c={id:'c'+Date.now(),games:M.gid?[M.gid]:[],...o};db.cols.push(c);open=!M.gid}
  save();modal();M=null;if(open){S.col=c.id;go('col')}else render()}
function gameModal(cid){M={cid};modal(`<h3>Ajouter des jeux</h3><input id=mq class=f placeholder="Filtrer…"><div id=ml class=ml>${gl(cid,'')}</div><button class="f primary" data-a=mclose>Terminé</button>`)}
function gcolModal(gid){M={gid};modal(`<h3>Collections</h3><div class=ml>${db.cols.map(c=>`<button class="f mrow ${c.games.includes(gid)?'sel':''}" data-a=gtog data-v="${c.id}"><i>${c.games.includes(gid)?'✔':'＋'}</i> ${E(c.icon||'📁')} ${E(c.name)}</button>`).join('')||'<p class=dim>Aucune collection pour l’instant.</p>'}</div><div class=acts><button class=f data-a=newcol>＋ Nouvelle collection</button><button class="f primary" data-a=mclose>Terminé</button></div>`)}
// Pochettes automatiques via SteamGridDB (jeux hors Steam)
async function fetchArt(ids){const key=db.cfg.sgdb;if(!key)return toast('Ajoute ta clé SteamGridDB dans Réglages › Bibliothèque');if(artBusy)return;artBusy=1;
  const L=(ids?ids.map(byId):db.games.filter(g=>g.type!=='steam'&&!g.cover&&!g.artTried)).filter(Boolean);let ok=0,i=0;
  for(const g of L){toast(`Pochettes… ${++i}/${L.length}`);const r=await api.art(g.name.replace(/[_.]+/g,' '),key);
    if(r?.error){artBusy=0;return toast(/401|403/.test(r.error)?'Clé SteamGridDB invalide':'Erreur SteamGridDB : '+r.error)}
    g.artTried=1;if(r?.cover){g.cover=toUrl(r.cover);ok++}if(r?.bg)g.bg=toUrl(r.bg);if(i%5===0)save()}
  artBusy=0;save();render();toast(L.length?`${ok}/${L.length} pochettes trouvées`:'Aucune pochette manquante')}
// Sélecteur de pochette : cherche sur SteamGridDB, choisis le jeu puis l'image (ou colle une image)
async function artPicker(gid){if(!db.cfg.sgdb)return toast('Ajoute ta clé SteamGridDB dans Réglages › Bibliothèque');const g=byId(gid);M={pg:gid};const n=await api.artclean(g.name);
  modal(`<h3>Pochette de ${E(g.name)}</h3><div class=line><input id=as class=f style="flex:1" value="${E(n)}"><button class=f data-a=assearch>Chercher</button></div><div id=ar class=ml></div><div class=acts><button class=f data-a=aspaste>📋 Coller une image</button><button class=f data-a=asclear>Effacer</button><button class=f data-a=mclose>Fermer</button></div>`);artSearch()}
async function artSearch(){const el=$('#ar');if(!el)return;const r=await api.artsearch($('#as').value.trim(),db.cfg.sgdb);
  if(r.error)return toast(/401|403/.test(r.error)?'Clé SteamGridDB invalide':'Erreur SteamGridDB : '+r.error);
  el.innerHTML=r.length?r.map(x=>`<button class="f mrow" data-a=asgame data-v="${x.id}">${E(x.name)}</button>`).join(''):'<p class=dim>Aucun résultat : essaie le nom du jeu d’origine ou un autre nom.</p>'}
// ---- Mode jeu / mode console ----
const kl=()=>(db.cfg.kill||'').split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean);
<<<<<<< HEAD
const optOpt=()=>{const c=db.cfg;return{prio:c.optprio!==false,gpu:c.optgpu!==false,gm:c.optgm!==false,ui:c.optui!==false,dvr:!!c.optdvr}};
=======
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
const gmOpt=()=>({kill:kl(),force:!!db.cfg.killForce,boost:!!db.cfg.boost,power:!!db.cfg.power,relaunch:db.cfg.relaunch!==false});
const ask=run=>new Promise(r=>{askR=r;modal(`<h3>Mode jeu</h3><p>Pour libérer de la RAM, ibis va fermer : <b>${E(run.map(n=>n.replace(/\.exe$/i,'')).join(', '))}</b></p><small class=dim>Les applications se ferment normalement et peuvent te proposer d’enregistrer. Elles seront relancées après la partie.</small><div class=acts><button class="f primary" data-a=askyes>Fermer et jouer</button><button class=f data-a=asknow>Jouer sans fermer</button><button class=f data-a=mclose>Annuler</button></div>`)});
async function gmPicker(){modal('<h3>Applications à fermer</h3><p class=dim>Chargement…</p>');const L=await api.gmList(),cur=kl().map(x=>x.toLowerCase());
  const b=$('#modal .mbox');if(!b)return;
  b.innerHTML=`<h3>Applications à fermer en jeu</h3><div class=ml>${L.map(x=>{const on=cur.includes(x.name.toLowerCase());return`<button class="f mrow ${on?'sel':''}" data-a=gmtog data-v="${E(x.name)}"><i>${on?'✔':'＋'}</i> ${E(x.name)} <small>${E(x.title.slice(0,40))}</small></button>`}).join('')||'<p class=dim>Aucune application détectée.</p>'}</div><button class="f primary" data-a=mclose>Terminé</button>`}
const perf=()=>{const c=db.cfg,k=(key,t,d)=>`<label class=line>${t}<input type=checkbox class=f data-k="cfg.${key}" ${(d?c[key]!==false:c[key])?'checked':''}></label>`;
  return`<div class="glass sec"><h3>Mode jeu</h3>${k('gm','Activer le mode jeu avant chaque partie')}<label>Applications à fermer (noms de processus, séparés par des virgules)<input class=f data-k=cfg.kill value="${E(c.kill||'')}" placeholder="Discord, chrome, Spotify"></label><button class=f data-a=gmpick>＋ Choisir parmi les applications ouvertes</button>${k('ask','Demander confirmation avant de fermer',1)}${k('relaunch','Relancer les applications après la partie',1)}${k('killForce','Forcer la fermeture (risque de perdre des données)')}${k('boost','Priorité élevée pour le jeu')}${k('power','Plan d’alimentation « Performances élevées » pendant le jeu')}<small class=dim>L’Explorateur, Steam et les processus système ne sont jamais fermés. Raccourcis globaux : Ctrl+Alt+I revient à ibis, Ctrl+Alt+Q quitte le jeu en cours.</small></div>
<<<<<<< HEAD
  <div class="glass sec"><h3>Optimisation des performances</h3>${k('opt','Optimiser automatiquement chaque jeu lancé',1)}${k('optprio','Priorité processeur élevée pour le jeu (Steam, Epic, GOG, Xbox, émulateurs…)',1)}${k('optgpu','Carte graphique haute performance (portables avec 2 GPU)',1)}${k('optgm','Activer le Mode jeu de Windows pendant la partie',1)}${k('optui','Mettre ibis en veille pendant la partie (fond, animations, priorité réduite)',1)}${k('optdvr','Couper l’enregistrement en arrière-plan de la Xbox Game Bar pendant la partie')}<small class=dim>Tout est annulé à la fin de la partie, sauf le choix du GPU, que Windows garde pour ce jeu (réglable dans Paramètres › Système › Affichage › Graphiques). Aucun droit administrateur requis. Pour libérer de la mémoire, utilise aussi « Mode jeu » ci-dessus.</small></div>
  <div class="glass sec"><h3>Mode console</h3>${k('console','Plein écran, curseur masqué')}${k('autostart','Lancer ibis au démarrage de Windows')}${k('splash','Animation au démarrage',1)}<label class=line>Taille de l’interface<input type=range min=80 max=160 data-k=cfg.scale value="${c.scale||100}"></label></div>`};
const applyConsole=()=>{document.body.classList.remove('nocur');clearTimeout(ci);if(db.cfg.console)ci=setTimeout(()=>document.body.classList.add('nocur'),3000)};
addEventListener('mousemove',e=>{if(e.movementX||e.movementY)usingGp=0;applyConsole()});
const cyc=d=>{if(locked)return;const L=['home','library','media','settings'],i=L.indexOf(S.v);S.stack=[];S.v=L[(i<0?0:i+d+L.length)%L.length];vt(render)};
// ---- Thèmes, fonds, musique d'ambiance, clavier à l'écran ----
let mel=null,gen=null,oskT=null,oskV='',oskL='a',oskSh=0,usingGp=0,mtm=0;
const THEMES=[['nuit','Nuit','#4fd1c5'],['wiiu','Wii U','#1fb2e6'],['ds3','3DS','#e4002b'],['sakura','Sakura','#ff7eb6'],['neon','Néon','#b07cff'],['foret','Forêt','#5fd38d']];
let animFor='',animT=0,animN=0;
function applyBg(){const m=db.cfg.bgmode||'jeu',b=$('#bg'),v=$('#bgv'),vid=m==='video'&&db.cfg.bgvid;
  b.classList.toggle('anim',m==='degrade');v.style.display=vid?'block':'none';$('#bgd').style.display=vid?'block':'none';v.classList.toggle('fx',(+db.cfg.bgblur||0)>0);b.style.display=vid?'none':'';
  if(vid){v.loop=true;v.muted=true;v.autoplay=true;if(v.dataset.s!==db.cfg.bgvid){v.src=db.cfg.bgvid;v.dataset.s=db.cfg.bgvid}v.dataset.on='1';v.play().catch(()=>{})}else{v.dataset.on='';v.pause?.()}
  if(m==='image'){const u=db.cfg.bgimg;if(!u){stopAnim();b.style.backgroundImage=''}else if(animFor!==u){b.style.backgroundImage=`url("${u}")`;animLoop(u)}}
  else{stopAnim();if(m!=='jeu')b.style.backgroundImage=''}
  bgUrl='';if(m==='jeu'&&S.v==='game')setBg(byId(S.id))}
// Fond en boucle infinie : vidéo relancée si elle s'arrête, GIF / WebP animés relancés quand ils ont fini leurs tours
function gaming(on){document.documentElement.classList.toggle('gaming',!!on);const v=$('#bgv');if(on)v?.pause?.();else bgPlay()}
let bgLast=-1,bgFrozen=0,bgErr=0;
function bgReload(){const v=$('#bgv'),s=v?.dataset.s;if(!s)return;v.removeAttribute('src');v.load();v.src=s;v.load();v.play().catch(()=>{})}
// tick = appel périodique (1 s) : seul lui sait détecter une lecture figée (le temps n'avance plus alors que la vidéo devrait tourner)
function bgPlay(tick){const v=$('#bgv');if(!v||!v.dataset.on||document.hidden||document.documentElement.classList.contains('gaming')){bgFrozen=0;return}
  if(v.ended||(v.duration&&v.currentTime>=v.duration-.05)){bgFrozen=0;v.currentTime=0;v.play().catch(()=>{});return}
  if(v.paused){v.play().catch(()=>{});return}
  if(!tick)return;
  if(v.currentTime===bgLast){bgFrozen++;
    if(bgFrozen===3){v.currentTime=0;v.play().catch(()=>{})}         // 3 s figée : retour au début
    else if(bgFrozen>=7){bgFrozen=0;bgReload()}}                      // toujours figée : on recharge la vidéo (réinitialise le décodeur)
  else bgFrozen=0;
  bgLast=v.currentTime}
['ended','pause','stalled','emptied'].forEach(ev=>$('#bgv').addEventListener(ev,()=>setTimeout(()=>bgPlay(),50)));
['ended','pause'].forEach(ev=>$('#bgv').addEventListener(ev,()=>bgPlay()));   // relance immédiate, sans attendre
{const v=$('#bgv');if(v.requestVideoFrameCallback){const cb=()=>{if(v.dataset.on&&v.duration&&!v.paused&&v.currentTime>=v.duration-.12)v.currentTime=0;v.requestVideoFrameCallback(cb)};v.requestVideoFrameCallback(cb)}}   // reboucle juste avant la fin : plus de pause au raccord
$('#bgv').addEventListener('playing',()=>{bgErr=0});
$('#bgv').addEventListener('error',()=>{if(!$('#bgv').dataset.on)return;if(++bgErr<=4)setTimeout(bgReload,1500);else if(bgErr===5)toast('Vidéo de fond illisible : essaie un fichier mp4 (H.264) ou webm')});
document.addEventListener('visibilitychange',()=>bgPlay());setInterval(()=>bgPlay(true),1000);
addEventListener('ended',e=>{const v=e.target;if(v?.tagName==='VIDEO'&&v.hasAttribute('loop')){v.currentTime=0;v.play().catch(()=>{})}},true);
function gifInfo(u){if(u[0]!==71||u[1]!==73||u[2]!==70)return null;let p=13,loops=1,dur=0;if(u[10]&128)p+=3*(2<<(u[10]&7));
  while(p<u.length){const b=u[p];
    if(b===0x21){const l=u[p+1];
      if(l===0xF9){const d=u[p+4]|u[p+5]<<8;dur+=(d<=1?10:d)*10}
      else if(l===0xFF&&u[p+2]===11&&String.fromCharCode(...u.slice(p+3,p+14))==='NETSCAPE2.0'&&u[p+15]===1)loops=u[p+16]|u[p+17]<<8;
      p+=2;while(u[p])p+=u[p]+1;p++}
    else if(b===0x2C){const f=u[p+9];p+=10;if(f&128)p+=3*(2<<(f&7));p++;while(u[p])p+=u[p]+1;p++}
    else break}
  return{loops,dur}}
function webpInfo(u){if(String.fromCharCode(...u.slice(8,12))!=='WEBP')return null;let p=12,loops=0,dur=0,an=0;
  while(p+8<=u.length){const t=String.fromCharCode(...u.slice(p,p+4)),n=(u[p+4]|u[p+5]<<8|u[p+6]<<16|u[p+7]<<24)>>>0;
    if(t==='ANIM'){an=1;loops=u[p+12]|u[p+13]<<8}else if(t==='ANMF')dur+=(u[p+20]|u[p+21]<<8|u[p+22]<<16)||100;p+=8+n+(n&1)}
  return an?{loops,dur}:null}
function stopAnim(){clearTimeout(animT);animFor=''}
async function animLoop(url){clearTimeout(animT);animFor=url;
  const ext=((url.split('?')[0].match(/\.(gif|webp)$/i)||[])[1]||'').toLowerCase();if(!ext)return;
  try{const d=await api.fileData(url.replace(/^file:\/\/\//,''));if(!d||animFor!==url)return;
    const u=Uint8Array.from(atob(d.split(',')[1]),c=>c.charCodeAt(0)),i=(ext==='gif'?gifInfo:webpInfo)(u);
    if(!i||!i.dur||i.loops===0)return;                       // 0 = déjà infini, rien à faire
    const total=i.dur*i.loops+120,go=()=>{if(animFor!==url)return;$('#bg').style.backgroundImage=`url("${url}?r=${++animN}")`;animT=setTimeout(go,total)};
    animT=setTimeout(go,total)}catch{}}
// Musique : piste perso par menu, sinon ambiance générée (accords doux)
const MCTX={home:'menu',library:'menu',col:'menu',profile:'menu',game:'jeu',friends:'amis',settings:'reglages'};
const MNAME={menu:'Menus',jeu:'Fiche d’un jeu',amis:'Amis',reglages:'Réglages',code:'Écran de code'};   // « code » : seulement si un code d'accès est défini
const MSHIFT={menu:1,jeu:.84,amis:1.19,reglages:1.12,code:.9};
=======
  <div class="glass sec"><h3>Mode console</h3>${k('console','Plein écran, curseur masqué')}${k('autostart','Lancer ibis au démarrage de Windows')}<label class=line>Taille de l’interface<input type=range min=80 max=160 data-k=cfg.scale value="${c.scale||100}"></label></div>`};
const applyConsole=()=>{document.body.classList.remove('nocur');clearTimeout(ci);if(db.cfg.console)ci=setTimeout(()=>document.body.classList.add('nocur'),3000)};
addEventListener('mousemove',e=>{if(e.movementX||e.movementY)usingGp=0;applyConsole()});
const cyc=d=>{if(locked)return;const L=['home','library','friends','settings'],i=L.indexOf(S.v);S.stack=[];S.v=L[(i<0?0:i+d+L.length)%L.length];vt(render)};
// ---- Thèmes, fonds, musique d'ambiance, clavier à l'écran ----
let mel=null,gen=null,oskT=null,oskV='',oskL='a',oskSh=0,usingGp=0,mtm=0;
const THEMES=[['nuit','Nuit','#4fd1c5'],['wiiu','Wii U','#1fb2e6'],['ds3','3DS','#e4002b'],['sakura','Sakura','#ff7eb6'],['neon','Néon','#b07cff'],['foret','Forêt','#5fd38d']];
function applyBg(){const m=db.cfg.bgmode||'jeu',b=$('#bg'),v=$('#bgv'),vid=m==='video'&&db.cfg.bgvid;
  b.classList.toggle('anim',m==='degrade');v.style.display=vid?'block':'none';b.style.display=vid?'none':'';
  if(vid){if(v.dataset.s!==db.cfg.bgvid){v.src=db.cfg.bgvid;v.dataset.s=db.cfg.bgvid}v.play().catch(()=>{})}else v.pause?.();
  if(m==='image')b.style.backgroundImage=db.cfg.bgimg?`url("${db.cfg.bgimg}")`:'';else if(m!=='jeu')b.style.backgroundImage='';
  bgUrl='';if(m==='jeu'&&S.v==='game')setBg(byId(S.id))}
// Musique : piste perso par menu, sinon ambiance générée (accords doux)
const MCTX={home:'menu',library:'menu',col:'menu',profile:'menu',game:'jeu',friends:'amis',settings:'reglages'};
const MNAME={menu:'Menus',jeu:'Fiche d’un jeu',amis:'Amis',reglages:'Réglages'};
const MSHIFT={menu:1,jeu:.84,amis:1.19,reglages:1.12};
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
const CH=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,329.6]];
const fade=(el,to,ms=900,done)=>{clearInterval(el._f);const from=el.volume,t0=performance.now();el._f=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);el.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(el._f);done?.()}},40)};
function chord(){if(!gen)return;const m=MSHIFT[gen.ctx]||1,t=ac.currentTime,c=CH[gen.i++%4];
  for(const f of c){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f*m*(Math.random()<.2?2:1);o.detune.value=(Math.random()-.5)*10;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+2.5);g.gain.linearRampToValueAtTime(0,t+7.5);o.connect(g).connect(gen.f);o.start(t);o.stop(t+7.6)}}
function startGen(ctx,vol){ac??=new AudioContext();ac.resume();
  if(!gen){const g=ac.createGain(),f=ac.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=1500;const cp=ac.createDynamicsCompressor();f.connect(g);g.connect(cp);cp.connect(ac.destination);gen={g,f,i:0,ctx};chord();gen.t=setInterval(chord,6500)}
  gen.ctx=ctx;if(gen.v!==vol){gen.v=vol;gen.g.gain.cancelScheduledValues(ac.currentTime);gen.g.gain.linearRampToValueAtTime(vol*1.1,ac.currentTime+1.5)}}
function stopGen(){if(!gen)return;const g=gen;gen=null;clearInterval(g.t);g.g.gain.cancelScheduledValues(ac.currentTime);g.g.gain.linearRampToValueAtTime(0,ac.currentTime+.8);setTimeout(()=>g.g.disconnect(),1000)}
function music(){clearTimeout(mtm);mtm=setTimeout(musicNow,150)}
<<<<<<< HEAD
const musicWhy=()=>!db.cfg.music?'musique désactivée':now?'un jeu est en cours':RP?.on?'partage d’écran en cours':VC?.room?'salon vocal en cours':document.hidden?'fenêtre masquée':media?.st==='Playing'?'une autre musique joue (lecteur multimédia)':'';
// Écran de verrouillage : sa propre musique si un code est défini et qu'un fichier a été choisi, sinon la musique habituelle
const codeCtx=()=>locked&&db.cfg.pin&&db.cfg.mus?.code?'code':null;
function musicNow(){const why=musicWhy(),ctx=why?null:(codeCtx()||MCTX[S.v]||'menu'),src=ctx&&db.cfg.mus?.[ctx],vol=(db.cfg.mvol??35)/100;
=======
const musicWhy=()=>!db.cfg.music?'musique désactivée':now?'un jeu est en cours':document.hidden?'fenêtre masquée':media?.st==='Playing'?'une autre musique joue (lecteur multimédia)':'';
function musicNow(){const why=musicWhy(),ctx=why?null:(MCTX[S.v]||'menu'),src=ctx&&db.cfg.mus?.[ctx],vol=(db.cfg.mvol??35)/100;
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  if(src){stopGen();
    if(mel&&mel._s===src){if(mel.paused)mel.play().catch(()=>{});if(Math.abs(mel.volume-vol)>.02)fade(mel,vol)}
    else{const old=mel;if(old)fade(old,0,600,()=>old.pause());
      const a=new Audio(toUrl(src));a._s=src;a.loop=true;a.volume=0;mel=a;a.onerror=()=>toast('Musique : fichier illisible');
      a.play().then(()=>{if(mel===a)fade(a,vol,1200)}).catch(x=>toast('Musique : lecture impossible ('+(x.name||'erreur')+')'))}}
  else{if(mel){const o=mel;mel=null;fade(o,0,600,()=>o.pause())}if(ctx)startGen(ctx,vol);else stopGen()}}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{if(ac?.state==='suspended')ac.resume();if(mel?.paused&&db.cfg.music)mel.play().catch(()=>{})},true));
document.addEventListener('visibilitychange',music);
// Clavier à l'écran (AZERTY) pour la manette
const OSK={a:['1 2 3 4 5 6 7 8 9 0','a z e r t y u i o p','q s d f g h j k l m','⇧ w x c v b n ⌫','sym , space . ? ! enter ⌄'],
  s:['@ # & _ - + = ( ) /',`* " ' : ; € % $ £ ~`,'😀 😂 😍 😎 😭 🔥 ❤️ ✨ 👍 🎮','🙏 😡 🥳 👀 💀 🦋 ⭐ 🎉 🍕 🎧','abc , space . ? ! enter ⌄']};
const KL={enter:'⏎',space:'espace',sym:'#+=',abc:'ABC'};
function oskRender(){$('#osk').innerHTML=OSK[oskL].map(r=>`<div class=kr>${r.split(' ').map(k=>`<button class="f k ${KL[k]||k==='⌄'?'kw':''}" data-a=osk data-v="${E(k)}">${E(KL[k]||(oskSh&&/^[a-z]$/.test(k)?k.toUpperCase():k))}</button>`).join('')}</div>`).join('')+'<small class=dim>Ⓧ Effacer · Ⓨ Espace · LB Maj · RB Symboles · Menu Valider · Ⓑ Fermer</small>'}
function oskOpen(t){oskT=t;oskV=t.value;oskL='a';oskSh=0;oskRender();document.body.classList.add('osk');$('#osk').classList.add('on');t.scrollIntoView({block:'center'});setTimeout(()=>$('#osk button')?.focus(),30)}
function oskClose(){if(!oskT)return;const t=oskT;oskT=null;$('#osk').classList.remove('on');document.body.classList.remove('osk');if(t.value!==oskV)t.dispatchEvent(new Event('change',{bubbles:true}));t.focus({preventScroll:true})}
function oskKey(k){const t=oskT;if(!t)return;
  if(k==='⌄')return oskClose();
  if(k==='⇧'){oskSh=!oskSh;return oskRender()}
  if(k==='sym'||k==='abc'){oskL=k==='sym'?'s':'a';return oskRender()}
  if(k==='enter'){t.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return oskClose()}
  if(k==='⌫'){const s=t.selectionStart??t.value.length,e=t.selectionEnd??s;if(s===e&&s>0)t.setRangeText('',s-1,s,'end');else t.setRangeText('',s,e,'end')}
  else{const ch=k==='space'?' ':oskSh&&/^[a-z]$/.test(k)?k.toUpperCase():k,s=t.selectionStart??t.value.length;t.setRangeText(ch,s,t.selectionEnd??s,'end');if(oskSh){oskSh=0;oskRender()}}
  t.dispatchEvent(new Event('input',{bubbles:true}))}
const oskWanted=()=>{const m=db.cfg.osk||'auto';return m==='always'||(m==='auto'&&usingGp)};
document.addEventListener('click',e=>{const t=e.target;if(t.matches?.('input')&&!/checkbox|range|color|radio/.test(t.type)&&oskWanted()&&!oskT)oskOpen(t)});
addEventListener('keydown',e=>{if(e.isTrusted)usingGp=0},true);
const deco=()=>{const c=db.cfg,bm=c.bgmode||'jeu',mc=k=>c.mus?.[k]?E(c.mus[k].split(/[\\/]/).pop()):'Ambiance générée',opt=(L,cur)=>L.map(([k,n])=>`<option value=${k} ${cur===k?'selected':''}>${n}</option>`).join('');
  return`<div class="glass sec"><h3>Fond d’écran</h3><label class=line>Style<select class=f data-k=cfg.bgmode>${opt([['jeu','Pochette du jeu sélectionné'],['degrade','Dégradé animé'],['image','Mon image'],['video','Ma vidéo (boucle)']],bm)}</select></label><div class=acts><button class=f data-a=wallimg>🖼 Choisir une image</button><button class=f data-a=wallvid>🎞 Choisir une vidéo</button></div><label class=line>Flou du fond<input type=range min=0 max=40 data-k=cfg.bgblur value="${c.bgblur??(bm==='video'?0:40)}"></label><label class=line>Assombrissement du fond<input type=range min=0 max=80 data-k=cfg.bgdim value="${c.bgdim??(['wiiu','ds3'].includes(c.theme)?0:40)}"></label></div>
<<<<<<< HEAD
  <div class="glass sec"><h3>Musique d’ambiance</h3><label class=line>Activer la musique<input type=checkbox class=f data-k=cfg.music ${c.music?'checked':''}></label><label class=line>Volume<input type=range min=0 max=100 data-k=cfg.mvol value="${c.mvol??35}"></label>${Object.entries(MNAME).filter(([k])=>k!=='code'||c.pin).map(([k,n])=>`<div class=line><b style="width:130px">${n}</b><small style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${mc(k)}</small><button class=f data-a=muspick data-v=${k}>Fichier…</button><button class=f data-a=musreset data-v=${k}>↺</button></div>`).join('')}${c.pin?'':'<small class=dim>🔒 Définis un code d’accès (Sécurité) pour choisir la musique de l’écran de code.</small>'}<small class=dim>État : ${musicWhy()||'en lecture'}</small><div class=acts><button class=f data-a=mustest>▶ Tester l’ambiance</button></div><small class=dim>Sans fichier, ibis joue une ambiance douce générée. La musique se coupe pendant une partie ou quand une autre musique joue.</small></div>
  <div class="glass sec"><h3>Lecteur multimédia</h3><label class=line>Afficher le lecteur dans la barre du haut<input type=checkbox class=f data-k=cfg.media ${c.media!==false?'checked':''}></label><label class=line>Source<select class=f data-k=cfg.msrc>${opt(MSRC_L.map(x=>[x[0],x[1]]),c.msrc||'all')}</select></label><small class=dim>Lit ce qui joue dans Windows (Spotify, YouTube Music dans le navigateur…). Lance Spotify et une musique pour la voir apparaître.</small></div>
=======
  <div class="glass sec"><h3>Musique d’ambiance</h3><label class=line>Activer la musique<input type=checkbox class=f data-k=cfg.music ${c.music?'checked':''}></label><label class=line>Volume<input type=range min=0 max=100 data-k=cfg.mvol value="${c.mvol??35}"></label>${Object.entries(MNAME).map(([k,n])=>`<div class=line><b style="width:130px">${n}</b><small style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${mc(k)}</small><button class=f data-a=muspick data-v=${k}>Fichier…</button><button class=f data-a=musreset data-v=${k}>↺</button></div>`).join('')}<small class=dim>État : ${musicWhy()||'en lecture'}</small><div class=acts><button class=f data-a=mustest>▶ Tester l’ambiance</button></div><small class=dim>Sans fichier, ibis joue une ambiance douce générée. La musique se coupe pendant une partie ou quand une autre musique joue.</small></div>
  <div class="glass sec"><h3>Lecteur multimédia</h3><label class=line>Afficher le lecteur dans la barre du haut<input type=checkbox class=f data-k=cfg.media ${c.media!==false?'checked':''}></label><label class=line>Source<select class=f data-k=cfg.msrc>${opt([['all','Toutes les applications'],['Spotify','Spotify uniquement']],c.msrc||'all')}</select></label><small class=dim>Lit ce qui joue dans Windows (Spotify, YouTube Music dans le navigateur…). Lance Spotify et une musique pour la voir apparaître.</small></div>
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  <div class="glass sec"><h3>Clavier à l’écran</h3><label class=line>Affichage<select class=f data-k=cfg.osk>${opt([['auto','Auto (quand tu joues à la manette)'],['always','Toujours'],['never','Jamais']],c.osk||'auto')}</select></label></div>`};
// ---- Lecteur multimédia (SMTC Windows) + fiches de jeux enrichies ----
let media=null,mAt=0,mArt={},lastPl=false;
let noneN=0,mTimer=0;
<<<<<<< HEAD
// Sources multimédia : [clé, nom, filtres sur l'application Windows (séparés par des virgules), site à ouvrir]
const BRW='chrome,msedge,firefox,brave,opera,vivaldi';
const MSRC_L=[['all','Automatique','',''],['Spotify','Spotify','Spotify',''],['AppleMusic','Apple Music','AppleMusic,iTunes',''],['Amazon','Amazon Music','AmazonMusic',''],['Deezer','Deezer','Deezer',''],
  ['ytm','YouTube Music (site)',BRW,'https://music.youtube.com'],['sc','SoundCloud (site)',BRW,'https://soundcloud.com'],['spw','Spotify Web Player',BRW,'https://open.spotify.com'],['web','Navigateur (tous les sites)',BRW,'']];
const MSRC=()=>(MSRC_L.find(x=>x[0]===db.cfg.msrc)||[])[2]||'';
=======
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
function mediaPlayState(){const pl=media?.st==='Playing';if(pl!==lastPl){lastPl=pl;clearTimeout(mTimer);mTimer=setTimeout(music,pl?300:3000)}}
api.onMedia(m=>{if(!m.none&&/ibis|electron/i.test(m.app||''))m={none:1};if(m.none){if(++noneN<4)return;media=null}else{noneN=0;if(m.art){mArt={};mArt[m.k]=m.art}media={...m,art:mArt[m.k]||''};mAt=performance.now()}mediaUpdate();mediaPlayState()});
function mediaUpdate(){if(media&&performance.now()-mAt>6000){media=null;mediaPlayState()}const el=$('#mp');if(!el)return;if(!media||db.cfg.media===false){el.style.display='none';return}el.style.display='';
  const pl=media.st==='Playing',pos=Math.min(media.len||1e9,media.pos+(pl?(performance.now()-mAt)/1000:0)),key=media.k+media.st+(media.art?'1':'0');
  if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML=`${media.art?`<img class=mart src="${media.art}">`:'<span class=mart>♪</span>'}<span class=mt><b>${E(media.t)}</b><small>${E(media.a)}</small></span><button data-a=mprev>⏮</button><button data-a=mtog>${pl?'⏸':'▶'}</button><button data-a=mnext>⏭</button><i class=mbar><u></u></i>`}
  const u=el.querySelector('u');if(u)u.style.width=(media.len?pos/media.len*100:0)+'%'}
setInterval(mediaUpdate,1000);
api.onShot(p=>{if(now){(now.shots??=[]).push(toUrl(p));save();toast('📸 Capture ajoutée à '+now.name)}else toast('📸 Capture enregistrée')});
function addLog(id){const g=byId(id),i=$('#jn'),x=i?.value.trim();if(!g||!x)return;(g.log??=[]).push({d:Date.now(),x});save();render()}
function autoMeta(id){const g=byId(id);if(!g||g.meta||g.metaTried||(g.type!=='steam'&&!db.cfg.rawg))return;g.metaTried=1;
  api.meta({type:g.type,appid:g.appid,name:g.name},db.cfg.rawg||'').then(r=>{if(r&&!r.error){g.meta=r;save();if(S.v==='game'&&S.id===id)render()}})}
function metaForm(id){const m=byId(id).meta||{};M={mid:id};
  modal(`<h3>Infos du jeu</h3><label>Description<textarea id=md class=f rows=5>${E(m.desc||'')}</textarea></label><label>Genres (séparés par des virgules)<input id=mg class=f value="${E((m.genres||[]).join(', '))}"></label><label>Année<input id=my class=f value="${E(m.year||'')}"></label><label>Développeur<input id=mdv class=f value="${E(m.dev||'')}"></label><div class=acts><button class="f primary" data-a=msave>Enregistrer</button><button class=f data-a=mclose>Annuler</button></div>`)}
const gx=g=>{const m=g.meta||{},sess=g.sess||[],longest=sess.reduce((a,s)=>Math.max(a,s[1]),0),shots=[...(g.shots||[]),...(m.shots||[])];
  return`<div class=gx>
  <div class="glass sec"><h3>À propos</h3>${m.desc?`<p>${E(m.desc)}</p>`:'<p class=dim>Aucune description pour l’instant.</p>'}<div class=meta>${(m.genres||[]).map(x=>`<span class="glass chip">${E(x)}</span>`).join('')}${m.year?`<span class="glass chip">📅 ${E(m.year)}</span>`:''}${m.dev?`<span class="glass chip">🛠 ${E(m.dev)}</span>`:''}${m.score?`<span class="glass chip">⭐ ${E(m.score)}</span>`:''}</div><div class=acts><button class=f data-a=meta data-v="${E(g.id)}">🔄 Récupérer les infos</button><button class=f data-a=editmeta data-v="${E(g.id)}">✏ Modifier</button></div></div>
  ${m.trailer?`<div class="glass sec"><h3>Bande-annonce</h3><video class=trailer src="${E(m.trailer)}" controls preload=none></video></div>`:''}
  <div class="glass sec"><h3>Captures</h3><div class=shots>${shots.map(u=>`<button class="f shot" data-a=shot data-v="${E(u)}"><img src="${E(u)}"></button>`).join('')||'<p class=dim>Aucune capture. Ajoute les tiennes, ou appuie sur Ctrl+Alt+S pendant une partie.</p>'}</div><div class=acts><button class=f data-a=addshot data-v="${E(g.id)}">＋ Ajouter une capture</button></div></div>
  <div class="glass sec"><h3>Journal</h3><div class=line><input id=jn class=f placeholder="Une note, un objectif, une astuce…" style="flex:1"><button class="f primary" data-a=addlog data-v="${E(g.id)}">Ajouter</button></div>${(g.log||[]).slice().reverse().map(l=>`<div class=logrow><small>${new Date(l.d).toLocaleDateString('fr-FR')}</small><span>${E(l.x)}</span><button class=f data-a=dellog data-v="${E(g.id)}" data-w="${l.d}">✕</button></div>`).join('')}</div>
  <div class="glass sec"><h3>Statistiques</h3><div class=meta><span class="glass chip">⏱ ${fmt(g.ms)}</span><span class="glass chip">🎮 ${sess.length} sessions</span><span class="glass chip">Ø ${sess.length?fmt(g.ms/sess.length):'—'}</span><span class="glass chip">🏆 ${sess.length?fmt(longest):'—'}</span></div></div></div>`};
// ---- Code d'accès (4 chiffres) ----
let locked=false,lk='',lfails=0,lockUntil=0,lastAct=Date.now();
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function pinSet(c){const salt=crypto.randomUUID();db.cfg.pin={salt,h:await sha(salt+c)};save()}
const pinOk=async c=>!!db.cfg.pin&&await sha(db.cfg.pin.salt+c)===db.cfg.pin.h;
function lockRender(msg=''){$('#lock').innerHTML=`<img src="logo.png" class=llogo><h2>ibis</h2><div class=dots>${[0,1,2,3].map(i=>`<i class="${i<lk.length?'on':''}"></i>`).join('')}</div><small>${msg||'Entre ton code'}</small><div class=pad>${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button class="f pk" data-a=pk data-v="${k}">${k}</button>`).join('')}</div>`}
function lockShow(){if(oskT)oskClose();modal();locked=true;lk='';$('#app').inert=true;lockRender();$('#lock').classList.add('on');setTimeout(()=>$('#lock button')?.focus(),50);music()}
async function lockKey(k){if(!locked)return;if(Date.now()<lockUntil)return lockRender('Patiente quelques secondes…');
  if(k==='⌫')lk=lk.slice(0,-1);else if(lk.length<4)lk+=k;
  lockRender();
  if(lk.length<4)return setTimeout(()=>$(`#lock button[data-v="${k}"]`)?.focus(),0);
  if(await pinOk(lk)){locked=false;lfails=0;lk='';$('#lock').classList.remove('on');$('#app').inert=false;lastAct=Date.now();snd('ok');music();$('#view .f,#view button')?.focus({preventScroll:true})}
  else{lfails++;lk='';if(lfails>=5){lockUntil=Date.now()+30000;lfails=0}const l=$('#lock');l.classList.add('shake');setTimeout(()=>l.classList.remove('shake'),400);snd('back');lockRender('Code incorrect');setTimeout(()=>$('#lock button')?.focus(),30)}}
addEventListener('keydown',e=>{if(!locked)return;e.stopImmediatePropagation();e.preventDefault();if(/^\d$/.test(e.key))lockKey(e.key);else if(e.key==='Backspace')lockKey('⌫')},true);
['mousemove','keydown','pointerdown'].forEach(ev=>addEventListener(ev,()=>lastAct=Date.now(),true));
setInterval(()=>{const m=+db.cfg.autolock||0;if(m&&db.cfg.pin&&!locked&&!now&&Date.now()-lastAct>m*6e4)lockShow()},15000);
<<<<<<< HEAD
const secu=()=>{const c=db.cfg;return`<div class="glass sec"><h3>Sécurité</h3>${c.pin?`<p>🔒 Code d’accès activé</p><div class=acts><button class=f data-a=pinset>Changer le code</button><button class=f data-a=pinoff>Désactiver</button><button class=f data-a=lock>Verrouiller maintenant</button></div><label class=line>Verrouillage automatique<select class=f data-k=cfg.autolock>${[['0','Jamais'],['5','Après 5 min'],['15','Après 15 min']].map(([k,n])=>`<option value=${k} ${String(c.autolock||0)===k?'selected':''}>${n}</option>`).join('')}</select></label><div class=line><b style="width:130px">🎵 Musique du code</b><small style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.mus?.code?E(c.mus.code.split(/[\\/]/).pop()):'Musique des menus'}</small><button class=f data-a=muspick data-v=code>Fichier…</button><button class=f data-a=musreset data-v=code>↺</button></div>`:'<p class=dim>Protège l’ouverture d’ibis avec un code à 4 chiffres.</p><button class=f data-a=pinset>Définir un code</button>'}<small class=dim>Un verrou simple contre les curieux, pas une protection forte.</small></div>`};
// ---- Sauvegarde, restauration, mises à jour ----
let ver='',UPD=null,AUS={packaged:false,state:'idle',ver:'',pct:0,err:'',checked:0};
const auHtml=()=>{const s=AUS;
  if(s.state==='checking')return'<p>🔎 Recherche de mises à jour…</p>';
  if(s.state==='downloading')return`<p>⬇ Téléchargement de la version ${E(s.ver)}… ${s.pct} %</p><div class=apr style="--w:${s.pct}%"><u></u></div>`;
  if(s.state==='ready')return`<p>✨ La version <b>${E(s.ver)}</b> est prête.</p><div class=acts><button class="f primary" data-a=auinst>Redémarrer et installer</button></div><small class=dim>Sinon, elle s’installera toute seule à la fermeture d’ibis.</small>`;
  if(s.state==='error')return`<p>⚠ Impossible de vérifier les mises à jour.</p><small class=dim>${E(s.err)}</small><div class=acts><button class=f data-a=auchk>Réessayer</button></div>`;
  return`<p>✅ ibis est à jour${s.checked?' · vérifié à '+new Date(s.checked).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''}</p><div class=acts><button class=f data-a=auchk>Vérifier maintenant</button></div><small class=dim>ibis cherche seul une nouvelle version au démarrage, puis toutes les 4 heures.</small>`};
const auRefresh=()=>{const e=$('#aus');if(e)e.innerHTML=auHtml();topbar()};
const upd=()=>{const c=db.cfg;return`<div class="glass sec"><h3>Sauvegarde et mises à jour</h3><p class=dim>Version d’ibis : ${E(ver||'…')}</p><div class=acts><button class=f data-a=bk>💾 Créer une sauvegarde…</button><button class=f data-a=rs>📂 Restaurer une sauvegarde…</button></div><label class=line>Sauvegarde automatique quotidienne (7 derniers jours)<input type=checkbox class=f data-k=cfg.autobak ${c.autobak!==false?'checked':''}></label><button class=f data-a=bkdir>Ouvrir le dossier des sauvegardes automatiques</button><button class=f data-a=diag>🩺 Copier le diagnostic (à m’envoyer en cas de bug)</button>${AUS.packaged?`<div id=aus class=aus>${auHtml()}</div>`:`<div class=acts><button class=f data-a=upd>⬆ Installer une mise à jour (.zip)…</button><button class=f data-a=rb>↩ Revenir à une version précédente…</button></div><small class=dim>Chaque mise à jour garde la version précédente pour pouvoir y revenir.</small>`}</div>`};
// ---- Remote Play : partage d'écran entre amis (WebRTC) + contrôle clavier/souris à distance ----
let RP={on:false};
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};
const iceCustom=()=>(db.cfg.turn||'').split('\n').map(l=>l.trim().split('|')).filter(p=>p[0]).map(p=>({urls:p[0],username:p[1]||undefined,credential:p[2]||undefined}));
const rpSend=(to,kind,data)=>send({t:'rp',to,kind,data});
const rpCtl=o=>{if(RP.dc?.readyState==='open')RP.dc.send(JSON.stringify(o))};
const rpIn=o=>{if(RP.inp?.readyState==='open')RP.inp.send(JSON.stringify(o))};
const rpCap=()=>RP.on&&RP.role==='guest'&&RP.ctl&&RP.up&&!locked;
const SC={};'QWERTYUIOP'.split('').forEach((c,i)=>SC['Key'+c]=[16+i,0]);'ASDFGHJKL'.split('').forEach((c,i)=>SC['Key'+c]=[30+i,0]);'ZXCVBNM'.split('').forEach((c,i)=>SC['Key'+c]=[44+i,0]);
'1234567890'.split('').forEach((c,i)=>SC['Digit'+c]=[2+i,0]);for(let i=1;i<=10;i++)SC['F'+i]=[58+i,0];
Object.assign(SC,{Escape:[1,0],Minus:[12,0],Equal:[13,0],Backspace:[14,0],Tab:[15,0],BracketLeft:[26,0],BracketRight:[27,0],Enter:[28,0],ControlLeft:[29,0],Semicolon:[39,0],Quote:[40,0],Backquote:[41,0],ShiftLeft:[42,0],Backslash:[43,0],Comma:[51,0],Period:[52,0],Slash:[53,0],ShiftRight:[54,0],AltLeft:[56,0],Space:[57,0],CapsLock:[58,0],F11:[87,0],F12:[88,0],ArrowUp:[72,1],ArrowLeft:[75,1],ArrowRight:[77,1],ArrowDown:[80,1],Insert:[82,1],Delete:[83,1],Home:[71,1],End:[79,1],PageUp:[73,1],PageDown:[81,1],ControlRight:[29,1],AltRight:[56,1],NumpadEnter:[28,1]});
function rpLog(s){if(!RP.on)return;RP.log=[...(RP.log||[]),s].slice(-5);const el=$('#rpstat');if(el)el.textContent=RP.log.join(' · ');if(RP.role==='host')toast('📺 '+s)}
function rpFlush(){const q=RP.q||[];RP.q=[];q.forEach(c=>RP.pc?.addIceCandidate(c).catch(()=>{}))}
function rpPc(){const pc=new RTCPeerConnection({iceServers:[...ICE.iceServers,...(soc.ice||[]),...iceCustom()]});RP.pc=pc;
  pc.onicecandidate=e=>{if(e.candidate){RP.c=RP.c||{};const t=e.candidate.type||'?';RP.c[t]=(RP.c[t]||0)+1;rpSend(RP.peer,'ice',e.candidate.toJSON())}};
  pc.oniceconnectionstatechange=()=>rpLog('Réseau : '+pc.iceConnectionState);
  pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')rpLog('Chemins trouvés : '+(Object.entries(RP.c||{}).map(([k,v])=>k+' '+v).join(', ')||'aucun'))};
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;
    if(s==='connected'){RP.up=true;$('#rp').classList.remove('wait');toast('📺 Connecté à '+RP.peer);topbar();rpViewer()}
    if(s==='failed'){toast('Connexion impossible entre vos deux réseaux (essayez avec Tailscale)');rpEnd()}
    if(s==='disconnected')setTimeout(()=>{if(RP.pc===pc&&pc.connectionState!=='connected')rpEnd()},6000)};
  return pc}
async function rpOffer(){const pc=rpPc();RP.stream.getTracks().forEach(t=>pc.addTrack(t,RP.stream));
  const ctl=pc.createDataChannel('ctl'),inp=pc.createDataChannel('in',{ordered:false,maxRetransmits:0});RP.dc=ctl;RP.inp=inp;
  ctl.onopen=()=>rpCtl({t:'ctl',on:RP.ctl});ctl.onmessage=e=>rpHostMsg(e.data);inp.onmessage=e=>rpHostMsg(e.data);
  const s=pc.getSenders().find(x=>x.track?.kind==='video');if(s){const p=s.getParameters();p.encodings=[{maxBitrate:RP.kbps*1000,maxFramerate:RP.fps}];await s.setParameters(p).catch(()=>{})}
  await pc.setLocalDescription(await pc.createOffer());rpSend(RP.peer,'offer',pc.localDescription)}
async function rpAnswer(from,offer){if(!RP.on||RP.peer!==from||RP.role!=='guest')return;const pc=rpPc();
  pc.ondatachannel=e=>{const ch=e.channel;if(ch.label==='ctl'){RP.dc=ch;ch.onmessage=ev=>{try{const m=JSON.parse(ev.data);if(m.t==='ctl'){RP.ctl=m.on;topbar();rpViewer()}}catch{}}}else RP.inp=ch};
  pc.ontrack=e=>{$('#rpv').srcObject=e.streams[0];try{e.receiver.jitterBufferTarget=0}catch{}$('#rp').classList.remove('wait');rpLog('Flux vidéo reçu');rpViewer(true)};
  await pc.setRemoteDescription(offer);rpFlush();await pc.setLocalDescription(await pc.createAnswer());rpSend(from,'answer',pc.localDescription)}
// Hôte : applique les commandes reçues de l'ami (seulement si le contrôle est activé)
function rpHostMsg(raw){if(!RP.ctl)return;let m;try{m=JSON.parse(raw)}catch{return}
  if(m.t==='g')return rpPad(m);
  if(m.t==='k'){const s=SC[m.c];if(!s||/Meta|ContextMenu/.test(m.c))return;if(m.c==='AltLeft'||m.c==='AltRight')RP.alt=!!m.d;if(m.d&&RP.alt&&(m.c==='F4'||m.c==='Tab'))return;api.rpInj(`K ${s[0]} ${m.d?0:1} ${s[1]}`)}
  else if(m.t==='m')api.rpInj(`M ${Math.round(m.x*65535)} ${Math.round(m.y*65535)} 32769 0`)
  else if(m.t==='mr')api.rpInj(`M ${Math.round(m.dx)} ${Math.round(m.dy)} 1 0`)
  else if(m.t==='b'){const f={0:[2,4],1:[32,64],2:[8,16]}[m.b];if(f)api.rpInj(`M 0 0 ${m.d?f[0]:f[1]} 0`)}
  else if(m.t==='w')api.rpInj(`M 0 0 2048 ${(Math.sign(-m.dy)*120)>>>0}`)}
async function onRp(m){const k=m.kind,d=m.data;
  if(k==='invite'){inv.push({from:m.from,game:d?.game||'',rp:true});notify('📺',m.from+' partage son écran',{k:'req'});redraw()}
  else if(k==='accept'){if(RP.on&&RP.role==='host'&&RP.peer===m.from&&!RP.pc){rpLog(m.from+' a accepté, connexion…');try{await rpOffer()}catch(x){toast('Erreur de connexion : '+x.message);rpEnd()}}else rpSend(m.from,'end')}
  else if(k==='decline'&&RP.on&&RP.peer===m.from){toast(m.from+' a refusé');rpEnd(true)}
  else if(k==='offer'){rpLog('Offre reçue');try{await rpAnswer(m.from,d)}catch(x){rpLog('Erreur : '+x.message)}}
  else if(k==='answer'&&RP.pc&&RP.peer===m.from){await RP.pc.setRemoteDescription(d);rpFlush()}
  else if(k==='ice'&&RP.on&&RP.peer===m.from){if(RP.pc?.remoteDescription)RP.pc.addIceCandidate(d).catch(()=>{});else(RP.q??=[]).push(d)}
  else if(k==='end'&&RP.on&&RP.peer===m.from){toast(m.from+' a arrêté le partage');rpEnd(true)}}
function rpToggleCtl(){if(!RP.on||RP.role!=='host')return;RP.ctl=!RP.ctl;if(RP.ctl){api.rpInjStart();padOn()}else{api.rpInjStop();padOff()}rpCtl({t:'ctl',on:RP.ctl});notify('🎮',RP.ctl?'Contrôle à distance activé':'Contrôle à distance coupé');topbar()}
function rpEnd(silent){if(!RP.on)return;const peer=RP.peer;if(!silent)rpSend(peer,'end');RP.stream?.getTracks().forEach(t=>t.stop());try{RP.pc?.close()}catch{}
  document.exitPointerLock?.();api.rpInjStop();padOff();$('#rpv').srcObject=null;$('#rp').classList.remove('on','wait');$('#app').inert=locked;RP={on:false};topbar();music();redraw()}
function rpViewer(show){const el=$('#rp');if(show!==undefined){el.classList.toggle('on',show);$('#app').inert=show||locked}const b=$('#rpbar');if(!b||!RP.on)return;
  b.innerHTML=`<b>📺 ${E(RP.peer||'')}</b><span class=chip>${RP.ctl?'🎮 Contrôle autorisé'+(RP.gpOn?' · manette envoyée':''):'👁 Spectateur'}</span>${RP.ctl?'<button class=f data-a=rprel>🎯 Souris FPS</button>':''}<label class=chip>🔊<input type=range min=0 max=100 value=100 id=rpvol></label><button class=f data-a=rpquit>✕ Quitter</button><small>Ctrl+Maj+Q pour quitter</small>`}
async function rpHostStart(peer,src,h,fps,kb,ctl,aud='loop'){try{await api.rpPick(src);RP={on:true,role:'host',peer,fps,kbps:kb,ctl,up:false};
    RP.stream=await navigator.mediaDevices.getDisplayMedia({video:{height:{ideal:h},frameRate:{ideal:fps}},audio:true});
    if(aud!=='loop')RP.stream.getAudioTracks().forEach(t=>{RP.stream.removeTrack(t);t.stop()});
    if(aud.startsWith('dev:')){const a=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:aud.slice(4)},echoCancellation:false,noiseSuppression:false,autoGainControl:false}});RP.stream.addTrack(a.getAudioTracks()[0])}
    RP.stream.getVideoTracks().forEach(t=>{t.contentHint='motion';t.onended=()=>rpEnd()});
    if(ctl){api.rpInjStart();padOn()}rpSend(peer,'invite',{game:now?.name||''});toast('Invitation envoyée à '+peer+'… en attente de sa réponse');topbar();music();
    setTimeout(()=>{if(RP.on&&RP.role==='host'&&!RP.pc){toast(peer+' n’a pas répondu');rpEnd()}},180000)
  }catch(x){RP={on:false};toast('Partage impossible : '+(x.name||x.message))}}
api.onRpKey(k=>{if(k==='stop')rpEnd();else if(k==='ctl')rpToggleCtl()});
// Invité : envoi du clavier et de la souris à l'hôte quand il a autorisé le contrôle
addEventListener('keydown',e=>{if(!rpCap())return;if(e.ctrlKey&&e.shiftKey&&e.code==='KeyQ'){e.preventDefault();e.stopImmediatePropagation();return rpEnd()}e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)rpIn({t:'k',c:e.code,d:1})},true);
addEventListener('keyup',e=>{if(!rpCap())return;e.preventDefault();e.stopImmediatePropagation();rpIn({t:'k',c:e.code,d:0})},true);
{const v=$('#rpv'),pos=e=>{const b=v.getBoundingClientRect(),vw=v.videoWidth,vh=v.videoHeight;if(!vw)return null;const s=Math.min(b.width/vw,b.height/vh),w=vw*s,h=vh*s,x=(e.clientX-b.left-(b.width-w)/2)/w,y=(e.clientY-b.top-(b.height-h)/2)/h;return x<0||y<0||x>1||y>1?null:{x,y}};
  v.addEventListener('mousemove',e=>{if(!rpCap())return;if(document.pointerLockElement===v)rpIn({t:'mr',dx:e.movementX,dy:e.movementY});else{const p=pos(e);if(p)rpIn({t:'m',x:p.x,y:p.y})}});
  v.addEventListener('mousedown',e=>{if(!rpCap())return;e.preventDefault();rpIn({t:'b',b:e.button,d:1})});
  v.addEventListener('mouseup',e=>{if(!rpCap())return;e.preventDefault();rpIn({t:'b',b:e.button,d:0})});
  v.addEventListener('wheel',e=>{if(!rpCap())return;e.preventDefault();rpIn({t:'w',dy:e.deltaY})},{passive:false});
  v.addEventListener('contextmenu',e=>e.preventDefault())}
document.addEventListener('input',e=>{if(e.target.id==='rpvol')$('#rpv').volume=e.target.value/100});
// ---- Manette à distance : l'invité envoie sa manette, l'hôte la reçoit (clavier+souris ou manette virtuelle ViGEm) ----
let gpLast='',gpT=0,PADST=null,padKeys=new Set();
setInterval(()=>{if(!rpCap())return;const p=[...(navigator.getGamepads?.()||[])].find(x=>x&&x.connected);if(!p){if(RP.gpOn){RP.gpOn=false;rpViewer()}return}
  const b=p.buttons,q=v=>Math.round(v*32767),dz=v=>Math.abs(v)<.08?0:v;let m=0;
  [0,1,2,3,4,5,8,9,10,11,12,13,14,15,16].forEach((bi,k)=>{if(b[bi]?.pressed)m|=1<<k});
  const o={t:'g',b:m,lt:Math.round((b[6]?.value||0)*255),rt:Math.round((b[7]?.value||0)*255),lx:q(dz(p.axes[0]||0)),ly:q(-dz(p.axes[1]||0)),rx:q(dz(p.axes[2]||0)),ry:q(-dz(p.axes[3]||0))};
  const s=JSON.stringify(o),act=m||o.lt||o.rt||o.lx||o.ly||o.rx||o.ry,t=performance.now();
  if(s!==gpLast||(act&&t-gpT>16)||t-gpT>250){gpLast=s;gpT=t;rpIn(o);if(!RP.gpOn){RP.gpOn=true;rpViewer()}}},8);
function padOn(){RP.pm=db.cfg.padmode||'key';if(RP.pm==='vigem')api.padStart()}
function padRelease(){for(const c of padKeys){const s=SC[c]||[0,0];api.rpInj(`K ${s[0]} 1 ${s[1]}`)}padKeys=new Set();
  if(RP.mb?.l){api.rpInj('M 0 0 4 0');RP.mb.l=false}if(RP.mb?.r){api.rpInj('M 0 0 16 0');RP.mb.r=false}}
function padOff(){padRelease();if(RP.pm==='vigem'){api.padSend('P 0 0 0 0 0 0 0');api.padStop()}RP.pm=null;RP.padT=0}
const PADKEYS=['Space','ShiftLeft','KeyE','KeyR','ControlLeft','KeyF','Tab','Escape','KeyC','KeyV','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
function rpPad(m){if(!RP.ctl)return;const mode=db.cfg.padmode||'key';if(mode==='off')return;RP.padT=Date.now();
  if(mode==='vigem')return api.padSend(`P ${m.b|0} ${m.lt|0} ${m.rt|0} ${m.lx|0} ${m.ly|0} ${m.rx|0} ${m.ry|0}`);
  // clavier + souris : stick gauche = ZQSD, croix = flèches, boutons = touches, stick droit = souris, gâchettes = clics
  const want=new Set(),lx=m.lx/32767,ly=m.ly/32767;
  if(ly>.5)want.add('KeyW');if(ly<-.5)want.add('KeyS');if(lx<-.5)want.add('KeyA');if(lx>.5)want.add('KeyD');
  PADKEYS.forEach((c,i)=>{if((m.b>>i)&1)want.add(c)});
  for(const c of want)if(!padKeys.has(c)&&SC[c])api.rpInj(`K ${SC[c][0]} 0 ${SC[c][1]}`);
  for(const c of padKeys)if(!want.has(c)&&SC[c])api.rpInj(`K ${SC[c][0]} 1 ${SC[c][1]}`);
  padKeys=want;
  const rx=m.rx/32767,ry=m.ry/32767,mag=Math.hypot(rx,ry);
  if(mag>.15){const s=(mag-.15)/.85,k=s*s*22,dx=Math.round(rx/mag*k),dy=Math.round(-ry/mag*k);if(dx||dy)api.rpInj(`M ${dx} ${dy} 1 0`)}
  RP.mb=RP.mb||{l:false,r:false};const l=m.rt>128,r=m.lt>128;
  if(l!==RP.mb.l){RP.mb.l=l;api.rpInj(`M 0 0 ${l?2:4} 0`)}if(r!==RP.mb.r){RP.mb.r=r;api.rpInj(`M 0 0 ${r?8:16} 0`)}}
setInterval(()=>{if(RP.on&&RP.role==='host'&&RP.padT&&Date.now()-RP.padT>600){RP.padT=0;padRelease();if(RP.pm==='vigem')api.padSend('P 0 0 0 0 0 0 0')}},300);
api.onPadMsg(m=>toast('🎮 '+m));
const padSec=()=>{const c=db.cfg,m=c.padmode||'key',st=PADST;
  return`<div class="glass sec"><h3>Manette à distance (Remote Play)</h3><p class=dim>Quand un ami contrôle ton PC avec sa manette, ibis la transforme en :</p><label class=line>Mode<select class=f data-k=cfg.padmode>${[['key','Clavier + souris (sans pilote)'],['vigem','Manette virtuelle Xbox 360 (ViGEm)'],['off','Désactivée']].map(([k,n])=>`<option value=${k} ${m===k?'selected':''}>${n}</option>`).join('')}</select></label>${m==='vigem'?`<p class=dim>Pilote ViGEmBus : ${st?(st.drv?'✅ installé':'❌ non installé'):'…'} · Composant ViGEm.Client : ${st?(st.dll?'✅ présent':'❌ absent'):'…'}</p><div class=acts><button class=f data-a=padinst>⬇ Installer le composant ViGEm.Client</button><button class=f data-a=openurl data-v="https://github.com/nefarius/ViGEmBus/releases">Télécharger le pilote ViGEmBus</button><button class=f data-a=padchk>Vérifier</button></div>`:`<small class=dim>Stick gauche = ZQSD · stick droit = souris · A = Espace · B = Maj · X = E · Y = R · LB = Ctrl · RB = F · gâchettes = clics · croix = flèches · Start = Échap · Back = Tab</small>`}</div>`};
async function resolveCardUrl(){const c=db.profile.card??={},raw=(c.url||'').trim();c.vid=0;
  if(!raw){save();return render()}
  toast('Recherche du GIF…');const r=await api.resolveMedia(raw);
  if(r.error){toast('⚠ '+r.error+' — colle plutôt l’adresse directe du fichier (clic droit sur le GIF › Copier l’adresse de l’image)');return}
  c.url=r.url;c.vid=r.video?1:0;save();render();toast('✅ Bannière mise à jour')}
// ---- Vocal : salons façon Discord (voix en WebRTC de PC à PC, jusqu'à 8 personnes) ----
let VC={room:null,peers:{},mute:false,deaf:false,rooms:[],vols:{}},VCDEV=null;
const vcSend=o=>send({t:'vc',...o});
const vcOf=n=>VC.rooms.find(r=>r.members.some(m=>m.name===n));
function vcApply(){if(VC.mg)VC.mg.gain.value=(VC.mute||VC.deaf)?0:1;if(VC.master)VC.master.gain.value=VC.deaf?0:1;vcDraw()}
async function vcMic(){const c=db.cfg,s=await navigator.mediaDevices.getUserMedia({audio:{deviceId:c.vcIn&&c.vcIn!=='default'?{exact:c.vcIn}:undefined,echoCancellation:c.vcEc!==false,noiseSuppression:c.vcNs!==false,autoGainControl:c.vcAgc!==false,channelCount:1}});
  VC.raw=s;const src=VC.ac.createMediaStreamSource(s),dst=VC.ac.createMediaStreamDestination();VC.ing=VC.ac.createGain();VC.ing.gain.value=(c.vcGain??100)/100;VC.mg=VC.ac.createGain();
  VC.an=VC.ac.createAnalyser();VC.an.fftSize=512;src.connect(VC.ing);VC.ing.connect(VC.an);VC.ing.connect(VC.mg);VC.mg.connect(dst);VC.stream=dst.stream}
function vcPeer(name){if(VC.peers[name])return VC.peers[name];
  const pc=new RTCPeerConnection({iceServers:[...ICE.iceServers,...(soc.ice||[]),...iceCustom()]}),p={pc,q:[]};VC.peers[name]=p;
  VC.stream.getAudioTracks().forEach(t=>pc.addTrack(t,VC.stream));
  pc.onicecandidate=e=>{if(e.candidate)vcSend({op:'sig',to:name,data:{ice:e.candidate.toJSON()}})};
  pc.ontrack=e=>{const st=e.streams[0];p.el=new Audio();p.el.srcObject=st;p.el.muted=true;p.el.play().catch(()=>{});   // active le flux WebRTC dans WebAudio
    const src=VC.ac.createMediaStreamSource(st);p.g=VC.ac.createGain();p.g.gain.value=(VC.vols[name]??100)/100;p.an=VC.ac.createAnalyser();p.an.fftSize=512;src.connect(p.an);src.connect(p.g);p.g.connect(VC.master)};
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'){toast('🎙 Connexion vocale impossible avec '+name);vcDrop(name)}};
  return p}
async function vcOffer(name){const p=vcPeer(name);await p.pc.setLocalDescription(await p.pc.createOffer());vcSend({op:'sig',to:name,data:{sdp:p.pc.localDescription}})}
async function vcSig(from,d){if(!VC.room||!VC.stream)return;const p=vcPeer(from);
  if(d.sdp){await p.pc.setRemoteDescription(d.sdp);for(const c of p.q.splice(0))p.pc.addIceCandidate(c).catch(()=>{});
    if(d.sdp.type==='offer'){await p.pc.setLocalDescription(await p.pc.createAnswer());vcSend({op:'sig',to:from,data:{sdp:p.pc.localDescription}})}}
  else if(d.ice){if(p.pc.remoteDescription)p.pc.addIceCandidate(d.ice).catch(()=>{});else p.q.push(d.ice)}}
function vcDrop(name){const p=VC.peers[name];if(!p)return;try{p.pc.close()}catch{}p.el?.pause();delete VC.peers[name];vcDraw()}
async function vcStart(op){if(VC.room||VC.ac)return toast('Tu es déjà dans un salon');if(soc.st!=='ok')return toast('Connecte-toi d’abord (Réglages › Compte et amis)');
  try{VC.ac=new AudioContext();VC.master=VC.ac.createGain();VC.master.connect(VC.ac.destination);
    if(db.cfg.vcOut&&db.cfg.vcOut!=='default'&&VC.ac.setSinkId)VC.ac.setSinkId(db.cfg.vcOut).catch(()=>{});await vcMic()}
  catch(x){vcCleanup();return toast('Micro inaccessible : '+(x.name||x.message)+' (Paramètres Windows › Confidentialité › Microphone)')}
  if(ws?.readyState!==1){vcCleanup();return toast('🎙 Connexion au serveur perdue : réessaie dans un instant')}
  vcSend(op);VC.wait=setTimeout(()=>{if(!VC.room&&VC.ac){vcCleanup();toast('🎙 Le serveur n’a pas répondu : le salon n’a pas été créé. Le serveur doit être mis à jour (ibis 0.20 ou plus) puis relancé.')}},8000)}
function vcCleanup(){clearTimeout(VC.wait);for(const n of Object.keys(VC.peers))vcDrop(n);VC.raw?.getTracks().forEach(t=>t.stop());try{VC.ac?.close()}catch{}
  VC={room:null,peers:{},mute:VC.mute,deaf:false,rooms:VC.rooms,vols:VC.vols};vcDraw();topbar();music();redraw()}
function vcLeave(){if(!VC.room&&!VC.ac)return;vcSend({op:'leave'});vcCleanup();snd('back')}
function vcState(){vcApply();vcSend({op:'state',mute:VC.mute,deaf:VC.deaf})}
function vcMute(){if(!VC.room)return;if(VC.deaf)return;VC.mute=!VC.mute;snd(VC.mute?'back':'ok');vcState()}
function vcDeaf(){if(!VC.room)return;VC.deaf=!VC.deaf;if(VC.deaf){VC._m=VC.mute;VC.mute=true}else VC.mute=!!VC._m;snd(VC.deaf?'back':'ok');vcState()}
function vcRooms(L){const old=VC.rooms.map(r=>r.id);VC.rooms=L;
  if(VC.room){const r=L.find(x=>x.id===VC.room.id);if(r)VC.room=r;vcDraw()}
  else for(const r of L)if(!old.includes(r.id)&&!r.members.some(x=>x.name===soc.name))notify('🎙',`${r.owner} a ouvert le salon « ${r.name} »`,{k:'fr'});redraw()}
// Salons visibles directement en haut du panneau Amis (créateur compris)
const vcSecHtml=()=>{const here=VC.room?.id;return`<div class=fgh>🎙 Salons vocaux${VC.rooms.length?' — '+VC.rooms.length:''}</div>`+(VC.rooms.map(r=>`<div class="card fr2 vcr${here===r.id?' here':''}"><b>${E(r.name)}</b> <small>${r.members.length}/8</small><br><small>${r.members.map(m=>E(m.name)).join(', ')}</small>${here===r.id?'<div class=acts><small>✅ Tu es dans ce salon</small><button class="f bad" data-a=vcleave>Quitter</button></div>':VC.room?'':`<div class=acts><button class="f primary" data-a=vcjoin data-v="${E(r.id)}">Rejoindre</button></div>`}</div>`).join('')||'<p class=dim>Aucun salon ouvert.</p>')+(VC.room?'':'<div class=acts><button class=f data-a=vcopen>＋ Créer un salon</button></div>')};
function vcDraw(){const el=$('#vc');if(!el)return;if(!VC.room){el.classList.remove('on');el.innerHTML='';return}el.classList.add('on');const r=VC.room;
  el.innerHTML=`<div class=vch><b>🎙 ${E(r.name)}</b><small>${r.members.length} connecté(s)</small></div><div class=vcl>${r.members.map(m=>`<div class="vcp ${m.name===soc.name?'me':''}" data-n="${E(m.name)}" ${m.name!==soc.name?`data-a=vcuser data-v="${E(m.name)}" tabindex=0`:''}>${av(m.name===soc.name?db.profile:(pres[m.name]||{}))}<span>${E(m.name)}</span>${m.deaf?'<i>🔇</i>':m.mute?'<i>🎙✕</i>':''}</div>`).join('')}</div><div class=vcb><button class="f ${VC.mute?'off':''}" data-a=vcmute title="Micro (Ctrl+Alt+M)">${VC.mute?'🎙✕':'🎙'}</button><button class="f ${VC.deaf?'off':''}" data-a=vcdeaf title="Casque (Ctrl+Alt+D)">${VC.deaf?'🔇':'🎧'}</button><button class=f data-a=go data-v=settings title="Réglages vocaux">⚙</button><button class="f bad" data-a=vcleave>📞 Quitter</button></div>`}
// Qui parle : anneau vert autour de l'avatar
setInterval(()=>{if(!VC.room)return;const lvl=an=>{if(!an)return 0;const b=new Uint8Array(an.fftSize);an.getByteTimeDomainData(b);let s=0;for(const v of b){const x=(v-128)/128;s+=x*x}return Math.sqrt(s/b.length)};
  const sp={};sp[soc.name]=!VC.mute&&lvl(VC.an)>.03;for(const[n,p]of Object.entries(VC.peers))sp[n]=lvl(p.an)>.025;
  document.querySelectorAll('#vc .vcp').forEach(el=>el.classList.toggle('sp',!!sp[el.dataset.n]))},100);
api.onVcKey(k=>k==='mute'?vcMute():vcDeaf());
document.addEventListener('input',e=>{const u=e.target.dataset?.vcu;if(u){VC.vols[u]=+e.target.value;const p=VC.peers[u];if(p?.g)p.g.gain.value=e.target.value/100}});
document.addEventListener('change',e=>{if(e.target.dataset?.vcu){db.cfg.vcVols=VC.vols;save()}});
async function vcDevs(){try{const t=await navigator.mediaDevices.getUserMedia({audio:true});t.getTracks().forEach(x=>x.stop())}catch{}const d=await navigator.mediaDevices.enumerateDevices();VCDEV={in:d.filter(x=>x.kind==='audioinput'),out:d.filter(x=>x.kind==='audiooutput')};render()}
const vcSec=()=>{const c=db.cfg,D=VCDEV,ck=(k,t)=>`<label class=line>${t}<input type=checkbox class=f data-k="cfg.${k}" ${c[k]!==false?'checked':''}></label>`,
  opt=(L,cur,w)=>`<option value=default ${!cur||cur==='default'?'selected':''}>Par défaut</option>`+(L||[]).filter(d=>d.deviceId!=='default'&&d.deviceId!=='communications').map((d,i)=>`<option value="${E(d.deviceId)}" ${cur===d.deviceId?'selected':''}>${E(d.label||w+' '+(i+1))}</option>`).join('');
  return`<div class="glass sec"><h3>Vocal</h3><div class=acts><button class=f data-a=vcopen>🎙 Ouvrir les salons</button><button class=f data-a=vcdevs>🔄 Détecter les périphériques audio</button></div><label class=line>Micro<select class=f data-k=cfg.vcIn>${opt(D?.in,c.vcIn,'Micro')}</select></label><label class=line>Sortie vocale<select class=f data-k=cfg.vcOut>${opt(D?.out,c.vcOut,'Sortie')}</select></label><label class=line>Volume du micro<input type=range min=0 max=200 data-k=cfg.vcGain value="${c.vcGain??100}"></label>${ck('vcNs','Suppression du bruit')}${ck('vcEc','Annulation d’écho')}${ck('vcAgc','Gain automatique du micro')}<small class=dim>Raccourcis : Ctrl+Alt+M coupe/active le micro, Ctrl+Alt+D coupe/active le casque. Le choix du micro s’applique au prochain salon. Pour partager ton écran sans écho, choisis une sortie vocale différente de celle du jeu.</small></div>`};
const V={
home(){const G=db.games;
  if(!G.length)return`<div class="glass empty"><h2>Bienvenue 👋</h2><p>Ajoute tes jeux pour remplir ta bibliothèque.</p><div class=acts><button class="f primary" data-a=scan>Scanner Steam</button><button class=f data-a=imp>Importer mes launchers</button><button class=f data-a=exe data-v=pc>+ Jeu (.exe)</button><button class=f data-a=exe data-v=recomp>+ Recomp</button><button class=f data-a=go data-v=settings>Réglages</button></div></div>`;
=======
const secu=()=>{const c=db.cfg;return`<div class="glass sec"><h3>Sécurité</h3>${c.pin?`<p>🔒 Code d’accès activé</p><div class=acts><button class=f data-a=pinset>Changer le code</button><button class=f data-a=pinoff>Désactiver</button><button class=f data-a=lock>Verrouiller maintenant</button></div><label class=line>Verrouillage automatique<select class=f data-k=cfg.autolock>${[['0','Jamais'],['5','Après 5 min'],['15','Après 15 min']].map(([k,n])=>`<option value=${k} ${String(c.autolock||0)===k?'selected':''}>${n}</option>`).join('')}</select></label>`:'<p class=dim>Protège l’ouverture d’ibis avec un code à 4 chiffres.</p><button class=f data-a=pinset>Définir un code</button>'}<small class=dim>Un verrou simple contre les curieux, pas une protection forte.</small></div>`};
const V={
home(){const G=db.games;
  if(!G.length)return`<div class="glass empty"><h2>Bienvenue 👋</h2><p>Ajoute tes jeux pour remplir ta bibliothèque.</p><div class=acts><button class="f primary" data-a=scan>Scanner Steam</button><button class=f data-a=exe data-v=pc>+ Jeu (.exe)</button><button class=f data-a=exe data-v=recomp>+ Recomp</button><button class=f data-a=go data-v=settings>Réglages</button></div></div>`;
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  const last=[...G].filter(g=>g.last).sort((a,b)=>b.last-a.last)[0],rec=[...G].sort((a,b)=>(b.added||0)-(a.added||0)).slice(0,16),fav=G.filter(g=>g.fav),ps=[...new Set(G.map(plat))];
  return`<div class=hero><div class="glass shelf"><div class=sh><small>MA COLLECTION</small><b>${G.length}</b><span>jeux, toutes plateformes</span><button class=f data-a=filter data-v=Tous>Tout parcourir ›</button></div>${G.slice(0,8).map(gc).join('')}</div>
  <div class="glass stat"><small>TA DERNIÈRE AVENTURE</small>${last?`<h3>${E(last.name)}</h3><p class=dim>${plat(last)} · ${fmt(last.ms)}</p><button class="f primary" data-a=play data-v="${E(last.id)}">▶ Reprendre</button>`:'<p class=dim>Lance un jeu pour le voir ici.</p>'}<button class=f data-a=go data-v=stats>📊 Mes statistiques</button></div></div>
  <h2>Mes collections</h2><div class=row>${db.cols.map(ct).join('')}<div class="f card ctile" tabindex=0 data-a=newcol><div class=ci>＋</div><b>Nouvelle collection</b></div></div>
  ${fav.length?`<h2>Favoris</h2><div class=row>${fav.map(gc).join('')}</div>`:''}
  <h2>Ajoutés récemment</h2><div class=row>${rec.map(gc).join('')}</div>
  <h2>Consoles et plateformes</h2><div class=row>${ps.map(p=>`<div class="f card tile" tabindex=0 data-a=filter data-v="${p}"><b>${p}</b><br><small>${G.filter(g=>plat(g)===p).length} jeux</small></div>`).join('')}</div>`},
library(){const ps=['Tous',...new Set(db.games.map(plat))];
  return`<div class=bar><input id=q placeholder="Rechercher un jeu…" value="${E(S.q)}">${ps.map(p=>`<button class="f chipb ${p===S.f?'sel':''}" data-a=filter2 data-v="${p}">${p}</button>`).join('')}</div><div class=grid id=grid>${list()}</div>`},
col(){const c=db.cols.find(x=>x.id===S.col);if(!c)return'';const G=c.games.map(byId).filter(Boolean);
  return`<div class=bar><h2 style="margin:0;flex:1">${c.img?`<img class="av" src="${c.img}"> `:E(c.icon||'📁')+' '}${E(c.name)}</h2><button class=f data-a=addg data-v="${c.id}">＋ Ajouter des jeux</button><button class=f data-a=editcol data-v="${c.id}">✏ Modifier</button><button class=f data-a=delcol data-v="${c.id}">🗑</button></div>${G.length?`<div class=grid>${G.map(gc).join('')}</div>`:'<p class=dim style="padding:20px">Collection vide : ajoute des jeux avec le bouton ci-dessus ou depuis la fiche d’un jeu.</p>'}`},
stats(){const G=db.games,tot=G.reduce((a,g)=>a+(g.ms||0),0),top=[...G].filter(g=>g.ms).sort((a,b)=>b.ms-a.ms).slice(0,8),mx=top[0]?.ms||1,bp={};
  G.forEach(g=>bp[plat(g)]=(bp[plat(g)]||0)+(g.ms||0));
  const day=t=>new Date(t).toDateString(),days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return{d,ms:0}});
  G.forEach(g=>(g.sess||[]).forEach(([s,m])=>{const x=days.find(y=>day(y.d)===day(s));if(x)x.ms+=m}));const dm=Math.max(...days.map(x=>x.ms),1);
  return`<div class=set><div class="glass sec"><h3>Vue d’ensemble</h3><div class=meta><span class="glass chip">⏱ ${fmt(tot)}</span><span class="glass chip">🎮 ${G.filter(g=>g.ms).length}/${G.length} jeux joués</span><span class="glass chip">📚 ${G.reduce((a,g)=>a+(g.sess?.length||0),0)} sessions</span></div></div>
  <div class="glass sec"><h3>Les plus joués</h3>${top.map(g=>`<div class="f brow" tabindex=0 data-a=game data-v="${E(g.id)}"><span>${E(g.name)}</span><i style="--w:${g.ms/mx*100}%"></i><small>${fmt(g.ms)}</small></div>`).join('')||'<p class=dim>Pas encore de temps de jeu.</p>'}</div>
  <div class="glass sec"><h3>Par plateforme</h3>${Object.entries(bp).filter(([,v])=>v).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class=brow><span>${E(k)}</span><i style="--w:${v/tot*100}%"></i><small>${fmt(v)}</small></div>`).join('')||'<p class=dim>—</p>'}</div>
  <div class="glass sec"><h3>14 derniers jours</h3><div class=days>${days.map(x=>`<div class=dcol><i style="--h:${x.ms/dm*100}%"></i><small>${x.d.getDate()}</small></div>`).join('')}</div></div></div>`},
game(){const g=byId(S.id);if(!g)return'';const wf=Object.values(pres).filter(p=>p.on&&p.playing===g.name).map(p=>p.name);
  return`<div class=detail><div><div class=box id=box><div class=in id=boxin><div class=fr>${ph(g.name)}${g.cover?`<img src="${E(g.cover)}">`:''}</div><div class=bk></div></div></div><small>Glisse pour faire tourner</small></div>
  <div class="info glass"><span class=tag>${plat(g)}</span><h1>${E(g.name)}</h1><div class=meta><span class="glass chip">⏱ ${fmt(g.ms)}</span><span class="glass chip">📅 ${g.last?new Date(g.last).toLocaleDateString('fr-FR'):'—'}</span></div>
  ${wf.length?`<p>👥 ${E(wf.join(', '))} y joue en ce moment</p>`:''}
  <div class=acts><button class="f primary big" data-a=play data-v="${E(g.id)}">▶ Jouer</button><button class=f data-a=fav data-v="${E(g.id)}">${g.fav?'★':'☆'} Favori</button><button class=f data-a=gcol data-v="${E(g.id)}">📁 Collections</button><button class=f data-a=invite data-v="${E(g.id)}">👥 Inviter un ami</button><button class=f data-a=art1 data-v="${E(g.id)}">🔍 Chercher une pochette</button><button class=f data-a=art data-v="${E(g.id)}">🖼 Choisir une image</button><button class=f data-a=del data-v="${E(g.id)}">🗑 Retirer</button></div>
<<<<<<< HEAD
  ${g.type==='rom'?`<p class=dim>Émulateur : ${CONS[g.con][0]} ${db.emus[g.con]?.exe?'✔':'— à configurer dans Réglages'}</p>`:''}<p class=dim>${E(g.path||g.dir||(g.appid?'Steam #'+g.appid:plat(g)))}</p></div></div>${gx(g)}`},
profile(){const P=db.profile,G=db.games;
  return`<div class=set><div class=pstk>${cardHTML()}</div><div class="glass sec"><div class=big2>${av(P,'xl')}</div><div class=acts><button class=f data-a=photo>📷 Changer la photo</button><button class=f data-a=photoanim>🎞 Photo animée…</button>${P.anim?'<button class=f data-a=rmanim>Retirer l’animation</button>':''}${P.photo||P.anim?'<button class=f data-a=rmphoto>Retirer</button>':''}</div><label>Pseudo<input class=f data-k=profile.name value="${E(P.name)}"></label><label>Emoji (si pas de photo)<input class=f data-k=profile.emoji value="${E(P.emoji)}" maxlength=4></label><label>Statut<input class=f data-k=profile.status value="${E(P.status)}"></label><p>🎮 ${G.length} jeux · ⏱ ${fmt(G.reduce((a,g)=>a+(g.ms||0),0))} · ★ ${G.filter(g=>g.fav).length} favoris</p></div>${cardSec()}</div>`},
settings(){const c=db.cfg,ck=(k,t)=>`<label class=line>${t}<input type=checkbox class=f data-k="cfg.${k}" ${c[k]?'checked':''}></label>`;
  return`<div class=set><div class="glass sec"><h3>Apparence</h3><div class=acts>${THEMES.map(([id,n,col])=>`<button class="f chipb ${(c.theme||'nuit')===id?'sel':''}" data-a=theme data-v=${id}><span style="color:${col}">●</span> ${n}</button>`).join('')}</div><label class=line>Couleur d’accent<input type=color data-k=cfg.acc value="${c.acc||'#4fd1c5'}"></label><label class=line>Flou du verre<input type=range min=0 max=60 data-k=cfg.blur value="${c.blur??26}"></label>${ck('acrylic','Acrylic Windows 11 (redémarrage requis)')}${ck('noanim','Réduire les animations')}</div>
  <div class="glass sec"><h3>Bibliothèque</h3><label class=line>Dossier Steam supplémentaire<input class=f data-k=cfg.steam value="${E(c.steam||'')}" placeholder="D:\\SteamLibrary"></label><div class=acts><button class=f data-a=scan>Scanner Steam</button><button class=f data-a=exe data-v=pc>+ Jeu (.exe)</button><button class=f data-a=exe data-v=recomp>+ Recomp (.exe)</button></div><label class=line>Clé API SteamGridDB<input type=password class=f data-k=cfg.sgdb value="${E(c.sgdb||'')}" placeholder="Colle ta clé ici"></label><div class=acts><button class=f data-a=artall>🔄 Récupérer les pochettes manquantes</button><button class=f data-a=artredo>♻ Refaire les pochettes auto</button><button class=f data-a=openurl data-v="https://www.steamgriddb.com/profile/preferences/api">Obtenir une clé (gratuit)</button></div><label class=line>Clé API RAWG (infos des jeux hors Steam)<input type=password class=f data-k=cfg.rawg value="${E(c.rawg||'')}" placeholder="Optionnel"></label><div class=acts><button class=f data-a=openurl data-v="https://rawg.io/apidocs">Obtenir une clé (gratuit)</button></div><small class=dim>Les images sont téléchargées une seule fois et gardées en local.</small></div>
  ${impSec()}
  <div class="glass sec"><h3>Émulateurs</h3>${Object.keys(CONS).map(k=>`<div class=line><b style="width:90px">${k}</b><small style="flex:1">${CONS[k][0]} ${db.emus[k]?.exe?'✔':''}</small><button class=f data-a=emu data-v="${k}">Exécutable</button><button class=f data-a=roms data-v="${k}">Scanner ROMs</button></div><input class=f data-k="emus.${k}.args" value="${E(db.emus[k]?.args??CONS[k][2])}">`).join('')}</div>
  ${vcSec()}${padSec()}${secu()}${deco()}${perf()}${sons()}<div class="glass sec"><h3>Compte et amis</h3><label class=line>Serveur<input class=f data-k=cfg.server value="${E(c.server||'')}" placeholder="ws://localhost:8787"></label>${soc.st==='ok'?`<p>✅ Connecté en tant que <b>${E(soc.name)}</b></p><button class=f data-a=logout>Se déconnecter</button>`:`<p class=dim>${soc.st==='conn'?'Connexion…':'Non connecté'}${soc.err?' · ⚠ '+E(soc.err):''}</p><label class=line>Pseudo<input id=sn class=f value="${E(c.user||db.profile.name||'')}"></label><label class=line>Mot de passe<input id=sp type=password class=f></label><label class=line>Code d’invitation du serveur (si demandé)<input id=si class=f></label><div class=acts><button class="f primary" data-a=login>Se connecter</button><button class=f data-a=register>Créer le compte</button></div>`}<label>Serveur TURN perso pour le Remote Play (optionnel ; une ligne par serveur : adresse|utilisateur|mot de passe)<textarea class=f rows=2 data-k=cfg.turn placeholder="turn:mon-serveur:3478|ibis|motdepasse">${E(c.turn||'')}</textarea></label><label class=line>Notifications (amis qui jouent, messages, invitations)<input type=checkbox class=f data-k=cfg.notif ${c.notif!==false?'checked':''}></label></div>
  <div class="glass sec"><h3>Système</h3>${ck('step','Réduire le launcher pendant le jeu')}<button class=f data-a=full>Plein écran (F11)</button></div>${upd()}</div>`}};

function topbar(){$('#top').innerHTML=`${S.stack.length?'<button data-a=back>←</button>':''}<button class=chip data-a=go data-v=profile>${av(db.profile)} ${E(db.profile.name)}</button>${now?`<span class="glass chip">▶ ${E(now.name)}</span>`:''}${RP.on?`<span class="glass chip">📺 ${E(RP.peer)}${RP.up?' · connecté':' · connexion…'}${RP.role==='host'?(RP.ctl?' · contrôle ON':' · contrôle OFF'):''}</span><button data-a=rpstop>⏹</button>`:''}${AUS.state==='ready'?'<button class="chip primary" data-a=auinst>⬆ Redémarrer pour mettre à jour</button>':''}<div id=mp class="glass chip mp"></div><span class=sp></span><span id=clock class="glass chip">${clk()}</span><button data-a=nc class=bell title="Notifications">🔔${NC.unseen?` <b class=bdg>${NC.unseen}</b>`:''}</button><button data-a=vcopen title="Salons vocaux">${VC.room?'🎙● '+E(VC.room.name.slice(0,14)):'🎙'}</button><button data-a=fp title="Amis (Y)">👥 ${online()}${badge()?` <b class=bdg>${badge()}</b>`:''}</button>${db.cfg.pin?'<button data-a=lock>🔒</button>':''}<button data-a=home>⌂</button><button data-a=go data-v=settings>⚙</button><button data-a=full>⛶</button><button data-a=min>—</button><button data-a=quit>⏻</button>`;mediaUpdate()}
function render(){$('#view').innerHTML=V[S.v]();topbar();
  if(S.v==='game'){bindBox();setBg(byId(S.id))}
  if(FP.open)fpRender();music()}
function go(v){if(locked)return;if(v==='friends')return fpOpen();if(v===S.v)return render();S.stack.push({v:S.v,id:S.id});S.v=v;vt(()=>{render();($('#view .f,#view button,#view input')||{}).focus?.({preventScroll:true})})}
=======
  ${g.type==='rom'?`<p class=dim>Émulateur : ${CONS[g.con][0]} ${db.emus[g.con]?.exe?'✔':'— à configurer dans Réglages'}</p>`:''}<p class=dim>${E(g.path||'Steam #'+g.appid)}</p></div></div>${gx(g)}`},
friends(){const c=S.chat,F=soc.friends,ms=(db.chats?.[c]||[]).map(m=>`<div class="m ${m.me?'me':''}">${E(m.x)}</div>`).join('');
  if(soc.st!=='ok')return`<div class="glass empty"><h2>Amis</h2><p>${soc.st==='conn'?'Connexion au serveur…':'Connecte-toi pour retrouver tes amis et discuter.'}</p>${soc.err?`<p>⚠ ${E(soc.err)}</p>`:''}<button class="f primary" data-a=go data-v=settings>Réglages › Compte</button></div>`;
  return`<div class=social><div class="glass flist"><div class=line><input id=nf placeholder="Ajouter un ami (pseudo)" style="flex:1;min-width:0"><button class=f data-a=addf>＋</button></div>
  ${inv.map((x,i)=>`<div class="card fr2"><b>🎮 ${E(x.from)}</b><br><small>t’invite à jouer à ${E(x.game)}</small><div class=acts><button class="f primary" data-a=joininv data-v=${i}>Rejoindre</button><button class=f data-a=ignoreinv data-v=${i}>Ignorer</button></div></div>`).join('')}
  ${soc.pending.map(n=>`<div class="card fr2"><b>👥 ${E(n)}</b><br><small>veut être ton ami</small><div class=acts><button class="f primary" data-a=faccept data-v="${E(n)}">Accepter</button><button class=f data-a=fdecline data-v="${E(n)}">Refuser</button></div></div>`).join('')}
  ${F.map(n=>{const p=pres[n]||{};return`<div class="f card fr2" tabindex=0 data-a=chat data-v="${E(n)}"><span class="dot ${p.on?'on':''}"></span>${av(p)} <b>${E(n)}</b><br><small>${p.on?(p.playing?'🎮 '+E(p.playing):'En ligne')+(p.status?' · '+E(p.status):''):'Hors ligne'}</small></div>`}).join('')||'<p class=dim>Aucun ami pour l’instant : ajoute un pseudo.</p>'}</div>
  <div class="glass chat">${c?`<div class=line><b>${E(c)}</b><button class=f data-a=rmf data-v="${E(c)}">Retirer</button></div><div class=msgs id=msgs>${ms}</div><div class=line><input id=mi style="flex:1" placeholder="Message…"><button class="f primary" data-a=send>Envoyer</button></div>`:'<p class=dim>Choisis un ami pour discuter.</p>'}</div></div>`},
profile(){const P=db.profile,G=db.games;
  return`<div class="glass sec set"><div class=big2>${av(P,'xl')}</div><div class=acts><button class=f data-a=photo>📷 Changer la photo</button>${P.photo?'<button class=f data-a=rmphoto>Retirer</button>':''}</div><label>Pseudo<input class=f data-k=profile.name value="${E(P.name)}"></label><label>Emoji (si pas de photo)<input class=f data-k=profile.emoji value="${E(P.emoji)}" maxlength=4></label><label>Statut<input class=f data-k=profile.status value="${E(P.status)}"></label><p>🎮 ${G.length} jeux · ⏱ ${fmt(G.reduce((a,g)=>a+(g.ms||0),0))} · ★ ${G.filter(g=>g.fav).length} favoris</p></div>`},
settings(){const c=db.cfg,ck=(k,t)=>`<label class=line>${t}<input type=checkbox class=f data-k="cfg.${k}" ${c[k]?'checked':''}></label>`;
  return`<div class=set><div class="glass sec"><h3>Apparence</h3><div class=acts>${THEMES.map(([id,n,col])=>`<button class="f chipb ${(c.theme||'nuit')===id?'sel':''}" data-a=theme data-v=${id}><span style="color:${col}">●</span> ${n}</button>`).join('')}</div><label class=line>Couleur d’accent<input type=color data-k=cfg.acc value="${c.acc||'#4fd1c5'}"></label><label class=line>Flou du verre<input type=range min=0 max=60 data-k=cfg.blur value="${c.blur??26}"></label>${ck('acrylic','Acrylic Windows 11 (redémarrage requis)')}${ck('noanim','Réduire les animations')}</div>
  <div class="glass sec"><h3>Bibliothèque</h3><label class=line>Dossier Steam supplémentaire<input class=f data-k=cfg.steam value="${E(c.steam||'')}" placeholder="D:\\SteamLibrary"></label><div class=acts><button class=f data-a=scan>Scanner Steam</button><button class=f data-a=exe data-v=pc>+ Jeu (.exe)</button><button class=f data-a=exe data-v=recomp>+ Recomp (.exe)</button></div><label class=line>Clé API SteamGridDB<input type=password class=f data-k=cfg.sgdb value="${E(c.sgdb||'')}" placeholder="Colle ta clé ici"></label><div class=acts><button class=f data-a=artall>🔄 Récupérer les pochettes manquantes</button><button class=f data-a=artredo>♻ Refaire les pochettes auto</button><button class=f data-a=openurl data-v="https://www.steamgriddb.com/profile/preferences/api">Obtenir une clé (gratuit)</button></div><label class=line>Clé API RAWG (infos des jeux hors Steam)<input type=password class=f data-k=cfg.rawg value="${E(c.rawg||'')}" placeholder="Optionnel"></label><div class=acts><button class=f data-a=openurl data-v="https://rawg.io/apidocs">Obtenir une clé (gratuit)</button></div><small class=dim>Les images sont téléchargées une seule fois et gardées en local.</small></div>
  <div class="glass sec"><h3>Émulateurs</h3>${Object.keys(CONS).map(k=>`<div class=line><b style="width:90px">${k}</b><small style="flex:1">${CONS[k][0]} ${db.emus[k]?.exe?'✔':''}</small><button class=f data-a=emu data-v="${k}">Exécutable</button><button class=f data-a=roms data-v="${k}">Scanner ROMs</button></div><input class=f data-k="emus.${k}.args" value="${E(db.emus[k]?.args??CONS[k][2])}">`).join('')}</div>
  ${secu()}${deco()}${perf()}${sons()}<div class="glass sec"><h3>Compte et amis</h3><label class=line>Serveur<input class=f data-k=cfg.server value="${E(c.server||'')}" placeholder="ws://localhost:8787"></label>${soc.st==='ok'?`<p>✅ Connecté en tant que <b>${E(soc.name)}</b></p><button class=f data-a=logout>Se déconnecter</button>`:`<p class=dim>${soc.st==='conn'?'Connexion…':'Non connecté'}${soc.err?' · ⚠ '+E(soc.err):''}</p><label class=line>Pseudo<input id=sn class=f value="${E(c.user||db.profile.name||'')}"></label><label class=line>Mot de passe<input id=sp type=password class=f></label><div class=acts><button class="f primary" data-a=login>Se connecter</button><button class=f data-a=register>Créer le compte</button></div>`}<label class=line>Notifications (amis qui jouent, messages, invitations)<input type=checkbox class=f data-k=cfg.notif ${c.notif!==false?'checked':''}></label></div>
  <div class="glass sec"><h3>Système</h3>${ck('step','Réduire le launcher pendant le jeu')}<button class=f data-a=full>Plein écran (F11)</button></div></div>`}};

function topbar(){$('#top').innerHTML=`${S.stack.length?'<button data-a=back>←</button>':''}<button class=chip data-a=go data-v=profile>${av(db.profile)} ${E(db.profile.name)}</button>${now?`<span class="glass chip">▶ ${E(now.name)}</span>`:''}<div id=mp class="glass chip mp"></div><span class=sp></span><span id=clock class="glass chip">${clk()}</span><button data-a=go data-v=friends>👥 ${online()}${badge()?` <b class=bdg>${badge()}</b>`:''}</button>${db.cfg.pin?'<button data-a=lock>🔒</button>':''}<button data-a=home>⌂</button><button data-a=go data-v=settings>⚙</button><button data-a=full>⛶</button><button data-a=min>—</button><button data-a=quit>⏻</button>`;mediaUpdate()}
function render(){$('#view').innerHTML=V[S.v]();topbar();
  if(S.v==='game'){bindBox();setBg(byId(S.id))}
  if(S.v==='friends'&&$('#msgs'))$('#msgs').scrollTop=1e9;music()}
function go(v){if(locked)return;if(v===S.v)return render();S.stack.push({v:S.v,id:S.id});S.v=v;vt(()=>{render();($('#view .f,#view button,#view input')||{}).focus?.({preventScroll:true})})}
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
function back(){if(locked)return;if(oskT)return oskClose();const p=S.stack.pop();if(!p)return;snd('back');S.v=p.v;S.id=p.id;vt(render)}
function setBg(g){if((db.cfg.bgmode||'jeu')!=='jeu')return;const u=g?.bg||g?.cover;if(u&&u!==bgUrl){bgUrl=u;$('#bg').style.backgroundImage=`url("${u}")`}}
function bindBox(){const b=$('#box'),n=$('#boxin');let x=0,d=0,dr=0;b.onpointerdown=e=>{dr=1;n.style.animation='none';x=e.clientX-d;b.setPointerCapture(e.pointerId)};b.onpointermove=e=>{if(dr){d=e.clientX-x;n.style.transform=`rotateY(${d*.6}deg)`}};b.onpointerup=()=>dr=0}

async function scanSteam(){const r=await api.steam(db.cfg.steam||'');let n=0;for(const x of r)if(!byId(x.id)){db.games.push({...x,added:Date.now()});n++}save();toast(`${r.length} jeux Steam trouvés, ${n} ajoutés`);render()}
<<<<<<< HEAD

// ---------- Import des autres launchers (Epic, GOG, Xbox / Game Pass, EA, Ubisoft, Battle.net) ----------
let IMP={last:null,err:null,busy:0,fresh:[],sel:new Set()};
const impSec=()=>`<div class="glass sec"><h3>Autres launchers</h3><p class=dim>ibis détecte les jeux installés d’Epic Games, GOG, Xbox / Game Pass, EA, Ubisoft Connect et Battle.net, puis les lance via leur launcher.</p><div class=lgrid>${LAU.map(t=>{const n=IMP.last?.[t],er=IMP.err?.[t];return`<div class="glass lt ${IMP.busy?'busy':''}" style="--c:${PL[t][1]}"><i>${PL[t][0][0]}</i><span><b>${PL[t][0]}</b><small>${er?'⚠ erreur':n==null?'—':n?n+' jeu'+(n>1?'x':''):'aucun jeu'}</small></span></div>`}).join('')}</div><div class=acts><button class="f primary" data-a=imp>${IMP.busy?'Détection…':'🔍 Détecter mes jeux'}</button></div><label class=line>Détecter les nouveaux jeux au démarrage<input type=checkbox class=f data-k=cfg.autoimp ${db.cfg.autoimp?'checked':''}></label><small class=dim>Les pochettes manquantes sont récupérées via SteamGridDB (clé ci-dessous). Un jeu absent ? Lance son launcher une fois, ou ajoute son .exe à la main.</small></div>`;
const s2=n=>n>1?'s':'';
function impAdd(L){for(const g of L)if(!byId(g.id))db.games.push({...g,added:Date.now()});save();render();if(db.cfg.sgdb)fetchArt()}
async function impScan(auto){
  if(IMP.busy)return;IMP.busy=1;if(!auto){toast('Détection des launchers…');if(S.v==='settings')render()}
  const r=await api.launchers();IMP.busy=0;
  if(!r||r.error){if(S.v==='settings')render();return auto?0:toast('Erreur : '+(r?.error||'inconnue'))}
  IMP.last=r.counts;IMP.err=r.errors;
  const fresh=r.games.filter(g=>!byId(g.id));
  if(auto){if(fresh.length){impAdd(fresh);toast(`${fresh.length} nouveau${s2(fresh.length)} jeu${fresh.length>1?'x':''} détecté${s2(fresh.length)}`)}return}
  if(S.v==='settings')render();
  if(!fresh.length)return toast(r.games.length?'Tout est déjà dans ta bibliothèque ✔':r.ps?'Aucun jeu trouvé sur ce PC':'Impossible de lire le registre Windows (PowerShell bloqué ?)');
  IMP.fresh=fresh;IMP.sel=new Set(fresh.map(g=>g.id));impSheet()}
function impSheet(){M={imp:1};const n=IMP.fresh.length;
  const grp=LAU.map(t=>{const L=IMP.fresh.filter(g=>g.type===t);return L.length?`<div class=imph style="--c:${PL[t][1]}"><span>${PL[t][0]}</span><small>${L.length}</small><button class=f data-a=igrp data-v=${t}>Tout / rien</button></div>${L.map(g=>`<button class="f mrow ${IMP.sel.has(g.id)?'sel':''}" data-a=itog data-v="${E(g.id)}"><i>${IMP.sel.has(g.id)?'✔':'＋'}</i> ${E(g.name)}</button>`).join('')}`:''}).join('');
  modal(`<h3>${n} jeu${n>1?'x':''} trouvé${s2(n)}</h3><p class=dim>Décoche ce que tu ne veux pas dans ta bibliothèque.</p><div class=ml>${grp}</div><div class=acts><button class="f primary" id=iadd data-a=iadd>Ajouter (${IMP.sel.size})</button><button class=f data-a=mclose>Annuler</button></div>`)}
const impSync=()=>{document.querySelectorAll('#modal [data-a=itog]').forEach(b=>{const on=IMP.sel.has(b.dataset.v);b.classList.toggle('sel',on);b.querySelector('i').textContent=on?'✔':'＋'});const a=$('#iadd');if(a){a.textContent=`Ajouter (${IMP.sel.size})`;a.disabled=!IMP.sel.size}};
=======
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
async function play(id){const g=byId(id),o={...g};
  if(g.type==='rom'){const m=db.emus[g.con];if(!m?.exe)return toast('Configure d’abord '+CONS[g.con][0]+' dans Réglages');o.emu={exe:m.exe,args:m.args||CONS[g.con][2]}}
  let gm=null;
  if(db.cfg.gm){gm=gmOpt();const run=await api.gmRunning(gm.kill);
    if(!run.length)gm.kill=[];else if(db.cfg.ask!==false){const c=await ask(run);if(!c)return;if(c==='skip')gm.kill=[]}}
  g.last=Date.now();now=g;save();send({t:'play',playing:g.name});topbar();music();
<<<<<<< HEAD
  const opt=db.cfg.opt!==false?optOpt():null;if(opt?.ui)gaming(true);
  const r=await api.launch(o,!!db.cfg.step,gm,opt);if(r?.error){now=null;gaming(false);send({t:'play',playing:null});topbar();music();return toast(r.error)}if(opt)toast('⚡ Optimisation active : '+[opt.prio&&'priorité élevée',opt.gpu&&'GPU performant',opt.gm&&'Mode jeu Windows',opt.ui&&'ibis en veille'].filter(Boolean).join(', '));if(r?.n)toast(`Mode jeu : ${r.n} application(s) fermée(s), ${(r.freed/2**30).toFixed(1)} Go libérés`)}
api.onEnd(({id,ms})=>{const g=byId(id);if(g&&ms>0){g.ms=(g.ms||0)+ms;(g.sess??=[]).push([Date.now()-ms,ms]);if(g.sess.length>300)g.sess.shift()}now=null;gaming(false);save();send({t:'play',playing:null});render()});

// Social : comptes, amis, présence, chat, invitations (serveur ibis)
let soc={st:'off',name:'',friends:[],pending:[],err:''},inv=[],FP={open:false,tab:'list',q:''},NC={open:false,items:[],unseen:0},unr={};
const ago=ts=>{const m=Math.floor((Date.now()-ts)/6e4);return m<1?'à l’instant':m<60?m+' min':m<1440?Math.floor(m/60)+' h':Math.floor(m/1440)+' j'};
const send=o=>ws?.readyState===1&&ws.send(JSON.stringify(o));
const badge=()=>inv.length+soc.pending.length+Object.values(unr).reduce((a,b)=>a+b,0);
// Image fixe carrée (grande + miniature) tirée d'un GIF / WebP : c'est ce que voient les amis, sans animation
async function staticFrame(u){const i=new Image();i.src=u;await i.decode();const s=Math.min(i.width,i.height),c=document.createElement('canvas'),x=c.getContext('2d'),
  f=n=>{c.width=c.height=n;x.drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,n,n);return c.toDataURL('image/jpeg',n>100?.88:.8)};return{big:f(192),thumb:f(64)}}
// ---- Carte de profil personnalisable : fond GIF / image / vidéo + stats au choix ----
const CST=[['hours','⏱','Heures de jeu'],['week','📅','Cette semaine'],['games','🎮','Jeux'],['friends','👥','Amis'],['online','🟢','Amis en ligne'],['fav','★','Favoris'],['top','🏆','Jeu n°1'],['sess','🔁','Sessions'],['last','🕹','Dernier jeu']];
const hh=ms=>ms<36e5?Math.round(ms/6e4)+' min':(ms/36e5).toFixed(ms<36e6?1:0)+' h';
function cardVal(id){const G=db.games,wk=Date.now()-7*864e5;
  if(id==='hours')return hh(G.reduce((a,g)=>a+(g.ms||0),0));
  if(id==='week')return hh(G.reduce((a,g)=>a+(g.sess||[]).reduce((b,[s,m])=>b+(s>=wk?m:0),0),0));
  if(id==='games')return G.length;
  if(id==='friends')return soc.st==='ok'?soc.friends.length:(db.profile.fn??0);
  if(id==='online')return soc.st==='ok'?online():'—';
  if(id==='fav')return G.filter(g=>g.fav).length;
  if(id==='top'){const t=[...G].filter(g=>g.ms).sort((a,b)=>b.ms-a.ms)[0];return t?t.name:'—'}
  if(id==='sess')return G.reduce((a,g)=>a+(g.sess||[]).length,0);
  if(id==='last'){const t=[...G].filter(g=>g.last).sort((a,b)=>b.last-a.last)[0];return t?t.name:'—'}
  return'—'}
const cardCfg=()=>{const c=db.profile.card||{};return{...c,stats:c.stats||['hours','games','friends'],layout:c.layout||'row',color:c.color||'#ffffff',dim:Number(c.dim??35)}};
function cardHTML(sm){const c=cardCfg(),P=db.profile,src=c.url||c.media,vid=src&&(/\.(mp4|webm)(\?|$)/i.test(src)||(c.url&&c.vid)),
  bg=src?(vid?`<video src="${E(src)}" autoplay loop muted playsinline></video>`:`<img src="${E(src)}" alt="" referrerpolicy="no-referrer">`):'';
  return`<div class="pcard pc-${c.layout}${sm?' pc-sm':''}" style="--pc:${E(c.color)};--dim:${c.dim/100}">${bg}<div class=pcc><div class=pch>${av(P)}<span class=fn><b>${E(P.name)}</b><small>${E(c.title||P.status||'')}</small></span></div><div class=pcg>${c.stats.map(id=>{const m=CST.find(x=>x[0]===id);return m?`<div class=pst><b>${E(cardVal(id))}</b><small>${m[1]} ${m[2]}</small></div>`:''}).join('')}</div></div></div>`}
const cardSec=()=>{const c=cardCfg();
  return`<div class="glass sec"><h3>Bannière et carte de profil</h3><small class=dim>La bannière est le fond de ta carte (aperçu fixé en haut de la page).</small>
  <div class=acts><button class="f primary" data-a=cardpick>🎞 Choisir une bannière (GIF, image, vidéo)…</button>${c.media||c.url?'<button class=f data-a=cardrm>Retirer la bannière</button>':''}</div>
  <label>…ou colle le lien d’un GIF<input class=f data-k=profile.card.url value="${E(c.url||'')}" placeholder="https://…/mon.gif"></label>
  <label>Phrase sous ton pseudo<input class=f data-k=profile.card.title value="${E(c.title||'')}" placeholder="Ex. : Chasseur de platines" maxlength=40></label>
  <div><b>Stats affichées</b><div class=acts style="margin-top:6px">${CST.map(([id,ic,n])=>`<button class="f chipb ${c.stats.includes(id)?'sel':''}" data-a=cardstat data-v=${id}>${ic} ${n}</button>`).join('')}</div></div>
  <label class=line>Disposition<select class=f data-k=profile.card.layout>${[['row','Ligne'],['grid','Grille'],['center','Centré']].map(([v,n])=>`<option value=${v} ${c.layout===v?'selected':''}>${n}</option>`).join('')}</select></label>
  <label class=line>Couleur du texte<input type=color data-k=profile.card.color value="${E(c.color)}"></label>
  <label class=line>Assombrir le fond<input type=range min=0 max=80 data-k=profile.card.dim value="${c.dim}"></label>
  <small class=dim>Les GIF restent animés. Les stats sont calculées sur ce PC ; pour l’instant, seule ta propre carte est visible (profil et panneau Amis).</small></div>`};
// Notifications : bannière en haut + historique (cloche). t = « 💬 pseudo » ou juste « 💬 », b = texte, o = {k:type,v:valeur} pour l'action au clic
let NID=0;
function notify(t,b,o={}){if(db.cfg.notif===false)return;
  let ic='🔔',ti=t,bo=b||'';const m=/^(\S{1,4})\s+(.+)$/.exec(t);
  if(!/\s/.test(t)&&t.length<=4){ic=t;ti=b||'';bo=''}else if(m){ic=m[1];ti=m[2]}
  const n={id:++NID,ic,ti,bo,ts:Date.now(),k:o.k,v:o.v,seen:0};NC.items.unshift(n);NC.items.length=Math.min(NC.items.length,40);NC.unseen++;
  snd('notif');nbShow(n);if(NC.open)ncRender();topbar();
  if(o.k!=='upd'&&(document.hidden||now))api.notify(ic+' '+ti,bo)}
function nbShow(n){const h=$('#nb');if(!h)return;const e=document.createElement('div');e.className='nb glass';e.dataset.a='nbgo';e.dataset.v=n.id;
  e.innerHTML=`<i>${E(n.ic)}</i><span><b>${E(n.ti)}</b>${n.bo?`<small>${E(n.bo.slice(0,90))}</small>`:''}</span><button data-a=nbx data-v=${n.id} aria-label=Fermer>✕</button>`;
  h.prepend(e);while(h.children.length>3)h.lastChild.remove();setTimeout(()=>nbHide(e),5000)}
function nbHide(e){if(!e.isConnected)return;e.classList.add('out');setTimeout(()=>e.remove(),300)}
const ncRow=n=>`<div class="f ni ${n.seen?'':'new'}" tabindex=0 data-a=ncgo data-v=${n.id}><i>${E(n.ic)}</i><span><b>${E(n.ti)}</b>${n.bo?`<small>${E(n.bo.slice(0,120))}</small>`:''}</span><small class=ago>${ago(n.ts)}</small></div>`;
function ncRender(){const e=$('#np');if(e)e.innerHTML=`<div class=line><h3>Notifications</h3>${NC.items.length?'<button class=f data-a=ncclear>Tout effacer</button>':''}</div><div class=nl>${NC.items.map(ncRow).join('')||'<p class=dim>Aucune notification.</p>'}</div>`}
function ncOpen(){if(locked)return;if(FP.open)fpClose();NC.open=true;ncRender();$('#np').classList.add('on');NC.items.forEach(n=>n.seen=1);NC.unseen=0;topbar();setTimeout(()=>($('#np .f')||{}).focus?.({preventScroll:true}),60)}
function ncClose(){NC.open=false;$('#np')?.classList.remove('on')}
function ncAct(n){ncClose();if(!n)return;if(n.k==='chat')fpOpen('list',n.v);else if(n.k==='req')fpOpen('req',null);else if(n.k==='fr')fpOpen('list',null);else if(n.k==='upd')go('settings')}
// Panneau Amis (façon Epic Games) : onglets Amis / Demandes / Ajouter, discussion dans le panneau
const fpRow=n=>{const p=pres[n]||{},u=unr[n]||0;return`<div class="f frow ${p.on?'':'off'}" tabindex=0 data-a=chat data-v="${E(n)}"><span class=avw>${av(p)}<i class="pd ${p.on?'on':''}"></i></span><span class=fn><b>${E(n)}</b><small>${p.on?(p.playing?'🎮 '+E(p.playing):'En ligne')+(p.status?' · '+E(p.status):''):'Hors ligne'}</small></span>${vcOf(n)?'<i class=vcb2 title="En vocal">🎙</i>':''}${u?`<b class=bdg>${u}</b>`:''}</div>`};
function fpList(){const q=FP.q.toLowerCase(),L=soc.friends.filter(n=>n.toLowerCase().includes(q)),
  on=L.filter(n=>pres[n]?.on).sort((a,b)=>(!!pres[b].playing-!!pres[a].playing)||a.localeCompare(b)),off=L.filter(n=>!pres[n]?.on).sort((a,b)=>a.localeCompare(b));
  if(!soc.friends.length)return'<p class=dim>Aucun ami pour l’instant. Va dans « Ajouter » pour envoyer une demande.</p>';
  if(!L.length)return'<p class=dim>Aucun résultat.</p>';
  return(on.length?`<div class=fgh>En ligne — ${on.length}</div>`+on.map(fpRow).join(''):'')+(off.length?`<div class=fgh>Hors ligne — ${off.length}</div>`+off.map(fpRow).join(''):'')}
function fpHTML(){const F=soc.friends,
  head=`<div class=fph><div class=fn><h3>Amis</h3><small>${soc.st==='ok'?online()+' en ligne · '+F.length+' ami'+(F.length>1?'s':''):'Non connecté'}</small></div><button class="f ib" data-a=fpclose aria-label=Fermer>✕</button></div>`;
  if(soc.st!=='ok')return head+`<div class=fpb><p>${soc.st==='conn'?'Connexion au serveur…':'Connecte-toi pour retrouver tes amis et discuter.'}</p>${soc.err?`<p>⚠ ${E(soc.err)}</p>`:''}<button class="f primary" data-a=fpset>Réglages › Compte</button></div>`;
  const c=S.chat;
  if(c){const p=pres[c]||{},ms=(db.chats?.[c]||[]).map(m=>`<div class="m ${m.me?'me':''}"${m.ts?` title="${E(new Date(m.ts).toLocaleString('fr-FR'))}"`:''}>${E(m.x)}</div>`).join('');
    return`<div class=fph><button class="f ib" data-a=chatback aria-label=Retour>←</button><span class=avw>${av(p)}<i class="pd ${p.on?'on':''}"></i></span><div class=fn><b>${E(c)}</b><small>${p.on?(p.playing?'🎮 '+E(p.playing):'En ligne'):'Hors ligne'}</small></div><button class="f ib" data-a=fpclose aria-label=Fermer>✕</button></div>
    <div class=fpa><button class=f data-a=rphost data-v="${E(c)}">📺 Partager mon écran</button><button class=f data-a=rmask data-v="${E(c)}">Retirer</button></div>
    <div class="msgs fpm" id=msgs>${ms||'<p class=dim>Aucun message. Dis bonjour 👋</p>'}</div><div class=fpi><input id=mi class=f placeholder="Message…" autocomplete=off><button class="f primary" data-a=send>Envoyer</button></div>`}
  const np=soc.pending.length+inv.length,tab=(id,t,n)=>`<button class="f tab ${FP.tab===id?'sel':''}" data-a=fptab data-v=${id}>${t}${n?` <b class=bdg>${n}</b>`:''}</button>`,
    tabs=`<div class=tabs>${tab('list','Amis',Object.values(unr).reduce((a,b)=>a+b,0))}${tab('req','Demandes',np)}${tab('add','Ajouter')}</div>`;
  let body;
  if(FP.tab==='req')body=`<div class=fpb>${inv.map((x,i)=>`<div class="card fr2"><b>${x.rp?'📺':'🎮'} ${E(x.from)}</b><br><small>${x.rp?'partage son écran'+(x.game?' ('+E(x.game)+')':''):'t’invite à jouer à '+E(x.game)}</small><div class=acts><button class="f primary" data-a=${x.rp?'rpwatch':'joininv'} data-v=${i}>${x.rp?'Regarder':'Rejoindre'}</button><button class=f data-a=ignoreinv data-v=${i}>Ignorer</button></div></div>`).join('')}${soc.pending.map(n=>`<div class="card fr2"><b>👥 ${E(n)}</b><br><small>veut être ton ami</small><div class=acts><button class="f primary" data-a=faccept data-v="${E(n)}">Accepter</button><button class=f data-a=fdecline data-v="${E(n)}">Refuser</button></div></div>`).join('')}${np?'':'<p class=dim>Aucune demande en attente.</p>'}</div>`;
  else if(FP.tab==='add')body=`<div class=fpb><p>Ajoute un ami avec son pseudo ibis.</p><div class=line><input id=nf class=f placeholder="Pseudo de ton ami" autocomplete=off style="flex:1;min-width:0"><button class="f primary" data-a=addf>Envoyer</button></div><small class=dim>Ton pseudo : <b>${E(soc.name)}</b></small></div>`;
  else body=`<div class=fpb>${cardHTML(1)}${vcSecHtml()}<input id=fq class=f placeholder="Rechercher un ami" value="${E(FP.q)}" autocomplete=off><div id=fl>${fpList()}</div></div>`;
  return head+tabs+body}
function fpRender(){const el=$('#fp');if(!el)return;const a=document.activeElement,id=a&&el.contains(a)&&a.id;el.innerHTML=fpHTML();
  const m=$('#msgs');if(m)m.scrollTop=1e9;if(id){const e=document.getElementById(id);if(e&&e!==document.activeElement)e.focus({preventScroll:true})}}
function fpOpen(tab,chat){if(locked)return;if(NC.open)ncClose();FP.open=true;if(tab)FP.tab=tab;if(chat!==undefined){S.chat=chat;if(chat)unr[chat]=0}
  fpRender();$('#fp').classList.add('on');topbar();setTimeout(()=>($('#fp #mi,#fp .tab.sel')||{}).focus?.({preventScroll:true}),60)}
function fpClose(){FP.open=false;$('#fp').classList.remove('on');topbar()}
const fpToggle=()=>FP.open?fpClose():fpOpen();
function redraw(full){const ty=document.activeElement?.tagName==='INPUT'&&document.activeElement.value;if(FP.open&&!ty)fpRender();if(full&&S.v==='settings'&&!ty)render();else topbar();if(NC.open)ncRender()}
function sendProfile(){send({t:'profile',emoji:db.profile.emoji,photo:db.profile.thumb||'',status:db.profile.status})}
function connect(mode,name,pw,invite){const old=ws;ws=null;old?.close();pres={};soc={st:'off',name:'',friends:[],pending:[],err:''};
  if(!db.cfg.server||(!mode&&!(db.cfg.user&&db.cfg.token)))return redraw(true);
  let w;try{w=ws=new WebSocket(db.cfg.server)}catch{soc.err='Adresse du serveur invalide';return redraw(true)}
  soc.st='conn';
  w.onopen=()=>send(mode?{t:'auth',mode,name,pw,invite}:{t:'auth',mode:'token',name:db.cfg.user,token:db.cfg.token});
=======
  const r=await api.launch(o,!!db.cfg.step,gm);if(r?.n)toast(`Mode jeu : ${r.n} application(s) fermée(s), ${(r.freed/2**30).toFixed(1)} Go libérés`)}
api.onEnd(({id,ms})=>{const g=byId(id);if(g){g.ms=(g.ms||0)+ms;(g.sess??=[]).push([Date.now()-ms,ms]);if(g.sess.length>300)g.sess.shift()}now=null;save();send({t:'play',playing:null});render()});

// Social : comptes, amis, présence, chat, invitations (serveur ibis)
let soc={st:'off',name:'',friends:[],pending:[],err:''},inv=[];
const send=o=>ws?.readyState===1&&ws.send(JSON.stringify(o));
const badge=()=>inv.length+soc.pending.length;
function notify(t,b){if(db.cfg.notif===false)return;snd('notif');toast(t+' '+b);if(document.hidden||now)api.notify(t,b)}
function redraw(full){const ty=document.activeElement?.tagName==='INPUT'&&document.activeElement.value;if(S.v==='friends'&&!ty)render();else if(full&&S.v==='settings'&&!ty)render();else topbar()}
function sendProfile(){send({t:'profile',emoji:db.profile.emoji,photo:db.profile.thumb||'',status:db.profile.status})}
function connect(mode,name,pw){const old=ws;ws=null;old?.close();pres={};soc={st:'off',name:'',friends:[],pending:[],err:''};
  if(!db.cfg.server||(!mode&&!(db.cfg.user&&db.cfg.token)))return redraw(true);
  let w;try{w=ws=new WebSocket(db.cfg.server)}catch{soc.err='Adresse du serveur invalide';return redraw(true)}
  soc.st='conn';
  w.onopen=()=>send(mode?{t:'auth',mode,name,pw}:{t:'auth',mode:'token',name:db.cfg.user,token:db.cfg.token});
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}onSoc(m)};
  w.onerror=()=>{if(ws===w)soc.err='Serveur injoignable'};
  w.onclose=()=>{if(ws!==w)return;if(soc.st==='ok')soc.st='conn';if(db.cfg.token)setTimeout(()=>{if(ws===w)connect()},5000);else soc.st='off';redraw(true)};
  redraw(true)}
function onSoc(m){
<<<<<<< HEAD
  if(m.t==='authok'){if(VC.room||VC.ac){vcCleanup();toast('🎙 Connexion au serveur perdue : tu as quitté le salon')}soc={st:'ok',name:m.name,friends:m.friends,pending:m.pending,err:'',ice:m.ice||[]};db.cfg.user=m.name;db.cfg.token=m.token;db.profile.fn=m.friends.length;save();sendProfile();if(now)send({t:'play',playing:now.name});if(m.pending.length)notify('👥',m.pending.length+' demande(s) d’ami en attente',{k:'req'});redraw(true)}
  else if(m.t==='autherr'){soc.err=m.msg;soc.st='off';delete db.cfg.token;save();toast('⚠ '+m.msg);const w=ws;ws=null;w?.close();redraw(true)}
  else if(m.t==='friends'){db.profile.fn=m.friends.length;soc={...soc,friends:m.friends,pending:m.pending};for(const n of Object.keys(pres))if(!m.friends.includes(n))delete pres[n];redraw(true)}
  else if(m.t==='pres'){const p=pres[m.name];pres[m.name]=m;if(p&&m.playing&&p.playing!==m.playing)notify('🎮',`${m.name} joue à ${m.playing}`,{k:'fr'});redraw()}
  else if(m.t==='chat'){((db.chats??={})[m.from]??=[]).push({x:m.x,ts:m.ts});db.chats[m.from]=db.chats[m.from].slice(-100);save();if(FP.open&&S.chat===m.from&&!document.hidden){}else{unr[m.from]=(unr[m.from]||0)+1;notify('💬 '+m.from,m.x,{k:'chat',v:m.from})}redraw()}
  else if(m.t==='freq'){soc.pending=m.pending;notify('👥',m.from+' veut devenir ton ami',{k:'req'});redraw(true)}
  else if(m.t==='invite'){inv.push({from:m.from,game:m.game,gid:m.gid});notify('🎮',`${m.from} t’invite à jouer à ${m.game}`,{k:'req'});redraw()}
  else if(m.t==='vcrooms')vcRooms(m.rooms);
  else if(m.t==='vcjoined'){clearTimeout(VC.wait);VC.room=m.room;VC.mute=VC.mute&&false;snd('ok');vcDraw();topbar();music();redraw();if(m.room.owner===soc.name&&!(m.peers||[]).length)toast(`🎙 Salon « ${m.room.name} » créé : tes amis le voient dans leur liste`);for(const n of m.peers||[])vcOffer(n).catch(x=>api.log('VC '+x))}
  else if(m.t==='vcpeer'){snd('notif');vcDraw()}
  else if(m.t==='vcleft'){vcDrop(m.name);snd('back')}
  else if(m.t==='vcsig')vcSig(m.from,m.data).catch(x=>api.log('VC '+x));
  else if(m.t==='rp')onRp(m);
  else if(m.t==='info'||m.t==='err')toast(m.msg)}
function sendMsg(){const i=$('#mi'),x=i?.value.trim();if(!x||!S.chat||soc.st!=='ok')return;send({t:'chat',to:S.chat,x});((db.chats??={})[S.chat]??=[]).push({me:1,x,ts:Date.now()});db.chats[S.chat]=db.chats[S.chat].slice(-100);save();fpRender();$('#mi')?.focus()}
function addFriend(){const i=$('#nf'),n=i?.value.trim();if(n&&soc.st==='ok'){send({t:'freq',to:n});i.value='';toast('Demande envoyée à '+n)}}

// Actions
document.addEventListener('click',async e=>{if(NC.open&&!e.target.closest('#np,[data-a=nc]'))ncClose();if(e.target.id==='modal'){modal();M=null;return}const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,v=el.dataset.v;if(a!=='back')snd(a==='play'?'play':'ok');
  const A={go:()=>go(v),home:()=>{S.stack=[];S.v='home';vt(render)},back,game:()=>{S.id=v;go('game');autoMeta(v)},filter:()=>{S.f=v;S.q='';go('library')},filter2:()=>{S.f=v;render()},play:()=>play(v),
    fav:()=>{const g=byId(v);g.fav=!g.fav;save();render()},
    art:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','webp']}]);if(p){byId(v).cover=toUrl(p);save();render()}},
    del:()=>{db.games=db.games.filter(g=>g.id!==v);db.cols.forEach(c=>c.games=c.games.filter(i=>i!==v));save();back()},scan:scanSteam,imp:()=>impScan(),
    itog:el=>{IMP.sel.has(v)?IMP.sel.delete(v):IMP.sel.add(v);impSync()},
    igrp:()=>{const L=IMP.fresh.filter(g=>g.type===v),all=L.every(g=>IMP.sel.has(g.id));L.forEach(g=>all?IMP.sel.delete(g.id):IMP.sel.add(g.id));impSync()},
    iadd:()=>{const L=IMP.fresh.filter(g=>IMP.sel.has(g.id));modal();M=null;if(!L.length)return render();impAdd(L);toast(`${L.length} jeu${L.length>1?'x':''} ajouté${s2(L.length)}`+(db.cfg.sgdb?' · recherche des pochettes…':''))},
=======
  if(m.t==='authok'){soc={st:'ok',name:m.name,friends:m.friends,pending:m.pending,err:''};db.cfg.user=m.name;db.cfg.token=m.token;save();sendProfile();if(now)send({t:'play',playing:now.name});if(m.pending.length)notify('👥',m.pending.length+' demande(s) d’ami en attente');redraw(true)}
  else if(m.t==='autherr'){soc.err=m.msg;soc.st='off';delete db.cfg.token;save();toast('⚠ '+m.msg);const w=ws;ws=null;w?.close();redraw(true)}
  else if(m.t==='friends'){soc={...soc,friends:m.friends,pending:m.pending};for(const n of Object.keys(pres))if(!m.friends.includes(n))delete pres[n];redraw(true)}
  else if(m.t==='pres'){const p=pres[m.name];pres[m.name]=m;if(p&&m.playing&&p.playing!==m.playing)notify('🎮',`${m.name} joue à ${m.playing}`);redraw()}
  else if(m.t==='chat'){((db.chats??={})[m.from]??=[]).push({x:m.x,ts:m.ts});db.chats[m.from]=db.chats[m.from].slice(-100);save();if(S.v!=='friends'||S.chat!==m.from)notify('💬 '+m.from,m.x);redraw()}
  else if(m.t==='freq'){soc.pending=m.pending;notify('👥',m.from+' veut devenir ton ami');redraw(true)}
  else if(m.t==='invite'){inv.push({from:m.from,game:m.game,gid:m.gid});notify('🎮',`${m.from} t’invite à jouer à ${m.game}`);redraw()}
  else if(m.t==='info'||m.t==='err')toast(m.msg)}
function sendMsg(){const i=$('#mi'),x=i?.value.trim();if(!x||!S.chat||soc.st!=='ok')return;send({t:'chat',to:S.chat,x});((db.chats??={})[S.chat]??=[]).push({me:1,x,ts:Date.now()});db.chats[S.chat]=db.chats[S.chat].slice(-100);save();render();$('#mi')?.focus()}
function addFriend(){const i=$('#nf'),n=i?.value.trim();if(n&&soc.st==='ok'){send({t:'freq',to:n});i.value=''}}

// Actions
document.addEventListener('click',async e=>{if(e.target.id==='modal'){modal();M=null;return}const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,v=el.dataset.v;if(a!=='back')snd(a==='play'?'play':'ok');
  const A={go:()=>go(v),home:()=>{S.stack=[];S.v='home';vt(render)},back,game:()=>{S.id=v;go('game');autoMeta(v)},filter:()=>{S.f=v;S.q='';go('library')},filter2:()=>{S.f=v;render()},play:()=>play(v),
    fav:()=>{const g=byId(v);g.fav=!g.fav;save();render()},
    art:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','webp']}]);if(p){byId(v).cover=toUrl(p);save();render()}},
    del:()=>{db.games=db.games.filter(g=>g.id!==v);db.cols.forEach(c=>c.games=c.games.filter(i=>i!==v));save();back()},scan:scanSteam,
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
    exe:async()=>{const p=await api.pick('file',[{name:'Exécutable',extensions:['exe','bat','lnk']}]);if(!p)return;db.games.push({id:v+':'+Date.now(),type:v,name:p.split(/[\\/]/).pop().replace(/\.\w+$/,''),path:p,added:Date.now()});save();toast('Jeu ajouté');render();if(db.cfg.sgdb)fetchArt()},
    emu:async()=>{const p=await api.pick('file',[{name:'Émulateur',extensions:['exe','bat']}]);if(!p)return;for(const k in CONS)if(CONS[k][0]===CONS[v][0])db.emus[k]={args:CONS[k][2],...db.emus[k],exe:p};save();render()},
    roms:async()=>{const d=await api.pick('dir');if(!d)return;const fs=await api.roms(d,CONS[v][1].split(','));let n=0;
      for(const p of fs)if(!byId('rom:'+p)){db.games.push({id:'rom:'+p,type:'rom',con:v,path:p,name:p.split(/[\\/]/).pop().replace(/\.\w+$/,'').replace(/\s*[\(\[].*?[\)\]]/g,''),added:Date.now()});n++}
      save();toast(`${n} jeux ${v} ajoutés`);if(db.cfg.sgdb&&n)fetchArt()},
<<<<<<< HEAD
    addf:addFriend,chat:()=>{FP.open=true;S.chat=v;unr[v]=0;fpRender();$('#fp').classList.add('on');topbar();$('#mi')?.focus()},chatback:()=>{S.chat=null;fpRender()},fptab:()=>{FP.tab=v;S.chat=null;fpRender()},fp:fpToggle,fpclose:fpClose,fpset:()=>{fpClose();go('settings')},
    nc:()=>NC.open?ncClose():ncOpen(),ncclear:()=>{NC.items=[];NC.unseen=0;ncRender();topbar()},ncgo:()=>ncAct(NC.items.find(n=>n.id==v)),nbgo:el=>{nbHide(el);ncAct(NC.items.find(n=>n.id==v))},nbx:el=>nbHide(el.closest('.nb')),
    rmask:()=>modal(`<h3>Retirer ${E(v)} ?</h3><p class=dim>Vous ne serez plus amis sur ibis.</p><div class=acts><button class="f primary" data-a=rmf data-v="${E(v)}">Retirer</button><button class=f data-a=mclose>Annuler</button></div>`),
    rmf:()=>{send({t:'fremove',name:v});S.chat=null;modal();M=null;fpRender()},
=======
    addf:addFriend,chat:()=>{S.chat=v;render();$('#mi')?.focus()},
    rmf:()=>{send({t:'fremove',name:v});S.chat=null},
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
    col:()=>{S.col=v;go('col')},newcol:()=>colForm(),editcol:()=>colForm(v),
    delcol:()=>{db.cols=db.cols.filter(x=>x.id!==v);save();back()},
    addg:()=>gameModal(v),gcol:()=>gcolModal(v),mclose:()=>{modal();M=null;render()},csave,
    cimg:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','bmp','gif']}]),r=p&&await api.avatar(p);if(r){M.img=r.big;toast('Image choisie')}},
    cnoimg:()=>{M.img='';toast('Image retirée')},
    tog:el=>{const c=db.cols.find(x=>x.id===M.cid),on=!c.games.includes(v);c.games=on?[...c.games,v]:c.games.filter(i=>i!==v);save();el.classList.toggle('sel',on);el.querySelector('i').textContent=on?'✔':'＋'},
    gtog:el=>{const c=db.cols.find(x=>x.id===v),on=!c.games.includes(M.gid);c.games=on?[...c.games,M.gid]:c.games.filter(i=>i!==M.gid);save();el.classList.toggle('sel',on);el.querySelector('i').textContent=on?'✔':'＋'},
    art1:()=>artPicker(v),assearch:artSearch,
    mprev:()=>api.media('prev'),mnext:()=>api.media('next'),
    mtog:()=>{api.media('toggle');if(media){media.st=media.st==='Playing'?'Paused':'Playing';mAt=performance.now();mediaUpdate();mediaPlayState()}},
    meta:async()=>{const g=byId(v);toast('Recherche des infos…');const r=await api.meta({type:g.type,appid:g.appid,name:g.name},db.cfg.rawg||'');g.metaTried=1;
      if(r?.error)toast('Erreur : '+r.error);else if(!r)toast(g.type==='steam'?'Aucune info trouvée':'Aucune info : ajoute une clé RAWG ou remplis à la main (✏ Modifier)');
      else{const e=g.meta?.edited?{desc:g.meta.desc,genres:g.meta.genres,year:g.meta.year,dev:g.meta.dev,edited:1}:{};g.meta={...r,...e};toast('Infos récupérées')}save();render()},
    editmeta:()=>metaForm(v),
    msave:()=>{const g=byId(M.mid);g.meta={...(g.meta||{}),desc:$('#md').value.trim(),genres:$('#mg').value.split(',').map(s=>s.trim()).filter(Boolean),year:$('#my').value.trim(),dev:$('#mdv').value.trim(),edited:1};save();modal();M=null;render()},
    shot:()=>{const own=(byId(S.id).shots||[]).includes(v);modal(`<img class=bigimg src="${E(v)}"><div class=acts>${own?`<button class=f data-a=delshot data-v="${E(v)}">🗑 Supprimer</button>`:''}<button class="f primary" data-a=mclose>Fermer</button></div>`)},
    delshot:()=>{const g=byId(S.id);g.shots=(g.shots||[]).filter(u=>u!==v);save();modal();M=null;render()},
    addshot:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','webp','bmp','gif']}]);if(p){(byId(v).shots??=[]).push(toUrl(await api.copy(p,'shots')));save();render()}},
    addlog:()=>addLog(v),
    dellog:el=>{const g=byId(v);g.log=(g.log||[]).filter(l=>String(l.d)!==el.dataset.w);save();render()},
<<<<<<< HEAD
    login:()=>connect('login',$('#sn').value.trim(),$('#sp').value),register:()=>connect('register',$('#sn').value.trim(),$('#sp').value,$('#si')?.value.trim()),
=======
    login:()=>connect('login',$('#sn').value.trim(),$('#sp').value),register:()=>connect('register',$('#sn').value.trim(),$('#sp').value),
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
    logout:()=>{delete db.cfg.token;save();const w=ws;ws=null;w?.close();soc={st:'off',name:'',friends:[],pending:[],err:''};pres={};render()},
    faccept:()=>send({t:'faccept',name:v}),fdecline:()=>send({t:'fdecline',name:v}),
    invite:()=>{if(soc.st!=='ok')return toast('Connecte-toi d’abord (Réglages › Compte et amis)');const on=soc.friends.filter(n=>pres[n]?.on);
      modal(`<h3>Inviter à jouer</h3>${on.length?`<div class=ml>${on.map(n=>`<button class="f mrow" data-a=sendinv data-v="${E(n)}" data-w="${E(v)}">${av(pres[n])} ${E(n)}</button>`).join('')}</div>`:'<p class=dim>Aucun ami en ligne pour l’instant.</p>'}<button class=f data-a=mclose>Fermer</button>`)},
    sendinv:el=>{const g=byId(el.dataset.w);send({t:'invite',to:v,game:g.name,gid:g.id});toast('Invitation envoyée à '+v);modal();M=null},
    joininv:()=>{const x=inv[v];if(!x)return;inv.splice(v,1);const g=byId(x.gid)||db.games.find(y=>y.name.toLowerCase()===x.game.toLowerCase());if(g)play(g.id);else toast('Tu n’as pas « '+x.game+' » dans ta bibliothèque');redraw(true)},
<<<<<<< HEAD
    ignoreinv:()=>{const x=inv[v];if(x?.rp)rpSend(x.from,'decline');inv.splice(v,1);render()},
=======
    ignoreinv:()=>{inv.splice(v,1);render()},
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
    pk:()=>lockKey(v),lock:()=>lockShow(),
    pinset:()=>modal(`<h3>Code d’accès</h3><label>Nouveau code (4 chiffres)<input id=pn class=f type=password inputmode=numeric maxlength=4></label><label>Confirmer<input id=pn2 class=f type=password inputmode=numeric maxlength=4></label><div class=acts><button class="f primary" data-a=pinsave>Enregistrer</button><button class=f data-a=mclose>Annuler</button></div>`),
    pinsave:async()=>{const a=$('#pn').value,b=$('#pn2').value;if(!/^\d{4}$/.test(a))return toast('Le code doit faire exactement 4 chiffres');if(a!==b)return toast('Les deux codes sont différents');await pinSet(a);modal();M=null;toast('Code enregistré');render()},
    pinoff:()=>{delete db.cfg.pin;save();render()},
<<<<<<< HEAD
    diag:async()=>{await api.diag();toast('Diagnostic copié : colle-le dans la conversation')},
    vcopen:()=>modal(`<h3>🎙 Salons vocaux</h3>${VC.room?`<p>Tu es dans <b>${E(VC.room.name)}</b></p><button class=f data-a=vcleave>📞 Quitter le salon</button>`:''}<div class=ml>${VC.rooms.map(r=>`<div class="card fr2"><b>${E(r.name)}</b> <small>par ${E(r.owner)} · ${r.members.length}/8</small><br><small>${r.members.map(m=>E(m.name)).join(', ')}</small>${VC.room?.id===r.id?'':`<div class=acts><button class="f primary" data-a=vcjoin data-v="${E(r.id)}">Rejoindre</button></div>`}</div>`).join('')||'<p class=dim>Aucun salon ouvert par tes amis pour l’instant.</p>'}</div>${VC.room?'':`<label class=line><input id=vcn class=f placeholder="Nom du nouveau salon" style="flex:1" maxlength=32><button class="f primary" data-a=vccreate>＋ Créer</button></label>`}<button class=f data-a=mclose>Fermer</button>`),
    vccreate:()=>{const n=$('#vcn').value.trim();modal();M=null;vcStart({op:'create',name:n})},
    vcjoin:()=>{modal();M=null;vcStart({op:'join',id:v})},
    vcleave:()=>{modal();M=null;vcLeave()},vcmute:vcMute,vcdeaf:vcDeaf,vcdevs:vcDevs,
    vcuser:()=>modal(`<h3>${E(v)}</h3><label class=line>Volume de ${E(v)}<input type=range min=0 max=200 value="${VC.vols[v]??100}" data-vcu="${E(v)}"></label><small class=dim>0 % = muet pour toi, 100 % = normal, 200 % = plus fort.</small><button class=f data-a=mclose>Fermer</button>`),
    padchk:async()=>{PADST=await api.padStatus();render()},
    padinst:()=>modal(`<h3>Installer le composant ViGEm.Client</h3><p>ibis va télécharger le paquet <b>Nefarius.ViGEm.Client</b> (licence MIT) depuis nuget.org et en copier deux fichiers dans son dossier de données. Le pilote <b>ViGEmBus</b> doit aussi être installé (bouton « Télécharger le pilote »).</p><div class=acts><button class="f primary" data-a=padinstgo>Télécharger et installer</button><button class=f data-a=mclose>Annuler</button></div>`),
    padinstgo:async()=>{modal();M=null;toast('Téléchargement du composant…');const r=await api.padInstall();toast(r.ok?'✅ Composant installé':'Erreur : '+r.error);PADST=await api.padStatus();render()},
    rphost:async()=>{if(RP.on)return toast('Un partage est déjà en cours');if(soc.st!=='ok'||!pres[v]?.on)return toast(v+' n’est pas en ligne');toast('Recherche des écrans…');const L=await api.rpSources();M={rpf:v};
      let devs=[];try{const t=await navigator.mediaDevices.getUserMedia({audio:true});t.getTracks().forEach(x=>x.stop());devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId!=='default'&&d.deviceId!=='communications')}catch{}
      modal(`<h3>Partager avec ${E(v)}</h3><div class=srcs>${L.map(s=>`<button class="f src" data-a=rppick data-v="${E(s.id)}"><img src="${s.thumb}"><small>${E(s.name.slice(0,34))}</small></button>`).join('')}</div><label class=line>Qualité<select id=rq class=f><option value="720,30,4000">720p · 30 i/s (léger)</option><option value="1080,30,8000" selected>1080p · 30 i/s</option><option value="1080,60,12000">1080p · 60 i/s (rapide)</option></select></label><label class=line>Son partagé<select id=ra class=f><option value="loop">Tout le son du PC (inclut Discord)</option><option value="none">Aucun son</option>${devs.map((d,i)=>`<option value="dev:${E(d.deviceId)}">${E(d.label||'Périphérique '+(i+1))}</option>`).join('')}</select></label><label class=line>Autoriser le contrôle clavier/souris dès le début<input id=rc type=checkbox class=f></label><small class=dim>${VC.room?'⚠ Tu es en vocal : choisis un périphérique audio ou « Aucun son » pour éviter que tes amis s’entendent en écho. ':''}Choisis l’écran entier ou la fenêtre du jeu. Ctrl+Alt+C active/coupe le contrôle à tout moment, Ctrl+Alt+R arrête le partage.</small><button class=f data-a=mclose>Annuler</button>`)},
    rppick:()=>{const[h,fps,kb]=$('#rq').value.split(',').map(Number),ctl=$('#rc').checked,aud=$('#ra').value,peer=M.rpf;modal();M=null;rpHostStart(peer,v,h,fps,kb,ctl,aud)},
    rpwatch:()=>{const x=inv[v];if(!x)return;inv.splice(v,1);if(RP.on)return toast('Un partage est déjà en cours');RP={on:true,role:'guest',peer:x.from,ctl:false,up:false};rpSend(x.from,'accept');topbar();music();rpViewer(true);$('#rp').classList.add('wait');rpLog('En attente de '+x.from+'…');setTimeout(()=>{if(RP.on&&RP.role==='guest'&&!RP.pc){toast(x.from+' n’a pas répondu');rpEnd()}},45000)},
    rpstop:()=>rpEnd(),rpquit:()=>rpEnd(),rprel:()=>$('#rpv').requestPointerLock(),
    bk:()=>modal(`<h3>Créer une sauvegarde</h3><p>Bibliothèque, collections, profil, réglages, pochettes, captures, fonds et musiques perso, dans un seul fichier .zip.</p><label class=line>Inclure mes clés API (SteamGridDB, RAWG)<input id=bkkeys type=checkbox class=f></label><small class=dim>Le code d’accès et la session du compte ne sont jamais inclus.</small><div class=acts><button class="f primary" data-a=bkgo>Choisir où enregistrer…</button><button class=f data-a=mclose>Annuler</button></div>`),
    bkgo:async()=>{const keys=$('#bkkeys').checked;modal();M=null;toast('Sauvegarde en cours…');const r=await api.backup({keys});if(r.canceled)return;toast(r.error?'Erreur : '+r.error:'✅ Sauvegarde créée ('+(r.size/1048576).toFixed(1)+' Mo)')},
    rs:()=>modal(`<h3>Restaurer une sauvegarde</h3><p>Ta bibliothèque, tes collections, ton profil et tes réglages actuels seront remplacés par ceux de la sauvegarde. Une copie de sécurité de l’état actuel est faite automatiquement.</p><div class=acts><button class="f primary" data-a=rsgo>Choisir la sauvegarde…</button><button class=f data-a=mclose>Annuler</button></div>`),
    rsgo:async()=>{modal();M=null;const r=await api.restore();if(r.canceled)return;if(r.error)return toast('Erreur : '+r.error);toast('✅ Sauvegarde restaurée, rechargement…');setTimeout(()=>location.reload(),900)},
    bkdir:()=>api.bkdir(),auchk:()=>api.auCheck(),auinst:()=>api.auInstall(),
    upd:async()=>{toast('Lecture de la mise à jour…');const r=await api.updInspect();if(r.canceled)return;if(r.error)return toast('Erreur : '+r.error);UPD=r;
      modal(`<h3>Mise à jour ${E(r.from)} → ${E(r.to)}</h3><pre class=notes>${E(r.notes)}</pre>${r.depsChanged?'<p>⚠ Cette version change les dépendances : après l’installation, ferme ibis puis lance <b>npm install</b> et <b>npm start</b>.</p>':''}<div class=acts><button class="f primary" data-a=updgo>Installer</button><button class=f data-a=mclose>Annuler</button></div>`)},
    updgo:async()=>{const r=await api.updApply(UPD.tmp,UPD.root);if(r.error)return toast('Erreur : '+r.error);
      modal(`<h3>Mise à jour installée ✅</h3><p>${r.depsChanged?'Ferme ibis, puis lance <b>npm install</b> et <b>npm start</b>.':'ibis redémarre dans un instant…'}</p>`);if(!r.depsChanged)setTimeout(()=>api.relaunch(),1500)},
    rb:async()=>{const L=await api.rollbacks();modal(`<h3>Revenir à une version précédente</h3>${L.length?`<div class=ml>${L.map(x=>`<button class="f mrow" data-a=rbgo data-v="${E(x.name)}">${E(x.ver)} <small>${new Date(x.ts).toLocaleString('fr-FR')}</small></button>`).join('')}</div>`:'<p class=dim>Aucune version enregistrée pour l’instant : elles sont créées à chaque mise à jour.</p>'}<button class=f data-a=mclose>Fermer</button>`)},
    rbgo:async()=>{const r=await api.rollback(v);if(r.error)return toast('Erreur : '+r.error);modal(`<h3>Version restaurée ✅</h3><p>ibis redémarre dans un instant…</p>`);setTimeout(()=>api.relaunch(),1500)},
    mustest:()=>{startGen('menu',Math.max(.3,(db.cfg.mvol??35)/100));toast('Test de l’ambiance (5 s)…');clearTimeout(mtm);mtm=setTimeout(musicNow,5000)},
    theme:()=>{db.cfg.theme=v;delete db.cfg.acc;save();look();render()},
    wallimg:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','webp','gif']}]);if(!p)return;db.cfg.bgimg=toUrl(await api.copy(p,'walls'));db.cfg.bgmode='image';save();applyBg();render()},
    wallvid:async()=>{const p=await api.pick('file',[{name:'Vidéo',extensions:['mp4','webm']}]);if(!p)return;db.cfg.bgvid=toUrl(await api.copy(p,'walls'));db.cfg.bgmode='video';save();$('#bgv').addEventListener('loadedmetadata',e=>{const w=e.target.videoWidth;if(w>2560)toast(`Vidéo en ${w}×${e.target.videoHeight} : très lourde pour un fond d’écran. Une version 1080p sera plus fluide et reboucle plus sûrement.`)},{once:true});applyBg();render()},
=======
    mustest:()=>{startGen('menu',Math.max(.3,(db.cfg.mvol??35)/100));toast('Test de l’ambiance (5 s)…');clearTimeout(mtm);mtm=setTimeout(musicNow,5000)},
    theme:()=>{db.cfg.theme=v;delete db.cfg.acc;save();look();render()},
    wallimg:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','webp','gif']}]);if(!p)return;db.cfg.bgimg=toUrl(await api.copy(p,'walls'));db.cfg.bgmode='image';save();applyBg();render()},
    wallvid:async()=>{const p=await api.pick('file',[{name:'Vidéo',extensions:['mp4','webm']}]);if(!p)return;db.cfg.bgvid=toUrl(await api.copy(p,'walls'));db.cfg.bgmode='video';save();applyBg();render()},
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
    muspick:async()=>{const p=await api.pick('file',[{name:'Audio',extensions:['mp3','ogg','wav','flac','m4a']}]);if(!p)return;(db.cfg.mus??={})[v]=await api.copy(p,'music');save();music();render()},
    musreset:()=>{delete db.cfg.mus?.[v];save();music();render()},
    osk:()=>oskKey(v),
    gmpick:gmPicker,askyes:()=>{const r=askR;askR=null;modal();r?.('kill')},asknow:()=>{const r=askR;askR=null;modal();r?.('skip')},
    gmtog:el=>{const L=kl(),i=L.findIndex(x=>x.toLowerCase()===v.toLowerCase());i<0?L.push(v):L.splice(i,1);db.cfg.kill=L.join(', ');save();el.classList.toggle('sel',i<0);el.querySelector('i').textContent=i<0?'✔':'＋'},
    asgame:async()=>{M.sgid=v;const r=await api.artgrids(v,db.cfg.sgdb);if(r.error)return toast('Erreur SteamGridDB : '+r.error);
      $('#ar').innerHTML=(r.length?`<div class=thumbs>${r.map(x=>`<button class="f th" data-a=aspick data-v="${E(x.url)}"><img src="${E(x.thumb)}"></button>`).join('')}</div>`:'<p class=dim>Aucune pochette pour ce jeu.</p>')+'<button class=f data-a=assearch>← Retour aux résultats</button>'},
    aspick:async()=>{toast('Téléchargement…');const r=await api.artapply(M.sgid,v,db.cfg.sgdb);if(r.error)return toast('Erreur : '+r.error);const g=byId(M.pg);g.cover=r.cover?toUrl(r.cover):g.cover;g.bg=r.bg?toUrl(r.bg):'';g.artTried=g.picked=1;save();modal();M=null;render();toast('Pochette mise à jour')},
    asclear:()=>{const g=byId(M.pg);g.cover=g.bg='';g.artTried=g.picked=1;save();modal();M=null;render()},
    aspaste:async()=>{const f=await api.clip();if(!f)return toast('Aucune image dans le presse-papiers');const g=byId(M.pg);g.cover=toUrl(f);g.bg='';g.picked=1;save();modal();M=null;render();toast('Image collée')},
    artredo:()=>{let n=0;db.games.forEach(g=>{if(g.type!=='steam'&&!g.picked&&/\/art\/[0-9a-f]{32}\./.test(g.cover||'')){g.cover=g.bg='';g.artTried=0;n++}});save();toast(n+' pochettes remises à zéro');fetchArt()},artall:()=>fetchArt(),openurl:()=>api.open(v),
<<<<<<< HEAD
    photoanim:async()=>{const p=await api.pick('file',[{name:'GIF, image animée ou vidéo',extensions:['gif','webp','apng','png','jpg','jpeg','mp4','webm']}]);if(!p)return;const P=db.profile;P.anim=toUrl(await api.copy(p,'avatars'));
      if(!/\.(mp4|webm)$/i.test(p)){try{const d=await api.fileData(p);if(d){const r=await staticFrame(d);P.photo=r.big;P.thumb=r.thumb}else toast('Photo animée enregistrée (tes amis verront ton ancienne photo fixe)')}catch{toast('Photo animée enregistrée (tes amis verront ton ancienne photo fixe)')}}
      else toast('Vidéo enregistrée : tes amis verront ta photo fixe ou ton emoji');save();render();sendProfile()},
    rmanim:()=>{delete db.profile.anim;save();render();sendProfile()},
    photo:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','bmp','gif']}]);if(!p)return;const r=await api.avatar(p);if(!r)return toast('Image illisible');db.profile.photo=r.big;db.profile.thumb=r.thumb;delete db.profile.anim;save();render();connect()},
    rmphoto:()=>{db.profile.photo=db.profile.thumb='';delete db.profile.anim;save();render();connect()},
    sndtest:()=>snd(v),sndreset:()=>{delete db.cfg.snd?.[v];save();render()},
    sndpick:async()=>{const q=await api.pick('file',[{name:'Audio',extensions:['wav','mp3','ogg','flac','m4a']}]);if(!q)return;(db.cfg.snd??={})[v]=await api.copy(q,'sounds');save();snd(v);render()},
    cardpick:async()=>{const p=await api.pick('file',[{name:'GIF, image ou vidéo',extensions:['gif','png','jpg','jpeg','webp','mp4','webm']}]);if(!p)return;const c=db.profile.card??={};c.media=toUrl(await api.copy(p,'cards'));delete c.url;delete c.vid;save();render()},
    cardrm:()=>{const c=db.profile.card;if(c){delete c.media;delete c.url;delete c.vid}save();render()},
    cardstat:()=>{const c=db.profile.card??={},L=cardCfg().stats;c.stats=L.includes(v)?L.filter(x=>x!==v):[...L,v];save();render()},
    send:sendMsg,full:()=>api.win('full'),min:()=>api.win('min'),quit:()=>api.win('quit')};
  await A[a]?.(el)});
document.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;const p=k.split('.'),l=p.pop();let o=db;for(const x of p)o=o[x]??={};
  o[l]=e.target.type==='checkbox'?e.target.checked:e.target.value;save();look();if(k==='cfg.pack'||k==='cfg.vol')snd('ok');if(k==='cfg.bgmode')applyBg();if(k==='cfg.vcGain'&&VC.ing)VC.ing.gain.value=db.cfg.vcGain/100;if(k==='cfg.vcOut'&&VC.ac?.setSinkId)VC.ac.setSinkId(db.cfg.vcOut==='default'?'':db.cfg.vcOut).catch(()=>{});if(k==='profile.card.url')resolveCardUrl();if(k==='cfg.padmode'){PADST=null;if(db.cfg.padmode==='vigem')api.padStatus().then(s=>{PADST=s;render()})}if(k==='cfg.media'||k==='cfg.msrc'){media=null;db.cfg.media===false?api.media('stop'):api.media('start',MSRC());mediaUpdate()}if(k==='cfg.music'||k==='cfg.mvol')music();if(k==='cfg.console'){api.fs(!!db.cfg.console);applyConsole()}if(k==='cfg.autostart')api.autostart(!!db.cfg.autostart);if(k==='cfg.server')connect();if(k.startsWith('profile')){topbar();sendProfile();if(k.startsWith('profile.card'))render()}});
document.addEventListener('input',e=>{if(e.target.dataset.k==='profile.card.dim')document.querySelectorAll('.pcard').forEach(x=>x.style.setProperty('--dim',e.target.value/100));if(e.target.id==='fq'){FP.q=e.target.value;const l=$('#fl');if(l)l.innerHTML=fpList()}if(e.target.id==='q'){S.q=e.target.value;$('#grid').innerHTML=list()}if(e.target.id==='mq')$('#ml').innerHTML=gl(M.cid,e.target.value);
=======
    photo:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','bmp','gif']}]);if(!p)return;const r=await api.avatar(p);if(!r)return toast('Image illisible');db.profile.photo=r.big;db.profile.thumb=r.thumb;save();render();connect()},
    rmphoto:()=>{db.profile.photo=db.profile.thumb='';save();render();connect()},
    sndtest:()=>snd(v),sndreset:()=>{delete db.cfg.snd?.[v];save();render()},
    sndpick:async()=>{const q=await api.pick('file',[{name:'Audio',extensions:['wav','mp3','ogg','flac','m4a']}]);if(!q)return;(db.cfg.snd??={})[v]=await api.copy(q,'sounds');save();snd(v);render()},
    send:sendMsg,full:()=>api.win('full'),min:()=>api.win('min'),quit:()=>api.win('quit')};
  await A[a]?.(el)});
document.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;const p=k.split('.'),l=p.pop();let o=db;for(const x of p)o=o[x]??={};
  o[l]=e.target.type==='checkbox'?e.target.checked:e.target.value;save();look();if(k==='cfg.pack'||k==='cfg.vol')snd('ok');if(k==='cfg.bgmode')applyBg();if(k==='cfg.media'||k==='cfg.msrc'){media=null;db.cfg.media===false?api.media('stop'):api.media('start',db.cfg.msrc==='Spotify'?'Spotify':'');mediaUpdate()}if(k==='cfg.music'||k==='cfg.mvol')music();if(k==='cfg.console'){api.fs(!!db.cfg.console);applyConsole()}if(k==='cfg.autostart')api.autostart(!!db.cfg.autostart);if(k==='cfg.server')connect();if(k.startsWith('profile')){topbar();sendProfile()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;$('#grid').innerHTML=list()}if(e.target.id==='mq')$('#ml').innerHTML=gl(M.cid,e.target.value);
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  if(e.target.dataset.k==='cfg.blur'){db.cfg.blur=e.target.value;look()}
  if(['cfg.bgblur','cfg.bgdim'].includes(e.target.dataset.k)){db.cfg[e.target.dataset.k.slice(4)]=e.target.value;look()}});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('[data-a=game]');if(el)setBg(byId(el.dataset.v))});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);

// Navigation clavier / manette (déplacement spatial)
<<<<<<< HEAD
function move(dx,dy){const els=[...document.querySelectorAll(locked?'#lock button':oskT?'#osk button':$('#modal.on')?'#modal .f,#modal button,#modal input':NC.open?'#np .f,#np button,#top button':FP.open?'#fp .f,#fp button,#fp input,#top button':'#view .f,#view button,#view input,#top button')].filter(e=>e.offsetParent),c=els.includes(document.activeElement)?document.activeElement:null;
=======
function move(dx,dy){const els=[...document.querySelectorAll(locked?'#lock button':oskT?'#osk button':$('#modal.on')?'#modal .f,#modal button,#modal input':'#view .f,#view button,#view input,#top button')].filter(e=>e.offsetParent),c=els.includes(document.activeElement)?document.activeElement:null;
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  if(!c)return els[0]?.focus();const r=c.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;let best,bs=1e9;
  for(const e of els){if(e===c)continue;const q=e.getBoundingClientRect(),x=q.x+q.width/2-cx,y=q.y+q.height/2-cy,al=x*dx+y*dy;if(al<4)continue;const s=al+(Math.abs(x*dy)+Math.abs(y*dx))*2;if(s<bs){bs=s;best=e}}
  if(best){best.focus();best.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});snd('move')}}
addEventListener('keydown',e=>{const t=e.target,inp=/INPUT|SELECT|TEXTAREA/.test(t.tagName),D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(e.key==='Enter'&&t.id==='mi')return sendMsg();if(e.key==='Enter'&&t.id==='cn')return csave();if(e.key==='Enter'&&t.id==='as')return artSearch();if(e.key==='Enter'&&t.id==='jn')return addLog(S.id);if(e.key==='Enter'&&t.id==='sp')return connect('login',$('#sn').value.trim(),t.value);if(e.key==='Enter'&&t.id==='nf')return addFriend();
<<<<<<< HEAD
  if(e.key==='Escape'){if(oskT){oskClose();return}if($('#modal').classList.contains('on')){modal();M=null;return}if(NC.open){ncClose();return}if(FP.open){fpClose();return}t.blur?.();back()}else if(e.key==='F11'){e.preventDefault();api.win('full')}
=======
  if(e.key==='Escape'){if(oskT){oskClose();return}if($('#modal').classList.contains('on')){modal();M=null;return}t.blur?.();back()}else if(e.key==='F11'){e.preventDefault();api.win('full')}
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
  else if(inp)return;
  else if(D){e.preventDefault();move(...D)}
  else if(e.key==='Enter'&&t.classList.contains('f')&&t.tagName!=='BUTTON')t.click();
  else if(e.key==='/'){e.preventDefault();go('library');setTimeout(()=>$('#q')?.focus(),60)}});
<<<<<<< HEAD
const gp={};setInterval(()=>{const p=navigator.getGamepads?.()[0];if(!p||rpCap())return;if(!hintsGp){hintsGp=1;$('#hints').textContent='✛ Naviguer · Ⓐ Ouvrir · Ⓑ Retour · Ⓨ Amis · LB/RB Sections · Menu Réglages · Ctrl+Alt+I : revenir à ibis'}const a=p.axes,st={14:a[0]<-.6,15:a[0]>.6,12:a[1]<-.6,13:a[1]>.6},b=i=>p.buttons[i]?.pressed||st[i];
  const M={12:()=>move(0,-1),13:()=>move(0,1),14:()=>move(-1,0),15:()=>move(1,0),0:()=>document.activeElement?.click(),1:back,2:()=>oskT&&oskKey('⌫'),3:()=>oskT?oskKey('space'):fpToggle(),4:()=>oskT?oskKey('⇧'):cyc(-1),5:()=>oskT?oskKey('sym'):cyc(1),9:()=>oskT?oskKey('enter'):go('settings')};
  for(const k in M){if(b(k)&&!gp[k]){usingGp=1;lastAct=Date.now();M[k]()}gp[k]=b(k)}},100);

// ---- Animation de démarrage (papillon ibis) : clic ou touche pour passer ----
const SPL=$('#splash'),splT0=performance.now();
function splashEnd(skip){if(!SPL?.isConnected||SPL.dataset.end)return;SPL.dataset.end=1;
  setTimeout(()=>{SPL.classList.add('out');setTimeout(()=>SPL.remove(),700)},skip?0:Math.max(0,2800-(performance.now()-splT0)))}
SPL?.addEventListener('pointerdown',()=>splashEnd(1));
addEventListener('keydown',e=>{if(SPL?.isConnected&&!SPL.classList.contains('out')){e.stopPropagation();e.preventDefault();splashEnd(1)}},true);
setTimeout(()=>splashEnd(1),7000);
(async()=>{db=await api.load();db.cols??=[];look();if(db.cfg.splash===false||db.cfg.noanim)SPL?.remove();applyBg();api.ver().then(v=>{ver=v});api.onAu(s=>{const was=AUS.state;AUS={...AUS,...s};auRefresh();if(s.state==='ready'&&was!=='ready')notify('✨','ibis '+s.ver+' est prête : redémarre pour l’installer',{k:'upd'})});api.auState().then(s=>{AUS={...AUS,...(s||{})};auRefresh()});if(db.cfg.pin)lockShow();if(db.cfg.media!==false)api.media('start',MSRC());if(db.cfg.console){api.fs(true);applyConsole()}render();connect();splashEnd();if(db.cfg.autoimp)setTimeout(()=>impScan(true),5000);setInterval(()=>{const c=$('#clock');if(c)c.textContent=clk()},15000)})();

addEventListener('error',e=>api.log('JS '+e.message+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>api.log('PROMISE '+(e.reason&&e.reason.stack||e.reason)));
=======
const gp={};setInterval(()=>{const p=navigator.getGamepads?.()[0];if(!p)return;if(!hintsGp){hintsGp=1;$('#hints').textContent='✛ Naviguer · Ⓐ Ouvrir · Ⓑ Retour · Ⓨ Amis · LB/RB Sections · Menu Réglages · Ctrl+Alt+I : revenir à ibis'}const a=p.axes,st={14:a[0]<-.6,15:a[0]>.6,12:a[1]<-.6,13:a[1]>.6},b=i=>p.buttons[i]?.pressed||st[i];
  const M={12:()=>move(0,-1),13:()=>move(0,1),14:()=>move(-1,0),15:()=>move(1,0),0:()=>document.activeElement?.click(),1:back,2:()=>oskT&&oskKey('⌫'),3:()=>oskT?oskKey('space'):go('friends'),4:()=>oskT?oskKey('⇧'):cyc(-1),5:()=>oskT?oskKey('sym'):cyc(1),9:()=>oskT?oskKey('enter'):go('settings')};
  for(const k in M){if(b(k)&&!gp[k]){usingGp=1;lastAct=Date.now();M[k]()}gp[k]=b(k)}},100);

(async()=>{db=await api.load();db.cols??=[];look();applyBg();if(db.cfg.pin)lockShow();if(db.cfg.media!==false)api.media('start',db.cfg.msrc==='Spotify'?'Spotify':'');if(db.cfg.console){api.fs(true);applyConsole()}render();connect();setInterval(()=>{const c=$('#clock');if(c)c.textContent=clk()},15000)})();
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
