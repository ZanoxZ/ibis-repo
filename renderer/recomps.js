/* ibis : Recomps — jeux recompilés (versions PC natives) téléchargés depuis les dépôts GitHub de leurs développeurs. Aucun fichier de jeu n'est fourni. */
(()=>{'use strict';
const RC={sel:null,sort:'pop',con:'',only:'',items:null,busy:false,err:'',q:'',prog:{},latest:{},open:null,tok:false};
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tk=()=>db.cfg.ghtoken||'';
const mine=()=>db.games.filter(g=>g.type==='recomp'&&g.rc);
const inst=r=>mine().find(g=>g.rc.repo.toLowerCase()===r.toLowerCase());
const ICON=`<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="ig-recomp" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="44" y2="44"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><g fill="#fff" fill-opacity=".92" stroke="url(#ig-recomp)" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 20v18a3 3 0 0 0 3 3h24a3 3 0 0 0 3-3V20"/><path d="M6 12l3-5h30l3 5v3a5 5 0 0 1-9 3 5 5 0 0 1-9 0 5 5 0 0 1-9 0 5 5 0 0 1-9-3Z"/><path d="M20 41V29h8v12" fill="none"/></g></svg>`;
if(window.ICO)ICO.recomp=ICON;
async function load(force){if(RC.busy)return;RC.busy=true;RC.err='';rer();const r=await api.rcList(tk(),!!force);RC.busy=false;
  if(r?.error){RC.err=r.error;if(!RC.items)RC.items=[]}else{RC.items=r.items;if(r.stale)RC.err='Liste hors ligne : '+r.stale}rer()}
function rer(){if(S.v==='recomps'||S.v==='recompd'){const a=document.activeElement,id=a?.id,y=document.querySelector('#rcm')?.scrollTop||0;render();const m=document.querySelector('#rcm');if(m)m.scrollTop=y;if(id==='rcq'||id==='rcadd'||id==='rctok'){const i=document.getElementById(id);if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch{}}}}}
const CON=[[/n64|nintendo-?64/,'Nintendo 64'],[/gamecube|\bgcn\b/,'GameCube'],[/wii-?u/,'Wii U'],[/\bwii\b/,'Wii'],[/switch/,'Switch'],[/3ds/,'3DS'],[/\bnds\b|nintendo-?ds/,'DS'],[/gba|game-?boy-?advance/,'GBA'],[/snes|super-?nintendo/,'SNES'],[/\bnes\b/,'NES'],[/xbox-?360|x360/,'Xbox 360'],[/original-?xbox|\bxbox\b/,'Xbox'],[/ps2|playstation-?2/,'PS2'],[/ps3|playstation-?3/,'PS3'],[/ps1|psx|playstation(?!-?\d)/,'PS1'],[/psp/,'PSP'],[/dreamcast/,'Dreamcast'],[/saturn/,'Saturn'],[/genesis|mega-?drive/,'Mega Drive']];
const consoleOf=x=>{if(x.game)return x.game;const t=(x.topics||[]).join(' ').toLowerCase()+' '+x.repo.toLowerCase();for(const[r,n]of CON)if(r.test(t))return n;return''};
const nice=x=>x.title||x.name.replace(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/\s*(re)?comp(iled|ilation)?\s*$/i,'').trim()||x.name;
const SORT=[['pop','Populaires'],['upd','Mis à jour récemment'],['az','De A à Z']];
const all=()=>{const L=[...(RC.items||[])];for(const g of mine())if(!L.some(x=>x.repo.toLowerCase()===g.rc.repo.toLowerCase()))L.push({repo:g.rc.repo,name:g.name,title:g.name,desc:'',stars:0,official:false,avatar:g.cover||'',topics:[]});return L};
const cover=x=>db.cfg.rcArt?.[x.repo]||'';
const poster=x=>{const c=cover(x);return`<div class=rcpo data-po="${e(x.repo)}">${ph(nice(x))}${c?`<img src="${e(c)}" loading=lazy>`:''}</div>`};
const state=x=>{const g=inst(x.repo);return RC.prog[x.repo]?'⏳ '+(RC.prog[x.repo].pct?Math.round(RC.prog[x.repo].pct*100)+'%':'…'):g?(RC.latest[x.repo]&&RC.latest[x.repo]!==g.rc.tag?'⬆ Mise à jour':'Installé'):''};
const card=(x,i)=>{const st=state(x),g=inst(x.repo);
  return`<div class="f rcs ${g?'on':''}" tabindex=0 style="--i:${i}" data-xr=open data-v="${e(x.repo)}">${poster(x)}${st?`<span class="rcbd ${g?'in':''}" data-prog="${e(x.repo)}">${e(st)}</span>`:''}<span class=rcst>★ ${x.stars>=1000?(x.stars/1000).toFixed(1)+'k':x.stars}</span>${x.official?'<span class=rcof title="Officiel">✔</span>':''}
  <b class=rct1>${e(nice(x))}${x.official?' <i class=rcv2>✔</i>':''}</b><small class=rct2>${e(consoleOf(x)||x.repo.split('/')[0])}</small></div>`};
function filtered(){const q=RC.q.toLowerCase();let L=all().filter(x=>(!q||(x.repo+' '+nice(x)+' '+x.desc+' '+consoleOf(x)).toLowerCase().includes(q))&&(!RC.con||consoleOf(x)===RC.con)&&(!RC.only||(RC.only==='in'?inst(x.repo):RC.only==='off'?x.official:true)));
  const s={pop:(a,b)=>b.stars-a.stars,upd:(a,b)=>String(b.updated||'').localeCompare(String(a.updated||'')),az:(a,b)=>nice(a).localeCompare(nice(b))}[RC.sort||'pop'];return L.sort(s)}
let artBusy=false,artT=0;
function setCover(repo,url){for(const po of document.querySelectorAll(`[data-po="${CSS.escape(repo)}"]`)){if(po.querySelector('img'))continue;const i=document.createElement('img');i.src=url;i.loading='lazy';po.appendChild(i)}
  if(S.v==='recompd'&&RC.sel===repo){const d=document.querySelector('.rcd');if(d&&!d.querySelector('.rcdbg')){const g=document.createElement('div');g.className='rcdbg';g.style.backgroundImage=`url('${url}')`;d.prepend(g)}}}
async function fetchCovers(){if(artBusy)return;artBusy=true;db.cfg.rcArt??={};db.cfg.rcTried??={};let n=0;
  try{const L=filtered().filter(x=>!db.cfg.rcArt[x.repo]&&!db.cfg.rcTried[x.repo]).slice(0,60);
  for(const x of L){if(S.v!=='recomps'&&S.v!=='recompd')break;
    try{const r=await api.rcArt(nice(x),db.cfg.sgdb||'');if(r?.error){RC.artErr=r.error;continue}db.cfg.rcTried[x.repo]=1;if(r?.cover){db.cfg.rcArt[x.repo]=toUrl(r.cover);setCover(x.repo,db.cfg.rcArt[x.repo]);if(++n%5===0)save()}}catch{}}}finally{artBusy=false;save()}}
const wantCovers=()=>{clearTimeout(artT);artT=setTimeout(()=>{if(!artBusy&&S.v==='recomps'&&filtered().some(x=>!db.cfg.rcArt?.[x.repo]&&!db.cfg.rcTried?.[x.repo]))fetchCovers()},400)};
V.recomps=function(){const L=filtered(),cons=[...new Set(all().map(consoleOf).filter(Boolean))].sort();
  if(RC.items===null&&!RC.busy)setTimeout(()=>load(),0);else wantCovers();
  return`<div class=rcv id=rcm><div class=rcbar><span class=rcsi>🔎</span><input class=f id=rcq placeholder="Rechercher des jeux, recomps ou développeurs" value="${e(RC.q)}"><button class=f data-xr=refresh title="Actualiser">↻</button><button class=f data-xr=add title="Ajouter un dépôt GitHub">＋</button><button class=f data-xr=gear title="Réglages">⚙</button></div>
  <div class="glass rcfil"><div class=rcrow><span class=rcl>TRIER</span>${SORT.map(([k,l])=>`<button class="f rcchip ${(RC.sort||'pop')===k?'on':''}" data-xr=sort data-v=${k}>${l}</button>`).join('')}</div>
   <div class=rcrow><span class=rcl>FILTRER</span><label class=rcsel>Console <select class=f id=rccon><option value="">Toutes</option>${cons.map(c=>`<option ${RC.con===c?'selected':''}>${e(c)}</option>`).join('')}</select></label>
   ${[['','Tout'],['in','Installés'],['off','Officiels']].map(([k,l])=>`<button class="f rcchip ${(RC.only||'')===k?'on':''}" data-xr=only data-v="${k}">${l}</button>`).join('')}</div></div>
  ${RC.addOpen?`<div class="glass rcg"><label class=line>Dépôt GitHub (ex : Zelda64Recomp/Zelda64Recomp ou son adresse)<input class=f id=rcadd placeholder="proprietaire/depot"></label><div class=acts><button class="f primary" data-xr=add>Installer</button></div></div>`:''}
  ${RC.tok?`<div class="glass rcg"><label class=line>Jeton GitHub (optionnel, évite la limite de requêtes)<input class=f id=rctok type=password value="${e(tk())}" placeholder="ghp_… (aucun droit nécessaire)"></label><label class=line>Clé SteamGridDB (optionnel : de meilleures affiches ; sinon Wikipédia est utilisé)<input class=f data-k=cfg.sgdb value="${e(db.cfg.sgdb||'')}"></label></div>`:''}
  
  <p class="dim rcw">Les recomps sont des versions PC natives de jeux console, créées par la communauté. <b>ibis ne fournit aucun jeu</b> : il te faut ta propre copie légale (ROM / ISO). Programmes tiers : installe seulement ceux que tu juges fiables.</p>
  ${RC.err?`<p class=accerr>⚠ ${e(RC.err)}</p>`:''}${RC.busy?'<p class=dim>⏳ Recherche des recomps sur GitHub…</p>':''}
  <p class=dim>${L.length} recomp${L.length>1?'s':''}</p><div class=rcposters>${L.map(card).join('')||(RC.busy?'':'<p class=dim>Aucun résultat.</p>')}</div></div>`};
V.recompd=function(){const x=all().find(y=>y.repo===RC.sel);if(!x){return`<div class=rcv><p class=dim>Introuvable.</p><button class=f data-a=back>← Retour</button></div>`}
  const g=inst(x.repo),p=RC.prog[x.repo],nw=g&&RC.latest[x.repo]&&RC.latest[x.repo]!==g.rc.tag,c=cover(x);
  return`<div class=rcv id=rcm><button class=f data-a=back>← Retour au catalogue</button>
  <div class=rcd>${c?`<div class=rcdbg style="background-image:url('${e(c)}')"></div>`:''}<div class="rcdp">${poster(x)}</div><div class=rcdi><h1>${e(nice(x))}</h1><p class=dim>${e(x.repo)}${consoleOf(x)?' · '+e(consoleOf(x)):''}</p>
   <div class=rcchips><span class="rcb ${x.official?'of':''}">${x.official?'✔ Officiel':'Communauté'}</span><span class=rcb>★ ${x.stars}</span>${x.updated?`<span class=rcb>Mis à jour le ${new Date(x.updated).toLocaleDateString('fr-FR')}</span>`:''}${g?`<span class="rcb of">Installé ${e(g.rc.tag)}</span>`:''}</div>
   <p>${e(x.desc||'Pas de description.')}</p>${(x.topics||[]).length?`<div class=rcchips>${x.topics.slice(0,10).map(t=>`<span class=rcb>#${e(t)}</span>`).join('')}</div>`:''}
   <div class=acts>${p?`<span class=rcp data-prog="${e(x.repo)}">${e(p.phase)} ${p.pct?Math.round(p.pct*100)+'%':''}</span>`:g?`<button class="f primary" data-a=play data-v="${e(g.id)}">▶ Jouer</button>${nw?`<button class=f data-xr=install data-v="${e(x.repo)}">⬆ Mettre à jour (${e(RC.latest[x.repo])})</button>`:''}`:`<button class="f primary" data-xr=install data-v="${e(x.repo)}">⬇ Installer</button>`}<button class=f data-xr=page data-v="${e(x.repo)}">↗ Page GitHub</button></div>
   ${p?`<div class=rcbarp><i data-pbar="${e(x.repo)}" style="width:${Math.round(p.pct*100)}%"></i></div>`:''}${g?more(x,g):`<p class=dim>Le jeu est téléchargé depuis la dernière release GitHub du développeur. Tu fourniras ta propre copie du jeu.</p>`}</div></div></div>`};
const more=(x,g)=>`<div class=rcmore><p class=dim>Version ${e(g.rc.tag)}${g.rc.verified?' · somme de contrôle vérifiée ✔':''}</p>
  ${/\{game\}/.test(g.rcArgs||'')?`<p class=dim>Ton jeu : ${g.rom?e(g.rom):'non choisi'}</p><div class=acts><button class=f data-xr=rom data-v="${e(x.repo)}">📀 Choisir mon jeu (fichier)</button><button class=f data-xr=romdir data-v="${e(x.repo)}">📁 Choisir un dossier</button></div>`:'<p class=dim>Ce recomp te demandera ton propre jeu au premier lancement.</p>'}
  <div class=acts><button class=f data-xr=check data-v="${e(x.repo)}">🔄 Chercher une mise à jour</button><button class=f data-xr=folder data-v="${e(x.repo)}">📂 Dossier</button><button class=f data-xr=remove data-v="${e(x.repo)}">🗑 Désinstaller</button></div></div>`;
async function doInstall(repo){const it=(RC.items||[]).find(x=>x.repo===repo)||{repo,name:repo.split('/')[1]},was=inst(repo);
  RC.prog[repo]={phase:'Démarrage…',pct:0};rer();const r=await api.rcInstall(repo,tk());delete RC.prog[repo];
  if(r?.error){toast('⚠ '+r.error);return rer()}
  const id='rc:'+repo.toLowerCase();let g=byId(id)||was;
  if(!g){g={id,type:'recomp',name:it.title||it.name,added:Date.now()};if(it.avatar)g.cover=it.avatar;db.games.push(g);window.actPost?.('inst',`a installé ${g.name}`,g.name)}
  g.path=r.exe;g.rcArgs=r.args||'';g.rc={repo,tag:r.tag,verified:r.verified};delete RC.latest[repo];save();
  toast(r.updated?`✅ Mis à jour (${r.tag})`+(r.saved?` · ${r.saved} fichier(s) de config/sauvegarde copiés`:''):'✅ Installé : il est maintenant dans ta bibliothèque');rer()}
window.rcShow=repo=>{if(!(RC.items||[]).some(x=>x.repo.toLowerCase()===String(repo).toLowerCase()))(RC.items=RC.items||[]).unshift({repo,name:String(repo).split('/')[1],desc:'Recommandé par un ami',stars:0,official:false,avatar:'',topics:[]});RC.sel=(RC.items.find(x=>x.repo.toLowerCase()===String(repo).toLowerCase())||{repo}).repo;go('recompd')};
const X={
 refresh:()=>load(true),gear:()=>{RC.tok=!RC.tok;rer()},
 add:()=>{if(!RC.addOpen){RC.addOpen=true;rer();return setTimeout(()=>document.getElementById('rcadd')?.focus(),50)}const r=(document.getElementById('rcadd')?.value||'').trim().replace(/^https?:\/\/github\.com\//i,'').replace(/\/+$/,'');if(!r)return;if(!/^[\w.\-]+\/[\w.\-]+$/.test(r)||/^\.+\/|\/\.+$/.test(r))return toast('Format attendu : proprietaire/depot');RC.addOpen=false;
  if(!(RC.items||[]).some(x=>x.repo.toLowerCase()===r.toLowerCase()))(RC.items=RC.items||[]).unshift({repo:r,name:r.split('/')[1],desc:'Ajouté à la main',stars:0,official:false,avatar:''});doInstall(r)},
 install:b=>{const r=b.dataset.v,it=(RC.items||[]).find(x=>x.repo===r);if(!inst(r)&&!it?.official&&!confirm(`« ${r} » est un projet de la communauté (non vérifié par ibis). Installer ce programme depuis GitHub ?`))return;doInstall(r)},
 open:b=>{RC.sel=b.dataset.v;go('recompd')},sort:b=>{RC.sort=b.dataset.v;rer()},only:b=>{RC.only=b.dataset.v;rer()},
 page:b=>api.rcOpen(b.dataset.v),folder:b=>api.rcFolder(b.dataset.v),
 check:async b=>{const g=inst(b.dataset.v);if(!g)return;const r=await api.rcCheck([{repo:g.rc.repo,tag:g.rc.tag}],tk());const x=r?.[0];if(!x)return toast('Vérification impossible');if(x.newer){RC.latest[x.repo]=x.latest;toast('Nouvelle version : '+x.latest)}else toast('Déjà à jour ✔');rer()},
 remove:async b=>{const g=inst(b.dataset.v);if(!g||!confirm('Désinstaller '+g.name+' ? (le dossier du jeu installé sera supprimé ; ta ROM n’est pas touchée)'))return;
  const r=await api.rcRemove(g.rc.repo);if(r?.error)return toast('⚠ '+r.error);db.games=db.games.filter(x=>x!==g);save();toast('Désinstallé');back()},
 rom:async b=>{const g=inst(b.dataset.v);const p=await api.pick('file',[{name:'Jeu',extensions:['*']}]);if(!p||!g)return;g.rom=p;save();rer()},
 romdir:async b=>{const g=inst(b.dataset.v);const p=await api.pick('dir');if(!p||!g)return;g.rom=p;save();rer()}};
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-xr]');if(!b||!X[b.dataset.xr])return;try{snd('ok')}catch{}X[b.dataset.xr](b)});
document.addEventListener('change',ev=>{if(ev.target.id==='rccon'){RC.con=ev.target.value;rer()}});
document.addEventListener('input',ev=>{const t=ev.target;if(t.id==='rcq'){RC.q=t.value;clearTimeout(RC.qt);RC.qt=setTimeout(()=>{rer();const i=document.getElementById('rcq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)}
  else if(t.id==='rctok'){db.cfg.ghtoken=t.value.trim();save()}});
api.onRc?.(o=>{const had=!!RC.prog[o.repo];RC.prog[o.repo]=o;const q=CSS.escape(o.repo),els=document.querySelectorAll(`[data-prog="${q}"]`);
  if(!had||!els.length)return rer();
  els.forEach(el=>{el.textContent=el.classList.contains('rcbd')?'⏳ '+(o.pct?Math.round(o.pct*100)+'%':'…'):o.phase+' '+(o.pct?Math.round(o.pct*100)+'%':'')});
  const bar=document.querySelector(`[data-pbar="${q}"]`);if(bar)bar.style.width=Math.round((o.pct||0)*100)+'%'});
/* vérification discrète des mises à jour (une fois par session) */
setTimeout(async()=>{try{const L=mine();if(!L.length||db.cfg.rcAuto===false)return;const r=await api.rcCheck(L.map(g=>({repo:g.rc.repo,tag:g.rc.tag})),tk());let n=0;for(const x of r||[])if(x.newer){RC.latest[x.repo]=x.latest;n++}
  if(n)notify('⬆',n+' mise(s) à jour de recomps disponible(s)',{k:'go',v:'recomps'})}catch{}},9000);
})();
