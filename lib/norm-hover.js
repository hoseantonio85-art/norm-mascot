// Norm Hover V2 — opt-in experiment. Original idle module and assets unchanged.
// Generates raster hover frames from the exact current idle pose; no body redraw.
const ROOT=new URL('../assets/',import.meta.url);
const SIZE={s:96,m:160,l:256};
const FPS=24,COUNT=72;
const assets=new Map();
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return c}
function atlasConfig(p){return p==='s'?{dir:'s',cell:96,cols:6,per:36,pages:2,count:72}:{dir:'v1',cell:256,cols:8,per:48,pages:3,count:144}}
async function load(p){
 const a=atlasConfig(p);if(!assets.has(a.dir)){
  const promise=Promise.all(Array.from({length:a.pages},async(_,i)=>{
   const response=await fetch(new URL(a.dir+'/spritesheet-'+(i+1)+'.webp',ROOT));
   if(!response.ok)throw Error('Hover atlas unavailable: '+response.status);
   return createImageBitmap(await response.blob());
  })).catch(e=>{assets.delete(a.dir);throw e});assets.set(a.dir,promise)
 }return {a,images:await assets.get(a.dir)}
}
function sourceFrame(src,index,n){
 const {a,images}=src;index=clamp(Math.floor(index||0),0,a.count-1);
 const c=canvas(n),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
 const j=index%a.per;x.drawImage(images[Math.floor(index/a.per)],(j%a.cols)*a.cell,Math.floor(j/a.cols)*a.cell,a.cell,a.cell,0,0,n,n);return c
}
// Find the two actual white eye shapes inside the original face, including a blink.
function eyesOf(c){
 const n=c.width,d=c.getContext('2d').getImageData(0,0,n,n).data,seen=new Uint8Array(n*n),parts=[];
 const x0=Math.floor(n*.25),x1=Math.ceil(n*.75),y0=Math.floor(n*.28),y1=Math.ceil(n*.57);
 function white(i){const k=i*4;return d[k+3]>180&&Math.min(d[k],d[k+1],d[k+2])>200&&Math.max(d[k],d[k+1],d[k+2])-Math.min(d[k],d[k+1],d[k+2])<58}
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let k=y*n+x;if(seen[k]||!white(k))continue;seen[k]=1;const queue=[k];let minX=x,maxX=x,minY=y,maxY=y;
  for(let j=0;j<queue.length;j++){const v=queue[j],xx=v%n,yy=Math.floor(v/n);minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,yy);maxY=Math.max(maxY,yy);
   for(const [nx,ny] of [[xx-1,yy],[xx+1,yy],[xx,yy-1],[xx,yy+1]]){const z=ny*n+nx;if(nx>=x0&&nx<x1&&ny>=y0&&ny<y1&&!seen[z]&&white(z)){seen[z]=1;queue.push(z)}}
  }if(queue.length>=Math.max(3,n*n*.00015))parts.push({minX,maxX,minY,maxY,area:queue.length,cx:(minX+maxX)/2,cy:(minY+maxY)/2});
 }
 const result=parts.filter(p=>p.maxX-p.minX<n*.13&&p.maxY-p.minY<n*.19).sort((a,b)=>b.area-a.area).slice(0,2).sort((a,b)=>a.cx-b.cx);
 if(result.length!==2||result[1].cx-result[0].cx<n*.07)throw Error('Cannot locate original eyes');
 return result;
}
// Replace only the eye patches with a smooth local interpolation of original glass.
function cleanEyes(c,eyes){
 const n=c.width,out=canvas(n),ctx=out.getContext('2d',{willReadFrequently:true});ctx.drawImage(c,0,0);
 const src=ctx.getImageData(0,0,n,n),dst=ctx.getImageData(0,0,n,n),s=src.data,d=dst.data;
 for(const e of eyes){
  const pad=Math.max(2,Math.round(n*.022));const x0=Math.max(1,e.minX-pad),x1=Math.min(n-2,e.maxX+pad),y0=Math.max(1,e.minY-pad),y1=Math.min(n-2,e.maxY+pad);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const k=(y*n+x)*4,l=(y*n+x0-1)*4,r=(y*n+x1+1)*4,tt=(x-x0+1)/(x1-x0+2);
   const edge=Math.min(x-x0+1,x1-x+1,y-y0+1,y1-y+1);const w=ease(edge/Math.max(1,pad*.65));
   for(let ch=0;ch<3;ch++)d[k+ch]=Math.round(s[k+ch]*(1-w)+(s[l+ch]*(1-tt)+s[r+ch]*tt)*w);
  }
 }ctx.putImageData(dst,0,0);return out;
}
function makePose(original){
 const eyes=eyesOf(original);return {original,clean:cleanEyes(original,eyes),eyes,n:original.width,work:canvas(original.width)}
}
function cheek(ctx,x,y,n,a){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.64);
 const r=n*.080,g=ctx.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,'rgba(255,154,182,'+(.78*a)+')');g.addColorStop(.42,'rgba(255,104,161,'+(.48*a)+')');g.addColorStop(1,'rgba(255,100,170,0)');
 ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
}
function render(pose,out,strength,phase,motion=1){
 const n=pose.n,s=clamp(strength),w=pose.work.getContext('2d'),o=out.getContext('2d');
 w.clearRect(0,0,n,n);w.drawImage(pose.original,0,0);
 w.save();w.globalCompositeOperation='source-atop';w.globalAlpha=s;w.drawImage(pose.clean,0,0);w.restore();
 const [left,right]=pose.eyes,mid=(left.cx+right.cx)/2,cy=(left.cy+right.cy)/2,dist=right.cx-left.cx;
 const glow=s*(.87+.13*Math.cos(phase*2*Math.PI*2));
 w.save();w.globalCompositeOperation='source-atop';
 cheek(w,mid-dist*1.03,cy+n*.115,n,glow);cheek(w,mid+dist*1.03,cy+n*.115,n,glow);
 w.globalAlpha=s;w.lineCap='round';w.lineJoin='round';w.lineWidth=n*.026;w.strokeStyle='#f9ffff';w.shadowColor='rgba(190,255,255,.70)';w.shadowBlur=n*.013;
 for(const [i,e] of pose.eyes.entries()){const dx=n*.034,dy=n*.043,sign=i===0?1:-1;w.beginPath();w.moveTo(e.cx-sign*dx,e.cy-dy);w.lineTo(e.cx+sign*dx,e.cy);w.lineTo(e.cx-sign*dx,e.cy+dy);w.stroke()}
 w.restore();
 const t=phase*2*Math.PI,amp=s*motion,dx=n*.010*amp*Math.sin(t*5),dy=n*amp*(-.016+.009*Math.sin(t*2)),angle=amp*(.028*Math.sin(t*3)+.014*Math.sin(t*7));
 o.clearRect(0,0,n,n);o.save();o.translate(n/2+dx,n/2+dy);o.rotate(angle);o.drawImage(pose.work,-n/2,-n/2);o.restore();
}
export async function buildHoverAtlas(preset='s'){
 const n=SIZE[preset];if(!n)throw Error('Unknown preset');
 const src=await load(preset),pose=makePose(sourceFrame(src,0,n)),out=canvas(n),pages=[];
 // 12 entry frames, 48 expression/joy frames, 12 exit frames. Endpoints are original raster.
 for(let page=0;page<2;page++){const c=document.createElement('canvas');c.width=c.height=n*6;const ctx=c.getContext('2d');for(let j=0;j<36;j++){let i=page*36+j;const s=i<12?ease(i/11):i>=60?ease((71-i)/11):1;render(pose,out,s,i/48);ctx.drawImage(out,(j%6)*n,Math.floor(j/6)*n)}pages.push(await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('WebP export failed')),'image/webp',.94)))}
 return {pages,manifest:{preset,fps:FPS,frameCount:COUNT,cell:{width:n,height:n},columns:6,rows:6,entry:[0,11],hold:[12,59],exit:[60,71],source:'Original V1 / S idle raster, pose 0',pages:pages.map((b,i)=>({file:'hover-'+preset+'-'+(i+1)+'.webp',bytes:b.size,frameCount:36,startFrame:i*36}))}}
}
// Existing component remains in control of idle. Hover is a separate raster layer.
export async function attachHover(mascot,{target=mascot,preset=mascot.getAttribute('preset')==='s'?'s':'l'}={}){
 const n=SIZE[preset];if(!n)throw Error('Unknown preset');
 const src=await load(preset),idle=mascot.shadowRoot?.querySelector('canvas');if(!idle)throw Error('Idle canvas missing');
 const out=canvas(n);out.setAttribute('aria-hidden','true');out.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
 if(getComputedStyle(mascot).position==='static')mascot.style.position='relative';mascot.shadowRoot.append(out);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(any-hover: hover) and (any-pointer: fine)');
 let pose=null,raf=0,active=false,wasPaused=false,last=0,strength=0,phase=0,previousPaint=0,disposed=false;
 function reset(){cancelAnimationFrame(raf);raf=0;active=false;pose=null;strength=0;out.style.display='none';idle.style.visibility='';if(!wasPaused)mascot.play();last=0;previousPaint=0}
 function tick(now){
  if(!pose||disposed)return;const dt=last?Math.min(now-last,80):0;last=now;
  strength=clamp(strength+(active?1:-1)*dt/300);phase+=dt/2000;
  if(now-previousPaint>=1000/FPS-2||strength===0){render(pose,out,ease(strength),phase);previousPaint=now}
  if(!active&&strength===0){reset();return}raf=requestAnimationFrame(tick);
 }
 function enter(e,force=false){
  if(disposed||reduced.matches||(!force&&(!fine.matches||e?.pointerType!=='mouse')))return;
  active=true;if(pose)return;
  try{pose=makePose(sourceFrame(src,mascot.frame,n))}catch(err){active=false;console.warn('Norm hover skipped:',err);return}
  wasPaused=mascot.hasAttribute('paused');mascot.pause();strength=0;phase=0;last=0;render(pose,out,0,0);
  idle.style.visibility='hidden';out.style.display='block';raf=requestAnimationFrame(tick)
 }
 function leave(){active=false}
 const onEnter=e=>enter(e),onLeave=()=>leave(),onMotion=()=>{if(reduced.matches&&pose)reset()},onVisibility=()=>{if(document.hidden&&pose)reset()};
 target.addEventListener('pointerenter',onEnter);target.addEventListener('pointerleave',onLeave);target.addEventListener('pointercancel',onLeave);reduced.addEventListener('change',onMotion);document.addEventListener('visibilitychange',onVisibility);
 return {preview:()=>enter(null,true),stop:leave,dispose(){disposed=true;if(pose)reset();out.remove();target.removeEventListener('pointerenter',onEnter);target.removeEventListener('pointerleave',onLeave);target.removeEventListener('pointercancel',onLeave);reduced.removeEventListener('change',onMotion);document.removeEventListener('visibilitychange',onVisibility)}}
}
