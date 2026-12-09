// Norm Mascot V1 — native web component, no framework or dependencies.
const FPS=24, COUNT=144, PER_PAGE=48, COLS=8, ROWS=6;
const urls=Array.from({length:3},(_,i)=>new URL('../assets/v1/spritesheet-'+(i+1)+'.webp',import.meta.url).href);
let loadPromise;
function loadAtlases(){
  return loadPromise??=(Promise.all(urls.map(url=>new Promise((resolve,reject)=>{
    const image=new Image(); image.onload=()=>resolve(image); image.onerror=reject; image.src=url;
  }))).catch(error=>{loadPromise=undefined;throw error;}));
}
export class NormMascot extends HTMLElement{
  static observedAttributes=['size','paused','speed'];
  constructor(){
    super();this.frame=0;this.raf=0;this.last=0;this.acc=0;this.visible=false;this.ready=false;
    const root=this.attachShadow({mode:'open'});
    root.innerHTML='<style>:host{display:inline-block;vertical-align:middle;flex:none;width:var(--norm-size,150px);height:var(--norm-size,150px);max-width:100%;aspect-ratio:1}:host([hidden]){display:none}.sprite{width:100%;height:100%;background-repeat:no-repeat;background-size:800% 600%;opacity:0}.sprite.ready{opacity:1}</style><div class="sprite" part="sprite" aria-hidden="true"></div>';
    this.sprite=root.querySelector('.sprite');
    this.motion=matchMedia('(prefers-reduced-motion: reduce)');
    this.sync=()=>this.update();
    this.tick=now=>{
      this.raf=0;
      if(!this.shouldPlay())return;
      if(this.last){this.acc+=Math.min(now-this.last,100)*this.speed;const n=Math.floor(this.acc/(1000/FPS));if(n){this.acc-=n*(1000/FPS);this.frame=(this.frame+n)%COUNT;this.paint();}}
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
  async prepare(){
    if(this.ready||this.loading)return;this.loading=true;
    try{await loadAtlases();this.ready=true;this.paint();this.sprite.classList.add('ready');this.dispatchEvent(new Event('mascot-ready'));}
    catch{this.dispatchEvent(new Event('mascot-error'));}
    finally{this.loading=false;this.update();}
  }
  paint(){const i=this.frame%PER_PAGE;this.sprite.style.backgroundImage='url("'+urls[Math.floor(this.frame/PER_PAGE)]+'")';this.sprite.style.backgroundPosition=((i%COLS)/(COLS-1)*100)+'% '+(Math.floor(i/COLS)/(ROWS-1)*100)+'%';}
  shouldPlay(){return this.isConnected&&this.ready&&this.visible&&!document.hidden&&!this.motion.matches&&!this.hasAttribute('paused');}
  stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.last=0;this.acc=0;}
  update(){const n=Number(this.getAttribute('size')??150);this.style.setProperty('--norm-size',(Number.isFinite(n)?Math.max(16,Math.min(400,n)):150)+'px');if(this.shouldPlay()){if(!this.raf)this.raf=requestAnimationFrame(this.tick);}else this.stop();}
  play(){this.removeAttribute('paused');}
  pause(){this.setAttribute('paused','');}
  seek(frame){if(!Number.isFinite(frame))return;this.frame=Math.max(0,Math.min(COUNT-1,Math.floor(frame)));if(this.ready)this.paint();}
}
if(!customElements.get('norm-mascot'))customElements.define('norm-mascot',NormMascot);
