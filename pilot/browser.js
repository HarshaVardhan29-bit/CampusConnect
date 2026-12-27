// The diagnostic mode runs three isolated copies of this exact bundle in local frames.
function reportPage(){
 const root=document.getElementById('root');
 root.style.cssText='font:16px/1.5 Segoe UI,sans-serif;margin:24px auto;padding:0 16px;max-width:1350px;color:#122942';
 root.innerHTML='<h1 style="font-size:26px;font-weight:bold">CampusConnect · Stage 4 checks</h1><p>Keep this tab visible. Wait for the three results, then save the text file. Tests use isolated sample data.</p><button style="background:#2353c7;padding:10px 18px;border-radius:8px;color:white;margin:12px 0" id="save">Save results</button> <a style="padding:12px;color:#2353c7" href="?preview#/student/dashboard">Return to preview</a><b id="testState">Running</b><div id="lines"></div><div id="pictures" style="display:flex;align-items:start;gap:6px"></div>';
 const start=new Date().toISOString();
 const items=[390,768,1440].map(width=>{
   const pre=document.createElement('pre');pre.textContent=width+' px / preparing';pre.style.cssText='font:14px/1.4 Segoe UI;white-space:pre-wrap;padding:10px 14px;background:white;margin-bottom:8px;border-radius:8px';
   document.getElementById('lines').append(pre);
   const box=document.createElement('div');box.style.cssText='overflow:hidden;min-width:0;flex:'+width;
   const f=document.createElement('iframe');f.width=width;f.height=width===390?844:1000;
   f.style.cssText='border:0;transform-origin:top left;max-width:none';
   f.src='?testWidth='+width+'#/student/dashboard';box.append(f);document.getElementById('pictures').append(box);
   new ResizeObserver(()=>{const scale=box.clientWidth/width;f.style.transform='scale('+scale+')';box.style.height=f.height*scale+'px'}).observe(box);
   return {pre,f};
 });
 const status=document.getElementById('testState');
 addEventListener('message',ev=>{
   const item=items.find(i=>i.f.contentWindow===ev.source);
   if(!item||!ev.data?.pilotResult)return;
   item.pre.textContent=ev.data.pilotResult;item.done=ev.data.done;item.failed=ev.data.failed;
   if(items.every(i=>i.done))status.textContent=items.some(i=>i.failed)?'Finished · review failures':'All three sizes passed';
 });
 setTimeout(()=>{if(!items.every(i=>i.done))status.textContent='Incomplete. Check whether the frames loaded.'},120000);
 document.getElementById('save').onclick=()=>{
   const content=['CampusConnect | MRU pilot | '+start,status.textContent,...items.map(i=>i.pre.textContent)].join('\n\n');
   const a=document.createElement('a');a.download='CampusConnect-Stage4-results.txt';a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 };
}
function startTests(){
 const failures=[],notes=[];let checks=0;
 const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
 const say=(label,done=false)=>parent.postMessage({pilotResult:[testWidth+'px / '+label+' / '+checks+' checks / '+failures.length+' failures',...notes,...failures].join('\n'),failed:!!failures.length,done},'*');
 const check=(v,msg)=>{checks++;if(!v)failures.push(msg)};
 const find=(s)=>document.querySelector(s);
 const visible=()=>document.body.innerText;
 const action=(name)=>[...document.querySelectorAll('button,a')].find(b=>b.getBoundingClientRect().width&&(b.getAttribute('aria-label')===name||b.textContent.trim()===name));
 const click=async name=>{const b=action(name);if(!b)throw Error('Missing '+name);b.click();await wait(100)};
 const edit=(el,v)=>{Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}))};
 const visit=async p=>{location.hash='#'+p;await wait(130);for(let i=0;i<40&&(!find('#root').firstChild||visible().includes('Loading campus view'));i++)await wait(80)};
 async function run(label,fn){try{await fn()}catch(e){failures.push(label+' / '+e.message)}say(label)}
 addEventListener('error',e=>failures.push(e.message));
 addEventListener('unhandledrejection',e=>failures.push(String(e.reason)));
 addEventListener('load',async()=>{
   check(innerWidth===testWidth,'Frame has wrong width');
   for(const route of paths){
     await visit(route);
     check(visible().length>85&&!/Page not found|This page could not load|Loading campus view/.test(visible()),'Route '+route);
     check(document.documentElement.scrollWidth<=innerWidth+2,'Page overflow '+route);
     say(route);
   }
   await run('Student',async()=>{
     await visit('/student/dashboard');check(!!find('.studentGrid .queue'),'New dashboard');
     await click('Resolved');check([...document.querySelectorAll('.ticket .status')].every(n=>n.textContent==='Resolved'),'Status filter');
     await click('All');check(!!find('.ticket'),'History');
     await click('Report an issue');
     edit(find('.qform input'),'Block D');edit(find('.qform textarea'),'Pilot offline test');
     await click('Submit ticket');check(location.hash.includes('my-complaints?ticket=')&&visible().includes('Pilot offline test'),'Ticket creation and handoff');
     await visit('/student/dashboard');check(visible().includes('Pilot offline test'),'Dashboard ticket');
   });
   await run('Places',async()=>{
     await visit('/explore-campus');check(!!find('.picture .plan'),'Plan');
     edit(find('input[aria-label="Search campus"]'),'library');await wait(100);
     find('.placeline').click();await wait(100);check(location.hash.includes('place=T'),'Library lookup');
     await click('Save place');check(find('button[aria-label="Save place"]').getAttribute('aria-pressed')==='true','Bookmark');
     await click('Aerial');check(find('.refpic img')?.naturalWidth===1787,'Aerial image');
     await click('Source map');check(find('.refpic img')?.naturalWidth===1825,'Layout image');
   });
   await run('Digital Twin',async()=>{
     await visit('/campus/digital-twin');await wait(400);
     const c=find('.viewport canvas');
     if(!c)throw Error('No canvas / fallback');
     const gl=c.getContext('webgl2')||c.getContext('webgl');if(!gl||gl.isContextLost())throw Error('No live context');
     const entry=[...document.querySelectorAll('.placeline')].find(b=>b.textContent.includes('Block D'));entry.click();await wait(100);
     check(location.hash.includes('place=D')&&find('.detail h2').textContent==='Block D','Select Block D');
     const next=()=>new Promise(r=>requestAnimationFrame(r));
     const actionFrame=async label=>{
       const button=action(label);if(!button)throw Error(label+' missing');
       button.click();await next();
       const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,buf=new Uint8Array(w*h*4);
       gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
       check(gl.getError()===gl.NO_ERROR&&!gl.isContextLost(),'WebGL error '+label);
       const pixels=[];
       for(let row=0;row<48;row++)for(let col=0;col<64;col++){
         const i=4*(Math.floor((row+.5)*h/48)*w+Math.floor((col+.5)*w/64));pixels.push(buf[i]*65536+buf[i+1]*256+buf[i+2]);
       }
       check(new Set(pixels).size>8,'Blank frame '+label);return pixels;
     };
     let prev;const changes=[];
     for(const label of ['Reset','Focus','Rotate view','Top view','Zoom in','Reset']){
       const frame=await actionFrame(label);
       if(prev){const diff=frame.filter((v,i)=>v!==prev[i]).length;changes.push(diff);check(diff>24,'Unchanged '+label)}
       prev=frame;
     }
     notes.push(gl.getParameter(gl.VERSION).split(' (')[0]+' · '+gl.drawingBufferWidth+'x'+gl.drawingBufferHeight+' · changes '+changes.join('/')+' of 3072');
     const rotate=action('Rotate view'),timings=[];
     let then=await next();
     for(let n=0;n<40;n++){
       rotate.click();const now=await next();if(n>4)timings.push(now-then);then=now;
     }
     const fps=1000*timings.length/timings.reduce((a,b)=>a+b,0);
     notes.push('Orbit in 3 concurrent frames · '+fps.toFixed(1)+' fps · p95 '+timings.sort((a,b)=>a-b)[Math.floor(.95*timings.length)].toFixed(1)+' ms');
     await click('D courtyard to the lawn');await wait(340);check(Number(find('[aria-label="Walk position"]')?.value)>0,'Walk started');
     await click('Pause');await click('Exit walk');check(!!action('Focus'),'Return from walk');
   });
   say(failures.length?'FAIL':'PASS',true);
 });
}
