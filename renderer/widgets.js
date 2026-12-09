// ibis — accueil : mode Switch (rangée de jeux), mode Wii U (tuiles personnalisables), mode classique + réglages organisés en catégories.
// Fichier ajouté : il se branche sur V.home / V.settings / render() sans modifier app.js. À charger APRÈS app.js.
(()=>{
const $$=s=>[...document.querySelectorAll(s)];
const TYPES={game:['🎮','Jeu'],fav:['⭐','Favoris'],recent:['🕘','Récents'],col:['📁','Collection'],last:['▶️','Reprendre'],gif:['🖼','GIF / image / vidéo'],
  note:['📝','Note'],draw:['✏️','Dessin'],emoji:['🦋','Autocollant'],clock:['🕒','Horloge'],stats:['📊','Statistiques'],friends:['👥','Amis en ligne'],player:['🎵','Lecteur'],link:['🚀','Raccourci']};
const LINKS={library:['📚','Bibliothèque','go'],media:['🎵','Multimédia','go'],settings:['⚙️','Réglages','go'],stats:['📊','Statistiques','go'],profile:['🙂','Profil','go'],friends:['👥','Amis','fp'],hub:['💬','Hub amis','go'],vocal:['🎙','Salons vocaux','vcopen']};
const SIZE={game:[1,1],fav:[2,1],recent:[2,1],col:[2,1],last:[3,2],gif:[2,2],note:[2,2],draw:[2,2],emoji:[1,1],clock:[2,1],stats:[3,1],friends:[3,1],player:[2,1],link:[1,1]};
const uid=()=>'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let ED=false,DR=null,STAB=0,DW={er:false},PEND=null,GRAB=[0,0];

/* ---------- données ---------- */
/* ---------- grille à cases fixes (comme le menu de la Wii U / 3DS) ---------- */
function tpl(n){if(n==='vide')return[];const G=[...db.games].sort((a,b)=>(b.last||0)-(a.last||0)||(b.ms||0)-(a.ms||0)),P=(k,x,y,w,h,o)=>({id:uid(),t:k,x,y,w,h,...o}),g=(i,x,y)=>G[i]?P('game',x,y,1,1,{gid:G[i].id}):null;
  if(n==='mini')return[P('last',0,0,4,2),P('fav',4,0,4,2),...G.slice(0,8).map((q,i)=>P('game',i,2,1,1,{gid:q.id})),P('clock',0,3,2,1)];
  return[P('fav',0,0,2,1),P('clock',2,0,2,1),P('recent',4,0,2,1),P('note',6,0,2,2,{text:'Bienvenue sur ibis ✨\n\nClique sur une case vide pour ajouter un widget.',bg:'#fff4c2',fg:'#3b2f0d',fs:14}),
    g(0,0,1),g(1,1,1),P('last',2,1,3,2),P('emoji',5,1,1,1,{e:'🦋',nf:1}),g(2,0,2),g(3,1,2),g(4,5,2),g(5,6,2),g(6,7,2),
    P('stats',0,3,3,1),P('friends',3,3,3,1),P('player',6,3,2,1)].filter(Boolean)}
const rowsOf=h=>Math.max(4,...h.tiles.map(t=>t.y+t.h));
function fits(h,t,x,y,w=t.w,hh=t.h){if(x<0||y<0||x+w>h.c)return false;return!h.tiles.some(o=>o!==t&&x<o.x+o.w&&o.x<x+w&&y<o.y+o.h&&o.y<y+hh)}
function spot(h,w,hh,t){for(let y=0;y<80;y++)for(let x=0;x+w<=h.c;x++)if(fits(h,t||{},x,y,w,hh))return[x,y];return[0,rowsOf(h)]}
function pack(h){const todo=h.tiles.filter(t=>t.x==null||t.y==null),ok=h.tiles.filter(t=>t.x!=null&&t.y!=null);h.tiles=ok;for(const t of todo){t.w=Math.min(t.w||2,h.c);t.h=t.h||2;[t.x,t.y]=spot(h,t.w,t.h,t);h.tiles.push(t)}}
function H(){if(!db.home||db.home.c==null){db.home={mode:db.home?.mode||'tiles',c:8,slots:false,tiles:[]};db.home.tiles=tpl('switch');save()}const h=db.home;if(h.tiles.some(t=>t.x==null))pack(h);return h}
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
 emoji:t=>`<div class=wemo>${E(t.e||'🦋')}</div>`,
 clock:t=>{const d=new Date();return`<div class=wclk data-h12=${t.h12?1:0}><b>${d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',hour12:!!t.h12})}</b><small>${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</small></div>`},
 stats:()=>{const G=db.games,ms=G.reduce((a,g)=>a+(g.ms||0),0),ss=G.reduce((a,g)=>a+(g.sess?.length||0),0);return`<div class=wstat><div><b>${fmt(ms)}</b><small>de jeu</small></div><div><b>${G.length}</b><small>jeux</small></div><div><b>${ss}</b><small>sessions</small></div></div>`},
 friends:()=>{const on=(typeof soc!=='undefined'&&soc.st==='ok')?soc.friends.filter(n=>pres[n]?.on):[];return`<div class=wfr><b>👥 ${on.length} en ligne</b>${on.slice(0,4).map(n=>`<div class=wfrow>${av(pres[n])}<span>${E(n)}</span><small>${pres[n].playing?'🎮 '+E(pres[n].playing):''}</small></div>`).join('')||'<small class=dim>Personne pour l’instant</small>'}</div>`},
 player:(t,ed)=>{const m=(typeof media!=='undefined')?media:null;return m?`<div class=wpl>${m.art?`<img src="${m.art}">`:'<span>♪</span>'}<div><b>${E(m.t)}</b><small>${E(m.a)}</small>${ed?'':`<div class=acts><button class=f data-a=mprev>⏮</button><button class=f data-a=mtog>${m.st==='Playing'?'⏸':'▶'}</button><button class=f data-a=mnext>⏭</button></div>`}</div></div>`:'<div class=wempty>🎵<small>Aucune musique en cours</small></div>'},
 link:t=>{const l=LINKS[t.target]||LINKS.library;return`<div class=wlink><span>${l[0]}</span><b>${l[1]}</b></div>`}
};
function rootAct(t,ed){if(ed)return'';if(t.t==='game'&&t.gid)return`data-a=game data-v="${E(t.gid)}"`;if(t.t==='col'&&t.cid)return`data-a=col data-v="${E(t.cid)}"`;if(t.t==='link'){const l=LINKS[t.target]||LINKS.library;return`data-a=${l[2]} data-v=${t.target==='vocal'||t.target==='friends'?'':t.target}`}return''}
const ctl=i=>`<div class=wc><button data-wa=edit data-wi=${i} title="Modifier">⚙</button><button data-wa=del data-wi=${i} title="Supprimer">🗑</button></div>`;
function wTile(t,i,ed){return`<div class="wt f wt-${t.t}${t.nf?' nf':''}${ed?' wed':''}" tabindex=0 style="grid-column:${t.x+1}/span ${t.w};grid-row:${t.y+1}/span ${t.h};--i:${Math.min(i,14)}" data-wi=${i} ${ed?'draggable=true data-wa=edit':rootAct(t,ed)}>${(R[t.t]||(()=>''))(t,ed)}${ed?ctl(i):''}</div>`}
function wView(){const h=H(),ed=ED,C=h.c,rows=rowsOf(h)+(ed?2:0);let sl='';
  if(ed||h.slots){const occ=new Set();for(const t of h.tiles)for(let i=0;i<t.w;i++)for(let j=0;j<t.h;j++)occ.add((t.x+i)+','+(t.y+j));
    for(let y=0;y<rows;y++)for(let x=0;x<C;x++)if(!occ.has(x+','+y))sl+=`<div class="wslot${ed?' ed':''}" style="grid-column:${x+1};grid-row:${y+1}" data-sx=${x} data-sy=${y} ${ed?'data-wa=slot':''}></div>`}
  return`<div class=wbar>${ed?'<button class="f primary" data-wa=editoff>✔ Terminer</button><button class=f data-wa=add>＋ Ajouter un widget</button><button class=f data-wa=tpl>🧩 Modèles</button><button class=f data-wa=layout>⚙ Disposition</button><button class=f data-wa=classic>Accueil classique</button><button class=f data-wa=switch>Accueil Switch</button><small class=dim>Glisse une tuile sur une case · clique une case vide pour ajouter</small>':modeChips('tiles')+'<button class=f data-wa=editon>✏ Modifier l’accueil Wii U</button>'}</div>
  <div class=hplate><div id=hg class=hgrid style="--c:${C}">${sl}${h.tiles.map((t,i)=>wTile(t,i,ed)).join('')}</div></div>`}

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
  modal(`<h3>${TYPES[t.t][0]} ${TYPES[t.t][1]}</h3><div class=wform>${FB[t.t]?FB[t.t](t,i):''}<label class=line>Taille<select class=f data-size>${[['1,1','1×1 · icône'],['2,1','2×1 · large'],['2,2','2×2'],['3,2','3×2'],['4,2','4×2'],['3,3','3×3'],['4,4','4×4'],['8,2','8×2 · bandeau']].map(([v,n])=>`<option value=${v} ${v===(t.w+','+t.h)?'selected':''}>${n}</option>`).join('')}</select></label>${fr('w','Largeur (cases)',1,H().c,t.w||2)}${fr('h','Hauteur (cases)',1,6,t.h||2)}${fc('nf','Sans cadre (autocollant)',t.nf)}<div class=wpad><span>Position</span><button class=f data-wa=nudge data-wi=${i} data-dx=-1 data-dy=0>◀</button><button class=f data-wa=nudge data-wi=${i} data-dx=0 data-dy=-1>▲</button><button class=f data-wa=nudge data-wi=${i} data-dx=0 data-dy=1>▼</button><button class=f data-wa=nudge data-wi=${i} data-dx=1 data-dy=0>▶</button></div></div><div class=acts><button class="f primary" data-wa=wsave data-wi=${i}>Appliquer</button><button class=f data-wa=del data-wi=${i}>🗑 Supprimer</button><button class=f data-a=mclose>Fermer</button></div>`)}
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
 classic:()=>{H().mode='classic';ED=false;save();render()},switch:()=>{H().mode='switch';ED=false;save();render()},tiles:()=>{H().mode='tiles';save();render()},
 add:()=>modal(`<h3>Ajouter un widget</h3><div class=wpickg>${Object.entries(TYPES).map(([k,v])=>`<button class=f data-wa=addt data-t=${k}><span>${v[0]}</span><small>${v[1]}</small></button>`).join('')}</div><button class=f data-a=mclose>Fermer</button>`),
 addt:b=>{const h=H(),k=newTile(b.dataset.t);k.w=Math.min(k.w,h.c);let x,y;
   if(PEND){outer:for(let w=k.w;w>=1;w--)for(let hh=k.h;hh>=1;hh--)if(fits(h,k,PEND[0],PEND[1],w,hh)){k.w=w;k.h=hh;[x,y]=PEND;break outer}}
   if(x==null)[x,y]=spot(h,k.w,k.h,k);PEND=null;k.x=x;k.y=y;h.tiles.push(k);save();modal();M=null;render();wForm(h.tiles.length-1)},
 slot:b=>{PEND=[+b.dataset.sx,+b.dataset.sy];ACT.add()},
 edit:(b,i)=>wForm(i),wform:(b,i)=>wForm(i),
 del:(b,i)=>{H().tiles.splice(i,1);toast('Widget supprimé');done()},
 nudge:(b,i)=>{const h=H(),k=h.tiles[i];if(!k)return;const x=k.x+ +b.dataset.dx,y=k.y+ +b.dataset.dy;if(fits(h,k,x,y)){k.x=x;k.y=y;save();render()}else toast('Emplacement occupé')},
 layout:()=>{const h=H();modal(`<h3>⚙ Disposition</h3><label class=line>Colonnes<select class=f id=wlc>${[6,8,10,12].map(n=>`<option ${h.c===n?'selected':''}>${n}</option>`).join('')}</select></label><label class=line>Afficher les cases vides<input type=checkbox class=f id=wls ${h.slots?'checked':''}></label><div class=acts><button class="f primary" data-wa=layoutok>Appliquer</button><button class=f data-a=mclose>Fermer</button></div>`)},
 layoutok:()=>{const h=H(),c=+$('#wlc').value;h.slots=$('#wls').checked;if(c!==h.c){h.c=c;for(const k of h.tiles){k.w=Math.min(k.w,c);if(k.x+k.w>c)k.x=null}pack(h)}done()},
 wsave:(b,i)=>{const t=H().tiles[i];if(!t)return;for(const el of $$('#modal [data-f]'))t[el.dataset.f]=el.type==='checkbox'?el.checked:(el.type==='range'?+el.value:el.value);const h=H();t.w=Math.max(1,Math.min(t.w,h.c));t.h=Math.max(1,t.h);if(!fits(h,t,t.x,t.y)){[t.x,t.y]=spot(h,t.w,t.h,t)}done()},
 wpick:async(b,i)=>{const p=await api.pick('file',[{name:'Médias',extensions:['gif','png','jpg','jpeg','webp','mp4','webm']}]);if(!p)return;const f=await api.copy(p,'home'),t=H().tiles[i];t.src=toUrl(f);t.vid=/\.(mp4|webm)$/i.test(f)?1:0;t.link='';save();wForm(i)},
 wlink:async(b,i)=>{const u=($('#wfl')?.value||'').trim();if(!u)return;toast('Recherche du GIF…');const r=await api.resolveMedia(u);if(r.error)return toast('⚠ '+r.error);const t=H().tiles[i];t.src=r.url;t.vid=r.video?1:0;t.link=u;save();wForm(i);toast('✅ Média trouvé')},
 wdraw:(b,i)=>wDraw(i),dgom:()=>{DW.er=!DW.er;toast(DW.er?'Gomme activée':'Crayon')},
 dclr:()=>{const cv=$('#wcv'),c=cv.getContext('2d');c.fillStyle='#fffdf2';c.fillRect(0,0,520,340)},
 dsave:(b,i)=>{H().tiles[i].img=$('#wcv').toDataURL('image/png');toast('Dessin enregistré');wForm(i);save();render()},
 tpl:()=>modal(`<h3>🧩 Modèles d’accueil Wii U</h3><p class=dim>Remplace les tuiles actuelles.</p><div class=wpickg><button class=f data-wa=tplapply data-t=switch><span>🎛</span><small>Wii U</small></button><button class=f data-wa=tplapply data-t=mini><span>▫️</span><small>Minimal</small></button><button class=f data-wa=tplapply data-t=vide><span>🆕</span><small>Vide</small></button></div><button class=f data-a=mclose>Fermer</button>`),
 tplapply:b=>{const h=H();h.c=8;h.tiles=tpl(b.dataset.t);h.mode='tiles';ED=true;done()},
 settab:(b)=>{STAB=+b.dataset.i;render()}
};
document.addEventListener('change',e=>{if(e.target.dataset?.size!=null){const[w,h]=e.target.value.split(',');const a=document.querySelector('#modal [data-f=w]'),b=document.querySelector('#modal [data-f=h]');if(a)a.value=Math.min(+w,H().c);if(b)b.value=h}});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-wa]');if(!b)return;const a=ACT[b.dataset.wa];if(!a)return;snd('ok');a(b,+b.dataset.wi)});
const cellAt=e=>{const g=document.getElementById('hg'),r=g.getBoundingClientRect(),cs=parseFloat(g.style.getPropertyValue('--cell'))||70;return[Math.floor((e.clientX-r.left)/(cs+12)),Math.floor((e.clientY-r.top)/(cs+12))]};
function ghost(x,y,t,ok){const g=document.getElementById('hg');if(!g)return;let el=document.getElementById('wghost');if(!el){el=document.createElement('div');el.id='wghost';g.appendChild(el)}
  el.className='wghost '+(ok?'ok':'bad');el.style.gridColumn=`${Math.max(1,x+1)}/span ${t.w}`;el.style.gridRow=`${Math.max(1,y+1)}/span ${t.h}`}
