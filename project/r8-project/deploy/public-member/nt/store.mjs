import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { chmodSync } from 'node:fs';
export const ASSET=Object.freeze({requestedIdentifier:'nt',symbol:'NT',tokenClassId:1,chainId:10,decimals:18,address:'0x7563cb33148cD2b929ed85e69F697be13b515Bd0'});
// Internal library only: authenticate MUST be a trusted server-side session adapter.
// No HTTP route, identity DB access, production adapter or signing is provided.
export class OrderPreparationStore {
  #db; #authenticate;
  constructor(path,{authenticate=()=>{throw Error('SESSION_ADAPTER_NOT_CONFIGURED');}}={}) {
    if(path===':memory:')throw Error('PERSISTENT_FILE_REQUIRED');
    this.#authenticate=authenticate;this.#db=new DatabaseSync(path);chmodSync(path,0o600);
    this.#db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=DELETE; PRAGMA synchronous=FULL;
      CREATE TABLE IF NOT EXISTS orders (
        order_uuid TEXT PRIMARY KEY, issuer TEXT NOT NULL, subject TEXT NOT NULL, member_id TEXT NOT NULL,
        idempotency_key TEXT NOT NULL, mode TEXT NOT NULL CHECK(mode IN ('8A','8B')),
        version INTEGER NOT NULL CHECK(version>=1), state TEXT NOT NULL CHECK(state='draft'),
        requested_identifier TEXT NOT NULL CHECK(requested_identifier='nt'), chain_id INTEGER NOT NULL CHECK(chain_id=10),
        token_address TEXT NOT NULL CHECK(token_address='0x7563cb33148cD2b929ed85e69F697be13b515Bd0'),
        decimals INTEGER NOT NULL CHECK(decimals=18), config TEXT NOT NULL,
        UNIQUE(issuer,subject,member_id,idempotency_key));
      CREATE TABLE IF NOT EXISTS configuration_versions (
        order_uuid TEXT NOT NULL REFERENCES orders(order_uuid), version INTEGER NOT NULL, config TEXT NOT NULL,
        PRIMARY KEY(order_uuid,version)); PRAGMA foreign_keys=ON;`);
  }
  #principal(session) {
    const p=this.#authenticate(session);
    if(!p || !['issuer','sub','memberId'].every(k=>typeof p[k]==='string'&&p[k].length>0))throw Error('UNAUTHENTICATED');
    return p;
  }
  #transaction(fn){this.#db.exec('BEGIN IMMEDIATE');try{const r=fn();this.#db.exec('COMMIT');return r;}catch(e){this.#db.exec('ROLLBACK');throw e;}}
  #view(r){return {orderUUID:r.order_uuid,mode:r.mode,version:r.version,state:r.state,asset:{...ASSET},binding:{issuer:r.issuer,sub:r.subject,memberId:r.member_id},configuration:JSON.parse(r.config),ready:false,funded:false,publiclyPublished:false,privateWorkReleased:false};}
  create(session,input) {
    const p=this.#principal(session);
    if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['mode','idempotencyKey'].includes(k)))throw Error('UNSUPPORTED_CREATE_FIELD');
    const {mode,idempotencyKey}=input;
    if(!['8A','8B'].includes(mode)||typeof idempotencyKey!=='string'||!idempotencyKey.length||idempotencyKey.length>128)throw Error('INVALID_CREATE');
    return this.#transaction(()=>{
      const existing=this.#db.prepare('SELECT * FROM orders WHERE issuer=? AND subject=? AND member_id=? AND idempotency_key=?').get(p.issuer,p.sub,p.memberId,idempotencyKey);
      if(existing){if(existing.mode!==mode)throw Error('IDEMPOTENCY_CONFLICT');return this.#view(existing);}
      const id=randomUUID();const config=JSON.stringify(Object.fromEntries(['amountUnits','publisherBudgetUnits','payerAddress','providerMemberId','recipientAddress','evaluatorMemberId','acceptanceTerms','refundTerms','serviceBrief','tenderScope','deadlineProposal','feeLimitUnits','custodyMechanism','transactionLimits'].map(k=>[k,{status:'unconfirmed',proposed:null}])));
      this.#db.prepare('INSERT INTO orders VALUES (?,?,?,?,?,?,1,\'draft\',\'nt\',10,?,18,?)').run(id,p.issuer,p.sub,p.memberId,idempotencyKey,mode,ASSET.address,config);
      this.#db.prepare('INSERT INTO configuration_versions VALUES (?,1,?)').run(id,config);
      return this.get(session,id);
    });
  }
  list(session){const p=this.#principal(session);return this.#db.prepare('SELECT * FROM orders WHERE issuer=? AND subject=? AND member_id=? ORDER BY rowid DESC LIMIT 100').all(p.issuer,p.sub,p.memberId).map(r=>this.#view(r));}
  get(session,id){const p=this.#principal(session);const r=this.#db.prepare('SELECT * FROM orders WHERE order_uuid=? AND issuer=? AND subject=? AND member_id=?').get(id,p.issuer,p.sub,p.memberId);if(!r)throw Error('NOT_FOUND_OR_FORBIDDEN');return this.#view(r);}
  configure(session,id,expectedVersion,patch){
    return this.#transaction(()=>{
      const order=this.get(session,id);
      if(!Number.isSafeInteger(expectedVersion)||expectedVersion!==order.version)throw Error('VERSION_CONFLICT');
      if(!patch||typeof patch!=='object'||Array.isArray(patch)||!Object.keys(patch).length)throw Error('INVALID_PATCH');
      const config=order.configuration;
      for(const [key,value] of Object.entries(patch)){
        if(!Object.hasOwn(config,key))throw Error('UNSUPPORTED_CONFIG_FIELD');
        if(key.endsWith('Units')){
          if(typeof value!=='string'||! /^[1-9][0-9]*$/.test(value)||value.length>78||BigInt(value)>2n**256n-1n)throw Error('INVALID_AMOUNT');
        }else if(typeof value!=='string'||!value.trim()||value.length>4096)throw Error('INVALID_CONFIG');
        if(key.endsWith('Address')&&!/^0x[0-9a-fA-F]{40}$/.test(value))throw Error('INVALID_ADDRESS');
        config[key]={status:'unconfirmed',proposed:value};
      }
      const serialized=JSON.stringify(config);const next=order.version+1;
      const result=this.#db.prepare('UPDATE orders SET config=?,version=? WHERE order_uuid=? AND version=?').run(serialized,next,id,expectedVersion);
      if(result.changes!==1)throw Error('VERSION_CONFLICT');
      this.#db.prepare('INSERT INTO configuration_versions VALUES (?,?,?)').run(id,next,serialized);
      return this.get(session,id);
    });
  }
  history(session,id){this.get(session,id);return this.#db.prepare('SELECT version,config FROM configuration_versions WHERE order_uuid=? ORDER BY version').all(id).map(r=>({version:r.version,configuration:JSON.parse(r.config)}));}
  blockers(session,id){const o=this.get(session,id);return ['FUNDS_EXECUTION_DISABLED','SESSION_ADAPTER_NOT_PRODUCTION_REVIEWED','CUSTODY_NOT_APPROVED','AUTHORITATIVE_LOCK_NOT_VERIFIED','TRANSACTION_LIMITS_NOT_AUTHORIZED','FINANCIAL_RECONCILER_NOT_IMPLEMENTED',...(o.mode==='8B'?['PUBLISH_TIME_LOCK_NOT_VERIFIED']:[]),...Object.keys(o.configuration).filter(k=>o.configuration[k].status!=='confirmed').map(k=>'UNCONFIRMED_'+k)];}
  requireAction(session,id,action){const reasons=this.blockers(session,id);throw Error('FUNDS_EXECUTION_DISABLED: '+String(action)+'; '+reasons.join(','));}
  close(){this.#db.close();}
}
