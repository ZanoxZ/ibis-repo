/* ibis : émulation intégrée — les consoles rétro tournent dans la fenêtre d'ibis (cœurs libretro via EmulatorJS) */
(()=>{'use strict';
const EMU={'NES':'nes','SNES':'snes','Game Boy':'gb','GBA':'gba','N64':'n64','Mega Drive':'segaMD','PS1':'psx','DS':'nds'};
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let cur=null,barT=0;
window.emuSupported=g=>!!(g&&g.type==='rom'&&EMU[g.con]&&db.cfg.emuIn!==false&&!g.ext);
window.emuNote=g=>EMU[g.con]&&db.cfg.emuIn!==false?(g.ext?`<p class=dim>Émulateur externe : ${CONS[g.con][0]} ${db.emus[g.con]?.exe?'✔':'— à configurer dans Réglages'} · <a data-xe=int>utiliser l’émulation intégrée</a></p>`:`<p class=dim>🎮 Émulation intégrée à ibis (${EMU[g.con]}) · <a data-xe=ext>utiliser plutôt ${CONS[g.con][0]}</a></p>`):'';
window.emuSec=()=>`<div class="glass sec"><h3>Émulation intégrée</h3><p class=dim>Les consoles rétro (${Object.keys(EMU).join(', ')}) se lancent <b>dans ibis</b>, sans ouvrir d’émulateur externe. Le cœur d’émulation est téléchargé au premier lancement de chaque console (Internet requis), puis gardé. Sauvegardes et états (menu de l’émulateur) restent sur ton PC.</p>
 <label class=line>Utiliser l’émulation intégrée<input type=checkbox class=f data-k=cfg.emuIn ${db.cfg.emuIn!==false?'checked':''}></label>
 <label class=line>Volume<input type=range class=f min=0 max=100 data-k=cfg.emuVol value="${db.cfg.emuVol??80}" style="max-width:220px"></label>
 <label class=line>BIOS PlayStation (facultatif, améliore la compatibilité)<span class=acts><button class=f data-xe=bios>${db.cfg.emuBios?'📄 '+E(db.cfg.emuBios.split(/[\\/]/).pop()):'Choisir le fichier…'}</button>${db.cfg.emuBios?'<button class=f data-xe=nobios>✕</button>':''}</span></label>
 <p class=dim>Arrêter une partie : Échap puis « Quitter », ou maintenir Select + Start sur la manette. Les disques PS1 en .cue/.bin séparés ne sont pas gérés : utilise .chd, .pbp, .iso ou un .bin unique.</p></div>`;
function bar(show){const b=document.getElementById('emubar');if(!b)return;b.classList.toggle('on',show);clearTimeout(barT);if(show)barT=setTimeout(()=>b.classList.remove('on'),3500)}
async function emuPlay(g){if(cur)return;const r=await api.emuRom(g.path);if(r?.error)return toast('⚠ '+r.error);
  let bios='',bt=null;if(g.con==='PS1'&&db.cfg.emuBios){const b=await api.emuRom(db.cfg.emuBios);if(b?.url){bios=b.url;bt=b.tok}}
  const o=document.createElement('div');o.id='emu';o.innerHTML=`<iframe id=emuf allow="autoplay; gamepad; fullscreen" src="${new URL('emu.html',location.href).href}"></iframe><div id=emubar><b>${E(g.name)}</b><span>Échap : menu · Select + Start (manette) : quitter</span><button class="f primary" data-xe=quit>⏹ Quitter la partie</button></div>`;
  document.body.appendChild(o);
  cur={g,tok:r.tok,bt,t0:Date.now(),o};window.emuOn=true;
  g.last=Date.now();now=g;save();(window.sendPlay?sendPlay(g):send({t:'play',playing:g.name}));topbar();music();gaming(true);
  const f=document.getElementById('emuf');f.focus();
  const start=()=>f.contentWindow.postMessage({ibisEmu:1,t:'start',core:EMU[g.con],url:r.url,bios,name:'ibis-'+String(g.id).replace(/[^\w]/g,'_').slice(0,60),vol:(db.cfg.emuVol??80)/100},'*');
  cur.start=start;bar(true)}
function quit(){if(!cur)return;const c=cur;cur=null;window.emuOn=false;c.o.remove();api.emuClose(c.tok);if(c.bt)api.emuClose(c.bt);onEnded({id:c.g.id,ms:Date.now()-c.t0});music()}
window.emuPlay=emuPlay;
addEventListener('message',ev=>{const m=ev.data;if(!m||!m.ibisEmu||!cur)return;
  if(m.t==='ready')cur.start?.();else if(m.t==='esc')bar(true);else if(m.t==='quit')quit();else if(m.t==='err')toast('⚠ '+m.m);else if(m.t==='started')bar(false)});
const X={quit,ext:b=>{const g=byId(S.id);if(g){g.ext=true;save();render()}},int:()=>{const g=byId(S.id);if(g){delete g.ext;save();render()}},
 bios:async()=>{const p=await api.pick('file',[{name:'BIOS',extensions:['bin','rom','img']}]);if(p){db.cfg.emuBios=p;save();render()}},nobios:()=>{delete db.cfg.emuBios;save();render()}};
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-xe]');if(!b||!X[b.dataset.xe])return;ev.preventDefault();try{snd('ok')}catch{}X[b.dataset.xe](b)});
let hold=0;setInterval(()=>{if(!cur)return;let g=null;try{g=[...(navigator.getGamepads?.()||[])].find(x=>x&&x.connected&&x.buttons[8]?.pressed&&x.buttons[9]?.pressed)}catch{}if(g){hold+=100;if(hold>=1200){hold=-1e9;quit()}}else if(hold>0||hold<-1e8)hold=0},100);
document.addEventListener('mousemove',()=>{if(cur)bar(true)});
})();
