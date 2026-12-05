// Usage (dans le dossier du projet) : node install-widgets.js
// Ajoute widgets.css et widgets.js dans renderer/index.html (sans doublon).
const fs=require('fs'),p='renderer/index.html';let h=fs.readFileSync(p,'utf8'),n=0;
if(!h.includes('widgets.css')){h=h.replace(/<link rel="stylesheet" href="style\.css">/,m=>m+'<link rel="stylesheet" href="widgets.css">');n++}
if(!h.includes('widgets.js')){h=h.replace(/<script src="app\.js"><\/script>/,m=>m+'<script src="widgets.js"></script>');n++}
fs.writeFileSync(p,h);console.log(n?'index.html mis à jour ('+n+' ajout(s))':'Déjà installé');
if(!/widgets\.js/.test(h)||!/widgets\.css/.test(h))console.log('⚠ Ajoute à la main : <link rel="stylesheet" href="widgets.css"> dans <head> et <script src="widgets.js"></script> après app.js');
