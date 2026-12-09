// Norm Mascot — native Web Component, no runtime dependencies.
const PRESETS=Object.freeze({
  l:Object.freeze({fps:24,count:144,perPage:48,cols:8,cell:256,folder:'v1',pages:3}),
  s:Object.freeze({fps:18,count:72,perPage:36,cols:6,cell:96,folder:'s',pages:2,optical:Object.freeze({dimension:72,cx:48,cy:48})})
});
const cache=new Map();
function loadAtlases(preset){
  if(cache.has(preset))return cache.get(preset);
  const p=PRESETS[preset];
  const promise=Promise.all(Array.from({length:p.pages},(_,i)=>new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;
    image.src=new URL('../assets/'+p.folder+'/spritesheet-'+(i+1)+'.webp',import.meta.url).href;
  }).then(async image=>{if(image.decode)await image.decode();return image;}))).catch(error=>{cache.delete(preset);throw error;});
  cache.set(preset,promise);return promise;
}
export class NormMascot extends HTMLElement{
  static observedAttributes=['size','paused','speed','loop'];
  constructor(){
    super();this.frame=0;this.phase=0;this.raf=0;this.last=0;this.acc=0;this.visible=false;this.ready=false;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML='<style>:host{display:inline-block;vertical-align:middle;flex:none;width:var(--norm-size,150px);height:var(--norm-size,150px);max-width:100%;aspect-ratio:1}:host([hidden]){display:none}.sprite{width:100%;height:100%;display:block;opacity:0}.sprite.ready{opacity:1}</style><canvas width="256" height="256" class="sprite" part="sprite" aria-hidden="true"></canvas>';
    this.sprite=root.querySelector('.sprite');this.context=this.sprite.getContext('2d',{alpha:true});
    this.motion=matchMedia('(prefers-reduced-motion: reduce)');
    this.sync=()=>this.update();
    this.tick=now=>{
      this.raf=0;
      if(!this.shouldPlay())return;
      if(this.last){const p=this.config;const dt=1000/p.fps;this.acc+=Math.min(now-this.last,100)*this.speed;const n=Math.floor(this.acc/dt);if(n){this.acc-=n*dt;const loop=this.getAttribute('loop')||(this.preset==='s'?'pingpong':'repeat');const period=loop==='pingpong'?2*(p.count-1):p.count;this.phase=(this.phase+n)%period;this.frame=this.phase<p.count?this.phase:period-this.phase;this.paint();}}
      this.last=now;this.raf=requestAnimationFrame(this.tick);
    };
  }
  connectedCallback(){
    this.setAttribute('aria-hidden','true');this.update();
    this.motion.addEventListener('change',this.sync);
    document.addEventListener('visibilitychange',this.sync);
    this.observer=new IntersectionObserver(([entry])=>{
      this.visible=entry.isIntersecting;if(this.visible)this.prepare();this.update();
    });this.observer.observe(this);
  }
  disconnectedCallback(){
    this.observer?.disconnect();this.motion.removeEventListener('change',this.sync);
    document.removeEventListener('visibilitychange',this.sync);this.visible=false;this.stop();
  }
  attributeChangedCallback(){this.update();}
  get speed(){const n=Number(this.getAttribute('speed')??1);return Number.isFinite(n)?Math.max(.25,Math.min(3,n)):1;}
  get preset(){return this.loadedPreset||(this.getAttribute('preset')==='s'?'s':'l');}
  get config(){return PRESETS[this.preset];}
  async prepare(){
    if(this.ready||this.loading)return;this.loading=true;
    try{this.loadedPreset=this.preset;this.atlases=await loadAtlases(this.loadedPreset);if(!this.context)throw Error('Canvas unavailable');this.sprite.width=this.sprite.height=this.config.cell;this.ready=true;this.paint();this.sprite.classList.add('ready');this.dispatchEvent(new Event('mascot-ready'));}
    catch{this.dispatchEvent(new Event('mascot-error'));}
    finally{this.loading=false;this.update();}
  }
  paint(){const p=this.config,i=this.frame%p.perPage,atlas=this.atlases?.[Math.floor(this.frame/p.perPage)];if(!atlas||!this.context)return;this.context.globalCompositeOperation='copy';this.context.drawImage(atlas,(i%p.cols)*p.cell,Math.floor(i/p.cols)*p.cell,p.cell,p.cell,0,0,p.cell,p.cell);}
  shouldPlay(){return this.isConnected&&this.ready&&this.visible&&!document.hidden&&!this.motion.matches&&!this.hasAttribute('paused');}
  stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.last=0;this.acc=0;}
  update(){const n=Number(this.getAttribute('size')??150);this.style.setProperty('--norm-size',(Number.isFinite(n)?Math.max(16,Math.min(400,n)):150)+'px');if(this.shouldPlay()){if(!this.raf)this.raf=requestAnimationFrame(this.tick);}else this.stop();}
  play(){this.removeAttribute('paused');}
  pause(){this.setAttribute('paused','');}
  seek(frame){if(!Number.isFinite(frame))return;this.frame=Math.max(0,Math.min(this.config.count-1,Math.floor(frame)));this.phase=this.frame;if(this.ready)this.paint();}
}
if(!customElements.get('norm-mascot'))customElements.define('norm-mascot',NormMascot);
