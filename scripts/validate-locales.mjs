import { readFile } from 'node:fs/promises';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

const localeDir = new URL('../src/localization/locales/', import.meta.url);
const entries = (await readdir(localeDir)).filter((name) => name.endsWith('.json'));
if (!entries.includes('en.json')) throw new Error('Required fallback locale en.json is missing.');
const base = JSON.parse(await readFile(new URL('en.json', localeDir), 'utf8'));
const baseKeys = Object.keys(base).sort();
for (const file of entries.filter((name) => name !== 'en.json')) {
  const locale = JSON.parse(await readFile(new URL(file, localeDir), 'utf8'));
  const keys = Object.keys(locale).sort();
  const missing = baseKeys.filter((key) => !Object.hasOwn(locale, key));
  const extra = keys.filter((key) => !Object.hasOwn(base, key));
  if (missing.length || extra.length) throw new Error(`${file}: missing [${missing.join(', ')}], extra [${extra.join(', ')}]`);
}
console.log(`Validated ${entries.length} locale file(s), ${baseKeys.length} message keys.`);
