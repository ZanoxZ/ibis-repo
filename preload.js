const {contextBridge,ipcRenderer:r}=require('electron');
contextBridge.exposeInMainWorld('api',{
  load:()=>r.invoke('load'),save:d=>r.invoke('save',d),win:a=>r.send('win',a),
  pick:(k,f)=>r.invoke('pick',k,f),steam:p=>r.invoke('steam',p),roms:(d,x)=>r.invoke('roms',d,x),
  art:(n,k)=>r.invoke('art',n,k),artclean:n=>r.invoke('artclean',n),artsearch:(t,k)=>r.invoke('artsearch',t,k),artgrids:(i,k)=>r.invoke('artgrids',i,k),artapply:(i,u,k)=>r.invoke('artapply',i,u,k),clip:()=>r.invoke('clip'),open:u=>r.send('open',u),avatar:p=>r.invoke('avatar',p),copy:(p,s)=>r.invoke('copy',p,s),notify:(t,b)=>r.send('notify',t,b),media:(c,a)=>r.invoke('media',c,a),onMedia:f=>r.on('media',(_,x)=>f(x)),onShot:f=>r.on('shot',(_,x)=>f(x)),meta:(g,k)=>r.invoke('meta',g,k),launch:(g,s,m)=>r.invoke('launch',g,s,m),gmRunning:n=>r.invoke('gmRunning',n),gmList:()=>r.invoke('gmList'),autostart:b=>r.invoke('autostart',b),fs:b=>r.send('fs',b),onEnd:f=>r.on('ended',(_,x)=>f(x))});
