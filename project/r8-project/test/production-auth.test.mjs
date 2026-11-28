import test from 'node:test';
import assert from 'node:assert/strict';
import {createProvider} from '../semi-login/provider.mjs';
test('[FIXTURE: configuration only] rejects unsafe explicit callbacks before transport',async()=>{
 for(const redirectUri of ['',null,'http://cloud.example/callback','https://u:p@cloud.example/callback','https://cloud.example/other','https://cloud.example/callback?x=1','https://cloud.example/callback#x','https://CLOUD.example/callback']) {
  await assert.rejects(createProvider(credentials,{redirectUri}),/redirect/i);
 }
});

const credentials={clientId:'semi_'+'a'.repeat(32),clientSecret:'b'.repeat(64)};
const tx={state:'fixture-state',nonce:'fixture-nonce',verifier:'c'.repeat(43)};

test('[FIXTURE: no Semi network/account] explicit HTTPS redirect replaces Mac callback and sends nonce + PKCE',async()=>{
 const p=await createProvider(credentials,{publicMember:true,redirectUri:'https://cloud.example/callback'});
 const u=await p.authorizationUrl(tx);
 assert.equal(u.searchParams.get('redirect_uri'),'https://cloud.example/callback');
 assert.equal(u.searchParams.get('nonce'),tx.nonce);
 assert.equal(u.searchParams.get('code_challenge_method'),'S256');
 assert.equal(u.origin,'https://www.semi.im');
});
