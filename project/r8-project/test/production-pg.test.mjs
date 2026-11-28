import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {EventEmitter} from 'node:events';
const source=readFileSync(new URL('../commonly/backend/dist/config/db-pg.js',import.meta.url),'utf8');
function config(env){
 let options;class Pool extends EventEmitter {constructor(o){super();options=o;}}
 const module={exports:{}};
 vm.runInNewContext(source,{URL,module,exports:module.exports,process:{env},console:{log(){},warn(){},error(){}},require(n){if(n==='pg')return {Pool};if(n==='dotenv')return {config(){}};if(n==='fs')return {};throw Error(n);}});
 return options;
}
test('[FIXTURE: VM Pool only, no database] writer requires two exact gates, HTTPS origin and Unix socket; no automatic ALTER',()=>{
 const env={PG_HOST:'/fixture/socket',ENABLE_PUBLIC_WRITES:'true',ALLOW_PUBLIC_PG_WRITER:'true',PUBLIC_ORIGIN:'https://cloud.example',PG_SSL_ENABLED:'false'};
 assert.equal(config(env).options,'-c default_transaction_read_only=on');
 for(const change of [{ENABLE_PUBLIC_WRITES:undefined},{ALLOW_PUBLIC_PG_WRITER:undefined},{ENABLE_PUBLIC_WRITES:'1'},{PUBLIC_ORIGIN:'http://cloud.example'},{PUBLIC_ORIGIN:'https://cloud.example/'},{PG_HOST:'127.0.0.1'}]) assert.equal(config({...env,...change}).options,'-c default_transaction_read_only=on');
 assert.doesNotMatch(source,/ALTER\s+DATABASE|SET\s+default_transaction_read_only\s*=\s*off/i);
});
