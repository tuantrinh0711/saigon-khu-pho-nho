/** Development helper for checking expansion, punctuation, and RTL container behavior. */
export function pseudoLocalize(message: string, expansion = 1.35): string {
  const accented: Record<string, string> = {
    a: 'á', e: 'ë', i: 'ï', o: 'ô', u: 'ü', A: 'Á', E: 'Ë', I: 'Ï', O: 'Ô', U: 'Ü',
  };
  const expanded = [...message].map((character) => accented[character] ?? character).join('');
  const padding = Math.max(0, Math.ceil(message.length * (expansion - 1)));
  return `［${expanded}${'~'.repeat(padding)}］`;
}
