#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { validate,inspectSchema } from '../src/validate.mjs';
const args=process.argv.slice(2);
if (args.includes('--help') || !args.length) {
  console.log('Usage: envshape schema.json [--env .env] [--json] | envshape schema.json --inspect');
  process.exit(args.length?0:2);
}
try {
  const schema=JSON.parse(readFileSync(args[0],'utf8'));
  if(args.includes('--inspect')){
    if(args.length!==2||args[1]!=='--inspect')throw Error('Invalid inspection arguments');
    console.log(JSON.stringify(inspectSchema(schema),null,2));
    process.exit(0);
  }
  const env={...process.env};
  let json=false;
  for(let i=1;i<args.length;i++){
    if(args[i]==='--json') json=true;
    else if(args[i]==='--env' && args[i+1]) Object.assign(env,parseEnv(readFileSync(args[++i],'utf8')));
    else throw new Error('Invalid arguments');
  }
  const result=validate(schema,env);
  if(json) console.log(JSON.stringify(result,null,2));
  else { console.log(result.ok?'Configuration valid: '+result.checked+' checks':'Configuration invalid: '+result.errors.length+' issue(s)'); for(const e of result.errors) console.log(e.key+': '+e.code); }
  process.exitCode=result.ok?0:1;
} catch { console.error('envshape: invalid input, unreadable file or schema. No environment values printed.'); process.exitCode=2; }
