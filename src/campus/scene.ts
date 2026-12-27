import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildings, type Building } from './catalog';

export type CampusScene = ReturnType<typeof createScene>;
export function createScene(
  host: HTMLDivElement, select: (code: string) => void, lost: () => void,
  renderer = new T.WebGLRenderer({ antialias: true, alpha: false }),
) {
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label','3D campus. Drag to orbit, scroll to zoom or select a building below.');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.appendChild(canvas);
  const scene = new T.Scene();
  scene.background = new T.Color(0x102139);
  const camera = new T.PerspectiveCamera(36, 1, 1, 4500);
  const controls = new OrbitControls(camera, canvas);
  controls.minDistance = 115;
  controls.maxDistance = 3000;
  controls.minPolarAngle = 0.05;
  controls.maxPolarAngle = Math.PI * .475;
  controls.enablePan = false;
  controls.zoomSpeed = .8;
  const sunlight = new T.DirectionalLight(0xfff8e8,2.3);
  sunlight.position.set(-340,680,380);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(1536,1536);
  Object.assign(sunlight.shadow.camera,{left:-500,right:500,bottom:-500,top:500,near:10,far:1450});
  sunlight.shadow.normalBias = .35;
  scene.add(sunlight, new T.HemisphereLight(0xe5f5ff,0xb1d5ff,1.65));
  const grid = new T.GridHelper(2600,104,0x23435c,0x18354d);
  grid.position.y = -13;
  scene.add(grid);
  const cube = new T.BoxGeometry();
  const crown = new T.IcosahedronGeometry(1,0);
  const paint = new T.MeshStandardMaterial({roughness:.78,flatShading:true});
  const transform = new T.Object3D();
  type Part = [number,number,number,number,number,number,number];
  const land: Part[] = [], leaves: Part[] = [];
  const pickable: T.Object3D[] = [];
  function draw(parts: Part[], geometry: T.BufferGeometry, code?: string) {
    const mesh = new T.InstancedMesh(geometry, paint, parts.length);
    parts.forEach(([x,y,z,w,h,d,color],i) => {
      transform.position.set(x-370,y,z-246);
      transform.scale.set(w,h,d);
      transform.updateMatrix();
      mesh.setMatrixAt(i,transform.matrix);
      mesh.setColorAt(i,new T.Color(color));
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if(code) { mesh.userData.code = code; pickable.push(mesh); }
    scene.add(mesh);
  }
  land.push([370,-6,246,730,11,476,0x2e485f],[370,-1,246,728,2,474,0x5c957f]);
  // Paths, zebra crossings and tree-lined boulevards.
  for(const z of [30,259,462]) {
    land.push([370,.1,z,728,.25,36,0xaec5c5],[370,.3,z,728,.4,23,0x43566c]);
    for(let x=20;x<730;x+=22) land.push([x,.56,z,10,.15,1,0xf0f3df]);
  }
  for(const x of [27,254,482,711]) {
    land.push([x,.7,246,31,.32,470,0x94b1af],[x,.96,246,20,.38,470,0x415266]);
    for(let z=24;z<475;z+=20) land.push([x,1.24,z,1,.2,9,0xe4edee]);
    for(const z of [238,280])for(let k=-3;k<=3;k++) land.push([x+k*2.8,1.32,z,1.5,.2,7,0xfbfcfa]);
  }
  for(const b of buildings) {
    const { x,z,width:w,depth:d,code } = b;
    const sections: Part[] = [];
    land.push([x,.55,z,w+20,1.1,d+20,0xcbd4ce],
      [x,.5,(259+z)/2,16,.8,Math.abs(259-z)-30,0xc7cbbe]);
    for(let i=0;i<14;i++) {
      const tx=x+(i%2?1:-1)*(w/2+17), tz=z-62+Math.floor(i/2)*20;
      const size=6+((i*7+x)%4);
      land.push([tx,6,tz,2,12,2,0x675446]);
      leaves.push([tx,12,tz,size,size+3,size,[0x237b69,0x298e71,0x4eaa79][i%3]]);
    }
    for(let f=0; f<b.floors; f++) {
      const base=1+f*15;
      sections.push([x,base+7,z,w-4,14,d-4,0x457795],[x,base+14,z,w,2,d,0xc5dfeb],
        [x,base+2,z,w,3,d,0xe4ebe9]);
      for(const sign of [-1,1]) {
        for(let i=0;i<=10;i++) sections.push([x+(w-4)*(i/10-.5),base+8,z+sign*(d/2-1),2,11,2,0xa8cbd9]);
        for(let i=0;i<=6;i++) sections.push([x+sign*(w/2-1),base+8,z+(d-4)*(i/6-.5),2,11,2,0xb1ccdc]);
      }
    }
    const top=b.floors*15+1;
    sections.push([x,top+.5,z,w-6,1,d-6,0x94aabb],
      [x+w*.29,top+4,z-10,25,8,24,0xd9e3e8],
      [x,top/2,z+d/2,26,top,6,0x21537a],
      [x,12,z+d/2+6,36,2,13,0xdfecef]);
    for(let i=0;i<4;i++) sections.push([x-w*.2,top+2,z-19+i*11,w*.42,2,9,0x275679]);
    if(code==='ADMIN') for(let j=0;j<7;j++) sections.push([x-45+j*15,top/2,z+d/2+4,5,top,5,0xf2e7d4]);
    if(code==='REC') sections.push([x,top+3,z,w-18,5,d-20,0x3c9276]);
    draw(sections,cube,code);
  }
  draw(land,cube);
  draw(leaves,crown);
  const baseRing = new T.Mesh(new T.RingGeometry(.5,.54,4,1,Math.PI/4),new T.MeshBasicMaterial({color:0x24f0ff,side:T.DoubleSide}));
  baseRing.rotation.x = -Math.PI/2;
  const beacon = new T.Mesh(new T.OctahedronGeometry(9),new T.MeshBasicMaterial({color:0x32f0fb}));
  const outline = new T.LineSegments(new T.EdgesGeometry(cube),new T.LineBasicMaterial({color:0x4df9ff,depthTest:false}));
  outline.renderOrder=5;
  scene.add(baseRing,beacon,outline);
  let active = buildings[0], focused=false, topView=false, frame=0;
  const render = () => {
    if (!frame) frame=requestAnimationFrame(()=>{ frame=0; renderer.render(scene,camera); });
  };
  function lookAt(building?: Building, overhead=false) {
    focused=!!building;
    topView=overhead;
    const target=building ? new T.Vector3(building.x-370,building.floors*7,building.z-246) : new T.Vector3();
    const distance=(focused ? 300 : 1030)*Math.max(1,(focused ? 1 : 1.43)/camera.aspect);
    const direction=overhead ? new T.Vector3(0,1,.06) : new T.Vector3(.47,.89,1);
    camera.position.copy(target).addScaledVector(direction.normalize(),Math.min(3000,distance));
    controls.target.copy(target);
    controls.update();
    render();
  }
  function mark(b:Building, floor:number) {
    active=b;
    const x=b.x-370,z=b.z-246;
    baseRing.position.set(x,1.7,z);
    baseRing.scale.set((b.width+16)*1.414,(b.depth+16)*1.414,1);
    outline.position.set(x,8+floor*15,z);
    outline.scale.set(b.width+1,14,b.depth+1);
    beacon.position.set(x,b.floors*15+22,z);
    if (focused) lookAt(b,topView);
    render();
  }
  const ray=new T.Raycaster();
  let start:T.Vector2 | undefined;
  const down=(e:PointerEvent)=>{start=e.isPrimary?new T.Vector2(e.clientX,e.clientY):undefined;};
  function up(e:PointerEvent) {
    if(!start || start.distanceTo(new T.Vector2(e.clientX,e.clientY))>6) return;
    const box=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height),camera);
    const hit=ray.intersectObjects(pickable,false)[0];
    if(hit) select(hit.object.userData.code);
  }
  const resize = new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=host;
    if (!w || !h) return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h);
    lookAt(focused ? active : undefined,topView);
  });
  resize.observe(host);
  controls.addEventListener('change',render);
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('webglcontextlost',lost);
  lookAt();
  return {
    mark, reset:()=>lookAt(), focus:()=>lookAt(active), overhead:()=>lookAt(undefined,true),
    zoom(factor:number) {
      camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
      controls.update(); render();
    },
    dispose() {
      resize.disconnect();
      canvas.removeEventListener('pointerdown',down);
      canvas.removeEventListener('pointerup',up);
      canvas.removeEventListener('webglcontextlost',lost);
      controls.removeEventListener('change',render);
      controls.dispose();
      cancelAnimationFrame(frame);
      scene.traverse(o=>{
        if (o instanceof T.Mesh || o instanceof T.Line) {
          o.geometry.dispose();
          for (const mat of [o.material].flat()) mat.dispose();
          if(o instanceof T.InstancedMesh) o.dispose();
        }
      });
      sunlight.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
