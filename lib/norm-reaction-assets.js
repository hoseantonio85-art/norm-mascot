// Shared prepared atlas per preset; load in a worker so canvas pixel reconstruction cannot block chat.
const cache=new Map();
export function loadReactionAtlas(preset='s'){
 if(cache.has(preset))return cache.get(preset);
 const task=new Promise((resolve,reject)=>{
  let w,url,timer,settled=false;
  const finish=(err,data)=>{if(settled)return;settled=true;clearTimeout(timer);w?.terminate();if(url)URL.revokeObjectURL(url);err?reject(err):resolve(data)};
  try{
   if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')throw Error('Background preparation unavailable');
   const entry=new URL('./norm-reaction-worker.js?v=1',import.meta.url).href;
   // A same-origin blob bootstrap also supports use from a different Pages repository or app origin.
   url=URL.createObjectURL(new Blob(['import '+JSON.stringify(entry)+';'],{type:'text/javascript'}));
   w=new Worker(url,{type:'module',name:'norm-reactions-'+preset});
   w.onmessage=e=>e.data?.ok?finish(null,e.data.data):finish(Error(e.data?.error||'Atlas preparation failed'));
   w.onerror=e=>finish(Error(e.message||'Worker unavailable'));w.onmessageerror=()=>finish(Error('Invalid atlas response'));
   timer=setTimeout(()=>finish(Error('Atlas preparation timed out')),60000);w.postMessage({preset});
  }catch(e){finish(e)}
 }).catch(e=>{cache.delete(preset);throw e});
 cache.set(preset,task);return task;
}
