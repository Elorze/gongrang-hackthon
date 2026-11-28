export function validateOrigin(value) {
  if(typeof value !== 'string' || !value) throw Error('Explicit PUBLIC_ORIGIN is required');
  const u = new URL(value);
  if(!['http:','https:'].includes(u.protocol) || u.username || u.password || u.origin !== value) throw Error('PUBLIC_ORIGIN must be an exact http(s) origin without a path, credentials, query or fragment');
  return {origin:u.origin,host:u.host};
}

export function createReadOnlyHandler({origin,next}) {
  const {host}=validateOrigin(origin);
  return async (q,r)=>{
    const reject=(status,message='')=>{r.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});r.end(message);};
    if(q.headers.host!==host) return reject(403);
    if(!['GET','HEAD'].includes(q.method)) return reject(503,'只读迁移预览：HTTPS 与登录尚未配置，登录和写入暂不可用。');
    if(!q.url?.startsWith('/') || q.url.startsWith('//') || q.url.includes('\\')) return reject(400);
    let path;try {path=decodeURIComponent(new URL(q.url,origin).pathname);} catch {return reject(400);}
    if(path.startsWith('//') || path.includes('\\')) return reject(400);
    if(path==='/callback') return reject(503,'只读迁移预览：HTTPS 与登录尚未配置，登录和写入暂不可用。');
    if(q.method==='HEAD') q.method='GET'; // Node suppresses the response body using its original request method.
    return next(q,r);
  };
}
