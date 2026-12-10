// Norm Reactions v1.0 — opt-in, framework-independent frontend controller.
import './norm-mascot.js';
import {mountEmotions,EXPRESSIONS} from './norm-reaction-renderer.js?v=2';
import {createReactionState,REACTION_EXPRESSIONS} from './norm-reaction-state.js?v=2';
export {createReactionState,REACTION_EXPRESSIONS,EXPRESSIONS};
export function mountNormReactions(host,{preset='s',size=53,target=host,activityTarget=host,sleepAfterMs=30000,loveDurationMs=4700,hover=true,initialThinking=false}={}){
 if(!host||!target||!activityTarget)throw Error('Norm mount target missing');
 if(!['s','m','l'].includes(preset)||!Number.isFinite(size)||size<=0)throw Error('Invalid Norm preset or size');
 let destroyed=false,renderer=null,status='loading',fallback=null,prepared=null,started=false,observer=null,resolveReady;
 const ready=new Promise(r=>resolveReady=r),events=new AbortController(),signal=events.signal;
 const root=document.createElement('span');root.style.cssText='position:relative;display:block;width:'+size+'px;height:'+size+'px;overflow:visible;pointer-events:none;flex:none';root.setAttribute('aria-hidden','true');host.replaceChildren(root);
 function emit(type,detail){host.dispatchEvent(new CustomEvent(type,{detail,bubbles:true}))}
 function setStatus(s){status=s;host.dataset.normStatus=s}
 function present(state){host.dataset.normState=state;renderer?.setExpression(REACTION_EXPRESSIONS[state]);emit('norm-state-change',{state})}
 const policy=createReactionState({sleepAfterMs,loveDurationMs,onChange:present});host.dataset.normState=policy.getState();policy.setThinking(initialThinking);
 function layer(){const el=document.createElement('span');el.style.cssText='position:absolute;inset:0;display:block;overflow:visible;pointer-events:none';root.append(el);return el}
 // Original lightweight idle is retained while the emotion atlas is prepared, or if it fails.
 fallback=document.createElement('norm-mascot');fallback.setAttribute('preset',preset==='m'?'l':preset);fallback.setAttribute('size',String(size));fallback.style.cssText='position:absolute;inset:0;max-width:none;pointer-events:none';
 fallback.addEventListener('mascot-ready',()=>{if(!destroyed&&!renderer){emit('norm-idle-ready',{});if(status==='loading')setStatus('idle-fallback')}},{signal});
 fallback.addEventListener('mascot-error',()=>{if(!destroyed&&!renderer)emit('norm-idle-error',{})},{signal});root.append(fallback);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const activity=()=>policy.activity();
 for(const type of ['pointerdown','pointermove','keydown','input','wheel','touchstart','touchmove'])activityTarget.addEventListener(type,activity,{capture:true,passive:true,signal});
 if(hover){target.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')policy.setHover(true)},{signal});target.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')policy.setHover(false)},{signal})}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)policy.activity()},{signal});
 async function start(){if(started||destroyed)return;started=true;observer?.disconnect();const holder=layer();holder.style.opacity='0';const renderHost=document.createElement('span');holder.append(renderHost);
  try{const c=await mountEmotions(renderHost,{preset,size});if(destroyed){c.destroy();resolveReady(false);return}renderer=c;prepared=holder;c.setSize(size);c.setExpression(REACTION_EXPRESSIONS[policy.getState()]);holder.style.opacity='1';fallback?.remove();fallback=null;setStatus('ready');emit('norm-ready',{preset});resolveReady(true)}
  catch(e){holder.remove();if(!destroyed){setStatus('fallback');emit('norm-error',{message:String(e?.message||e)});resolveReady(false)}}
 }
 // No expensive preparation until the component is visible; fallback remains available.
 if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(([e])=>{if(e.isIntersecting)void start()});observer.observe(host)}else void start();
 function setSize(n){if(!Number.isFinite(n)||n<=0)return;size=n;root.style.width=n+'px';root.style.height=n+'px';fallback?.setAttribute('size',String(n));renderer?.setSize(n)}
 function destroy(){if(destroyed)return;destroyed=true;events.abort();observer?.disconnect();policy.destroy();renderer?.destroy();root.remove();resolveReady(false);delete host.dataset.normState;delete host.dataset.normStatus}
 return {ready,setSize,setThinking:policy.setThinking,like:policy.like,activity:policy.activity,setState:policy.setState,getState:policy.getState,getStatus:()=>status,destroy};
}