const noGhost=()=>document.getElementById('wghost')?.remove();
function dropAt(x,y){const h=H(),t=h.tiles[DR];if(!t)return;
  if(fits(h,t,x,y)){t.x=x;t.y=y;save();render();return}
  const o=h.tiles.find(o=>o!==t&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
  if(o&&o.w===t.w&&o.h===t.h){[t.x,o.x]=[o.x,t.x];[t.y,o.y]=[o.y,t.y];save();render();return}
  toast('Emplacement occupé')}
document.addEventListener('dragstart',e=>{const t=e.target.closest?.('.wt[draggable]');if(!t)return;DR=+t.dataset.wi;const T=H().tiles[DR],[cx,cy]=cellAt(e);GRAB=[cx-T.x,cy-T.y];e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(DR))});
document.addEventListener('dragover',e=>{if(DR==null||!document.getElementById('hg')?.contains(e.target))return;e.preventDefault();const T=H().tiles[DR];if(!T)return;const[cx,cy]=cellAt(e),x=cx-GRAB[0],y=cy-GRAB[1];ghost(x,y,T,fits(H(),T,x,y))});
document.addEventListener('drop',e=>{if(DR==null)return;e.preventDefault();const[cx,cy]=cellAt(e);noGhost();dropAt(cx-GRAB[0],cy-GRAB[1]);DR=null});
document.addEventListener('dragend',()=>{DR=null;noGhost()});

