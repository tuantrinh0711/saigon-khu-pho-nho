import english from './locales/en.json';

export type TextKey = keyof typeof english;
export type LaunchLocale = 'en';
export type MessageValues = Readonly<Record<string, string | number | Date>>;

export const FALLBACK_LOCALE: LaunchLocale = 'en';
export const SUPPORTED_LOCALES: readonly LaunchLocale[] = ['en'];
let activeLocale: LaunchLocale = FALLBACK_LOCALE;
const localeListeners = new Set<(locale: LaunchLocale) => void>();

export function initializeLocale(storage: Pick<Storage, 'getItem'> | null, browserLocale = 'en'): LaunchLocale {
  let saved: string | null = null;
  try { saved = storage?.getItem('saigon.locale.v1') ?? null; } catch { /* use browser/fallback */ }
  const desired = saved ?? browserLocale.split('-')[0]?.toLowerCase() ?? FALLBACK_LOCALE;
  activeLocale = isLaunchLocale(desired) ? desired : FALLBACK_LOCALE;
  return activeLocale;
}

export function getLocale(): LaunchLocale {
  return activeLocale;
}

export function setLocale(locale: string, storage: Pick<Storage, 'setItem'> | null = safeStorage()): boolean {
  if (!isLaunchLocale(locale)) return false;
  activeLocale = locale;
  try { storage?.setItem('saigon.locale.v1', locale); } catch { /* choice remains active for this page */ }
  localeListeners.forEach((listener) => listener(activeLocale));
  return true;
}

export function onLocaleChange(listener: (locale: LaunchLocale) => void): () => void {
  localeListeners.add(listener);
  return () => localeListeners.delete(listener);
}

export function isLaunchLocale(locale: string): locale is LaunchLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale);
}

/** English is the fallback resource. Never expose an unknown internal key to the player. */
export function text(key: TextKey): string {
  return english[key] ?? '';
}

export function safeText(key: string): string {
  return Object.prototype.hasOwnProperty.call(english, key) ? english[key as TextKey] : '';
}

/** ICU-style message formatter supporting arguments, number/date/time, plural/select/selectordinal. */
export function formatText(key: TextKey, values: MessageValues = {}, locale: string = activeLocale): string {
  return formatMessage(text(key), values, locale);
}

export function formatMessage(message: string, values: MessageValues = {}, locale = 'en'): string {
  let output = '';
  for (let index = 0; index < message.length;) {
    if (message[index] !== '{') { output += message[index]; index += 1; continue; }
    const end = matchingBrace(message, index);
    if (end < 0) { output += message.slice(index); break; }
    const expression = message.slice(index + 1, end);
    output += formatExpression(expression, values, locale);
    index = end + 1;
  }
  return output;
}

export function formatNumber(value: number, locale: string = activeLocale): string {
  return new Intl.NumberFormat(locale).format(value);
}

export function formatDate(value: Date, locale: string = activeLocale, options: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat(locale, options).format(value);
}

export function formatCurrency(value: number, currency: string, locale: string = activeLocale): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}

function formatExpression(expression: string, values: MessageValues, locale: string): string {
  const [name, type = '', ...rest] = splitTopLevel(expression, ',').map((part) => part.trim());
  if (!name) return '';
  const value = values[name];
  if (value === undefined) return '';
  if (!type) return formatScalar(value, locale);
  const body = rest.join(',').trim();
  if (type === 'number') {
    if (typeof value !== 'number') return '';
    const style = body.split(',')[0]?.trim();
    if (style === 'integer') return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
    if (style === 'percent') return new Intl.NumberFormat(locale, { style: 'percent' }).format(value);
    if (style === 'currency') {
      const currency = body.match(/currency\s*=\s*([A-Z]{3})/)?.[1] ?? 'USD';
      return formatCurrency(value, currency, locale);
    }
    return formatNumber(value, locale);
  }
  if (type === 'date' || type === 'time') {
    if (!(value instanceof Date)) return '';
    const options: Intl.DateTimeFormatOptions = type === 'date' ? { dateStyle: 'medium' } : { timeStyle: 'short' };
    return formatDate(value, locale, options);
  }
  if (type === 'select' || type === 'plural' || type === 'selectordinal') {
    const cases = parseCases(body);
    let chosen: string | undefined;
    if (type === 'select') {
      chosen = cases.get(String(value));
    } else if (typeof value === 'number') {
      const exact = cases.get(`=${value}`);
      const offset = Number(body.match(/(?:^|\s)offset:(\d+)/)?.[1] ?? 0);
      const category = new Intl.PluralRules(locale, { type: type === 'selectordinal' ? 'ordinal' : 'cardinal' }).select(value - offset);
      chosen = exact ?? cases.get(category);
      if (chosen !== undefined) chosen = chosen.replace(/#/g, formatNumber(value - offset, locale));
    }
    return formatMessage(chosen ?? cases.get('other') ?? '', values, locale);
  }
  return formatScalar(value, locale);
}

function formatScalar(value: string | number | Date, locale: string): string {
  if (value instanceof Date) return formatDate(value, locale);
  if (typeof value === 'number') return formatNumber(value, locale);
  return value;
}

function splitTopLevel(value: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === '{') depth += 1;
    else if (value[i] === '}') depth -= 1;
    else if (value[i] === separator && depth === 0) { parts.push(value.slice(start, i)); start = i + 1; }
  }
  parts.push(value.slice(start));
  return parts;
}

function parseCases(source: string): Map<string, string> {
  const cases = new Map<string, string>();
  const offset = source.match(/(?:^|\s)offset:\d+/)?.[0];
  let i = offset ? source.indexOf(offset) + offset.length : 0;
  while (i < source.length) {
    while (/\s|,/.test(source[i] ?? '')) i += 1;
    const keyStart = i;
    while (i < source.length && !/\s|\{/.test(source[i] ?? '')) i += 1;
    if (i === keyStart) { i += 1; continue; }
    const key = source.slice(keyStart, i);
    while (/\s/.test(source[i] ?? '')) i += 1;
    if (source[i] !== '{') break;
    const end = matchingBrace(source, i);
    if (end < 0) break;
    cases.set(key, source.slice(i + 1, end));
    i = end + 1;
  }
  return cases;
}

function matchingBrace(value: string, open: number): number {
  let depth = 0;
  for (let i = open; i < value.length; i += 1) {
    if (value[i] === '{') depth += 1;
    else if (value[i] === '}' && --depth === 0) return i;
  }
  return -1;
}

function safeStorage(): Pick<Storage, 'setItem'> | null {
  try { return globalThis.localStorage; } catch { return null; }
}
