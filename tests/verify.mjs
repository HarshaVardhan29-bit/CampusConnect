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
const {buildings,planRoute,door,createTicket,historyTickets,orders,assignOrder,updateOrder,messages} = bundle("export * from './src/campus/catalog';export * from './src/campus/indoor';export * from './src/demo/tickets';export * from './src/demo/messages';")
let trials=0,rooms=0;
for(const b of buildings){
 assert.equal(new Set(b.rooms.map(r=>r.id)).size,b.rooms.length);
 rooms+=b.rooms.length;
 for(const start of ['',...b.rooms.map(r=>r.id)])for(const dest of b.rooms)for(const access of [true,false]){
  const route=planRoute(b,start,dest,access),last=route.at(-1);
  const p=door(dest);assert(last.x===p.x&&last.y===p.y&&last.floor===p.floor);
  assert(route.every(s=>Number.isFinite(s.meters)));
  if(access)assert(!route.some(s=>s.icon==='stairs'));
  if(start===dest.id)assert.equal(route.length,1);
  trials++;
 }
}
console.log({rooms,trials})
const sample={title:"Audit ticket",description:"Lights",location:"B-204",category:"Electrical",priority:"High"};
let ids=[];
for(const role of ['student','faculty']){
const id=createTicket(role,sample);ids.push(id);assert(id);assert.equal(historyTickets(orders.get(),role)[0].ticketId,id);
assert(!historyTickets(orders.get(),role==='student'?'faculty':'student').some(t=>t.ticketId===id));
assignOrder(id,'Rajesh Kumar');assert.equal(historyTickets(orders.get(),role)[0].technician.name,'Rajesh Kumar');
updateOrder(id,{status:'Resolved', note:'Fixed'});assert.equal(historyTickets(orders.get(),role)[0].status,'Resolved');
assert.equal(messages.get()[role][0].linkedTicketId,id);
}
assert.notEqual(ids[0],ids[1]);assert.equal(new Set(orders.get().map(o=>o.ticketId)).size,orders.get().length);
console.log('Demo complaint history, assignment, resolution and notification links passed');

process.env.NODE_ENV = 'production';
const React = require('react');
const {renderToPipeableStream} = require('react-dom/server');
const {Writable} = require('node:stream');
const fs = require('node:fs');
const runtime = bundle("export {default} from './src/App';export * from './src/demo/bookings';export * from './src/demo/session'; export * from './src/campus/faculty'; export * from './src/demo/tickets'; export * from './src/demo/messages'; export * from './src/campus/catalog';");
const App = runtime.default;
const paths = [...fs.readFileSync('src/App.tsx','utf8').matchAll(/<Route path="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(paths).size,paths.length);
const rendered = {};
async function screen(route) {
  const url = new URL('http://localhost/#' + route);
  const win = {location:url,history:{state:{idx:0},replaceState(){}},document:{querySelector:()=>null},addEventListener(){},removeEventListener(){},scrollTo(){}};
  globalThis.document={defaultView:win,querySelector:()=>null};
  globalThis.window=win;
  return new Promise((resolve,reject)=>{
    let html='';
    const dest = new Writable({write(bytes,_enc,done){html+=bytes.toString();done();}});
    dest.on('finish',()=>resolve(html)).on('error',reject);
    const stream=renderToPipeableStream(React.createElement(App),{onAllReady(){stream.pipe(dest)},onError:reject});
  });
}
for (const path of paths) {
  const html=await screen(path==='*'?'/missing-page-audit':path);
  assert(html.length>120 && !html.includes('This page could not load'),path);
  assert.equal(html.includes('Page not found'),path==='*',path);
  if(path!=='/')assert.notEqual(rendered['/'],html,path);
  rendered[path]=html;
}
assert.equal(rendered['/maintenance/dashboard'],rendered['/maintenance/staff']);
assert.equal(rendered['/faculty/complaints'],rendered['/faculty/my-complaints']);
assert(rendered['/maintenance/supervisor'].includes('SUPERVISOR COMMAND CENTER'));
assert((await screen('/navigation/directory?q=B-204')).includes('B-204'));
assert((await screen('/navigation/directory?q=no-such-place')).includes('No matches'));
assert((await screen('/navigation/live?building=ENG-B&to=B-308&access=lift')).includes('Take the lift'));
console.log(paths.length-1,'registered routes and wildcard rendered, aliases, roles, directory queries and lift passed');

const booking = {space:'Gates Hall',date:'2027-09-15',slot:'09:00',equipment:[]};
assert.equal(runtime.reserve(booking),'');
assert.match(runtime.reserve(booking),/already/);
assert.equal(runtime.reservations.get().length,1);
runtime.reservations.set([]);
for(const role of ['student','faculty','staff','supervisor']){
  runtime.currentRole.set(role);
  for(const shared of ['/notifications','/announcements','/navigation/directory','/explore-campus','/directory/faculty']){
    assert((await screen(shared)).includes(runtime.identities[role].name),role + ' on ' + shared);
  }
}
runtime.profiles.set(all=>({...all,faculty:{name:'Prof. Demo Test',subtitle:'Faculty preview'}}));
runtime.facultySettings.set(old=>({...old,interests:'Demo specialization',consultationHours:'Thursday at 10 AM'}));
const prof = await screen('/directory/faculty?person=fac-05');
assert(prof.includes('Prof. Demo Test')&&prof.includes('Demo specialization')&&prof.includes('Thursday at 10 AM'));
assert(prof.includes('to=B-308'));
assert.equal(runtime.profiles.get().student.name,'Harsha Vardhan');
runtime.facultySettings.set(old=>({...old,showHours:false}));
assert(!(await screen('/directory/faculty')).includes('Thursday at 10 AM'));
for(const owner of ['student','faculty']){
  const id = runtime.createTicket(owner,{...sample,title:'Test '+owner+' workflow'});
  const query='?ticket='+encodeURIComponent(id);
  const common=['/'+owner+'/dashboard','/'+owner+'/my-complaints'+query,'/maintenance/work-orders'+query];
  if(owner==='faculty')common.push('/faculty/dashboard/compact');
  for(const route of common)assert((await screen(route)).includes('Test '+owner+' workflow'),route);
  assert((await screen('/maintenance/staff'+query)).includes('Accept &amp; Dispatch'));
  runtime.updateOrder(id,{status:'Rejected',note:'Review required'});
  assert((await screen('/maintenance/supervisor')).includes(id));
  runtime.assignOrder(id,'Rajesh Kumar');
  assert((await screen('/maintenance/staff'+query)).includes('Resolve Work Order: '+id));
  runtime.updateOrder(id,{status:'Resolved',note:'Resolved for '+owner});
  const after=await screen('/'+owner+'/my-complaints'+query);
  assert(after.includes('Resolved for '+owner));
  runtime.currentRole.set(owner);
  const notificationHtml = await screen('/notifications');
  const ticketText = notificationHtml.replace(/<!-- -->/g, '');
  assert(ticketText.includes('Open Ticket ('+id+')'),ticketText.match(/Open Ticket.{0,60}/)?.[0] ?? 'No ticket action');
}
console.log('Passed 20 shared-role contexts, bookings, profile updates and privacy, cross-screen ticket mapping, escalation and notification targets');
