// ibis — jeu d'icônes originales (SVG, contour dégradé + cœur clair), à la place des emoji. Chargé AVANT widgets.js.
(()=>{
const mk=(n,c1,c2,b)=>`<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="ig-${n}" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="44" y2="44"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><g fill="#fff" fill-opacity=".92" stroke="url(#ig-${n})" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">${b.replace(/@/g,`url(#ig-${n})`)}</g></svg>`;
const N='fill="none"',D='fill="@" stroke="none"';
window.ICO={
 home:mk('home','#8b5cf6','#4f46e5',`<path d="M7 23.5 24 8l17 15.5V38a3.5 3.5 0 0 1-3.5 3.5h-27A3.5 3.5 0 0 1 7 38Z"/><path d="M19.5 41.5V30h9v11.5" ${N}/>`),
 library:mk('library','#14b8a6','#0ea5e9',`<rect x="7" y="14" width="9" height="26" rx="3"/><rect x="19.5" y="8" width="9" height="32" rx="3"/><rect x="32" y="14" width="9" height="26" rx="3" transform="rotate(-10 36.5 27)"/>`),
 stats:mk('stats','#f59e0b','#f97316',`<rect x="7" y="26" width="9" height="14" rx="3"/><rect x="19.5" y="12" width="9" height="28" rx="3"/><rect x="32" y="19" width="9" height="21" rx="3"/>`),
 profile:mk('profile','#ec4899','#f43f5e',`<circle cx="24" cy="24" r="17"/><circle cx="18" cy="21" r="2" ${D}/><circle cx="30" cy="21" r="2" ${D}/><path d="M16.5 28.5c2 3.2 4.5 4.5 7.5 4.5s5.5-1.3 7.5-4.5" ${N}/>`),
 friends:mk('friends','#3b82f6','#6366f1',`<circle cx="18" cy="16" r="7"/><path d="M5.5 40c0-7.5 5.5-11.5 12.5-11.5S30.5 32.500 30.500 40Z"/><path d="M31 10.500a6.500 6.500 0 0 1 0 12.500M34 29c5.500.800 8.500 4.500 8.500 11H35" ${N}/>`),
 vocal:mk('vocal','#ef4444','#f97316',`<rect x="17" y="5" width="14" height="25" rx="7"/><path d="M10.500 23c0 8 6 13.500 13.500 13.500S37.500 31 37.500 23" ${N}/><path d="M24 37v6M18 43h12" ${N}/>`),
 settings:mk('settings','#22c55e','#06b6d4',[0,45,90,135].map(a=>`<rect x="20.500" y="4" width="7" height="40" rx="3" transform="rotate(${a} 24 24)"/>`).join('')+`<circle cx="24" cy="24" r="12.500"/><circle cx="24" cy="24" r="4.800" ${N}/>`),
 bell:mk('bell','#facc15','#f59e0b',`<path d="M11 35V23a13 13 0 0 1 26 0v12l3.500 3.500h-33Z"/><path d="M20 43a4.500 4.500 0 0 0 8 0" ${N}/>`),
 lock:mk('lock','#8b5cf6','#d946ef',`<rect x="8" y="21" width="32" height="21" rx="5.500"/><path d="M15 21v-6a9 9 0 0 1 18 0v6" ${N}/><circle cx="24" cy="31" r="2.600" ${D}/>`),
 full:mk('full','#0ea5e9','#2dd4bf',`<path d="M8 18V9h9M31 9h9v9M40 30v9h-9M17 39H8v-9" ${N}/>`),
 min:mk('min','#94a3b8','#64748b',`<path d="M10 36h28" ${N}/>`),
 quit:mk('quit','#fb7185','#ef4444',`<path d="M15.500 11.500a16 16 0 1 0 17 0" ${N}/><path d="M24 5v18" ${N}/>`),
 gamepad:mk('gamepad','#06b6d4','#2563eb',`<path d="M14 14h20a9 9 0 0 1 8.800 7.200l1.900 9.300a5.200 5.200 0 0 1-9 4.300L32 31H16l-3.700 3.800a5.200 5.200 0 0 1-9-4.300l1.900-9.300A9 9 0 0 1 14 14Z"/><path d="M15 21v6M12 24h6" ${N}/><circle cx="33" cy="22.500" r="1.800" ${D}/><circle cx="36.500" cy="26" r="1.800" ${D}/>`),
 camera:mk('camera','#f43f5e','#ec4899',`<path d="M8 16h8l3-5h10l3 5h8a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3Z"/><circle cx="24" cy="27.500" r="7" ${N}/>`),
 trophy:mk('trophy','#fbbf24','#f97316',`<path d="M15 7h18v13a9 9 0 0 1-18 0Z"/><path d="M15 11H8c0 7 3 10 7 10M33 11h7c0 7-3 10-7 10M24 29v8M16 42h16" ${N}/>`),
 media:mk('media','#ec4899','#8b5cf6',`<path d="M19 34V11l19-4v23" ${N}/><circle cx="13.500" cy="35" r="6"/><circle cx="32.500" cy="31" r="6"/>`),
 menu:mk('menu','#6366f1','#a855f7',[8,24,40].flatMap(y=>[8,24,40].map(x=>`<circle cx="${x}" cy="${y}" r="3.600"/>`)).join('')),
 switch:mk('switch','#ef4444','#3b82f6',`<rect x="5" y="7" width="15" height="34" rx="6.500"/><rect x="28" y="7" width="15" height="34" rx="6.500"/><circle cx="12.500" cy="17" r="2.600" ${D}/><circle cx="35.500" cy="31" r="2.600" ${D}/>`),
 wiiu:mk('wiiu','#06b6d4','#3b82f6',`<rect x="4" y="11" width="40" height="26" rx="9"/><rect x="14.500" y="16.500" width="19" height="15" rx="3.500" ${N}/>`),
 classic:mk('classic','#a855f7','#ec4899',`<rect x="7" y="8" width="34" height="9" rx="3.500"/><rect x="7" y="19.500" width="34" height="9" rx="3.500"/><rect x="7" y="31" width="34" height="9" rx="3.500"/>`)
};
})();
