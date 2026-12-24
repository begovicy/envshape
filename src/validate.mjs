const TYPES = new Set(['string','integer','boolean','url']);
const RULES = new Set(['type','required','minLength','maxLength','enum','min','max','requires','requiredWhen','forbidCredentials']);
const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const isKey = x => typeof x === 'string' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(x);
const present = v => v !== undefined && v !== null && v !== '';
function checkSchema(schema) {
  if (!isObject(schema)) throw new TypeError('Schema must be an object');
  const keys = Object.keys(schema);
  for (const [key,spec] of Object.entries(schema)) {
    if (!isKey(key) || !isObject(spec)) throw new TypeError('Invalid schema entry');
    if (Object.keys(spec).some(k=>!RULES.has(k))) throw new TypeError('Unknown schema rule');
    const type = spec.type ?? 'string';
    if (!TYPES.has(type)) throw new TypeError('Unknown schema type');
    if (spec.forbidCredentials !== undefined && (type !== 'url' || typeof spec.forbidCredentials !== 'boolean')) throw new TypeError('forbidCredentials requires URL type and boolean');
    if (spec.required !== undefined && typeof spec.required !== 'boolean') throw new TypeError('required must be boolean');
    for (const bound of ['minLength','maxLength']) {
      if (spec[bound] !== undefined && (!Number.isSafeInteger(spec[bound]) || spec[bound] < 0)) throw new TypeError('Invalid length bound');
    }
    if (spec.minLength !== undefined && spec.maxLength !== undefined && spec.minLength > spec.maxLength) throw new TypeError('Inverted length bounds');
    if (spec.enum !== undefined && (!Array.isArray(spec.enum) || !spec.enum.length || !spec.enum.every(x=>typeof x==='string') || new Set(spec.enum).size !== spec.enum.length)) throw new TypeError('Invalid enum');
    for (const bound of ['min','max']) {
      if (spec[bound] !== undefined && (type !== 'integer' || !Number.isSafeInteger(spec[bound]))) throw new TypeError('Numeric bounds require integer type');
    }
    if (spec.min !== undefined && spec.max !== undefined && spec.min > spec.max) throw new TypeError('Inverted numeric bounds');
    const reference = k => isKey(k) && k !== key && Object.hasOwn(schema,k);
    if (spec.requires !== undefined && (!Array.isArray(spec.requires) || !spec.requires.length || !spec.requires.every(reference) || new Set(spec.requires).size !== spec.requires.length)) throw new TypeError('Invalid dependency');
    if (spec.requiredWhen !== undefined) {
      const c = spec.requiredWhen;
      if (!isObject(c) || Object.keys(c).length !== 2 || !reference(c.key) || typeof c.equals !== 'string' || !c.equals) throw new TypeError('Invalid requiredWhen');
    }
  }
  return keys;
}

export function inspectSchema(schema) {
  const names=checkSchema(schema),keys=[],dependencies=[];
  for(const key of names){
    const spec=schema[key],condition=spec.requiredWhen;
    const presence=(spec.required??!condition)?'required':condition?'conditional':'optional';
    const item={key,type:spec.type??'string',presence,enumCount:spec.enum?.length??0,
      constraints:['minLength','maxLength','min','max','forbidCredentials'].filter(k=>spec[k]!==undefined)};
    keys.push(item);
    if(condition)dependencies.push({from:condition.key,to:key,kind:'conditional'});
    for(const target of spec.requires??[])dependencies.push({from:key,to:target,kind:'requires'});
  }
  return {checked:keys.length,keys,dependencies};
}

export function validate(schema, env) {
  const keys = checkSchema(schema);
  if (!isObject(env)) throw new TypeError('Environment must be an object');
  const errors = [];
  const get = k => Object.hasOwn(env,k) ? env[k] : undefined;
  for (const key of keys) {
    const spec = schema[key], type = spec.type ?? 'string', value = get(key);
    const condition = spec.requiredWhen;
    const required = (spec.required ?? !condition) || (condition && get(condition.key) === condition.equals);
    const add = code => errors.push({key,code});
    if (!present(value)) {
      if (required) add('missing');
      continue;
    }
    let valid = typeof value === 'string', credentials = false;
    if (valid && type === 'integer') valid = /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value));
    if (valid && type === 'boolean') valid = /^(true|false)$/i.test(value);
    if (valid && type === 'url') {
      try { const u = new URL(value); valid = Boolean(u.hostname) && ['http:','https:'].includes(u.protocol); credentials = Boolean(u.username || u.password); } catch { valid=false; }
    }
    if (!valid) add('invalid_type');
    else if (spec.forbidCredentials && credentials) add('url_credentials');
    else if (spec.minLength !== undefined && value.length < spec.minLength) add('too_short');
    else if (spec.maxLength !== undefined && value.length > spec.maxLength) add('too_long');
    else if (spec.enum && !spec.enum.includes(value)) add('not_allowed');
    else if (spec.min !== undefined && Number(value) < spec.min) add('below_min');
    else if (spec.max !== undefined && Number(value) > spec.max) add('above_max');
    if (spec.requires?.some(k=>!present(get(k)))) add('dependency_missing');
  }
  return {ok:errors.length===0,checked:keys.length,errors};
}
