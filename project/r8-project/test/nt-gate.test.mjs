import test from 'node:test';import assert from 'node:assert/strict';import {productionConfig} from '../deploy/public-member/preview-ripple/production-policy.mjs';
test('production configuration can never opt into funds execution',()=>{assert.throws(()=>productionConfig({PUBLIC_ORIGIN:'https://nt.fixture',ENABLE_NT_FUNDS:'true'}),/FUNDS_EXECUTION_DISABLED/);});
