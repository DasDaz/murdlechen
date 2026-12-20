// Encrypts the voucher URL and writes it into index.html.
// Usage: node tools/encrypt.mjs "https://your-voucher-url"
// You'll be asked for the identity-check answer (e.g. the first-date place). It is never stored anywhere —
// the voucher can only be decrypted with the correct accusation AND that answer.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto, createHash } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const SOLUTION = 'tio|stocking|tree'; // suspect|tool|location ids – must match index.html
const url = process.argv[2];
if (!url) { console.error('Usage: node tools/encrypt.mjs "https://…"'); process.exit(1); }

const rl = createInterface({ input: process.stdin, output: process.stdout });
const rawAnswer = await rl.question('Identity answer (e.g. the restaurant name): ');
rl.close();

// Same normalisation as index.html: no accents, lowercase, letters/digits only, no spaces
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const answer = norm(rawAnswer);
if (answer.length < 2) { console.error('Answer too short.'); process.exit(1); }

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', enc.encode(`${SOLUTION}|${answer}`), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(url)));
const b64 = a => Buffer.from(a).toString('base64');
const check = createHash('sha256').update('murdlechen|' + SOLUTION).digest('base64');
const blob = JSON.stringify({ salt: b64(salt), iv: b64(iv), ct: b64(ct), check });

const file = new URL('../index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const re = /(\/\*SECRET\*\/).*?(\/\*END\*\/)/s;
if (!re.test(html)) { console.error('Marker not found in index.html'); process.exit(1); }
writeFileSync(file, html.replace(re, `$1${blob}$2`));
console.log(`index.html updated. She'll need to answer "${answer}" (case, accents and extra words don't matter).`);
