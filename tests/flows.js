// Test the running frontend at the actual iframe viewport, using only its public controls.
// Each fixture starts empty even after a refresh or when frames share an origin.
const records = new Map();
window.fixtureStorage = {
  getItem: key => records.get(key) ?? null,
  setItem: (key, value) => records.set(key, String(value)),
};
const width=innerWidth;
const problems=[], notes=[];
let checks=0;
const log=(label)=>parent.postMessage({width,label,checks,problems,notes},'*');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const text=()=>document.body.innerText;
const find=(selector,value)=>Array.from(document.querySelectorAll(selector)).find(el=>(el.textContent.replace(/\s+/g,' ').includes(value)||el.getAttribute('aria-label')===value)&&el.getBoundingClientRect().width>0);
const check=(ok,label)=>{checks++;if(!ok)problems.push(label)};
const visit=async route=>{
  location.hash='#'+route;
  await wait(110);
  for(let i=0;i<30&&(!document.getElementById('root').firstChild||text().includes('Loading campus view'));i++)await wait(100);
};
async function click(label,sel='button, a') {
  const button=find(sel,label);
  if(!button)throw Error('Missing control '+label+' on '+location.hash);
  button.click(); await wait(80);
}
function edit(input,value) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input),'value').set.call(input,value);
  input.dispatchEvent(new Event(input.tagName==='SELECT'?'change':'input',{bubbles:true}));
}
addEventListener('error',e=>problems.push(e.message));
addEventListener('unhandledrejection',e=>problems.push(String(e.reason)));
async function test(name,fn){try{await fn();}catch(e){problems.push(name+' '+e.message)}log(name)}
// Read each frame in the same animation tick as the app's on-demand render.
// Waiting until after presentation can return a cleared WebGL drawing buffer.
async function verifyWebGL(canvas) {
  const gl=canvas.getContext('webgl2') || canvas.getContext('webgl');
  if(!gl || gl.isContextLost()) throw Error('No active WebGL context');
  const version=window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext ? 'WebGL 2' : 'WebGL 1';
  const frameAfter=label=>new Promise((resolve,reject)=>{
    const button=find('main button',label);
    if(!button || button.disabled) return reject(Error('Missing camera action '+label));
    const timer=setTimeout(()=>reject(Error('No frame after '+label)),15000);
    button.click();
    requestAnimationFrame(()=>{
      clearTimeout(timer);
      try {
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        if(!w || !h || gl.isContextLost() || !canvas.isConnected) throw Error('Lost drawing buffer');
        const pixels=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        const error=gl.getError();
        if(error!==gl.NO_ERROR) throw Error('WebGL error '+error+' after '+label);
        const sample=[];
        for(let y=0;y<48;y++)for(let x=0;x<64;x++){
          const at=(Math.floor((y+.5)*h/48)*w+Math.floor((x+.5)*w/64))*4;
          sample.push(pixels[at]*65536+pixels[at+1]*256+pixels[at+2]);
        }
        const colors=new Set(sample).size;
        if(colors<8) throw Error(label+' produced only '+colors+' sampled colors');
        resolve({w,h,sample,colors});
      }catch(error){reject(error)}
    });
  });
  let previous;
  const changes=[];
  for(const action of ['Focus','Top view','Zoom in','Reset']) {
    const next=await frameAfter(action);
    check(next.w>0 && next.h>0 && next.colors>=8,'Rendered scene after '+action);
    if(previous) {
      const changed=next.sample.filter((color,i)=>color!==previous.sample[i]).length;
      changes.push(changed);
      check(changed>=30,'Camera did not visibly change after '+action);
    }
    previous=next;
  }
  notes.push(version+' | '+previous.w+'x'+previous.h+' buffer | '+previous.colors+
    ' colors | pixel changes '+changes.join('/')+' of 3072');
}
addEventListener('load',async()=>{
  check(width===Number(new URLSearchParams(location.search).get('width')),'Wrong viewport width');
  for(const path of paths) {
    await visit(path);
    check(text().length>90&&!/Page not found|This page could not load/.test(text()),'Render '+path);
    const over=document.documentElement.scrollWidth-width;
    const bad=[...document.querySelectorAll('main *,header *')].filter(el=>{
      const r=el.getBoundingClientRect();
      if(!r.width||r.right<=width+3)return false;
      for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement)if(['auto','scroll','hidden','clip'].includes(getComputedStyle(p).overflowX))return false;
      return true;
    });
    check(over<=2&&!bad.length,'Overflow '+path+' '+over+' '+bad.slice(0,2).map(el=>el.tagName+'.'+el.className.toString().slice(0,52)).join(' '));
    log(path);
  }
  await test('missing',async()=>{await visit('/unknown-qa');check(text().includes('Page not found'),'404')});
  await test('role',async()=>{
    await visit('/login');edit(document.querySelector('main select'),'faculty');await wait(70);await click('Enter demo');
    check(location.hash==='#/faculty/dashboard','Faculty demo role');
    await visit('/notifications');check(document.querySelector('aside')?.textContent.includes('Faculty Dashboard'),'Shared role');
    await click('Mark All as Read');check(!/\d+ New/.test(text()),'Unread state');
  });
  await test('directory',async()=>{
    await visit('/navigation/directory');edit(document.querySelector('main input[type=search]'),'B-204');await wait(90);
    check(text().includes('B-204')&&text().includes('Engineering'),'Room search');
    await click('Directions to B-204');check(text().includes('B-204')&&location.hash.includes('/live'),'Route transfer');
    document.querySelector('main input[type=checkbox]').click();await wait(80);check(text().includes('Take the lift'),'Step free');
    await click('Start guided walk');await click('Next step');check(document.querySelector('[aria-current=step]').innerText.includes('corridor'),'Step');
    await click('Play walk');await click('Pause');await click('Restart');
    for(let n=0;n<8&&!text().includes('You have arrived');n++)await click('Next step');
    check(text().includes('You have arrived'),'Arrival');
    await visit('/explore-campus');await click('Save Lecture auditorium');await click('Saved (1)');
    check(text().includes('Lecture auditorium'),'Saved space');
  });
  await test('faculty',async()=>{
    await visit('/faculty/profile');edit(document.querySelector('main input'),'Demo Lecturer');await wait(70);
    await click('Save changes');await click('Directory preview');check(text().includes('Demo Lecturer'),'Profile updates');
    await click('Directions to office');check(location.hash.includes('B-308'),'Office mapping');
    await visit('/directory/faculty');edit(document.querySelector('main input[type=search]'),'impossiblematch');await wait(80);
    check(text().includes('No matches'),'Faculty empty');await click('Clear filters');
    check(text().includes('Katherine Vance'),'Faculty reset');
  });
  for(const role of ['student','faculty'])await test(role,async()=>{
    await visit('/'+role+'/raise-complaint');await click(role==='student'?'Submit Complaint Ticket':'Submit & Dispatch Priority Ticket');
    const id=text().match(/#CMP-\d+ submitted/)?.[0].split(' ')[0];check(!!id,role+' submission');
    await click('Track in My Complaints');check(id&&text().includes(id),role+' tracking');
    await visit('/'+role+'/dashboard');check(id&&text().includes(id),role+' dashboard');
    await visit('/notifications');await click('Open Ticket');check(decodeURIComponent(location.hash).includes(id),'Notification link');
    await visit('/maintenance/work-orders?ticket='+encodeURIComponent(id));await click('Review order');await click('Accept & Dispatch');
    check(text().includes(id),'Accepted');
    await visit('/maintenance/work-orders?ticket='+encodeURIComponent(id));await click('Review order');edit(document.querySelector('textarea[aria-label="Resolution summary"]'),'QA resolution');await wait(80);await click('Mark as Resolved');
    await visit('/'+role+'/my-complaints?ticket='+encodeURIComponent(id));check(text().includes(id)&&text().includes('QA resolution'),'Resolution');
  });
  await test('3D',async()=>{
    await visit('/campus/digital-twin');await wait(260);
    const canvas=document.querySelector('main canvas[aria-label^="3D campus"]');
    await click('Green Library','button');check(location.hash.includes('LIB'),'Building selection');
    if(canvas)await test('WebGL readback',()=>verifyWebGL(canvas));
    else { notes.push('2D fallback');check(false,'WebGL unavailable. Only 2D navigation could be tested.'); }
    edit(document.querySelector('main select'),'2');await wait(100);await click('Plan indoor route');check(location.hash.includes('L-201'),'3D route');
  });
  await visit('/campus/digital-twin?building=LIB');
  log('DONE');
});
