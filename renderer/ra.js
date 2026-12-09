/* ibis : RetroAchievements — progression, succès par jeu et notifications de déblocage (lecture seule via l'API web officielle) */
(()=>{'use strict';
const RA={tab:'recent',prof:null,recent:null,unl:null,err:'',busy:false,game:{},gid:null,f:'all',cand:{},seen:null,last:null,test:''};
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MED='https://media.retroachievements.org',U=()=>db.cfg.raUser||'',K=()=>db.cfg.raKey||'',ok=()=>!!(U()&&K());
const call=(ep,p={})=>api.raCall(ep,{u:U(),...p},K());
const img=(p,c='')=>p?`<img class="${c}" src="${/^https?:/.test(p)?e(p):MED+e(p)}" loading=lazy>`:'';
const badge=(n,lock)=>`${MED}/Badge/${e(n)}${lock?'_lock':''}.png`;
const rer=()=>{if(['ra','rag'].includes(S.v)){const y=document.querySelector('#rav')?.scrollTop||0,a=document.activeElement?.id;render();const m=document.querySelector('#rav');if(m)m.scrollTop=y;if(a&&/^ra-/.test(a)){const i=document.getElementById(a);i?.focus()}}};
const gid=s=>{const m=String(s||'').match(/(\d{1,8})\s*\/?\s*$/)||String(s).match(/game\/(\d+)/);return m?+m[1]:0};
/* ---- connexion ---- */
const form=()=>`<div class=raform><label class="line acl">Pseudo RetroAchievements<input id=ra-u class=f value="${e(U())}" autocomplete=off></label>
 <label class="line acl">Clé API web<span class=accf><input id=ra-k class=f type=password value="${e(K())}" autocomplete=off placeholder="Colle ta clé (retroachievements.org > Paramètres > Clés)"></span></label>
 <div class=acts><button class="f primary" data-xra=login>Se connecter</button>${ok()?'<button class=f data-xra=logout>Déconnecter</button>':''}</div>${RA.test?`<p class=${/^✔/.test(RA.test)?'dim':'accerr'}>${e(RA.test)}</p>`:''}
 <p class=dim>Ta clé se trouve sur retroachievements.org, page Paramètres. Elle reste sur ton PC. ibis ne fait que <b>lire</b> ta progression : pour que les succès se débloquent, ton émulateur (RetroArch, DuckStation, PCSX2, PPSSPP, mGBA…) doit être connecté à ton compte RetroAchievements.</p></div>`;
window.raSec=()=>`<div class="glass sec"><h3>RetroAchievements</h3>${form()}<label class=line>Notification à chaque succès débloqué<input type=checkbox class=f data-k=cfg.raNotif ${db.cfg.raNotif!==false?'checked':''}></label></div>`;
/* ---- données ---- */
async function load(force){if(!ok()||RA.busy||(RA.prof&&!force))return;RA.busy=true;RA.err='';rer();
  const[p,r,u]=await Promise.all([call('GetUserProfile'),call('GetUserRecentlyPlayedGames',{c:30}),call('GetUserRecentAchievements',{m:10080})]);RA.busy=false;
  if(p?.error)RA.err=p.error;else{RA.prof=p;RA.recent=Array.isArray(r)?r:[];RA.unl=Array.isArray(u)?u:[]}rer()}
async function loadGame(id,force){if(!ok())return;if(RA.game[id]&&!force)return;const d=await call('GetGameInfoAndUserProgress',{g:id});if(d?.error){RA.err=d.error;return rer()}RA.game[id]=d;
  const g=db.games.find(x=>x.ra===id);if(g){g.raStat={n:+d.NumAwardedToUser||0,t:+d.NumAchievements||0};save()}rer()}
const pct=(a,b)=>b?Math.round(a/b*100):0;
const bar=(a,b)=>`<div class=rabar><i style="width:${pct(a,b)}%"></i></div>`;
/* ---- page principale ---- */
V.ra=function(){if(!ok())return`<div class=rav id=rav><h2>${ICO.trophy||''} RetroAchievements</h2><div class=glass style="padding:18px;max-width:640px"><p>Connecte ton compte RetroAchievements pour voir ta progression, tes succès par jeu et recevoir une notification à chaque déblocage.</p>${form()}</div></div>`;
  if(!RA.prof&&!RA.busy&&!RA.err)setTimeout(()=>load(),0);const p=RA.prof;
  const hd=p?`<div class="glass rahead">${img(p.UserPic,'raav')}<div><h2>${e(p.User||U())}</h2><p class=dim>${e(p.RichPresenceMsg||'')}</p></div><div class=rastat><b>${(+p.TotalPoints||0).toLocaleString('fr-FR')}</b><small>points</small></div><div class=rastat><b>${(+p.TotalTruePoints||0).toLocaleString('fr-FR')}</b><small>points RetroPoints</small></div><div class=rastat><b>${e(String(p.MemberSince||'').slice(0,10))}</b><small>membre depuis</small></div><button class=f data-xra=refresh>↻</button></div>`:'';
  const T=[['recent','Jeux récents'],['unl','Déblocages (7 jours)'],['mine','Mes jeux ibis']];
  let body='';
  if(RA.tab==='recent')body=`<div class=ragrid>${(RA.recent||[]).map(x=>`<div class="f glass racard" tabindex=0 data-xra=open data-v=${+x.GameID}>${img(x.ImageIcon,'raic')}<div><b>${e(x.Title)}</b><small>${e(x.ConsoleName)}</small>${bar(+x.NumAchieved||0,+x.NumPossibleAchievements||0)}<small>${+x.NumAchieved||0} / ${+x.NumPossibleAchievements||0} succès · ${+x.ScoreAchieved||0} pts</small></div></div>`).join('')||'<p class=dim>Aucun jeu récent.</p>'}</div>`;
  else if(RA.tab==='unl')body=`<div class=ralist>${(RA.unl||[]).map(x=>`<div class="glass raun"><img src="${badge(x.BadgeName||x.badgeName)}"><div><b>${e(x.Title||x.title)}</b><small>${e(x.Description||x.description)}</small><small class=dim>${e(x.GameTitle||x.gameTitle)} · ${e(x.Date||x.date)}</small></div><span class=rapt>${+(x.Points??x.points)||0}</span></div>`).join('')||'<p class=dim>Aucun succès débloqué ces 7 derniers jours.</p>'}</div>`;
  else{const L=db.games.filter(g=>g.type==='rom');body=`<div class=ralist>${L.map(g=>`<div class="glass raun"><div><b>${e(g.name)}</b><small>${e(g.con)}</small></div>${g.ra?`<span class=rapt>${g.raStat?g.raStat.n+'/'+g.raStat.t:'lié'}</span><button class=f data-xra=open data-v=${g.ra}>Voir</button>`:`<button class=f data-xra=find data-v="${e(g.id)}">Lier</button>`}</div>`).join('')||'<p class=dim>Aucun jeu ROM dans ta bibliothèque.</p>'}</div>`}
  return`<div class=rav id=rav><h2 class=ratt>${ICO.trophy||''} RetroAchievements</h2>${RA.err?`<p class=accerr>⚠ ${e(RA.err)}</p>`:''}${RA.busy?'<p class=dim>⏳ Chargement…</p>':''}${hd}<div class=acct>${T.map(([k,l])=>`<button class="f ${RA.tab===k?'on':''}" data-xra=tab data-v=${k}>${l}</button>`).join('')}</div>${body}</div>`};
/* ---- fiche d'un jeu ---- */
V.rag=function(){const id=RA.gid,d=RA.game[id];if(!d){if(ok())loadGame(id);return`<div class=rav id=rav><button class=f data-a=back>← Retour</button><p class=dim>${RA.err?'⚠ '+e(RA.err):'⏳ Chargement…'}</p></div>`}
  const A=Object.values(d.Achievements||d.achievements||{}).sort((a,b)=>(a.DisplayOrder||0)-(b.DisplayOrder||0)),got=x=>!!(x.DateEarned||x.DateEarnedHardcore),n=A.filter(got).length;
  const L=A.filter(x=>RA.f==='all'||(RA.f==='got'?got(x):!got(x))),pts=A.reduce((s,x)=>s+(+x.Points||0),0),mp=A.filter(got).reduce((s,x)=>s+(+x.Points||0),0);
  return`<div class=rav id=rav><button class=f data-a=back>← Retour</button><div class="glass rahead">${img(d.ImageIcon,'raic big')}<div><h2>${e(d.Title)}</h2><p class=dim>${e(d.ConsoleName)}${d.Developer?' · '+e(d.Developer):''}${d.Released?' · '+e(String(d.Released).slice(0,4)):''}</p>${bar(n,A.length)}<small>${n} / ${A.length} succès · ${mp} / ${pts} points</small></div><button class=f data-xra=web data-v=${id}>↗ retroachievements.org</button></div>
  <div class=acct>${[['all','Tous'],['got','Débloqués'],['lock','Verrouillés']].map(([k,l])=>`<button class="f ${RA.f===k?'on':''}" data-xra=filt data-v=${k}>${l}</button>`).join('')}</div>
  <div class=ralist>${L.map(x=>`<div class="glass raun ${got(x)?'':'lk'}"><img src="${badge(x.BadgeName,!got(x))}"><div><b>${e(x.Title)}</b><small>${e(x.Description)}</small>${got(x)?`<small class=dim>Débloqué le ${e(String(x.DateEarnedHardcore||x.DateEarned).slice(0,10))}${x.DateEarnedHardcore?' (hardcore)':''}</small>`:`<small class=dim>${+x.NumAwarded||0} joueurs l'ont débloqué</small>`}</div><span class=rapt>${+x.Points||0}</span></div>`).join('')}</div></div>`};
/* ---- boîte sur la fiche d'un jeu ROM ---- */
window.raBox=g=>{if(g.type!=='rom')return'';
  if(!ok())return`<p class=dim>🏆 <a data-a=go data-v=ra>Connecte RetroAchievements</a> pour suivre les succès de ce jeu.</p>`;
  if(g.ra){if(!g.raStat&&!RA.game[g.ra])loadGame(g.ra);const s=g.raStat;return`<div class="glass rabox"><b>🏆 RetroAchievements</b> ${s?`<span class=rapt>${s.n} / ${s.t}</span>${bar(s.n,s.t)}`:'<small class=dim>chargement…</small>'}<div class=acts><button class="f primary" data-xra=open data-v=${g.ra}>Voir les succès</button><button class=f data-xra=unlink data-v="${e(g.id)}">Délier</button></div></div>`}
  const c=RA.cand[g.id];return`<div class="glass rabox"><b>🏆 RetroAchievements</b>${c==='busy'?'<p class=dim>⏳ Recherche…</p>':Array.isArray(c)?(c.length?`<p class=dim>Choisis le bon jeu :</p><div class=ralist>${c.map(x=>`<button class="f raop" data-xra=pick data-v="${e(g.id)}" data-i=${x.id} data-t="${e(x.title)}">${e(x.title.split(' | ')[0])} <small>${x.n} succès</small></button>`).join('')}</div>`:'<p class=dim>Aucun jeu trouvé. Colle l’ID ou l’adresse de sa page RetroAchievements :</p>'):'<p class=dim>Ce jeu n’est pas encore lié.</p>'}
   <div class=acts><button class=f data-xra=find data-v="${e(g.id)}">🔎 Trouver automatiquement</button><input class=f id=ra-id placeholder="ID ou adresse du jeu" style="max-width:220px"><button class=f data-xra=manual data-v="${e(g.id)}">Lier</button></div></div>`};
/* ---- actions ---- */
const X={
 tab:b=>{RA.tab=b.dataset.v;rer()},refresh:()=>load(true),filt:b=>{RA.f=b.dataset.v;rer()},
 open:b=>{RA.gid=+b.dataset.v;RA.f='all';go('rag')},web:b=>api.raOpen?.(+b.dataset.v),
 login:async()=>{db.cfg.raUser=document.getElementById('ra-u')?.value.trim()||'';db.cfg.raKey=document.getElementById('ra-k')?.value.trim()||'';save();RA.test='Vérification…';rer();
  const p=await call('GetUserProfile');if(p?.error){RA.test='✖ '+p.error;db.cfg.raKey=db.cfg.raKey;RA.prof=null}else if(!p?.User){RA.test='✖ Compte introuvable';}else{RA.test='✔ Connecté : '+p.User;RA.prof=null;db.cfg.raUser=p.User;save();toast('RetroAchievements connecté')}
  rer();if(S.v==='settings')render()},
 logout:()=>{db.cfg.raUser=db.cfg.raKey='';RA.prof=RA.recent=RA.unl=null;RA.test='';RA.game={};save();render()},
 find:async b=>{const g=db.games.find(x=>x.id===b.dataset.v);if(!g)return;if(!ok())return toast('Connecte d’abord RetroAchievements');RA.cand[g.id]='busy';render();
  const r=await api.raFind(g.con,g.name,K());if(r?.error){delete RA.cand[g.id];render();return toast('⚠ '+r.error)}if(r.unsupported){delete RA.cand[g.id];render();return toast('Console non prise en charge par RetroAchievements')}
  const c=r.cands||[];if(c.length&&c[0].s>=.85&&(c.length===1||c[0].s-c[1].s>=.1)){delete RA.cand[g.id];return link(g,c[0].id,c[0].title)}RA.cand[g.id]=c;render()},
 pick:b=>{const g=db.games.find(x=>x.id===b.dataset.v);if(g)link(g,+b.dataset.i,b.dataset.t)},
 manual:b=>{const g=db.games.find(x=>x.id===b.dataset.v),i=gid(document.getElementById('ra-id')?.value);if(!g||!i)return toast('ID de jeu invalide');link(g,i,'')},
 unlink:b=>{const g=db.games.find(x=>x.id===b.dataset.v);if(!g)return;delete g.ra;delete g.raStat;delete RA.cand[g.id];save();render()}};
function link(g,id,t){g.ra=id;g.raTitle=t;delete g.raStat;delete RA.cand[g.id];save();toast('🏆 Jeu lié à RetroAchievements');loadGame(id,true);render()}
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-xra]');if(!b||!X[b.dataset.xra])return;try{snd('ok')}catch{}X[b.dataset.xra](b)});
document.addEventListener('input',ev=>{const t=ev.target;if(t.id==='ra-u'){db.cfg.raUser=t.value.trim()}else if(t.id==='ra-k'){db.cfg.raKey=t.value.trim()}});
/* ---- notifications de déblocage pendant une partie ---- */
let prev=null,busy=false;
async function tick(){if(busy||!ok()||db.cfg.raNotif===false)return;const playing=now&&now.ra?now:null,was=prev;
  if(!playing&&!was)return;busy=true;try{const r=await call('GetUserRecentAchievements',{m:3});if(Array.isArray(r)){const ids=r.map(x=>(x.AchievementID??x.achievementId)+'|'+(x.HardcoreMode??x.hardcoreMode??0));
    if(RA.seen===null||(playing&&(!was||was.id!==playing.id)&&RA.seen===undefined)){RA.seen=new Set(ids)}
    else{for(let i=0;i<r.length;i++){if(RA.seen.has(ids[i]))continue;RA.seen.add(ids[i]);const x=r[i];window.actPost?.('ach',`a débloqué 🏆 ${x.Title||x.title} (${+(x.Points??x.points)||0} pts)`,x.GameTitle||x.gameTitle||'');notify('🏆 '+(x.Title||x.title),`${x.GameTitle||x.gameTitle||''} · ${+(x.Points??x.points)||0} pts`,{k:'go',v:'ra'});RA.prof=null;const g=db.games.find(y=>y.ra===+(x.GameID??x.gameId));if(g)delete g.raStat}}}}catch{}
  prev=playing;busy=false}
RA.seen=null;setInterval(()=>{const pl=now&&now.ra?now:null;if(pl&&(!prev||prev.id!==pl.id))RA.seen=null;tick()},20000);
})();
