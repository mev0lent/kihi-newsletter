import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { check } from './preflight.mjs';

const footer = '<a href="{{ unsubscribe }}">Abmelden</a>';
const valid = `<table role="presentation"><tr><td><img src="https://example.org/image.jpg" alt="Pferd"><a href="https://example.org/?a=1&amp;b=2">Website</a></td></tr></table>${footer}`;

test('valid campaign, personalization and supported links pass', () => {
  const html = valid + '{% if contact.FIRSTNAME %}Hallo {{ contact.FIRSTNAME }}{% else %}Hallo{% endif %}'
    + '<a href="mailto:office@example.org?subject=Hallo%20Welt">Mail</a><a href="tel:+49621678993">Telefon</a><a href="{{ mirror }}">Browser</a>';
  assert.deepEqual(check(html), { errors: [], warnings: [] });
});

test('unfinished editing markers only pass in template mode', () => {
  const html = `${footer}<img src="[[BILD_URL]]" alt="[[BILDBESCHREIBUNG]]">[[TEXT]]`;
  assert.deepEqual(check(html, { template: true }).errors, []);
  assert.ok(check(html).errors.length);
});

test('missing, wrong and non-clickable unsubscribe links fail', () => {
  for (const html of ['', '{{ unsubscribe }}', '<a href="{{ unsubscribe_url }}">Abmelden</a>', '<img src="{{ unsubscribe }}" alt="">']) {
    assert.ok(check(html).errors.length, html);
  }
});

test('local, empty, insecure and disguised active addresses fail', () => {
  for (const href of ['', '#', 'photo.jpg', 'file:///C:/private', 'http://example.org', 'javascript:alert(1)', 'java&#x73;cript:alert(1)', 'java&#10;script:alert(1)', 'data:text/html,test', 'https://user:password@example.org', 'https://example.org/<script>']) {
    assert.ok(check(`${footer}<a href="${href}">Link</a>`).errors.length, href);
  }
});

test('active elements, event handlers and ambiguous attributes fail', () => {
  for (const html of ['<script>alert(1)</script>', '<form></form>', '<iframe src="https://example.org"></iframe>', '<img src="https://example.org/a.jpg" alt="" onerror="alert(1)">', '<a href="https://example.org" href="javascript:alert(1)">Link</a>', '<img src="https://example.org/a.jpg" alt="" srcset="file:///private">', '<div style="background:url(file:///private)">Text</div>']) {
    assert.ok(check(footer + html).errors.length, html);
  }
});

test('unexpected variables and unbalanced conditions fail', () => {
  for (const expression of ['{{ event_title }}', '{{ "now" | date: "%B %Y" }}', '{% else %}', '{% endif %}', '{% if contact.FIRSTNAME %}', '{% if contact.FIRSTNAME %}{% else %}{% else %}{% endif %}']) {
    assert.ok(check(footer + expression).errors.length, expression);
  }
});

test('missing image descriptions fail; decorative empty alt is valid', () => {
  assert.ok(check(footer + '<img src="https://example.org/a.jpg">').errors.length);
  assert.deepEqual(check(footer + '<img src="https://example.org/a.jpg" alt="">').errors, []);
});

test('size limits count UTF-8 bytes', () => {
  assert.ok(check(footer + 'a'.repeat(80 * 1024)).warnings.length);
  assert.ok(check(footer + '🐴'.repeat(26 * 1024)).errors.length);
});

test('all three masters pass, remain unsendable with markers, and have balanced tables', () => {
  for (const file of ['newsletter-1-monatsbericht.html', 'newsletter-2-event-einladung.html', 'newsletter-3-digest.html']) {
    const html = readFileSync(new URL(file, import.meta.url), 'utf8');
    assert.deepEqual(check(html, { template: true }), { errors: [], warnings: [] }, file);
    assert.ok(check(html).errors.length, file);
    assert.ok(html.indexOf('<!-- Preheader -->') < html.indexOf('href="{{ mirror }}"'), file);
    let depth = 0;
    for (const tag of html.matchAll(/<\/?table\b[^>]*>/g)) {
      depth += tag[0].startsWith('</') ? -1 : 1;
      assert.ok(depth >= 0, file);
    }
    assert.equal(depth, 0, file);
    const filled = html.replace(/\[\[([A-Z][A-Z0-9_]*)\]\]/g, (_, name) => name.endsWith('_URL') ? 'https://example.org/image.jpg' : 'Geprüfter Inhalt');
    assert.deepEqual(check(filled), { errors: [], warnings: [] }, file);
  }
});

test('CLI succeeds from another folder and returns failures for incomplete output or bad arguments', () => {
  const script = fileURLToPath(new URL('preflight.mjs', import.meta.url));
  const master = fileURLToPath(new URL('newsletter-1-monatsbericht.html', import.meta.url));
  for (const [args, status] of [[['--templates'], 0], [[master], 1], [[], 1], [['--unknown'], 1], [[`${master}.missing`], 1], [['--templates', master], 1]]) {
    const result = spawnSync(process.execPath, [script, ...args], { cwd: tmpdir(), encoding: 'utf8' });
    assert.equal(result.status, status, result.stdout + result.stderr);
  }
});
