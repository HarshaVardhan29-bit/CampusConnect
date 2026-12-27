import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {type Pt} from './site';
import {court,ellipse,lawns,models,outside,parking,paving,roads,trees,walks} from './geometry';

type Part={pos:number[];scale:number[];angle:number;color:number};
const vec=([x,z]:Pt)=>new T.Vector2(x,-z);
function polygon(rings:Pt[][]){
  const s=new T.Shape(rings[0].map(vec));
  for(const hole of rings.slice(1))s.holes.push(new T.Path(hole.map(vec)));
  return s;
}
const slab=(rings:Pt[][],height:number)=>new T.ExtrudeGeometry(polygon(rings),{
  depth:height,bevelEnabled:false,steps:1
}).rotateX(-Math.PI/2);
export function buildCampus(scene:T.Scene) {
  const groups=new Map<number,T.BufferGeometry[]>(), parts:Part[]=[], foliage:Part[]=[];
  const clay=new T.MeshStandardMaterial({color:0xc08a6c,roughness:.86});
  const roof=new T.MeshStandardMaterial({color:0xd7d1be,roughness:.9});
  const facade=new T.MeshStandardMaterial({roughness:.74,flatShading:true});
  const pickable:T.Mesh[]=[];
  function addFlat(color:number,g:T.BufferGeometry){
    if(!groups.has(color))groups.set(color,[]);
    groups.get(color)!.push(g);
  }
  function surface(outline:Pt[],color:number,y:number) {
    addFlat(color,new T.ShapeGeometry(polygon([outline])).rotateX(-Math.PI/2).translate(0,y,0));
  }
  function box(x:number,z:number,w:number,d:number,h:number,base:number,color:number,angle=0){
    parts.push({pos:[x,base+h/2,z],scale:[w,h,d],color,angle});
  }
  function edges(points:Pt[],fn:(x:number,z:number,length:number,angle:number,i:number)=>void,closed=true) {
    points.forEach(([x,z],i)=>{
      if(!closed&&i===points.length-1)return;
      const [u,v]=points[(i+1)%points.length];
      const len=Math.hypot(u-x,v-z);
      if(len>.01)fn((x+u)/2,(z+v)/2,len,Math.atan2(z-v,u-x),i);
    });
  }
  function stripe(path:Pt[],width:number,color:number,y:number,closed=false) {
    edges(path,(x,z,l,a)=>box(x,z,l+.2,width,.12,y,color,a),closed);
    if(width>=3)path.forEach(([x,z])=>surface(ellipse(x,z,width/2,width/2,12),color,y+.12));
  }
  // Low, bevel-coloured base. The cut edge denotes the limits of the available imagery.
  const boundary:Pt[]=[[0,543],[24,420],[70,191],[129,-8],[1788,-8],[1788,644],[0,644]];
  addFlat(0x566e62,slab([boundary],13).translate(0,-13.3,0));
  surface(boundary,0x95b08a,-.24);
  paving.forEach(p=>surface(p,0xd2c5ac,-.18));
  lawns.forEach((p,i)=>surface(p,i===2?0x89a663:0x6e9e6d,-.08));
  surface(court,0xc5765d,0);
  box(521,237,73,34,.15,.08,0x39698a,.026);
  stripe([[485,220],[557,218],[558,253],[486,255]],.65,0xf3eee0,.32,true);
  stripe([[521,219],[522,254]],.6,0xf3eee0,.32);
  stripe(ellipse(521,237,5,5,24),.5,0xf5f3db,.32,true);
  // Court and formal lawn sit between the west blocks and K.
  for(const x of [490,572]){
    box(x,385,11,76,1,.08,0x365f44);
    for(let z=353;z<427;z+=14)box(x,z,8,9,.9,1.08,0xc68a55);
  }
  stripe(ellipse(208,193,14,14,30),4,0xe6c8a4,.18,true);
  parking.forEach(p=>surface(p,0x939790,.02));
  roads.forEach(r=>{stripe(r,16,0xc3bbb0,.06);stripe(r,11.5,0x626c70,.21)});
  stripe(outside,30,0xcbbfac,.05);stripe(outside,26,0x525c64,.2);stripe(outside,2.1,0x8ea16a,.38);
  stripe(ellipse(145,195,23,23,38),10,0x626c70,.3,true);
  surface(ellipse(145,195,16,16,32),0x456b4d,.49);
  walks.forEach(r=>stripe(r,3.7,0xe2d5bc,.43));
  for(let i=0;i<8;i++){
    const x=1353+13*i;
    box(x,335,8,25,5,.2,0xc2993a);box(x,335,7.8,24,.9,5.2,0xf2dc9c);
    box(x,324,8.2,2,2,2.8,0x2f454f);
  }
  for(const [x,z,w,a] of [[794,504,77,.045],[890,501,103,.045],[982,496,70,.045],[1289,453,120,-.105],[1284,479,119,-.11],[1296,497,108,-.11]]){
    for(const off of [-.38,.38])box(x+w*off,z-w*off*Math.sin(a),1.1,1.1,5,.1,0x475866);
    box(x,z,w,14,.9,5.1,0x435e72,a);
    for(let j=-w/2+4;j<w/2;j+=8)box(x+j,z-j*Math.sin(a),.45,14,.12,6.04,0x91a9b3,a);
  }
  for(let x=709;x<1050;x+=7)box(x,582,0.47,12,.14,.16,0xe4e2d8,.09);
  // Individual footprint meshes keep ray picking independent from facade batching.
  for(const {id,h,outlines,context} of models){
    const shell=new T.Mesh(slab(outlines,h),clay);
    shell.userData.code=id;shell.castShadow=shell.receiveShadow=true;scene.add(shell);
    const cap=new T.Mesh(new T.ShapeGeometry(polygon(outlines)).rotateX(-Math.PI/2),roof);
    cap.position.y=h+.08;cap.receiveShadow=true;scene.add(cap);
    if(id)pickable.push(shell);
    const drum=id==='G2';
    for(const ring of outlines)edges(ring,(x,z,len,angle)=>{
      const along=(offset:number,w:number,d:number,height:number,base:number,color:number)=>
        box(x+offset*Math.cos(angle),z-offset*Math.sin(angle),w,d,height,base,color,angle);
      // Continuous glazing, stone reveals and brick fins suggest scale without declaring floor counts.
      along(0,len+.35,1.4,1.75,h-.5,0xeae2ce);
      along(0,len,.85,1.55,0,0x937357);
      if(len<4&&!drum)return;
      const count=Math.max(1,Math.round(len/(context?10:6.6))),pitch=len/count;
      const pale=id==='DC'||id==='T';
      along(0,len,.8,h*.72,h*.14,pale?0xe1cbb0:0x9f5947);
      for(let i=0;i<count;i++){
        const u=(i+.5)*pitch-len/2;
        along(u,pitch*(drum?.79:.66),1.08,h*.62,h*.2,i%4===0?0x496674:0x395564);
        along(u-pitch*.43,Math.min(1.1,pitch*.16),1.75,h*.86,h*.065,pale?0xf3e7d0:0xe5b58d);
        if(!context&&!drum)along(u,pitch*.7,2.15,.57,h*.815,0xe3cdb0);
      }
      if(!context)along(0,len,1.7,.68,h*.18,0xeaddc7);
    });
  }
  // Roof cues observed in the aerial. Heights, details and planting are illustrative.
  for(const z of [461,475,491,506,518]){
    const x=z<470?350:302,w=z<470?92:174;
    box(x,z,w,7,1.1,26.25,0x526977,.023);
    for(let i=-w/2;i<w/2;i+=9)box(x+i,z-i*.023,.36,7,.2,27.4,0x9baaa9,.023);
  }
  for(const [x,z,w,d,h] of [[352,102,65,30,36],[407,199,23,113,36],[728,85,81,22,29],[726,151,95,25,29],[1183,91,63,47,38],[1140,147,45,51,38],[1221,200,47,32,38],[1082,377,17,85,32]]){
    box(x,z,w,d,2.4,h+.1,0xb7ad99);box(x,z,w+.6,d+.6,.45,h+2.5,0xe6dfcf);
  }
  for(const z of [141,168]){
    addFlat(0xc58362,new T.CylinderGeometry(12,13,4,12).translate(1076,40,z));
    addFlat(0xd69d78,new T.ConeGeometry(12.5,4,12).translate(1076,44,z));
  }
  addFlat(0xe5dbc2,new T.CylinderGeometry(30,33,2,48).translate(700,21,422));
  addFlat(0xcbbfa8,new T.ConeGeometry(30,2,48).translate(700,23,422));
  for(const {x,z,h,k} of trees){
    box(x,z,1.25,1.25,h*.7,.3,0x746146);
    const c=[0x326348,0x518054,0x678d52,0x3f7257][k];
    foliage.push({pos:[x,h*.82,z],scale:[h*.49,h*.6,h*.5],angle:x,color:c});
    foliage.push({pos:[x+2,h*.65,z+2],scale:[h*.39,h*.36,h*.4],angle:z,color:c});
  }
  const batch=(geometry:T.BufferGeometry,items:Part[],trunks=false)=>{
    const mesh=new T.InstancedMesh(geometry,facade,items.length);
    const matrix=new T.Object3D();
    items.forEach((p,i)=>{
      matrix.position.fromArray(p.pos);matrix.rotation.y=p.angle;matrix.scale.fromArray(p.scale);matrix.updateMatrix();
      mesh.setMatrixAt(i,matrix.matrix);mesh.setColorAt(i,new T.Color(p.color));
    });
    mesh.castShadow=trunks;mesh.receiveShadow=true;scene.add(mesh);
  };
  batch(new T.BoxGeometry(),parts);batch(new T.IcosahedronGeometry(1,0),foliage,true);
  for(const [color,geos] of groups){
    const flat=geos.map(g=>g.index?g.toNonIndexed():g);
    const merged=mergeGeometries(flat);
    const mesh=new T.Mesh(merged,new T.MeshStandardMaterial({color,roughness:.95}));
    mesh.receiveShadow=true;scene.add(mesh);new Set([...geos,...flat]).forEach(g=>g.dispose());
  }
  return pickable;
}
