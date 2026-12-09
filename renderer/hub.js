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
function tx(to,obj){if(soc.st!=='ok')return false;
  if(soc.hub){const d=JSON.stringify(obj);if(d.length>14e4)return false;try{send({t:'hub',to,d})}catch{return false}return true}
  const s='\u0001'+JSON.stringify(obj);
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


/* ---------- autocollants originaux (SVG, envoyés par simple identifiant) ---------- */
const STK=(()=>{const L=[],O='stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"';
  const face=(id,c1,c2,eyes,mouth,extra='')=>L.push([id,`<circle cx="60" cy="60" r="46" fill="url(#g)" ${O}/>${eyes}${mouth}${extra}`,c1,c2]);
  const dots='<circle cx="44" cy="52" r="6" fill="#2b2540"/><circle cx="76" cy="52" r="6" fill="#2b2540"/>';
  face('happy','#fde047','#f59e0b',dots,'<path d="M40 70q20 22 40 0" fill="none" stroke="#2b2540" stroke-width="6" stroke-linecap="round"/>');
  face('lol','#fde047','#f59e0b','<path d="M36 52q8-10 16 0M68 52q8-10 16 0" fill="none" stroke="#2b2540" stroke-width="6" stroke-linecap="round"/>','<path d="M38 68h44q-4 24-22 24t-22-24Z" fill="#2b2540"/><path d="M48 82q12 8 24 0" fill="#fb7185"/>');
  face('cry','#7dd3fc','#6366f1',dots,'<path d="M42 82q18-16 36 0" fill="none" stroke="#2b2540" stroke-width="6" stroke-linecap="round"/>','<path d="M44 62q-6 14 0 20q6-6 0-20ZM76 62q-6 14 0 20q6-6 0-20Z" fill="#38bdf8"/>');
  face('angry','#fb7185','#dc2626','<path d="M34 42l20 8M86 42l-20 8" stroke="#2b2540" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="58" r="5" fill="#2b2540"/><circle cx="74" cy="58" r="5" fill="#2b2540"/>','<path d="M42 84q18-14 36 0" fill="none" stroke="#2b2540" stroke-width="6" stroke-linecap="round"/>');
  face('cool','#a78bfa','#6366f1','<rect x="30" y="44" width="60" height="18" rx="9" fill="#2b2540"/><path d="M36 52h48" stroke="#fff" stroke-width="3" opacity=".5"/>','<path d="M42 74q18 14 36 0" fill="none" stroke="#2b2540" stroke-width="6" stroke-linecap="round"/>');
  face('love','#f9a8d4','#ec4899','<path d="M44 50c-8-8-18 0-8 10l8 8 8-8c10-10 0-18-8-10Z" fill="#e11d48" transform="translate(-4 -2) scale(.9)"/><path d="M44 50c-8-8-18 0-8 10l8 8 8-8c10-10 0-18-8-10Z" fill="#e11d48" transform="translate(40 -2) scale(.9)"/>','<path d="M44 76q16 16 32 0" fill="none" stroke="#2b2540" stroke-width="6" stroke-linecap="round"/>');
  face('sleep','#a5b4fc','#6366f1','<path d="M34 54q8 8 16 0M70 54q8 8 16 0" fill="none" stroke="#2b2540" stroke-width="6" stroke-linecap="round"/>','<circle cx="60" cy="78" r="6" fill="#2b2540"/>','<text x="84" y="34" font-family="system-ui" font-weight="900" font-size="22" fill="#fff">Z</text><text x="94" y="22" font-family="system-ui" font-weight="900" font-size="15" fill="#fff">z</text>');
  face('wow','#fdba74','#ea580c','<circle cx="44" cy="50" r="8" fill="#fff"/><circle cx="76" cy="50" r="8" fill="#fff"/><circle cx="44" cy="50" r="4" fill="#2b2540"/><circle cx="76" cy="50" r="4" fill="#2b2540"/>','<ellipse cx="60" cy="80" rx="9" ry="12" fill="#2b2540"/>');
  const burst=(id,t,c1,c2,fs=34)=>{const pts=Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,r=i%2?38:56;return`${(60+r*Math.cos(a)).toFixed(1)},${(60+r*Math.sin(a)).toFixed(1)}`}).join(' ');L.push([id,`<polygon points="${pts}" fill="url(#g)" ${O}/><text x="60" y="${60+fs*.35}" text-anchor="middle" font-family="Impact,system-ui" font-weight="900" font-size="${fs}" fill="#fff" stroke="#2b2540" stroke-width="5" paint-order="stroke" transform="rotate(-8 60 60)">${t}</text>`,c1,c2])};
  burst('gg','GG','#34d399','#0ea5e9');burst('wp','GG WP','#a78bfa','#ec4899',26);burst('nice','NICE','#fbbf24','#f97316',30);burst('gl','GL HF','#38bdf8','#6366f1',26);burst('noob','NOOB','#fb7185','#be123c',28);burst('brb','BRB','#94a3b8','#475569',32);burst('win','WIN','#facc15','#eab308',32);burst('qm','?!','#f472b6','#9333ea',46);
  L.push(['heart','<path d="M60 104S12 76 12 44a24 24 0 0 1 48-8 24 24 0 0 1 48 8c0 32-48 60-48 60Z" fill="url(#g)" '+O+'/><path d="M30 40q4-12 16-12" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>','#fb7185','#e11d48']);
  L.push(['star','<path d="M60 8l14 30 33 4-24 23 6 33-29-16-29 16 6-33L13 42l33-4Z" fill="url(#g)" '+O+'/>','#fde047','#f59e0b']);
  L.push(['fire','<path d="M60 6c6 20 28 30 28 58a28 28 0 0 1-56 0c0-12 6-18 12-26 2 8 6 10 8 10-2-16 0-28 8-42Z" fill="url(#g)" '+O+'/><path d="M60 62c4 10 14 14 14 26a14 14 0 0 1-28 0c0-8 6-12 14-26Z" fill="#fde047"/>','#fb923c','#dc2626']);
  L.push(['pad','<path d="M34 34h52a24 24 0 0 1 23 19l6 24a13 13 0 0 1-23 10l-8-10H36l-8 10a13 13 0 0 1-23-10l6-24a24 24 0 0 1 23-19Z" fill="url(#g)" '+O+' transform="translate(0 4)"/><path d="M36 54v16M28 62h16" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="82" cy="56" r="5" fill="#fff"/><circle cx="94" cy="68" r="5" fill="#fff"/>','#22d3ee','#2563eb']);
  return L})();
