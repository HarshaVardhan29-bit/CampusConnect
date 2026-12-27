import esbuild from 'esbuild';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
function bundle(source) {
 const output=esbuild.buildSync({stdin:{contents:source,resolveDir:process.cwd(),loader:'tsx'},bundle:true,platform:'node',external:['react','react-dom','react-router-dom'],write:false,format:'cjs',jsx:'automatic',loader:{'.css':'empty'},define:{'import.meta.env.DEV':'false'}});
 const mod={exports:{}};
 new Function('module','exports','require',output.outputFiles[0].text)(mod,mod.exports,require);
 return mod.exports;
}

import assert from 'node:assert/strict';
import fs from 'node:fs';
import postcss from 'postcss';

// Exercise the real scene, orbit controls, transforms and ray picking without a GPU.
// Only the WebGL drawing surface and the render scheduler are test doubles.
const {createScene,buildings,Vector3,simulator}=bundle("export * from './src/campus/scene';export * from './src/campus/catalog';export * from './src/campus/indoor';export {Vector3} from 'three'");
const cssFile=fs.readdirSync('dist/assets').filter(f=>f.endsWith('.css')).sort((a,b)=>fs.statSync('dist/assets/'+b).size-fs.statSync('dist/assets/'+a).size)[0];
const allCss=fs.readdirSync('dist/assets').filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync('dist/assets/'+f,'utf8')).join('\n');
const css=postcss.parse(allCss);
const cssAt=(width,selector,key)=>{
  let result;
  css.walkRules(rule=>{
    if(!rule.selectors.includes(selector))return;
    const media=rule.parent.params || '';
    const min=Number(media.match(/min-width:\s*(\d+)/)?.[1] || 0);
    const max=Number(media.match(/max-width:\s*(\d+)/)?.[1] || Infinity);
    if(width>=min&&width<=max) rule.walkDecls(key,d=>{result=d.value;});
  });
  return result;
};
const noOp=()=>{};
const listeners=new Map();
const canvas = {
  style:{},setAttribute:noOp,remove:noOp,setPointerCapture:noOp,releasePointerCapture:noOp,
  getBoundingClientRect:()=>({left:0,top:0,width:canvas.clientWidth,height:canvas.clientHeight}),
  addEventListener(k,fn){if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(fn)},
  removeEventListener(k,fn){listeners.get(k)?.delete(fn)},
};
function pointer(type,x,y) {
  const e={isPrimary:true,pointerType:'mouse',pointerId:1,clientX:x,clientY:y,pageX:x,pageY:y,button:0,preventDefault:noOp};
  for(const fn of listeners.get(type)||[])fn(e);
}
globalThis.document={addEventListener:noOp,removeEventListener:noOp};
let resize, nextFrame, picked;
globalThis.ResizeObserver=class { constructor(fn){resize=fn;} observe(){} disconnect(){} };
globalThis.requestAnimationFrame=fn=>{nextFrame=fn;return 1;};
globalThis.cancelAnimationFrame=noOp;
let scene,cam;
const renderer={
 domElement:canvas,shadowMap:{},setPixelRatio:noOp,setSize:noOp,dispose:noOp,
 render(s,c){scene=s;cam=c;s.updateMatrixWorld(true);c.updateMatrixWorld(true);}
};
globalThis.window={devicePixelRatio:1};
const host={appendChild:noOp};
const twin=createScene(host,id=>{picked=id},noOp,renderer);
for (const [viewport,width,height] of [[390,358,340],[768,720,490],[1440,715,540]]) {
  const desktop=viewport>=1024;
  assert.equal(cssAt(viewport,'.campus .split','grid-template-columns'),desktop?'minmax(0,1fr) minmax(298px,33%)':'minmax(0,1fr)');
  assert.equal(cssAt(viewport,'.lg\\:flex','display'),desktop?'flex':undefined);
  assert.equal(cssAt(viewport,'.lg\\:pl-72','padding-left'),desktop?'18rem':undefined);
  assert.equal(cssAt(viewport,'.mt-16','margin-top'),'4rem');
  assert.equal(cssAt(viewport,'.h-16','height'),'4rem');
  host.clientWidth=canvas.clientWidth=width;
  host.clientHeight=canvas.clientHeight=height;
  resize();twin.reset();nextFrame();
  for(const b of buildings){
    const point=new Vector3(b.x-370,b.floors*15,b.z-246).project(cam);
    assert(Math.abs(point.x)<1&&Math.abs(point.y)<1,b.code+' outside view');
    const x=(point.x+1)*width/2, y=(1-point.y)*height/2;
    picked=undefined;pointer('pointerdown',x,y);pointer('pointerup',x,y);
    assert.equal(picked,b.code,'Pick '+b.code+' at '+width);
    twin.mark(b,b.floors-1);nextFrame();
    const highlight=scene.children.find(item=>item.renderOrder===5);
    assert.equal(highlight.position.y,8+(b.floors-1)*15);
  }
  const initial=cam.position.clone();
  pointer('pointerdown',80,100);pointer('pointermove',150,130);pointer('pointerup',150,130);
  nextFrame();assert(cam.position.distanceTo(initial)>1,'Orbit failed');
  twin.reset();nextFrame();assert(cam.position.distanceTo(initial)<.01);
  twin.zoom(.8);nextFrame();assert(cam.position.length()<initial.length());
  twin.focus();nextFrame();assert(cam.position.length()<initial.length());
  twin.overhead();nextFrame();assert(cam.position.y>cam.position.z*5);
  console.log(viewport+'px CSS rules, 6 picks, floor markers, orbit, zoom, focus, overhead and reset passed');
}
twin.dispose();
let tick,cleared=false,selection=0;
window.setInterval=fn=>{tick=fn;return 7};
window.clearInterval=id=>{assert.equal(id,7);cleared=true;};
const stop=simulator.subscribe([0,1,2],0,n=>{selection=n});
tick();assert.equal(selection,1);tick();assert.equal(selection,2);assert(cleared);stop();
console.log('Simulated position advances, stops at destination and cleans up');
