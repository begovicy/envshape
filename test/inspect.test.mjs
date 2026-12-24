import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectSchema} from '../src/validate.mjs';
test('inspection exposes structure but not literal condition or enum values',()=>{
 const s={MODE:{enum:['production','development']},TOKEN:{requiredWhen:{key:'MODE',equals:'production'},minLength:8},URL:{type:'url',required:false,requires:['TOKEN'],forbidCredentials:true}};
 const r=inspectSchema(s);
 assert.equal(r.checked,3);
 assert.deepEqual(r.keys.map(k=>[k.key,k.presence]),[['MODE','required'],['TOKEN','conditional'],['URL','optional']]);
 assert.deepEqual(r.dependencies,[{from:'MODE',to:'TOKEN',kind:'conditional'},{from:'URL',to:'TOKEN',kind:'requires'}]);
 assert.equal(r.keys[0].enumCount,2);
 assert.ok(!JSON.stringify(r).includes('production'));
 assert.ok(!JSON.stringify(r).includes('development'));
});
test('inspection validates schema and handles empty contract',()=>{
 assert.throws(()=>inspectSchema({A:{requires:['B']}}));
 assert.deepEqual(inspectSchema({}),{checked:0,keys:[],dependencies:[]});
});
