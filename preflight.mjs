import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const masters = ['newsletter-1-monatsbericht.html', 'newsletter-2-event-einladung.html', 'newsletter-3-digest.html']
  .map((name) => new URL(name, import.meta.url));
const marker = /^\[\[[A-Z][A-Z0-9_]*\]\]$/;
const variables = new Set(['unsubscribe', 'mirror', 'contact.FIRSTNAME']);
const conditions = new Set(['if contact.FIRSTNAME', 'else', 'endif']);

function decodeAttribute(value) {
  return value.replace(/&#(x[\da-f]+|\d+);?/gi, (_, n) => {
    const code = n[0].toLowerCase() === 'x' ? parseInt(n.slice(1), 16) : Number(n);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '\ufffd';
  }).replace(/&(?:amp|quot|apos|lt|gt|colon|Tab|NewLine);/g, (entity) => ({
    '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>',
    '&colon;': ':', '&Tab;': '\t', '&NewLine;': '\n',
  })[entity]);
}

export function check(html, { template = false } = {}) {
  const errors = [];
  const warnings = [];
  const source = html.replace(/<!--[\s\S]*?-->/g, '');
  if (Buffer.byteLength(html, 'utf8') >= 100 * 1024) errors.push('HTML erreicht das lokale Limit von 100 KiB. Kürzen und erneut prüfen.');
  else if (Buffer.byteLength(html, 'utf8') >= 80 * 1024) warnings.push('HTML über 80 KiB: Größe nach Brevo-Verarbeitung prüfen.');
  if (!template && /\[\[[\s\S]*?\]\]/.test(source)) errors.push('Unfertige [[BEARBEITUNGSMARKER]] ersetzen.');
  for (const match of source.matchAll(/\{\{([\s\S]*?)\}\}/g)) {
    if (!variables.has(match[1].trim())) errors.push(`Unbekannte Brevo-Variable: ${match[0]}`);
  }
  const stack = [];
  for (const match of source.matchAll(/\{%([\s\S]*?)%\}/g)) {
    const expression = match[1].trim();
    if (!conditions.has(expression)) errors.push(`Unbekannte Brevo-Bedingung: ${match[0]}`);
    else if (expression.startsWith('if ')) stack.push(false);
    else if (expression === 'else') {
      if (!stack.length || stack.at(-1)) errors.push('else ohne passendes if oder mehrfaches else.');
      else stack[stack.length - 1] = true;
    } else if (!stack.length) errors.push('endif ohne if.');
    else stack.pop();
  }
  if (stack.length) errors.push('Brevo-if ohne endif.');
  let unsubscribe = false;
  // shortcut: prüft die einfachen Projekt-Templates, kein vollständiger HTML-Parser oder Sanitizer; bei fremdem HTML einen Parser einsetzen.
  for (const tag of source.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
    const name = tag[1].toLowerCase();
    const attrs = new Map();
    for (const attr of tag[2].matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      const key = attr[1].toLowerCase();
      if (attrs.has(key)) errors.push(`Doppeltes Attribut ${key} in <${name}>.`);
      attrs.set(key, decodeAttribute(attr[2] ?? attr[3] ?? attr[4] ?? ''));
    }
    if (/^(script|iframe|object|embed|form|input|button|textarea|select|svg|math|base|link)$/.test(name)) errors.push(`Aktiver Inhalt <${name}> ist nicht erlaubt.`);
    for (const [key] of attrs) {
      if (/^on/i.test(key) || /^(srcdoc|srcset|action|formaction|xlink:href)$/i.test(key)) errors.push(`Nicht erlaubtes Attribut ${key}.`);
    }
    if (/expression\s*\(|url\s*\(|@import/i.test(attrs.get('style') ?? '')) errors.push('Aktive oder externe CSS-Inhalte im style-Attribut.');
    if (name === 'img' && !attrs.has('alt')) errors.push('Bild ohne alt-Attribut.');
    if (name === 'img' && !attrs.has('src')) errors.push('Bild ohne src.');
    if (name === 'a' && !attrs.has('href')) errors.push('Link ohne href.');
    if (name === 'table' && attrs.get('role') !== 'presentation') warnings.push('Layout-Tabelle ohne role="presentation".');
    for (const key of ['href', 'src', 'background']) {
      if (!attrs.has(key)) continue;
      const value = attrs.get(key).trim();
      if (template && marker.test(value)) continue;
      if (name === 'a' && key === 'href' && /^\{\{\s*(unsubscribe|mirror)\s*\}\}$/.test(value)) {
        if (/unsubscribe/.test(value)) unsubscribe = true;
        continue;
      }
      try {
        const url = new URL(value);
        const allowed = key === 'href' && name === 'a' ? ['https:', 'mailto:', 'tel:'] : ['https:'];
        if (!allowed.includes(url.protocol) || url.username || url.password || /[\u0000-\u0020<>]/.test(value)) throw new Error();
        if (url.protocol === 'mailto:' && !/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(url.pathname)) throw new Error();
        if (url.protocol === 'tel:' && !/^\+?[\d().-]+$/.test(url.pathname)) throw new Error();
      } catch {
        errors.push(`Ungültige oder unsichere ${key}-Adresse: ${value || '(leer)'}`);
      }
    }
  }
  if (!unsubscribe) errors.push('Klickbarer Abmeldelink mit {{ unsubscribe }} fehlt.');
  return { errors: [...new Set(errors)], warnings: [...new Set(warnings)] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const template = args[0] === '--templates';
  const paths = template ? masters : args;
  if (!paths.length || (!template && args.some((p) => p.startsWith('--'))) || (template && args.length !== 1)) {
    console.error('Nutzung: node preflight.mjs --templates | node preflight.mjs AUSGABE.html [...]');
    process.exitCode = 1;
  } else {
    for (const path of paths) {
      const label = path instanceof URL ? fileURLToPath(path) : path;
      try {
        const result = check(readFileSync(path, 'utf8'), { template });
        console.log(`${result.errors.length ? 'FEHLER' : 'OK'}: ${label}${template ? ' (Vorlage, keine Versandfreigabe)' : ''}`);
        for (const message of result.errors) console.error(`  Fehler: ${message}`);
        for (const message of result.warnings) console.warn(`  Hinweis: ${message}`);
        if (result.errors.length) process.exitCode = 1;
      } catch (error) {
        console.error(`FEHLER: ${label}: ${error.message}`);
        process.exitCode = 1;
      }
    }
  }
}
