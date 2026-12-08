/* ibis : sous-menu « Consoles » de la bibliothèque — liste verticale de consoles façon console de salon, avec visuels générés ou tes propres images */
(()=>{'use strict';
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* nom : [couleur 1, couleur 2, forme, nom affiché] */
const CM={'NES':['#ef4444','#f97316','pad','NES'],'SNES':['#a78bfa','#f43f5e','pad','Super Nintendo'],'N64':['#22c55e','#eab308','pad','Nintendo 64'],'Game Boy':['#84cc16','#14b8a6','hand','Game Boy'],'GBA':['#8b5cf6','#6366f1','wide','Game Boy Advance'],
 'DS':['#f59e0b','#fb7185','ds','Nintendo DS'],'3DS':['#ef4444','#f43f5e','ds','Nintendo 3DS'],'GameCube':['#8b5cf6','#6366f1','cube','GameCube'],'Wii':['#38bdf8','#22d3ee','box','Wii'],'Wii U':['#0ea5e9','#38bdf8','pad2','Wii U'],'Switch':['#ef4444','#3b82f6','switch','Nintendo Switch'],
 'PS1':['#94a3b8','#64748b','disc','PlayStation'],'PS2':['#3b82f6','#6366f1','disc','PlayStation 2'],'PS3':['#6366f1','#8b5cf6','disc','PlayStation 3'],'PSP':['#a855f7','#ec4899','wide','PlayStation Portable'],
 'Xbox 360':['#22c55e','#16a34a','disc','Xbox 360'],'Mega Drive':['#3b82f6','#475569','pad','Mega Drive']};
const meta=c=>CM[c]||['#8b5cf6','#3b82f6','pad',c];
const cons=()=>Object.keys(CONS);
const count=c=>db.games.filter(g=>g.type==='rom'&&g.con===c).length;
const order=()=>{let L=cons().map(c=>({c,n:count(c)}));if(db.cfg.conHide)L=L.filter(x=>x.n);return L.sort((a,b)=>(b.n>0)-(a.n>0)||b.n-a.n||cons().indexOf(a.c)-cons().indexOf(b.c))};
/* glyphes originaux, tracés dégradés */
const GL={pad:'<path d="M22 38c-6 0-10 8-8 18 2 9 8 10 13 6l7-8h22l7 8c5 4 11 3 13-6 2-10-2-18-8-18Z"/><path d="M31 46v10M26 51h10" fill="none"/><circle cx="66" cy="48" r="3.200"/><circle cx="73" cy="54" r="3.200"/>',
 pad2:'<rect x="12" y="30" width="76" height="40" rx="12"/><rect x="34" y="36" width="32" height="26" rx="3" fill="none"/><path d="M22 50h8M26 46v8" fill="none"/><circle cx="76" cy="46" r="2.800"/><circle cx="72" cy="54" r="2.800"/>',
 hand:'<rect x="28" y="12" width="44" height="76" rx="8"/><rect x="34" y="19" width="32" height="28" rx="3" fill="none"/><path d="M38 66v10M33 71h10" fill="none"/><circle cx="60" cy="68" r="3.200"/><circle cx="66" cy="74" r="3.200"/>',
 wide:'<rect x="8" y="26" width="84" height="48" rx="12"/><rect x="28" y="33" width="44" height="30" rx="3" fill="none"/><path d="M16 50h8M20 46v8" fill="none"/><circle cx="80" cy="46" r="2.800"/><circle cx="84" cy="54" r="2.800"/>',
 ds:'<rect x="24" y="8" width="52" height="38" rx="7"/><rect x="31" y="14" width="38" height="26" rx="2" fill="none"/><rect x="24" y="52" width="52" height="38" rx="7"/><rect x="31" y="58" width="38" height="26" rx="2" fill="none"/>',
 cube:'<rect x="18" y="24" width="64" height="52" rx="10"/><circle cx="50" cy="50" r="12" fill="none"/><path d="M40 24v-8h20v8" fill="none"/>',
 box:'<rect x="36" y="10" width="28" height="80" rx="8"/><path d="M44 28h12M44 36h12" fill="none"/><circle cx="50" cy="74" r="4"/>',
 switch:'<rect x="8" y="26" width="22" height="48" rx="10"/><rect x="70" y="26" width="22" height="48" rx="10"/><rect x="32" y="28" width="36" height="44" rx="3" fill="none"/>',
 disc:'<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="11" fill="none"/><path d="M50 20a30 30 0 0 1 28 18" fill="none"/>'};
let U=0;
function tile(c,sz,big){const[a,b,sh,nm]=meta(c),id='cg'+(++U),cov=db.cfg.conCov?.[c],g1=db.games.find(g=>g.type==='rom'&&g.con===c&&g.cover);
  return`<span class=cti style="--a:${a};--b:${b}">${cov?`<img class=ctc src="${E(cov)}">`:`${g1?`<img class="ctg" src="${E(g1.cover)}">`:''}<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g fill="#fff" fill-opacity=".85" stroke="url(#${id})" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round">${GL[sh]||GL.pad}</g></svg>`}</span>`}
const CS={i:0};
V.consoles=function(){const L=order();CS.i=Math.max(0,Math.min(CS.i,L.length-1));return`<div class=cons id=cons>${body(L)}</div>`};
function body(L){const x=L[CS.i],[a,b,,nm]=meta(x.c),pos=d=>L[CS.i+d];
  const col=[-2,-1,0,1,2].map(d=>{const it=pos(d);if(!it)return`<i class=ctsp></i>`;const cl=d===0?'ctb':'cts';return`<button class="f ctile ${cl}" data-xk=${d===0?'open':'goto'} data-i=${CS.i+d} style="--d:${Math.abs(d)}" tabindex=${d===0?0:-1}>${tile(it.c,0,d===0)}</button>`}).join('');
  return`<div class=conbg style="--a:${a};--b:${b}"></div><div class=conhead><button class="f cgall" data-a=filter data-v=Tous title="Tous les jeux">🎮 Tous les jeux</button><button class="f chipb" data-xk=hide>${db.cfg.conHide?'Afficher toutes les consoles':'Masquer les consoles vides'}</button></div>
  <div class=conmain><div class=concol>${col}</div><div class=coninfo><h1>${E(nm)}</h1><div class=conpill><span>Jeux :</span><b>${x.n}</b></div>
   <div class=acts><button class="f primary" data-xk=open data-i=${CS.i}>Ouvrir la bibliothèque</button><button class=f data-xk=img>🖼 Changer l’image</button>${db.cfg.conCov?.[x.c]?'<button class=f data-xk=noimg>Image d’origine</button>':''}</div>
   <p class=dim>${x.n?'':'Aucun jeu pour cette console. '}Ajoute des ROM depuis la bibliothèque (+ ROM), ou lance-les directement : les consoles rétro tournent dans ibis.</p></div></div>
  <div class=conhint><span>↑ ↓ Choisir</span><span>Entrée / Ⓐ Ouvrir</span><span>Échap / Ⓑ Retour</span></div>`}
function redraw(){const el=document.getElementById('cons');if(!el)return;el.innerHTML=body(order());const b=el.querySelector('.ctb');b?.focus({preventScroll:true})}
function step(d){const n=order().length;const j=Math.max(0,Math.min(n-1,CS.i+d));if(j===CS.i)return true;CS.i=j;try{snd('move')}catch{}redraw();return true}
window.conMove=d=>S.v==='consoles'?step(d):false;
function open(i){const x=order()[i];if(!x)return;S.f=x.c;S.q='';go('library')}
const X={goto:b=>{CS.i=+b.dataset.i;redraw()},open:b=>open(b.dataset.i!=null?+b.dataset.i:CS.i),
 hide:()=>{db.cfg.conHide=!db.cfg.conHide;save();redraw()},
 img:async()=>{const x=order()[CS.i];const p=await api.pick('file',[{name:'Image',extensions:['png','jpg','jpeg','webp','gif']}]);if(!p||!x)return;const t=await api.copy(p,'art');if(!t)return toast('Image illisible');(db.cfg.conCov??={})[x.c]=toUrl(t);save();redraw()},
 noimg:()=>{const x=order()[CS.i];if(x){delete db.cfg.conCov?.[x.c];save();redraw()}}};
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-xk]');if(!b||!X[b.dataset.xk])return;ev.preventDefault();try{snd('ok')}catch{}X[b.dataset.xk](b)});
document.addEventListener('keydown',ev=>{if(S.v!=='consoles'||/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)||document.querySelector('#modal.on,#lock.on,#dock.on'))return;
  if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();ev.stopImmediatePropagation();step(ev.key==='ArrowUp'?-1:1)}
  else if(ev.key==='Enter'&&document.activeElement?.closest?.('#cons')){ev.preventDefault();ev.stopImmediatePropagation();open(CS.i)}},true);
document.addEventListener('wheel',ev=>{if(S.v==='consoles'&&ev.target.closest?.('.concol')){ev.preventDefault();step(ev.deltaY>0?1:-1)}},{passive:false});
/* entrée dans le sous-menu depuis la bibliothèque */
const _l=V.library;V.library=function(){const h=_l.call(V);return h.replace('<div class=bar>','<div class=bar><span class=libsub><button class="f chipb sel" data-a=filter2 data-v=Tous>Tous les jeux</button><button class="f chipb" data-a=go data-v=consoles>🎮 Consoles</button></span>')};
})();
