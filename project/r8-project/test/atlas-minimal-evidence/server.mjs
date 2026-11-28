import http from 'node:http';
import {readFile} from 'node:fs/promises';
const base='/Users/wcici/Projects/gongrang-cloud-deploy/project/deploy/public-member/preview-ripple/';
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Atlas minimal — local renderer fixture</title><style>body{margin:0;background:#faf9f7}#guest-space{position:absolute;right:4vw;bottom:3vh;color:#38433e;font:14px sans-serif}</style><section id="journey-scene" data-paper-phase="foreground"><div data-atlas></div><a id="guest-space" href="/fixture-space">交流空间</a></section><script>window.qaErrors=[];window.addEventListener('error',e=>qaErrors.push(e.message));window.addEventListener('unhandledrejection',e=>qaErrors.push(String(e.reason)));</script><script src="/quartz-atlas-main.js"></script>`;
http.createServer(async(req,res)=>{try{
 if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);return}
 if(req.url==='/quartz-atlas-main.js'){res.setHeader('Content-Type','text/javascript; charset=utf-8');res.end(await readFile(base+'quartz-atlas-main.js'));return}
 const match=req.url.match(/^\/journey\/detail\/(profile|edge)\/(\d+)$/);
 if(match){const data=JSON.parse(await readFile(base+'public-atlas-detail.json','utf8'));res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data[match[1]==='profile'?0:1][match[2]]));return}
 if(req.url==='/fixture-space'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<p>Local fixture destination only — not the production workspace.</p><a href="/">返回星图</a>');return}
 res.writeHead(404);res.end();
 }catch(e){res.writeHead(500);res.end(String(e))}}).listen(17432,'127.0.0.1',()=>console.log('Local renderer fixture http://127.0.0.1:17432 (not cloud staging)'));