/* ---------- mode Switch : rangée de jeux carrés + boutons ronds ---------- */
const MODES=[['switch','switch','Switch'],['tiles','wiiu','Wii U'],['classic','classic','Classique']];
const ic=k=>(window.ICO&&ICO[k])||'';
const modeChips=cur=>MODES.map(([k,i,n])=>`<button class="f chipb ${cur===k?'sel':''}" data-wa=${k}>${ic(i)} ${n}</button>`).join('');
const SWB=['library','media','stats','profile','hub','vocal','settings'];
let SWL=null;
function swView(){const G=db.games,L=[...G].sort((a,b)=>(b.last||0)-(a.last||0)||(b.added||0)-(a.added||0)).slice(0,14);
  const tile=(g,i)=>`<div class="f sw-t" tabindex=0 data-a=game data-v="${E(g.id)}" data-n="${E(g.name)}" data-sub="${E(plat(g)+' · '+fmt(g.ms))}" style="--i:${i}">${ph(g.name)}${g.cover?`<img src="${E(g.cover)}" loading=lazy>`:''}</div>`;
  return`<div class=wbar>${modeChips('switch')}</div><div class=swh>
  <div class="swr in" id=swr>${L.map(tile).join('')}<div class="f sw-t sw-all" tabindex=0 data-a=filter data-v=Tous data-n="Tous les jeux" data-sub="${G.length} jeux" style="--i:${L.length}"><span>＋</span><small>Tous les jeux</small></div></div>
  <div class=swi><b id=swn></b><small id=swd class=dim></small><button class="f primary jouer" id=swp data-a=play><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.2v13.6c0 .8.9 1.300 1.600.9l11-6.800c.6-.4.6-1.300 0-1.700l-11-6.800C5.900 1.900 5 2.400 5 3.200Z" fill="currentColor"/></svg>Jouer</button></div>
  <div class=swb><div class=swd><kbd class=lb>LB</kbd>${SWB.map(k=>{const l=LINKS[k];return`<button class="f sw-c" data-a=${l[2]} ${l[2]==='go'?'data-v='+k:''}><span>${ic(k)||l[0]}</span><small>${l[1]}</small></button>`}).join('')}<kbd class=rb>RB</kbd></div></div></div>`}
