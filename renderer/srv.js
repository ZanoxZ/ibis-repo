// ibis — Réglages › Serveur d'amis : démarrer / arrêter le serveur depuis ibis.
(()=>{
const $i=id=>document.getElementById(id);let ST={on:false,port:8787,exists:true,log:[],ips:[]};
const port=()=>Math.max(1024,Math.min(65535,parseInt(db.cfg.srvPort)||8787));
const box=()=>{const a=ST.ips.map(ip=>`ws://${ip}:${ST.port}`);
  return`<div class=line><span><b>${ST.on?'🟢 En cours':'⚫ Arrêté'}</b>${ST.on?` · port ${ST.port}`:''}</span><span class=acts>${ST.on?'<button class=f data-xs=stop>■ Arrêter</button>':'<button class="f primary" data-xs=start>▶ Démarrer le serveur</button>'}</span></div>
  ${ST.exists?'':'<p class=dim>⚠ Fichier <code>server/server.js</code> introuvable dans cette installation (voir la note de mise à jour).</p>'}
  ${ST.on?`<div class=srvu><p class=dim>Utilise-le sur ce PC, ou donne cette adresse à tes amis (même réseau local ou VPN type Tailscale / Radmin) :</p><div class=acts><button class=f data-xs=use>Utiliser ce serveur</button>${a.map(x=>`<button class=f data-xs=copy data-v="${x}">📋 ${x}</button>`).join('')}</div></div>`:''}
  ${ST.log.length?`<pre class=srvlog>${ST.log.map(l=>l.replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;')).join('\n')}</pre>`:''}`};
const sec=()=>`<div class="glass sec"><h3>Serveur d’amis</h3><p class=dim>Lance le serveur de présence et de chat directement depuis ibis. Il s’arrête quand tu fermes ibis. Windows peut demander d’autoriser le réseau la première fois.</p><div id=srvbox>${box()}</div>
  <label class=line>Port<input class=f data-k=cfg.srvPort type=number min=1024 max=65535 value="${port()}" style="max-width:110px"></label>
  <label class=line>Lancer automatiquement avec ibis<input type=checkbox class=f data-k=cfg.srvAuto ${db.cfg.srvAuto?'checked':''}></label></div>`;
window.srvSec=()=>{refresh();return sec()};
async function refresh(){try{ST=await api.srvStatus();const b=$i('srvbox');if(b)b.innerHTML=box()}catch{}}
setInterval(()=>{if(S.v==='settings')refresh()},2000);
const A={start:async()=>{ST=await api.srvStart(port());$i('srvbox').innerHTML=box();setTimeout(refresh,800)},stop:async()=>{ST=await api.srvStop();$i('srvbox').innerHTML=box()},
 use:()=>{db.cfg.server=`ws://localhost:${ST.port}`;save();try{connect()}catch{}toast('Serveur local utilisé');render()},
 copy:b=>{try{navigator.clipboard.writeText(b.dataset.v)}catch{}toast('Adresse copiée')}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-xs]');if(!b||!A[b.dataset.xs])return;snd('ok');A[b.dataset.xs](b)});
// démarrage automatique
setTimeout(async()=>{try{if(db?.cfg?.srvAuto){const s=await api.srvStatus();if(!s.on&&s.exists){await api.srvStart(port())}}}catch{}},3500);
})();
