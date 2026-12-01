// Amazon pass 2 — brand-strict, model-token-relaxed; also re-checks wrong-brand hits.
import { readFileSync, writeFileSync } from 'node:fs';

const names = JSON.parse(readFileSync('C:/Users/ahmad/AppData/Local/Temp/imgfetch/names.json', 'utf8'));
const exist = JSON.parse(readFileSync('C:/Users/ahmad/AppData/Local/Temp/imgfetch/finalmap.json', 'utf8'));

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u) => (await fetch(u, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, redirect: 'follow' })).text();

const BRAND_OF = {
  'acer-': 'Acer', 'lenovo-': 'Lenovo', 'dell-': 'Dell', 'hp-': 'HP', 'msi-': 'MSI',
  'asus-': 'ASUS', 'samsung-': 'Samsung', 'xiaomi-': 'Xiaomi', 'redmi-': 'Xiaomi',
  'realme-': 'realme', 'google-': 'Google', 'apple-': 'Apple', 'ugreen-': 'UGREEN',
  'anker-': 'Anker', 'sabrent-': 'SABRENT', 'baseus-': 'Baseus', 'spigen-': 'Spigen',
  'fintie-': 'Fintie', 'crucial-': 'Crucial', 'intel-': 'Intel', 'amd-': 'AMD',
  'nvidia-': 'NVIDIA', 'kingston-': 'Kingston', 'corsair-': 'Corsair', 'gskill-': 'G.Skill',
  'wd-': 'WD', 'seagate-': 'Seagate', 'lg-': 'LG', 'aoc-': 'AOC', 'oneplus-': 'OnePlus',
};
function brandOf(key) { for (const [p, b] of Object.entries(BRAND_OF)) if (key.startsWith(p)) return b; return null; }

// distinctive model tokens per key (short forms that appear in Amazon slugs)
const TOK = {
  'amd-ryzen-5-7600x': '7600X', 'amd-ryzen-7-7800x3d': '7800X3D', 'amd-ryzen-9-7950x': '7950X',
  'nvidia-rtx-4060-8gb': '4060', 'nvidia-rtx-4070-super': '4070', 'nvidia-rtx-4080-super': '4080',
  'amd-radeon-rx-7600': 'RX 7600', 'amd-radeon-rx-7800-xt': '7800 XT', 'intel-arc-b580': 'B580',
  'samsung-990-evo-plus-1tb': '990 EVO', 'samsung-990-evo-plus-2tb': '990 EVO',
  'wd-black-sn770-1tb': 'SN770', 'samsung-870-evo-1tb': '870 EVO',
  'aoc-24g2': '24G2', 'samsung-odyssey-g5-c27g55': 'Odyssey', 'dell-s2721dgf': 'S2721',
  'asus-vg27aq': 'VG27AQ', 'msi-mag-274qf': 'MAG 274', 'lg-27gp850-b': '27GP850',
  'samsung-galaxy-book4': 'Galaxy Book4', 'acer-aspire-5-a515': 'Aspire 5',
  'lenovo-ideapad-slim-3': 'IdeaPad Slim 3', 'lenovo-loq-15': 'LOQ 15',
  'dell-inspiron-15-3530': 'Inspiron 15 3530', 'hp-pavilion-15-eg2': 'Pavilion 15',
  'msi-katana-15': 'Katana 15', 'asus-vivobook-15': 'Vivobook 15',
  'samsung-galaxy-a15': 'Galaxy A15', 'samsung-galaxy-a35': 'Galaxy A35', 'samsung-galaxy-a55': 'Galaxy A55',
  'xiaomi-redmi-note-12': 'Redmi Note 12', 'xiaomi-redmi-note-13-pro': 'Redmi Note 13 Pro',
  'realme-note-50': 'Note 50', 'google-pixel-7a': 'Pixel 7a',
  'samsung-galaxy-tab-a9': 'Tab A9', 'samsung-galaxy-tab-a11': 'Tab A11', 'samsung-galaxy-tab-s9-fe': 'Tab S9 FE',
  'lenovo-tab-m10-plus-3': 'Tab M10', 'lenovo-tab-m11': 'Tab M11', 'xiaomi-redmi-pad-se': 'Redmi Pad', 'xiaomi-pad-6': 'Xiaomi Pad 6',
  'apple-ipad-10': 'iPad 10', 'oneplus-pad': 'OnePlus Pad',
  'ugreen-7in1-usb-c-hub': 'UGREEN', 'anker-535-usb-c-hub': 'Anker', 'ugreen-nexode-65w': 'Nexode',
  'sabrent-usb-c-hub': 'SABRENT', 'anker-523-power-bank': 'Anker', 'baseus-65w-gan': 'Baseus',
  'ugreen-usb-c-cable-100w': 'UGREEN', 'spigen-liquid-air-iphone-15': 'Spigen', 'spigen-glasstrip-iphone-13': 'Spigen',
  'anker-nano-30w': 'Anker', 'anker-325-power-bank': 'Anker', 'fintie-keyboard-tab-m10': 'Fintie',
  'spigen-strap-pro-ipad-10': 'Spigen', 'ugreen-nexode-45w': 'Nexode',
  'samsung-45w-charger': '45W', 'apple-70w-adapter': '70W', 'apple-35w-adapter': '35W', 'apple-20w-adapter': '20W',
  'anker-737-140w': '737', 'crucial-16gb-ddr5-sodimm-5600': 'SODIMM', 'intel-core-i5-14400f': '14400F',
  'intel-core-i7-14700k': '14700K', 'intel-core-i9-14900k': '14900K', 'kingston-fury-beast-ddr5-32gb-6000': 'KF560',
  'crucial-ddr5-16gb-5600': 'CT16G56', 'corsair-vengeance-ddr5-32gb-6000': 'Vengeance',
  'gskill-trident-z5-ddr5-32gb-6400': 'Trident Z5', 'kingston-fury-beast-ddr4-32gb-3200': 'KF432',
  'crucial-ddr4-16gb-3200': 'DDR4', 'seagate-barracuda-4tb': 'Barracuda',
  'asus-rog-zephyrus-g16': 'Zephyrus', 'asus-tuf-gaming-a15': 'TUF Gaming A15', 'lenovo-legion-5-pro': 'Legion 5 Pro',
  'dell-xps-15': 'XPS 15', 'hp-victus-15': 'Victus 15', 'apple-macbook-pro-14-m3': 'MacBook Pro',
  'apple-macbook-air-m2': 'MacBook Air', 'apple-iphone-15-pro': 'iPhone 15 Pro', 'apple-iphone-15': 'iPhone 15',
  'apple-iphone-13': 'iPhone 13', 'apple-ipad-10': 'iPad', 'samsung-galaxy-s24-ultra': 'S24 Ultra',
  'samsung-galaxy-tab-s9': 'Tab S9', 'xiaomi-redmi-note-13': 'Redmi Note 13',
  'samsung-galaxy-tab-a9': 'Tab A9',
};

