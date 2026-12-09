// Serveur social d'ibis : comptes, amis, présence, chat, invitations. Lancer : npm run server
// Pour un accès hors de ta maison, utilise le chiffrement : CERT=cert.pem KEY=key.pem npm run server (adresse wss://)
const {WebSocketServer}=require('ws'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const port=+process.env.PORT||8787,file=process.env.DATA||path.join(__dirname,'data.json');
let ICE=[];try{ICE=JSON.parse(process.env.ICE||'[]')}catch{}   // serveurs TURN/STUN envoyés aux clients (Remote Play)
let DB={users:{}};try{DB=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
let t0=0;const save=()=>{if(t0)return;t0=setTimeout(()=>{t0=0;fs.writeFileSync(file,JSON.stringify(DB))},500)};
const K=n=>String(n).toLowerCase(),U=n=>DB.users[K(n)],has=(l,n)=>l.some(x=>K(x)===K(n));
const hash=(pw,s)=>crypto.scryptSync(pw,s,32),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
// clé de secours : XXXX-XXXX-XXXX-XXXX (alphabet sans caractères ambigus), stockée uniquement sous forme hachée
const RKA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',nrk=k=>String(k||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const newRk=()=>{const b=crypto.randomBytes(16);let r='';for(let i=0;i<16;i++){r+=RKA[b[i]%RKA.length];if(i%4===3&&i<15)r+='-'}return r};
const setRk=u=>{const k=newRk();u.rks=crypto.randomBytes(16).toString('hex');u.rk=hash(nrk(k),u.rks).toString('hex');return k};
const setPw=(u,pw)=>{u.salt=crypto.randomBytes(16).toString('hex');u.hash=hash(pw,u.salt).toString('hex')};
const eqh=(a,b)=>{try{return crypto.timingSafeEqual(a,Buffer.from(b,'hex'))}catch{return false}};
// limitation des essais : 8 échecs / 10 min par adresse et par pseudo
const FAIL=new Map();const fk=k=>{const n=Date.now(),f=FAIL.get(k);if(!f||n-f.t>6e5){FAIL.set(k,{n:0,t:n});return FAIL.get(k)}return f};
const locked=(...ks)=>ks.some(k=>fk(k).n>=8),fail=(...ks)=>ks.forEach(k=>fk(k).n++),clear=(...ks)=>ks.forEach(k=>FAIL.delete(k));
setInterval(()=>{const n=Date.now();for(const[k,f]of FAIL)if(n-f.t>6e5)FAIL.delete(k)},6e4).unref();
let srv=null;if(process.env.CERT&&process.env.KEY){srv=require('https').createServer({cert:fs.readFileSync(process.env.CERT),key:fs.readFileSync(process.env.KEY)});srv.listen(port)}
const wss=new WebSocketServer(srv?{server:srv,maxPayload:2e5}:{port,maxPayload:2e5}),on=new Map();
const tx=(ws,o)=>{if(ws.readyState===1)ws.send(JSON.stringify(o))};
const to=(n,o)=>{const s=on.get(K(n));if(s)tx(s.ws,o);return!!s};
const pres=u=>{const s=on.get(K(u.name));return{t:'pres',name:u.name,emoji:u.emoji||'',photo:u.photo||'',status:u.status||'',playing:s?.playing||null,info:s?.playing?s.pinfo||null:null,on:!!s}};
// infos riches sur la partie en cours (affiche, durée, identifiants pour « rejoindre ») : champs filtrés et bornés
const cleanInfo=i=>{if(!i||typeof i!=='object')return null;const o={};const n=(v,max)=>Number.isFinite(+v)?Math.max(0,Math.min(max,+v)):0;
  o.since=n(i.since,4e12);o.h=Math.round(n(i.h,1e5)*10)/10;o.con=String(i.con||'').slice(0,20);o.rc=/^[\w.\-]{1,100}\/[\w.\-]{1,100}$/.test(i.rc||'')?i.rc:'';o.ra=Math.floor(n(i.ra,1e8));
  o.cover=/^data:image\/jpeg;base64,[\w+\/=]+$/.test(i.cover||'')&&i.cover.length<12000?i.cover:'';return o};
const tell=u=>{for(const f of u.friends)to(f,pres(u))};
const sync=u=>{const s=on.get(K(u.name));if(!s)return;tx(s.ws,{t:'friends',friends:u.friends,pending:u.pending});for(const f of u.friends){const x=U(f);if(x)tx(s.ws,pres(x))}};
// --- salons vocaux (jusqu'à 8 personnes) : le serveur ne fait que la liste des salons et relayer la signalisation, la voix passe de PC à PC ---
const rooms=new Map();let rid=0;
const rview=r=>({id:r.id,name:r.name,owner:r.owner,members:[...r.members].map(([n,s])=>({name:n,mute:!!s.mute,deaf:!!s.deaf}))});
const vis=(u,r)=>r.members.has(u.name)||[...r.members.keys()].some(n=>has(u.friends,n));
function pushRooms(names){for(const n of names){const s=on.get(K(n));if(!s)continue;tx(s.ws,{t:'vcrooms',rooms:[...rooms.values()].filter(r=>vis(s.u,r)).map(rview)})}}
const aud=r=>{const a=new Set(r.members.keys());for(const n of r.members.keys()){const u=U(n);if(u)u.friends.forEach(f=>a.add(f))}return a};
function leaveRoom(s){const r=s.room&&rooms.get(s.room);if(!r)return;const a=aud(r);s.u.friends.forEach(f=>a.add(f));r.members.delete(s.u.name);s.room=null;
  for(const n of r.members.keys())to(n,{t:'vcleft',name:s.u.name});if(!r.members.size)rooms.delete(r.id);pushRooms(a)}
const link=(a,b)=>{for(const[x,y]of[[a,b],[b,a]]){if(!has(x.friends,y.name))x.friends.push(y.name);x.pending=x.pending.filter(n=>K(n)!==K(y.name))}};
wss.on('connection',(ws,req)=>{let me=null,fails=0;const ip='ip:'+String(req.headers['cf-connecting-ip']||req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
    if(!me){ // --- authentification ---
      if(m.t!=='auth')return;
      const bad=msg=>setTimeout(()=>{tx(ws,{t:'autherr',msg});if(++fails>=5)ws.close()},700);
      const nm=String(m.name||'').trim(),nk='u:'+K(nm);let u,rkey=null;
      if(locked(ip,nk)&&m.mode!=='token')return bad('Trop d’essais : réessaie dans 10 minutes');
      if(m.mode==='register'){
        if(!/^[\w.\-]{3,20}$/.test(nm))return bad('Pseudo invalide (3 à 20 caractères : lettres, chiffres, . _ -)');
        if(process.env.INVITE&&m.invite!==process.env.INVITE){fail(ip);return bad('Code d’invitation du serveur incorrect')}
        if(U(nm))return bad('Ce pseudo existe déjà');
        if(String(m.pw||'').length<6)return bad('Mot de passe trop court (6 caractères minimum)');
        u=DB.users[K(nm)]={name:nm,friends:[],pending:[],inbox:[],tokens:[]};setPw(u,String(m.pw));rkey=setRk(u)}
      else if(m.mode==='recover'){
        u=U(nm);const np=String(m.pw||'');
        if(!u||!u.rk){fail(ip,nk);return bad('Récupération impossible pour ce compte (aucune clé de secours enregistrée)')}
        if(np.length<6)return bad('Nouveau mot de passe trop court (6 caractères minimum)');
        if(!eqh(hash(nrk(m.rk),u.rks),u.rk)){fail(ip,nk);return bad('Clé de secours incorrecte')}
        setPw(u,np);u.tokens=[];rkey=setRk(u);clear(ip,nk)}
      else{
        u=U(nm);if(!u){if(m.mode!=='token')fail(ip);return bad('Compte introuvable')}
        const good=m.mode==='token'?u.tokens.includes(sha(String(m.token||''))):eqh(hash(String(m.pw||''),u.salt),u.hash);
        if(!good){if(m.mode!=='token')fail(ip,nk);return bad(m.mode==='token'?'Session expirée : reconnecte-toi':'Mot de passe incorrect')}
        if(m.mode!=='token')clear(nk)}
      const tok=crypto.randomBytes(24).toString('hex');u.tokens=[...u.tokens.slice(-4),sha(tok)];
      on.get(K(u.name))?.ws.close();me={ws,u,playing:null,room:null};on.set(K(u.name),me);
      tx(ws,{t:'authok',name:u.name,token:tok,friends:u.friends,pending:u.pending,ice:ICE,rk:!!u.rk,rkey,hub:1});
      for(const f of u.friends){const x=U(f);if(x)tx(ws,pres(x))}
      for(const x of u.inbox.splice(0))tx(ws,{t:'chat',...x});
      tell(u);save();pushRooms([u.name]);return}
    const u=me.u;
    switch(m.t){
      case'profile':u.emoji=String(m.emoji||'').slice(0,8);u.status=String(m.status||'').slice(0,60);
        u.photo=/^data:image\/jpeg;base64,[\w+\/=]+$/.test(m.photo||'')&&m.photo.length<30000?m.photo:'';tell(u);save();break;
      case'rkgen':{if(!eqh(hash(String(m.pw||''),u.salt),u.hash)){fail(ip,'u:'+K(u.name));return tx(ws,{t:'err',msg:'Mot de passe incorrect'})}tx(ws,{t:'rkey',key:setRk(u)});save();break}
      case'chpw':{if(locked(ip,'u:'+K(u.name)))return tx(ws,{t:'err',msg:'Trop d’essais : réessaie dans 10 minutes'});
        if(!eqh(hash(String(m.old||''),u.salt),u.hash)){fail(ip,'u:'+K(u.name));return tx(ws,{t:'err',msg:'Ancien mot de passe incorrect'})}
        const np=String(m.pw||'');if(np.length<6)return tx(ws,{t:'err',msg:'Nouveau mot de passe trop court (6 caractères minimum)'});
        setPw(u,np);const keep=u.tokens.slice(-1);u.tokens=keep;save();tx(ws,{t:'info',msg:'Mot de passe modifié'});break}
      case'hub':{const t=U(m.to),d=typeof m.d==='string'?m.d:'';if(!t||!d||d.length>15e4||!has(u.friends,t.name))break;
        const now=Date.now();me.hb=(me.hb||[]).filter(x=>now-x<1e4);if(me.hb.length>=60)break;me.hb.push(now);to(t.name,{t:'hub',from:u.name,d});break}
      case'play':me.playing=m.playing?String(m.playing).slice(0,80):null;me.pinfo=me.playing?cleanInfo(m.info):null;tell(u);break;
      case'chat':{const t=U(m.to),x=String(m.x||'').slice(0,500);if(!t||!x||!has(u.friends,t.name))break;
        const o={from:u.name,x,ts:Date.now()};if(!to(t.name,{t:'chat',...o})){t.inbox.push(o);if(t.inbox.length>100)t.inbox.shift();save()}break}
      case'freq':{const t=U(m.to);if(!t||t===u||has(u.friends,t.name))return tx(ws,{t:'err',msg:'Demande impossible'});
        if(has(u.pending,t.name)){link(u,t);sync(u);sync(t);save();break}
        if(!has(t.pending,u.name))t.pending.push(u.name);to(t.name,{t:'freq',from:u.name,pending:t.pending});tx(ws,{t:'info',msg:'Demande envoyée à '+t.name});save();break}
      case'faccept':{const t=U(m.name);if(!t||!has(u.pending,t.name))break;link(u,t);sync(u);sync(t);save();break}
      case'fdecline':u.pending=u.pending.filter(n=>K(n)!==K(m.name));sync(u);save();break;
      case'fremove':{const t=U(m.name);if(!t)break;u.friends=u.friends.filter(n=>K(n)!==K(t.name));t.friends=t.friends.filter(n=>K(n)!==K(u.name));sync(u);sync(t);save();break}
      case'rp':{const t=U(m.to);if(t&&has(u.friends,t.name)&&['invite','accept','decline','offer','answer','ice','end'].includes(m.kind))to(t.name,{t:'rp',from:u.name,kind:m.kind,data:m.data});break}
      case'vc':{const r0=me.room?rooms.get(me.room):null;
        if(m.op==='create'&&!me.room){const id='r'+(++rid),r={id,name:String(m.name||'').trim().slice(0,32)||('Salon de '+u.name),owner:u.name,members:new Map([[u.name,{}]])};rooms.set(id,r);me.room=id;tx(ws,{t:'vcjoined',room:rview(r),peers:[]});pushRooms(aud(r))}
        else if(m.op==='join'&&!me.room){const r=rooms.get(m.id);if(!r||r.members.size>=8||!vis(u,r))break;const ex=[...r.members.keys()];r.members.set(u.name,{});me.room=r.id;tx(ws,{t:'vcjoined',room:rview(r),peers:ex});for(const n of ex)to(n,{t:'vcpeer',name:u.name});pushRooms(aud(r))}
        else if(m.op==='leave')leaveRoom(me);
        else if(m.op==='sig'&&r0){const t=U(m.to);if(t&&r0.members.has(t.name))to(t.name,{t:'vcsig',from:u.name,data:m.data})}
        else if(m.op==='state'&&r0){const s=r0.members.get(u.name);s.mute=!!m.mute;s.deaf=!!m.deaf;pushRooms(aud(r0))}
        break}
      case'invite':{const t=U(m.to);if(t&&has(u.friends,t.name))to(t.name,{t:'invite',from:u.name,game:String(m.game||'').slice(0,80),gid:String(m.gid||'').slice(0,200)});break}
    }});
  ws.on('close',()=>{if(me&&on.get(K(me.u.name))===me){leaveRoom(me);on.delete(K(me.u.name));tell(me.u)}})});
console.log('Serveur ibis : '+(srv?'wss':'ws')+'://localhost:'+port);
