import {open} from 'node:fs/promises';import {constants} from 'node:fs';import {isAbsolute,basename} from 'node:path';import {createHash} from 'node:crypto';
const MIME={mp4:'video/mp4',webm:'video/webm',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',txt:'text/plain; charset=utf-8',md:'text/plain; charset=utf-8',pdf:'application/pdf'};
// Only explicitly approved files; no directory mounting or source/database exposure.
export async function createCaseMedia(entries=[],{allowPreview=false}={}){
 const files=new Map();
 for(const row of entries){
  if((row.publicApproved!==true&&!(allowPreview&&row.previewApproved===true))||!/^\/case-media\/[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp|mp4|webm|txt|md|pdf)$/.test(row.url)||!isAbsolute(row.file)||files.has(row.url))throw Error('Invalid exact media approval');
  const f=await open(row.file,constants.O_RDONLY|constants.O_NOFOLLOW).catch(()=>{throw Error('Media must be regular file, not symlink');});
  try{const s=await f.stat();if(!s.isFile())throw Error('Media must be regular file');if(row.sha256){const hash=createHash('sha256');for await(const chunk of f.createReadStream({start:0,autoClose:false}))hash.update(chunk);if(hash.digest('hex')!==row.sha256)throw Error('Approved media digest mismatch');}files.set(row.url,{...row,size:s.size,ino:s.ino,dev:s.dev,type:MIME[row.url.split('.').pop()]});}finally{await f.close();}
 }
 return function handle(req,res){
  const url=new URL(req.url,'http://localhost');const row=files.get(url.pathname);if(!row)return false;
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'});res.end();return true;}
  const headers={'Content-Type':row.type,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'no-store','Accept-Ranges':'bytes','Content-Disposition':(url.searchParams.get('download')==='1'?'attachment':'inline')+'; filename="'+basename(row.url)+'"'};
  let start=0,end=row.size-1,status=200;
  if(req.headers.range){const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);let valid=!!match&&(match[1]!==''||match[2]!=='');if(valid){if(match[1]===''){const n=Number(match[2]);start=Math.max(0,row.size-n);valid=n>0;}else{start=Number(match[1]);end=match[2]===''?row.size-1:Math.min(Number(match[2]),row.size-1);}valid=valid&&Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start>=0&&start<row.size&&end>=start;}
   if(!valid){res.writeHead(416,{...headers,'Content-Range':'bytes */'+row.size});res.end();return true;}status=206;headers['Content-Range']=`bytes ${start}-${end}/${row.size}`;
  }
  headers['Content-Length']=Math.max(0,end-start+1);
  if((req.originalMethod||req.method)==='HEAD'){res.writeHead(status,headers);res.end();return true;}
  // O_NOFOLLOW and inode verification prevent replacing an approved file with a secret.
  (async()=>{let f;try{f=await open(row.file,constants.O_RDONLY|constants.O_NOFOLLOW);const s=await f.stat();if(!s.isFile()||s.ino!==row.ino||s.dev!==row.dev||s.size!==row.size)throw Error('Approved media changed');if(res.destroyed){await f.close();return;}res.writeHead(status,headers);if(!row.size){await f.close();res.end();return;}const stream=f.createReadStream({start,end,autoClose:true});res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);}catch{if(f)await f.close().catch(()=>{});if(!res.headersSent)res.writeHead(404);res.end();}})();return true;
 };
}
