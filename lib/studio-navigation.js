// Shared version picker. Update the first entry and index.html/playground.html together for each new lab.
(()=>{const versions=[
 ['emotions-v5.3.html','V5.3 · актуальная'],['emotions-v5.3-compare.html','V5.3 · сравнение размеров'],
 ['emotions-v5.2.html','V5.2 · эмоции'],['emotions-v5.2-compare.html','V5.2 · сравнение размеров'],
 ['emotions-v5.1.html','V5.1 · магия'],['emotions-v5.html','V5 · эмоции'],
 ['layers-v4.html','V4 · слои'],['layers.html','V3 · слои'],['hover.html','V2 · hover'],
 ['small.html','V1 · малый размер'],['ui-v1.html','V1 · UI'],['frame-lab.html','V1 · кадры']
 ];const current=location.pathname.split('/').pop()||versions[0][0];let header=document.querySelector('[data-studio-nav]');
 if(!header){header=document.createElement('div');header.dataset.studioNav='';header.className='studio-nav';header.innerHTML='<a class="studio-brand" href="./">Norm Studio</a><select aria-label="Версия плейграунда"></select>';document.body.prepend(header)}
 const select=header.querySelector('select');select.replaceChildren(...versions.map(([path,label])=>new Option(label,path,path===current,path===current)));if(!versions.some(([p])=>p===current))select.value=versions[0][0];select.addEventListener('change',()=>location.assign(new URL(select.value,location.href).href));
 const css=document.createElement('style');css.textContent='.studio-nav{box-sizing:border-box;position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:10px;padding:10px max(14px,calc((100% - 1040px)/2));background:#fff;border-bottom:1px solid #e0e7e3;color:#263b33;min-height:60px}.studio-nav .studio-brand{flex:1;min-width:0;font:650 16px/1.2 system-ui,sans-serif;letter-spacing:-.03em;color:inherit;text-decoration:none;white-space:nowrap}.studio-nav select{box-sizing:border-box;min-width:0;width:auto;max-width:48%;font:14px system-ui,sans-serif;color:inherit;background:#f5f7f6;border:1px solid #dce5df;border-radius:10px;min-height:40px;padding:7px 8px;cursor:pointer}@media(max-width:380px){.studio-nav{gap:7px;padding-inline:10px}.studio-nav .studio-brand{font-size:14px}.studio-nav select{font-size:13px}}';document.head.append(css)
})();