import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {Icon} from '../../pilot/Kit'
import {useData,type List} from './client'
type Place={id:string;name:string;source:string;building?:string;number?:string;level?:number;info?:string}
export function Lookup(){
 const [q,search]=useState(''),[term,commit]=useState('')
 useEffect(()=>{const t=setTimeout(()=>commit(q.trim()),200);return ()=>clearTimeout(t)},[q])
 const query='?limit=10&q='+encodeURIComponent(term)
 const campus=useData<List<Place>>(term?'buildings'+query:'')
 const indoor=useData<List<Place>>(term?'rooms'+query:'')
 const places=[...(campus.value?.items||[]),...(indoor.value?.items||[])]
 return <div className="lookup" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))search('')}} onKeyDown={e=>{if(e.key==='Escape')search('')}}>
  <Icon name="find"/><input value={q} placeholder="Search campus or sample rooms" aria-label="Campus and room search" onChange={e=>search(e.target.value)}/>
  {q.trim()&&<div className="matches">
    {campus.error||indoor.error?<p role="alert">Campus search unavailable.</p>:term!==q.trim()||!campus.value||!indoor.value?<p role="status">Searching…</p>:places.length?
    places.slice(0,6).map(p=>{
      const demo=p.source==='Indoor simulation'
      const to=demo?'/navigation/directory?building='+encodeURIComponent((p.building||p.id).replace(/^sim-/,''))+(p.number?'&q='+encodeURIComponent(p.number):''):'/campus/digital-twin?place='+encodeURIComponent(p.id)
      return <Link key={p.id} to={to}><b>{p.number&&p.number+' · '}{p.name}</b><small>{demo?'Indoor simulation':p.info==='Documented'?'Documented identity':'Approximate location'}</small></Link>
    }):<p>No matching places or rooms.</p>}
  </div>}
 </div>
}
