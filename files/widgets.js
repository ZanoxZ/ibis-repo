// ibis — accueil en tuiles personnalisables (style Switch) + réglages organisés en catégories.
// Fichier ajouté : il se branche sur V.home / V.settings / render() sans modifier app.js. À charger APRÈS app.js.
(()=>{
const $$=s=>[...document.querySelectorAll(s)];
const TYPES={game:['🎮','Jeu'],fav:['⭐','Favoris'],recent:['🕘','Récents'],col:['📁','Collection'],last:['▶️','Reprendre'],gif:['🖼','GIF / image / vidéo'],
  note:['📝','Note'],draw:['✏️','Dessin'],emoji:['🦋','Autocollant'],clock:['🕒','Horloge'],stats:['📊','Statistiques'],friends:['👥','Amis en ligne'],player:['🎵','Lecteur'],link:['🚀','Raccourci']};
const LINKS={library:['📚','Bibliothèque','go'],settings:['⚙️','Réglages','go'],stats:['📊','Statistiques','go'],profile:['🙂','Profil','go'],friends:['👥','Amis','fp'],vocal:['🎙','Salons vocaux','vcopen']};
const SIZE={game:[2,2],fav:[3,2],recent:[3,2],col:[3,2],last:[3,2],gif:[3,3],note:[3,3],draw:[3,3],emoji:[2,2],clock:[3,2],stats:[3,2],friends:[3,2],player:[3,2],link:[2,2]};
const uid=()=>'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let ED=false,DR=null,STAB=0,DW={er:false};

/* ---------- données ---------- */
function tpl(n){if(n==='vide')return[];const G=[...db.games].sort((a,b)=>(b.last||0)-(a.last||0)||(b.ms||0)-(a.ms||0)),gs=G.slice(0,6).map(g=>({t:'game',gid:g.id,w:2,h:2}));
  const L=n==='mini'
    ?[{t:'last',w:6,h:3},{t:'fav',w:6,h:3},...gs.slice(0,4),{t:'clock',w:4,h:2}]
    :[{t:'fav',w:3,h:2},{t:'last',w:3,h:2},{t:'recent',w:3,h:2},{t:'note',w:3,h:4,text:'Bienvenue sur ibis ✨\n\nClique sur « Modifier l’accueil » pour ajouter des widgets, des GIF, des dessins…',bg:'#fff4c2',fg:'#3b2f0d',fs:16},
      ...gs.slice(0,2),{t:'stats',w:4,h:2},{t:'emoji',e:'🦋',w:2,h:2,nf:1},...gs.slice(2,5),{t:'clock',w:3,h:2},{t:'friends',w:3,h:2}];
  return L.map(x=>({id:uid(),...x}))}
function H(){if(!db.home){db.home={mode:'tiles',tiles:tpl('switch')};save()}return db.home}
function newTile(k){const[w,h]=SIZE[k],t={id:uid(),t:k,w,h};if(k==='game')t.gid=db.games[0]?.id;if(k==='col')t.cid=db.cols?.[0]?.id;if(k==='emoji'){t.e='🦋';t.nf=1}if(k==='note'){t.text='';t.bg='#fff4c2';t.fg='#3b2f0d';t.fs=16}if(k==='link')t.target='library';return t}

/* ---------- rendu des tuiles ---------- */
const mediaEl=t=>t.vid?`<video src="${E(t.src)}" autoplay loop muted playsinline style="object-fit:${t.fit||'cover'}"></video>`:`<img src="${E(t.src)}" referrerpolicy="no-referrer" style="object-fit:${t.fit||'cover'}">`;
const mos=(L,ed,label)=>`<div class=wmos>${L.slice(0,6).map(g=>`<div class=wm ${ed?'':`data-a=game data-v="${E(g.id)}"`}>${ph(g.name)}${g.cover?`<img src="${E(g.cover)}" loading=lazy>`:''}</div>`).join('')||'<small class=dim style="grid-column:1/-1;padding:10px">Rien ici pour l’instant</small>'}</div><span class=wcap>${E(label)}</span>`;
const R={
 game:t=>{const g=byId(t.gid);return g?`<div class=wimg>${ph(g.name)}${g.cover?`<img src="${E(g.cover)}">`:''}</div><span class=wcap>${E(g.name)}</span>`:'<div class=wempty>Jeu introuvable</div>'},
 fav:(t,ed)=>mos(db.games.filter(g=>g.fav),ed,'Tes favoris'),
 recent:(t,ed)=>mos([...db.games].sort((a,b)=>(b.added||0)-(a.added||0)),ed,'Ajoutés récemment'),
 col:(t,ed)=>{const c=db.cols?.find(x=>x.id===t.cid);return c?mos(c.games.map(byId).filter(Boolean),ed,(c.icon||'📁')+' '+c.name):'<div class=wempty>Collection introuvable</div>'},
 last:(t,ed)=>{const g=[...db.games].filter(x=>x.last).sort((a,b)=>b.last-a.last)[0];return g?`<div class=wimg>${ph(g.name)}${(g.bg||g.cover)?`<img src="${E(g.bg||g.cover)}">`:''}</div><div class=wlast><b>${E(g.name)}</b><small>${E(plat(g))} · ${fmt(g.ms)}</small>${ed?'':`<button class="f primary" data-a=play data-v="${E(g.id)}">▶ Reprendre</button>`}</div>`:'<div class=wempty>Lance un jeu pour le voir ici</div>'},
 gif:t=>t.src?`<div class=wimg>${mediaEl(t)}</div>${t.cap?`<span class=wcap>${E(t.cap)}</span>`:''}`:'<div class=wempty>🖼<small>Choisis un GIF, une image ou une vidéo</small></div>',
 note:t=>`<div class=wnote style="background:${E(t.bg||'#fff4c2')};color:${E(t.fg||'#3b2f0d')};font-size:${+t.fs||16}px">${E(t.text||'')||'<i style="opacity:.5">Note vide</i>'}</div>`,
 draw:t=>t.img?`<img class=wfit src="${t.img}">`:'<div class=wempty>✏️<small>Dessin vide</small></div>',
 emoji:t=>`<div class=wemo style="font-size:${Math.max(24,Math.min(t.w||2,t.h||2)*34)}px">${E(t.e||'🦋')}</div>`,
 clock:t=>{const d=new Date();return`<div class=wclk data-h12=${t.h12?1:0}><b>${d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',hour12:!!t.h12})}</b><small>${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</small></div>`},
 stats:()=>{const G=db.games,ms=G.reduce((a,g)=>a+(g.ms||0),0),ss=G.reduce((a,g)=>a+(g.sess?.length||0),0);return`<div class=wstat><div><b>${fmt(ms)}</b><small>de jeu</small></div><div><b>${G.length}</b><small>jeux</small></div><div><b>${ss}</b><small>sessions</small></div></div>`},
 friends:()=>{const on=(typeof soc!=='undefined'&&soc.st==='ok')?soc.friends.filter(n=>pres[n]?.on):[];return`<div class=wfr><b>👥 ${on.length} en ligne</b>${on.slice(0,4).map(n=>`<div class=wfrow>${av(pres[n])}<span>${E(n)}</span><small>${pres[n].playing?'🎮 '+E(pres[n].playing):''}</small></div>`).join('')||'<small class=dim>Personne pour l’instant</small>'}</div>`},
 player:(t,ed)=>{const m=(typeof media!=='undefined')?media:null;return m?`<div class=wpl>${m.art?`<img src="${m.art}">`:'<span>♪</span>'}<div><b>${E(m.t)}</b><small>${E(m.a)}</small>${ed?'':`<div class=acts><button class=f data-a=mprev>⏮</button><button class=f data-a=mtog>${m.st==='Playing'?'⏸':'▶'}</button><button class=f data-a=mnext>⏭</button></div>`}</div></div>`:'<div class=wempty>🎵<small>Aucune musique en cours</small></div>'},
 link:t=>{const l=LINKS[t.target]||LINKS.library;return`<div class=wlink><span>${l[0]}</span><b>${l[1]}</b></div>`}
};
function rootAct(t,ed){if(ed)return'';if(t.t==='game'&&t.gid)return`data-a=game data-v="${E(t.gid)}"`;if(t.t==='col'&&t.cid)return`data-a=col data-v="${E(t.cid)}"`;if(t.t==='link'){const l=LINKS[t.target]||LINKS.library;return`data-a=${l[2]} data-v=${t.target==='vocal'||t.target==='friends'?'':t.target}`}return''}
const ctl=i=>`<div class=wc><button data-wa=mv data-wi=${i} data-d=-1 title="Avant">◀</button><button data-wa=mv data-wi=${i} data-d=1 title="Après">▶</button><button data-wa=edit data-wi=${i} title="Modifier">⚙</button><button data-wa=del data-wi=${i} title="Supprimer">🗑</button></div>`;
function wTile(t,i,ed){return`<div class="wt f wt-${t.t}${t.nf?' nf':''}${ed?' wed':''}" tabindex=0 style="grid-column:span ${t.w||2};grid-row:span ${t.h||2};--i:${Math.min(i,14)}" data-wi=${i} ${ed?'draggable=true data-wa=edit':rootAct(t,ed)}>${(R[t.t]||(()=>''))(t,ed)}${ed?ctl(i):''}</div>`}
function wView(){const h=H(),ed=ED;
  return`<div class=wbar>${ed?'<button class="f primary" data-wa=editoff>✔ Terminer</button><button class=f data-wa=add>＋ Ajouter un widget</button><button class=f data-wa=tpl>🧩 Modèles</button><button class=f data-wa=classic>Accueil classique</button><small class=dim>Glisse les tuiles pour les déplacer · ⚙ pour les régler</small>':'<button class=f data-wa=editon>✏ Modifier l’accueil</button>'}</div>
  <div class=hplate><div id=hg class=hgrid>${h.tiles.map((t,i)=>wTile(t,i,ed)).join('')}${ed?'<div class="wt f wadd" tabindex=0 style="grid-column:span 2;grid-row:span 2" data-wa=add>＋<small>Ajouter</small></div>':''}</div></div>`}

/* ---------- formulaires ---------- */
const F=(l,x)=>`<label class=line>${l}${x}</label>`,fr=(k,l,a,b,v)=>F(l,`<input type=range data-f=${k} min=${a} max=${b} value=${v}>`),ft=(k,l,v)=>`<label>${l}<input class=f data-f=${k} value="${E(v??'')}"></label>`,
  fc=(k,l,v)=>F(l,`<input type=checkbox class=f data-f=${k} ${v?'checked':''}>`),fcol=(k,l,v)=>F(l,`<input type=color data-f=${k} value="${v}">`);
const FB={
 game:t=>`<label class=line>Jeu<select class=f data-f=gid>${[...db.games].sort((a,b)=>a.name.localeCompare(b.name)).map(g=>`<option value="${E(g.id)}" ${g.id===t.gid?'selected':''}>${E(g.name)}</option>`).join('')}</select></label>`,
 col:t=>`<label class=line>Collection<select class=f data-f=cid>${(db.cols||[]).map(c=>`<option value="${E(c.id)}" ${c.id===t.cid?'selected':''}>${E((c.icon||'📁')+' '+c.name)}</option>`).join('')}</select></label>`,
 gif:(t,i)=>`<div class=acts><button class=f data-wa=wpick data-wi=${i}>📁 Choisir un fichier…</button></div><label>…ou un lien (GIF, page Klipy / Tenor / Giphy, vidéo)<input id=wfl class=f value="${E(t.link||'')}" placeholder="https://…"></label><div class=acts><button class=f data-wa=wlink data-wi=${i}>🔗 Utiliser ce lien</button></div>${t.src?`<div class=wprev>${mediaEl(t)}</div>`:''}<label class=line>Ajustement<select class=f data-f=fit><option value=cover ${t.fit!=='contain'?'selected':''}>Remplir</option><option value=contain ${t.fit==='contain'?'selected':''}>Entier</option></select></label>${ft('cap','Légende',t.cap)}`,
 note:t=>`<label>Texte<textarea class=f rows=5 data-f=text>${E(t.text||'')}</textarea></label>${fcol('bg','Fond',t.bg||'#fff4c2')}${fcol('fg','Texte',t.fg||'#3b2f0d')}${fr('fs','Taille du texte',10,40,t.fs||16)}`,
 draw:(t,i)=>`<div class=acts><button class=f data-wa=wdraw data-wi=${i}>✏️ ${t.img?'Modifier le dessin':'Dessiner'}…</button></div>${t.img?`<div class=wprev><img src="${t.img}"></div>`:''}`,
 emoji:t=>ft('e','Emoji (ou court texte)',t.e),
 clock:t=>fc('h12','Format 12 heures',t.h12),
 link:t=>`<label class=line>Ouvre<select class=f data-f=target>${Object.entries(LINKS).map(([k,v])=>`<option value=${k} ${t.target===k?'selected':''}>${v[0]} ${v[1]}</option>`).join('')}</select></label>`
};
function wForm(i){const t=H().tiles[i];if(!t)return;
  modal(`<h3>${TYPES[t.t][0]} ${TYPES[t.t][1]}</h3><div class=wform>${FB[t.t]?FB[t.t](t,i):''}${fr('w','Largeur',1,12,t.w||2)}${fr('h','Hauteur',1,8,t.h||2)}${fc('nf','Sans cadre (autocollant)',t.nf)}</div><div class=acts><button class="f primary" data-wa=wsave data-wi=${i}>Appliquer</button><button class=f data-wa=del data-wi=${i}>🗑 Supprimer</button><button class=f data-a=mclose>Fermer</button></div>`)}
function wDraw(i){const t=H().tiles[i];DW.er=false;
  modal(`<h3>✏️ Dessin</h3><canvas id=wcv width=520 height=340></canvas><div class=acts><input type=color id=wdc value="#ff7a1a"><input type=range id=wds min=2 max=36 value=7><button class=f data-wa=dgom>Gomme</button><button class=f data-wa=dclr>Tout effacer</button></div><div class=acts><button class="f primary" data-wa=dsave data-wi=${i}>Enregistrer</button><button class=f data-wa=wform data-wi=${i}>Retour</button></div>`);
  const cv=$('#wcv'),c=cv.getContext('2d'),bg='#fffdf2';c.fillStyle=bg;c.fillRect(0,0,520,340);
  if(t.img){const im=new Image();im.onload=()=>c.drawImage(im,0,0,520,340);im.src=t.img}
  let d=false,lx=0,ly=0;const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*520/r.width,(e.clientY-r.top)*340/r.height]};
  cv.onpointerdown=e=>{d=true;[lx,ly]=pos(e);cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!d)return;const[x,y]=pos(e);c.strokeStyle=DW.er?bg:$('#wdc').value;c.lineWidth=DW.er?+$('#wds').value*2:+$('#wds').value;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(lx,ly);c.lineTo(x,y);c.stroke();lx=x;ly=y};
  cv.onpointerup=cv.onpointercancel=()=>d=false}

