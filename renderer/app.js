const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// console : [émulateur, extensions de ROM, arguments ({rom} = chemin du jeu)]
const CONS={'Wii':['Dolphin','iso,rvz,wbfs','-b -e "{rom}"'],'GameCube':['Dolphin','iso,rvz,gcm,ciso','-b -e "{rom}"'],'Wii U':['Cemu','wua,wud,wux,rpx','-f -g "{rom}"'],'Switch':['Ryujinx','nsp,xci','"{rom}"'],'3DS':['Azahar','3ds,cci,cxi','"{rom}"'],'DS':['melonDS','nds','"{rom}"'],'PSP':['PPSSPP','iso,cso,pbp','"{rom}"'],'PS1':['DuckStation','cue,chd','-batch -- "{rom}"'],'PS2':['PCSX2','iso,chd','-batch -- "{rom}"'],'PS3':['RPCS3','iso','"{rom}"'],'Xbox 360':['Xenia','iso,xex','"{rom}"'],'GBA':['mGBA','gba','-f "{rom}"'],'SNES':['Snes9x','sfc,smc','"{rom}"']};
let db,S={v:'home',stack:[],id:null,q:'',f:'Tous',chat:null},ws,pres={},chats={},now=null,bgUrl='',ac;
const byId=id=>db.games.find(g=>g.id===id),save=()=>api.save(db);
const plat=g=>g.type==='rom'?g.con:g.type==='steam'?'Steam':g.type==='recomp'?'Recomp':'PC';
const hue=s=>Math.abs([...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7))%360;
const ph=n=>`<div class=ph style="background:linear-gradient(135deg,hsl(${hue(n)} 55% 45%),hsl(${hue(n)+50} 55% 22%))">${E(n.trim().slice(0,2).toUpperCase())}</div>`;
const gc=(g,i=0)=>`<div class="f card cov" tabindex=0 style="--i:${i}" data-a=game data-v="${E(g.id)}">${ph(g.name)}${g.cover?`<img src="${E(g.cover)}">`:''}<span class=t>${E(g.name)}</span></div>`;
const fmt=ms=>!ms?'Jamais joué':ms<36e5?Math.round(ms/6e4)+' min':(ms/36e5).toFixed(1)+' h';
const clk=()=>new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
const online=()=>Object.values(pres).filter(p=>p.on).length;
const toUrl=p=>'file:///'+p.replace(/\\/g,'/');
const vt=f=>document.startViewTransition?document.startViewTransition(f):f();
const av=(P,c='')=>P.photo?`<img class="av ${c}" src="${P.photo}">`:`<span class="av ${c}">${E(P.emoji||'👤')}</span>`;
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
const look=()=>{const s=document.documentElement.style;db.cfg.acc?s.setProperty('--acc',db.cfg.acc):s.removeProperty('--acc');document.documentElement.dataset.theme=db.cfg.theme||'nuit';db.cfg.bgblur!=null?s.setProperty('--bgblur',db.cfg.bgblur+'px'):s.removeProperty('--bgblur');db.cfg.bgdim!=null?s.setProperty('--bgbr',1-db.cfg.bgdim/100):s.removeProperty('--bgbr');s.setProperty('--blur',(db.cfg.blur??26)+'px');document.documentElement.classList.toggle('noanim',!!db.cfg.noanim);s.zoom=(db.cfg.scale||100)/100};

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
const gmOpt=()=>({kill:kl(),force:!!db.cfg.killForce,boost:!!db.cfg.boost,power:!!db.cfg.power,relaunch:db.cfg.relaunch!==false});
const ask=run=>new Promise(r=>{askR=r;modal(`<h3>Mode jeu</h3><p>Pour libérer de la RAM, ibis va fermer : <b>${E(run.map(n=>n.replace(/\.exe$/i,'')).join(', '))}</b></p><small class=dim>Les applications se ferment normalement et peuvent te proposer d’enregistrer. Elles seront relancées après la partie.</small><div class=acts><button class="f primary" data-a=askyes>Fermer et jouer</button><button class=f data-a=asknow>Jouer sans fermer</button><button class=f data-a=mclose>Annuler</button></div>`)});
async function gmPicker(){modal('<h3>Applications à fermer</h3><p class=dim>Chargement…</p>');const L=await api.gmList(),cur=kl().map(x=>x.toLowerCase());
  const b=$('#modal .mbox');if(!b)return;
  b.innerHTML=`<h3>Applications à fermer en jeu</h3><div class=ml>${L.map(x=>{const on=cur.includes(x.name.toLowerCase());return`<button class="f mrow ${on?'sel':''}" data-a=gmtog data-v="${E(x.name)}"><i>${on?'✔':'＋'}</i> ${E(x.name)} <small>${E(x.title.slice(0,40))}</small></button>`}).join('')||'<p class=dim>Aucune application détectée.</p>'}</div><button class="f primary" data-a=mclose>Terminé</button>`}
