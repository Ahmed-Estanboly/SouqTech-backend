// Openverse image fetcher v2 — uses real product names from names.json.
// Usage: node scripts/fetch-openverse-images.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const names = JSON.parse(readFileSync('C:/Users/ahmad/AppData/Local/Temp/imgfetch/names.json', 'utf8'));
const ovPath = 'C:/Users/ahmad/AppData/Local/Temp/imgfetch/ovmap.json';
const ov = JSON.parse(readFileSync(ovPath, 'utf8'));

const GENERIC_PART = /battery|display|screen|keyboard|cooling-fan|back-cover|charging-port/i;
const PART_QUERY = {
  battery: 'laptop battery replacement',
  display: 'laptop screen display',
  keyboard: 'backlit laptop keyboard',
  'cooling-fan': 'computer cooling fan',
  'back-cover': 'smartphone back cover glass',
  'charging-port': 'usb c charging port flex cable',
};

function queryFor(key, name) {
  const kl = key.toLowerCase();
  for (const [suffix, q] of Object.entries(PART_QUERY)) {
    if (kl.endsWith('-' + suffix) || kl.includes(suffix)) {
      // smartphone parts vs laptop parts: guess by brand context
      if (/s24|iphone|galaxy|redmi|xiaomi|pixel|tab/.test(kl)) {
        return { battery: 'smartphone battery', display: 'smartphone screen display', 'back-cover': 'smartphone back cover glass', 'charging-port': 'smartphone charging port flex cable' }[suffix] || q;
      }
      return q;
    }
  }
  // strip parenthetical part numbers, keep brand + product name
  const clean = name.replace(/\s*\([^)]*\)/g, '').replace(/\s{2,}/g, ' ').trim();
  return clean;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function searchImages(query, pageSize = 20) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=${pageSize}&license_type=all`;
  const res = await fetch(url, { headers: { 'User-Agent': 'SouqTech-SeedScript/1.0' } });
  if (!res.ok) throw new Error(`${res.status}`);
  const data = await res.json();
  const seen = new Set(); const urls = [];
  for (const r of data.results ?? []) {
    if (!r.url) continue;
    const clean = r.url.split('?')[0];
    if (!/\.(jpe?g|png|webp)$/i.test(clean)) continue;
    if (/logo|icon|flag|map|diagram|screenshot|chart|poster|wallpaper/i.test(clean)) continue;
    if (seen.has(clean)) continue;
    seen.add(clean); urls.push(clean);
    if (urls.length >= 3) break;
  }
  return urls;
}

// retry pass for keys still empty, with simplified query (first 4 words)
const todo = Object.keys(names).filter((k) => !(ov[k] && ov[k].length));
console.log('retrying', todo.length, 'keys');
for (const k of todo) {
  const name = names[k];
  let q = queryFor(k, name);
  try {
    let imgs = await searchImages(q);
    if (!imgs.length) {
      // fallback: brand + core model words only
      const short = name.replace(/\s*\([^)]*\)/g, '').split(' ').slice(0, 5).join(' ');
      imgs = await searchImages(short);
      if (imgs.length) q = short;
    }
    ov[k] = imgs;
    console.log(`${k}: ${imgs.length} <- "${q}"`);
  } catch (e) {
    console.log(`${k}: FAIL ${e.message}`);
    ov[k] = ov[k] || [];
  }
  await sleep(350);
}
writeFileSync(ovPath, JSON.stringify(ov, null, 1));
console.log('DONE total with images:', Object.values(ov).filter((v) => v && v.length).length);
