// CPU-side checks of the pilot data, renderer lifecycle, ray picking and camera transforms.
// Use Run checks in the offline pilot for real browser drawing and frame timings.
import {buildSync} from 'esbuild';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const code=buildSync({stdin:{contents:"export * from './pilot/site';export * from './pilot/geometry';export * from './pilot/scene';export {Vector3} from 'three'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false,format:'cjs'});
const m={exports:{}};
new Function('module','exports','require',code.outputFiles[0].text)(m,m.exports,createRequire(import.meta.url));
const {places,models,searchPlaces,createScene,Vector3,blocks}=m.exports;
assert.equal(places.length,26);assert.equal(new Set(places.map(p=>p.id)).size,26);
for(const p of places){
 for(const [name,w,h] of [['map',1825,723],['air',1787,631]]){
   const [x,y]=p[name];assert(x>0&&x<w&&y>0&&y<h,p.id);
 }
}
assert.equal(searchPlaces('Dr OP Bhalla')[0].id,'T');
assert.equal(searchPlaces('block d').some(p=>p.id==='D'),true);
for(const b of models)for(const r of b.outlines){
 assert(r.length>=3);assert(r.every(([x,z])=>Number.isFinite(x+z)));
}
assert.equal(blocks.find(b=>b.id==='D').outlines.length,2);
assert.equal(blocks.find(b=>b.id==='G2').outlines[0].length,48);
const empty=()=>{};
const listeners=new Map();
const canvas={style:{},dataset:{},setAttribute:empty,remove:empty,setPointerCapture:empty,releasePointerCapture:empty,
 getBoundingClientRect:()=>({left:0,top:0,width:canvas.clientWidth,height:canvas.clientHeight}),
 addEventListener(k,fn){if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(fn)},
 removeEventListener(k,fn){listeners.get(k)?.delete(fn)}};
function pointer(type,x,y){
 const e={isPrimary:true,pointerType:'mouse',pointerId:1,button:0,clientX:x,clientY:y,pageX:x,pageY:y,preventDefault:empty};
 for(const fn of listeners.get(type)||[])fn(e);
}
globalThis.document={addEventListener:empty,removeEventListener:empty};
globalThis.window={devicePixelRatio:1};
let frame,cam,scene,picked,resize;
globalThis.requestAnimationFrame=f=>{frame=f;return 1};
globalThis.cancelAnimationFrame=empty;
globalThis.ResizeObserver=class{constructor(f){resize=f}observe(){}disconnect(){}};
const renderer={domElement:canvas,shadowMap:{},setSize:empty,setPixelRatio:empty,dispose:empty,
 render(s,c){scene=s;cam=c;s.updateMatrixWorld(true);c.updateMatrixWorld(true)}};
const host={prepend:empty,querySelectorAll:()=>[],clientWidth:790,clientHeight:510};
const start=performance.now();
const twin=createScene(host,key=>picked=key,empty,renderer);
const paint=()=>frame(performance.now());
paint();
let instances=0,triangles=0,meshes=0;
scene.traverse(obj=>{if(obj.isMesh){
 const g=obj.geometry;assert(g.attributes.position.array.every(Number.isFinite));
 meshes++;instances+=obj.isInstancedMesh?obj.count:0;triangles+=(g.index?.count||g.attributes.position.count)/3*(obj.count||1);
}});
console.log({modelSetupMs:Math.round(performance.now()-start),meshes,triangles,instances});
const visits=[];
for(const [device,w,h] of [[390,360,362],[768,726,430],[1440,790,550]]){
 canvas.clientWidth=host.clientWidth=w;canvas.clientHeight=host.clientHeight=h;resize();twin.lookAt(false);paint();
 for(const b of blocks){
   const p=places.find(a=>a.id===b.id);
   const centre=new Vector3(p.air[0],b.h,p.air[1]).project(cam);
   assert(Math.abs(centre.x)<1&&Math.abs(centre.y)<1,'Offscreen '+b.id+' '+device);
 }
 twin.lookAt(false,true);paint();assert(cam.isOrthographicCamera);
 for(const b of blocks){
   const p=places.find(a=>a.id===b.id);
   // Intersect the roof surface, avoiding holes, labels and courtyards.
   const roof=scene.children.find(o=>o.userData.code===b.id);
   const a=roof.geometry.attributes.position;
   let i=0;
   while(i<a.count&&!(a.getY(i)>b.h-.01&&a.getY(i+1)>b.h-.01&&a.getY(i+2)>b.h-.01))i+=3;
   assert(i<a.count,b.id);
   const v=new Vector3();
   for(let j=0;j<3;j++)v.add(new Vector3().fromBufferAttribute(a,i+j));
   v.divideScalar(3).project(cam);
   const x=(v.x+1)*w/2,y=(1-v.y)*h/2;
   picked=null;pointer('pointerdown',x,y);pointer('pointerup',x,y);
   assert.equal(picked,b.id,'Raycast on '+b.id+' for '+device);
   twin.mark(p);paint();visits.push(b.id);
 }
 twin.lookAt(true);paint();assert(cam.isPerspectiveCamera);
 const initial=cam.position.clone();twin.rotate(.6);paint();assert(initial.distanceTo(cam.position)>10);
 const before=cam.position.clone();twin.zoom(.8);paint();assert(before.distanceTo(cam.position)>10);
 for(const i of [0,1,2]){twin.walk(i,.1,false);paint();const pos=cam.position.clone();twin.walk(i,.9,false);paint();assert(pos.distanceTo(cam.position)>20)}
 twin.lookAt(false);paint();
 console.log(device,'fit, all roof picks, focus, rotation, zoom, overhead, walks and reset passed');
}
twin.dispose();
assert([...listeners.values()].every(s=>s.size===0));
const assets=fs.readdirSync('dist/assets');
for(const name of ['layout','aerial']){
  const built=assets.find(f=>f.startsWith(name+'-')&&f.endsWith('.png'));
  assert(built&&fs.readFileSync('dist/assets/'+built).equals(fs.readFileSync('pilot/references/'+name+'.png')));
}
if(fs.existsSync('.recovery/CampusConnect-Stage4.html')){
const html=fs.readFileSync('.recovery/CampusConnect-Stage4.html','utf8');
const bytes=Array.from(html.matchAll(/data:image\/png;base64,([A-Za-z0-9+/=]{100000,})/g),m=>Buffer.from(m[1],'base64'));
for(const [i,name] of ['aerial','layout'].entries())assert(bytes[i].equals(fs.readFileSync('pilot/references/'+name+'.png')));
}
console.log('Verified both image files, 26 features, '+visits.length+' selections and listener cleanup');