const perf=()=>{const c=db.cfg,k=(key,t,d)=>`<label class=line>${t}<input type=checkbox class=f data-k="cfg.${key}" ${(d?c[key]!==false:c[key])?'checked':''}></label>`;
  return`<div class="glass sec"><h3>Mode jeu</h3>${k('gm','Activer le mode jeu avant chaque partie')}<label>Applications à fermer (noms de processus, séparés par des virgules)<input class=f data-k=cfg.kill value="${E(c.kill||'')}" placeholder="Discord, chrome, Spotify"></label><button class=f data-a=gmpick>＋ Choisir parmi les applications ouvertes</button>${k('ask','Demander confirmation avant de fermer',1)}${k('relaunch','Relancer les applications après la partie',1)}${k('killForce','Forcer la fermeture (risque de perdre des données)')}${k('boost','Priorité élevée pour le jeu')}${k('power','Plan d’alimentation « Performances élevées » pendant le jeu')}<small class=dim>L’Explorateur, Steam et les processus système ne sont jamais fermés. Raccourcis globaux : Ctrl+Alt+I revient à ibis, Ctrl+Alt+Q quitte le jeu en cours.</small></div>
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
const musicWhy=()=>!db.cfg.music?'musique désactivée':now?'un jeu est en cours':document.hidden?'fenêtre masquée':media?.st==='Playing'?'une autre musique joue (lecteur multimédia)':'';
function musicNow(){const why=musicWhy(),ctx=why?null:(MCTX[S.v]||'menu'),src=ctx&&db.cfg.mus?.[ctx],vol=(db.cfg.mvol??35)/100;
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
  <div class="glass sec"><h3>Musique d’ambiance</h3><label class=line>Activer la musique<input type=checkbox class=f data-k=cfg.music ${c.music?'checked':''}></label><label class=line>Volume<input type=range min=0 max=100 data-k=cfg.mvol value="${c.mvol??35}"></label>${Object.entries(MNAME).map(([k,n])=>`<div class=line><b style="width:130px">${n}</b><small style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${mc(k)}</small><button class=f data-a=muspick data-v=${k}>Fichier…</button><button class=f data-a=musreset data-v=${k}>↺</button></div>`).join('')}<small class=dim>État : ${musicWhy()||'en lecture'}</small><div class=acts><button class=f data-a=mustest>▶ Tester l’ambiance</button></div><small class=dim>Sans fichier, ibis joue une ambiance douce générée. La musique se coupe pendant une partie ou quand une autre musique joue.</small></div>
  <div class="glass sec"><h3>Lecteur multimédia</h3><label class=line>Afficher le lecteur dans la barre du haut<input type=checkbox class=f data-k=cfg.media ${c.media!==false?'checked':''}></label><label class=line>Source<select class=f data-k=cfg.msrc>${opt([['all','Toutes les applications'],['Spotify','Spotify uniquement']],c.msrc||'all')}</select></label><small class=dim>Lit ce qui joue dans Windows (Spotify, YouTube Music dans le navigateur…). Lance Spotify et une musique pour la voir apparaître.</small></div>
  <div class="glass sec"><h3>Clavier à l’écran</h3><label class=line>Affichage<select class=f data-k=cfg.osk>${opt([['auto','Auto (quand tu joues à la manette)'],['always','Toujours'],['never','Jamais']],c.osk||'auto')}</select></label></div>`};
