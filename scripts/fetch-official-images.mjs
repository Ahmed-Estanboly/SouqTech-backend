// Fetches og:image / twitter:image from official manufacturer product pages
// and writes src/database/official-images.ts.
// Keys match product slugs and device-model keys in seed-data.ts.

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

// slug/key -> official product page URL
const PAGES = {
  // ---- Generated laptop device models ----
  'acer-aspire-5-a515': 'https://www.acer.com/us-en/laptops/aspire/aspire-5',
  'acer-nitro-v-15': 'https://www.acer.com/us-en/laptops/nitro/nitro-v-15',
  'lenovo-ideapad-slim-3': 'https://www.lenovo.com/us/en/p/laptops/ideapad/ideapad-slim-3-laptops/ideapad-slim-3-15irh10/82xk000kus',
  'lenovo-loq-15': 'https://www.lenovo.com/us/en/p/laptops/loq-laptops/loq-15irh10/83jc000kus',
  'dell-inspiron-15-3530': 'https://www.dell.com/en-us/shop/cty/pdp/spd/inspiron-15-3530-laptop',
  'hp-pavilion-15-eg2': 'https://www.hp.com/us-en/shop/pdp/hp-pavilion-15-eg2000',
  'msi-katana-15': 'https://www.msi.com/Laptop/Katana-15-B13VE',
  'asus-vivobook-15': 'https://www.asus.com/us/laptops/for-home/vivobook/asus-vivobook-15-x1504/',
  'samsung-galaxy-book4': 'https://www.samsung.com/us/computing/galaxy-book/galaxy-book4-np750xfg-kd2us/',

  // ---- Generated phone device models ----
  'samsung-galaxy-a15': 'https://www.samsung.com/us/smartphones/galaxy-a15-5g/',
  'samsung-galaxy-a35': 'https://www.samsung.com/us/smartphones/galaxy-a35-5g/',
  'samsung-galaxy-a55': 'https://www.samsung.com/us/smartphones/galaxy-a55-5g/',
  'xiaomi-redmi-note-12': 'https://www.mi.com/global/product/redmi-note-12/',
  'xiaomi-redmi-note-13-pro': 'https://www.mi.com/global/product/redmi-note-13-pro-4g/',
  'realme-note-50': 'https://www.realme.com/global/products/realme-note-50',
  'google-pixel-7a': 'https://store.google.com/product/pixel_7a',
  'apple-iphone-13': 'https://www.apple.com/shop/buy-iphone/iphone-13',
  'apple-iphone-15': 'https://www.apple.com/shop/buy-iphone/iphone-15',

  // ---- Generated tablet device models ----
  'samsung-galaxy-tab-a9': 'https://www.samsung.com/us/tablets/galaxy-tab-a9/',
  'samsung-galaxy-tab-a11': 'https://www.samsung.com/us/tablets/galaxy-tab-a11/',
  'samsung-galaxy-tab-s9-fe': 'https://www.samsung.com/us/tablets/galaxy-tab-s9-fe/',
  'lenovo-tab-m10-plus-3': 'https://www.lenovo.com/us/en/p/tablets/android-tablets/lenovo-tab-m10-plus-3rd-gen-10-6-inch-android-tablet/len101f0001',
  'lenovo-tab-m11': 'https://www.lenovo.com/us/en/p/tablets/android-tablets/lenovo-tab-m11-11-inch-android-tablet/lenovo-tab-m11-11-fhd-android-tablet/len101f0001',
  'xiaomi-redmi-pad-se': 'https://www.mi.com/global/product/redmi-pad-se/',
  'xiaomi-pad-6': 'https://www.mi.com/global/product/xiaomi-pad-6/',
  'apple-ipad-10': 'https://www.apple.com/shop/buy-ipad/ipad-10th-generation',
  'oneplus-pad': 'https://www.oneplus.com/global/oneplus-pad',

  // ---- Laptop accessories ----
  'ugreen-7in1-usb-c-hub': 'https://www.ugreen.com/products/7-in-1-usb-c-hub',
  'anker-535-usb-c-hub': 'https://www.anker.com/products/a8383-usb-c-hub-8-in-1',
  'ugreen-nexode-65w': 'https://www.ugreen.com/products/nexode-65w-usb-c-charger',
  'sabrent-usb-c-hub': 'https://sabrent.com/products/hb-u3p-4-in-1-usb-c-hub',

  // ---- Phone accessories ----
  'anker-523-power-bank': 'https://www.anker.com/products/a1289-powercore-10000-pd',
  'baseus-65w-gan': 'https://www.baseus.com/products/65w-gan-fast-charger',
  'ugreen-usb-c-cable-100w': 'https://www.ugreen.com/products/usb-c-cable-100w-2-pack',
  'spigen-liquid-air-iphone-15': 'https://www.spigen.com/products/liquid-air-iphone-15-case',
  'spigen-glasstrip-iphone-13': 'https://www.spigen.com/products/glasstrt-iphone-13',
  'anker-nano-30w': 'https://www.anker.com/products/a2347-nano-charger',

  // ---- Tablet accessories ----
  'anker-325-power-bank': 'https://www.anker.com/products/a1283-powercore-10000',
  'fintie-keyboard-tab-m10': 'https://www.fintie.com/products/keyboard-case-for-lenovo-tab-m10-plus',
  'spigen-strap-pro-ipad-10': 'https://www.spigen.com/products/strap-pro-apple-ipad-10th-gen-case',
  'ugreen-nexode-45w': 'https://www.ugreen.com/products/nexode-45w-usb-c-charger',

  // ---- DI laptop parts: parent-device official images ----
  'asus-rog-zephyrus-g16-battery': 'https://rog.asus.com/us/laptops/rog-zephyrus/rog-zephyrus-g16-2025/',
  'asus-tuf-a15-battery': 'https://www.asus.com/us/laptops/for-gaming/tuf-gaming/asus-tuf-gaming-a15-2024/',
  'asus-tuf-a15-display': 'https://www.asus.com/us/laptops/for-gaming/tuf-gaming/asus-tuf-gaming-a15-2024/',
  'lenovo-legion-5-pro-battery': 'https://www.lenovo.com/us/en/p/laptops/legion-laptops/legion-5-pro-16iah10/83jc000kus',
  'lenovo-legion-5-pro-keyboard': 'https://www.lenovo.com/us/en/p/laptops/legion-laptops/legion-5-pro-16iah10/83jc000kus',
  'dell-xps-15-battery': 'https://www.dell.com/en-us/shop/cty/pdp/spd/xps-15-laptop',
  'dell-xps-15-display': 'https://www.dell.com/en-us/shop/cty/pdp/spd/xps-15-laptop',
  'hp-victus-15-battery': 'https://www.hp.com/us-en/shop/pdp/hp-victus-15',
  'hp-victus-15-cooling-fan': 'https://www.hp.com/us-en/shop/pdp/hp-victus-15',
  'apple-mbp-14-m3-battery': 'https://www.apple.com/shop/buy-mac/macbook-pro/14-inch-m3-pro-or-max-chip',
  'apple-mba-m2-battery': 'https://www.apple.com/shop/buy-mac/macbook-air',
  'apple-mbp-14-m3-display': 'https://www.apple.com/shop/buy-mac/macbook-pro/14-inch-m3-pro-or-max-chip',
  'apple-mba-m2-display': 'https://www.apple.com/shop/buy-mac/macbook-air',

  // ---- DI phone parts ----
  'samsung-s24-ultra-battery': 'https://www.samsung.com/us/smartphones/galaxy-s24-ultra/',
  'samsung-s24-ultra-display': 'https://www.samsung.com/us/smartphones/galaxy-s24-ultra/',
  'samsung-s24-ultra-back-cover': 'https://www.samsung.com/us/smartphones/galaxy-s24-ultra/',
  'xiaomi-redmi-note-13-battery': 'https://www.mi.com/global/product/redmi-note-13-4g/',
  'xiaomi-redmi-note-13-display': 'https://www.mi.com/global/product/redmi-note-13-4g/',
  'xiaomi-redmi-note-13-charging-port': 'https://www.mi.com/global/product/redmi-note-13-4g/',
  'apple-iphone-15-pro-battery': 'https://www.apple.com/shop/buy-iphone/iphone-15-pro',
  'apple-iphone-15-pro-display': 'https://www.apple.com/shop/buy-iphone/iphone-15-pro',
  'apple-iphone-15-pro-charging-port': 'https://www.apple.com/shop/buy-iphone/iphone-15-pro',

  // ---- DI chargers/adapters & internals ----
  'samsung-45w-charger': 'https://www.samsung.com/us/mobile-accessories/45w-power-adapter-with-usbc-cable-ep-ta845/',
  'apple-70w-adapter': 'https://www.apple.com/shop/product/MW2W3AM/A/70w-usb-c-power-adapter',
  'apple-35w-adapter': 'https://www.apple.com/shop/product/MU6W2AM/A/35w-dual-usb-c-port-compact-power-adapter',
  'apple-20w-adapter': 'https://www.apple.com/shop/product/MHJA3AM/A/20w-usb-c-power-adapter',
  'anker-737-140w': 'https://www.anker.com/products/a1289-powercore-24k',
  'crucial-16gb-ddr5-sodimm-5600': 'https://www.crucial.com/memory/ddr5/ct16g56c46s5',
  'samsung-galaxy-tab-s9-battery': 'https://www.samsung.com/us/tablets/galaxy-tab-s9/',
  'samsung-galaxy-tab-s9-display': 'https://www.samsung.com/us/tablets/galaxy-tab-s9/',

  // ---- Components ----
  'intel-core-i5-14400f': 'https://www.intel.com/content/www/us/en/products/sku/236841/intel-core-i5-processor-14400f-30m-cache-up-to-4-70-ghz/specifications.html',
  'intel-core-i7-14700k': 'https://www.intel.com/content/www/us/en/products/sku/236789/intel-core-i7-processor-14700k-33m-cache-up-to-5-60-ghz/specifications.html',
  'intel-core-i9-14900k': 'https://www.intel.com/content/www/us/en/products/sku/236789/intel-core-i9-processor-14900k-36m-cache-up-to-6-00-ghz/specifications.html',
  'amd-ryzen-5-7600x': 'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600x.html',
  'amd-ryzen-7-7800x3d': 'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-7-7800x3d.html',
  'amd-ryzen-9-7950x': 'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-9-7950x.html',
  'nvidia-rtx-4060-8gb': 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4060-4060ti/',
  'nvidia-rtx-4070-super': 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/',
  'nvidia-rtx-4080-super': 'https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4080-family/',
  'amd-radeon-rx-7600': 'https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7600.html',
  'amd-radeon-rx-7800-xt': 'https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7800-xt.html',
  'intel-arc-b580': 'https://www.intel.com/content/www/us/en/products/sku/241764/intel-arc-b580-graphics/specifications.html',
  'kingston-fury-beast-ddr5-32gb-6000': 'https://www.kingston.com/en/memory/search/model/175953/kf560c36bbek2-32',
  'crucial-ddr5-16gb-5600': 'https://www.crucial.com/memory/ddr5/ct16g56c46u5',
  'corsair-vengeance-ddr5-32gb-6000': 'https://www.corsair.com/us/en/p/memory/cmk32gx5m2e6000z36/vengeance-32gb-2x16gb-ddr5-dram-6000mt-s-c36-memory-kit-cmk32gx5m2e6000z36',
  'gskill-trident-z5-ddr5-32gb-6400': 'https://www.gskill.com/product/163/342/F5-6400J3239F32GX2-TZ5NR',
  'kingston-fury-beast-ddr4-32gb-3200': 'https://www.kingston.com/en/memory/search/model/186053/kf432c16bbk2-32',
  'crucial-ddr4-16gb-3200': 'https://www.crucial.com/memory/ddr4/ct16g4dfra32a',
  'samsung-990-evo-plus-1tb': 'https://semiconductor.samsung.com/consumer-storage/internal-ssd/990-evoplus/',
  'samsung-990-evo-plus-2tb': 'https://semiconductor.samsung.com/consumer-storage/internal-ssd/990-evoplus/',
  'wd-black-sn770-1tb': 'https://www.westerndigital.com/products/internal-drives/wd-black-sn770-nvme-ssd',
  'crucial-t500-2tb': 'https://www.crucial.com/ssd/t500/ct2000t500ssd8',
  'samsung-870-evo-1tb': 'https://semiconductor.samsung.com/consumer-storage/internal-ssd/870-evo-sata-2-5-ssd/',
  'seagate-barracuda-4tb': 'https://www.seagate.com/products/hard-drives/barracuda-hard-drive/',
  'lg-27gp850-b': 'https://www.lg.com/us/monitors/lg-27gp850-b-gaming-monitor',
  'samsung-odyssey-g5-c27g55': 'https://www.samsung.com/us/computing/monitors/gaming/27-odyssey-g5-g55c-ls27fg552enxza/',
  'dell-s2721dgf': 'https://www.dell.com/en-us/shop/s2721dgf/apd/210-bdnx/monitors-monitor-accessories',
  'asus-vg27aq': 'https://rog.asus.com/us/monitors/27-to-31-5-inches/asus-tuf-gaming-vg27aq/',
  'aoc-24g2': 'https://aoc.com/us/gaming/gaming-monitors/24g2/',
  'msi-mag-274qf': 'https://www.msi.com/Monitor/MAG-274QF',

  // ---- DI device models ----
  'asus-rog-zephyrus-g16': 'https://rog.asus.com/us/laptops/rog-zephyrus/rog-zephyrus-g16-2025/',
  'asus-tuf-gaming-a15': 'https://www.asus.com/us/laptops/for-gaming/tuf-gaming/asus-tuf-gaming-a15-2024/',
  'lenovo-legion-5-pro': 'https://www.lenovo.com/us/en/p/laptops/legion-laptops/legion-5-pro-16iah10/83jc000kus',
  'dell-xps-15': 'https://www.dell.com/en-us/shop/cty/pdp/spd/xps-15-laptop',
  'hp-victus-15': 'https://www.hp.com/us-en/shop/pdp/hp-victus-15',
  'apple-macbook-pro-14-m3': 'https://www.apple.com/shop/buy-mac/macbook-pro/14-inch-m3-pro-or-max-chip',
  'apple-macbook-air-m2': 'https://www.apple.com/shop/buy-mac/macbook-air',
  'samsung-galaxy-s24-ultra': 'https://www.samsung.com/us/smartphones/galaxy-s24-ultra/',
  'xiaomi-redmi-note-13': 'https://www.mi.com/global/product/redmi-note-13-4g/',
  'apple-iphone-15-pro': 'https://www.apple.com/shop/buy-iphone/iphone-15-pro',
  'samsung-galaxy-tab-s9': 'https://www.samsung.com/us/tablets/galaxy-tab-s9/',
};

async function fetchImage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/html' },
    redirect: 'follow',
  });
  if (!res.ok) return null;
  const html = await res.text();
  const pick = (re) => {
    const m = html.match(re);
    return m ? m[1] : null;
  };
  return (
    pick(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i) ||
    pick(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i) ||
    pick(/<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i) ||
    pick(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i)
  );
}

const out = {};
const failed = [];
const keys = Object.keys(PAGES);
for (let i = 0; i < keys.length; i++) {
  const key = keys[i];
  const url = PAGES[key];
  try {
    const img = await fetchImage(url);
    if (img && /^https?:/.test(img)) {
      out[key] = [img];
      console.log(`OK   ${key} -> ${img.slice(0, 100)}`);
    } else {
      failed.push(key);
      console.log(`FAIL ${key} (${url})`);
    }
  } catch (e) {
    failed.push(key);
    console.log(`ERR  ${key}: ${e.message}`);
  }
  await new Promise((r) => setTimeout(r, 300));
}

console.log(`\n${Object.keys(out).length} images, ${failed.length} failed:`);
console.log(failed.join('\n'));
