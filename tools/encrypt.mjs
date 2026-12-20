// Encrypts the voucher URL with the puzzle's solution and writes it into index.html.
// Usage: node tools/encrypt.mjs "https://your-voucher-url"
// The URL never appears in the page in plain text; only the right accusation can decrypt it.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const SOLUTION = 'tio|stocking|tree'; // suspect|tool|location ids – must match index.html
const url = process.argv[2];
if (!url) { console.error('Usage: node tools/encrypt.mjs "https://…"'); process.exit(1); }

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', enc.encode(SOLUTION), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(url)));
const b64 = a => Buffer.from(a).toString('base64');
const blob = JSON.stringify({ salt: b64(salt), iv: b64(iv), ct: b64(ct) });

const file = new URL('../index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const re = /(\/\*SECRET\*\/).*?(\/\*END\*\/)/s;
if (!re.test(html)) { console.error('Marker not found in index.html'); process.exit(1); }
writeFileSync(file, html.replace(re, `$1${blob}$2`));
console.log('index.html updated.');