document.addEventListener('focusin',e=>{const t=e.target.closest?.('.sw-t');if(!t)return;SWL=t.dataset.v||SWL;const n=document.getElementById('swn');if(!n)return;
  n.textContent=t.dataset.n||'';document.getElementById('swd').textContent=t.dataset.sub||'';
  const p=document.getElementById('swp'),g=t.dataset.a==='game';p.style.visibility=g?'':'hidden';if(g)p.dataset.v=t.dataset.v});
document.addEventListener('mouseover',e=>{const t=e.target.closest?.('.sw-t');if(t&&document.activeElement!==t&&!document.querySelector('#modal.on'))t.focus({preventScroll:true})});
function swFocus(){if(!document.getElementById('swr'))return;const a=document.activeElement;if(a&&a!==document.body)return;if(document.querySelector('#modal.on')||FP.open)return;
  const t=$$('.sw-t').find(x=>x.dataset.v===SWL)||document.querySelector('.sw-t');if(t){t.focus({preventScroll:true});t.scrollIntoView({inline:'center',block:'nearest'})}}

/* ---------- icônes de la barre du haut : emoji remplacés par les icônes ibis ---------- */
const TOPI=[[/^\s*⌂\s*/,'home'],[/^\s*⚙\s*/,'settings'],[/^\s*⛶\s*/,'full'],[/^\s*—\s*/,'min'],[/^\s*⏻\s*/,'quit'],[/^\s*🔒\s*/,'lock'],[/^\s*🔔\s*/,'bell'],[/^\s*🎙●?\s*/,'vocal'],[/^\s*👥\s*/,'friends']];
function topIcons(){if(!window.ICO)return;for(const b of document.querySelectorAll('#top button')){const n=b.firstChild;if(!n||n.nodeType!==3)continue;
  for(const[re,k]of TOPI)if(re.test(n.textContent)){n.textContent=n.textContent.replace(re,'');b.insertAdjacentHTML('afterbegin',ICO[k]);b.classList.add('ico');break}}}
