// Wikimedia Commons retry pass — slower, retries on 429.
import { readFileSync, writeFileSync } from 'node:fs';

const names = JSON.parse(readFileSync('C:/Users/ahmad/AppData/Local/Temp/imgfetch/names.json', 'utf8'));
const exist = JSON.parse(readFileSync('C:/Users/ahmad/AppData/Local/Temp/imgfetch/allmap.json', 'utf8'));
const missing = Object.keys(names).filter((k) => !(exist[k] && exist[k].length));
console.log('missing:', missing.length);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function searchCommons(query, attempt = 0) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search'
    + `&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=12`
    + '&prop=imageinfo&iiprop=url|size&iiurlwidth=1200&format=json&formatversion=2';
  const res = await fetch(url, { headers: { 'User-Agent': 'SouqTech-SeedScript/1.0 (seed image fetch; contact: dev)' } });
  if (res.status === 429 && attempt < 4) { await sleep(5000 * (attempt + 1)); return searchCommons(query, attempt + 1); }
  if (!res.ok) throw new Error(`${res.status}`);
  const data = await res.json();
  const out = [];
  for (const p of data.query?.pages ?? []) {
    const ii = p.imageinfo?.[0];
    if (!ii || ii.width < 400 || ii.height < 300) continue;
    const u = ii.thumburl || ii.url;
    if (!/\.(jpe?g|png)$/i.test(u)) continue;
    if (/logo|icon|flag|map|diagram|screenshot|chart|coat.of.arms|seal|wordmark/i.test(p.title)) continue;
    out.push(u.split('?')[0]);
    if (out.length >= 3) break;
  }
  return out;
}

const out = { ...exist };
for (const k of missing) {
  const name = names[k];
  const base = name.replace(/\s*\([^)]*\)/g, '').trim();
  const queries = [
    base,
    base.split(' ').slice(0, 5).join(' '),
    base.split(' ').slice(0, 3).join(' '),
  ];
  let imgs = [];
  for (const q of queries) {
    try { imgs = await searchCommons(q); } catch (e) { console.log(`${k}: ERR ${e.message}`); }
    if (imgs.length) break;
    await sleep(800);
  }
  out[k] = imgs;
  console.log(`${k}: ${imgs.length}`);
  await sleep(1200);
}
writeFileSync('C:/Users/ahmad/AppData/Local/Temp/imgfetch/allmap.json', JSON.stringify(out, null, 1));
console.log('DONE with images:', Object.values(out).filter((v) => v && v.length).length);
