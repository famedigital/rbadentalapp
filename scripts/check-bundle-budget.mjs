import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist/assets';
/** Soft CI gate — main JS + CSS under budget (kB). */
/** Three.js dental pilot is lazy-loaded; allow headroom for vendor + chart. */
const MAX_TOTAL_KB = 2200;

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else if (/\.(js|css)$/.test(name)) acc.push({ p, kb: st.size / 1024 });
  }
  return acc;
}

const files = walk(DIST);
const total = files.reduce((n, f) => n + f.kb, 0);
console.log(
  files
    .sort((a, b) => b.kb - a.kb)
    .slice(0, 8)
    .map((f) => `${f.kb.toFixed(1)}kb\t${f.p}`)
    .join('\n')
);
console.log(`Total assets: ${total.toFixed(1)} kb (budget ${MAX_TOTAL_KB} kb)`);
if (total > MAX_TOTAL_KB) {
  console.error('Bundle budget exceeded');
  process.exit(1);
}
