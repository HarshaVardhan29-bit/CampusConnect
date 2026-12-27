import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {places,type Place,type Pt} from './site';
import {blocks,tours} from './geometry';
import {buildCampus} from './model';
export type CampusScene=ReturnType<typeof createScene>;
// Stage 4C extends the existing event-driven renderer and OrbitControls lifecycle.
export function createScene(host:HTMLDivElement,select:(key:string)=>void,lost:()=>void,
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})){
  const canvas=renderer.domElement,world=new T.Scene();
  const eye=new T.PerspectiveCamera(36,1,.6,8500);
  const top=new T.OrthographicCamera(-1,1,1,-1,.5,8500);
  let camera:T.PerspectiveCamera|T.OrthographicCamera=eye;
  canvas.setAttribute('aria-label','MRU 3D campus. Drag to rotate, right drag or use two fingers to pan. Use the place list for keyboard selection.');
  world.background=new T.Color(0xdce6e9);
  const sun=new T.DirectionalLight(0xfff2df,2.16);
  sun.position.set(360,1010,890);sun.target.position.set(843,0,317);sun.castShadow=true;
  const mobile=host.clientWidth<650;
  const res=mobile?1024:2048;
  sun.shadow.mapSize.set(res,res);
  Object.assign(sun.shadow.camera,{left:-1090,right:1090,top:910,bottom:-910,near:20,far:2600});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.55;sun.shadow.bias=-.00012;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  world.add(sun,sun.target,new T.HemisphereLight(0xf7fcff,0xe2dccf,1.62));
  const selectable=buildCampus(world);
  const marker=new T.Group();world.add(marker);
  const outlineMat=new T.LineBasicMaterial({color:0x043cd3,depthTest:false,transparent:true});
  let key='',frame=0,expired=false,walkIndex=-1,playing=false,tick=0,travel=0;
  let position=new T.Vector3(842,0,307);
  const ray=new T.Raycaster();
  host.prepend(canvas);
  function controlsFor(cam:typeof camera){
    const c=new OrbitControls(cam,canvas);
    c.enablePan=true;c.screenSpacePanning=false;c.enableRotate=cam!==top;
    c.minDistance=55;c.maxDistance=6400;c.minPolarAngle=.025;c.maxPolarAngle=Math.PI*.473;
    c.minZoom=.85;c.maxZoom=18;c.zoomSpeed=.86;
    c.addEventListener('change',render);
    return c;
  }
  let controls=controlsFor(camera);
  function switchTo(cam:typeof camera){
    if(camera===cam)return;
    controls.dispose();camera=cam;controls=controlsFor(camera);
  }
  const labels=[...host.querySelectorAll<HTMLElement>('[data-label]')].map(node=>{
    const p=places.find(f=>f.id===node.dataset.label)!;
    return {node,p,point:new T.Vector3(p.air[0],(blocks.find(b=>b.id===p.id)?.h||2)+12,p.air[1])};
  });
  function reposition(){
    const used:Pt[]=[],v=new T.Vector3();
    const w=host.clientWidth,h=host.clientHeight;
    for(const {node,point} of [...labels].sort((a,b)=>Number(b.p.id===key)-Number(a.p.id===key))){
      v.copy(point).project(camera);
      const x=(1+v.x)*w/2,y=(1-v.y)*h/2;
      const visible=walkIndex<0 && v.z<1 && v.z>-1 && x>24 && x<w-24 && y>18 && y<h-18 &&
        !used.some(([a,b])=>Math.abs(a-x)<55 && Math.abs(b-y)<36);
      node.hidden=!visible;
      if(visible){node.style.left=x+'px';node.style.top=y+'px';used.push([x,y]);}
    }
  }
  function render(){
    if(frame||expired)return;
    frame=requestAnimationFrame(now=>{
      frame=0;
      if(playing && walkIndex>=0){
        travel=Math.min(1,travel+Math.min(100,now-tick)/26000);tick=now;pose();
        if(travel>=1)playing=false;
      }
      if(walkIndex<0){
        const old=controls.target.clone();
        controls.target.clamp(new T.Vector3(0,0,0),new T.Vector3(1750,0,640));
        camera.position.add(controls.target).sub(old);
      }
      renderer.render(world,camera);reposition();
      if(playing)render();
    });
  }
  function stop(){
    playing=false;walkIndex=-1;controls.enabled=true;
    eye.fov=36;eye.updateProjectionMatrix();
  }
  function lookAt(focus:boolean,overhead=false){
    stop();switchTo(overhead?top:eye);
    const target=focus?position:new T.Vector3(844,0,307);
    const aspect=host.clientWidth/Math.max(host.clientHeight,1);
    const span=focus?Math.max(365,350/aspect):Math.max(850,1910/aspect);
    if(camera===top){
      top.zoom=focus?Math.max(850,1910/aspect)/span:1;
      top.position.copy(target).add(new T.Vector3(0,1800,.5));top.updateProjectionMatrix();
    }else{
      eye.position.copy(target).addScaledVector(new T.Vector3(focus?.53:.08,.96,focus?.89:.69).normalize(),span*1.63);
    }
    controls.target.copy(target);controls.update();render();
  }
  function mark(p:Place){
    key=p.id;
    const b=blocks.find(q=>q.id===key);
    position.set(p.air[0],b?b.h*.46:0,p.air[1]);
    for(const item of [...marker.children]){(item as T.Line).geometry.dispose();marker.remove(item)}
    const base=b?.outlines[0]||Array.from({length:32},(_,i):Pt=>[position.x+16*Math.cos(i*Math.PI/16),position.z+16*Math.sin(i*Math.PI/16)]);
    for(const y of b?[.8,b.h+2]:[2]){
      const path=new T.BufferGeometry().setFromPoints(base.map(([x,z])=>new T.Vector3(x,y,z)));
      const edge=new T.LineLoop(path,outlineMat);edge.renderOrder=12;marker.add(edge);
    }
    render();
  }
  const paths=tours.map(t=>new T.CatmullRomCurve3(t.path.map(([x,z])=>new T.Vector3(x,4.8,z))));
  function pose(){
    const path=paths[walkIndex];
    eye.position.copy(path.getPointAt(travel));
    const aim=path.getTangentAt(travel);aim.y=.075;
    eye.lookAt(eye.position.clone().add(aim));
  }
  function walk(i:number,t:number,run:boolean){
    switchTo(eye);controls.enabled=false;walkIndex=i;playing=run;travel=t;tick=performance.now();
    eye.fov=65;eye.updateProjectionMatrix();pose();render();
  }
  let start:T.Vector2|undefined;
  function down(e:PointerEvent){start=e.isPrimary?new T.Vector2(e.clientX,e.clientY):undefined}
  function up(e:PointerEvent){
    const initial=start;start=undefined;
    if(walkIndex>=0||!initial||initial.distanceTo(new T.Vector2(e.clientX,e.clientY))>6)return;
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera);
    const hit=ray.intersectObjects(selectable,false)[0];
    if(hit)select(hit.object.userData.code);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    const first=canvas.dataset.sized!=='yes';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<640?1.45:1.65));
    renderer.setSize(w,h);canvas.dataset.sized='yes';
    eye.aspect=w/h;eye.updateProjectionMatrix();
    const span=Math.max(850,1910/eye.aspect);
    Object.assign(top,{left:-span*eye.aspect/2,right:span*eye.aspect/2,top:span/2,bottom:-span/2});top.updateProjectionMatrix();
    if(first)lookAt(false);else render();
  }
  const observer=new ResizeObserver(resize);observer.observe(host);
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);canvas.addEventListener('webglcontextlost',lost);
  resize();
  return {mark,lookAt,walk,progress:()=>travel,
    zoom(factor:number){
      if(camera===top){top.zoom=T.MathUtils.clamp(top.zoom/factor,.85,18);top.updateProjectionMatrix()}
      else eye.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
      controls.update();render();
    },
    rotate(angle:number){
      if(camera===top)lookAt(false);
      eye.position.sub(controls.target).applyAxisAngle(new T.Vector3(0,1,0),angle).add(controls.target);
      controls.update();render();
    },
    dispose(){
      expired=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();
      canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('webglcontextlost',lost);
      const mats=new Set<T.Material>([outlineMat]);
      world.traverse(o=>{
        if(o instanceof T.Mesh||o instanceof T.Line){
          o.geometry.dispose();for(const m of [o.material].flat())mats.add(m);
          if(o instanceof T.InstancedMesh)o.dispose();
        }
      });
      mats.forEach(m=>m.dispose());sun.shadow.dispose();renderer.dispose();canvas.remove();
    }
  };
}
