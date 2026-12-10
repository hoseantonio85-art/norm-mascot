// Off-main-thread preparation from the exact V4 raster master. No DOM access.
import {separateFrames,PRESETS} from './norm-layered-v4.js?v=4';
const N=256,ROOT=new URL('../assets/',import.meta.url);
async function json(url){const r=await fetch(url,{mode:'cors',credentials:'omit'});if(!r.ok)throw Error('Manifest '+r.status);return r.json()}
async function bitmap(url){const r=await fetch(url,{mode:'cors',credentials:'omit'});if(!r.ok)throw Error('Atlas '+r.status);return createImageBitmap(await r.blob())}
self.onmessage=async({data:{preset}})=>{
 try{
 if(!PRESETS[preset])throw Error('Unknown preset');
 const [v,s]=await Promise.all([json(new URL('v1/animation.json',ROOT)),json(new URL('s/animation.json',ROOT))]);
 if(v.frameCount!==144||v.cell.width!==N||s.sourceFrames.length!==72)throw Error('Source contract changed');
 const atlases=await Promise.all(v.pages.map(p=>bitmap(new URL('v1/'+p.file,ROOT))));
 const c=new OffscreenCanvas(N,N),ctx=c.getContext('2d',{alpha:true,willReadFrequently:true});
 const inputs=v.frames.map(f=>{ctx.clearRect(0,0,N,N);ctx.drawImage(atlases[f.page],f.x,f.y,N,N,0,0,N,N);return ctx.getImageData(0,0,N,N).data});atlases.forEach(i=>i.close());
 const src=separateFrames(inputs),p=PRESETS[preset],indices=preset==='s'?s.sourceFrames:src.frames.map(f=>f.index),cols=6,rows=6,per=36,pages=[],meta=[];
 for(let start=0;start<indices.length;start+=per){const a=new OffscreenCanvas(cols*p.cell,rows*p.cell),x=a.getContext('2d',{alpha:true});x.imageSmoothingQuality='high';for(let j=0;j<Math.min(per,indices.length-start);j++){const f=src.frames[indices[start+j]];ctx.putImageData(new ImageData(f.d,N,N),0,0);x.drawImage(c,(j%cols)*p.cell,Math.floor(j/cols)*p.cell,p.cell,p.cell);meta.push({sourceFrame:f.index,eyes:f.eyes,box:f.box,angle:f.angle})}pages.push(a.transferToImageBitmap())}
 const clean={normalW:src.normalW,normalH:src.normalH,metrics:src.metrics,frames:src.frames.map(({eyes,box,angle,index})=>({eyes,box,angle,index}))};
 self.postMessage({ok:true,data:{src:clean,p,preset,pages,meta,cols,rows,per}},pages);
 }catch(e){self.postMessage({ok:false,error:String(e?.message||e)})}
};
