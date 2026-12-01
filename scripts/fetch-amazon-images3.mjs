// Final targeted fixes: specific queries for missing + wrong-brand matches.
import { readFileSync, writeFileSync } from 'node:fs';

const fmPath = 'C:/Users/ahmad/AppData/Local/Temp/imgfetch/finalmap.json';
const exist = JSON.parse(readFileSync(fmPath, 'utf8'));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u) => (await fetch(u, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, redirect: 'follow' })).text();

// key -> {q: amazon query, must:/regex/ tested against title slug, prefer:/regex/}
const FIX = {
  'lenovo-tab-m10-plus-3': { q: 'Lenovo Tab M10 Plus 3rd Gen tablet', must: /tab.*m10|m10.*plus/i },
  'samsung-990-evo-plus-1tb': { q: 'Samsung 990 EVO Plus 1TB NVMe SSD', must: /990.*evo/i },
  'samsung-990-evo-plus-2tb': { q: 'Samsung 990 EVO Plus 2TB NVMe SSD', must: /990.*evo/i },
  'wd-black-sn770-1tb': { q: 'WD Black SN770 1TB NVMe SSD', must: /sn770/i },
  'samsung-870-evo-1tb': { q: 'Samsung 870 EVO 1TB SATA SSD', must: /870.*evo/i },
  'anker-523-power-bank': { q: 'Anker PowerCore 10000 PD power bank', must: /anker|powercore/i },
  'anker-325-power-bank': { q: 'Anker 325 Power Bank PowerCore 10000', must: /anker|powercore/i },
  'anker-nano-30w': { q: 'Anker Nano 30W USB C charger A2347', must: /anker|nano/i },
  'anker-535-usb-c-hub': { q: 'Anker 535 USB C Hub 8 in 1', must: /anker/i },
  'ugreen-7in1-usb-c-hub': { q: 'UGREEN 7 in 1 USB C hub 100W', must: /ugreen/i },
  'baseus-65w-gan': { q: 'Baseus 65W GaN charger Nexode', must: /baseus/i },
  'spigen-liquid-air-iphone-15': { q: 'Spigen Liquid Air iPhone 15 case', must: /spigen|liquid air/i },
  'spigen-glasstrip-iphone-13': { q: 'Spigen Glasstrt iPhone 13 glass', must: /spigen|glasstrt/i },
  'spigen-strap-pro-ipad-10': { q: 'Spigen Strap Pro iPad 10th gen case', must: /spigen|strap pro/i },
  'apple-70w-adapter': { q: 'Apple 70W USB C Power Adapter', must: /apple|70w/i },
  'apple-35w-adapter': { q: 'Apple 35W USB C Power Adapter dual', must: /apple|35w/i },
  'dell-s2721dgf': { q: 'Dell S2721DGF 27 inch monitor', must: /s2721dgf|dell/i },
  'acer-aspire-5-a515': { q: 'Acer Aspire 5 A515 laptop', must: /aspire.*5|a515/i },
  'samsung-45w-charger': { q: 'Samsung 45W Super Fast Charging charger EP-TA845', must: /samsung|45w|ep-ta845/i },
};

async function searchOnce(q) {
  const html = await get(`https://www.amazon.com/s?k=${encodeURIComponent(q)}`);
  const blocks = html.split('data-asin="');
  const cands = [];
  for (let i = 1; i < Math.min(blocks.length, 12); i++) {
    const asin = blocks[i].slice(0, 10);
    if (!/^[A-Z0-9]{10}$/.test(asin)) continue;
    const seg = blocks[i].slice(0, 30000);
    const m = seg.match(/href="\/([A-Za-z0-9%+\-]+)\/dp\/[A-Z0-9]{10}/);
    const title = m ? decodeURIComponent(m[1]).replace(/-/g, ' ') : '';
    const img = (seg.match(/https:\/\/m\.media-amazon\.com\/images\/I\/[A-Za-z0-9+_-]+\._AC_[A-Z]+\d+_\.jpg/) || [])[0];
    if (img && title) cands.push({ asin, title, img: img.replace(/\._AC_[A-Z]+\d+_\.jpg$/, '._AC_SY500_.jpg') });
  }
  return cands;
}

for (const [k, f] of Object.entries(FIX)) {
  try {
    const cands = await searchOnce(f.q);
    const hit = cands.find((c) => f.must.test(c.title));
    if (hit) {
      exist[k] = [hit.img];
      console.log(`${k}: OK ${hit.asin} "${hit.title.slice(0, 70)}"`);
    } else {
      console.log(`${k}: no match (${cands.slice(0, 2).map((c) => c.title.slice(0, 40)).join(' | ')})`);
    }
  } catch (e) { console.log(`${k}: ERR ${e.message}`); }
  await sleep(1100);
}
writeFileSync(fmPath, JSON.stringify(exist, null, 1));
console.log('DONE with images:', Object.values(exist).filter((v) => v && v.length).length);