/* ---------- menu rapide : les boutons du haut à droite sont remplacés par un seul bouton qui ouvre la barre d'icônes ---------- */
const TOPOUT='[data-a=home],[data-a=go][data-v=settings],[data-a=full],[data-a=min],[data-a=quit],[data-a=nc],[data-a=vcopen],[data-a=fp],[data-a=lock]';
const cnt=()=>{let n=0;try{n+=(NC.unseen||0)+(badge()||0)}catch{}return n};
const _topbar=topbar;topbar=function(){_topbar.apply(this,arguments);const t=document.getElementById('top');if(!t)return;
  t.querySelectorAll(TOPOUT).forEach(b=>b.remove());
  t.querySelectorAll('.fpt').forEach(b=>b.remove());
  {const pc=t.querySelector('.chip[data-v=profile]');if(pc&&typeof soc!=='undefined'&&soc.st==='ok')pc.insertAdjacentHTML('afterend',fpill().replace('class="f dkb dkf"','class="f fpt dkf"'))}
  if(typeof VC!=='undefined'&&VC.room)t.insertAdjacentHTML('beforeend',`<button class="chip f" data-a=vcopen title="Salon vocal">🎙 ${E(String(VC.room.name).slice(0,14))}</button>`);
  t.insertAdjacentHTML('beforeend',`<button class="f ico dkm" data-wa=dock title="Menu (M)">${ic('menu')}${cnt()?'<i class=mdot></i>':''}</button>`)};
document.body.insertAdjacentHTML('beforeend','<div id=dock></div>');
const DK=[['home','home','Accueil'],['library','go','Bibliothèque','library'],['media','go','Multimédia','media'],['recomp','go','Boutique','recomps'],['trophy','go','RetroAchievements','ra'],['stats','go','Statistiques','stats'],['profile','go','Profil','profile'],'|',['friends','go','Hub amis','hub'],['vocal','vcopen','Salons vocaux'],['bell','nc','Notifications'],'|',['settings','go','Réglages','settings'],'|',['lock','lock','Verrouiller'],['full','full','Plein écran'],['min','min','Réduire'],['quit','quit','Quitter']];
let DKF=null;
const onl=()=>{try{return(soc.friends||[]).filter(n=>pres[n]?.on)}catch{return[]}};
function fpill(){const L=onl(),n=L.length,u=Math.min(3,n);return`<button class="f dkb dkf" data-a=fp title="Liste d’amis (Y)"><span class=fpp><b>${n?'+'+n:'0'}</b>${L.slice(0,u).map(x=>`<span class=fpa1>${av(pres[x])}</span>`).join('')}</span><small>Amis en ligne</small><kbd>Y</kbd></button>`}
window.fpill=fpill;
document.addEventListener('keydown',e=>{if((e.key==='y'||e.key==='Y')&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable&&!document.querySelector('#modal.on,#lock.on,#man.on,#hubc.on')){e.preventDefault();window.dockClose?.();fpToggle()}},true);
function dockHtml(){const nb=k=>{let n=0;try{n=k==='friends'?badge():k==='bell'?NC.unseen:0}catch{}return n?`<b class=bdg>${n}</b>`:''};
  return`<div class=dkp><kbd class=lb>LB</kbd>${DK.map(x=>x==='|'?'<i class=dks></i>':x[0]==='fpill'?fpill():(x[1]==='lock'&&!db.cfg.pin)?'':`<button class="f dkb${(x[1]==='home'&&S.v==='home')||(x[3]&&S.v===x[3])?' here':''}" data-a=${x[1]}${x[3]?' data-v='+x[3]:''}>${ic(x[0])}${nb(x[0])}<small>${x[2]}</small></button>`).join('')}<kbd class=rb>RB</kbd></div>`}
window.dockClose=()=>{const d=document.getElementById('dock');if(!d||!d.classList.contains('on'))return false;d.classList.remove('on');const f=DKF;DKF=null;try{f?.focus?.({preventScroll:true})}catch{};return true};
window.dockToggle=()=>ACT.dock();
ACT.dock=()=>{if(window.dockClose())return;const d=document.getElementById('dock');DKF=document.activeElement;d.innerHTML=dockHtml();d.classList.add('on');snd('ok');setTimeout(()=>(d.querySelector('.here')||d.querySelector('.dkb'))?.focus(),30)};
document.addEventListener('click',e=>{const d=document.getElementById('dock');if(!d||!d.classList.contains('on')||e.target.closest('[data-wa=dock]'))return;
  if(e.target.closest('.dkb')){DKF=null;setTimeout(()=>d.classList.remove('on'),0)}else if(!e.target.closest('.dkp'))window.dockClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&window.dockClose()){e.stopPropagation();e.preventDefault()}
  else if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable&&!document.querySelector('#modal.on,#lock.on')){e.preventDefault();ACT.dock()}},true);

