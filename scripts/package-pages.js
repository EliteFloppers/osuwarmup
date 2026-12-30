// Optional packaging for direct uploads over unreliable connections.
import fs from 'node:fs';
import path from 'node:path';
import z from 'node:zlib';
fs.mkdirSync('dist-small/chunks', { recursive: true });
let stage = 'dist-small',
  manifest = {};
for (const f of fs.readdirSync('dist', { recursive: true })) {
  const source = path.join('dist', f);
  if (!fs.statSync(source).isFile()) continue;
  const name = f.replaceAll('\\', '/'),
    key = Object.keys(manifest).length;
  let file = fs.readFileSync(source);
  if (file.length <= 8000) {
    fs.mkdirSync(path.dirname(stage + '/' + name), { recursive: true });
    fs.copyFileSync(source, stage + '/' + name);
    continue;
  }
  const ext = path.extname(name).slice(1);
  const gz = ['js', 'css'].includes(ext);
  if (gz) file = z.gzipSync(file, { level: 9 });
  const mime = {
    js: 'application/javascript',
    css: 'text/css',
    woff2: 'font/woff2',
    webp: 'image/webp',
  }[ext];
  manifest['/' + name] = [key, Math.ceil(file.length / 8000), mime, gz];
  for (let pos = 0; pos < file.length; pos += 8000)
    fs.writeFileSync(
      stage + '/chunks/' + key + '-' + pos / 8000 + '.bin',
      file.subarray(pos, pos + 8000),
    );
}
const worker = `const manifest=${JSON.stringify(manifest)};
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  const item=manifest[url.pathname]
  if(!item)return env.ASSETS.fetch(request)
  const [key,count,type,zipped]=item
  const parts=await Promise.all(Array.from({length:count},async (_,i)=>{
    const r=await env.ASSETS.fetch(new URL('/chunks/'+key+'-'+i+'.bin',url).href)
    if(!r.ok)throw new Error('Missing part')
    return r.arrayBuffer()
  }))
  let stream=new Blob(parts).stream()
  if(zipped)stream=stream.pipeThrough(new DecompressionStream('gzip'))
  return new Response(request.method==='HEAD'?null:stream,{headers:{'Content-Type':type,'Cache-Control':'public, max-age=3600'}})
 }
}`;
fs.writeFileSync(stage + '/_worker.js', worker);
fs.writeFileSync(
  stage + '/_routes.json',
  JSON.stringify({
    version: 1,
    include: ['/hero.webp', '/assets/*'],
    exclude: [],
  }),
);
console.log('Prepared Cloudflare Pages files in dist-small/');
