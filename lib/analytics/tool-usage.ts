"use client";
export type UsageCategory="calculator"|"online-tool"|"personality-test"|"psychology-test";
export type UsageEvent="run"|"start"|"complete";
type UsagePayload={eventId:string;toolId:string;category:UsageCategory;eventType:UsageEvent;locale:"ko"|"en"};
const ENDPOINT="/api/analytics/tool-usage";
const STORAGE_KEY="uw-tool-usage-pending-v1";
let flushing=false;
function readQueue():UsagePayload[]{
 try{const raw=localStorage.getItem(STORAGE_KEY);const parsed=raw?JSON.parse(raw):[];return Array.isArray(parsed)?parsed.filter((x:any)=>x&&typeof x.eventId==="string"&&typeof x.toolId==="string").slice(-100):[];}catch{return [];}
}
function writeQueue(queue:UsagePayload[]):boolean{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(queue.slice(-100)));return true;}catch{return false;}}
async function flushQueue(){
 if(flushing||typeof window==="undefined")return;
 flushing=true;
 try{
  let queue=readQueue();
  while(queue.length){
   const item=queue[0];
   try{
    const response=await fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(item),keepalive:true,credentials:"same-origin"});
    if(!response.ok)break;
    queue=queue.filter(x=>x.eventId!==item.eventId);
    writeQueue(queue);
   }catch{break;}
  }
 }finally{flushing=false;}
}
function flushWithBeacon(){
 if(typeof navigator==="undefined"||typeof navigator.sendBeacon!=="function")return;
 for(const item of readQueue()){
  try{navigator.sendBeacon(ENDPOINT,new Blob([JSON.stringify(item)],{type:"application/json"}));}catch{/* Keep the item queued for the next retry. */}
 }
}
if(typeof window!=="undefined"){
 window.addEventListener("online",()=>void flushQueue());
 window.addEventListener("pageshow",()=>void flushQueue());
 window.addEventListener("pagehide",flushWithBeacon);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")void flushQueue();});
}
/** Store only tool metadata. Never pass answers, input values, result data, IPs, or visitor identifiers. */
export function trackToolUsage(toolId:string,category:UsageCategory,eventType:UsageEvent="complete",locale:"ko"|"en"="ko"){
 if(typeof window==="undefined"||!/^[a-z0-9-]{2,64}$/.test(toolId))return;
 const eventId=typeof crypto!=="undefined"&&"randomUUID" in crypto?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);
 const item:UsagePayload={eventId,toolId,category,eventType,locale};
 const queue=readQueue();
 queue.push(item);
 if(!writeQueue(queue)){void fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(item),keepalive:true,credentials:"same-origin"}).catch(()=>{});return;}
 void flushQueue();
}
export function trackToolUsageStart(toolId:string,category:UsageCategory,locale:"ko"|"en"="ko"){
 try{const key="uw-usage-started:"+toolId+":"+locale;const last=Number(sessionStorage.getItem(key)||0);if(Date.now()-last<3000)return;sessionStorage.setItem(key,String(Date.now()));}catch{}
 trackToolUsage(toolId,category,"start",locale);
}
