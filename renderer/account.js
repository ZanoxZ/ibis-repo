/* ibis : compte — connexion, création, récupération par clé de secours, sécurité */
(()=>{'use strict';
const ACC={tab:'login',v:{},show:false,key:null,busy:false,srvOk:null};
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const val=id=>ACC.v[id]??'';
const inp=(id,lab,o={})=>`<label class="line acl">${lab}<span class=accf><input id="${id}" data-acc=1 class=f ${o.pw?`type=${ACC.show?'text':'password'} autocomplete=off`:'type=text'} value="${e(val(id))}" ${o.ph?`placeholder="${o.ph}"`:''} ${o.up?'style="text-transform:uppercase;letter-spacing:.12em"':''}>${o.pw?`<button class="f accg" type=button data-xc=eye title="Afficher / masquer">${ACC.show?'🙈':'👁'}</button>`:''}</span></label>`;
const score=p=>{let s=0;if(p.length>=6)s++;if(p.length>=10)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p)&&/[^\w]|[a-z]/i.test(p))s++;if(/[^\w\s]/.test(p)&&p.length>=8)s++;return Math.min(4,s)};
const SN=['Très faible','Faible','Correct','Bon','Excellent'];
const meter=()=>{const p=val('ac-p'),s=p?score(p):0;return`<div class=accm id=accm><i style="width:${p?(s+1)*20:0}%" class="m${s}"></i><span>${p?SN[s]:'Choisis un mot de passe d’au moins 6 caractères'}</span></div>`};
const tabs=()=>`<div class=acct>${[['login','Connexion'],['register','Créer un compte'],['recover','Mot de passe oublié']].map(([k,l])=>`<button class="f ${ACC.tab===k?'on':''}" data-xc=tab data-v=${k}>${l}</button>`).join('')}</div>`;
const err=()=>soc.err?`<p class=accerr>⚠ ${e(soc.err)}</p>`:'';
const srv=()=>`<label class="line acl">Serveur<span class=accf><input class=f data-k=cfg.server value="${e(db.cfg.server||'')}" placeholder="ws://localhost:8787" id=ac-s><button class="f accg" type=button data-xc=ping title="Tester la connexion">${ACC.srvOk===null?'Tester':ACC.srvOk==='…'?'…':ACC.srvOk?'✔':'✖'}</button></span></label>`;
const out=()=>{const bz=soc.st==='conn'?'disabled':'';
  let f='';
  if(ACC.tab==='login')f=`${inp('ac-n','Pseudo')}${inp('ac-p','Mot de passe',{pw:1})}<div class=acts><button class="f primary" data-xc=go ${bz}>Se connecter</button></div><p class=dim>Mot de passe perdu ? Onglet « Mot de passe oublié » (il faut ta clé de secours).</p>`;
  else if(ACC.tab==='register')f=`${inp('ac-n','Pseudo',{ph:'3 à 20 : lettres, chiffres . _ -'})}${inp('ac-p','Mot de passe',{pw:1})}${meter()}${inp('ac-p2','Confirmer le mot de passe',{pw:1})}<details ${val('ac-i')?'open':''}><summary class=dim>J’ai un code d’invitation</summary>${inp('ac-i','Code d’invitation du serveur')}</details><div class=acts><button class="f primary" data-xc=go ${bz}>Créer le compte</button></div><p class=dim>Une <b>clé de secours</b> te sera donnée : c’est la seule façon de retrouver ton compte si tu oublies ton mot de passe.</p>`;
  else f=`<p class=dim>Entre la clé de secours reçue à la création du compte, puis un nouveau mot de passe.</p>${inp('ac-n','Pseudo')}${inp('ac-k','Clé de secours',{ph:'XXXX-XXXX-XXXX-XXXX',up:1})}${inp('ac-p','Nouveau mot de passe',{pw:1})}${inp('ac-p2','Confirmer le mot de passe',{pw:1})}<div class=acts><button class="f primary" data-xc=go ${bz}>Récupérer mon compte</button></div>`;
  return`${srv()}${tabs()}<div class=accform>${soc.st==='conn'?'<p class=dim>⏳ Connexion…</p>':''}${err()}${f}</div>`};
const inn=()=>`<div class=accme><span class=accav>${av(db.profile)}</span><span><b>${e(soc.name)}</b><br><span class=dim>${e(db.cfg.server||'')}</span></span></div><div class=acts><button class=f data-a=logout>Se déconnecter</button></div>
  ${soc.rk?'':`<p class=accwarn>⚠ Ce compte n’a pas de clé de secours : si tu oublies ton mot de passe, il sera perdu. Génère-en une ci-dessous.</p>`}
  <details ${soc.rk?'':'open'}><summary><b>Sécurité du compte</b></summary><div class=accform>
   <p class=dim>Clé de secours — ${soc.rk?'une clé existe. En générer une nouvelle invalide l’ancienne.':'aucune clé enregistrée.'}</p>${inp('ac-o','Mot de passe actuel',{pw:1})}<div class=acts><button class=f data-xc=rk>🔑 ${soc.rk?'Générer une nouvelle clé':'Générer ma clé de secours'}</button></div>
   <hr class=acchr><p class=dim>Changer le mot de passe</p>${inp('ac-o2','Mot de passe actuel',{pw:1})}${inp('ac-p','Nouveau mot de passe',{pw:1})}${meter()}${inp('ac-p2','Confirmer',{pw:1})}<div class=acts><button class=f data-xc=chpw>Changer le mot de passe</button></div></div></details>`;