/* ---------- LB / RB : dans l'accueil Switch, ils font défiler la barre d'icônes ---------- */
window.swDock=d=>{const dk=document.getElementById('dock');
  if(dk&&dk.classList.contains('on')){const B=[...dk.querySelectorAll('.dkb')],a=document.activeElement;let i=B.indexOf(a);i=Math.max(0,Math.min(B.length-1,(i<0?0:i)+d));B[i]?.focus();snd('move');return true}
  if(S.v!=='home'||!document.getElementById('swr')||document.querySelector('#modal.on')||FP.open)return false;
  const B=$$('.swd .sw-c'),a=document.activeElement;let i=B.indexOf(a);if(i<0)i=d>0?-1:B.length;i=Math.max(0,Math.min(B.length-1,i+d));B[i]?.focus();snd('move');return true};

/* ---------- bibliothèque en grille façon console : tuiles alignées, taille réglable ---------- */
const _lib=V.library;
V.library=function(){const h=_lib.call(V);
  return h.replace('</div><div class=grid id=grid>',`<label class=gsz title="Taille des tuiles"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.500" y="1.500" width="5" height="5" rx="1.500" fill="currentColor"/><rect x="9.500" y="1.500" width="5" height="5" rx="1.500" fill="currentColor"/><rect x="1.500" y="9.500" width="5" height="5" rx="1.500" fill="currentColor"/><rect x="9.500" y="9.500" width="5" height="5" rx="1.500" fill="currentColor"/></svg><input type=range min=110 max=240 step=5 data-k=cfg.gsz value="${db.cfg.gsz||150}"></label></div><div class=grid id=grid>`)};
const gsz=()=>document.documentElement.style.setProperty('--gw',(db.cfg.gsz||150)+'px');
document.addEventListener('input',e=>{if(e.target.dataset?.k==='cfg.gsz'){db.cfg.gsz=e.target.value;gsz()}});

/* ---------- onglet Multimédia : pochette, historique, choix de la source ---------- */
let MH=[],MMS=false,MMK='',MMG='';
const MS_COL={all:'#a78bfa',Spotify:'#22c55e',AppleMusic:'#fb7185',Amazon:'#38bdf8',Deezer:'#a855f7',ytm:'#ef4444',sc:'#fb923c',spw:'#16a34a',web:'#94a3b8'};
const mmFmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const mmBadge=k=>{const s=MSRC_L.find(x=>x[0]===k)||MSRC_L[0];return`<i class=mmb style="--c:${MS_COL[k]||'#94a3b8'}">${k==='all'?'✦':E(s[1][0])}</i>`};
const appNm=a=>{a=String(a||'');const T=[[/spotify/i,'Spotify'],[/applemusic|itunes/i,'Apple Music'],[/amazon/i,'Amazon Music'],[/deezer/i,'Deezer'],[/chrome/i,'Google Chrome'],[/msedge/i,'Microsoft Edge'],[/firefox/i,'Firefox'],[/brave/i,'Brave'],[/opera/i,'Opera']];for(const[r,n]of T)if(r.test(a))return n;return a.split(/[!_.]/)[0]||'Windows'};
const appKey=a=>/spotify/i.test(a)?'Spotify':/applemusic|itunes/i.test(a)?'AppleMusic':/amazon/i.test(a)?'Amazon':/deezer/i.test(a)?'Deezer':'web';
const mmSrc=()=>MSRC_L.find(x=>x[0]===db.cfg.msrc)||MSRC_L[0];
const SV={prev:'<svg viewBox="0 0 24 24"><path d="M6 5h2.400v14H6zM20 5.600v12.800c0 .8-.9 1.300-1.600.9L9.600 13c-.6-.4-.6-1.300 0-1.700l8.800-6.100c.7-.5 1.600 0 1.600.8Z" fill="currentColor"/></svg>',
  next:'<svg viewBox="0 0 24 24"><path d="M15.600 5H18v14h-2.400zM4 5.600v12.800c0 .8.9 1.300 1.600.9l8.800-6.300c.6-.4.6-1.300 0-1.700L5.600 4.700C4.900 4.300 4 4.800 4 5.600Z" fill="currentColor"/></svg>',
  play:'<svg viewBox="0 0 24 24"><path d="M7 4.600v14.800c0 .9 1 1.400 1.700.9l11.200-7.400c.6-.4.6-1.400 0-1.800L8.700 3.700C8 3.200 7 3.700 7 4.600Z" fill="currentColor"/></svg>',
  pause:'<svg viewBox="0 0 24 24"><rect x="5.500" y="4" width="4.600" height="16" rx="1.500" fill="currentColor"/><rect x="13.900" y="4" width="4.600" height="16" rx="1.500" fill="currentColor"/></svg>'};
function mmTrack(){if(typeof media==='undefined'||!media||media.none||!media.k)return;const id=media.k;
  if(id!==MMK){MMK=id;MH=MH.filter(x=>x.k!==id);MH.unshift({k:id,t:media.t,a:media.a,al:media.al,art:media.art,app:media.app});MH=MH.slice(0,12)}
  else if(MH[0]&&MH[0].k===id&&media.art&&!MH[0].art)MH[0].art=media.art}