const stkUri=id=>{const t=STK.find(x=>x[0]===id);if(!t)return'';return'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t[2]}"/><stop offset="1" stop-color="${t[3]}"/></linearGradient></defs>${t[1]}</svg>`)};
const EMO='😀 😁 😂 🤣 😊 😍 😘 😎 🤩 🥳 😅 😉 🙂 😌 😴 🤔 😮 😱 😭 😢 😡 🤬 🥺 😇 🙄 😏 🤗 🤝 👍 👎 👏 🙌 🙏 💪 👀 👋 🤞 ✌️ 🔥 💯 ✨ 🎉 🎮 🕹️ 🏆 💀 👻 🤖 ❤️ 💜 💙 💚 🧡 💔 🍕 🍔 🍿 ☕ 🎧 🚀 🌈 ⭐ ⚡ 🐱 🐶 🦋 🦊'.split(' ');
/* ---------- groupes ---------- */
const G=()=>db.groups??={},isG=c=>typeof c==='string'&&c.startsWith('g:'),gOf=c=>isG(c)?G()[c.slice(2)]:null;
function gsend(g,o){for(const n of g.m)if(n!==mine()){if(pres[n]?.on)tx(n,o);else H().q.push({to:n,o})}H().q=H().q.slice(-150);save()}
const gInv=g=>({k:'ginv',g:{id:g.id,n:g.n,m:g.m,o:g.o}});
function gNew(n,members){const g={id:rid(),n:(n||'').trim().slice(0,40)||('Groupe de '+members.filter(x=>x!==mine()).slice(0,2).join(', ')),m:[...new Set([mine(),...members])].slice(0,30),o:mine(),msgs:[],ts:Date.now()};G()[g.id]=g;save();gsend(g,gInv(g));return g}
function gAdd(g,names){const add=names.filter(n=>!g.m.includes(n));if(!add.length)return;g.m.push(...add);g.m=g.m.slice(0,30);save();gsend(g,gInv(g))}
function gLeave(g){gsend(g,{k:'gleave',g:g.id});delete G()[g.id];HUB.chat=null;save()}
function trimMsgs(L){L.splice(0,Math.max(0,L.length-100));L.filter(m=>m.img).slice(0,-20).forEach(m=>delete m.img)}

/* ---------- logique des publications ---------- */
function trim(){const P=H().posts;P.sort((a,b)=>b.ts-a.ts);P.length=Math.min(P.length,80);P.slice(25).forEach(p=>{if(p.img&&p.a!==mine())delete p.img})}
const slim=p=>({id:p.id,l:p.l||[],r:p.r||[]});
function mergeUpd(p,u){p.l=u.l||[];p.r=u.r||[]}
function apply(from,o){const h=H();
  if(o.k==='prof'){h.hf[from]={s:String(o.s||'').slice(0,160),b:typeof o.b==='string'&&o.b.startsWith('data:image/')?o.b:'',ts:Date.now()};save()}
  else if(o.k==='post'&&o.p&&o.p.id&&o.p.a===from){const old=h.posts.find(x=>x.id===o.p.id);
    if(old){mergeUpd(old,o.p);if(!old.img&&o.p.img)old.img=o.p.img}
    else{const p={id:String(o.p.id).slice(0,24),a:from,ts:+o.p.ts||Date.now(),x:String(o.p.x||'').slice(0,500),g:String(o.p.g||'').slice(0,80),ev:ACT.includes(o.p.ev)?o.p.ev:'',l:o.p.l||[],r:(o.p.r||[]).slice(0,60)};
      if(typeof o.p.img==='string'&&o.p.img.startsWith('data:image/'))p.img=o.p.img;h.posts.push(p);if(!p.ev&&Date.now()-p.ts<36e5)notify('📰',`${from} a publié${p.img?' une capture':''}`,{k:'hub'})}trim();save()}
  else if(o.k==='like'){const p=h.posts.find(x=>x.id===o.id&&x.a===mine());if(!p)return;const l=p.l??=[],i=l.indexOf(from);o.on===false?(i>=0&&l.splice(i,1)):(i<0&&(l.push(from),notify('❤',`${from} aime ta publication`,{k:'hub'})));save();txAll({k:'post',p:{...slim(p),id:p.id,a:p.a}})}
  else if(o.k==='reply'&&o.r){const p=h.posts.find(x=>x.id===o.id&&x.a===mine());if(!p)return;const r=p.r??=[];if(r.some(y=>y.id===o.r.id))return;r.push({id:String(o.r.id).slice(0,24),a:from,x:String(o.r.x||'').slice(0,300),ts:+o.r.ts||Date.now()});notify('💬',`${from} a répondu : ${String(o.r.x||'').slice(0,60)}`,{k:'hub'});save();txAll({k:'post',p:{...slim(p),id:p.id,a:p.a}})}
  else if(o.k==='del'){h.posts=h.posts.filter(x=>!(x.id===o.id&&x.a===from));save()}
  else if(o.k==='ginv'&&o.g&&o.g.id){const ng=o.g,old=G()[String(ng.id).slice(0,24)],m=(Array.isArray(ng.m)?ng.m:[]).map(x=>String(x).slice(0,40)).slice(0,30);if(!m.includes(from)||(old&&!old.m.includes(from)))return;
    if(!m.includes(mine())){if(old){delete G()[old.id];if(HUB.chat==='g:'+old.id)HUB.chat=null;save()}return}
    const n=String(ng.n||'Groupe').slice(0,40),id=String(ng.id).slice(0,24);G()[id]={id,n,m,o:String(ng.o||from),msgs:old?.msgs||[],ts:Date.now()};if(!old)notify('👥',`${from} t’a ajouté au groupe « ${n} »`,{k:'hub'});save()}
  else if(o.k==='gleave'){const g=G()[o.g];if(g&&g.m.includes(from)){g.m=g.m.filter(x=>x!==from);save()}}
  else if(o.k==='gm'){const g=G()[o.g];if(!g||!g.m.includes(from))return;if(o.id&&g.msgs.some(x=>x.id===o.id))return;
    const m={id:String(o.id||rid()).slice(0,24),a:from,x:String(o.x||'').slice(0,800),ts:+o.ts||Date.now()};if(typeof o.img==='string'&&o.img.startsWith('data:image/'))m.img=o.img;if(o.st&&STK.some(t=>t[0]===o.st))m.st=o.st;g.msgs.push(m);trimMsgs(g.msgs);
    if(!(S.v==='hub'&&HUB.p==='msg'&&HUB.chat==='g:'+g.id&&!document.hidden)){unr['g:'+g.id]=(unr['g:'+g.id]||0)+1;notify('💬 '+g.n,from+' : '+(m.x||(m.st?'Autocollant':'Capture')),{k:'hub'})}save()}
  else if(o.k==='dmst'&&STK.some(t=>t[0]===o.st)){((db.chats??={})[from]??=[]).push({st:o.st,x:'Autocollant',ts:Date.now()});trimMsgs(db.chats[from]);
    if(!(FP.open&&S.chat===from)&&!(S.v==='hub'&&HUB.p==='msg'&&HUB.chat===from)){unr[from]=(unr[from]||0)+1;notify('💬 '+from,'Autocollant',{k:'chat',v:from})}save()}
  else if(o.k==='dmimg'&&typeof o.img==='string'&&o.img.startsWith('data:image/')){((db.chats??={})[from]??=[]).push({x:'📷 Capture'+(o.x?' — '+String(o.x).slice(0,200):''),img:o.img,ts:Date.now()});const L=db.chats[from];L.splice(0,Math.max(0,L.length-100));L.filter(m=>m.img).slice(0,-20).forEach(m=>delete m.img);
    if(!(FP.open&&S.chat===from)&&!(S.v==='hub'&&HUB.p==='msg'&&HUB.chat===from)){unr[from]=(unr[from]||0)+1;notify('💬 '+from,'📷 Capture',{k:'chat',v:from})}save()}
  hubRefresh()}
function syncTo(n){const h=H();shareProf(true,n).catch(()=>{});
  h.posts.filter(p=>p.a===mine()).slice(0,6).forEach(p=>tx(n,{k:'post',p}));
  const q=h.q.filter(x=>x.to===n);if(q.length){h.q=h.q.filter(x=>x.to!==n);q.forEach(x=>tx(n,x.o));save()}}
/* hook réseau : enveloppes invisibles + arrivée en ligne d'un ami */
const _onSoc=onSoc;onSoc=function(m){
  if(m&&m.t==='hub'&&typeof m.d==='string'&&m.from){try{const o=JSON.parse(m.d);if(o&&typeof o==='object')apply(m.from,o)}catch{}return}
  if(m&&m.t==='chat'&&typeof m.x==='string'&&(m.x[0]==='\u0001'||m.x[0]==='\u0002')){rx(m);return}
  const prev=m&&m.t==='pres'?pres[m.name]:null;_onSoc.apply(this,arguments);
  if(m&&m.t==='pres'&&m.on&&!(prev&&prev.on))setTimeout(()=>syncTo(m.name),1500);
  if(m&&(m.t==='pres'||m.t==='chat'||m.t==='friends'))hubRefresh()};
function toAuthor(p,o){if(tx(p.a,o)&&pres[p.a]?.on)return;if(pres[p.a]?.on===false||!pres[p.a]){H().q.push({to:p.a,o});H().q=H().q.slice(-40);save()}}

/* ---------- actions ---------- */
function publish(x,img,g){const p={id:rid(),a:mine(),ts:Date.now(),x:x.trim().slice(0,500),g:g||'',l:[],r:[]};if(img)p.img=img;H().posts.push(p);trim();save();txAll({k:'post',p});return p}
window.hubAct=(x,g,ev)=>{if(soc.st!=='ok')return;const p={id:rid(),a:mine(),ts:Date.now(),x:String(x).slice(0,200),g:String(g||'').slice(0,80),ev,l:[],r:[]};H().posts.push(p);trim();save();txAll({k:'post',p});hubRefresh()};
const ACT=['play','ach','inst','mile'];
function like(id){const p=H().posts.find(x=>x.id===id);if(!p)return;const me=mine(),l=p.l??=[],i=l.indexOf(me),on=i<0;on?l.push(me):l.splice(i,1);save();
  if(p.a===me)txAll({k:'post',p:{...slim(p),a:p.a}});else toAuthor(p,{k:'like',id,on});hubRefresh()}
function reply(id,x){x=x.trim().slice(0,300);if(!x)return;const p=H().posts.find(y=>y.id===id);if(!p)return;const r={id:rid(),a:mine(),x,ts:Date.now()};(p.r??=[]).push(r);save();
  if(p.a===mine())txAll({k:'post',p:{...slim(p),a:p.a}});else toAuthor(p,{k:'reply',id,r});hubRefresh()}
function delPost(id){H().posts=H().posts.filter(p=>!(p.id===id&&p.a===mine()));save();txAll({k:'del',id});hubRefresh()}
async function sendCur(c,x,img,st){if(!c||soc.st!=='ok')return toast('Connecte-toi d’abord (Réglages › Compte et amis)');
  const g=gOf(c);
  if(g){const m={id:rid(),a:mine(),x:x||'',ts:Date.now()};if(img)m.img=img;if(st)m.st=st;g.msgs.push(m);trimMsgs(g.msgs);gsend(g,{k:'gm',g:g.id,x:m.x,img,st,id:m.id,ts:m.ts});return}
  if(st){tx(c,{k:'dmst',st});((db.chats??={})[c]??=[]).push({me:1,st,x:'Autocollant',ts:Date.now()})}
  else if(img){tx(c,{k:'dmimg',img,x});((db.chats??={})[c]??=[]).push({me:1,x:'📷 Capture'+(x?' — '+x:''),img,ts:Date.now()})}
  else{send({t:'chat',to:c,x});((db.chats??={})[c]??=[]).push({me:1,x,ts:Date.now()})}
  trimMsgs(db.chats[c]);save()}
const sendDM=sendCur;
/* ---------- rendu ---------- */
const bnr=(b,n)=>b?`background-image:url("${b}")`:`background:linear-gradient(120deg,hsl(${hu(n)} 60% 42%),hsl(${(hu(n)+70)%360} 60% 26%))`;
const ownBan=(c,me)=>{const u=c.url||c.media;return u&&!/\.(mp4|webm)(\?|$)/i.test(u)?`background-image:url(&quot;${E(u)}&quot;)`:bnr('',me)};
const pOf=n=>n===mine()?{...db.profile,on:true}:(pres[n]||{});
const sOf=n=>n===mine()?(db.profile.status||''):(pres[n]?.status||H().hf[n]?.s||'');
const bOf=n=>n===mine()?(myBan.data||''):(H().hf[n]?.b||'');
const avt=n=>`<span class=avw>${av(pOf(n))}<i class="pd ${pOf(n).on?'on':''}"></i></span>`;
const tm=ts=>ago(ts);
function postHtml(p){const me=mine(),L=p.l||[],R=p.r||[],open=HUB.open[p.id],id=E(p.id);
  const EVI={play:'🎮',ach:'🏆',inst:'⬇',mile:'⏱'};
  return`<article class="hpost glass ${p.ev?'hact':''}" data-pid="${id}"><header><button class="f hfa" data-ha=friend data-v="${E(p.a)}">${avt(p.a)}<b>${E(p.a===me?'Toi':p.a)}</b></button>${p.g?`<span class=hgame>🎮 ${E(p.g)}</span>`:''}<small>${tm(p.ts)}</small>${p.a===me?`<button class="f ib hdel" data-ha=del data-v="${id}" title="Supprimer">🗑</button>`:''}</header>
  ${p.x?`<p class=hx>${p.ev?`<span class=hevi>${EVI[p.ev]}</span> `:''}${p.ev?(p.a===me?'Tu ':E(p.a)+' ')+E(p.x):E(p.x)}</p>`:''}${p.img?`<img class=himg src="${E(p.img)}" data-ha=zoom data-v="${id}">`:''}
  <footer><button class="f hb ${L.includes(me)?'liked':''}" data-ha=like data-v="${id}">${L.includes(me)?'❤':'♡'} ${L.length||''}</button><button class="f hb" data-ha=replies data-v="${id}">💬 ${R.length||''} ${R.length?'':'Répondre'}</button>${L.length?`<small class=dim>${L.slice(0,3).map(E).join(', ')}${L.length>3?' +'+(L.length-3):''}</small>`:''}</footer>
  ${open?`<div class=hrep>${R.map(r=>`<div class=hr><b>${E(r.a===me?'Toi':r.a)}</b> <small>${tm(r.ts)}</small><p>${E(r.x)}</p></div>`).join('')}<div class=hri><input class=f data-hi=${id} placeholder="Répondre ou poser une question…" maxlength=300 autocomplete=off><button class="f primary" data-ha=sendrep data-v="${id}">Envoyer</button></div></div>`:''}</article>`}
const feed=(f)=>{const P=H().posts.filter(f||(()=>true)).sort((a,b)=>b.ts-a.ts);return P.length?P.map(postHtml).join(''):'<p class="dim hempty">Aucune publication pour l’instant. Partage une capture de ton jeu !</p>'};
function cmpBar(){return`<div class="hcmp glass"><button class="f hav" data-ha=compose>${av(db.profile)}<span>Quoi de neuf, ${E(db.profile.name)} ?</span></button><button class="f ib" data-ha=compose data-v=img title="Publier une capture">📷</button><button class="f primary" data-ha=compose>Publier</button></div>`}
const side=()=>{const it=(p,i,t)=>`<button class="f hs ${HUB.p===p||(p==='home'&&HUB.p==='friend')?'on':''}" data-ha=page data-v=${p}><span>${i}</span><b>${t}</b>${p==='msg'&&Object.values(unr).reduce((a,b)=>a+b,0)?`<i class=bdg>${Object.values(unr).reduce((a,b)=>a+b,0)}</i>`:''}</button>`;
  return`<nav class=hside>${it('me',`<span class=hmini>${av(db.profile)}</span>`,'Mon profil')}${it('home',window.icoInline('friends'),'Amis')}${it('msg',window.icoInline('chat'),'Messages')}<button class="f hs" data-ha=panel><span>${window.icoInline('profile')}</span><b>Liste</b>${(()=>{const o=friendsOn().length;return o?`<i class="bdg onl">${o}</i>`:''})()}</button></nav>`};
function hHome(){const F=(soc.friends||[]).slice().sort((a,b)=>(!!pres[b]?.on-!!pres[a]?.on)||(!!pres[b]?.playing-!!pres[a]?.playing)||a.localeCompare(b)),pl=F.filter(n=>pres[n]?.on&&pres[n].playing);
  if(soc.st!=='ok')return`<div class="hempty glass"><h2>Hub amis</h2><p>Connecte-toi pour voir tes amis, leurs jeux et leurs publications.</p><button class="f primary" data-a=go data-v=settings>Réglages › Compte et amis</button></div>${cmpBar()}${feed(p=>p.a===mine())}`;
  return`<div class=hbubs>${F.map(n=>`<button class="f hbub ${pres[n]?.on?'':'off'}" data-ha=friend data-v="${E(n)}"><span class=hsb>${E(sOf(n)||(pres[n]?.playing?'🎮 '+pres[n].playing:pres[n]?.on?'En ligne':'Hors ligne'))}</span>${avt(n)}<small>${E(n)}</small>${unr[n]?`<i class=bdg>${unr[n]}</i>`:''}</button>`).join('')||'<p class=dim>Aucun ami pour l’instant — ajoute-en depuis « Liste ».</p>'}</div>
  ${pl.length?`<h4 class=hh>En ce moment</h4><div class=hplay>${pl.map(n=>{const c=gameCover(pres[n].playing)||pres[n].info?.cover||'';return`<button class="f hpt" data-ha=friend data-v="${E(n)}"><div class=hcv style="${c?`background-image:url('${E(c)}')`:bnr('',pres[n].playing)}">${c?'':`<b>${E(pres[n].playing.slice(0,2).toUpperCase())}</b>`}</div><span class=hbd>${avt(n)}</span><small><b>${E(n)}</b> joue à ${E(pres[n].playing)}${window.pTime?E(pTime(pres[n])):''}</small>${window.joinBtn?joinBtn(n):''}</button>`}).join('')}</div>`:''}
  ${cmpBar()}<h4 class=hh>Fil d’actualité</h4>${feed()}`}
function hFriend(){const n=HUB.fr,p=pres[n]||{},h=H().hf[n];if(!n)return hHome();
  return`<div class="hprof glass"><div class=hban style="${bnr(bOf(n),n)}"></div><div class=hpi><span class=hbig>${avt(n)}</span><div class=hpn><h2>${E(n)}</h2><small>${p.on?(p.playing?'🎮 Joue à '+E(p.playing)+(window.pTime?E(pTime(p)):''):'🟢 En ligne'):'⚫ Hors ligne'}</small></div><div class=acts>${window.joinBtn?joinBtn(n,1):''}<button class="f primary" data-ha=dm data-v="${E(n)}">✉ Message</button><button class=f data-ha=page data-v=home>← Hub</button></div></div>
  <p class=hstat>${sOf(n)?'“'+E(sOf(n))+'”':'<span class=dim>Pas de statut.</span>'}</p></div><h4 class=hh>Publications de ${E(n)}</h4>${feed(x=>x.a===n)}`}
function hMe(){const c=cardCfg(),me=mine();
  return`<div class="hprof glass"><div class=hban style="${ownBan(c,me)}">${/\.(mp4|webm)(\?|$)/i.test(c.url||c.media||'')?`<video src="${E(c.url||c.media)}" autoplay loop muted playsinline></video><small class=hnb>Bannière vidéo : tes amis ne voient pas les vidéos, choisis une image ou un GIF</small>`:''}</div><div class=hpi><span class=hbig>${av(db.profile)}</span><div class=hpn><h2>${E(db.profile.name)}</h2><small>${E(soc.st==='ok'?'Connecté en tant que '+soc.name:'Hors ligne')}</small></div><div class=acts><button class="f primary" data-a=cardpick>🎞 Changer de bannière</button>${c.media||c.url?'<button class=f data-a=cardrm>Retirer</button>':''}<button class=f data-a=go data-v=profile>Profil complet</button></div></div>
  <label class=line>Statut<input class=f id=hst maxlength=120 placeholder="Que fais-tu ? (visible par tes amis)" value="${E(db.profile.status||'')}"></label></div>${cmpBar()}<h4 class=hh>Mes publications</h4>${feed(x=>x.a===me)}`}
const gAv=g=>`<span class=gst>${g.m.filter(n=>n!==mine()).slice(0,3).map(n=>`<span class=gs1>${av(pOf(n))}</span>`).join('')}</span>`;
function msgRows(list,me){let last='',rows='';for(const m of list){const who=m.me?me:(m.a||m.who),grp=who!==last;last=who;
  rows+=`<div class="hm ${grp?'g':''}">${grp?`<span class=hmav>${av(pOf(who))}</span><div class=hmh><b>${E(who===me?'Toi':who)}</b><small>${m.ts?new Date(m.ts).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}</small></div>`:''}<div class=hmb>${m.st?`<img class=hst src="${stkUri(m.st)}">`:''}${m.img?`<img src="${E(m.img)}" data-ha=zoomimg>`:''}${m.x&&!m.st&&!(m.img&&/^📷 Capture$/.test(m.x))?`<span>${E(m.x)}</span>`:''}</div></div>`}return rows}
function hMsg(){const F=(soc.friends||[]).slice().sort((a,b)=>(!!pres[b]?.on-!!pres[a]?.on)||a.localeCompare(b)),GL=Object.values(G()).sort((a,b)=>b.ts-a.ts);
  if(!HUB.chat||!(F.includes(HUB.chat)||gOf(HUB.chat)))HUB.chat=GL[0]?'g:'+GL[0].id:F[0]||null;const c=HUB.chat,g=gOf(c);
  if(soc.st!=='ok'||!c)return`<div class="hempty glass"><h2>Messages</h2><p>${soc.st!=='ok'?'Connecte-toi pour discuter avec tes amis.':'Ajoute un ami pour commencer une discussion.'}</p></div>`;
  const q=HUB.q.toLowerCase(),me=mine(),p=pres[c]||{};
  const raw=g?g.msgs.map(m=>({...m,me:m.a===me})):(db.chats?.[c]||[]),L=raw.filter(m=>!q||String(m.x||'').toLowerCase().includes(q)),rows=msgRows(L,me);
  const part=g?g.m.filter(n=>n!==me):[c],stack=part.slice(0,4).map(n=>`<span class=gs1>${av(pOf(n))}</span>`).join('');
  const ban=bOf(c),st=g?'':sOf(c);
  const list=GL.map(x=>`<button class="f hdr ${'g:'+x.id===c?'sel':''}" data-ha=chat data-v="g:${E(x.id)}">${gAv(x)}<span><b>${E(x.n)}</b><small>${x.m.length} membres</small></span>${unr['g:'+x.id]?`<i class=bdg>${unr['g:'+x.id]}</i>`:''}</button>`).join('')+F.map(n=>`<button class="f hdr ${n===c?'sel':''} ${pres[n]?.on?'':'off'}" data-ha=chat data-v="${E(n)}">${avt(n)}<span><b>${E(n)}</b><small>${E(pres[n]?.on?(pres[n].playing?'🎮 '+pres[n].playing:'En ligne'):'Hors ligne')}</small></span>${unr[n]?`<i class=bdg>${unr[n]}</i>`:''}</button>`).join('');
  const side=g?`<div class=hban style="${bnr('',g.n)}"></div><div class=hppb><h3>${E(g.n)}</h3><small>${g.m.length} membres</small><div class=hmem>${g.m.map(n=>`<button class="f hdr ${pOf(n).on?'':'off'}" ${n===me?'':`data-ha=friend data-v="${E(n)}"`}>${avt(n)}<span><b>${E(n===me?'Toi':n)}</b><small>${E(pOf(n).on?(pOf(n).playing?'🎮 '+pOf(n).playing:'En ligne'):'Hors ligne')}</small></span></button>`).join('')}</div><button class=f data-ha=grp>＋ Ajouter des membres</button><button class=f data-ha=gleave>Quitter le groupe</button></div>`
   :`<div class=hban style="${bnr(ban,c)}"></div><span class=hbig>${avt(c)}</span><div class=hppb><h3>${E(c)}</h3><small>${p.on?(p.playing?'🎮 Joue à '+E(p.playing):'🟢 En ligne'):'⚫ Hors ligne'}</small>${st?`<p class=hstat>“${E(st)}”</p>`:''}<button class=f data-ha=friend data-v="${E(c)}">Voir son profil et ses publications</button></div>`;
  return`<div class=hmsg><aside class="hdm glass"><div class=hdmh>Messages privés</div><button class="f hdr hnew" data-ha=grp data-v=new><span class=hnp>＋</span><span><b>Nouveau groupe</b></span></button>${list}</aside>
  <section class="hchat glass"><div class=hch>${g?`<span class=gst>${stack}</span><b>${E(g.n)}</b>`:`<span class=hmini>${avt(c)}</span><b>${E(c)}</b>`}<input class=f id=hsq placeholder="Rechercher dans la discussion" value="${E(HUB.q)}" autocomplete=off></div>
  <div class=hmsgs id=hmsgs>${rows||'<p class=dim>Aucun message. Dis bonjour 👋</p>'}</div>
  <div class=hbar><button class="f hadd" data-ha=grp title="${g?'Ajouter des membres':'Créer un groupe avec '+E(c)}"><span class=gst>${stack}</span><b>${g?'Ajouter':'Ajouter au chat'}</b></button><textarea class=f id=hmi rows=1 placeholder="${g?'Message dans '+E(g.n):'Envoyer un message à '+E(c)}" maxlength=800></textarea><button class="f ib" data-ha=dmfile title="Joindre une image">🖼</button><button class="f ib" data-ha=dmshot title="Capture de jeu">📸</button><button class="f ib" data-ha=pk title="Emojis et autocollants">🏷</button><button class="f primary ib" data-ha=dmsend title="Envoyer">➤</button><div id=hpk></div></div></section>
  <aside class="hpp glass">${side}</aside></div>`}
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
function cmpDraw(){const c=HUB.cmp;if(!c)return;
  if(c.for==='grp'){const cur=c.g?G()[c.g]:null,base=cur?cur.m:(c.nw||isG(HUB.chat)||!HUB.chat?[mine()]:[mine(),HUB.chat]),cand=(soc.friends||[]).filter(n=>!base.includes(n));
    $i('hubc').innerHTML=`<div class="hcw glass"><div class=hcwh><b>${cur?'Ajouter à « '+E(cur.n)+' »':'Nouveau groupe'}</b><button class="f ib" data-ha=cmpx>✕</button></div>${cur?'':`<input class=f id=hgn placeholder="Nom du groupe (facultatif)" maxlength=40 value="${E(c.n||'')}">`}<small class=dim>${cur?'':'Avec '+E(base.filter(n=>n!==mine()).join(', ')||'…')+'. '}Choisis les amis à ajouter :</small><div class=hpick>${cand.map(n=>`<button class="f hdr ${c.sel.includes(n)?'sel':''}" data-ha=gsel data-v="${E(n)}">${avt(n)}<span><b>${E(n)}</b><small>${pres[n]?.on?'En ligne':'Hors ligne'}</small></span><i class=hck>${c.sel.includes(n)?'✓':''}</i></button>`).join('')||'<p class=dim>Aucun autre ami à ajouter.</p>'}</div><div class=acts><button class="f primary" data-ha=ggo>${cur?'Ajouter':'Créer le groupe'}</button><button class=f data-ha=cmpx>Annuler</button></div></div>`;return}
  const dm=c.for==='dm';$i('hubc').innerHTML=`<div class="hcw glass"><div class=hcwh><b>${dm?'Envoyer une image à '+E(HUB.chat):'Nouvelle publication'}</b><button class="f ib" data-ha=cmpx>✕</button></div>
  ${dm?'':`<textarea class=f id=hcx rows=4 maxlength=500 placeholder="Partage une astuce, pose une question, raconte ta partie…">${E(c.x)}</textarea>`}
  ${c.img?`<div class=hpv><img src="${E(c.img)}"><button class="f ib" data-ha=cmprm title="Retirer l’image">✕</button></div>`:''}
  <div class=acts><button class=f data-ha=cmpfile>🖼 Image…</button><button class=f data-ha=cmpshots>📸 Mes captures</button><span class=dim>ou colle une image (Ctrl+V)</span></div>
  ${c.shots?`<div class=hshots>${c.shots.map((s,i)=>`<button class="f hsh" data-ha=cmppick data-v=${i} title="${E(s.g)}"><img src="${E(s.u)}"></button>`).join('')||'<p class=dim>Aucune capture de jeu pour l’instant (F12 en jeu).</p>'}</div>`:''}
  ${dm?`<input class=f id=hcx placeholder="Légende (facultatif)" value="${E(c.x)}" maxlength=200>`:`<label class=line>Jeu<select class=f id=hcg><option value="">— aucun —</option>${(db.games||[]).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(g=>`<option ${g.name===c.g?'selected':''}>${E(g.name)}</option>`).join('')}</select></label>`}
  <div class=acts><button class="f primary" data-ha=cmpgo>${dm?'Envoyer':'Publier'}</button><button class=f data-ha=cmpx>Annuler</button></div></div>`}
function setImg(data){if(!HUB.cmp)cmpOpen();prep(data,560,.6).then(d=>{HUB.cmp.img=d;HUB.cmp.shots=null;keepTxt();cmpDraw()}).catch(()=>toast('Image illisible'))}
function keepGrp(){const n=$i('hgn');if(n&&HUB.cmp)HUB.cmp.n=n.value}
function keepTxt(){const t=$i('hcx');if(t&&HUB.cmp)HUB.cmp.x=t.value;const g=$i('hcg');if(g&&HUB.cmp)HUB.cmp.g=g.value}
function hubPickFile(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(f)setImg(await fromFile(f))};i.click()}
document.addEventListener('paste',e=>{if(!HUB.cmp&&!(S.v==='hub'&&HUB.p==='msg'))return;const it=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'));if(!it)return;e.preventDefault();
  const f=it.getAsFile();fromFile(f).then(d=>{if(!HUB.cmp)HUB.cmp={x:'',img:'',g:'',for:S.v==='hub'&&HUB.p==='msg'?'dm':'post'};if(!$i('hubc')?.classList.contains('on')){cmpOpen()}setImg(d)})});

