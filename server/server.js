// Serveur social d'ibis : comptes, amis, présence, chat, invitations. Lancer : npm run server
// Pour un accès hors de ta maison, utilise le chiffrement : CERT=cert.pem KEY=key.pem npm run server (adresse wss://)
const {WebSocketServer}=require('ws'),crypto=require('crypto'),fs=require('fs'),path=require('path');
<<<<<<< HEAD
const port=+process.env.PORT||8787,file=process.env.DATA||path.join(__dirname,'data.json');
let ICE=[];try{ICE=JSON.parse(process.env.ICE||'[]')}catch{}   // serveurs TURN/STUN envoyés aux clients (Remote Play)
=======
const port=+process.env.PORT||8787,file=path.join(__dirname,'data.json');
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
let DB={users:{}};try{DB=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
let t0=0;const save=()=>{if(t0)return;t0=setTimeout(()=>{t0=0;fs.writeFileSync(file,JSON.stringify(DB))},500)};
const K=n=>String(n).toLowerCase(),U=n=>DB.users[K(n)],has=(l,n)=>l.some(x=>K(x)===K(n));
const hash=(pw,s)=>crypto.scryptSync(pw,s,32),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
let srv=null;if(process.env.CERT&&process.env.KEY){srv=require('https').createServer({cert:fs.readFileSync(process.env.CERT),key:fs.readFileSync(process.env.KEY)});srv.listen(port)}
const wss=new WebSocketServer(srv?{server:srv,maxPayload:2e5}:{port,maxPayload:2e5}),on=new Map();
const tx=(ws,o)=>{if(ws.readyState===1)ws.send(JSON.stringify(o))};
const to=(n,o)=>{const s=on.get(K(n));if(s)tx(s.ws,o);return!!s};
const pres=u=>{const s=on.get(K(u.name));return{t:'pres',name:u.name,emoji:u.emoji||'',photo:u.photo||'',status:u.status||'',playing:s?.playing||null,on:!!s}};
const tell=u=>{for(const f of u.friends)to(f,pres(u))};
const sync=u=>{const s=on.get(K(u.name));if(!s)return;tx(s.ws,{t:'friends',friends:u.friends,pending:u.pending});for(const f of u.friends){const x=U(f);if(x)tx(s.ws,pres(x))}};
<<<<<<< HEAD
// --- salons vocaux (jusqu'à 8 personnes) : le serveur ne fait que la liste des salons et relayer la signalisation, la voix passe de PC à PC ---
const rooms=new Map();let rid=0;
const rview=r=>({id:r.id,name:r.name,owner:r.owner,members:[...r.members].map(([n,s])=>({name:n,mute:!!s.mute,deaf:!!s.deaf}))});
const vis=(u,r)=>r.members.has(u.name)||[...r.members.keys()].some(n=>has(u.friends,n));
function pushRooms(names){for(const n of names){const s=on.get(K(n));if(!s)continue;tx(s.ws,{t:'vcrooms',rooms:[...rooms.values()].filter(r=>vis(s.u,r)).map(rview)})}}
const aud=r=>{const a=new Set(r.members.keys());for(const n of r.members.keys()){const u=U(n);if(u)u.friends.forEach(f=>a.add(f))}return a};
function leaveRoom(s){const r=s.room&&rooms.get(s.room);if(!r)return;const a=aud(r);s.u.friends.forEach(f=>a.add(f));r.members.delete(s.u.name);s.room=null;
  for(const n of r.members.keys())to(n,{t:'vcleft',name:s.u.name});if(!r.members.size)rooms.delete(r.id);pushRooms(a)}
=======
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
const link=(a,b)=>{for(const[x,y]of[[a,b],[b,a]]){if(!has(x.friends,y.name))x.friends.push(y.name);x.pending=x.pending.filter(n=>K(n)!==K(y.name))}};
wss.on('connection',ws=>{let me=null,fails=0;
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
    if(!me){ // --- authentification ---
      if(m.t!=='auth')return;
      const bad=msg=>setTimeout(()=>{tx(ws,{t:'autherr',msg});if(++fails>=5)ws.close()},700);
      const nm=String(m.name||'').trim();let u;
      if(m.mode==='register'){
        if(!/^[\w.\-]{3,20}$/.test(nm))return bad('Pseudo invalide (3 à 20 caractères : lettres, chiffres, . _ -)');
<<<<<<< HEAD
        if(process.env.INVITE&&m.invite!==process.env.INVITE)return bad('Code d’invitation du serveur incorrect');
=======
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
        if(U(nm))return bad('Ce pseudo existe déjà');
        if(String(m.pw||'').length<6)return bad('Mot de passe trop court (6 caractères minimum)');
        const salt=crypto.randomBytes(16).toString('hex');
        u=DB.users[K(nm)]={name:nm,salt,hash:hash(m.pw,salt).toString('hex'),friends:[],pending:[],inbox:[],tokens:[]};
      }else{
        u=U(nm);if(!u)return bad('Compte introuvable');
        const good=m.mode==='token'?u.tokens.includes(sha(String(m.token||''))):crypto.timingSafeEqual(hash(String(m.pw||''),u.salt),Buffer.from(u.hash,'hex'));
        if(!good)return bad(m.mode==='token'?'Session expirée : reconnecte-toi':'Mot de passe incorrect');
      }
      const tok=crypto.randomBytes(24).toString('hex');u.tokens=[...u.tokens.slice(-4),sha(tok)];
<<<<<<< HEAD
      on.get(K(u.name))?.ws.close();me={ws,u,playing:null,room:null};on.set(K(u.name),me);
      tx(ws,{t:'authok',name:u.name,token:tok,friends:u.friends,pending:u.pending,ice:ICE});
      for(const f of u.friends){const x=U(f);if(x)tx(ws,pres(x))}
      for(const x of u.inbox.splice(0))tx(ws,{t:'chat',...x});
      tell(u);save();pushRooms([u.name]);return}
=======
      on.get(K(u.name))?.ws.close();me={ws,u,playing:null};on.set(K(u.name),me);
      tx(ws,{t:'authok',name:u.name,token:tok,friends:u.friends,pending:u.pending});
      for(const f of u.friends){const x=U(f);if(x)tx(ws,pres(x))}
      for(const x of u.inbox.splice(0))tx(ws,{t:'chat',...x});
      tell(u);save();return}
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
    const u=me.u;
    switch(m.t){
      case'profile':u.emoji=String(m.emoji||'').slice(0,8);u.status=String(m.status||'').slice(0,60);
        u.photo=/^data:image\/jpeg;base64,[\w+\/=]+$/.test(m.photo||'')&&m.photo.length<30000?m.photo:'';tell(u);save();break;
      case'play':me.playing=m.playing?String(m.playing).slice(0,80):null;tell(u);break;
      case'chat':{const t=U(m.to),x=String(m.x||'').slice(0,500);if(!t||!x||!has(u.friends,t.name))break;
        const o={from:u.name,x,ts:Date.now()};if(!to(t.name,{t:'chat',...o})){t.inbox.push(o);if(t.inbox.length>100)t.inbox.shift();save()}break}
      case'freq':{const t=U(m.to);if(!t||t===u||has(u.friends,t.name))return tx(ws,{t:'err',msg:'Demande impossible'});
        if(has(u.pending,t.name)){link(u,t);sync(u);sync(t);save();break}
        if(!has(t.pending,u.name))t.pending.push(u.name);to(t.name,{t:'freq',from:u.name,pending:t.pending});tx(ws,{t:'info',msg:'Demande envoyée à '+t.name});save();break}
      case'faccept':{const t=U(m.name);if(!t||!has(u.pending,t.name))break;link(u,t);sync(u);sync(t);save();break}
      case'fdecline':u.pending=u.pending.filter(n=>K(n)!==K(m.name));sync(u);save();break;
      case'fremove':{const t=U(m.name);if(!t)break;u.friends=u.friends.filter(n=>K(n)!==K(t.name));t.friends=t.friends.filter(n=>K(n)!==K(u.name));sync(u);sync(t);save();break}
<<<<<<< HEAD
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
=======
      case'invite':{const t=U(m.to);if(t&&has(u.friends,t.name))to(t.name,{t:'invite',from:u.name,game:String(m.game||'').slice(0,80),gid:String(m.gid||'').slice(0,200)});break}
    }});
  ws.on('close',()=>{if(me&&on.get(K(me.u.name))===me){on.delete(K(me.u.name));tell(me.u)}})});
>>>>>>> d6a2eb1920d3a366be4511f2a59fbf81f1604843
console.log('Serveur ibis : '+(srv?'wss':'ws')+'://localhost:'+port);
