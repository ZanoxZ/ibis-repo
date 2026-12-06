// ibis — Hub amis : fil d'actualité, profils d'amis (bannière + statut), publications avec captures, likes, réponses, grande page Messages.
// Tout passe par la messagerie existante du serveur (enveloppes JSON dans des messages « chat » invisibles du panneau Amis).
(()=>{
const $i=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)];
const H=()=>db.hub??={posts:[],hf:{},q:[]};
const HUB={p:'home',fr:null,chat:null,open:{},q:'',cmp:null};
window.HUB=HUB;
const nz2=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const hu=n=>{let h=0;for(const c of String(n))h=(h*31+c.charCodeAt(0))%360;return h};
const friendsOn=()=>(soc.friends||[]).filter(n=>pres[n]?.on);
const mine=()=>soc.name||db.cfg.user||'moi';
const gameCover=n=>{const g=(db.games||[]).find(x=>nz2(x.name)===nz2(n));return g?.cover||''};

/* ---------- transport : enveloppes dans les messages « chat » ---------- */
const OUT=[];let outT=0;
function pump(){if(outT)return;outT=setTimeout(function f(){outT=0;const o=OUT.shift();if(!o)return;try{send({t:'chat',to:o.to,x:o.x})}catch{}if(OUT.length)outT=setTimeout(f,35)},0)}
function tx(to,obj){if(soc.st!=='ok')return false;const s='\u0001'+JSON.stringify(obj);
  if(s.length<=1400)OUT.push({to,x:s});else{const id=rid(),n=Math.ceil(s.length/1300);for(let i=0;i<n;i++)OUT.push({to,x:'\u0002'+id+'|'+i+'|'+n+'|'+s.slice(i*1300,(i+1)*1300)})}
  pump();return true}
const txAll=obj=>friendsOn().forEach(n=>tx(n,obj));
const BUF={};
function rx(m){let x=m.x;if(x[0]==='\u0002'){const [id,i,n,...r]=x.slice(1).split('|'),k=m.from+id,b=BUF[k]??={p:[],c:0,t:Date.now(),n:+n};if(b.p[+i]==null){b.p[+i]=r.join('|');b.c++}
    if(b.c<b.n)return;delete BUF[k];x=b.p.join('')}
  for(const k in BUF)if(Date.now()-BUF[k].t>6e4)delete BUF[k];
  let o;try{o=JSON.parse(x.slice(1))}catch{return}if(!o||typeof o!=='object')return;apply(m.from,o)}

