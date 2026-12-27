import {createContext,useContext,useState,useEffect} from 'react'
export type Role='student'|'faculty'|'staff'|'supervisor'|'admin'
export type User={id:string;name:string;email:string;department:string;role:Role;office?:string;hours?:string;open?:number}
export type Meta={storage:string;departments:{id:string;name:string}[];categories:string[];roles:Role[];priorities:string[];statuses:string[]}
export type Ticket={id:string;title:string;description:string;status:string;escalation?:string;category:string;priority:string;location:string;ownerName:string;assigned?:string;assigneeName?:string;updated:string;revision:number;evidence?:{name:string};history:{name:string;note:string;time:string;action:string;status:string}[]}
export type News={id:string;title:string;body:string;department:string;priority:string;audience:string;updated:string;author:string}
export type Notice={id:string;text:string;updated:string;read:boolean;ticket?:string;announcement?:string}
export type List<T>={items:T[];total:number;page:number;limit:number;unread?:number}
export type Account={user:User;setUser:(u:User|null)=>void;meta:Meta;version:number;refresh:()=>void}
export const Context=createContext<Account|null>(null)
export const useAccount=()=>useContext(Context)!
export const home={student:'/student/dashboard',faculty:'/faculty/dashboard',staff:'/maintenance/staff',supervisor:'/maintenance/supervisor',admin:'/admin/dashboard'}
export const section=(role:Role)=>['supervisor','staff'].includes(role)?'/maintenance':'/'+role
export const historyPath=(role:Role)=>role==='admin'?'/admin/complaints':section(role)+(section(role)==='/maintenance'?'/work-orders':'/my-complaints')
export const isManager=(r:Role)=>r==='supervisor'||r==='admin'
export const reporter=(r:Role)=>r==='faculty'||r==='student'
export const when=(date:string)=>new Date(date).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
export const msg=(e:unknown)=>e instanceof Error?e.message:'Please retry.'
export async function api<T>(path:string,data?:unknown,method=data?'POST':'GET'):Promise<T>{
 const response=await fetch('/api/'+path,{method,credentials:'same-origin',headers:{'X-Campus':'1',...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined})
 const body=await response.json().catch(()=>{throw Error('API unavailable. Start the CampusConnect server.')})
 if(!response.ok){
   if(response.status===401&&!['auth/login','auth/me'].includes(path))window.dispatchEvent(new Event('session-ended'))
   throw Error(body.message||'Unable to complete this request.')
 }
 return body
}
export function useData<T>(path:string){
 const version=useContext(Context)?.version
 const [state,set]=useState<{path?:string;value?:T;error?:string}>({})
 const [tick,update]=useState(0)
 useEffect(()=>{
   if(!path)return
   let ignore=false
   api<T>(path).then(value=>{if(!ignore)set({path,value})}).catch(e=>{if(!ignore)set({path,error:msg(e)})})
   return ()=>{ignore=true}
 },[path,version,tick])
 return {...(state.path===path?state:{}),retry:()=>update(n=>n+1)}
}
export function fields(form:HTMLFormElement){
 const obj:Record<string,string>={}
 new FormData(form).forEach((v,k)=>{if(typeof v==='string')obj[k]=v})
 return obj
}