// ---- Lecteur multimédia (SMTC Windows) + fiches de jeux enrichies ----
let media=null,mAt=0,mArt={},lastPl=false;
let noneN=0,mTimer=0;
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
const secu=()=>{const c=db.cfg;return`<div class="glass sec"><h3>Sécurité</h3>${c.pin?`<p>🔒 Code d’accès activé</p><div class=acts><button class=f data-a=pinset>Changer le code</button><button class=f data-a=pinoff>Désactiver</button><button class=f data-a=lock>Verrouiller maintenant</button></div><label class=line>Verrouillage automatique<select class=f data-k=cfg.autolock>${[['0','Jamais'],['5','Après 5 min'],['15','Après 15 min']].map(([k,n])=>`<option value=${k} ${String(c.autolock||0)===k?'selected':''}>${n}</option>`).join('')}</select></label>`:'<p class=dim>Protège l’ouverture d’ibis avec un code à 4 chiffres.</p><button class=f data-a=pinset>Définir un code</button>'}<small class=dim>Un verrou simple contre les curieux, pas une protection forte.</small></div>`};
const V={
home(){const G=db.games;
  if(!G.length)return`<div class="glass empty"><h2>Bienvenue 👋</h2><p>Ajoute tes jeux pour remplir ta bibliothèque.</p><div class=acts><button class="f primary" data-a=scan>Scanner Steam</button><button class=f data-a=exe data-v=pc>+ Jeu (.exe)</button><button class=f data-a=exe data-v=recomp>+ Recomp</button><button class=f data-a=go data-v=settings>Réglages</button></div></div>`;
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
function back(){if(locked)return;if(oskT)return oskClose();const p=S.stack.pop();if(!p)return;snd('back');S.v=p.v;S.id=p.id;vt(render)}
function setBg(g){if((db.cfg.bgmode||'jeu')!=='jeu')return;const u=g?.bg||g?.cover;if(u&&u!==bgUrl){bgUrl=u;$('#bg').style.backgroundImage=`url("${u}")`}}
function bindBox(){const b=$('#box'),n=$('#boxin');let x=0,d=0,dr=0;b.onpointerdown=e=>{dr=1;n.style.animation='none';x=e.clientX-d;b.setPointerCapture(e.pointerId)};b.onpointermove=e=>{if(dr){d=e.clientX-x;n.style.transform=`rotateY(${d*.6}deg)`}};b.onpointerup=()=>dr=0}

async function scanSteam(){const r=await api.steam(db.cfg.steam||'');let n=0;for(const x of r)if(!byId(x.id)){db.games.push({...x,added:Date.now()});n++}save();toast(`${r.length} jeux Steam trouvés, ${n} ajoutés`);render()}
async function play(id){const g=byId(id),o={...g};
  if(g.type==='rom'){const m=db.emus[g.con];if(!m?.exe)return toast('Configure d’abord '+CONS[g.con][0]+' dans Réglages');o.emu={exe:m.exe,args:m.args||CONS[g.con][2]}}
  let gm=null;
  if(db.cfg.gm){gm=gmOpt();const run=await api.gmRunning(gm.kill);
    if(!run.length)gm.kill=[];else if(db.cfg.ask!==false){const c=await ask(run);if(!c)return;if(c==='skip')gm.kill=[]}}
  g.last=Date.now();now=g;save();send({t:'play',playing:g.name});topbar();music();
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
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}onSoc(m)};
  w.onerror=()=>{if(ws===w)soc.err='Serveur injoignable'};
  w.onclose=()=>{if(ws!==w)return;if(soc.st==='ok')soc.st='conn';if(db.cfg.token)setTimeout(()=>{if(ws===w)connect()},5000);else soc.st='off';redraw(true)};
  redraw(true)}
