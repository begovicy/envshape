export function validate(schema, env) {
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) throw new TypeError('Schema must be an object');
  const errors = [];
  for (const [key, spec] of Object.entries(schema)) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || !spec || typeof spec !== 'object' || Array.isArray(spec)) throw new TypeError('Invalid schema entry');
    const type = spec.type ?? 'string';
    if (!['string','integer','boolean','url'].includes(type)) throw new TypeError('Unknown schema type');
    if (spec.required !== undefined && typeof spec.required !== 'boolean') throw new TypeError('required must be boolean');
    if (spec.minLength !== undefined && (!Number.isInteger(spec.minLength) || spec.minLength < 0)) throw new TypeError('Invalid minLength');
    if (spec.enum !== undefined && (!Array.isArray(spec.enum) || !spec.enum.every(x=>typeof x==='string'))) throw new TypeError('enum must be strings');
    const value = Object.hasOwn(env,key) ? env[key] : undefined;
    if (value == null || value === '') { if (spec.required !== false) errors.push({key,code:'missing'}); continue; }
    let valid = typeof value === 'string';
    if (type === 'integer') valid &&= /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value));
    if (type === 'boolean') valid &&= /^(true|false)$/i.test(value);
    if (type === 'url') { try { const u=new URL(value); valid &&= Boolean(u.hostname) && ['http:','https:'].includes(u.protocol); } catch { valid=false; } }
    if (!valid) errors.push({key,code:'invalid_type'});
    else if (spec.minLength !== undefined && value.length < spec.minLength) errors.push({key,code:'too_short'});
    else if (spec.enum && !spec.enum.includes(value)) errors.push({key,code:'not_allowed'});
  }
  return {ok:errors.length===0,checked:Object.keys(schema).length,errors};
}