V.media=function(){return`<div class=mm id=mm><div class=mmbg id=mmbg></div><div class=mmclk><b id=mmt></b><small id=mmd></small></div>
<div class=mmmain><aside class="mmq"><h3>À l’écoute</h3><div id=mmh class=mmh></div></aside><section class=mmstage id=mmst></section></div>
<div class="mmbar" id=mmbar></div><div id=mmsm></div></div>`};
const mmCv=(x,c)=>x&&x.art?`<img class="${c}" src="${x.art}">`:`<div class="${c} mmnoart">♪</div>`;
function mmUpdate(force){mmTrack();if(S.v!=='media'||!document.getElementById('mm'))return;
  const now=new Date(),$i=id=>document.getElementById(id),m=(typeof media!=='undefined'&&media&&!media.none)?media:null,pl=m?.st==='Playing',src=mmSrc();
  $i('mmt').textContent=now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});$i('mmd').textContent=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const sig=[m?.k,m?.st,!!m?.art,src[0],MMS,MH.length,db.cfg.media===false].join('|');
  if(force||sig!==MMG){MMG=sig;const art=m?.art||MH[0]?.art;
    $i('mmbg').style.backgroundImage=art?`url("${art}")`:'';
    $i('mmh').innerHTML=MH.length?MH.map((x,i)=>`<div class="mmhr${i===0&&m?' cur':''}">${mmCv(x,'mmhc')}<span><b>${E(x.t||'—')}</b><small>${E(x.a||'')}</small></span>${i===0&&m&&pl?'<u class=eq><s></s><s></s><s></s></u>':''}</div>`).join(''):'<small class=dim>Les titres écoutés pendant cette session apparaîtront ici.</small>';
    $i('mmst').innerHTML=m?`<div class=mmcv>${MH.slice(1,3).map((x,i)=>`<div class="mmpc p${i}">${mmCv(x,'mmpi')}</div>`).join('')}<div class="mmcur${pl?' pl':''}">${mmCv(m,'mmci')}</div></div>
      <div class=mmti><b>${E(m.t||'—')}</b><span>${E(m.a||'')}</span>${m.al?`<small>${E(m.al)}</small>`:''}<em class=mmchip>${mmBadge(appKey(m.app))}${E(appNm(m.app))}</em></div>`
      :`<div class=mmempty><div class=mmei>${ic('media')}</div><b>${db.cfg.media===false?'Le lecteur multimédia est désactivé':'Rien en lecture'}</b><small>${db.cfg.media===false?'Choisis une source pour le réactiver.':'Lance une musique dans '+E(src[1])+' : sa pochette s’affichera ici.'}</small><div class=acts>${src[3]?`<button class="f primary" data-a=openurl data-v="${src[3]}">↗ Ouvrir ${E(src[1].replace(' (site)',''))}</button>`:''}<button class=f data-wa=mmsrcmenu>Choisir la source</button></div></div>`;
    $i('mmbar').innerHTML=`<button class="f mmsrcb" data-wa=mmsrcmenu>${mmBadge(src[0])}<span><small>Source</small><b>${E(src[1])}</b></span><svg viewBox="0 0 12 12" class=mmcar><path d="m2 4.500 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class=mmctl><button class="f mmcb" data-a=mprev title="Précédent">${SV.prev}</button><button class="f mmcb mmplay" data-a=mtog title="Lecture / pause">${pl?SV.pause:SV.play}</button><button class="f mmcb" data-a=mnext title="Suivant">${SV.next}</button></div>
      <div class=mmnow>${m?`${mmCv(m,'mmbc')}<span><b>${E(m.t||'')}</b><small>${E(m.a||'')}</small></span>`:'<small class=dim>—</small>'}</div>
      <div class=mmprog><small id=mmp1>0:00</small><i class=mmpr><u id=mmpu></u></i><small id=mmp2>0:00</small></div>`;
    $i('mmsm').innerHTML=MMS?`<div class="mmsm"><div class=mmsmh>Écouter avec…</div>${MSRC_L.map(s=>`<div class="mmrow"><button class="f mmsr${s[0]===src[0]?' sel':''}" data-wa=mmsrc data-v="${s[0]}">${mmBadge(s[0])}<span><b>${E(s[1])}</b><small>${s[0]==='all'?'Toutes les applications':s[3]?'Site web, via ton navigateur':s[0]==='web'?'Chrome, Edge, Firefox…':'Application Windows'}</small></span>${s[0]===src[0]?'<em>✓</em>':''}</button>${s[3]?`<button class="f mmop" data-a=openurl data-v="${s[3]}" title="Ouvrir le site">↗</button>`:''}</div>`).join('')}<small class=dim>Pour un site, ouvre-le avec ↗ puis lance ta musique : ibis affiche ce que le navigateur joue.</small></div>`:''}
  if(m){const pos=Math.min(m.len||1e9,(m.pos||0)+(pl?(performance.now()-mAt)/1000:0)),u=$i('mmpu');if(u)u.style.width=(m.len?pos/m.len*100:0)+'%';const a=$i('mmp1'),b=$i('mmp2');if(a)a.textContent=mmFmt(pos);if(b)b.textContent=m.len?mmFmt(m.len):'--:--'}}