const body=()=>soc.st==='ok'?inn():out();
window.accSec=()=>{if(!ACC.v['ac-n']&&!ACC.init){ACC.init=1;ACC.v['ac-n']=db.cfg.user||db.profile.name||''}return`<div id=accbox>${body()}</div>`};
function refresh(){const b=document.getElementById('accbox');if(b)b.innerHTML=body()}
window.accRefresh=refresh;
/* clé de secours : fenêtre à garder */
window.accKey=k=>{if(!k)return;ACC.key=k;showKey()};
function showKey(){let d=document.getElementById('acckey');if(!d){d=document.createElement('div');d.id='acckey';document.body.appendChild(d)}
  d.innerHTML=`<div class="glass acckb"><h2>🔑 Ta clé de secours</h2><p>Note-la ou copie-la <b>maintenant</b>, dans un endroit sûr. Elle ne sera plus jamais affichée : elle seule permet de retrouver ton compte si tu oublies ton mot de passe.</p><div class=acckv>${e(ACC.key)}</div><div class=acts><button class=f data-xc=kcopy>📋 Copier</button><button class=f data-xc=ksave>💾 Enregistrer en .txt</button></div><label class=line>J’ai bien conservé ma clé<input type=checkbox class=f id=ackok></label><div class=acts><button class="f primary" data-xc=kclose>Terminer</button></div></div>`;d.className='on'}
const need=(c,m)=>{if(!c)toast('⚠ '+m);return c};
const g=id=>(document.getElementById(id)?.value??ACC.v[id]??'');
const A={
 eye:()=>{ACC.show=!ACC.show;refresh()},
 tab:b=>{ACC.tab=b.dataset.v;ACC.v['ac-p']='';ACC.v['ac-p2']='';ACC.v['ac-k']='';soc.err='';refresh()},
 ping:()=>{const u=db.cfg.server;if(!u)return toast('Entre une adresse de serveur');ACC.srvOk='…';refresh();let w;try{w=new WebSocket(u)}catch{ACC.srvOk=false;return refresh()}
  const t=setTimeout(()=>{try{w.close()}catch{}ACC.srvOk=false;refresh()},4000);w.onopen=()=>{clearTimeout(t);ACC.srvOk=true;refresh();w.close()};w.onerror=()=>{clearTimeout(t);ACC.srvOk=false;refresh()}},
 go:()=>{const n=g('ac-n').trim(),p=g('ac-p');if(!need(db.cfg.server,'Entre d’abord l’adresse du serveur'))return;if(!need(n,'Entre ton pseudo'))return;
  if(ACC.tab==='login'){if(!need(p,'Entre ton mot de passe'))return;connect('login',n,p)}
  else{if(!need(p.length>=6,'Mot de passe : 6 caractères minimum'))return;if(!need(p===g('ac-p2'),'Les deux mots de passe sont différents'))return;
    if(ACC.tab==='register')connect('register',n,p,g('ac-i').trim());
    else{const k=g('ac-k');if(!need(k.replace(/[^a-z0-9]/gi,'').length===16,'Clé de secours : 16 caractères (XXXX-XXXX-XXXX-XXXX)'))return;connect('recover',n,p,'',k)}}
  ACC.v['ac-p']=ACC.v['ac-p2']=''},
 rk:()=>{const p=g('ac-o');if(!need(p,'Entre ton mot de passe actuel'))return;send({t:'rkgen',pw:p});ACC.v['ac-o']='';const i=document.getElementById('ac-o');if(i)i.value=''},
 chpw:()=>{const o=g('ac-o2'),p=g('ac-p');if(!need(o,'Entre ton mot de passe actuel'))return;if(!need(p.length>=6,'Nouveau mot de passe : 6 caractères minimum'))return;if(!need(p===g('ac-p2'),'Les deux mots de passe sont différents'))return;
  send({t:'chpw',old:o,pw:p});ACC.v['ac-o2']=ACC.v['ac-p']=ACC.v['ac-p2']='';refresh()},
 kcopy:()=>{try{navigator.clipboard.writeText(ACC.key)}catch{}toast('Clé copiée')},
 ksave:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([`Clé de secours ibis\nCompte : ${soc.name}\nServeur : ${db.cfg.server||''}\nClé : ${ACC.key}\n`],{type:'text/plain'}));a.download='ibis-cle-de-secours.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
 kclose:()=>{if(!document.getElementById('ackok')?.checked)return toast('Coche la case une fois ta clé conservée');ACC.key=null;document.getElementById('acckey')?.remove();refresh()}};
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-xc]');if(!b||!A[b.dataset.xc])return;try{snd('ok')}catch{}A[b.dataset.xc](b)});
document.addEventListener('input',ev=>{const t=ev.target;if(!t.id?.startsWith('ac-'))return;ACC.v[t.id]=t.value;if(t.id==='ac-p'){const m=document.getElementById('accm');if(m){const s=t.value?score(t.value):0;m.innerHTML=`<i style="width:${t.value?(s+1)*20:0}%" class="m${s}"></i><span>${t.value?SN[s]:'Choisis un mot de passe d’au moins 6 caractères'}</span>`}}});
window.accEnter=()=>{if(soc.st==='ok')return;A.go()};
/* rafraîchir la carte quand l'état de connexion change */
const _o=onSoc;onSoc=function(m){_o.apply(this,arguments);if(m&&(m.t==='authok'||m.t==='autherr')){if(m.t==='autherr')ACC.srvOk=null;setTimeout(refresh,0)}};
})();