function onSoc(m){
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
    exe:async()=>{const p=await api.pick('file',[{name:'Exécutable',extensions:['exe','bat','lnk']}]);if(!p)return;db.games.push({id:v+':'+Date.now(),type:v,name:p.split(/[\\/]/).pop().replace(/\.\w+$/,''),path:p,added:Date.now()});save();toast('Jeu ajouté');render();if(db.cfg.sgdb)fetchArt()},
    emu:async()=>{const p=await api.pick('file',[{name:'Émulateur',extensions:['exe','bat']}]);if(!p)return;for(const k in CONS)if(CONS[k][0]===CONS[v][0])db.emus[k]={args:CONS[k][2],...db.emus[k],exe:p};save();render()},
    roms:async()=>{const d=await api.pick('dir');if(!d)return;const fs=await api.roms(d,CONS[v][1].split(','));let n=0;
      for(const p of fs)if(!byId('rom:'+p)){db.games.push({id:'rom:'+p,type:'rom',con:v,path:p,name:p.split(/[\\/]/).pop().replace(/\.\w+$/,'').replace(/\s*[\(\[].*?[\)\]]/g,''),added:Date.now()});n++}
      save();toast(`${n} jeux ${v} ajoutés`);if(db.cfg.sgdb&&n)fetchArt()},
    addf:addFriend,chat:()=>{S.chat=v;render();$('#mi')?.focus()},
    rmf:()=>{send({t:'fremove',name:v});S.chat=null},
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
    login:()=>connect('login',$('#sn').value.trim(),$('#sp').value),register:()=>connect('register',$('#sn').value.trim(),$('#sp').value),
    logout:()=>{delete db.cfg.token;save();const w=ws;ws=null;w?.close();soc={st:'off',name:'',friends:[],pending:[],err:''};pres={};render()},
    faccept:()=>send({t:'faccept',name:v}),fdecline:()=>send({t:'fdecline',name:v}),
    invite:()=>{if(soc.st!=='ok')return toast('Connecte-toi d’abord (Réglages › Compte et amis)');const on=soc.friends.filter(n=>pres[n]?.on);
      modal(`<h3>Inviter à jouer</h3>${on.length?`<div class=ml>${on.map(n=>`<button class="f mrow" data-a=sendinv data-v="${E(n)}" data-w="${E(v)}">${av(pres[n])} ${E(n)}</button>`).join('')}</div>`:'<p class=dim>Aucun ami en ligne pour l’instant.</p>'}<button class=f data-a=mclose>Fermer</button>`)},
    sendinv:el=>{const g=byId(el.dataset.w);send({t:'invite',to:v,game:g.name,gid:g.id});toast('Invitation envoyée à '+v);modal();M=null},
    joininv:()=>{const x=inv[v];if(!x)return;inv.splice(v,1);const g=byId(x.gid)||db.games.find(y=>y.name.toLowerCase()===x.game.toLowerCase());if(g)play(g.id);else toast('Tu n’as pas « '+x.game+' » dans ta bibliothèque');redraw(true)},
    ignoreinv:()=>{inv.splice(v,1);render()},
    pk:()=>lockKey(v),lock:()=>lockShow(),
    pinset:()=>modal(`<h3>Code d’accès</h3><label>Nouveau code (4 chiffres)<input id=pn class=f type=password inputmode=numeric maxlength=4></label><label>Confirmer<input id=pn2 class=f type=password inputmode=numeric maxlength=4></label><div class=acts><button class="f primary" data-a=pinsave>Enregistrer</button><button class=f data-a=mclose>Annuler</button></div>`),
    pinsave:async()=>{const a=$('#pn').value,b=$('#pn2').value;if(!/^\d{4}$/.test(a))return toast('Le code doit faire exactement 4 chiffres');if(a!==b)return toast('Les deux codes sont différents');await pinSet(a);modal();M=null;toast('Code enregistré');render()},
    pinoff:()=>{delete db.cfg.pin;save();render()},
    mustest:()=>{startGen('menu',Math.max(.3,(db.cfg.mvol??35)/100));toast('Test de l’ambiance (5 s)…');clearTimeout(mtm);mtm=setTimeout(musicNow,5000)},
    theme:()=>{db.cfg.theme=v;delete db.cfg.acc;save();look();render()},
    wallimg:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','webp','gif']}]);if(!p)return;db.cfg.bgimg=toUrl(await api.copy(p,'walls'));db.cfg.bgmode='image';save();applyBg();render()},
    wallvid:async()=>{const p=await api.pick('file',[{name:'Vidéo',extensions:['mp4','webm']}]);if(!p)return;db.cfg.bgvid=toUrl(await api.copy(p,'walls'));db.cfg.bgmode='video';save();applyBg();render()},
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
    photo:async()=>{const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','bmp','gif']}]);if(!p)return;const r=await api.avatar(p);if(!r)return toast('Image illisible');db.profile.photo=r.big;db.profile.thumb=r.thumb;save();render();connect()},
    rmphoto:()=>{db.profile.photo=db.profile.thumb='';save();render();connect()},
    sndtest:()=>snd(v),sndreset:()=>{delete db.cfg.snd?.[v];save();render()},
    sndpick:async()=>{const q=await api.pick('file',[{name:'Audio',extensions:['wav','mp3','ogg','flac','m4a']}]);if(!q)return;(db.cfg.snd??={})[v]=await api.copy(q,'sounds');save();snd(v);render()},
    send:sendMsg,full:()=>api.win('full'),min:()=>api.win('min'),quit:()=>api.win('quit')};
  await A[a]?.(el)});
