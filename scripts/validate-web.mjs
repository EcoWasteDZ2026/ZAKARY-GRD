import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('web-app/index.html','utf8');
const manifest=JSON.parse(fs.readFileSync('web-app/manifest.webmanifest','utf8'));
const sw=fs.readFileSync('web-app/sw.js','utf8');
const checks=[
 ['HTML document',html.startsWith('<!doctype html>') && html.includes('</html>')],
 ['portrait app manifest',manifest.orientation==='portrait' && manifest.display==='standalone'],
 ['Arabic/French/English language choices',html.includes('English') && html.includes('Français') && html.includes('العربية')],
 ['persistent language preference',html.includes('zakaryLanguage') && html.includes('localStorage.setItem')],
 ['offline service worker',sw.includes('addEventListener') && sw.includes('caches.open')],
 ['original waste data key retained',html.includes('zakaryDemo')],
 ['app branding/location',html.includes('ZAKARY') && html.includes('CHELGHOUM EL AID')],
];
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.trim());
for(let i=0;i<scripts.length;i++){try{new vm.Script(scripts[i],{filename:'inline-script-'+i});checks.push(['inline script '+i+' syntax',true]);}catch(e){checks.push(['inline script '+i+' syntax: '+e.message,false]);}}
for(const [name,ok] of checks)console.log((ok?'PASS ':'FAIL ')+name);
if(checks.some(([,ok])=>!ok))process.exit(1);
