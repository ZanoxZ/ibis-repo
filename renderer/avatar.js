// ibis — créateur d'avatar (dessins originaux) : remplace l'ancien choix d'emoji.
(()=>{
const $i=id=>document.getElementById(id);
const SKIN=['#ffe0c7','#fcd0a8','#f1b98a','#d99a6c','#b97a4e','#8d5a38','#6b3f25','#4a2a18','#f6d6e4','#cfe8d5'];
const HAIRC=['#1b1b1f','#3b2418','#6b4226','#a8662a','#d9a441','#f2d27a','#c9c9cf','#e0457b','#3d7be0','#7c3de0','#22b573','#ff7a2e'];
const EYEC=['#2b2540','#4a2e1b','#2f6fe0','#1f9d6b','#7a4ae0','#6b7280'];
const BG=['#7c5cff','#ec4899','#14b8a6','#f59e0b','#3b82f6','#ef4444','#22c55e','#64748b','#a855f7','#0ea5e9'];
const OPT={
 face:['round','oval','square','long'],hair:['none','short','spiky','long','bob','bun','curly','mohawk','side'],eyes:['dot','oval','happy','sleepy','shine','wink'],brows:['none','flat','angry','soft','thick'],
 nose:['dot','line','tri','none'],mouth:['smile','grin','open','flat','smirk','tongue','o'],glasses:['none','round','square','shades'],extra:['none','cap','band','blush','freckles','stache','beard','earring']};
const LBL={face:'Visage',hair:'Cheveux',eyes:'Yeux',brows:'Sourcils',nose:'Nez',mouth:'Bouche',glasses:'Lunettes',extra:'Détails',skin:'Peau',hairc:'Couleur cheveux',eyec:'Couleur yeux',bg:'Fond'};
const DEF={face:'round',hair:'short',eyes:'dot',brows:'flat',nose:'dot',mouth:'smile',glasses:'none',extra:'none',skin:0,hairc:1,eyec:0,bg:0};
function draw(c){const sk=SKIN[c.skin%SKIN.length],hc=HAIRC[c.hairc%HAIRC.length],ec=EYEC[c.eyec%EYEC.length],bg=BG[c.bg%BG.length],K='#2b2540',sh='rgba(0,0,0,.14)';
  const F={round:'<ellipse cx="100" cy="108" rx="56" ry="58"/>',oval:'<ellipse cx="100" cy="108" rx="50" ry="62"/>',square:'<rect x="46" y="52" width="108" height="112" rx="34"/>',long:'<ellipse cx="100" cy="112" rx="46" ry="66"/>'}[c.face];
  const back={long:`<path d="M44 110c-6-60 24-84 56-84s62 24 56 84v52h-24V110H68v52H44Z" fill="${hc}"/>`,bob:`<path d="M42 118c-8-62 22-90 58-90s66 28 58 90c0 14-10 24-22 24H64c-12 0-22-10-22-24Z" fill="${hc}"/>`,bun:`<circle cx="100" cy="26" r="20" fill="${hc}"/>`}[c.hair]||'';
  const front={short:`<path d="M46 98c-4-44 20-66 54-66s58 22 54 66c-10-22-26-30-54-30S56 76 46 98Z" fill="${hc}"/>`,
   spiky:`<path d="M44 100l-6-34 22 12 8-34 24 20 22-26 8 32 22-8-8 38c-10-22-26-30-54-30s-44 8-58 30Z" fill="${hc}"/>`,
   long:`<path d="M46 104c-4-48 20-70 54-70s58 22 54 70c-12-24-26-34-54-34S58 80 46 104Z" fill="${hc}"/>`,
   bob:`<path d="M46 100c-4-44 20-68 54-68s58 24 54 68c-8-16-18-24-30-26-14 8-34 8-48 0-12 2-22 10-30 26Z" fill="${hc}"/>`,
   bun:`<path d="M46 98c-4-44 20-66 54-66s58 22 54 66c-10-22-26-30-54-30S56 76 46 98Z" fill="${hc}"/>`,
   curly:[[52,70],[72,52],[100,46],[128,52],[148,70],[44,92],[156,92]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17" fill="${hc}"/>`).join(''),
   mohawk:`<path d="M84 60c-2-30 6-44 16-48 10 4 18 18 16 48Z" fill="${hc}"/><path d="M52 92c4-18 18-28 48-28s44 10 48 28c-8-10-24-16-48-16S60 82 52 92Z" fill="${hc}" opacity=".35"/>`,
   side:`<path d="M46 100c-4-46 22-68 56-68 34 0 56 18 54 62-14-16-30-24-60-24-22 0-40 10-50 30Z" fill="${hc}"/>`}[c.hair]||'';
  const ex={dot:x=>`<circle cx="${x}" cy="104" r="6" fill="${ec}"/>`,oval:x=>`<ellipse cx="${x}" cy="104" rx="6" ry="9" fill="${ec}"/>`,happy:x=>`<path d="M${x-9} 108q9-14 18 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
    sleepy:x=>`<path d="M${x-9} 104q9 9 18 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,shine:x=>`<ellipse cx="${x}" cy="104" rx="9" ry="11" fill="${ec}"/><circle cx="${x+3}" cy="100" r="3.2" fill="#fff"/>`,wink:x=>x<100?`<circle cx="${x}" cy="104" r="6" fill="${ec}"/>`:`<path d="M${x-9} 106q9-10 18 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`}[c.eyes];
  const br={none:'',flat:'<path d="M66 86h22M112 86h22" stroke="'+hc+'" stroke-width="5" stroke-linecap="round"/>',angry:'<path d="M64 80l24 8M136 80l-24 8" stroke="'+hc+'" stroke-width="5.5" stroke-linecap="round"/>',soft:'<path d="M66 88q11-8 22-2M112 86q11-6 22 2" fill="none" stroke="'+hc+'" stroke-width="5" stroke-linecap="round"/>',thick:'<path d="M64 86h26M110 86h26" stroke="'+hc+'" stroke-width="9" stroke-linecap="round"/>'}[c.brows];
  const nose={dot:`<circle cx="100" cy="122" r="3.2" fill="${sh}"/>`,line:`<path d="M100 112v14h-5" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,tri:`<path d="M100 114l-7 13h14Z" fill="${sh}"/>`,none:''}[c.nose];
  const mo={smile:`<path d="M80 138q20 20 40 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,grin:`<path d="M78 134h44q-4 22-22 22t-22-22Z" fill="${K}"/><path d="M82 134h36v6H82Z" fill="#fff"/>`,open:`<ellipse cx="100" cy="144" rx="13" ry="12" fill="${K}"/><ellipse cx="100" cy="150" rx="7" ry="5" fill="#fb7185"/>`,flat:`<path d="M84 144h32" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,smirk:`<path d="M84 144q18 4 34-8" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,tongue:`<path d="M80 136q20 20 40 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M92 146q8 14 16 0Z" fill="#fb7185"/>`,o:`<circle cx="100" cy="144" r="7" fill="${K}"/>`}[c.mouth];
  const gl={none:'',round:`<g fill="rgba(255,255,255,.18)" stroke="${K}" stroke-width="4"><circle cx="76" cy="104" r="15"/><circle cx="124" cy="104" r="15"/></g><path d="M91 102h18" stroke="${K}" stroke-width="4"/>`,square:`<g fill="rgba(255,255,255,.18)" stroke="${K}" stroke-width="4"><rect x="60" y="92" width="32" height="24" rx="6"/><rect x="108" y="92" width="32" height="24" rx="6"/></g><path d="M92 102h16" stroke="${K}" stroke-width="4"/>`,shades:`<path d="M58 94h84v10c0 12-8 18-20 18s-18-6-22-14c-4 8-10 14-22 14s-20-6-20-18Z" fill="${K}"/><path d="M66 100h18" stroke="#fff" stroke-width="3" opacity=".5"/>`}[c.glasses];
  const xt={none:'',cap:`<path d="M44 82c2-34 26-50 56-50s54 16 56 50Z" fill="${bg}" stroke="#fff" stroke-width="3"/><path d="M40 84h120c0 8-10 10-20 10H60c-10 0-20-2-20-10Z" fill="${bg}" stroke="#fff" stroke-width="3"/>`,band:`<path d="M46 76c16-14 92-14 108 0v12c-16-12-92-12-108 0Z" fill="${bg}" stroke="#fff" stroke-width="3"/>`,blush:'<ellipse cx="68" cy="126" rx="10" ry="6" fill="#fb7185" opacity=".45"/><ellipse cx="132" cy="126" rx="10" ry="6" fill="#fb7185" opacity=".45"/>',freckles:'<g fill="rgba(120,60,20,.5)"><circle cx="72" cy="122" r="2"/><circle cx="80" cy="127" r="2"/><circle cx="66" cy="128" r="2"/><circle cx="128" cy="122" r="2"/><circle cx="120" cy="127" r="2"/><circle cx="134" cy="128" r="2"/></g>',stache:`<path d="M72 132q14-10 28 0q14-10 28 0q-14 8-28 4q-14 4-28-4Z" fill="${hc}"/>`,beard:`<path d="M48 120c4 44 32 56 52 56s48-12 52-56c-8 14-20 22-52 22s-44-8-52-22Z" fill="${hc}"/>`,earring:`<circle cx="44" cy="124" r="6" fill="none" stroke="#fbbf24" stroke-width="4"/><circle cx="156" cy="124" r="6" fill="none" stroke="#fbbf24" stroke-width="4"/>`}[c.extra];
  const body=`<path d="M30 200c4-34 32-44 70-44s66 10 70 44Z" fill="${bg}" stroke="#fff" stroke-width="4" stroke-opacity=".55"/><rect x="86" y="146" width="28" height="22" fill="${sk}"/>`;
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="avbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${bg}" stop-opacity=".55"/></linearGradient></defs><rect width="200" height="200" fill="url(#avbg)"/>${body}${back}<g fill="${sk}" stroke="rgba(0,0,0,.12)" stroke-width="2">${F}</g><ellipse cx="44" cy="112" rx="7" ry="11" fill="${sk}"/><ellipse cx="156" cy="112" rx="7" ry="11" fill="${sk}"/>${front}${br}${ex(76)}${ex(124)}${nose}${mo}${gl}${c.extra==='beard'?'':''}${xt}</svg>`}
const uri=c=>'data:image/svg+xml;utf8,'+encodeURIComponent(draw(c));
function raster(c,n){return new Promise((ok,ko)=>{const i=new Image();i.onload=()=>{const k=document.createElement('canvas');k.width=k.height=n;k.getContext('2d').drawImage(i,0,0,n,n);ok(k.toDataURL('image/jpeg',n>100?.9:.85))};i.onerror=ko;i.src=uri(c)})}
let C=null,TAB='face';
const rnd=a=>Math.floor(Math.random()*a);
function view(){const keys=['face','hair','hairc','eyes','eyec','brows','nose','mouth','glasses','extra','skin','bg'],T=k=>`<button class="f avt ${TAB===k?'on':''}" data-xa=avtab data-v=${k}>${LBL[k]}</button>`;
  const arr=OPT[TAB]||(TAB==='skin'?SKIN:TAB==='hairc'?HAIRC:TAB==='eyec'?EYEC:BG),isC=!OPT[TAB];
  return`<div class="avw2 glass"><div class=avh><b>Créer mon avatar</b><button class="f ib" data-xa=avx>✕</button></div><div class=avb><div class=avp><img src="${uri(C)}"><div class=acts><button class=f data-xa=avrnd>🎲 Aléatoire</button></div></div>
  <div class=avo><div class=avts>${keys.map(T).join('')}</div><div class=avg>${arr.map((v,i)=>{const val=isC?i:v,on=C[TAB]===val;return`<button class="f avc ${on?'on':''}" data-xa=avset data-v="${val}" title="${isC?'':v}"><img src="${uri({...C,[TAB]:val})}"></button>`}).join('')}</div></div></div>
  <div class=acts><button class="f primary" data-xa=avsave>Enregistrer comme photo de profil</button><button class=f data-xa=avx>Annuler</button></div></div>`}
function open(){C={...DEF,...(db.profile.avatar||{})};let el=$i('avm');if(!el){document.body.insertAdjacentHTML('beforeend','<div id=avm></div>');el=$i('avm');el.addEventListener('click',e=>{if(e.target===el)close()})}draw2();el.classList.add('on')}
const draw2=()=>{const el=$i('avm');if(!el)return;const y=el.querySelector('.avo')?.scrollTop;el.innerHTML=view();if(y)el.querySelector('.avo').scrollTop=y};
const close=()=>$i('avm')?.classList.remove('on');
const X={avmaker:open,avx:close,avtab:b=>{TAB=b.dataset.v;draw2()},avset:b=>{const v=b.dataset.v;C[TAB]=OPT[TAB]?v:+v;draw2()},
 avrnd:()=>{for(const k in OPT)C[k]=OPT[k][rnd(OPT[k].length)];C.skin=rnd(SKIN.length);C.hairc=rnd(HAIRC.length);C.eyec=rnd(EYEC.length);C.bg=rnd(BG.length);draw2()},
 avsave:async()=>{const P=db.profile;try{P.photo=await raster(C,192);P.thumb=await raster(C,64)}catch{return toast('Création impossible')}P.avatar={...C};delete P.anim;save();close();render();try{sendProfile()}catch{}toast('Avatar enregistré')}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-xa]');if(!b||!X[b.dataset.xa])return;snd('ok');X[b.dataset.xa](b)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$i('avm')?.classList.contains('on')){close();e.stopPropagation();e.preventDefault()}},true);
const _back=back;back=function(){if($i('avm')?.classList.contains('on')){close();return}return _back.apply(this,arguments)};

/* ---------- import d'un vrai Mii : on ouvre InfiniMii, tu copies l'image du Mii, ibis la transforme en photo ---------- */
const MI={img:null,bg:'#ffffff',fit:'cover'};
const MBG=['#ffffff','#7c5cff','#ec4899','#14b8a6','#f59e0b','#3b82f6','#22c55e','#1f2937','transparent'];
function miiDraw(n,out){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');if(MI.bg!=='transparent'){x.fillStyle=MI.bg;x.fillRect(0,0,n,n)}
  if(MI.img){const i=MI.img,k=MI.fit==='cover'?Math.max(n/i.width,n/i.height):Math.min(n/i.width,n/i.height),w=i.width*k,h=i.height*k;x.drawImage(i,(n-w)/2,MI.fit==='cover'?Math.min(0,(n-h)*.25):(n-h)/2,w,h)}return c}
function miiView(){const el=$i('miim');if(!el)return;el.innerHTML=`<div class="avw2 glass"><div class=avh><b>Importer un Mii</b><button class="f ib" data-xa=miix>✕</button></div>
  <div class=avb><div class=avp><div class=miip>${MI.img?`<img src="${miiDraw(220).toDataURL()}">`:'<span class=dim>Aperçu</span>'}</div><div class=avsw>${MBG.map(c=>`<button class="f avsq ${MI.bg===c?'on':''}" data-xa=miibg data-v="${c}" style="background:${c==='transparent'?'repeating-conic-gradient(#999 0 25%,#ddd 0 50%) 0/10px 10px':c}" title="Fond"></button>`).join('')}</div><button class=f data-xa=miifit>${MI.fit==='cover'?'Cadrage : visage':'Cadrage : entier'}</button></div>
  <div class=avo><ol class=miis><li><b>Ouvre InfiniMii</b> et choisis un Mii dans la collection (ou importe ton fichier / QR code).<div class=acts><button class="f primary" data-xa=miiopen>🔗 Ouvrir infinimii.com</button></div></li>
  <li><b>Copie l’image du Mii</b> (clic droit sur l’image › « Copier l’image »), puis reviens ici.<div class=acts><button class=f data-xa=miipaste>📋 Coller l’image copiée</button><button class=f data-xa=miifile>🖼 Choisir un fichier…</button></div></li>
  <li><b>Ajuste</b> le fond et le cadrage, puis enregistre.</li></ol><p class=dim>Tu peux aussi faire glisser une image ici ou coller avec Ctrl+V. InfiniMii est un site indépendant, non affilié à Nintendo ; les Mii restent la propriété de Nintendo.</p></div></div>
  <div class=acts><button class="f primary" data-xa=miisave ${MI.img?'':'disabled'}>Enregistrer comme photo de profil</button><button class=f data-xa=miix>Annuler</button></div></div>`}
function miiLoad(src){const i=new Image();i.onload=()=>{MI.img=i;miiView()};i.onerror=()=>toast('Image illisible');i.src=src}
const miiBlob=b=>{const r=new FileReader();r.onload=()=>miiLoad(r.result);r.readAsDataURL(b)};
function miiOpen(){MI.img=null;let el=$i('miim');if(!el){document.body.insertAdjacentHTML('beforeend','<div id=miim></div>');el=$i('miim');el.addEventListener('click',e=>{if(e.target===el)miiClose()});
  el.addEventListener('dragover',e=>e.preventDefault());el.addEventListener('drop',e=>{e.preventDefault();const f=[...e.dataTransfer.files].find(x=>x.type.startsWith('image/'));if(f)miiBlob(f)})}miiView();el.classList.add('on')}
const miiClose=()=>$i('miim')?.classList.remove('on');
Object.assign(X,{mii:miiOpen,miix:miiClose,miiopen:()=>{api.open('https://infinimii.com/')},miibg:b=>{MI.bg=b.dataset.v;miiView()},miifit:()=>{MI.fit=MI.fit==='cover'?'contain':'cover';miiView()},
 miipaste:async()=>{try{const L=await navigator.clipboard.read();for(const it of L){const t=it.types.find(x=>x.startsWith('image/'));if(t)return miiBlob(await it.getType(t))}toast('Aucune image dans le presse-papiers')}catch{toast('Presse-papiers inaccessible : utilise Ctrl+V ou « Choisir un fichier »')}},
 miifile:()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{if(i.files[0])miiBlob(i.files[0])};i.click()},
 miisave:()=>{if(!MI.img)return;const P=db.profile;const jp=n=>{const s=miiDraw(n),k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d');x.fillStyle=MI.bg&&MI.bg!=='transparent'?MI.bg:'#2a2f45';x.fillRect(0,0,n,n);x.drawImage(s,0,0,n,n);return k.toDataURL('image/jpeg',.88)};P.photo=jp(192);P.thumb=jp(64);delete P.anim;save();miiClose();render();try{sendProfile()}catch{}toast('Mii enregistré comme photo de profil')}});
document.addEventListener('paste',e=>{if(!$i('miim')?.classList.contains('on'))return;const it=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'));if(it){e.preventDefault();miiBlob(it.getAsFile())}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$i('miim')?.classList.contains('on')){miiClose();e.stopPropagation();e.preventDefault()}},true);
window.avatarUri=uri;
})();