/* ---------- actions (data-wa) ---------- */
const done=()=>{modal();M=null;save();render()};
const ACT={
 editon:()=>{ED=true;render()},editoff:()=>{ED=false;render()},
 goedit:()=>{ED=true;H().mode='tiles';save();go('home')},
 classic:()=>{H().mode='classic';ED=false;save();render()},tiles:()=>{H().mode='tiles';save();render()},
 add:()=>modal(`<h3>Ajouter un widget</h3><div class=wpickg>${Object.entries(TYPES).map(([k,v])=>`<button class=f data-wa=addt data-t=${k}><span>${v[0]}</span><small>${v[1]}</small></button>`).join('')}</div><button class=f data-a=mclose>Fermer</button>`),
 addt:(b)=>{const h=H();h.tiles.push(newTile(b.dataset.t));save();modal();M=null;render();wForm(h.tiles.length-1)},
 edit:(b,i)=>wForm(i),wform:(b,i)=>wForm(i),
 del:(b,i)=>{H().tiles.splice(i,1);toast('Widget supprimé');done()},
 mv:(b,i)=>{const L=H().tiles,j=i+ +b.dataset.d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];save();render()},
 wsave:(b,i)=>{const t=H().tiles[i];if(!t)return;for(const el of $$('#modal [data-f]'))t[el.dataset.f]=el.type==='checkbox'?el.checked:(el.type==='range'?+el.value:el.value);done()},
 wpick:async(b,i)=>{const p=await api.pick('file',[{name:'Médias',extensions:['gif','png','jpg','jpeg','webp','mp4','webm']}]);if(!p)return;const f=await api.copy(p,'home'),t=H().tiles[i];t.src=toUrl(f);t.vid=/\.(mp4|webm)$/i.test(f)?1:0;t.link='';save();wForm(i)},
 wlink:async(b,i)=>{const u=($('#wfl')?.value||'').trim();if(!u)return;toast('Recherche du GIF…');const r=await api.resolveMedia(u);if(r.error)return toast('⚠ '+r.error);const t=H().tiles[i];t.src=r.url;t.vid=r.video?1:0;t.link=u;save();wForm(i);toast('✅ Média trouvé')},
 wdraw:(b,i)=>wDraw(i),dgom:()=>{DW.er=!DW.er;toast(DW.er?'Gomme activée':'Crayon')},
 dclr:()=>{const cv=$('#wcv'),c=cv.getContext('2d');c.fillStyle='#fffdf2';c.fillRect(0,0,520,340)},
 dsave:(b,i)=>{H().tiles[i].img=$('#wcv').toDataURL('image/png');toast('Dessin enregistré');wForm(i);save();render()},
 tpl:()=>modal(`<h3>🧩 Modèles d’accueil</h3><p class=dim>Remplace les tuiles actuelles.</p><div class=wpickg><button class=f data-wa=tplapply data-t=switch><span>🎮</span><small>Switch</small></button><button class=f data-wa=tplapply data-t=mini><span>▫️</span><small>Minimal</small></button><button class=f data-wa=tplapply data-t=vide><span>🆕</span><small>Vide</small></button></div><button class=f data-a=mclose>Fermer</button>`),
 tplapply:(b)=>{H().tiles=tpl(b.dataset.t);H().mode='tiles';ED=true;done()},
 settab:(b)=>{STAB=+b.dataset.i;render()}
};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-wa]');if(!b)return;const a=ACT[b.dataset.wa];if(!a)return;snd('ok');a(b,+b.dataset.wi)});
document.addEventListener('dragstart',e=>{const t=e.target.closest?.('.wt[draggable]');if(!t)return;DR=+t.dataset.wi;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(DR))});
document.addEventListener('dragover',e=>{if(DR!=null&&e.target.closest?.('.wt[data-wi]'))e.preventDefault()});
document.addEventListener('drop',e=>{const t=e.target.closest?.('.wt[data-wi]');if(DR==null||!t)return;e.preventDefault();const L=H().tiles,[m]=L.splice(DR,1);L.splice(+t.dataset.wi,0,m);DR=null;save();render()});
document.addEventListener('dragend',()=>{DR=null});

