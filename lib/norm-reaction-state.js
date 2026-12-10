// Pure policy. State times are monotonic milliseconds; rendering is deliberately independent.
export const REACTION_EXPRESSIONS=Object.freeze({idle:'idle',joy:'joy-a',thinking:'magic',love:'hearts',sleep:'sleep',smile:'smile',surprise:'surprise',concern:'concern'});
export function createReactionState({now=()=>performance.now(),sleepAfterMs=30000,loveDurationMs=4700,onChange=()=>{},schedule=setTimeout,cancel=clearTimeout}={}){
 let last=now(),thinking=false,hover=false,loveUntil=0,queued=false,state='idle',timer=null,dead=false,override=null;
 const evaluate=()=>{if(dead)return;const t=now();if(timer!==null){cancel(timer);timer=null}
 if(loveUntil&&t>=loveUntil){last=Math.max(last,loveUntil);loveUntil=0}
 const next=override??(thinking?'thinking':t<loveUntil?'love':t-last>=sleepAfterMs?'sleep':hover?'joy':'idle');
 if(next!==state){state=next;onChange(state)}
 if(!override&&!thinking){const due=t<loveUntil?loveUntil:last+sleepAfterMs;if(due>t)timer=schedule(evaluate,Math.max(1,due-t))}
 };
 function activity(){last=now();evaluate()}
 function setThinking(value){value=!!value;if(value===thinking)return;thinking=value;last=now();if(value&&loveUntil>last){queued=true;loveUntil=0}if(!value&&queued){queued=false;loveUntil=last+loveDurationMs;last=loveUntil}evaluate()}
 function like(){const t=now();if(thinking){queued=true;last=t}else{loveUntil=t+loveDurationMs;last=loveUntil}evaluate()}
 function setHover(value){value=!!value;if(value===hover)return;hover=value;activity()}
 function setState(value){if(value!==null&&!Object.hasOwn(REACTION_EXPRESSIONS,value))throw Error('Unknown state '+value);override=value;activity()}
 function destroy(){dead=true;if(timer!==null)cancel(timer);timer=null}
 evaluate();return {activity,setThinking,like,setHover,setState,destroy,getState:()=>state};
}
