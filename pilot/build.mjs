// Run from the existing project root. Only the pilot bundle swaps these three entry components.
import fs from 'node:fs';
import path from 'node:path';
import {build} from 'esbuild';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(f,'utf8');
const override={'./pages/student/StudentDashboardPage':'Student','./pages/campus/ExploreCampus':'Campus','./pages/campus/DigitalTwin':'Campus'};
const wired=new Set();
const plugin={name:'mru-preview',setup(ctx){
 ctx.onResolve({filter:/^\.\/pages\//},args=>{
   if(path.resolve(args.importer)===path.resolve('src/App.tsx')&&override[args.path]){
     wired.add(args.path);return {path:path.resolve('pilot',override[args.path]+'.tsx')};
   }
 });
}};
const bundle=await build({stdin:{contents:"import ReactDOM from 'react-dom/client';import App from './src/App';ReactDOM.createRoot(document.getElementById('root')).render(<App/>);",loader:'tsx',resolveDir:process.cwd()},bundle:true,write:false,format:'iife',minify:true,plugins:[plugin],
 loader:{'.css':'empty'},jsx:'automatic',define:{'import.meta.env.DEV':'false','process.env.NODE_ENV':'"production"',sessionStorage:'window.pilotStorage'}});
assert.equal(wired.size,3);
const app=bundle.outputFiles[0].text;
const css=read('dist/assets/'+fs.readdirSync('dist/assets').find(f=>f.startsWith('index-')&&f.endsWith('.css')))+'\n'+read('pilot/pilot.css');
const routes=[...read('src/App.tsx').matchAll(/<Route path="([^"]+)"/g)].map(m=>m[1]).filter(p=>p!=='*');
assert.equal(routes.length,29);
const image=n=>'data:image/png;base64,'+fs.readFileSync('pilot/references/'+n+'.png').toString('base64');
const runner=read('pilot/browser.js');
const script=`(()=>{const q=new URLSearchParams(location.search);const paths=${JSON.stringify(routes)};
const testWidth=Number(q.get('testWidth'));
${runner}
if(q.has('verify')&&!testWidth){reportPage();return}
const buffer=new Map();
window.pilotStorage={getItem:k=>buffer.get(k)??null,setItem:(k,v)=>buffer.set(k,v)};
if(!testWidth){try{window.pilotStorage=window.sessionStorage}catch{}}
if(!location.hash)location.hash='#/student/dashboard';
if(testWidth)startTests();
window.mrReference=${JSON.stringify({air:image('aerial'),map:image('layout')})};
${app}
})();`;
assert(!/<\/script/i.test(script));
new vm.Script(script);
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; img-src data: blob:; font-src 'none'; media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>CampusConnect | MRU · Stage 4</title><style>${css}</style></head>
<body><div id="root"></div><script>${script}</script></body></html>`;
fs.mkdirSync('.recovery',{recursive:true});
const name='.recovery/CampusConnect-Stage4.html';
fs.writeFileSync(name,html);
const result=read(name);assert.equal(result,html);
assert.equal([...result.matchAll(/data:image\/png;base64,([A-Za-z0-9+/=]{100000,})/g)].length,2);
assert(!/<(?:link|script|iframe|img)[^>]*(?:src|href)="https?:/i.test(result));
console.log('Offline pilot verified',fs.statSync(name).size,'bytes',wired.size,'overrides',routes.length,'routes');