document.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;const p=k.split('.'),l=p.pop();let o=db;for(const x of p)o=o[x]??={};
  o[l]=e.target.type==='checkbox'?e.target.checked:e.target.value;save();look();if(k==='cfg.pack'||k==='cfg.vol')snd('ok');if(k==='cfg.bgmode')applyBg();if(k==='cfg.media'||k==='cfg.msrc'){media=null;db.cfg.media===false?api.media('stop'):api.media('start',db.cfg.msrc==='Spotify'?'Spotify':'');mediaUpdate()}if(k==='cfg.music'||k==='cfg.mvol')music();if(k==='cfg.console'){api.fs(!!db.cfg.console);applyConsole()}if(k==='cfg.autostart')api.autostart(!!db.cfg.autostart);if(k==='cfg.server')connect();if(k.startsWith('profile')){topbar();sendProfile()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;$('#grid').innerHTML=list()}if(e.target.id==='mq')$('#ml').innerHTML=gl(M.cid,e.target.value);
  if(e.target.dataset.k==='cfg.blur'){db.cfg.blur=e.target.value;look()}
  if(['cfg.bgblur','cfg.bgdim'].includes(e.target.dataset.k)){db.cfg[e.target.dataset.k.slice(4)]=e.target.value;look()}});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('[data-a=game]');if(el)setBg(byId(el.dataset.v))});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);

// Navigation clavier / manette (déplacement spatial)
function move(dx,dy){const els=[...document.querySelectorAll(locked?'#lock button':oskT?'#osk button':$('#modal.on')?'#modal .f,#modal button,#modal input':'#view .f,#view button,#view input,#top button')].filter(e=>e.offsetParent),c=els.includes(document.activeElement)?document.activeElement:null;
  if(!c)return els[0]?.focus();const r=c.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;let best,bs=1e9;
  for(const e of els){if(e===c)continue;const q=e.getBoundingClientRect(),x=q.x+q.width/2-cx,y=q.y+q.height/2-cy,al=x*dx+y*dy;if(al<4)continue;const s=al+(Math.abs(x*dy)+Math.abs(y*dx))*2;if(s<bs){bs=s;best=e}}
  if(best){best.focus();best.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});snd('move')}}
addEventListener('keydown',e=>{const t=e.target,inp=/INPUT|SELECT|TEXTAREA/.test(t.tagName),D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(e.key==='Enter'&&t.id==='mi')return sendMsg();if(e.key==='Enter'&&t.id==='cn')return csave();if(e.key==='Enter'&&t.id==='as')return artSearch();if(e.key==='Enter'&&t.id==='jn')return addLog(S.id);if(e.key==='Enter'&&t.id==='sp')return connect('login',$('#sn').value.trim(),t.value);if(e.key==='Enter'&&t.id==='nf')return addFriend();
  if(e.key==='Escape'){if(oskT){oskClose();return}if($('#modal').classList.contains('on')){modal();M=null;return}t.blur?.();back()}else if(e.key==='F11'){e.preventDefault();api.win('full')}
  else if(inp)return;
  else if(D){e.preventDefault();move(...D)}
  else if(e.key==='Enter'&&t.classList.contains('f')&&t.tagName!=='BUTTON')t.click();
  else if(e.key==='/'){e.preventDefault();go('library');setTimeout(()=>$('#q')?.focus(),60)}});
const gp={};setInterval(()=>{const p=navigator.getGamepads?.()[0];if(!p)return;if(!hintsGp){hintsGp=1;$('#hints').textContent='✛ Naviguer · Ⓐ Ouvrir · Ⓑ Retour · Ⓨ Amis · LB/RB Sections · Menu Réglages · Ctrl+Alt+I : revenir à ibis'}const a=p.axes,st={14:a[0]<-.6,15:a[0]>.6,12:a[1]<-.6,13:a[1]>.6},b=i=>p.buttons[i]?.pressed||st[i];
  const M={12:()=>move(0,-1),13:()=>move(0,1),14:()=>move(-1,0),15:()=>move(1,0),0:()=>document.activeElement?.click(),1:back,2:()=>oskT&&oskKey('⌫'),3:()=>oskT?oskKey('space'):go('friends'),4:()=>oskT?oskKey('⇧'):cyc(-1),5:()=>oskT?oskKey('sym'):cyc(1),9:()=>oskT?oskKey('enter'):go('settings')};
  for(const k in M){if(b(k)&&!gp[k]){usingGp=1;lastAct=Date.now();M[k]()}gp[k]=b(k)}},100);

(async()=>{db=await api.load();db.cols??=[];look();applyBg();if(db.cfg.pin)lockShow();if(db.cfg.media!==false)api.media('start',db.cfg.msrc==='Spotify'?'Spotify':'');if(db.cfg.console){api.fs(true);applyConsole()}render();connect();setInterval(()=>{const c=$('#clock');if(c)c.textContent=clk()},15000)})();
