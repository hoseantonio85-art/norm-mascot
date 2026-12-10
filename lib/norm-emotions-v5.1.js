// Norm emotion experiment. Reuses accepted V4 body preparation and original frame order.
import {buildV4} from './norm-layered-v4.js?v=4';
const NS='http://www.w3.org/2000/svg',clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export const EXPRESSIONS=Object.freeze(['idle','joy','joy-a','joy-b','surprise','concern','magic']);
const DURATION={idle:300,joy:260,'joy-a':280,'joy-b':280,surprise:210,concern:340,magic:330};
const MAGIC_DURATION=2700,STAR='M0 -1 C .16 -.35 .35 -.16 1 0 C .35 .16 .16 .35 0 1 C -.16 .35 -.35 .16 -1 0 C -.35 -.16 -.16 -.35 0 -1 Z';
const SPARKS=[{x:-1,y:-.10,dx:-.23,dy:-.68,r:12,delay:0,life:1.55,rot:-22,c:'#c8fff0'},{x:1,y:.04,dx:.27,dy:-.78,r:15,delay:.16,life:1.6,rot:24,c:'#83eadf'},{x:.48,y:-.72,dx:.24,dy:-.48,r:9,delay:.43,life:1.3,rot:20,c:'#d3c3ff'},{x:-.65,y:.30,dx:-.38,dy:-.84,r:8,delay:.52,life:1.55,rot:-19,c:'#98dfdb'},{x:.15,y:-.88,dx:-.13,dy:-.42,r:7,delay:.76,life:1.25,rot:15,c:'#effff9'}];
export function sparkPose(spec,seconds){const u=clamp((seconds-spec.delay)/spec.life),a=ease(u/.19)*(1-ease((u-.56)/.44));return {x:spec.x+spec.dx*ease(u),y:spec.y+spec.dy*(.25*u+.75*ease(u)),scale:spec.r*(.28+.85*ease(u/.22))*(1-.63*ease((u-.48)/.52)),opacity:a,angle:spec.rot*ease(u)}}
function svg(name,attrs={},parent){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent?.append(e);return e}
function segment(a,b,c){return [a[0],a[1],lerp(a[0],b[0],1/3),lerp(a[1],b[1],1/3),lerp(a[0],b[0],2/3),lerp(a[1],b[1],2/3),b[0],b[1],lerp(b[0],c[0],1/3),lerp(b[1],c[1],1/3),lerp(b[0],c[0],2/3),lerp(b[1],c[1],2/3),c[0],c[1]]}
function eyePose(name,v,normalW,normalH,side){
 const width=Math.min(v.w,v.h),half=Math.max(0,(v.h-width)/2),closed=Math.max(0,(v.w-v.h)/2);
 if(name==='joy'||name==='joy-a'||name==='joy-b')return {points:segment([-side*9,-9.5],[side*9,0],[-side*9,9.5]),stroke:Math.max(6,normalW*.6),blush:1};
 if(name==='magic'){const h=Math.max(2,normalH*.09);return {points:segment([0,-h],[0,0],[0,h]),stroke:Math.max(11,normalW*1.35),blush:0}}
 if(name==='surprise'){const h=Math.max(2,normalH*.09);return {points:segment([0,-h],[0,0],[0,h]),stroke:Math.max(11,normalW*1.35),blush:0}}
 if(name==='concern'){const h=Math.max(6,normalH*.30),w=Math.max(4,normalW*.40);return {points:segment([side*w,-h],[0,0],[-side*w,h]),stroke:Math.max(7,normalW*.82),blush:0}}
 return {points:v.w>v.h?segment([-closed,0],[0,0],[closed,0]):segment([0,-half],[0,0],[0,half]),stroke:Math.max(2,width),blush:0};
}
export function transitionWeights(from,to,t){const e=ease(t);return EXPRESSIONS.map((_,i)=>lerp(from[i],to[i],e))}
function targetWeights(name){return EXPRESSIONS.map(s=>s===name?1:0)}
function blendPose(weights,v,normalW,normalH,side){const r={points:Array(14).fill(0),stroke:0,blush:0};EXPRESSIONS.forEach((name,i)=>{if(!weights[i])return;const p=eyePose(name,v,normalW,normalH,side);p.points.forEach((x,j)=>r.points[j]+=x*weights[i]);r.stroke+=p.stroke*weights[i];r.blush+=p.blush*weights[i]});return r}
function pathD(p){return 'M '+p[0]+' '+p[1]+' C '+p.slice(2,8).join(' ')+' C '+p.slice(8,14).join(' ')}
let uid=0;
export async function mountEmotions(host,{preset='s',size=53}={}){
 const d=await buildV4(preset),{p,meta,src}=d;host.replaceChildren();host.style.cssText='position:relative;display:block;width:'+size+'px;height:'+size+'px;flex:none;aspect-ratio:1';
 const body=document.createElement('canvas');body.width=body.height=p.cell;body.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';host.append(body);const x=body.getContext('2d',{alpha:true});
 const face=svg('svg',{viewBox:'0 0 256 256','aria-hidden':'true',style:'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none'},host);
 const id='emotion51-'+(++uid),defs=svg('defs',{},face);
 const colors=[
  [[0,'#ffb9cf',.76],[.38,'#ff91b8',.45],[.8,'#ec75b0',.09],[1,'#ec75b0',0]],
  [[0,'#f8fffc',.94],[.20,'#e1fff5',.85],[.50,'#9af9e6',.59],[.80,'#64e9e3',.17],[1,'#64e9e3',0]],
  [[0,'#fffdf7',.96],[.18,'#ffedcd',.82],[.39,'#d9fff1',.76],[.66,'#8cf2df',.39],[1,'#5be6df',0]]
 ];
 // Crossfade actual color channels, not a hard gradient switch. No extra body assets.
 const glows=colors.map((stops,i)=>{const gid=id+'-g'+i,gradient=svg('radialGradient',{id:gid},defs);
  for(const [offset,color,opacity] of stops)svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},gradient);
  const group=svg('g',{opacity:0},face),rx=i===0?18:26,ry=i===0?10:15;
  return {group,spots:[svg('ellipse',{rx,ry,fill:'url(#'+gid+')'},group),svg('ellipse',{rx,ry,fill:'url(#'+gid+')'},group)]};
 });
 const g=svg('g',{fill:'none',stroke:'#faffff','stroke-linecap':'round','stroke-linejoin':'round'},face),eyes=[svg('path',{},g),svg('path',{},g)];
 const stars=svg('g',{fill:'#faffff',opacity:0},face),starEyes=[svg('path',{d:STAR},stars),svg('path',{d:STAR},stars)];
 const particleGroup=svg('g',{},face),particles=SPARKS.map(q=>svg('path',{d:STAR,fill:q.c,opacity:0,stroke:'#e8fff9','stroke-width':.025},particleGroup));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,last=0,raf=0,visible=true,active=true,paused=false,idx=-1,scrub=null,weights=targetWeights('idle'),from=weights.slice(),to=weights.slice(),elapsed=0,duration=0,current='idle',factor=1,magicAge=Infinity,magicReturn=true;
 function paint(){const count=meta.length,period=p.loop==='pingpong'?2*(count-1):count,k=scrub===null?Math.floor(clock*p.fps)%period:scrub,i=k<count?k:period-k,f=meta[i];if(i!==idx){x.clearRect(0,0,p.cell,p.cell);const j=i%d.per;x.drawImage(d.pages[Math.floor(i/d.per)],(j%d.cols)*p.cell,Math.floor(j/d.cols)*p.cell,p.cell,p.cell,0,0,p.cell,p.cell);idx=i}
 const angle=f.angle*180/Math.PI,mid=(f.eyes[0].x+f.eyes[1].x)/2,gap=f.eyes[1].x-f.eyes[0].x,magic=weights[EXPRESSIONS.indexOf('magic')];
 const pulse=motion.matches?1:.94+.06*Math.sin(clock*Math.PI*2.7),starAlpha=ease((magic-.12)/.76);
 // The glass and face share a small temporary lift. The original sprite clock is untouched.
 const lift=motion.matches||paused?0:magic*2.1;const transform='translateY('+(-lift)+'%)';body.style.transform=transform;face.style.transform=transform;
 g.setAttribute('opacity',1-starAlpha);stars.setAttribute('opacity',starAlpha);
 for(let j=0;j<2;j++){
  const v=f.eyes[j],side=j===0?1:-1,r=blendPose(weights,v,src.normalW,src.normalH,side);
  eyes[j].setAttribute('stroke-width',r.stroke);eyes[j].setAttribute('transform','translate('+v.x+' '+v.y+') rotate('+angle+')');eyes[j].setAttribute('d',pathD(r.points));
  for(const [i,glow] of glows.entries()){glow.spots[j].setAttribute('cx',mid+(j===0?-1:1)*gap*.87);glow.spots[j].setAttribute('cy',v.y+(i===0?20:22))}
  const radius=Math.min(gap*.39,Math.max(13,src.normalW*.94));
  const size=radius*(.54+.46*ease(magic));
  starEyes[j].setAttribute('transform','translate('+v.x+' '+v.y+') rotate('+angle+') scale('+size+' '+(size*1.12)+')');
 }
 ['joy','joy-a','joy-b'].forEach((name,i)=>glows[i].group.setAttribute('opacity',weights[EXPRESSIONS.indexOf(name)]*pulse));
 // Particles rise beyond the glass silhouette but never alter the layout or body pose.
 const box=f.box,rx=box.w*.5,ry=box.h*.5;
 for(const [i,q] of SPARKS.entries()){
  const a=sparkPose(q,magicAge/1000),alpha=(motion.matches||paused?0:a.opacity)*Math.min(1,magic*2.5);
  particles[i].setAttribute('opacity',alpha);
  if(alpha>0)particles[i].setAttribute('transform','translate('+(box.x+a.x*rx)+' '+(box.y+a.y*ry)+') rotate('+a.angle+') scale('+a.scale+')');
 }

 }
 function running(){return active&&visible&&!paused&&!document.hidden&&!motion.matches}
 function schedule(){if(running()&&!raf)raf=requestAnimationFrame(tick)}
 function tick(now){raf=0;if(!running()){last=0;return}const dt=last?Math.min(80,now-last):0;last=now;if(scrub===null)clock+=dt/1000;elapsed=Math.min(duration,elapsed+dt);weights=duration?transitionWeights(from,to,elapsed/duration):to.slice();magicAge+=dt;if(current==='magic'&&magicReturn&&magicAge>=MAGIC_DURATION)setExpression('idle');paint();schedule()}
 function setExpression(name,{returnToIdle=true}={}){if(!EXPRESSIONS.includes(name))throw Error('Unknown expression: '+name);if(name===current&&name!=='magic')return;if(name==='magic'){magicAge=0;magicReturn=returnToIdle}current=name;from=weights.slice();to=targetWeights(name);elapsed=0;duration=DURATION[name]*factor;if(motion.matches||paused){weights=to.slice();elapsed=duration;paint()}schedule()}
 const sync=()=>{if(!running()){cancelAnimationFrame(raf);raf=0;last=0;if(motion.matches){weights=to.slice();elapsed=duration;paint()}}else schedule()};
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});observer.observe(host);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);paint();schedule();
 return {data:d,setExpression,getExpression:()=>current,setSlow(on){factor=on?3:1},pause(on){paused=on;sync();paint()},seek(i){scrub=i===null?null:Math.max(0,Math.min(meta.length-1,Math.round(i)));paint()},destroy(){active=false;sync();observer.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);host.replaceChildren()}};
}
