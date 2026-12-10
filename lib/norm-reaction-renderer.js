// Norm emotion experiment. Reuses accepted V4 body preparation and original frame order.
import {loadReactionAtlas} from './norm-reaction-assets.js?v=1';
const NS='http://www.w3.org/2000/svg',clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export const EXPRESSIONS=Object.freeze(['idle','joy-a','smile','hearts','surprise','concern','magic','sleep']);
const DURATION={idle:300,'joy-a':280,smile:550,hearts:330,surprise:210,concern:340,magic:330,sleep:650};
const MAGIC_PERIOD=2.7,HEART_PERIOD=2.35,HEART='M0 .94 C-.18 .75 -1 .20 -1 -.31 C-1 -.91 -.37 -1.14 0 -.63 C .37 -1.14 1 -.91 1 -.31 C1 .20 .18 .75 0 .94 Z',STAR='M0 -1 C .16 -.35 .35 -.16 1 0 C .35 .16 .16 .35 0 1 C -.16 .35 -.35 .16 -1 0 C -.35 -.16 -.16 -.35 0 -1 Z';
const SPARKS=[{x:-1,y:-.10,dx:-.23,dy:-.68,r:12,delay:0,life:1.55,rot:-22,c:'#c8fff0'},{x:1,y:.04,dx:.27,dy:-.78,r:15,delay:.16,life:1.6,rot:24,c:'#83eadf'},{x:.58,y:-.79,dx:.20,dy:-.37,r:13,delay:.43,life:1.45,rot:20,c:'#a58ae9',edge:'#8a6acb',upper:true},{x:-.65,y:.30,dx:-.38,dy:-.84,r:8,delay:.52,life:1.55,rot:-19,c:'#98dfdb'},{x:.08,y:-1.04,dx:-.16,dy:-.24,r:12,delay:.76,life:1.45,rot:15,c:'#47c9b9',edge:'#279b95',upper:true}];
export function sparkPose(spec,seconds){const u=clamp((seconds-spec.delay)/spec.life),a=ease(u/.19)*(1-ease((u-(spec.upper?.70:.56))/(spec.upper?.30:.44)));return {x:spec.x+spec.dx*ease(u),y:spec.y+spec.dy*(.25*u+.75*ease(u)),scale:spec.r*(.28+.85*ease(u/.22))*(1-.63*ease((u-(spec.upper?.66:.48))/(spec.upper?.34:.52))),opacity:a,angle:spec.rot*ease(u)}}
// 7 hearts: 5 upper/side, 2 smaller lower-side. Each burst expands from the glass perimeter.
const HEARTS=[{deg:-156,r:10,delay:0,life:1.55,rot:-22,c:'#ff9ecb'},{deg:-121,r:12,delay:.045,life:1.6,rot:-16,c:'#ffc2e4'},{deg:-88,r:9,delay:.09,life:1.5,rot:9,c:'#f5a1d6'},{deg:-51,r:12,delay:.035,life:1.63,rot:18,c:'#ffb2da'},{deg:-15,r:11,delay:.08,life:1.56,rot:23,c:'#ed99d6'},{deg:37,r:6,delay:.10,life:1.35,rot:14,c:'#ffcce7'},{deg:145,r:6,delay:.12,life:1.4,rot:-16,c:'#ffcce7'}];
export function heartPose(q,seconds){const u=clamp((seconds-q.delay)/q.life),a=q.deg*Math.PI/180,lower=Math.sin(a)>0,k=1-Math.pow(1-u,2.4),start=.88/(Math.abs(Math.cos(a))+Math.abs(Math.sin(a))),travel=lower?.36:.68,dist=start+travel*k;return {x:Math.cos(a)*dist,y:Math.sin(a)*dist-.13*u,scale:q.r*(.28+.85*ease(u/.13))*(1-.64*ease((u-.35)/.65)),opacity:ease(u/.095)*(1-ease((u-.43)/.57)),angle:q.rot*k}}
// Soft sleep: a small vector Z trail, spaced in time, not a new sprite or body trajectory.
const SLEEP_PERIOD=4.2,Z_PATH='M-.68 -.66 H.68 L-.68 .66 H.68';
const SLEEP_Z=[{delay:0,life:2.1,r:8,c:'#54b4b2'},{delay:.66,life:2.12,r:10,c:'#6d98ca'},{delay:1.32,life:2.14,r:12,c:'#9b83d4'}];
export function sleepPose(q,seconds){const u=clamp((seconds-q.delay)/q.life),k=ease(u);return {x:.63+.39*k,y:-.62-.48*(.3*u+.7*k),scale:q.r*(.65+.35*ease(u/.28))*(1-.18*ease((u-.66)/.34)),opacity:ease(u/.20)*(1-ease((u-.64)/.36)),angle:-9+17*k}}
export function loopPhase(age,period){return Number.isFinite(age)?((age%period)+period)%period:0}
function svg(name,attrs={},parent){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent?.append(e);return e}
function segment(a,b,c){return [a[0],a[1],lerp(a[0],b[0],1/3),lerp(a[1],b[1],1/3),lerp(a[0],b[0],2/3),lerp(a[1],b[1],2/3),b[0],b[1],lerp(b[0],c[0],1/3),lerp(b[1],c[1],1/3),lerp(b[0],c[0],2/3),lerp(b[1],c[1],2/3),c[0],c[1]]}
function eyePose(name,v,normalW,normalH,side){
 const width=Math.min(v.w,v.h),half=Math.max(0,(v.h-width)/2),closed=Math.max(0,(v.w-v.h)/2);
 if(name==='sleep'){const w=Math.max(9,normalW*.79),h=2.8;return {points:[-w,-h,-w*.70,h,-w*.34,h,0,h,w*.34,h,w*.70,h,w,-h],stroke:Math.max(3.8,normalW*.34),blush:0}}
 if(name==='joy-a')return {points:segment([-side*9,-9.5],[side*9,0],[-side*9,9.5]),stroke:Math.max(6,normalW*.6),blush:1};
 if(name==='magic'||name==='hearts'){const h=Math.max(2,normalH*.09);return {points:segment([0,-h],[0,0],[0,h]),stroke:Math.max(11,normalW*1.35),blush:0}}
 if(name==='surprise'){const h=Math.max(2,normalH*.09);return {points:segment([0,-h],[0,0],[0,h]),stroke:Math.max(11,normalW*1.35),blush:0}}
 if(name==='concern'){const h=Math.max(6,normalH*.30),w=Math.max(4,normalW*.40);return {points:segment([side*w,-h],[0,0],[-side*w,h]),stroke:Math.max(7,normalW*.82),blush:0}}
 return {points:v.w>v.h?segment([-closed,0],[0,0],[closed,0]):segment([0,-half],[0,0],[0,half]),stroke:Math.max(2,width),blush:0};
}
export function transitionWeights(from,to,t){const e=ease(t);return EXPRESSIONS.map((_,i)=>lerp(from[i],to[i],e))}
function targetWeights(name){return EXPRESSIONS.map(s=>s===name?1:0)}
function blendPose(weights,v,normalW,normalH,side){const r={points:Array(14).fill(0),stroke:0,blush:0};EXPRESSIONS.forEach((name,i)=>{if(!weights[i])return;const p=eyePose(name,v,normalW,normalH,side);p.points.forEach((x,j)=>r.points[j]+=x*weights[i]);r.stroke+=p.stroke*weights[i];r.blush+=p.blush*weights[i]});return r}
// Total additional eye-center distance in CSS pixels at the chosen preview size.
export function eyeSpread(weights,size,preset){const strong={s:2,m:3,l:4}[preset]||4,soft={s:1,m:1.5,l:2}[preset]||2;return 128/size*(strong*(weights[EXPRESSIONS.indexOf('magic')]+weights[EXPRESSIONS.indexOf('hearts')])+soft*(weights[EXPRESSIONS.indexOf('joy-a')]+weights[EXPRESSIONS.indexOf('smile')]))}
export function smilePose(weight,gap){const t=clamp(weight),half=Math.min(22,Math.max(14,gap*.51))*t,depth=10*t;return {d:'M '+(-half)+' 0 C '+(-half*.59)+' '+depth+' '+(half*.59)+' '+depth+' '+half+' 0',opacity:ease(t/.45),stroke:5.2*t}}
function pathD(p){return 'M '+p[0]+' '+p[1]+' C '+p.slice(2,8).join(' ')+' C '+p.slice(8,14).join(' ')}
let uid=0;
export async function mountEmotions(host,{preset='s',size=53}={}){
 const d=await loadReactionAtlas(preset),{p,meta,src}=d;host.replaceChildren();host.style.cssText='position:relative;display:block;width:'+size+'px;height:'+size+'px;flex:none;aspect-ratio:1';
 const body=document.createElement('canvas');body.width=body.height=p.cell;body.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';host.append(body);const x=body.getContext('2d',{alpha:true});
 const face=svg('svg',{viewBox:'0 0 256 256','aria-hidden':'true',style:'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none'},host);
 const id='emotion53-'+(++uid),defs=svg('defs',{},face);
 const gradient=svg('radialGradient',{id:id+'-mint'},defs);
 for(const [offset,color,opacity] of [[0,'#f8fffc',.94],[.20,'#e1fff5',.85],[.50,'#9af9e6',.59],[.80,'#64e9e3',.17],[1,'#64e9e3',0]])svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},gradient);
 const glow=svg('g',{opacity:0},face),spots=[svg('ellipse',{rx:26,ry:15,fill:'url(#'+id+'-mint)'},glow),svg('ellipse',{rx:26,ry:15,fill:'url(#'+id+'-mint)'},glow)];
 const g=svg('g',{fill:'none',stroke:'#faffff','stroke-linecap':'round','stroke-linejoin':'round'},face),eyes=[svg('path',{},g),svg('path',{},g)];
 const mouth=svg('path',{'data-part':'smile',fill:'none',stroke:'#faffff','stroke-linecap':'round','stroke-linejoin':'round',opacity:0},face);
 const stars=svg('g',{fill:'#faffff',opacity:0},face),starEyes=[svg('path',{d:STAR},stars),svg('path',{d:STAR},stars)];
 const heartEyesGroup=svg('g',{fill:'#fff4fb',opacity:0},face),heartEyes=[svg('path',{d:HEART},heartEyesGroup),svg('path',{d:HEART},heartEyesGroup)];
 const particleGroup=svg('g',{},face),particles=SPARKS.map(q=>svg('path',{d:STAR,fill:q.c,opacity:0,stroke:q.edge||'#e8fff9','stroke-width':q.upper?.065:.025,'stroke-linejoin':'round'},particleGroup));
 const heartParticles=HEARTS.map(q=>svg('path',{d:HEART,fill:q.c,opacity:0,stroke:'#fff0fa','stroke-width':.035},particleGroup));
 const sleepParticles=SLEEP_Z.map(q=>svg('path',{d:Z_PATH,fill:'none',opacity:0,stroke:q.c,'stroke-width':.26,'stroke-linecap':'round','stroke-linejoin':'round'},particleGroup));
 // Stabilize sleeping eyelids against the original gaze offsets; preserve the frame's body center and roll.
 const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];const rest=src.frames[0].eyes.map((_,j)=>{const a=src.frames.map(f=>{const v=f.eyes[j],dx=v.x-f.box.x,dy=v.y-f.box.y,c=Math.cos(f.angle),s=Math.sin(f.angle);return {x:(dx*c+dy*s)/f.box.w,y:(-dx*s+dy*c)/f.box.h}});return {x:median(a.map(v=>v.x)),y:median(a.map(v=>v.y))}});
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,last=0,raf=0,visible=true,active=true,paused=false,idx=-1,scrub=null,weights=targetWeights('idle'),from=weights.slice(),to=weights.slice(),elapsed=0,duration=0,current='idle',factor=1,magicAge=0,heartAge=0,sleepAge=0;
 function paint(){const count=meta.length,period=p.loop==='pingpong'?2*(count-1):count,k=scrub===null?Math.floor(clock*p.fps)%period:scrub,i=k<count?k:period-k,f=meta[i];if(i!==idx){x.clearRect(0,0,p.cell,p.cell);const j=i%d.per;x.drawImage(d.pages[Math.floor(i/d.per)],(j%d.cols)*p.cell,Math.floor(j/d.cols)*p.cell,p.cell,p.cell,0,0,p.cell,p.cell);idx=i}
 const angle=f.angle*180/Math.PI,mid=(f.eyes[0].x+f.eyes[1].x)/2,gap=f.eyes[1].x-f.eyes[0].x,magic=weights[EXPRESSIONS.indexOf('magic')],hearts=weights[EXPRESSIONS.indexOf('hearts')],sleep=weights[EXPRESSIONS.indexOf('sleep')],smile=weights[EXPRESSIONS.indexOf('smile')],spread=eyeSpread(weights,size,preset);
 const pulse=motion.matches?1:.94+.06*Math.sin(clock*Math.PI*2.7),starAlpha=ease((magic-.12)/.76),heartAlpha=ease((hearts-.12)/.76);
 // The glass and face share a small temporary lift. The original sprite clock is untouched.
 const lift=motion.matches||paused?0:magic*2.1;const transform='translateY('+(-lift)+'%)';body.style.transform=transform;face.style.transform=transform;
 const breathe=motion.matches||paused?1:.965+.035*Math.cos(2*Math.PI*sleepAge/(SLEEP_PERIOD*1000));body.style.filter=sleep>0?'brightness('+lerp(1,breathe,sleep)+')':'none';
 g.setAttribute('opacity',Math.max(0,1-starAlpha-heartAlpha));stars.setAttribute('opacity',starAlpha);heartEyesGroup.setAttribute('opacity',heartAlpha);
 for(let j=0;j<2;j++){
  const v=f.eyes[j],side=j===0?1:-1,r=blendPose(weights,v,src.normalW,src.normalH,side);
  const c=Math.cos(f.angle),sn=Math.sin(f.angle),rx=rest[j].x*f.box.w,ry=rest[j].y*f.box.h,dx=-side*spread*c,dy=-side*spread*sn,ex=lerp(v.x,f.box.x+rx*c-ry*sn,sleep)+dx,ey=lerp(v.y,f.box.y+rx*sn+ry*c,sleep)+dy;
  eyes[j].setAttribute('stroke-width',r.stroke);eyes[j].setAttribute('transform','translate('+ex+' '+ey+') rotate('+angle+')');eyes[j].setAttribute('d',pathD(r.points));
  spots[j].setAttribute('cx',mid+(j===0?-1:1)*gap*.87);spots[j].setAttribute('cy',v.y+22);
  const radius=Math.min(gap*.39,Math.max(13,src.normalW*.94));
  const size=radius*(.54+.46*ease(magic));
  starEyes[j].setAttribute('transform','translate('+ex+' '+ey+') rotate('+angle+') scale('+size+' '+(size*1.12)+')');
  const hSize=Math.min(gap*.42,Math.max(13,src.normalW*1.08))*(.62+.38*ease(hearts));heartEyes[j].setAttribute('transform','translate('+ex+' '+ey+') rotate('+angle+') scale('+hSize+')');
 }
 const m=smilePose(smile,gap),my=(f.eyes[0].y+f.eyes[1].y)/2,offset=Math.max(26,src.normalH*.91);
 mouth.setAttribute('transform','translate('+(mid-Math.sin(f.angle)*offset)+' '+(my+Math.cos(f.angle)*offset)+') rotate('+angle+')');mouth.setAttribute('d',m.d);mouth.setAttribute('stroke-width',m.stroke);mouth.setAttribute('opacity',m.opacity);
 glow.setAttribute('opacity',weights[EXPRESSIONS.indexOf('joy-a')]*pulse);
 // Particles rise beyond the glass silhouette but never alter the layout or body pose.
 const box=f.box,rx=box.w*.5,ry=box.h*.5;
 for(const [i,q] of SPARKS.entries()){
  const a=sparkPose(q,loopPhase(magicAge/1000,MAGIC_PERIOD)),alpha=(motion.matches||paused?0:a.opacity)*Math.min(1,magic*2.5);
  particles[i].setAttribute('opacity',alpha);
  if(alpha>0)particles[i].setAttribute('transform','translate('+(box.x+a.x*rx)+' '+(box.y+a.y*ry)+') rotate('+a.angle+') scale('+a.scale+')');
 }
 for(const [i,q] of HEARTS.entries()){
  const a=heartPose(q,loopPhase(heartAge/1000,HEART_PERIOD)),alpha=(motion.matches||paused?0:a.opacity)*Math.min(1,hearts*2.5);
  heartParticles[i].setAttribute('opacity',alpha);
  if(alpha>0)heartParticles[i].setAttribute('transform','translate('+(box.x+a.x*rx)+' '+(box.y+a.y*ry)+') rotate('+a.angle+') scale('+a.scale+')');
 }
 for(const [i,q] of SLEEP_Z.entries()){
  const a=sleepPose(q,loopPhase(sleepAge/1000,SLEEP_PERIOD)),alpha=(motion.matches||paused?0:a.opacity)*sleep;
  sleepParticles[i].setAttribute('opacity',alpha);
  if(alpha>0)sleepParticles[i].setAttribute('transform','translate('+(box.x+a.x*rx)+' '+(box.y+a.y*ry)+') rotate('+a.angle+') scale('+a.scale+')');
 }

 }
 function running(){return active&&visible&&!paused&&!document.hidden&&!motion.matches}
 function schedule(){if(running()&&!raf)raf=requestAnimationFrame(tick)}
 function tick(now){raf=0;if(!running()){last=0;return}const dt=last?Math.min(80,now-last):0;last=now;if(scrub===null)clock+=dt/1000;elapsed=Math.min(duration,elapsed+dt);weights=duration?transitionWeights(from,to,elapsed/duration):to.slice();magicAge+=dt;heartAge+=dt;sleepAge+=dt;paint();schedule()}
 function setExpression(name){if(!EXPRESSIONS.includes(name))throw Error('Unknown expression: '+name);if(name===current)return;if(name==='magic'&&weights[EXPRESSIONS.indexOf('magic')]<.001)magicAge=0;if(name==='hearts'&&weights[EXPRESSIONS.indexOf('hearts')]<.001)heartAge=0;if(name==='sleep'&&weights[EXPRESSIONS.indexOf('sleep')]<.001)sleepAge=0;current=name;from=weights.slice();to=targetWeights(name);elapsed=0;duration=DURATION[name]*factor;if(motion.matches||paused){weights=to.slice();elapsed=duration;paint()}schedule()}
 const sync=()=>{if(!running()){cancelAnimationFrame(raf);raf=0;last=0;if(motion.matches){weights=to.slice();elapsed=duration;paint()}}else schedule()};
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});observer.observe(host);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);paint();schedule();
 return {data:d,setExpression,getExpression:()=>current,setSize(n){if(!Number.isFinite(n)||n<=0)return;size=n;host.style.width=n+'px';host.style.height=n+'px';paint()},setSlow(on){factor=on?3:1},pause(on){paused=on;sync();paint()},seek(i){scrub=i===null?null:Math.max(0,Math.min(meta.length-1,Math.round(i)));paint()},destroy(){active=false;sync();observer.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);host.replaceChildren()}};
}
