import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {EventEmitter} from 'node:events';
test('copied PG configuration starts every connection read-only and never disables it',()=>{
 const source=readFileSync(new URL('../commonly/backend/dist/config/db-pg.js',import.meta.url),'utf8');
 let config,pool;const queries=[];
 class Pool extends EventEmitter {constructor(options){super();config=options;pool=this;}}
 const module={exports:{}};
 vm.runInNewContext(source,{exports:module.exports,module,process:{env:{PG_HOST:'/isolated/test/socket',PG_SSL_ENABLED:'false'}},console:{log(){},warn(){},error(){}},require(name){if(name==='pg')return {Pool};if(name==='dotenv')return {config(){}};if(name==='fs')return {};throw Error('Unexpected require '+name);}});
 assert.equal(config.options,'-c default_transaction_read_only=on');
 pool.emit('connect',{query:async sql=>{queries.push(sql);}});
 assert.equal(queries.some(q=>/read_only\s*=\s*off/i.test(q)),false);
 assert.doesNotMatch(source,/ALTER DATABASE|SET default_transaction_read_only = off/);
});
