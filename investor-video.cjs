const http = require('http'), fs = require('fs'), path = require('path');
const token = process.env.VIDEO_TOKEN;
const base = '/v/' + token;
const file = '/app/enercision.mp4';
const page = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><title>Enercision — In a nutshell</title><style>
*{box-sizing:border-box}body{margin:0;background:#090b0d;color:#f4f5f6;font:16px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1080px;margin:auto;padding:28px 24px;display:flex;flex-direction:column;align-items:center;gap:20px}header{width:100%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #262b30;padding-bottom:18px}.brand{font-size:27px;font-weight:650;letter-spacing:-1.1px}.label{font-size:11px;letter-spacing:.15em;color:#9ea6ad;text-transform:uppercase}h1{font-size:clamp(22px,4vw,32px);font-weight:550;margin:0;text-align:center;letter-spacing:-.03em}video{display:block;max-width:100%;width:auto;height:min(73vh,800px);max-height:800px;aspect-ratio:9/16;background:#000;border-radius:12px;box-shadow:0 12px 48px #0008}footer{color:#929aa2;font-size:12px;text-align:center} @media(max-width:600px){main{padding:18px 14px;gap:14px}video{height:auto;width:min(100%,440px)}}
</style></head><body><main><header><div class="brand">enercision</div><span class="label">Investor preview</span></header><h1>Enercision in a nutshell</h1><video controls playsinline preload="metadata" src="${base}/video"></video><footer>Rethinking the Home Energy Value Chain · 8:09 · Vertraulich</footer></main></body></html>`;
http.createServer((req,res)=>{
 const u = new URL(req.url,'http://localhost').pathname;
 res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','private, no-store');
 if(u==='/health'){res.end('ok');return;}
 if(!token || (u!==base && u!==base+'/video')){res.writeHead(404);res.end('Not found');return;}
 if(u===base){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(page);return;}
 const size=fs.statSync(file).size; let start=0,end=size-1;
 res.setHeader('Content-Type','video/mp4');res.setHeader('Accept-Ranges','bytes');
 if(req.headers.range){const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!m||(!m[1]&&!m[2])){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return;} if(!m[1])start=Math.max(0,size-Number(m[2]));else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}if(start>end||start>=size){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return;}res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':end-start+1});}else res.writeHead(200,{'Content-Length':size});
 if(req.method==='HEAD'){res.end();return;}const stream=fs.createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
}).listen(process.env.PORT||10000,'0.0.0.0');