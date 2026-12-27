// Make an isolated, local browser fixture. No web service, user data or backend required.
// Build first, then open the generated index in a browser. All test state lives in its frames.
import { buildSync } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('.recovery','browser-checks');
fs.mkdirSync(dir,{recursive:true});
const js = buildSync({ stdin:{contents:"import ReactDOM from 'react-dom/client';import App from './src/App';ReactDOM.createRoot(document.getElementById('root')).render(<App/>);",loader:'tsx',resolveDir:process.cwd()},bundle:true,write:false,minify:true,format:'iife',
  loader:{'.css':'empty'},define:{'import.meta.env.DEV':'false','process.env.NODE_ENV':'"production"',
    sessionStorage:'window.fixtureStorage'} }).outputFiles[0].text;
const css=fs.readFileSync('dist/assets/'+fs.readdirSync('dist/assets').find(f=>f.startsWith('index-')&&f.endsWith('.css')),'utf8');
const paths=[...fs.readFileSync('src/App.tsx','utf8').matchAll(/<Route path="([^"]+)"/g)].map(m=>m[1]).filter(p=>p!=='*');
fs.writeFileSync(path.join(dir,'app.js'),js);
fs.writeFileSync(path.join(dir,'app.css'),css);
const test=fs.readFileSync('tests/flows.js','utf8');
fs.writeFileSync(path.join(dir,'frame.html'),`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="app.css">
  <body class="bg-surface font-body-md text-on-surface"><div id="root"></div>
  <script>const paths=${JSON.stringify(paths)};${test}</script><script src="app.js"></script></body>`);
// The standard suite uses local companion files. The portable version embeds
// the same code and styles and reloads itself at each requested width.
const runner=fs.readFileSync('tests/runner.html','utf8').replace('__COUNT__',String(paths.length));
fs.writeFileSync(path.join(dir,'index.html'),runner.replace('__START__',"runChecks('frame.html');"));
const embedded=`if(window.parent!==window && new URLSearchParams(location.search).has('width')){
  document.getElementById('theme').textContent=${JSON.stringify(css)};
  document.body.className='bg-surface font-body-md text-on-surface';
  document.body.innerHTML='<div id="root"></div>';
  const paths=${JSON.stringify(paths)};
  ${test}
  ${js}
}else{runChecks('');}`;
if(/<\/script/i.test(embedded))throw Error('Unsafe script end in offline bundle');
fs.writeFileSync(path.join(dir,'CampusConnect-Browser-Checks.html'),runner.replace('__START__',()=>embedded));
console.log('Browser tests ready',path.join(dir,'index.html'));
