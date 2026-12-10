// Shared prepared atlas per preset; load in a worker so canvas pixel reconstruction cannot block chat.
const cache=new Map();
const ROOT=new URL('../assets/reactions/v1/',import.meta.url);
async function loadBaked(preset){
 const url=new URL(preset+'/manifest.json',ROOT),r=await fetch(url,{mode:'cors',credentials:'omit'});
 if(r.status===404)return null;if(!r.ok)throw Error('Prepared manifest '+r.status);
 const m=await r.json(),expected={s:{cell:96,fps:18,loop:'pingpong',count:72},m:{cell:160,fps:24,loop:'repeat',count:144},l:{cell:256,fps:24,loop:'repeat',count:144}}[preset];
 if(m.formatVersion!==1||m.preset!==preset||m.p.cell!==expected.cell||m.p.fps!==expected.fps||m.p.loop!==expected.loop||m.meta.length!==expected.count||m.cols!==6||m.rows!==6||m.per!==36||m.pages.length!==Math.ceil(expected.count/36)||m.src.frames.length!==144||m.src.metrics.alphaChanged!==0||m.src.metrics.outsideChanged!==0)throw Error('Invalid prepared atlas manifest');
 const pages=[];
 try{for(const entry of m.pages){if(!/^body-\d+\.webp$/.test(entry.file))throw Error('Invalid atlas filename');const r=await fetch(new URL(entry.file,url),{mode:'cors',credentials:'omit'});if(!r.ok)throw Error('Prepared atlas '+r.status);const i=await createImageBitmap(await r.blob());pages.push(i);if(i.width!==m.p.cell*m.cols||i.height!==m.p.cell*m.rows)throw Error('Prepared atlas dimensions')}
 return {src:m.src,p:m.p,preset,pages,meta:m.meta,cols:m.cols,rows:m.rows,per:m.per};
 }catch(e){pages.forEach(i=>i.close());throw e}
}
export function loadReactionAtlas(preset='s'){
 if(cache.has(preset))return cache.get(preset);
 const task=(async()=>{try{const d=await loadBaked(preset);if(d)return d}catch(e){console.warn('Prepared Norm atlas unavailable; using background preparation.',e)}return new Promise((resolve,reject)=>{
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
 })})().catch(e=>{cache.delete(preset);throw e});
 cache.set(preset,task);return task;
}
