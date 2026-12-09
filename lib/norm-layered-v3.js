// Norm V3 — isolated experimental raster body + SVG face + optional glass arm.
// Existing V1/S atlases are read only. The cleaned master is derived once from a blink.
const ROOT=new URL('../assets/',import.meta.url);
export const PRESETS=Object.freeze({
 s:Object.freeze({cell:96,count:72,fps:18,cols:6,rows:6,optical:72}),
 m:Object.freeze({cell:160,count:144,fps:24,cols:6,rows:6}),
 l:Object.freeze({cell:256,count:144,fps:24,cols:6,rows:6})
});
const NS='http://www.w3.org/2000/svg',N=256,TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function ctx(c){return c.getContext('2d',{alpha:true,willReadFrequently:true})}
function el(name,attrs={},parent){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e}
function imageData(c){return ctx(c).getImageData(0,0,c.width,c.height)}
function bbox(c){const n=c.width,d=imageData(c).data;let x0=n,y0=n,x1=-1,y1=-1;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(d[(y*n+x)*4+3]>=160){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}if(x1<0)throw Error('Empty original frame');return {cx:(x0+x1+1)/2,cy:(y0+y1+1)/2,dimension:Math.max(x1-x0+1,y1-y0+1),x0,y0,x1,y1}}
async function readAtlas(url){const im=new Image();im.src=url;await im.decode();return im}
let masterPromise;
function frame(atlas,i){const c=canvas(N);ctx(c).drawImage(atlas,(i%8)*N,Math.floor(i/8)*N,N,N,0,0,N,N);return c}
// Restrict detection to the two white emissive eye shapes, never the outer highlights.
function detectEyes(c){
 const n=c.width,d=imageData(c).data,seen=new Uint8Array(n*n),parts=[];
 const x0=Math.floor(n*.30),x1=Math.ceil(n*.70),y0=Math.floor(n*.30),y1=Math.ceil(n*.56);
 const white=k=>{const i=k*4,r=d[i],g=d[i+1],b=d[i+2];return d[i+3]>180&&Math.min(r,g,b)>195&&Math.max(r,g,b)-Math.min(r,g,b)<65};
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const k=y*n+x;if(seen[k]||!white(k))continue;const q=[k];seen[k]=1;let minX=x,maxX=x,minY=y,maxY=y;
  for(let j=0;j<q.length;j++){let i=q[j],xx=i%n,yy=Math.floor(i/n);minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,yy);maxY=Math.max(maxY,yy);
   for(const [a,b] of [[xx-1,yy],[xx+1,yy],[xx,yy-1],[xx,yy+1]])if(a>=x0&&a<x1&&b>=y0&&b<y1){const z=b*n+a;if(!seen[z]&&white(z)){seen[z]=1;q.push(z)}}}
  const w=maxX-minX+1,h=maxY-minY+1;if(q.length>=5&&w<n*.11&&h<n*.19)parts.push({minX,maxX,minY,maxY,w,h,cx:(minX+maxX+1)/2,cy:(minY+maxY+1)/2,area:q.length});
 }
 let best=null,score=Infinity;
 for(const a of parts)for(const b of parts){const gap=b.cx-a.cx;if(gap<n*.075||gap>n*.27||Math.abs(a.cy-b.cy)>n*.055)continue;
  const s=Math.abs((a.cx+b.cx)/2-n*.5)+Math.abs((a.cy+b.cy)/2-n*.43)*.5+Math.abs(a.area-b.area)*.035-Math.min(a.area,b.area)*.025;
  if(s<score){score=s;best=[a,b]}
 }return best
}
// One-time harmonic restoration of the tiny blink patches. Boundary pixels and all alpha are fixed.
// This is a derived master, not the original unoccluded artwork.
function restore(c,eyes){
 const out=canvas(N),x=ctx(out);x.drawImage(c,0,0);const im=x.getImageData(0,0,N,N),d=im.data;
 const work=new Float32Array(d);
 for(const eye of eyes){
  const pad=6,x0=Math.max(1,eye.minX-pad),x1=Math.min(N-2,eye.maxX+pad),y0=Math.max(1,eye.minY-pad),y1=Math.min(N-2,eye.maxY+pad);
  for(let y=y0;y<=y1;y++)for(let a=x0;a<=x1;a++){const i=(y*N+a)*4,l=(y*N+x0-1)*4,r=(y*N+x1+1)*4,t=(a-x0+1)/(x1-x0+2);for(let ch=0;ch<3;ch++)work[i+ch]=lerp(d[l+ch],d[r+ch],t)}
  for(let it=0;it<160;it++)for(let y=y0;y<=y1;y++)for(let a=x0;a<=x1;a++){const i=(y*N+a)*4;for(let ch=0;ch<3;ch++)work[i+ch]=(work[i-4+ch]+work[i+4+ch]+work[i-4*N+ch]+work[i+4*N+ch])*.25}
  for(let y=y0;y<=y1;y++)for(let a=x0;a<=x1;a++){const i=(y*N+a)*4;for(let ch=0;ch<3;ch++)d[i+ch]=Math.round(work[i+ch])}
 }x.putImageData(im,0,0);return out
}
export function getMaster(){
 if(!masterPromise)masterPromise=(async()=>{
  const atlas=await readAtlas(new URL('v1/spritesheet-1.webp',ROOT).href);
  const first=frame(atlas,0),open=detectEyes(first);if(!open)throw Error('Original open eyes not detected');
  let chosen=null;for(let i=0;i<18;i++){const c=frame(atlas,i),eyes=detectEyes(c);if(!eyes)continue;const b=bbox(c);
   const area=eyes.reduce((s,e)=>s+e.area,0),gap=eyes[1].cx-eyes[0].cx,openGap=open[1].cx-open[0].cx;
   if(Math.abs(gap-openGap)>N*.035)continue;
   if(!chosen||area<chosen.area)chosen={c,eyes,area,index:i,b};
  }
  if(!chosen)throw Error('No registered blink pose found');
  const body=restore(chosen.c,chosen.eyes),b=bbox(body),baseline=bbox(first);
  const before=imageData(chosen.c).data,after=imageData(body).data;let changed=0,alphaChanged=0;
  for(let i=0;i<before.length;i+=4){if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2])changed++;if(before[i+3]!==after[i+3])alphaChanged++}
  if(alphaChanged)throw Error('Unexpected alpha modification');
  return {body,source:chosen.c,sourceFrame:chosen.index,original:first,b,baseline,changed,alphaChanged,eyeArea:chosen.area,eyes:chosen.eyes.map((e,i)=>({x:e.cx,y:e.cy,w:open[i].w,h:open[i].h}))};
 })().catch(e=>{masterPromise=null;throw e});return masterPromise
}
// Normalization is shared between body and face. S uses the existing 72px optical contract;
// M/L preserve the V1 frame-zero silhouette calibration (M is a candidate).
function registration(master,preset){const p=PRESETS[preset],target=p.optical?p.optical/p.cell*N:master.baseline.dimension;const scale=target/master.b.dimension;const cx=p.optical?N/2:master.baseline.cx,cy=p.optical?N/2:master.baseline.cy;return {scale,cx,cy,dx:cx-master.b.cx*scale,dy:cy-master.b.cy*scale,target}}
function normalized(master,preset){const n=PRESETS[preset].cell,c=canvas(n),x=ctx(c),r=registration(master,preset),k=n/N;x.imageSmoothingQuality='high';x.drawImage(master.body,r.dx*k,r.dy*k,N*r.scale*k,N*r.scale*k);return c}
function poseAt(t){return {dx:1.9*Math.sin(TAU*t/6),dy:3.1*Math.sin(TAU*t/3.5),angle:1.0*Math.sin(TAU*t/6+.3)}}
function loopPose(i,p){const t=i/p.count*TAU;return {dx:1.9*Math.sin(t),dy:3.1*Math.sin(t*2),angle:1.0*Math.sin(t+.3)}}
function drawPose(x,base,p,pose,ox=0,oy=0){const k=p.cell/N;x.save();x.translate(ox+p.cell/2+pose.dx*k,oy+p.cell/2+pose.dy*k);x.rotate(pose.angle*Math.PI/180);x.drawImage(base,-p.cell/2,-p.cell/2);x.restore()}
const bodyCache=new Map();
export async function buildBody(preset){
 if(!PRESETS[preset])throw Error('Unknown preset '+preset);
 if(bodyCache.has(preset))return bodyCache.get(preset);
 const promise=(async()=>{const master=await getMaster(),p=PRESETS[preset],base=normalized(master,preset),reg=registration(master,preset),pages=[],poses=[];
  for(let start=0;start<p.count;start+=p.cols*p.rows){const page=canvas(p.cell*p.cols,p.cell*p.rows),x=page.getContext('2d');x.imageSmoothingQuality='high';
   for(let j=0;j<Math.min(p.cols*p.rows,p.count-start);j++){const pose=loopPose(start+j,p);poses.push(pose);drawPose(x,base,p,pose,(j%p.cols)*p.cell,Math.floor(j/p.cols)*p.cell)}
   pages.push(page)
  }return {master,preset,p,base,reg,pages,poses,eyes:master.eyes.map(e=>({x:e.x*reg.scale+reg.dx,y:e.y*reg.scale+reg.dy,w:e.w*reg.scale,h:e.h*reg.scale}))}
 })().catch(e=>{bodyCache.delete(preset);throw e});bodyCache.set(preset,promise);return promise
}
const blob=(c,type='image/png',quality)=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Encoding failed')),type,quality));
export async function exportBody(preset){
 const d=await buildBody(preset),{p,reg,master}=d,files=[];
 for(let i=0;i<d.pages.length;i++){const name='body-'+preset+'-'+(i+1)+'.webp',b=await blob(d.pages[i],'image/webp',.96);if(b.type!=='image/webp')throw Error('WebP encoder unavailable');files.push({name,blob:b,startFrame:i*p.cols*p.rows,frameCount:Math.min(p.cols*p.rows,p.count-i*p.cols*p.rows)})}
 const meta={name:'Norm body-only V3 candidate',preset,cell:{width:p.cell,height:p.cell},fps:p.fps,frameCount:p.count,columns:p.cols,rows:p.rows,loop:'repeat',source:'assets/v1/spritesheet-1.webp',sourceBlinkFrame:master.sourceFrame,changedRgbPixels:master.changed,alphaChangedPixels:master.alphaChanged,registration:reg,eyeAnchors:d.eyes,poses:d.poses,pages:files.map(f=>({file:f.name,bytes:f.blob.size,startFrame:f.startFrame,frameCount:f.frameCount}))};
 return [...files,{name:'body-'+preset+'.json',blob:new Blob([JSON.stringify(meta,null,2)],{type:'application/json'})},{name:'body-master-256.png',blob:await blob(master.body)}]
}
let uid=0;
function makeOverlay(parent,d){
 const id='n3-'+(++uid),svg=el('svg',{viewBox:'0 0 256 256','aria-hidden':'true',class:'v3-overlay'},parent),defs=el('defs',{},svg);
 const blush=el('radialGradient',{id:id+'-blush'},defs);for(const [offset,color,opacity] of [[0,'#ffb0ca',.80],[.36,'#fa82b1',.58],[.72,'#e76ca9',.18],[1,'#e76ca9',0]])el('stop',{offset,'stop-color':color,'stop-opacity':opacity},blush);
 const armG=el('linearGradient',{id:id+'-arm',x1:'0%',y1:'0%',x2:'90%',y2:'100%'},defs);
 for(const [offset,color,opacity] of [[0,'#dcffbf',.96],[.25,'#79ebc1',.94],[.56,'#11b7c8',.88],[.82,'#268bdc',.85],[1,'#8f79df',.92]])el('stop',{offset,'stop-color':color,'stop-opacity':opacity},armG);
 const arm=el('g',{class:'v3-arm',opacity:0},svg),shape=el('g',{},arm);
 // Optional soft glass flipper: a test gesture, not a change to the canonical silhouette.
 el('path',{d:'M -9 3 C -12 -7 -8 -15 1 -18 C 9 -20 17 -16 18 -7 C 20 2 12 13 4 17 C -3 20 -8 13 -9 3 Z',fill:'url(#'+id+'-arm)',stroke:'#c9ffef','stroke-opacity':.6,'stroke-width':1.2},shape);
 el('path',{d:'M -5 -8 Q -2 -15 6 -14',fill:'none',stroke:'#f5fff3','stroke-opacity':.7,'stroke-width':2.8,'stroke-linecap':'round'},shape);
 const group=el('g',{},svg),cheeks=el('g',{opacity:0},group),eyes=el('g',{'stroke-linecap':'round','stroke-linejoin':'round',fill:'none',stroke:'#faffff'},group);
 const [left,right]=d.eyes,mid=(left.x+right.x)/2,cy=(left.y+right.y)/2,gap=right.x-left.x;
 for(const s of [-1,1])el('ellipse',{cx:mid+s*gap*.86,cy:cy+21,rx:19,ry:12,fill:'url(#'+id+'-blush)'},cheeks);
 const eyePaths=d.eyes.map(()=>el('path',{},eyes));return {svg,group,cheeks,eyes,eyePaths,arm,shape}
}
export async function mountV3(host,{preset='s',size=53}={}){
 const d=await buildBody(preset),{p,poses,pages}=d;host.replaceChildren();host.style.width=size+'px';host.style.height=size+'px';host.classList.add('v3-host');
 const rotor=document.createElement('div');rotor.className='v3-rotor';host.append(rotor);
 // Arm behind the body: move its SVG into a separate positioned layer.
 const body=canvas(p.cell);body.className='v3-body';rotor.append(body);
 const face=makeOverlay(rotor,d);const armSvg=el('svg',{viewBox:'0 0 256 256','aria-hidden':'true',class:'v3-arm-layer'},rotor);armSvg.append(face.arm);rotor.insertBefore(armSvg,body);
 // Move definitions used by the hand into the same SVG to support all browsers.
 const armGradient=face.svg.querySelector('linearGradient');const armDefs=el('defs',{},armSvg);armDefs.append(armGradient);
 const x=body.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(any-hover:hover) and (any-pointer:fine)');
 let hovered=false,forced=false,showFace=true,showArm=false,paused=false,visible=true,active=true,raf=0,last=0,clock=0,emotion=0,wave=0,idx=-1,waveUntil=0,look=false;
 const paintBody=i=>{const page=pages[Math.floor(i/(p.cols*p.rows))],j=i%(p.cols*p.rows);x.clearRect(0,0,p.cell,p.cell);x.drawImage(page,(j%p.cols)*p.cell,Math.floor(j/p.cols)*p.cell,p.cell,p.cell,0,0,p.cell,p.cell)};
 function paint(){
  const frame=Math.floor(clock*p.fps)%p.count,pose=poses[frame];if(idx!==frame){paintBody(frame);idx=frame}
  const e=smooth(emotion),s=reduced.matches?0:e,phase=clock*TAU;
  const dx=s*(1.15*Math.sin(phase*7)+.4*Math.sin(phase*11)),dy=s*(-2.3+1.1*Math.sin(phase*3.4)),angle=s*(1.3*Math.sin(phase*4.7)+.6*Math.sin(phase*8.2));
  rotor.style.transform='translate('+dx/256*100+'%,'+dy/256*100+'%) rotate('+angle+'deg)';
  const transform='translate('+pose.dx+' '+pose.dy+') rotate('+pose.angle+' 128 128)';face.group.setAttribute('transform',transform);face.arm.setAttribute('transform',transform);
  face.group.setAttribute('opacity',showFace?1:0);face.cheeks.setAttribute('opacity',e*(.90+.10*Math.sin(phase*2)));
  const blinkPhase=(clock+.8)%4.8,blink=blinkPhase<.18?1-Math.sin(Math.PI*blinkPhase/.18)*.96:1;
  const gaze=look?5*Math.sin(phase/4):2.6*Math.sin(phase/6);
  d.eyes.forEach((v,i)=>{const sign=i===0?1:-1,cx=v.x+gaze*(1-e),cy=v.y;
   const stroke=lerp(v.w,Math.max(5.8,v.w*.58),e),idleHalf=Math.max(1,(v.h-v.w)/2)*blink;
   const hh=lerp(idleHalf,9.3,e),spread=8.4*e;
   face.eyePaths[i].setAttribute('stroke-width',stroke);face.eyePaths[i].setAttribute('d','M '+(cx-sign*spread)+' '+(cy-hh)+' L '+(cx+sign*spread)+' '+cy+' L '+(cx-sign*spread)+' '+(cy+hh));
  });
  const a=showArm?1:0,amp=reduced.matches?0:wave;face.arm.setAttribute('opacity',a);
  const handX=d.reg.cx+d.reg.target*.41,handY=d.reg.cy+d.reg.target*.09;
  face.shape.setAttribute('transform','translate('+handX+' '+handY+') rotate('+(-22-amp*(28+24*Math.sin(phase*3)))+') translate(9 -11)');
 }
 function running(){return active&&visible&&!document.hidden&&!paused&&!reduced.matches}
 function schedule(){if(running()&&!raf)raf=requestAnimationFrame(tick)}
 function tick(now){raf=0;if(!running()){last=0;return}const dt=last?Math.min(.08,(now-last)/1000):0;last=now;clock+=dt;const want=hovered||forced?1:0;emotion=clamp(emotion+(want?1:-1)*dt/.27);const waving=clock<waveUntil;wave=clamp(wave+(waving?1:-1)*dt/.24);paint();schedule()}
 const enter=e=>{if(fine.matches&&e.pointerType==='mouse'&&!reduced.matches){hovered=true;schedule()}},leave=()=>{hovered=false};
 host.addEventListener('pointerenter',enter);host.addEventListener('pointerleave',leave);host.addEventListener('pointercancel',leave);
 const sync=()=>{if(!running()){cancelAnimationFrame(raf);raf=0;last=0;if(reduced.matches){hovered=false;forced=false;emotion=wave=0;clock=0;paint()}}else schedule()};
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});observer.observe(host);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 paint();schedule();
 return {data:d,preview(on=true){if(reduced.matches)return;forced=on;schedule()},setFace(on){showFace=on;paint()},setArm(on){showArm=on;paint()},wave(){showArm=true;if(!reduced.matches){waveUntil=clock+2.2;schedule()}paint()},setLook(on){look=on;paint()},pause(on){paused=on;sync();paint()},destroy(){active=false;sync();observer.disconnect();document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);host.removeEventListener('pointerenter',enter);host.removeEventListener('pointerleave',leave);host.removeEventListener('pointercancel',leave);host.replaceChildren()}}
}
