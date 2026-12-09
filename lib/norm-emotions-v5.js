// Norm emotion experiment. Reuses accepted V4 body preparation and original frame order.
import {buildV4} from './norm-layered-v4.js?v=4';
const NS='http://www.w3.org/2000/svg',clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export const EXPRESSIONS=Object.freeze(['idle','joy','surprise','concern']);
const DURATION={idle:300,joy:260,surprise:210,concern:340};
function svg(name,attrs={},parent){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent?.append(e);return e}
function segment(a,b,c){return [a[0],a[1],lerp(a[0],b[0],1/3),lerp(a[1],b[1],1/3),lerp(a[0],b[0],2/3),lerp(a[1],b[1],2/3),b[0],b[1],lerp(b[0],c[0],1/3),lerp(b[1],c[1],1/3),lerp(b[0],c[0],2/3),lerp(b[1],c[1],2/3),c[0],c[1]]}
function eyePose(name,v,normalW,normalH,side){
 const width=Math.min(v.w,v.h),half=Math.max(0,(v.h-width)/2),closed=Math.max(0,(v.w-v.h)/2);
 if(name==='joy')return {points:segment([-side*9,-9.5],[side*9,0],[-side*9,9.5]),stroke:Math.max(6,normalW*.6),blush:1};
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
 const id='emotion-'+(++uid),defs=svg('defs',{},face),grad=svg('radialGradient',{id},defs);
 for(const [offset,color,opacity] of [[0,'#ffb9cf',.76],[.38,'#ff91b8',.45],[.8,'#ec75b0',.09],[1,'#ec75b0',0]])svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},grad);
 const cheeks=svg('g',{opacity:0},face),spots=[svg('ellipse',{rx:18,ry:10,fill:'url(#'+id+')'},cheeks),svg('ellipse',{rx:18,ry:10,fill:'url(#'+id+')'},cheeks)],g=svg('g',{fill:'none',stroke:'#faffff','stroke-linecap':'round','stroke-linejoin':'round'},face),eyes=[svg('path',{},g),svg('path',{},g)];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let clock=0,last=0,raf=0,visible=true,active=true,paused=false,idx=-1,scrub=null,weights=targetWeights('idle'),from=weights.slice(),to=weights.slice(),elapsed=0,duration=0,current='idle',factor=1;
 function paint(){const count=meta.length,period=p.loop==='pingpong'?2*(count-1):count,k=scrub===null?Math.floor(clock*p.fps)%period:scrub,i=k<count?k:period-k,f=meta[i];if(i!==idx){x.clearRect(0,0,p.cell,p.cell);const j=i%d.per;x.drawImage(d.pages[Math.floor(i/d.per)],(j%d.cols)*p.cell,Math.floor(j/d.cols)*p.cell,p.cell,p.cell,0,0,p.cell,p.cell);idx=i}
 const angle=f.angle*180/Math.PI,mid=(f.eyes[0].x+f.eyes[1].x)/2,gap=f.eyes[1].x-f.eyes[0].x;let blush=0;
 for(let j=0;j<2;j++){const v=f.eyes[j],side=j===0?1:-1,r=blendPose(weights,v,src.normalW,src.normalH,side);blush=r.blush;eyes[j].setAttribute('stroke-width',r.stroke);eyes[j].setAttribute('transform','translate('+v.x+' '+v.y+') rotate('+angle+')');eyes[j].setAttribute('d',pathD(r.points));spots[j].setAttribute('cx',mid+(j===0?-1:1)*gap*.84);spots[j].setAttribute('cy',v.y+20)}
 cheeks.setAttribute('opacity',blush*(motion.matches?1:.92+.08*Math.sin(clock*Math.PI*4)));
 }
 function running(){return active&&visible&&!paused&&!document.hidden&&!motion.matches}
 function schedule(){if(running()&&!raf)raf=requestAnimationFrame(tick)}
 function tick(now){raf=0;if(!running()){last=0;return}const dt=last?Math.min(80,now-last):0;last=now;if(scrub===null)clock+=dt/1000;elapsed=Math.min(duration,elapsed+dt);weights=duration?transitionWeights(from,to,elapsed/duration):to.slice();paint();schedule()}
 function setExpression(name){if(!EXPRESSIONS.includes(name))throw Error('Unknown expression: '+name);if(name===current)return;current=name;from=weights.slice();to=targetWeights(name);elapsed=0;duration=DURATION[name]*factor;if(motion.matches||paused){weights=to.slice();elapsed=duration;paint()}schedule()}
 const sync=()=>{if(!running()){cancelAnimationFrame(raf);raf=0;last=0;if(motion.matches){weights=to.slice();elapsed=duration;paint()}}else schedule()};
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});observer.observe(host);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);paint();schedule();
 return {data:d,setExpression,setSlow(on){factor=on?3:1},pause(on){paused=on;sync();paint()},seek(i){scrub=i===null?null:Math.max(0,Math.min(meta.length-1,Math.round(i)));paint()},destroy(){active=false;sync();observer.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);host.replaceChildren()}};
}