/* pochette de secours : si Windows ne donne pas d'image, on la cherche sur Internet (désactivable dans Réglages) */
const COV={};
function covFallback(){const m=(typeof media!=='undefined')?media:null;if(!m||m.none||m.art||!m.t||!m.k||db?.cfg?.covnet===false)return;
  const k=m.k,c=COV[k];if(c!==undefined){if(c&&!m.art){mArt[k]=c;m.art=c;MMG='';mmUpdate(true)}return}
  COV[k]=null;setTimeout(async()=>{if(!media||media.k!==k||media.art)return;const u=await api.coverFind(m.t,m.a).catch(()=>null);COV[k]=u||false;if(u&&media&&media.k===k&&!media.art){mArt[k]=u;media.art=u;MMG='';mediaUpdate()}},2500)}
const _mu=mediaUpdate;mediaUpdate=function(){_mu.apply(this,arguments);covFallback();mmUpdate()};
setInterval(()=>mmUpdate(),1000);
document.addEventListener('click',e=>{if(MMS&&!e.target.closest?.('.mmsm,.mmsrcb')){MMS=false;mmUpdate(true)}});
ACT.mmsrcmenu=()=>{MMS=!MMS;mmUpdate(true);if(MMS)setTimeout(()=>document.querySelector('.mmsr.sel,.mmsr')?.focus(),30)};
ACT.mmsrc=b=>{const k=b.dataset.v;db.cfg.msrc=k;db.cfg.media=true;save();media=null;api.media('start',MSRC());MMS=false;MMG='';toast('Source : '+mmSrc()[1]);render();setTimeout(()=>document.querySelector('.mmsrcb')?.focus(),30)};

/* ---------- branchement sur l'application ---------- */
const _home=V.home;
V.home=function(){const h=H();
  if(h.mode==='classic')return`<div class=wbar>${modeChips('classic')}</div>`+_home.call(V);
  if(h.mode==='switch')return db.games.length?swView():_home.call(V);
  return wView()};
const fit=()=>{const g=document.getElementById('hg');if(g){const C=H().c;g.style.setProperty('--cell',((g.clientWidth-12*(C-1))/C)+'px')}};
const _render=render;
render=function(){_render.apply(this,arguments);fit();$$('#hg video').forEach(v=>v.play().catch(()=>{}));MMG='';mmUpdate(true);gsz();swFocus();const sr=document.getElementById('swr');if(sr)setTimeout(()=>sr.classList.remove('in'),1300)};
addEventListener('resize',fit);
setInterval(()=>{const d=new Date();$$('.wclk').forEach(el=>{el.firstChild.textContent=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',hour12:el.dataset.h12==='1'});el.lastChild.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})})},1000);

/* ---------- réglages organisés (menu à gauche, contenu à droite) ---------- */
const GRP=[['🎨','Apparence et ambiance',/^(apparence|accueil|fond|musique|sons?\b|clavier)/i],['🎮','Jeux et bibliothèque',/^(biblioth|autres launchers|émulateur|emulateur|[ée]mulation|retroach)/i],
  ['⚡','Performances et manette',/^(mode jeu|optimisation|manette)/i],['👥','Amis, vocal et médias',/^(compte|social|serveur|vocal|lecteur|activit)/i],['🛠','Système et sécurité',/^(mode console|système|systeme|sécurité|securite|sauvegarde)/i]];
function splitSecs(html){const m=html.match(/^\s*<div[^>]*>/);if(!m)return null;let s=html.slice(m[0].length),out=[],depth=0,start=-1,re=/<div\b|<\/div>/g,x;
  while((x=re.exec(s))){if(x[0]==='</div>'){if(depth===0)break;depth--;if(depth===0&&start>=0){out.push(s.slice(start,re.lastIndex));start=-1}}else{if(depth===0)start=x.index;depth++}}
  return out.length?out.map(h=>({h,t:(h.match(/<h3[^>]*>(.*?)<\/h3>/)||[,''])[1].replace(/<[^>]+>/g,'')})):null}
const homeSec=()=>`<div class="glass sec"><h3>Accueil</h3><p class=dim>Style de l’accueil : <b>Switch</b> (rangée de jeux et boutons ronds), <b>Wii U</b> (tuiles et widgets personnalisables) ou <b>Classique</b>.</p><div class=acts>${modeChips(H().mode||'tiles')}</div><div class=acts><button class=f data-wa=goedit>✏ Modifier l’accueil Wii U</button><button class=f data-wa=tpl>🧩 Modèles Wii U</button></div></div>`;
const _set=V.settings;
V.settings=function(){const raw=_set.call(V),P=splitSecs(raw);if(!P)return raw;P.unshift({h:homeSec(),t:'Accueil'});if(window.actSec)P.push({h:window.actSec(),t:'Activité partagée'});if(window.emuSec)P.push({h:window.emuSec(),t:'Émulation intégrée'});if(window.raSec)P.push({h:window.raSec(),t:'RetroAchievements'});if(window.srvSec)P.push({h:window.srvSec(),t:'Serveur d’amis'});
  const G=GRP.map(g=>({ic:g[0],n:g[1],r:g[2],L:[]})),oth={ic:'🧩',n:'Autres',L:[]};
  for(const p of P)(G.find(g=>g.r.test(p.t))||oth).L.push(p.h);
  const all=[...G,oth].filter(g=>g.L.length);STAB=Math.min(STAB,all.length-1);
  return`<div class=setx><nav class="glass setnav">${all.map((g,i)=>`<button class="f ${i===STAB?'sel':''}" data-wa=settab data-i=${i}><span>${g.ic}</span>${g.n}</button>`).join('')}</nav><div class=setbody><div class=set>${all[STAB].L.join('')}</div></div></div>`};
})();