/* ---------- branchement sur l'application ---------- */
const _home=V.home;
V.home=function(){const h=H();return h.mode==='classic'?'<div class=wbar><button class=f data-wa=tiles>🧩 Accueil en tuiles</button></div>'+_home.call(V):wView()};
const fit=()=>{const g=document.getElementById('hg');if(g)g.style.setProperty('--cell',((g.clientWidth-12*11)/12)+'px')};
const _render=render;
render=function(){_render.apply(this,arguments);fit();$$('#hg video').forEach(v=>v.play().catch(()=>{}))};
addEventListener('resize',fit);
setInterval(()=>{const d=new Date();$$('.wclk').forEach(el=>{el.firstChild.textContent=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',hour12:el.dataset.h12==='1'});el.lastChild.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})})},1000);

/* ---------- réglages organisés (menu à gauche, contenu à droite) ---------- */
const GRP=[['🎨','Apparence et ambiance',/^(apparence|accueil|fond|musique|sons?\b|clavier)/i],['🎮','Jeux et bibliothèque',/^(biblioth|autres launchers|émulateur|emulateur)/i],
  ['⚡','Performances et manette',/^(mode jeu|optimisation|manette)/i],['👥','Amis, vocal et médias',/^(compte|social|vocal|lecteur)/i],['🛠','Système et sécurité',/^(mode console|système|systeme|sécurité|securite|sauvegarde)/i]];
function splitSecs(html){const m=html.match(/^\s*<div[^>]*>/);if(!m)return null;let s=html.slice(m[0].length),out=[],depth=0,start=-1,re=/<div\b|<\/div>/g,x;
  while((x=re.exec(s))){if(x[0]==='</div>'){if(depth===0)break;depth--;if(depth===0&&start>=0){out.push(s.slice(start,re.lastIndex));start=-1}}else{if(depth===0)start=x.index;depth++}}
  return out.length?out.map(h=>({h,t:(h.match(/<h3[^>]*>(.*?)<\/h3>/)||[,''])[1].replace(/<[^>]+>/g,'')})):null}
const homeSec=()=>`<div class="glass sec"><h3>Accueil</h3><p class=dim>Personnalise l’accueil : tuiles, GIF, notes, dessins, raccourcis…</p><div class=acts><button class=f data-wa=goedit>✏ Modifier l’accueil</button><button class=f data-wa=tpl>🧩 Modèles</button><button class=f data-wa=${H().mode==='classic'?'tiles':'classic'}>${H().mode==='classic'?'Accueil en tuiles':'Accueil classique'}</button></div></div>`;
const _set=V.settings;
V.settings=function(){const raw=_set.call(V),P=splitSecs(raw);if(!P)return raw;P.unshift({h:homeSec(),t:'Accueil'});
  const G=GRP.map(g=>({ic:g[0],n:g[1],r:g[2],L:[]})),oth={ic:'🧩',n:'Autres',L:[]};
  for(const p of P)(G.find(g=>g.r.test(p.t))||oth).L.push(p.h);
  const all=[...G,oth].filter(g=>g.L.length);STAB=Math.min(STAB,all.length-1);
  return`<div class=setx><nav class="glass setnav">${all.map((g,i)=>`<button class="f ${i===STAB?'sel':''}" data-wa=settab data-i=${i}><span>${g.ic}</span>${g.n}</button>`).join('')}</nav><div class=setbody><div class=set>${all[STAB].L.join('')}</div></div></div>`};
})();
