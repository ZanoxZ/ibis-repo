// ibis — icônes supplémentaires + remplacement automatique des emoji de l'interface par ces logos. Chargé après icons.js.
(()=>{
const mk=(n,c1,c2,b)=>`<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="ig-${n}" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="44" y2="44"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><g fill="#fff" fill-opacity=".92" stroke="url(#ig-${n})" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">${b.replace(/@/g,`url(#ig-${n})`)}</g></svg>`;
const N='fill="none"',D='fill="@" stroke="none"';
Object.assign(ICO,{
 mic:mk('mic','#06b6d4','#6366f1',`<rect x="17" y="6" width="14" height="22" rx="7"/><path d="M10 22a14 14 0 0 0 28 0M24 36v7" ${N}/>`),
 check:mk('check','#22c55e','#14b8a6',`<path d="M10 25l9 9 19-20" ${N}/>`),
 folder:mk('folder','#f59e0b','#f97316',`<path d="M6 14a3 3 0 0 1 3-3h10l4 5h16a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3Z"/>`),
 x:mk('x','#fb7185','#ef4444',`<path d="M12 12l24 24M36 12L12 36" ${N}/>`),
 warn:mk('warn','#facc15','#f97316',`<path d="M24 7 43 40H5Z"/><path d="M24 19v10" ${N}/><circle cx="24" cy="34.500" r="2.200" ${D}/>`),
 tv:mk('tv','#8b5cf6','#3b82f6',`<rect x="5" y="9" width="38" height="26" rx="5"/><path d="M16 42h16" ${N}/>`),
 chat:mk('chat','#14b8a6','#3b82f6',`<path d="M8 10h32a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H23l-9 8v-8H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3Z"/>`),
 image:mk('image','#06b6d4','#6366f1',`<rect x="6" y="8" width="36" height="32" rx="5"/><circle cx="17" cy="19" r="3.200" ${D}/><path d="M8 36l10-9 8 7 6-5 10 8" ${N}/>`),
 bfly:mk('bfly','#ec4899','#8b5cf6',`<path d="M24 24C16 10 6 10 6 20c0 8 8 11 18 4Zm0 0c8-14 18-14 18-4 0 8-8 11-18 4Z"/><path d="M24 24c-8 2-12 8-8 14 3 4 8 0 8-14Zm0 0c8 2 12 8 8 14-3 4-8 0-8-14Z"/>`),
 pencil:mk('pencil','#f59e0b','#ec4899',`<path d="M8 40l3-10L32 9l7 7L18 37Z"/><path d="M28 13l7 7" ${N}/>`),
 trash:mk('trash','#94a3b8','#64748b',`<path d="M9 13h30M19 13V8h10v5M12 13l2 27h20l2-27" ${N}/>`),
 star:mk('star','#fbbf24','#f97316',`<path d="M24 6l5.500 11.500 12.500 1.500-9.200 8.700 2.400 12.500L24 33.500 12.800 40.200l2.400-12.500L6 19l12.500-1.500Z"/>`),
 calendar:mk('calendar','#f43f5e','#f97316',`<rect x="6" y="10" width="36" height="32" rx="5"/><path d="M6 20h36M15 5v9M33 5v9" ${N}/>`),
 clock:mk('clock','#38bdf8','#6366f1',`<circle cx="24" cy="24" r="18"/><path d="M24 13v11l7 5" ${N}/>`),
 sparkle:mk('sparkle','#f0abfc','#8b5cf6',`<path d="M24 5l4 13 13 4-13 4-4 13-4-13-13-4 13-4Z"/>`),
 film:mk('film','#a855f7','#ec4899',`<rect x="6" y="8" width="36" height="32" rx="5"/><path d="M15 8v32M33 8v32M6 19h9M33 19h9M6 29h9M33 29h9" ${N}/>`),
 tools:mk('tools','#64748b','#0ea5e9',`<path d="M31 8a10 10 0 0 0-9 13L8 35a4 4 0 0 0 5.500 5.500L27 26a10 10 0 0 0 13-9l-6 5-6-2-2-6Z"/>`),
 refresh:mk('refresh','#22c55e','#06b6d4',`<path d="M38 20a15 15 0 0 0-27-5M10 28a15 15 0 0 0 27 5M38 8v12H26M10 40V28h12" ${N}/>`),
 puzzle:mk('puzzle','#34d399','#3b82f6',`<path d="M8 18h8a5 5 0 1 1 10 0h8v8a5 5 0 1 1 0 10v6H8Z"/>`),
 speaker:mk('speaker','#38bdf8','#6366f1',`<path d="M8 19h8l10-8v26l-10-8H8Z"/><path d="M33 17a10 10 0 0 1 0 14M38 12a17 17 0 0 1 0 24" ${N}/>`),
 mute:mk('mute','#94a3b8','#64748b',`<path d="M8 19h8l10-8v26l-10-8H8Z"/><path d="M33 18l10 12M43 18L33 30" ${N}/>`),
 phone:mk('phone','#22c55e','#14b8a6',`<path d="M12 6l7 1 3 9-5 3c2 5 5 8 11 11l3-5 9 3 1 7c-1 4-5 6-9 5C16 38 8 28 6 15c0-4 3-9 6-9Z"/>`),
 search:mk('search','#06b6d4','#6366f1',`<circle cx="21" cy="21" r="13"/><path d="M31 31l11 11" ${N}/>`),
 bolt:mk('bolt','#facc15','#f97316',`<path d="M27 5 10 27h12l-3 16 19-24H26Z"/>`),
 news:mk('news','#38bdf8','#8b5cf6',`<rect x="8" y="6" width="32" height="36" rx="4"/><path d="M15 15h18M15 23h18M15 31h10" ${N}/>`),
 heart:mk('heart','#fb7185','#e11d48',`<path d="M24 41S6 30 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 12-18 23-18 23Z" fill="@"/>`),
 heart0:mk('heart0','#fb7185','#e11d48',`<path d="M24 41S6 30 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 12-18 23-18 23Z" ${N}/>`),
 save:mk('save','#6366f1','#0ea5e9',`<path d="M8 8h27l5 5v27H8Z"/><path d="M15 8v10h17V8M15 40V28h18v12" ${N}/>`),
 eye:mk('eye','#06b6d4','#8b5cf6',`<path d="M4 24s8-14 20-14 20 14 20 14-8 14-20 14S4 24 4 24Z"/><circle cx="24" cy="24" r="5" ${N}/>`),
 target:mk('target','#f43f5e','#f97316',`<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="9" ${N}/><circle cx="24" cy="24" r="2.500" ${D}/>`),
 rocket:mk('rocket','#8b5cf6','#ec4899',`<path d="M24 5c8 5 11 14 9 24H15C13 19 16 10 24 5Z"/><path d="M15 29l-6 8 8-2M33 29l6 8-8-2" ${N}/><circle cx="24" cy="19" r="3" ${N}/>`),
 palette:mk('palette','#f59e0b','#ec4899',`<path d="M24 6C13 6 5 14 5 24s8 18 17 18c4 0 4-3 2-6s0-6 4-6h6c5 0 9-3 9-8 0-9-8-16-19-16Z"/><circle cx="15" cy="22" r="2.400" ${D}/><circle cx="23" cy="14" r="2.400" ${D}/><circle cx="33" cy="17" r="2.400" ${D}/>`),
 mail:mk('mail','#6366f1','#06b6d4',`<rect x="5" y="9" width="38" height="30" rx="5"/><path d="M7 14l17 13 17-13" ${N}/>`),
 send:mk('send','#14b8a6','#3b82f6',`<path d="M42 6 6 20l14 6 6 14Z"/><path d="M20 26 42 6" ${N}/>`),
 book:mk('book','#f59e0b','#ef4444',`<path d="M6 10h13a5 5 0 0 1 5 5v25a4 4 0 0 0-4-4H6Zm36 0H29a5 5 0 0 0-5 5v25a4 4 0 0 1 4-4h14Z"/>`),
 link:mk('link','#06b6d4','#6366f1',`<path d="M20 28a8 8 0 0 0 11 0l7-7a8 8 0 0 0-11-11l-3 3M28 20a8 8 0 0 0-11 0l-7 7a8 8 0 0 0 11 11l3-3" ${N}/>`),
 dotg:mk('dotg','#4ade80','#16a34a',`<circle cx="24" cy="24" r="15" ${D}/>`),
 dotk:mk('dotk','#94a3b8','#64748b',`<circle cx="24" cy="24" r="15" ${D}/>`),
 smile:mk('smile','#fbbf24','#f97316',`<circle cx="24" cy="24" r="18"/><circle cx="18" cy="21" r="2.200" ${D}/><circle cx="30" cy="21" r="2.200" ${D}/><path d="M16 29c2 4 5 6 8 6s6-2 8-6" ${N}/>`),
 plus:mk('plus','#8b5cf6','#ec4899',`<path d="M24 10v28M10 24h28" ${N}/>`),
 sticker:mk('sticker','#f472b6','#8b5cf6',`<path d="M9 9h30v20L29 39H9Z"/><path d="M29 39V31a2 2 0 0 1 2-2h8" ${N}/>`)
});
const MAP={'🎮':'gamepad','🕹':'gamepad','🎙':'mic','👥':'friends','🤝':'friends','✔':'check','✅':'check','✓':'check','📁':'folder','📂':'folder','✕':'x','❌':'x','⚠':'warn','📺':'tv','💬':'chat','🖼':'image','🦋':'bfly','♪':'media','🎵':'media','🎧':'media','✏':'pencil','✏️':'pencil','📝':'pencil','⚙':'settings','⚙️':'settings','🎛':'settings','🩺':'settings','🗑':'trash','📷':'camera','📸':'camera','⭐':'star','★':'star','☆':'star','📅':'calendar','⏱':'clock','🕘':'clock','🕒':'clock','✨':'sparkle','✦':'sparkle','🆕':'sparkle','🎞':'film','🔒':'lock','🛠':'tools','🔄':'refresh','↺':'refresh','♻':'refresh','🔁':'refresh','🧩':'puzzle','🔇':'mute','🔊':'speaker','👋':'sparkle','📊':'stats','🔔':'bell','🟢':'dotg','⚫':'dotk','🏆':'trophy','📞':'phone','📚':'library','🔍':'search','🔎':'search','⛶':'full','⏻':'quit','⚡':'bolt','📰':'news','❤':'heart','❤️':'heart','♡':'heart0','🧑':'profile','👤':'profile','🙂':'profile','📋':'library','💾':'save','👁':'eye','🎯':'target','🚀':'rocket','🎨':'palette','✉':'mail','✉️':'mail','➤':'send','📖':'book','🔗':'link','🏷':'sticker','😊':'smile','＋':'plus'};
const keys=Object.keys(MAP).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
const RX=new RegExp('('+keys.join('|')+')️?','g'),SKIP='SCRIPT,STYLE,TEXTAREA,INPUT,SELECT,OPTION,TITLE,svg,[data-keep],.hmb,.hx,.hr p,.hstat,.hsb,.m,.av,.ei,[contenteditable=true]';
let uid=0;const icon=n=>{const u=++uid;return ICO[n].replace(/ig-([a-z0-9]+)/g,(m,a)=>`ig-${a}-i${u}`)};
window.icoInline=icon;
function conv(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{RX.lastIndex=0;if(!RX.test(n.nodeValue))return NodeFilter.FILTER_REJECT;const p=n.parentElement;return!p||p.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),L=[];let n;while(n=w.nextNode())L.push(n);
  for(const t of L){const s=t.nodeValue,f=document.createDocumentFragment();let i=0,m;RX.lastIndex=0;while(m=RX.exec(s)){if(m.index>i)f.append(s.slice(i,m.index));const e=document.createElement('i');e.className='ei';e.innerHTML=icon(MAP[m[1]]);f.append(e);i=m.index+m[0].length}if(i<s.length)f.append(s.slice(i));t.replaceWith(f)}}
let q=0;const todo=new Set();
const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'&&m.target.parentElement)todo.add(m.target.parentElement);else m.addedNodes.forEach(n=>todo.add(n.nodeType===1?n:n.parentElement))}
  if(!q)q=requestAnimationFrame(()=>{q=0;mo.disconnect();try{for(const n of todo)if(n&&n.isConnected)conv(n)}catch{}todo.clear();mo.observe(document.body,{childList:true,subtree:true,characterData:true})})});
conv(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true});
const st=document.createElement('style');st.textContent='.ei{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.22em;font-style:normal;line-height:1}.ei .ic{width:100%;height:100%;display:block}button .ei,.chip .ei{margin-right:.05em}';document.head.append(st);

})();
