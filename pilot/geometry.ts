import { places, type Pt, type Place } from './site';
export type Model={id:string; outlines:Pt[][]; h:number; context?:boolean};
export const buildingCodes=['B','C','D','E','F','G1','G2','I1','I2','H','K','L?','DC','T'];
export const groundCodes=['LN','GR','CT','EF','BP','P'];
export const types=['Buildings','Outdoors','Transport','Services'];
export const category=(id:string)=>['P','BP','AP','RD'].includes(id)?types[2]:groundCodes.includes(id)?types[1]:buildingCodes.includes(id)?types[0]:types[3];
export const searchPlaces=(query:string)=>places.filter(p=>{
 const alias:Record<string,string>={T:'T Block library Dr OP Bhalla',DC:'Q dental college MRDC',GR:'cricket field candidate',CT:'tennis basketball E F court',G2:'G block Mandala possible',G1:'block g',I1:'block I',I2:'block I',CA:'food canteen',AP:'entrance road',LN:'central lawn'};
 const words=(p.name+' '+p.id+' '+(alias[p.id]||'')).toLowerCase().replace(/[.·]/g,'');
 return query.toLowerCase().replace(/[.·]/g,'').trim().split(/\s+/).every(w=>words.includes(w));
});
export const ellipse=(x:number,y:number,w:number,h:number,n=40):Pt[]=>Array.from({length:n},(_,i)=>[x+w*Math.cos(2*Math.PI*i/n),y+h*Math.sin(2*Math.PI*i/n)]);
export const line=(points:Pt[])=>'M'+points.map(p=>p.join(' ')).join('L');
export const shape=(points:Pt[][])=>points.map(p=>line(p)+'Z').join(' ');
function rings(s:string){
 // The traces contain only absolute M, L, H, V, Z. The drum is handled separately.
 const out:Pt[][]=[];let x=0,y=0;
 for(const [,cmd,a,b] of s.matchAll(/([MLHV])(\d+)(?: (\d+))?/g)){
   if(cmd==='M')out.push([]);
   if(cmd==='H')x=+a;else if(cmd==='V')y=+a;else{x=+a;y=+b;}
   out[out.length-1].push([x,y]);
 }
 return out;
}
// Relative display heights only. No storey or survey information in this data.
const mass:Record<string,number>={B:29,C:26,D:36,E:24,F:25,G1:29,G2:19,I1:28,I2:30,H:30,K:31,'L?':29,DC:38,T:32};
export const blocks:Model[]=places.filter(p=>buildingCodes.includes(p.id)).map(p=>({
 id:p.id,h:mass[p.id],outlines:p.id==='G2'?[ellipse(700,422,35,35,48)]:rings(p.air[2]!)
}));
// Other visible roof groups. Their institutional names are intentionally unset.
const neighbours:[string,number,string][]=[
 ['CA',10,'M129 379L210 374L207 422L125 425Z'],['CA',8,'M211 367L253 344L280 376L268 426L225 435L209 410Z'],
 ['CA',8,'M113 434L193 428L195 455L93 466Z'],['',9,'M173 257L252 253L254 273L177 279Z'],
 ['',13,'M607 63L626 61L626 86L667 84L657 113L628 140L611 140Z'],
 ['',17,'M813 69L907 65L909 96L817 99Z'],['',17,'M800 116L906 110L906 145L800 148Z'],
 ['',18,'M956 198L1000 194L1002 349L958 353Z M965 214L988 213L990 253L966 253Z M970 281H987V330H970Z'],
 ['',26,'M924 388L989 386L994 449L924 453Z M945 400H965V431H945Z'],
 ['',9,'M681 178L746 172L749 194L679 197Z'],
 ['EA',22,'M1523 61L1582 57L1587 166L1526 169Z M1537 80H1564V151H1537Z'],
 ['EA',13,'M1528 187L1571 183L1579 212L1553 223L1530 219Z'],
 ['EA',12,'M1613 62L1662 53L1653 186L1605 197Z'],
 ['BC',9,'M1319 389L1362 383L1375 400L1342 432L1308 428Z'],
 ['T',13,'M1172 308L1223 306L1224 357L1176 364Z']
];
export const models:Model[]=[...blocks,...neighbours.map(([id,h,s])=>({id,h,outlines:rings(s),context:true}))];
export const court:Pt[]=[[476,212],[563,210],[566,262],[477,264]];
export const lawns:Pt[][]=[
 [[478,313],[585,310],[586,458],[482,460]],[[767,201],[943,194],[949,359],[770,362]],
 [[1380,57],[1501,57],[1503,245],[1384,246]],[[171,163],[257,157],[263,236],[171,238]]];
