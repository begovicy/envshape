import test from 'node:test';
import assert from 'node:assert/strict';
import {validate} from '../src/validate.mjs';
test('valid typed environment',()=>assert.deepEqual(validate({PORT:{type:'integer'},DEBUG:{type:'boolean'},API:{type:'url'}},{PORT:'8080',DEBUG:'false',API:'https://example.com'}),{ok:true,checked:3,errors:[]}));
test('missing, invalid, optional',()=>assert.deepEqual(validate({A:{},B:{type:'integer'},C:{required:false}},{B:'secret-value'}).errors,[{key:'A',code:'missing'},{key:'B',code:'invalid_type'}]));
test('never emits input values',()=>assert.equal(JSON.stringify(validate({TOKEN:{minLength:40}},{TOKEN:'private-token'})).includes('private-token'),false));
test('enum and length',()=>assert.equal(validate({MODE:{enum:['prod']},TOKEN:{minLength:5}},{MODE:'dev',TOKEN:'123'}).errors.length,2));
test('rejects malformed schema',()=>assert.throws(()=>validate({A:{type:'unknown'}},{})));
test('rejects overflow and non-HTTP URLs',()=>assert.equal(validate({N:{type:'integer'},U:{type:'url'}},{N:'9999999999999999999',U:'file:///secret'}).errors.length,2));
