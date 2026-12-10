// Build time only: npm install --no-save playwright && npx playwright install chromium
// node scripts/bake-reactions.mjs s   (or s m l)
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {dirname,resolve,extname,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),presets=process.argv.slice(2);
if(!presets.length)presets.push('s');
if(presets.some(p=>!['s','m','l'].includes(p)))throw Error('Unknown preset');
const mime={'.js':'text/javascript','.json':'application/json','.webp':'image/webp','.html':'text/html'};
const server=createServer(async(req,res)=>{try{
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(path==='/__bake'){res.setHeader('content-type','text/html');res.end('<!doctype html><meta charset="utf-8"><title>Norm bake</title>');return}
 const file=resolve(root,'.'+path);if(!file.startsWith(root+sep))throw Error('Invalid path');
 const body=await readFile(file);res.setHeader('content-type',mime[extname(file)]||'application/octet-stream');res.end(body);
 }catch(e){res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']});const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port+'/__bake');
 for(const preset of presets){
 const result=await page.evaluate(async preset=>{
  const {buildV4}=await import('/lib/norm-layered-v4.js?v=4');const d=await buildV4(preset);
  const encode=(canvas,q)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(Error('WebP encoder unavailable')),'image/webp',q));
  const read=b=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(b)});
  let quality=.98,blobs=[];
  for(const q of preset==='s'?[.98,.96,.94,.92,.90,.88]:[.98]){quality=q;blobs=await Promise.all(d.pages.map(c=>encode(c,q)));if(preset!=='s'||blobs.reduce((s,b)=>s+b.size,0)<=300000)break}
  const files=[];
  for(let i=0;i<blobs.length;i++){
    const source=d.pages[i],image=await createImageBitmap(blobs[i]),c=document.createElement('canvas');c.width=source.width;c.height=source.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0);image.close();
    const a=source.getContext('2d').getImageData(0,0,c.width,c.height).data,b=x.getImageData(0,0,c.width,c.height).data;
    let alphaChanged=0;for(let j=3;j<a.length;j+=4)if(a[j]!==b[j])alphaChanged++;
    if(alphaChanged)throw Error('Encoded atlas alpha changed: '+alphaChanged);
    files.push({file:'body-'+(i+1)+'.webp',bytes:blobs[i].size,base64:await read(blobs[i])});
  }
  const src={normalW:d.src.normalW,normalH:d.src.normalH,metrics:d.src.metrics,frames:d.src.frames.map(({eyes,box,angle,index})=>({eyes,box,angle,index}))};
  const manifest={formatVersion:1,preset,p:d.p,meta:d.meta,src,cols:d.cols,rows:d.rows,per:d.per,encoding:'webp',quality,alphaVerified:true,totalBytes:files.reduce((s,f)=>s+f.bytes,0),pages:files.map(({file,bytes})=>({file,bytes}))};
  return {manifest,files};
 },preset);
 const dest=join(root,'assets/reactions/v1',preset);await mkdir(dest,{recursive:true});for(const file of result.files)await writeFile(join(dest,file.file),Buffer.from(file.base64,'base64'));await writeFile(join(dest,'manifest.json'),JSON.stringify(result.manifest)+'\n');console.log(preset, result.manifest.totalBytes,'bytes,',result.manifest.meta.length,'frames, alpha verified');
 }
}finally{await browser?.close();await new Promise(r=>server.close(r))}