function slugTitle(block) {
  const m = block.match(/href="\/([A-Za-z0-9%+\-]+)\/dp\/[A-Z0-9]{10}/);
  return m ? decodeURIComponent(m[1]).replace(/-/g, ' ') : '';
}
const norm = (s) => s.toUpperCase().replace(/[\s\-_'&.,()]+/g, '');

async function searchOnce(q) {
  const html = await get(`https://www.amazon.com/s?k=${encodeURIComponent(q)}`);
  const blocks = html.split('data-asin="');
  const cands = [];
  for (let i = 1; i < Math.min(blocks.length, 12); i++) {
    const asin = blocks[i].slice(0, 10);
    if (!/^[A-Z0-9]{10}$/.test(asin)) continue;
    const seg = blocks[i].slice(0, 30000);
    const title = slugTitle(seg);
    const img = (seg.match(/https:\/\/m\.media-amazon\.com\/images\/I\/[A-Za-z0-9+_-]+\._AC_[A-Z]+\d+_\.jpg/) || [])[0];
    if (img && title) cands.push({ asin, title, img: img.replace(/\._AC_[A-Z]+\d+_\.jpg$/, '._AC_SY500_.jpg') });
  }
  return cands;
}

// which keys to (re)process: no image yet OR amazon-sourced but possibly wrong brand
const redo = [];
for (const k of Object.keys(names)) {
  const cur = exist[k];
  if (!cur || !cur.length) { redo.push(k); continue; }
  if (/m\.media-amazon/.test(cur[0])) redo.push(k); // re-verify brand
}
console.log('processing', redo.length, 'keys');

for (const k of redo) {
  const name = names[k];
  const brand = brandOf(k);
  const tok = TOK[k] || name.replace(/\s*\([^)]*\)/g, '').split(' ').slice(0, 5).join(' ');
  const queries = [
    `${brand ? brand + ' ' : ''}${tok}`,
    name.replace(/\s*\([^)]*\)/g, '').split(' ').slice(0, 7).join(' '),
    tok,
  ].filter(Boolean);
  let done = false;
  for (const q of [...new Set(queries)]) {
    try {
      const cands = await searchOnce(q);
      for (const c of cands) {
        const tn = norm(c.title);
        const tokN = norm(tok);
        const brandN = brand ? norm(brand) : null;
        const brandOk = !brandN || tn.includes(brandN) || /AMAZONBASICS|AMAZON/.test(tn) === false && !brandN;
        // require model token AND (brand match or generic acceptable)
        if (!tn.includes(tokN)) continue;
        if (brandN && !tn.includes(brandN)) {
          // allow if token is very distinctive (model number) and title has *a* brand
          const distinctive = /\d{3,}|KF\d|CT\d|CMK|SN\d|B\d{3}|G\d{2}|S\d{4}|T500|990|870/.test(tok);
          if (!distinctive) continue;
        }
        exist[k] = [c.img];
        console.log(`${k}: OK ${c.asin} "${c.title.slice(0, 70)}"`);
        done = true;
        break;
      }
      if (done) break;
    } catch (e) { console.log(`${k}: ERR ${e.message}`); }
    await sleep(900);
  }
  if (!done) console.log(`${k}: STILL MISSING`);
  await sleep(600);
}
writeFileSync('C:/Users/ahmad/AppData/Local/Temp/imgfetch/finalmap.json', JSON.stringify(exist, null, 1));
console.log('DONE with images:', Object.values(exist).filter((v) => v && v.length).length);