/* ---------- événements ---------- */
const PK={tab:'e'};
function pkDraw(){const el=$i('hpk');if(!el)return;el.innerHTML=`<div class=pkt><button class="f ${PK.tab==='e'?'on':''}" data-ha=pktab data-v=e>😊 Emojis</button><button class="f ${PK.tab==='s'?'on':''}" data-ha=pktab data-v=s>🏷 Autocollants</button></div>`+(PK.tab==='e'?`<div class=pkg>${EMO.map(e=>`<button class="f pke" data-keep data-ha=pkemo data-v="${e}">${e}</button>`).join('')}</div>`:`<div class="pkg pks">${STK.map(t=>`<button class="f pkst" data-ha=pkst data-v="${t[0]}"><img src="${stkUri(t[0])}"></button>`).join('')}</div>`)}
function grpOpen(isNew){const c=HUB.chat,g=gOf(c);HUB.cmp={for:'grp',sel:[],n:'',g:g?g.id:'',nw:!!isNew};cmpOpenRaw()}
function cmpOpenRaw(){let el=$i('hubc');if(!el){document.body.insertAdjacentHTML('beforeend','<div id=hubc></div>');el=$i('hubc');el.addEventListener('click',e=>{if(e.target===el)cmpClose()})}cmpDraw();el.classList.add('on')}
const HA={
 pk:()=>{const el=$i('hpk');if(!el)return;if(el.classList.toggle('on'))pkDraw()},pktab:b=>{PK.tab=b.dataset.v;pkDraw()},
 pkemo:b=>{const t=$i('hmi');if(!t)return;const i=t.selectionStart??t.value.length;t.value=t.value.slice(0,i)+b.dataset.v+t.value.slice(t.selectionEnd??i);t.focus();t.selectionStart=t.selectionEnd=i+b.dataset.v.length},
 pkst:b=>{$i('hpk')?.classList.remove('on');sendCur(HUB.chat,'',null,b.dataset.v);hubRefreshForce()},
 grp:b=>grpOpen(b?.dataset?.v==='new'),
 gsel:b=>{const n=b.dataset.v,l=HUB.cmp.sel,i=l.indexOf(n);i<0?l.push(n):l.splice(i,1);keepGrp();cmpDraw()},
 ggo:()=>{keepGrp();const c=HUB.cmp;if(!c.sel.length)return toast('Choisis au moins un ami');
   if(c.g){const g=G()[c.g];if(g)gAdd(g,c.sel)}else if(c.nw||!HUB.chat||isG(HUB.chat)){const g=gNew(c.n,c.sel);HUB.chat='g:'+g.id}else{const g=gNew(c.n,[HUB.chat,...c.sel]);HUB.chat='g:'+g.id}
   cmpClose();hubRefreshForce();toast('Groupe mis à jour')},
 gleave:()=>{const g=gOf(HUB.chat);if(g&&confirm('Quitter « '+g.n+' » ?')){gLeave(g);hubRefreshForce()}},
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
 cmpgo:()=>{keepTxt();const c=HUB.cmp;if(!c)return;if(c.for==='dm'){if(!c.img)return toast('Ajoute une image');sendCur(HUB.chat,c.x,c.img);cmpClose();hubRefreshForce();return}
   if(!c.x.trim()&&!c.img)return toast('Écris quelque chose ou ajoute une image');if(soc.st!=='ok')toast('Hors ligne : seuls toi la verras jusqu’à la connexion');publish(c.x,c.img,c.g);cmpClose();HUB.p=HUB.p==='me'?'me':'home';hubRefreshForce();toast('📰 Publié')},
 chat:b=>{HUB.chat=b.dataset.v;HUB.q='';unr[HUB.chat]=0;render()},dm:b=>{HUB.chat=b.dataset.v;HUB.p='msg';unr[HUB.chat]=0;render()},
 dmsend:()=>{const t=$i('hmi'),x=t?.value.trim();if(!x)return;sendDM(HUB.chat,x);t.value='';hubRefreshForce();setTimeout(()=>$i('hmi')?.focus(),30)},
 dmfile:()=>{HUB.cmp={x:'',img:'',g:'',for:'dm'};cmpOpen();hubPickFile()},dmshot:()=>{HUB.cmp={x:'',img:'',g:'',for:'dm',shots:shotsList()};cmpOpen()}};
function hubRefreshForce(){const m=$i('hmain'),y=m?.scrollTop||0;render();const n=$i('hmain');if(n)n.scrollTop=y;const k=$i('hmsgs');if(k)k.scrollTop=1e9}
function zoom(u){let z=$i('hubz');if(!z){document.body.insertAdjacentHTML('beforeend','<div id=hubz></div>');z=$i('hubz');z.onclick=()=>z.classList.remove('on')}z.innerHTML=`<img src="${E(u)}">`;z.classList.add('on')}
document.addEventListener('click',e=>{if(!e.target.closest?.('#hpk,[data-ha=pk]'))$i('hpk')?.classList.remove('on');const b=e.target.closest?.('[data-ha]');if(!b)return;const f=HA[b.dataset.ha];if(f){snd('ok');f(b)}});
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