/* ---------- images : réduction en JPEG ---------- */
function prep(src,w=520,q=.6,ratio=0){return new Promise((ok,ko)=>{const i=new Image();i.onload=()=>{try{let W=i.width,Hh=i.height,sx=0,sy=0,sw=W,sh=Hh;
  if(ratio){const r=W/Hh;if(r>ratio){sw=Hh*ratio;sx=(W-sw)/2}else{sh=W/ratio;sy=(Hh-sh)/2}}
  const k=Math.min(1,w/sw),c=document.createElement('canvas');c.width=Math.round(sw*k);c.height=Math.round(sh*k);c.getContext('2d').drawImage(i,sx,sy,sw,sh,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',q))}catch(e){ko(e)}};i.onerror=ko;i.src=src})}
async function toData(u){if(/^data:/.test(u))return u;if(/^file:/.test(u)){const p=decodeURI(u.replace(/^file:\/\/\//,''));const d=await api.fileData(p);if(d)return d}return u}
const fromFile=f=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});

/* ---------- profil partagé : statut + bannière ---------- */
let myBan={src:null,data:''};
async function banner(){const c=cardCfg(),src=c.url||c.media||'';if(!src||/\.(mp4|webm)(\?|$)/i.test(src)||c.vid){myBan={src,data:''};return''}
  if(myBan.src===src)return myBan.data;try{myBan={src,data:await prep(await toData(src),480,.62,3)}}catch{myBan={src,data:''}}return myBan.data}
let lastProf='';
async function profObj(){return{k:'prof',s:db.profile.status||'',b:await banner()}}
async function shareProf(force,to){const o=await profObj(),h=o.s+'|'+o.b.length;if(!force&&h===lastProf)return;lastProf=h;to?tx(to,o):txAll(o)}
setInterval(()=>{if(soc.st==='ok')shareProf(false).catch(()=>{})},20000);

/* ---------- logique des publications ---------- */
function trim(){const P=H().posts;P.sort((a,b)=>b.ts-a.ts);P.length=Math.min(P.length,80);P.slice(25).forEach(p=>{if(p.img&&p.a!==mine())delete p.img})}
const slim=p=>({id:p.id,l:p.l||[],r:p.r||[]});
function mergeUpd(p,u){p.l=u.l||[];p.r=u.r||[]}
function apply(from,o){const h=H();
  if(o.k==='prof'){h.hf[from]={s:String(o.s||'').slice(0,160),b:typeof o.b==='string'&&o.b.startsWith('data:image/')?o.b:'',ts:Date.now()};save()}
  else if(o.k==='post'&&o.p&&o.p.id&&o.p.a===from){const old=h.posts.find(x=>x.id===o.p.id);
    if(old){mergeUpd(old,o.p);if(!old.img&&o.p.img)old.img=o.p.img}
    else{const p={id:String(o.p.id).slice(0,24),a:from,ts:+o.p.ts||Date.now(),x:String(o.p.x||'').slice(0,500),g:String(o.p.g||'').slice(0,80),l:o.p.l||[],r:(o.p.r||[]).slice(0,60)};
      if(typeof o.p.img==='string'&&o.p.img.startsWith('data:image/'))p.img=o.p.img;h.posts.push(p);if(Date.now()-p.ts<36e5)notify('📰',`${from} a publié${p.img?' une capture':''}`,{k:'hub'})}trim();save()}
  else if(o.k==='like'){const p=h.posts.find(x=>x.id===o.id&&x.a===mine());if(!p)return;const l=p.l??=[],i=l.indexOf(from);o.on===false?(i>=0&&l.splice(i,1)):(i<0&&(l.push(from),notify('❤',`${from} aime ta publication`,{k:'hub'})));save();txAll({k:'post',p:{...slim(p),id:p.id,a:p.a}})}
  else if(o.k==='reply'&&o.r){const p=h.posts.find(x=>x.id===o.id&&x.a===mine());if(!p)return;const r=p.r??=[];if(r.some(y=>y.id===o.r.id))return;r.push({id:String(o.r.id).slice(0,24),a:from,x:String(o.r.x||'').slice(0,300),ts:+o.r.ts||Date.now()});notify('💬',`${from} a répondu : ${String(o.r.x||'').slice(0,60)}`,{k:'hub'});save();txAll({k:'post',p:{...slim(p),id:p.id,a:p.a}})}
  else if(o.k==='del'){h.posts=h.posts.filter(x=>!(x.id===o.id&&x.a===from));save()}
  else if(o.k==='dmimg'&&typeof o.img==='string'&&o.img.startsWith('data:image/')){((db.chats??={})[from]??=[]).push({x:'📷 Capture'+(o.x?' — '+String(o.x).slice(0,200):''),img:o.img,ts:Date.now()});const L=db.chats[from];L.splice(0,Math.max(0,L.length-100));L.filter(m=>m.img).slice(0,-20).forEach(m=>delete m.img);
    if(!(FP.open&&S.chat===from)&&!(S.v==='hub'&&HUB.p==='msg'&&HUB.chat===from)){unr[from]=(unr[from]||0)+1;notify('💬 '+from,'📷 Capture',{k:'chat',v:from})}save()}
  hubRefresh()}
function syncTo(n){const h=H();shareProf(true,n).catch(()=>{});
  h.posts.filter(p=>p.a===mine()).slice(0,6).forEach(p=>tx(n,{k:'post',p}));
  const q=h.q.filter(x=>x.to===n);if(q.length){h.q=h.q.filter(x=>x.to!==n);q.forEach(x=>tx(n,x.o));save()}}
/* hook réseau : enveloppes invisibles + arrivée en ligne d'un ami */
const _onSoc=onSoc;onSoc=function(m){
  if(m&&m.t==='chat'&&typeof m.x==='string'&&(m.x[0]==='\u0001'||m.x[0]==='\u0002')){rx(m);return}
  const prev=m&&m.t==='pres'?pres[m.name]:null;_onSoc.apply(this,arguments);
  if(m&&m.t==='pres'&&m.on&&!(prev&&prev.on))setTimeout(()=>syncTo(m.name),1500);
  if(m&&(m.t==='pres'||m.t==='chat'||m.t==='friends'))hubRefresh()};
function toAuthor(p,o){if(tx(p.a,o)&&pres[p.a]?.on)return;if(pres[p.a]?.on===false||!pres[p.a]){H().q.push({to:p.a,o});H().q=H().q.slice(-40);save()}}

/* ---------- actions ---------- */
function publish(x,img,g){const p={id:rid(),a:mine(),ts:Date.now(),x:x.trim().slice(0,500),g:g||'',l:[],r:[]};if(img)p.img=img;H().posts.push(p);trim();save();txAll({k:'post',p});return p}
function like(id){const p=H().posts.find(x=>x.id===id);if(!p)return;const me=mine(),l=p.l??=[],i=l.indexOf(me),on=i<0;on?l.push(me):l.splice(i,1);save();
  if(p.a===me)txAll({k:'post',p:{...slim(p),a:p.a}});else toAuthor(p,{k:'like',id,on});hubRefresh()}
function reply(id,x){x=x.trim().slice(0,300);if(!x)return;const p=H().posts.find(y=>y.id===id);if(!p)return;const r={id:rid(),a:mine(),x,ts:Date.now()};(p.r??=[]).push(r);save();
  if(p.a===mine())txAll({k:'post',p:{...slim(p),a:p.a}});else toAuthor(p,{k:'reply',id,r});hubRefresh()}
function delPost(id){H().posts=H().posts.filter(p=>!(p.id===id&&p.a===mine()));save();txAll({k:'del',id});hubRefresh()}
async function sendDM(to,x,img){if(!to||soc.st!=='ok')return toast('Connecte-toi d’abord (Réglages › Compte et amis)');
  if(img){tx(to,{k:'dmimg',img,x});((db.chats??={})[to]??=[]).push({me:1,x:'📷 Capture'+(x?' — '+x:''),img,ts:Date.now()})}
  else{send({t:'chat',to,x});((db.chats??={})[to]??=[]).push({me:1,x,ts:Date.now()})}
  const L=db.chats[to];L.splice(0,Math.max(0,L.length-100));L.filter(m=>m.img).slice(0,-20).forEach(m=>delete m.img);save()}

/* ---------- rendu ---------- */
const bnr=(b,n)=>b?`background-image:url("${b}")`:`background:linear-gradient(120deg,hsl(${hu(n)} 60% 42%),hsl(${(hu(n)+70)%360} 60% 26%))`;
const ownBan=(c,me)=>{const u=c.url||c.media;return u&&!/\.(mp4|webm)(\?|$)/i.test(u)?`background-image:url(&quot;${E(u)}&quot;)`:bnr('',me)};
const pOf=n=>n===mine()?{...db.profile,on:true}:(pres[n]||{});
const sOf=n=>n===mine()?(db.profile.status||''):(pres[n]?.status||H().hf[n]?.s||'');
const bOf=n=>n===mine()?(myBan.data||''):(H().hf[n]?.b||'');
const avt=n=>`<span class=avw>${av(pOf(n))}<i class="pd ${pOf(n).on?'on':''}"></i></span>`;
const tm=ts=>ago(ts);
function postHtml(p){const me=mine(),L=p.l||[],R=p.r||[],open=HUB.open[p.id],id=E(p.id);
  return`<article class="hpost glass" data-pid="${id}"><header><button class="f hfa" data-ha=friend data-v="${E(p.a)}">${avt(p.a)}<b>${E(p.a===me?'Toi':p.a)}</b></button>${p.g?`<span class=hgame>🎮 ${E(p.g)}</span>`:''}<small>${tm(p.ts)}</small>${p.a===me?`<button class="f ib hdel" data-ha=del data-v="${id}" title="Supprimer">🗑</button>`:''}</header>
  ${p.x?`<p class=hx>${E(p.x)}</p>`:''}${p.img?`<img class=himg src="${E(p.img)}" data-ha=zoom data-v="${id}">`:''}
  <footer><button class="f hb ${L.includes(me)?'liked':''}" data-ha=like data-v="${id}">${L.includes(me)?'❤':'♡'} ${L.length||''}</button><button class="f hb" data-ha=replies data-v="${id}">💬 ${R.length||''} ${R.length?'':'Répondre'}</button>${L.length?`<small class=dim>${L.slice(0,3).map(E).join(', ')}${L.length>3?' +'+(L.length-3):''}</small>`:''}</footer>
  ${open?`<div class=hrep>${R.map(r=>`<div class=hr><b>${E(r.a===me?'Toi':r.a)}</b> <small>${tm(r.ts)}</small><p>${E(r.x)}</p></div>`).join('')}<div class=hri><input class=f data-hi=${id} placeholder="Répondre ou poser une question…" maxlength=300 autocomplete=off><button class="f primary" data-ha=sendrep data-v="${id}">Envoyer</button></div></div>`:''}</article>`}
const feed=(f)=>{const P=H().posts.filter(f||(()=>true)).sort((a,b)=>b.ts-a.ts);return P.length?P.map(postHtml).join(''):'<p class="dim hempty">Aucune publication pour l’instant. Partage une capture de ton jeu !</p>'};
function cmpBar(){return`<div class="hcmp glass"><button class="f hav" data-ha=compose>${av(db.profile)}<span>Quoi de neuf, ${E(db.profile.name)} ?</span></button><button class="f ib" data-ha=compose data-v=img title="Publier une capture">📷</button><button class="f primary" data-ha=compose>Publier</button></div>`}
const side=()=>{const it=(p,i,t)=>`<button class="f hs ${HUB.p===p||(p==='home'&&HUB.p==='friend')?'on':''}" data-ha=page data-v=${p}><span>${i}</span><b>${t}</b>${p==='msg'&&Object.values(unr).reduce((a,b)=>a+b,0)?`<i class=bdg>${Object.values(unr).reduce((a,b)=>a+b,0)}</i>`:''}</button>`;
  return`<nav class=hside>${it('me',`<span class=hmini>${av(db.profile)}</span>`,'Mon profil')}${it('home','🧑‍🤝‍🧑','Amis')}${it('msg','✉️','Messages')}<button class="f hs" data-ha=panel><span>👥</span><b>Liste</b></button></nav>`};
function hHome(){const F=(soc.friends||[]).slice().sort((a,b)=>(!!pres[b]?.on-!!pres[a]?.on)||(!!pres[b]?.playing-!!pres[a]?.playing)||a.localeCompare(b)),pl=F.filter(n=>pres[n]?.on&&pres[n].playing);
  if(soc.st!=='ok')return`<div class="hempty glass"><h2>Hub amis</h2><p>Connecte-toi pour voir tes amis, leurs jeux et leurs publications.</p><button class="f primary" data-a=go data-v=settings>Réglages › Compte et amis</button></div>${cmpBar()}${feed(p=>p.a===mine())}`;
  return`<div class=hbubs>${F.map(n=>`<button class="f hbub ${pres[n]?.on?'':'off'}" data-ha=friend data-v="${E(n)}"><span class=hsb>${E(sOf(n)||(pres[n]?.playing?'🎮 '+pres[n].playing:pres[n]?.on?'En ligne':'Hors ligne'))}</span>${avt(n)}<small>${E(n)}</small>${unr[n]?`<i class=bdg>${unr[n]}</i>`:''}</button>`).join('')||'<p class=dim>Aucun ami pour l’instant — ajoute-en depuis « Liste ».</p>'}</div>
  ${pl.length?`<h4 class=hh>En ce moment</h4><div class=hplay>${pl.map(n=>{const c=gameCover(pres[n].playing);return`<button class="f hpt" data-ha=friend data-v="${E(n)}"><div class=hcv style="${c?`background-image:url('${E(c)}')`:bnr('',pres[n].playing)}">${c?'':`<b>${E(pres[n].playing.slice(0,2).toUpperCase())}</b>`}</div><span class=hbd>${avt(n)}</span><small><b>${E(n)}</b> joue à ${E(pres[n].playing)}</small></button>`}).join('')}</div>`:''}
  ${cmpBar()}<h4 class=hh>Fil d’actualité</h4>${feed()}`}
function hFriend(){const n=HUB.fr,p=pres[n]||{},h=H().hf[n];if(!n)return hHome();
  return`<div class="hprof glass"><div class=hban style="${bnr(bOf(n),n)}"></div><div class=hpi><span class=hbig>${avt(n)}</span><div class=hpn><h2>${E(n)}</h2><small>${p.on?(p.playing?'🎮 Joue à '+E(p.playing):'🟢 En ligne'):'⚫ Hors ligne'}</small></div><div class=acts><button class="f primary" data-ha=dm data-v="${E(n)}">✉ Message</button><button class=f data-ha=page data-v=home>← Hub</button></div></div>
  <p class=hstat>${sOf(n)?'“'+E(sOf(n))+'”':'<span class=dim>Pas de statut.</span>'}</p></div><h4 class=hh>Publications de ${E(n)}</h4>${feed(x=>x.a===n)}`}
function hMe(){const c=cardCfg(),me=mine();
  return`<div class="hprof glass"><div class=hban style="${ownBan(c,me)}">${/\.(mp4|webm)(\?|$)/i.test(c.url||c.media||'')?`<video src="${E(c.url||c.media)}" autoplay loop muted playsinline></video><small class=hnb>Bannière vidéo : tes amis ne voient pas les vidéos, choisis une image ou un GIF</small>`:''}</div><div class=hpi><span class=hbig>${av(db.profile)}</span><div class=hpn><h2>${E(db.profile.name)}</h2><small>${E(soc.st==='ok'?'Connecté en tant que '+soc.name:'Hors ligne')}</small></div><div class=acts><button class="f primary" data-a=cardpick>🎞 Changer de bannière</button>${c.media||c.url?'<button class=f data-a=cardrm>Retirer</button>':''}<button class=f data-a=go data-v=profile>Profil complet</button></div></div>
  <label class=line>Statut<input class=f id=hst maxlength=120 placeholder="Que fais-tu ? (visible par tes amis)" value="${E(db.profile.status||'')}"></label></div>${cmpBar()}<h4 class=hh>Mes publications</h4>${feed(x=>x.a===me)}`}
function hMsg(){const F=(soc.friends||[]).slice().sort((a,b)=>(!!pres[b]?.on-!!pres[a]?.on)||a.localeCompare(b));if(!HUB.chat||!F.includes(HUB.chat))HUB.chat=F[0]||null;const c=HUB.chat;
  if(soc.st!=='ok'||!c)return`<div class="hempty glass"><h2>Messages</h2><p>${soc.st!=='ok'?'Connecte-toi pour discuter avec tes amis.':'Ajoute un ami pour commencer une discussion.'}</p></div>`;
  const q=HUB.q.toLowerCase(),L=(db.chats?.[c]||[]).filter(m=>!q||String(m.x).toLowerCase().includes(q)),p=pres[c]||{};
  let last='',rows='';for(const m of L){const who=m.me?mine():c,grp=who!==last;last=who;rows+=`<div class="hm ${grp?'g':''}">${grp?`<span class=hmav>${av(pOf(who))}</span><div class=hmh><b>${E(m.me?'Toi':c)}</b><small>${m.ts?new Date(m.ts).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}</small></div>`:''}<div class=hmb>${m.img?`<img src="${E(m.img)}" data-ha=zoomimg>`:''}${m.x&&!(m.img&&/^📷 Capture$/.test(m.x))?`<span>${E(m.x)}</span>`:''}</div></div>`}
  const ban=bOf(c),st=sOf(c);
  return`<div class=hmsg><aside class="hdm glass"><div class=hdmh>Messages privés</div>${F.map(n=>`<button class="f hdr ${n===c?'sel':''} ${pres[n]?.on?'':'off'}" data-ha=chat data-v="${E(n)}">${avt(n)}<span><b>${E(n)}</b><small>${E(pres[n]?.on?(pres[n].playing?'🎮 '+pres[n].playing:'En ligne'):'Hors ligne')}</small></span>${unr[n]?`<i class=bdg>${unr[n]}</i>`:''}</button>`).join('')}</aside>
  <section class="hchat glass"><div class=hch><span class=hmini>${avt(c)}</span><b>${E(c)}</b><input class=f id=hsq placeholder="Rechercher ${E(c)}" value="${E(HUB.q)}" autocomplete=off></div>
  <div class=hmsgs id=hmsgs>${rows||'<p class=dim>Aucun message. Dis bonjour 👋</p>'}</div>
  <div class=hbar><button class="f ib" data-ha=dmfile title="Joindre une image">＋</button><textarea class=f id=hmi rows=1 placeholder="Envoyer un message à ${E(c)}" maxlength=800></textarea><button class="f ib" data-ha=dmshot title="Capture de jeu">📸</button><button class="f primary" data-ha=dmsend>➤</button></div></section>
  <aside class="hpp glass"><div class=hban style="${bnr(ban,c)}"></div><span class=hbig>${avt(c)}</span><div class=hppb><h3>${E(c)}</h3><small>${p.on?(p.playing?'🎮 Joue à '+E(p.playing):'🟢 En ligne'):'⚫ Hors ligne'}</small>${st?`<p class=hstat>“${E(st)}”</p>`:''}<button class="f" data-ha=friend data-v="${E(c)}">Voir son profil et ses publications</button></div></aside></div>`}
V.hub=function(){const P={home:hHome,friend:hFriend,me:hMe,msg:hMsg}[HUB.p]||hHome;return`<div class="hub ${HUB.p==='msg'?'wide':''}" id=hub>${side()}<main class=hmain id=hmain>${P()}</main></div>`};
MCTX.hub='amis';
function hubRefresh(){if(S.v!=='hub')return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName)&&a.closest('#hub'))return;const m=$i('hmain'),y=m?.scrollTop||0,mm=$i('hmsgs');render();const n=$i('hmain');if(n)n.scrollTop=y;const k=$i('hmsgs');if(k)k.scrollTop=1e9}
const _render=render;render=function(){_render.apply(this,arguments);if(S.v==='hub'){const k=$i('hmsgs');if(k)k.scrollTop=1e9}};
const _back=back;back=function(){if(document.getElementById('hubc')?.classList.contains('on')){cmpClose();return}if(S.v==='hub'&&!locked&&HUB.p!=='home'){HUB.p='home';HUB.fr=null;render();return}_back.apply(this,arguments)};
const _go=go;go=function(v){if(v==='hub'&&!locked){if(S.v==='hub'){HUB.p='home';return render()}HUB.p='home';HUB.fr=null;shareProf(true).catch(()=>{});S.stack.push({v:S.v,id:S.id});S.v='hub';vt(()=>{render();$i('hub')?.querySelector('.hs.on,.hs')?.focus?.({preventScroll:true})});return}return _go.apply(this,arguments)};

/* ---------- fenêtre de publication / choix de capture ---------- */
const shotsList=()=>{const o=[];for(const g of db.games||[])for(const u of g.shots||[])if(/^file:/.test(u))o.push({u,g:g.name});return o.slice(-16).reverse()};
function cmpOpen(mode){HUB.cmp=HUB.cmp&&mode!=='fresh'?HUB.cmp:{x:'',img:'',g:now?.name||'',for:'post'};let el=$i('hubc');if(!el){document.body.insertAdjacentHTML('beforeend','<div id=hubc></div>');el=$i('hubc');el.addEventListener('click',e=>{if(e.target===el)cmpClose()})}cmpDraw();el.classList.add('on');if(mode==='img')hubPickFile();else setTimeout(()=>$i('hcx')?.focus(),50)}
function cmpClose(){$i('hubc')?.classList.remove('on');HUB.cmp=null}
function cmpDraw(){const c=HUB.cmp;if(!c)return;const dm=c.for==='dm';$i('hubc').innerHTML=`<div class="hcw glass"><div class=hcwh><b>${dm?'Envoyer une image à '+E(HUB.chat):'Nouvelle publication'}</b><button class="f ib" data-ha=cmpx>✕</button></div>
  ${dm?'':`<textarea class=f id=hcx rows=4 maxlength=500 placeholder="Partage une astuce, pose une question, raconte ta partie…">${E(c.x)}</textarea>`}
  ${c.img?`<div class=hpv><img src="${E(c.img)}"><button class="f ib" data-ha=cmprm title="Retirer l’image">✕</button></div>`:''}
  <div class=acts><button class=f data-ha=cmpfile>🖼 Image…</button><button class=f data-ha=cmpshots>📸 Mes captures</button><span class=dim>ou colle une image (Ctrl+V)</span></div>
  ${c.shots?`<div class=hshots>${c.shots.map((s,i)=>`<button class="f hsh" data-ha=cmppick data-v=${i} title="${E(s.g)}"><img src="${E(s.u)}"></button>`).join('')||'<p class=dim>Aucune capture de jeu pour l’instant (F12 en jeu).</p>'}</div>`:''}
  ${dm?`<input class=f id=hcx placeholder="Légende (facultatif)" value="${E(c.x)}" maxlength=200>`:`<label class=line>Jeu<select class=f id=hcg><option value="">— aucun —</option>${(db.games||[]).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(g=>`<option ${g.name===c.g?'selected':''}>${E(g.name)}</option>`).join('')}</select></label>`}
  <div class=acts><button class="f primary" data-ha=cmpgo>${dm?'Envoyer':'Publier'}</button><button class=f data-ha=cmpx>Annuler</button></div></div>`}
function setImg(data){if(!HUB.cmp)cmpOpen();prep(data,560,.6).then(d=>{HUB.cmp.img=d;HUB.cmp.shots=null;keepTxt();cmpDraw()}).catch(()=>toast('Image illisible'))}
function keepTxt(){const t=$i('hcx');if(t&&HUB.cmp)HUB.cmp.x=t.value;const g=$i('hcg');if(g&&HUB.cmp)HUB.cmp.g=g.value}
function hubPickFile(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(f)setImg(await fromFile(f))};i.click()}
document.addEventListener('paste',e=>{if(!HUB.cmp&&!(S.v==='hub'&&HUB.p==='msg'))return;const it=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'));if(!it)return;e.preventDefault();
  const f=it.getAsFile();fromFile(f).then(d=>{if(!HUB.cmp)HUB.cmp={x:'',img:'',g:'',for:S.v==='hub'&&HUB.p==='msg'?'dm':'post'};if(!$i('hubc')?.classList.contains('on')){cmpOpen()}setImg(d)})});

/* ---------- événements ---------- */
const HA={
 page:b=>{HUB.p=b.dataset.v;HUB.fr=null;render();setTimeout(()=>$i('hub')?.querySelector('.hmain .f,.hmain input,.hs.on')?.focus?.({preventScroll:true}),30)},
 friend:b=>{const n=b.dataset.v;HUB.fr=n===mine()?null:n;HUB.p=n===mine()?'me':'friend';render();$i('hmain')&&($i('hmain').scrollTop=0)},
 panel:()=>fpOpen(),
 like:b=>like(b.dataset.v),
 replies:b=>{HUB.open[b.dataset.v]=!HUB.open[b.dataset.v];hubRefreshForce();setTimeout(()=>document.querySelector(`[data-hi="${b.dataset.v}"]`)?.focus(),30)},
 sendrep:b=>{const i=document.querySelector(`[data-hi="${b.dataset.v}"]`);if(!i)return;const x=i.value;i.value='';reply(b.dataset.v,x);hubRefreshForce();setTimeout(()=>document.querySelector(`[data-hi="${b.dataset.v}"]`)?.focus(),30)},
 del:b=>delPost(b.dataset.v),
 zoom:b=>{const p=H().posts.find(x=>x.id===b.dataset.v);if(p?.img)zoom(p.img)},zoomimg:b=>zoom(b.src||b.getAttribute('src')),
 compose:b=>cmpOpen(b.dataset.v==='img'?'img':'fresh'),cmpx:()=>cmpClose(),cmpfile:()=>{keepTxt();hubPickFile()},cmprm:()=>{keepTxt();HUB.cmp.img='';cmpDraw()},
 cmpshots:()=>{keepTxt();HUB.cmp.shots=shotsList();cmpDraw()},
 cmppick:async b=>{const s=HUB.cmp.shots[+b.dataset.v];if(!s)return;try{setImg(await toData(s.u));if(HUB.cmp)HUB.cmp.g=HUB.cmp.g||s.g}catch{toast('Capture illisible')}},
 cmpgo:()=>{keepTxt();const c=HUB.cmp;if(!c)return;if(c.for==='dm'){if(!c.img)return toast('Ajoute une image');sendDM(HUB.chat,c.x,c.img);cmpClose();hubRefreshForce();return}
   if(!c.x.trim()&&!c.img)return toast('Écris quelque chose ou ajoute une image');if(soc.st!=='ok')toast('Hors ligne : seuls toi la verras jusqu’à la connexion');publish(c.x,c.img,c.g);cmpClose();HUB.p=HUB.p==='me'?'me':'home';hubRefreshForce();toast('📰 Publié')},
 chat:b=>{HUB.chat=b.dataset.v;HUB.q='';unr[HUB.chat]=0;render()},dm:b=>{HUB.chat=b.dataset.v;HUB.p='msg';unr[HUB.chat]=0;render()},
 dmsend:()=>{const t=$i('hmi'),x=t?.value.trim();if(!x)return;sendDM(HUB.chat,x);t.value='';hubRefreshForce();setTimeout(()=>$i('hmi')?.focus(),30)},
 dmfile:()=>{HUB.cmp={x:'',img:'',g:'',for:'dm'};cmpOpen();hubPickFile()},dmshot:()=>{HUB.cmp={x:'',img:'',g:'',for:'dm',shots:shotsList()};cmpOpen()}};
function hubRefreshForce(){const m=$i('hmain'),y=m?.scrollTop||0;render();const n=$i('hmain');if(n)n.scrollTop=y;const k=$i('hmsgs');if(k)k.scrollTop=1e9}
function zoom(u){let z=$i('hubz');if(!z){document.body.insertAdjacentHTML('beforeend','<div id=hubz></div>');z=$i('hubz');z.onclick=()=>z.classList.remove('on')}z.innerHTML=`<img src="${E(u)}">`;z.classList.add('on')}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ha]');if(!b)return;const f=HA[b.dataset.ha];if(f){snd('ok');f(b)}});
document.addEventListener('keydown',e=>{const t=e.target;
  if(e.key==='Escape'){if($i('hubz')?.classList.contains('on')){$i('hubz').classList.remove('on');e.stopPropagation();e.preventDefault();return}if($i('hubc')?.classList.contains('on')){cmpClose();e.stopPropagation();e.preventDefault();return}}
  if(e.key==='Enter'&&!e.shiftKey){if(t.dataset?.hi){e.preventDefault();e.stopPropagation();HA.sendrep({dataset:{v:t.dataset.hi}})}
    else if(t.id==='hmi'){e.preventDefault();e.stopPropagation();HA.dmsend()}else if(t.id==='hst'){e.preventDefault();t.blur()}}},true);
document.addEventListener('input',e=>{const t=e.target;if(t.id==='hmi'){t.style.height='auto';t.style.height=Math.min(140,t.scrollHeight)+'px'}if(t.id==='hsq'){HUB.q=t.value;const k=$i('hmsgs'),c=HUB.chat;if(k){const q=t.value.toLowerCase();k.innerHTML=((db.chats?.[c]||[]).filter(m=>!q||String(m.x).toLowerCase().includes(q))).map(m=>`<div class="hm ${m.me?'me':''}">${m.img?`<img src="${E(m.img)}" data-ha=zoomimg>`:''}<span>${E(m.x)}</span></div>`).join('')}}});
document.addEventListener('change',e=>{if(e.target.id==='hst'){db.profile.status=e.target.value.trim().slice(0,120);save();sendProfile();shareProf(true).catch(()=>{});toast('Statut mis à jour')}});
document.addEventListener('wheel',()=>{},{passive:true});
// accès : barre Switch, dock, icône
ICO.hub=ICO.friends;
})();
