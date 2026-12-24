import test from 'node:test';
import assert from 'node:assert/strict';
import {validate} from '../src/validate.mjs';
test('inclusive integer range',()=>{
  const s={PORT:{type:'integer',min:1,max:65535}};
  for(const value of ['1','65535']) assert.equal(validate(s,{PORT:value}).ok,true);
  for(const [value,code] of [['0','below_min'],['65536','above_max'],['1.5','invalid_type']])
    assert.deepEqual(validate(s,{PORT:value}).errors,[{key:'PORT',code}]);
});
test('conditional requirements',()=>{
  const s={MODE:{enum:['local','remote']},TOKEN:{requiredWhen:{key:'MODE',equals:'remote'},minLength:6}};
  assert.equal(validate(s,{MODE:'local'}).ok,true);
  assert.deepEqual(validate(s,{MODE:'remote'}).errors,[{key:'TOKEN',code:'missing'}]);
  assert.equal(validate(s,{MODE:'remote',TOKEN:'private'}).ok,true);
});
test('presence dependencies',()=>{
  const s={USER:{required:false,requires:['PASSWORD']},PASSWORD:{required:false}};
  assert.equal(validate(s,{}).ok,true);
  assert.deepEqual(validate(s,{USER:'private-user'}).errors,[{key:'USER',code:'dependency_missing'}]);
});
test('maximum length',()=>assert.deepEqual(validate({A:{maxLength:2}},{A:'123'}).errors,[{key:'A',code:'too_long'}]));
test('reject invalid rules before checking values',()=>{
  for(const spec of [{min:0},{type:'integer',min:2,max:1},{minLength:5,maxLength:4},{typo:true},{enum:[]},{requires:['X']},{requiredWhen:{key:'A',equals:'x'}}])
    assert.throws(()=>validate({A:spec},{}),TypeError);
});
test('prototype values are not environment values',()=>{
  const env=Object.create({A:'private'});
  assert.deepEqual(validate({A:{}},env).errors,[{key:'A',code:'missing'}]);
});
test('condition and dependency errors never expose values',()=>{
  const s={MODE:{},TOKEN:{requiredWhen:{key:'MODE',equals:'private-mode'},maxLength:2,requires:['USER']},USER:{required:false}};
  const result=JSON.stringify(validate(s,{MODE:'private-mode',TOKEN:'private-token'}));
  assert.ok(!result.includes('private-'));
});
test('malformed environment',()=>assert.throws(()=>validate({A:{}},null),TypeError));


test('optional strict URL policy rejects embedded credentials without exposing values',()=>{
 const s={ENDPOINT:{type:'url',forbidCredentials:true}};
 assert.deepEqual(validate(s,{ENDPOINT:'https://user:secret@example.com/'}).errors,[{key:'ENDPOINT',code:'url_credentials'}]);
 assert.equal(validate(s,{ENDPOINT:'https://example.com/path'}).ok,true);
 assert.equal(validate({ENDPOINT:{type:'url'}},{ENDPOINT:'https://user:secret@example.com/'}).ok,true);
 assert.throws(()=>validate({ENDPOINT:{type:'string',forbidCredentials:true}},{}));
 assert.throws(()=>validate({ENDPOINT:{type:'url',forbidCredentials:'yes'}},{}));
});