export const paving:Pt[][]=[
 [[76,325],[258,310],[285,449],[128,487],[80,467]],
 [[283,67],[624,51],[637,307],[430,312],[292,310]],
 [[285,309],[441,309],[443,525],[195,547],[198,468],[287,433]],
 [[641,59],[1008,53],[1014,473],[647,484]],
 [[1048,57],[1355,40],[1365,253],[1070,265]],
 [[1051,298],[1206,285],[1229,462],[1065,481]],[[1514,45],[1671,38],[1667,213],[1517,239]]];
export const parking:Pt[][]=[
 [[1341,268],[1528,250],[1486,351],[1320,365],[1320,314]],
 [[703,565],[1054,547],[1083,600],[694,617]],
 [[1237,425],[1391,440],[1355,516],[1210,491]]];
// Paths adapted from the labelled plan's road axes, aligned with the aerial crop.
// These are reference lines for a model tour. They do not establish pedestrian access.
export const roads:Pt[][]=[
 [[30,575],[208,568],[444,558],[635,556],[736,551],[977,547],[1033,540],[1080,542]],
 [[1023,55],[1021,155],[1029,282],[1032,373],[1036,469],[1033,540]],
 [[277,168],[278,86],[291,72],[423,66],[439,74],[444,158],[451,302],[452,423],[444,558]],
 [[279,168],[283,298],[292,311],[451,302],[627,295]],
 [[283,298],[291,425],[281,449],[249,455],[191,488],[132,566]],
 [[291,425],[452,423]],[[277,168],[180,180],[147,193],[186,211],[279,223]],
 [[444,158],[605,152],[623,160],[627,295],[625,504],[607,529],[490,533],[444,522]],
 [[625,61],[780,54],[1023,55],[1144,43],[1370,39],[1515,39],[1594,40],[1599,197]],
 [[639,203],[640,300],[642,429],[651,459],[677,479],[736,482],[864,475],[1036,469]],
 [[639,203],[652,194],[670,193]],[[756,188],[791,168],[944,164],[1021,155]],
 [[1032,373],[1009,373],[836,377]],[[736,482],[736,551]],
 [[1029,282],[1200,278],[1367,269],[1497,263]],[[1367,269],[1370,39]],
 [[1200,278],[1197,403],[1182,464],[1123,610]]
];
export const outside:Pt[]=[[158,-25],[120,56],[82,181],[56,302],[27,450],[-6,540]];
export const walks:Pt[][]=[
 [[283,298],[299,298],[446,294]],[[452,423],[455,485],[525,485],[528,461]],
 [[469,161],[469,295],[471,487],[608,484],[607,156]],
 [[458,198],[596,192]],[[460,276],[608,272]],
 [[640,300],[657,300],[744,298],[750,294]],[[750,197],[750,294],[751,380],[751,472]],
 [[757,193],[947,185],[951,355],[948,375],[751,380]],[[735,481],[740,454]],
 [[1032,373],[1052,373],[1055,448],[1155,445],[1178,425]],
 [[1043,296],[1304,288]],[[691,528],[1017,523]],[[1497,263],[1510,232],[1594,192]]
];
export const groves:[number,number,number,number,number][]=[
 [200,28,1582,10,106],[180,44,267,53,11],[126,256,101,462,15],[277,70,291,411,20],
 [464,181,466,452,16],[606,205,601,466,16],[475,309,584,303,11],[469,461,592,464,10],
 [656,208,660,391,13],[786,183,932,175,14],[763,206,763,346,9],[957,367,779,373,11],
 [1011,77,1018,450,26],[1041,84,1058,447,21],[1078,265,1350,254,20],
 [1351,66,1352,229,13],[1377,252,1490,251,9],[1509,58,1512,219,11],
 [1277,320,1260,411,9],[704,533,1002,522,20],[120,546,433,533,16],[604,543,656,526,6],
 [1616,253,1381,581,60],[1706,87,1505,615,80],[1425,584,1679,265,48],[1168,622,1355,566,20]
];
export const trees=groves.flatMap(([a,b,c,d,n],j)=>Array.from({length:n},(_,i)=>{
 const t=i/(n-1),r=Math.sin(i*73+j*9),v=Math.cos(i*11+j*59),s=j>=20?34:4;
 return {x:a+(c-a)*t+s*r,z:b+(d-b)*t+s*v,h:(j>=20?17:10)+3*r,k:(i+j)%4};
}));
export const locationOf=(p:Place):Pt=>[p.air[0],p.air[1]];
// A small set of continuous, pre-traced camera paths. Endpoints are viewpoints.
export const tours:{title:string;path:Pt[]}[]=[
 {title:'D courtyard to the lawn',path:[[276,208],[283,298],[292,311],[451,302],[527,298],[627,295],[625,407],[625,489]]},
 {title:'Along the central blocks',path:[[640,218],[640,300],[642,429],[651,459],[677,479],[736,482],[864,475],[1036,469],[1032,373],[1029,282]]},
 {title:'Library to bus parking',path:[[1036,469],[1032,373],[1029,282],[1200,278],[1367,269],[1455,266]]}
];
