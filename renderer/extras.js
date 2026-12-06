// ibis — fiche de jeu façon boîtier + manuel à lire page par page + musique du jeu. Chargé APRÈS widgets.js.
(()=>{
const $$=s=>[...document.querySelectorAll(s)],$i=id=>document.getElementById(id);
const plain=s=>String(s||'').replace(/\s+/g,' ').trim();

/* =================== 1. LE BOÎTIER =================== */
function caseHtml(g){const rom=g.type==='rom',L=rom?g.con:'PC',mid=rom?'ROM':(g.type==='steam'?'STEAM':'DVD-ROM'),R=String((rom?CONS[g.con]?.[0]:plat(g))||'').toUpperCase(),
  img=g.cover?`<img src="${E(g.cover)}">`:'';
  return`<div class=casecol id=casecol><div class="box case" id=box><div class=in id=boxin>
  <div class=cbase><div class=ctray><div class=disc id=disc>${g.cover?`<img src="${E(g.cover)}">`:ph(g.name)}<i></i></div></div></div>
  <i class="cs cs-l"><b>${E(g.name)}</b></i><i class="cs cs-r"></i><i class="cs cs-t"></i><i class="cs cs-b"></i><div class=cback>${g.cover?`<img src="${E(g.cover)}">`:''}<div class=cbk><b>${E(g.name)}</b><span>${E(L)} · ${E(mid)}</span><i class=bars></i><small>ibis</small></div></div><div class=cfront><div class=cf-out><div class=cstrip><span><b class=ctag>${E(L)}</b>${E(mid)}</span><span>${E(R)}</span></div><div class=cart>${ph(g.name)}${img}</div></div><div class=cf-in>${g.cover?`<img src="${E(g.cover)}">`:ph(g.name)}</div></div>
  </div></div><small class=dim>Glisse pour tourner · clique pour ouvrir la boîte</small><div class=gtrow id=gtrow></div></div>`}
let DA=0,DV=0,DD=null;
(function loop(){const d=$i('disc');if(d){if(!DD){DV*=.965;const base=GT.pl?1.4:0;if(Math.abs(DV)<base)DV=base;DA+=DV;d.style.transform=`rotate(${DA}deg)`}}requestAnimationFrame(loop)})();
const dAng=(d,e)=>{const r=d.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI};
let dLast=0,dLt=0;
const onDisc=e=>{const b=$i('box'),d=$i('disc');if(!b||!d||!b.classList.contains('open'))return false;const r=d.getBoundingClientRect();return Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))<r.width/2};
function discDown(e){const d=$i('disc');DD=dAng(d,e);dLast=DD;dLt=performance.now();DV=0}
function discMove(e){const d=$i('disc');const a=dAng(d,e);let df=a-dLast;if(df>180)df-=360;if(df<-180)df+=360;DA+=df;dLast=a;const t=performance.now();DV=df*16/Math.max(8,t-dLt);dLt=t}
bindBox=function(){const b=$i('box'),n=$i('boxin');if(!b||!n)return;let x0=0,d=0,drag=0,moved=0;
  b.onpointerdown=e=>{if(onDisc(e)){discDown(e);b.setPointerCapture(e.pointerId);return}drag=1;moved=0;x0=e.clientX-d;b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{if(DD!=null){discMove(e);return}if(!drag)return;const nd=e.clientX-x0;if(Math.abs(nd-d)>2)moved=1;d=nd;if(moved&&!b.classList.contains('open')){n.style.animation='none';n.style.transform=`rotateY(${d*.6}deg)`}};
  b.onpointerup=e=>{if(DD!=null){DD=null;return}drag=0;if(!moved||Math.abs(e.clientX-x0-d)<3&&!moved){const o=b.classList.toggle('open');$i('casecol')?.classList.toggle('open',o);if(o){n.style.animation='none';n.style.transform=''}else{n.style.animation='';n.style.transform=''}snd('ok')}}};

/* =================== 2. LE MANUEL =================== */
const MAN={g:null,P:[],L:0,f:0};
const chunk=(t,max)=>{const s=plain(t).split(/(?<=[.!?…])\s+/),out=[];let c='';for(const x of s){if((c+' '+x).length>max&&c){out.push(c);c=x}else c=c?c+' '+x:x}if(c)out.push(c);return out};
const fig=(u,cap,big)=>u?`<figure class="mfig${big?' big':''}"><img src="${E(u)}" loading=lazy>${cap?`<figcaption>${E(cap)}</figcaption>`:''}</figure>`:`<div class="mfig mph${big?' big':''}">${'<span>♪</span>'.replace('♪',E((MAN.g?.name||'?').trim().slice(0,2).toUpperCase()))}</div>`;
function manPages(g){const m=g.meta||{},shots=[...(g.shots||[]),...(m.shots||[])].filter(Boolean),hero=g.bg||g.cover||'',sec=[];
  const chips=(m.genres||[]).map(x=>`<span class=mchip>${E(x)}</span>`).join('')+(m.year?`<span class=mchip>📅 ${E(m.year)}</span>`:'')+(m.dev?`<span class=mchip>🛠 ${E(m.dev)}</span>`:'')+(m.score?`<span class=mchip>⭐ ${E(m.score)}</span>`:'');
  // Présentation
  const ch=m.desc?chunk(m.desc,520):[];let si=0;const intro=[];
  if(ch.length){ch.forEach((t,i)=>{const u=i===0?(shots[0]||hero):(shots[(i)%Math.max(1,shots.length)]||''),cap=i===0?'':'';
    intro.push({img:u||g.cover,html:`${i===0?`<div class=mk>Présentation</div><h1 class=mh1>${E(g.name)}</h1><div class=mchips>${chips}</div>`:'<div class=mk>Présentation <span>(suite)</span></div>'}${u||i===0?fig(u||hero||g.cover,i===0?'':`Fig. ${i+1}`):''}<p class="mtxt${i===0?' first':''}">${E(t)}</p>`})});si=Math.min(shots.length,ch.length)}
  else intro.push({img:hero,html:`<div class=mk>Présentation</div><h1 class=mh1>${E(g.name)}</h1><div class=mchips>${chips}</div>${fig(hero||g.cover,'')}<p class="mtxt dim">Aucune description pour l’instant. Utilise « Récupérer les infos » ou « Modifier » sur la fiche du jeu pour en écrire une.</p>`});
  sec.push({t:'Présentation',pages:intro});
  // Fiche technique
  const rows=[['Plateforme',plat(g)],['Genres',(m.genres||[]).join(', ')],['Année',m.year],['Développeur',m.dev],['Note',m.score?m.score+' / 100':''],['Chemin',g.path||g.dir||(g.appid?'Steam #'+g.appid:'')],['Temps de jeu',fmt(g.ms)],['Dernière partie',g.last?new Date(g.last).toLocaleDateString('fr-FR'):'—']].filter(r=>r[1]);
  sec.push({t:'Fiche technique',pages:[{html:`<div class=mk>Fiche technique</div><h1 class=mh1>En un coup d’œil</h1><dl class=mdl>${rows.map(r=>`<dt>${E(r[0])}</dt><dd>${E(r[1])}</dd>`).join('')}</dl>`}]});
  // Illustrations
  const rest=shots.slice(si);if(rest.length)sec.push({t:'Illustrations',pages:rest.slice(0,10).map((u,i)=>({img:u,html:`<div class=mk>Illustrations</div>${fig(u,`Fig. ${si+i+1} — ${g.name}`,1)}`}))});
  if(m.trailer)sec.push({t:'Bande-annonce',pages:[{img:hero,html:`<div class=mk>Bande-annonce</div><h1 class=mh1>À voir</h1><video class=mvid src="${E(m.trailer)}" controls preload=none ${hero?`poster="${E(hero)}"`:''}></video><p class=mtxt>Lis la bande-annonce directement dans le manuel.</p>`}]});
  const lg=(g.log||[]).slice().reverse();
  sec.push({t:'Mon journal',pages:chunkLog(lg)});
  // Statistiques
  const sess=(g.sess||[]).slice(-8),mx=Math.max(1,...sess.map(s=>s[1]));
  sec.push({t:'Statistiques',pages:[{html:`<div class=mk>Statistiques</div><h1 class=mh1>Ton aventure</h1><div class=mstats><div><b>${fmt(g.ms)}</b><small>de jeu</small></div><div><b>${(g.sess||[]).length}</b><small>sessions</small></div><div><b>${(g.sess||[]).length?fmt(g.ms/(g.sess||[]).length):'—'}</b><small>par session</small></div></div>${sess.length?`<div class=mbars>${sess.map(s=>`<i style="--h:${Math.max(6,s[1]/mx*100)}%" title="${fmt(s[1])}"></i>`).join('')}</div><small class=mcap>Tes ${sess.length} dernières sessions</small>`:'<p class="mtxt dim">Pas encore de session enregistrée.</p>'}`}]});
  // assemblage : couverture, sommaire, sections, (page blanche), quatrième de couverture
  const flat=[];sec.forEach(s=>{s.n=flat.length+2;s.pages.forEach(p=>flat.push(p))});
  const toc={html:`<div class=mk>Sommaire</div><h1 class=mh1>Manuel</h1><ol class=mtoc>${sec.map(s=>`<li data-xa=manp2 data-p="${s.n}"><span>${E(s.t)}</span><i></i><b>${s.n+1}</b></li>`).join('')}</ol><p class="mtxt dim">Clique sur une page pour la tourner, ou utilise ← →.</p>`};
  const P=[{html:`<div class=mcover>${g.cover||hero?`<img src="${E(g.cover||hero)}">`:ph(g.name)}<div class=mcv><small>MANUEL D’UTILISATION</small><b>${E(g.name)}</b><span>${E(plat(g))}</span></div></div>`,img:g.cover||hero,cover:1},toc,...flat];
  if(P.length%2===0)P.push({html:`<div class=mend>ibis</div>`,blank:1});
  P.push({html:`<div class=mend><span>🦋</span><b>ibis</b><small>launcher</small></div>`,back:1});
  return P}
function chunkLog(lg){if(!lg.length)return[{html:`<div class=mk>Mon journal</div><h1 class=mh1>Notes</h1><p class="mtxt dim">Ton journal est vide. Ajoute une note, un objectif ou une astuce depuis la fiche du jeu, elle apparaîtra ici.</p>`}];
  const pages=[];for(let i=0;i<lg.length;i+=6)pages.push({html:`<div class=mk>Mon journal${i?' <span>(suite)</span>':''}</div><h1 class=mh1>Notes</h1><ul class=mlog>${lg.slice(i,i+6).map(l=>`<li><small>${new Date(l.d).toLocaleDateString('fr-FR')}</small>${E(l.x)}</li>`).join('')}</ul>`});return pages}
function manBuild(){const g=MAN.g,P=MAN.P=manPages(g),L=MAN.L=P.length/2;
  $i('mbk').innerHTML=Array.from({length:L},(_,k)=>`<div class=mleaf data-k=${k}><div class="mpg mf">${pg(P[2*k],2*k)}</div><div class="mpg mb">${pg(P[2*k+1],2*k+1)}</div></div>`).join('');
  $i('mth').innerHTML=P.map((p,i)=>`<button class="f mtb" data-xa=manp2 data-p="${i}" title="Page ${i+1}">${p.img?`<img src="${E(p.img)}">`:`<span>${i+1}</span>`}</button>`).join('')}
const pg=(p,i)=>p.cover?p.html:p.blank||p.back?p.html:`${p.html}<div class=mfo><span>${E(MAN.g.name)}</span><span>${i+1}</span></div>`;
function manApply(){const L=MAN.L,f=MAN.f;$$('#mbk .mleaf').forEach((el,k)=>{const fl=k<f;el.classList.toggle('fl',fl);el.style.zIndex=fl?k+1:L-k});
  $i('mbk').style.transform=f===0?'translateX(-25%)':f===L?'translateX(25%)':'none';
  const a=2*f,b=2*f+1,sh=new Set([a-1,a].filter(x=>x>=0&&x<MAN.P.length));
  $i('mpn').textContent=f===0?'Couverture':f===L?`Page ${MAN.P.length} sur ${MAN.P.length}`:`Pages ${2*f}–${2*f+1} sur ${MAN.P.length}`;
  $$('#mth .mtb').forEach((el,i)=>{const on=sh.has(i);el.classList.toggle('on',on);if(on&&el===$$('#mth .mtb')[i])el.scrollIntoView({inline:'center',block:'nearest'})});
  $i('manp').disabled=f===0;$i('mann').disabled=f===L}
const manGo=f=>{MAN.f=Math.max(0,Math.min(MAN.L,f));manApply();snd('move')};
const manTo=p=>manGo(p===0?0:Math.ceil(p/2));
function manOpen(g){if(!g)return;MAN.g=g;MAN.f=0;let el=$i('man');
  if(!el){document.body.insertAdjacentHTML('beforeend','<div id=man><div class=mtop><div><small>MANUEL</small><b id=mtt></b></div><div><button class=f data-xa=mansz title="Taille du texte">Aa</button><button class=f data-xa=manx title="Fermer">✕</button></div></div><div class=mbook><div class=mbk id=mbk></div></div><div class=mnav><button class=f id=manp data-xa=manprev>‹</button><span id=mpn></span><button class=f id=mann data-xa=mannext>›</button></div><div class=mth id=mth></div><small class=mhint>Clique ou ← → pour tourner les pages · Échap pour fermer</small></div>');el=$i('man');
    $i('mbk').addEventListener('click',e=>{if(e.target.closest('video,button,a,input,li[data-xa]'))return;const lf=e.target.closest('.mleaf');if(!lf)return;const k=+lf.dataset.k;manGo(k<MAN.f?k:k+1)})}
  $i('mtt').textContent=g.name;el.style.setProperty('--mz',db.cfg.mansz||1);manBuild();el.classList.add('on');snd('ok');
  requestAnimationFrame(()=>{manApply();setTimeout(()=>manGo(1),350);setTimeout(()=>$i('mann')?.focus(),60)})}
window.manClose=()=>{const el=$i('man');if(!el||!el.classList.contains('on'))return false;el.classList.remove('on');el.querySelectorAll('video').forEach(v=>v.pause());return true};
window.manMove=(dx,dy)=>{const el=$i('man');if(!el||!el.classList.contains('on'))return false;if(dx)manGo(MAN.f+dx);return true};
const manSec=g=>{const m=g.meta||{},id=E(g.id);
  return`<div class="glass sec mansec"><h3>Manuel</h3><div class=mmrow><button class="f mbooklet" data-xa=manual data-v="${id}" title="Ouvrir le manuel"><span class=bcover>${g.cover?`<img src="${E(g.cover)}">`:ph(g.name)}</span><i class=bsp></i></button>
  <div class=mmtxt><p>${m.desc?E(plain(m.desc).slice(0,170))+(plain(m.desc).length>170?'…':''):'<span class=dim>Le manuel se remplit avec la description, les illustrations, la fiche technique, ton journal et tes statistiques.</span>'}</p><div class=meta>${(m.genres||[]).slice(0,4).map(x=>`<span class="glass chip">${E(x)}</span>`).join('')}${m.year?`<span class="glass chip">📅 ${E(m.year)}</span>`:''}${m.dev?`<span class="glass chip">🛠 ${E(m.dev)}</span>`:''}${m.score?`<span class="glass chip">⭐ ${E(m.score)}</span>`:''}</div>
  <div class=acts><button class="f primary" data-xa=manual data-v="${id}">📖 Lire le manuel</button><button class=f data-a=meta data-v="${id}">🔄 Récupérer les infos</button><button class=f data-a=editmeta data-v="${id}">✏ Modifier</button></div></div></div></div>`};
const _game=V.game;
V.game=function(){const g=byId(S.id);let h=_game.call(V);if(!g)return h;
  h=h.replace(/<div><div class=box id=box>[\s\S]*?<small>Glisse pour faire tourner<\/small><\/div>/,()=>caseHtml(g));
  h=h.replace(/<div class="glass sec"><h3>À propos<\/h3>[\s\S]*?<\/div><\/div>/,()=>manSec(g));return h};

/* =================== 3. MUSIQUE DU JEU =================== */
const GT={el:null,list:[],i:0,gid:null,pl:false,busy:false,bad:0};
window.gtOn=()=>GT.pl;
const gtBlocked=()=>{try{return !!now||!!RP?.on||!!VC?.room||document.hidden||media?.st==='Playing'}catch{return false}};
const gtVol=()=>Math.min(1,((db.cfg.mvol??50)/100)*1.1);
async function gtList(g){const c=g.ost;if(c&&Date.now()-c.ts<(c.list.length?30:1)*864e5)return c.list;
  const r=await api.ostFind(g.name).catch(()=>null),list=Array.isArray(r)?r:[];g.ost={ts:Date.now(),list};save();return list}
function gtStop(){const el=GT.el;GT.el=null;const was=GT.pl;GT.pl=false;if(el)fade(el,0,600,()=>{try{el.pause();el.removeAttribute('src');el.load()}catch{}});gtRender();if(was)music()}
function gtTrack(){if(!GT.list.length)return;const t=GT.list[GT.i%GT.list.length],old=GT.el,el=new Audio();
  if(old)fade(old,0,500,()=>{try{old.pause()}catch{}});
  el.src=t.url;el.volume=0;GT.el=el;
  el.onended=()=>{if(GT.el!==el)return;GT.i++;gtTrack()};
  el.onerror=()=>{if(GT.el!==el)return;if(++GT.bad>GT.list.length){gtStop();return}GT.i++;gtTrack()};
  el.play().then(()=>{if(GT.el!==el){el.pause();return}GT.pl=true;GT.bad=0;fade(el,gtVol(),1200);gtRender();music()}).catch(()=>{})}
function gtTick(){const g=S.v==='game'?byId(S.id):null,want=!!g&&db.cfg.gtheme!==false&&!gtBlocked();
  if(!want){if(GT.pl||GT.el)gtStop();if(!g)GT.gid=null;return}
  if(GT.gid===g.id&&(GT.pl||GT.busy))return;
  if(GT.gid!==g.id){gtStop();GT.gid=g.id;GT.list=[];GT.i=0}
  GT.busy=true;gtList(g).then(list=>{GT.busy=false;if(S.v!=='game'||S.id!==g.id||GT.gid!==g.id)return;if(!list.length){gtRender();return}if(!GT.list.length){GT.list=list;GT.i=Math.floor(Math.random()*list.length)}if(!GT.pl&&!GT.el)gtTrack()}).catch(()=>{GT.busy=false})}
function gtRender(){const d=$i('disc');if(d)d.classList.toggle('on',GT.pl);const r=$i('gtrow');if(!r)return;const t=GT.list.length?GT.list[GT.i%GT.list.length]:null,off=db.cfg.gtheme===false;
  r.innerHTML=(GT.pl&&t?`<span class=gtn>♪ <b>${E(t.t)}</b><small>${E(t.a||'')}</small></span><button class="f ib" data-xa=gtnext title="Titre suivant">⏭</button>`:'')+`<button class=f data-xa=gtog>${off?'🔇 Musique du jeu : off':'🎵 Musique du jeu'}</button>`}
setInterval(()=>{try{gtTick()}catch{}},1500);
document.addEventListener('visibilitychange',()=>{try{gtTick()}catch{}});
const _render=render;render=function(){_render.apply(this,arguments);try{gtTick();gtRender()}catch{}};

/* =================== actions =================== */
const X={
 manual:b=>manOpen(byId(b.dataset.v)),manx:()=>window.manClose(),manprev:()=>manGo(MAN.f-1),mannext:()=>manGo(MAN.f+1),manp2:b=>manTo(+b.dataset.p),
 mansz:()=>{const o=[1,1.15,1.3],n=o[(o.indexOf(+db.cfg.mansz||1)+1)%o.length];db.cfg.mansz=n;save();$i('man').style.setProperty('--mz',n)},
 gtog:()=>{db.cfg.gtheme=db.cfg.gtheme===false?true:false;save();if(db.cfg.gtheme===false)gtStop();else gtTick();gtRender()},
 gtnext:()=>{GT.i++;GT.bad=0;gtTrack()}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-xa]');if(!b)return;const f=X[b.dataset.xa];if(f){snd('ok');f(b)}});
document.addEventListener('keydown',e=>{const m=$i('man');if(!m||!m.classList.contains('on'))return;
  if(e.key==='Escape'){window.manClose();e.stopPropagation();e.preventDefault()}
  else if(e.key==='ArrowRight'||e.key==='PageDown'){manGo(MAN.f+1);e.stopPropagation();e.preventDefault()}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){manGo(MAN.f-1);e.stopPropagation();e.preventDefault()}
  else if(e.key==='Home'){manGo(0);e.preventDefault()}else if(e.key==='End'){manGo(MAN.L);e.preventDefault()}
  else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.stopPropagation();e.preventDefault()}},true);
})();
