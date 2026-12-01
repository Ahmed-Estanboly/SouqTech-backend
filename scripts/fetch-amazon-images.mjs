// Amazon product-image fetcher v2 — uses /slug/dp/ASIN links + first card image.
// Usage: node scripts/fetch-amazon-images.mjs <names.json> <exist.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';

const [,, namesPath, existPath, outPath] = process.argv;
const names = JSON.parse(readFileSync(namesPath, 'utf8'));
const exist = JSON.parse(readFileSync(existPath, 'utf8'));

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, redirect: 'follow' });
  return res.text();
}

function slugTitle(block) {
  const m = block.match(/href="\/([A-Za-z0-9%+\-]+)\/dp\/[A-Z0-9]{10}/);
  if (!m) return '';
  return decodeURIComponent(m[1]).replace(/-/g, ' ');
}

function keyTokens(name) {
  const m = name.match(/(i[3579][- ]?\d{4,5}[A-Z]*|Ryzen\s?\d\s?\d{4,5}[A-Z0-9]*|RTX\s?\d{4}\s?(?:Ti|Super)?|RX\s?\d{4}\s?(?:XT)?|Arc\s?B\d{3}|DDR[45][- ]?\d{3,5}|F5-\d{4}[A-Z0-9-]*|CT[A-Z0-9]{4,}|KF[A-Z0-9]{4,}|CMK[A-Z0-9]+|SN\d{3,4}[A-Z]*|T500|990 ?EVO|870 ?EVO|B58\d{3}|G[56]55C?|S27\d{4}[A-Z]*|VG\d{2}[A-Z]{2}|24G2|MAG-\d{3}[A-Z]*|A515-\d+|ANV15-\d+|15IRH10|B13VE-\d*|X1504[A-Z]*|FA506[A-Z0-9-]*|G614[A-Z0-9-]*|16IAH10|SM-[A-Z0-9]+|SMX[A-Z0-9]+|Galaxy\s?[AS]\d+|Note\s?\d+|Pixel\s?\d+a?|iPhone\s?\d+|iPad\s?\d+|Tab\s?[A-Z0-9]+|M10|M11|Pad\s?6|Note 50|Zenbook|Vivobook|IdeaPad|LOQ|Katana|Nitro|Aspire|Inspiron|Pavilion|Victus|XPS|Zephyrus|Legion|Odyssey|Vengeance|Trident|Fury|Beast|Exos|Barracuda|Nexode|PowerCore|Power ?Bank|USB-C? ?Hub|Adapter|Charger|Cable|Case|Glass|Keyboard|Battery|Display|Fan|Back Cover)/i);
  return m ? m[0].toUpperCase().replace(/[\s-]/g, '') : null;
}

async function fetchAmazon(name) {
  const q = encodeURIComponent(name.replace(/\s*\([^)]*\)/g, '').split(' ').slice(0, 8).join(' '));
  const html = await get(`https://www.amazon.com/s?k=${q}`);
  const blocks = html.split('data-asin="');
  const tried = [];
  for (let i = 1; i < Math.min(blocks.length, 10); i++) {
    const asin = blocks[i].slice(0, 10);
    if (!/^[A-Z0-9]{10}$/.test(asin)) continue;
    const seg = blocks[i].slice(0, 30000);
    const title = slugTitle(seg);
    const img = (seg.match(/https:\/\/m\.media-amazon\.com\/images\/I\/[A-Za-z0-9+_-]+\._AC_[A-Z]+\d+_\.jpg/) || [])[0];
    if (!img || !title) continue;
    tried.push(`${asin}:${title.slice(0, 40)}`);
    const tok = keyTokens(name);
    const tn = title.toUpperCase().replace(/[\s\-_'&]+/g, '');
    const tokN = tok ? tok.replace(/[\s\-_'&]+/g, '') : null;
    if (tokN && !tn.includes(tokN)) continue;
    const big = img.replace(/\._AC_[A-Z]+\d+_\.jpg$/, '._AC_SY500_.jpg');
    return { asin, img: big, title };
  }
  return { tried };
}

const out = { ...exist };
const keys = Object.keys(names).filter((k) => !(exist[k] && exist[k].length));
console.log('amazon pass for', keys.length, 'keys');
for (const k of keys) {
  try {
    const r = await fetchAmazon(names[k]);
    if (r && r.img) {
      out[k] = [r.img];
      console.log(`${k}: OK ${r.asin} "${r.title.slice(0, 70)}"`);
    } else {
      console.log(`${k}: no match ${r?.tried ? r.tried.slice(0, 3).join(' | ') : ''}`);
    }
  } catch (e) {
    console.log(`${k}: ERR ${e.message}`);
  }
  await sleep(1000);
}
writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log('DONE with images:', Object.values(out).filter((v) => v && v.length).length);
