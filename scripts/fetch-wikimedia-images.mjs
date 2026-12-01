// Wikimedia Commons image fetcher for remaining seed products.
// Usage: node scripts/fetch-wikimedia-images.mjs <names.json> <existing.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';

const [,, namesPath, existPath, outPath] = process.argv;
const names = JSON.parse(readFileSync(namesPath, 'utf8'));
const exist = JSON.parse(readFileSync(existPath, 'utf8'));

const missing = Object.keys(names).filter((k) => !(exist[k] && exist[k].length));
console.log('missing after openverse:', missing.length);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function searchCommons(query) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search'
    + `&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=12`
    + '&prop=imageinfo&iiprop=url|size&iiurlwidth=1200&format=json&formatversion=2';
  const res = await fetch(url, { headers: { 'User-Agent': 'SouqTech-SeedScript/1.0 (seed image fetch)' } });
  if (!res.ok) throw new Error(`${res.status}`);
  const data = await res.json();
  const pages = data.query?.pages ?? [];
  const out = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii) continue;
    if (ii.width < 400 || ii.height < 300) continue;
    const u = ii.thumburl || ii.url;
    if (!/\.(jpe?g|png)$/i.test(u)) continue;
    if (/logo|icon|flag|map|diagram|screenshot|chart|coat.of.arms|seal/i.test(p.title)) continue;
    out.push(u.split('?')[0]);
    if (out.length >= 3) break;
  }
  return out;
}

const out = { ...exist };
for (const k of missing) {
  const name = names[k];
  // simplify: drop spec parentheticals, keep first ~6 words
  let q = name.replace(/\s*\([^)]*\)/g, '').split(' ').slice(0, 6).join(' ');
  try {
    let imgs = await searchCommons(q);
    if (!imgs.length) imgs = await searchCommons(q.split(' ').slice(0, 4).join(' '));
    out[k] = imgs;
    console.log(`${k}: ${imgs.length} <- "${q}"`);
  } catch (e) {
    console.log(`${k}: FAIL ${e.message}`);
    out[k] = [];
  }
  await sleep(300);
}
writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log('DONE with images:', Object.values(out).filter((v) => v && v.length).length);
