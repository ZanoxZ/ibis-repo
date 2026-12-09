/* ibis : côté « friendly » — statut enrichi (affiche, durée, heures), activité partagée automatiquement dans le Hub, bouton « Rejoindre » */
(()=>{'use strict';
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nz=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const fmt=ms=>{const m=Math.round(ms/6e4);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?String(m%60).padStart(2,'0'):'')};
/* ---- statut enrichi ---- */
const COV={};
async function thumb(g){if(g.id in COV)return COV[g.id];COV[g.id]='';let p=g.cover;if(!p||/^https?:/i.test(p))return'';
  try{if(/^file:/i.test(p))p=decodeURI(new URL(p).pathname).replace(/^\/([A-Za-z]:)/,'$1');const d=await api.fileData(p);if(!d)return'';
    const i=await new Promise((ok,ko)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=ko;im.src=d});
    const c=document.createElement('canvas');c.width=72;c.height=96;const x=c.getContext('2d'),r=Math.max(72/i.width,96/i.height),w=i.width*r,h=i.height*r;x.fillStyle='#111';x.fillRect(0,0,72,96);x.drawImage(i,(72-w)/2,(96-h)/2,w,h);
    const u=c.toDataURL('image/jpeg',.6);if(u.length<11000)COV[g.id]=u}catch{}return COV[g.id]}
window.sendPlay=async g=>{const info={since:Date.now(),h:Math.round((g.ms||0)/36e4)/10,con:g.type==='rom'?g.con:'',rc:g.rc?.repo||'',ra:g.ra||0,cover:COV[g.id]||''};
  send({t:'play',playing:g.name,info});if(info.cover)return;const c=await thumb(g);if(c&&now&&now.id===g.id){info.cover=c;send({t:'play',playing:g.name,info})}};
window.pTime=p=>{const i=p?.info;if(!i)return'';const m=Math.floor((Date.now()-i.since)/6e4);return(i.since?' · '+(m<1?'vient de commencer':'depuis '+(m<60?m+' min':Math.floor(m/60)+' h')):'')+(i.h?' · '+i.h+' h au total':'')};
/* ---- rejoindre ---- */
window.findLocal=p=>{if(!p?.playing)return null;const i=p.info||{};return db.games.find(g=>(i.rc&&g.rc?.repo?.toLowerCase()===i.rc.toLowerCase())||(i.ra&&g.ra===i.ra)||nz(g.name)===nz(p.playing))||null};
window.joinBtn=(n,big)=>{const p=pres[n];if(!p?.on||!p.playing)return'';const g=findLocal(p);
  if(g)return`<span class="f hjoin ${big?'big':''}" role=button tabindex=0 data-xo=join data-v="${E(n)}">▶ Rejoindre</span>`;
  if(p.info?.rc)return`<span class="f hjoin ${big?'big':''}" role=button tabindex=0 data-xo=join data-v="${E(n)}">⬇ L’installer</span>`;
  return big?`<span class="hjoin none">Tu n’as pas ce jeu</span>`:''};
window.joinFriend=n=>{const p=pres[n];if(!p?.playing)return toast(n+' ne joue plus');const g=findLocal(p);
  if(g){if(now)return toast('Tu joues déjà à '+now.name);toast('🎮 Tu rejoins '+n+' sur '+g.name);return play(g.id)}
  if(p.info?.rc&&window.rcShow)return rcShow(p.info.rc);toast('Tu n’as pas '+p.playing+' dans ta bibliothèque')};
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-xo=join]');if(!b)return;ev.preventDefault();ev.stopPropagation();try{snd('ok')}catch{}joinFriend(b.dataset.v)},true);
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target?.dataset?.xo==='join'){ev.preventDefault();ev.stopPropagation();joinFriend(ev.target.dataset.v)}},true);
/* ---- activité partagée ---- */
const ACTS=[['play','Parties terminées (« a joué 1 h à… »)'],['mile','Étapes de temps de jeu (10 h, 50 h, 100 h…)'],['ach','Succès RetroAchievements débloqués'],['inst','Jeux et recomps installés']];
let sent=[];
window.actPost=(kind,text,game)=>{if(db.cfg.actOn===false||db.cfg.act?.[kind]===false||soc.st!=='ok'||!soc.friends?.length)return;
  const n=Date.now();sent=sent.filter(t=>n-t.t<36e5);if(sent.length>=6||sent.some(t=>t.x===text))return;sent.push({t:n,x:text});window.hubAct?.(text,game,kind)};
window.actEnded=(g,ms)=>{if(!g||!(ms>0))return;const tot=(g.ms||0)/36e5,prev=tot-ms/36e5;let hit=0;
  for(const M of[10,25,50,100,250,500,1000])if(prev<M&&tot>=M){window.actPost('mile',`a atteint ${M} h de jeu sur ${g.name}`,g.name);hit=1}
  if(!hit&&ms>=15*6e4)window.actPost('play',`a joué ${fmt(ms)} à ${g.name}`,g.name)};
window.actSec=()=>`<div class="glass sec"><h3>Activité partagée</h3><p class=dim>ibis publie automatiquement dans le Hub de tes amis ce que tu fais. Tes amis peuvent réagir ou commenter. Choisis ce qui est partagé :</p>
 <label class=line><b>Partager mon activité</b><input type=checkbox class=f data-k=cfg.actOn ${db.cfg.actOn!==false?'checked':''}></label>
 ${ACTS.map(([k,l])=>`<label class=line>${l}<input type=checkbox class=f data-ak=${k} ${db.cfg.act?.[k]!==false?'checked':''}></label>`).join('')}
 <p class=dim>Maximum 6 publications automatiques par heure. Tu peux supprimer n’importe laquelle depuis le Hub.</p></div>`;
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset?.ak){(db.cfg.act??={})[t.dataset.ak]=t.checked;save()}});
})();
