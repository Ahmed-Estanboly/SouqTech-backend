#!/usr/bin/env bash
# Fetch official product images: download page HTML, extract candidate image
# URLs (og:image + CDN image links in markup), filter junk, verify each with
# a real range-request, emit JSON map key -> [url].
# Usage: bash scripts/fetch-official-images.sh > /tmp/imgmap.json
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

JUNK_RE='logo|icon|favicon|sprite|social|share-image|share_image|flag|payment|avatar|badge|pixel|spinner|loader|placeholder|blank\.|spacer|1x1|tracking|beacon|og-default|og\.png|new-logo|like-|facebook-|twitter-|instagram-|banner-ad|advert'

declare -A PAGES
PAGES[acer-aspire-5-a515]='https://www.acer.com/us-en/laptops/aspire/aspire-5'
PAGES[acer-nitro-v-15]='https://www.acer.com/us-en/laptops/nitro/nitro-v-15'
PAGES[lenovo-ideapad-slim-3]='https://www.lenovo.com/us/en/p/laptops/ideapad/ideapad-slim-3-laptops/ideapad-slim-3-15irh10/82xk000kus'
PAGES[lenovo-loq-15]='https://www.lenovo.com/us/en/p/laptops/loq-laptops/loq-15irh10/83jc000kus'
PAGES[dell-inspiron-15-3530]='https://www.dell.com/en-us/shop/cty/pdp/spd/inspiron-15-3530-laptop'
PAGES[hp-pavilion-15-eg2]='https://www.hp.com/us-en/shop/pdp/hp-pavilion-15-eg2000'
PAGES[msi-katana-15]='https://www.msi.com/Laptop/Katana-15-B13VE'
PAGES[asus-vivobook-15]='https://www.asus.com/us/laptops/for-home/vivobook/asus-vivobook-15-x1504/'
PAGES[samsung-galaxy-book4]='https://www.samsung.com/za/computing/galaxy-book/galaxy-book4-np750xfg-kd2us/'
PAGES[samsung-galaxy-a15]='https://www.samsung.com/za/smartphones/galaxy-a/galaxy-a15-blue-black-128gb-sm-a155fzkdafa/'
PAGES[samsung-galaxy-a35]='https://www.samsung.com/za/smartphones/galaxy-a/galaxy-a35-blue-black-128gb-sm-a356ezkdeaf/'
PAGES[samsung-galaxy-a55]='https://www.samsung.com/za/smartphones/galaxy-a/galaxy-a55-blue-black-128gb-sm-a556ezkdeaf/'
PAGES[xiaomi-redmi-note-12]='https://www.mi.com/global/product/redmi-note-12/'
PAGES[xiaomi-redmi-note-13-pro]='https://www.mi.com/global/product/redmi-note-13-pro-4g/'
PAGES[realme-note-50]='https://www.realme.com/global/products/realme-note-50'
PAGES[google-pixel-7a]='https://store.google.com/product/pixel_7a'
PAGES[apple-iphone-13]='https://www.apple.com/shop/buy-iphone/iphone-13'
PAGES[apple-iphone-15]='https://www.apple.com/shop/buy-iphone/iphone-15'
PAGES[samsung-galaxy-tab-a9]='https://www.samsung.com/za/tablets/galaxy-tab-a/galaxy-tab-a9-silver-64gb-wi-fi-sm-x110nzsaxar/'
PAGES[samsung-galaxy-tab-a11]='https://www.samsung.com/za/tablets/galaxy-tab-a/galaxy-tab-a11-silver-128gb-wi-fi-sm-x230nzsaxar/'
PAGES[samsung-galaxy-tab-s9-fe]='https://www.samsung.com/za/tablets/galaxy-tab-s/galaxy-tab-s9-fe-gray-128gb-wi-fi-sm-x510nzsaxar/'
PAGES[lenovo-tab-m10-plus-3]='https://www.lenovo.com/us/en/p/tablets/android-tablets/lenovo-tab-m10-plus-3rd-gen-10-6-inch-android-tablet/len101f0001'
PAGES[lenovo-tab-m11]='https://www.lenovo.com/us/en/p/tablets/android-tablets/lenovo-tab-m11-11-inch-android-tablet/len101f0001'
PAGES[xiaomi-redmi-pad-se]='https://www.mi.com/global/product/redmi-pad-se/'
PAGES[xiaomi-pad-6]='https://www.mi.com/global/product/xiaomi-pad-6/'
PAGES[apple-ipad-10]='https://www.apple.com/shop/buy-ipad/ipad-10th-generation'
PAGES[oneplus-pad]='https://www.oneplus.com/global/oneplus-pad'
PAGES[ugreen-7in1-usb-c-hub]='https://www.ugreen.com/products/7-in-1-usb-c-hub'
PAGES[anker-535-usb-c-hub]='https://www.anker.com/products/a8383-usb-c-hub-8-in-1'
PAGES[ugreen-nexode-65w]='https://www.ugreen.com/products/nexode-65w-usb-c-charger'
PAGES[sabrent-usb-c-hub]='https://sabrent.com/products/hb-u3p-4-in-1-usb-c-hub'
PAGES[anker-523-power-bank]='https://www.anker.com/products/a1289-powercore-10000-pd'
PAGES[baseus-65w-gan]='https://www.baseus.com/products/65w-gan-fast-charger'
PAGES[ugreen-usb-c-cable-100w]='https://www.ugreen.com/products/usb-c-cable-100w-2-pack'
PAGES[spigen-liquid-air-iphone-15]='https://www.spigen.com/products/liquid-air-iphone-15-case'
PAGES[spigen-glasstrip-iphone-13]='https://www.spigen.com/products/glasstrt-iphone-13'
PAGES[anker-nano-30w]='https://www.anker.com/products/a2347-nano-charger'
PAGES[anker-325-power-bank]='https://www.anker.com/products/a1283-powercore-10000'
PAGES[fintie-keyboard-tab-m10]='https://www.fintie.com/products/keyboard-case-for-lenovo-tab-m10-plus'
PAGES[spigen-strap-pro-ipad-10]='https://www.spigen.com/products/strap-pro-apple-ipad-10th-gen-case'
PAGES[ugreen-nexode-45w]='https://www.ugreen.com/products/nexode-45w-usb-c-charger'
PAGES[asus-rog-zephyrus-g16-battery]='https://rog.asus.com/us/laptops/rog-zephyrus/rog-zephyrus-g16-2025/'
PAGES[asus-tuf-a15-battery]='https://www.asus.com/us/laptops/for-gaming/tuf-gaming/asus-tuf-gaming-a15-2024/'
PAGES[asus-tuf-a15-display]='https://www.asus.com/us/laptops/for-gaming/tuf-gaming/asus-tuf-gaming-a15-2024/'
PAGES[lenovo-legion-5-pro-battery]='https://www.lenovo.com/us/en/p/laptops/legion-laptops/legion-5-pro-16iah10/83jc000kus'
PAGES[lenovo-legion-5-pro-keyboard]='https://www.lenovo.com/us/en/p/laptops/legion-laptops/legion-5-pro-16iah10/83jc000kus'
PAGES[dell-xps-15-battery]='https://www.dell.com/en-us/shop/cty/pdp/spd/xps-15-laptop'
PAGES[dell-xps-15-display]='https://www.dell.com/en-us/shop/cty/pdp/spd/xps-15-laptop'
PAGES[hp-victus-15-battery]='https://www.hp.com/us-en/shop/pdp/hp-victus-15'
PAGES[hp-victus-15-cooling-fan]='https://www.hp.com/us-en/shop/pdp/hp-victus-15'
PAGES[apple-mbp-14-m3-battery]='https://www.apple.com/shop/buy-mac/macbook-pro/14-inch-m3-pro-or-max-chip'
PAGES[apple-mba-m2-battery]='https://www.apple.com/shop/buy-mac/macbook-air'
PAGES[apple-mbp-14-m3-display]='https://www.apple.com/shop/buy-mac/macbook-pro/14-inch-m3-pro-or-max-chip'
PAGES[apple-mba-m2-display]='https://www.apple.com/shop/buy-mac/macbook-air'
PAGES[samsung-s24-ultra-battery]='https://www.samsung.com/za/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-256gb-sm-s928bzsaxar/'
PAGES[samsung-s24-ultra-display]='https://www.samsung.com/za/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-256gb-sm-s928bzsaxar/'
PAGES[samsung-s24-ultra-back-cover]='https://www.samsung.com/za/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-256gb-sm-s928bzsaxar/'
PAGES[xiaomi-redmi-note-13-battery]='https://www.mi.com/global/product/redmi-note-13-4g/'
PAGES[xiaomi-redmi-note-13-display]='https://www.mi.com/global/product/redmi-note-13-4g/'
PAGES[xiaomi-redmi-note-13-charging-port]='https://www.mi.com/global/product/redmi-note-13-4g/'
PAGES[apple-iphone-15-pro-battery]='https://www.apple.com/shop/buy-iphone/iphone-15-pro'
PAGES[apple-iphone-15-pro-display]='https://www.apple.com/shop/buy-iphone/iphone-15-pro'
PAGES[apple-iphone-15-pro-charging-port]='https://www.apple.com/shop/buy-iphone/iphone-15-pro'
PAGES[samsung-45w-charger]='https://www.samsung.com/za/mobile-accessories/45w-power-adapter-with-usbc-cable-ep-ta845xudca/'
PAGES[apple-70w-adapter]='https://www.apple.com/shop/product/MW2W3AM/A/70w-usb-c-power-adapter'
PAGES[apple-35w-adapter]='https://www.apple.com/shop/product/MU6W2AM/A/35w-dual-usb-c-port-compact-power-adapter'
PAGES[apple-20w-adapter]='https://www.apple.com/shop/product/MHJA3AM/A/20w-usb-c-power-adapter'
PAGES[anker-737-140w]='https://www.anker.com/products/a1289-powercore-24k'
PAGES[crucial-16gb-ddr5-sodimm-5600]='https://www.crucial.com/memory/ddr5/ct16g56c46s5'
PAGES[samsung-galaxy-tab-s9-battery]='https://www.samsung.com/za/tablets/galaxy-tab-s/galaxy-tab-s9-wi-fi-128gb-sm-x710nzsaxar/'
PAGES[samsung-galaxy-tab-s9-display]='https://www.samsung.com/za/tablets/galaxy-tab-s/galaxy-tab-s9-wi-fi-128gb-sm-x710nzsaxar/'
PAGES[intel-core-i5-14400f]='https://www.intel.com/content/www/us/en/products/sku/236841/intel-core-i5-processor-14400f-30m-cache-up-to-4-70-ghz/specifications.html'
PAGES[intel-core-i7-14700k]='https://www.intel.com/content/www/us/en/products/sku/236789/intel-core-i7-processor-14700k-33m-cache-up-to-5-60-ghz/specifications.html'
PAGES[intel-core-i9-14900k]='https://www.intel.com/content/www/us/en/products/sku/236789/intel-core-i9-processor-14900k-36m-cache-up-to-6-00-ghz/specifications.html'
PAGES[amd-ryzen-5-7600x]='https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600x.html'
PAGES[amd-ryzen-7-7800x3d]='https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-7-7800x3d.html'
PAGES[amd-ryzen-9-7950x]='https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-9-7950x.html'
PAGES[nvidia-rtx-4060-8gb]='https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4060-4060ti/'
PAGES[nvidia-rtx-4070-super]='https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/'
PAGES[nvidia-rtx-4080-super]='https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4080-family/'
PAGES[amd-radeon-rx-7600]='https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7600.html'
PAGES[amd-radeon-rx-7800-xt]='https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7800-xt.html'
PAGES[intel-arc-b580]='https://www.intel.com/content/www/us/en/products/sku/241764/intel-arc-b580-graphics/specifications.html'
PAGES[kingston-fury-beast-ddr5-32gb-6000]='https://www.kingston.com/en/memory/search/model/175953/kf560c36bbek2-32'
PAGES[crucial-ddr5-16gb-5600]='https://www.crucial.com/memory/ddr5/ct16g56c46u5'
PAGES[corsair-vengeance-ddr5-32gb-6000]='https://www.corsair.com/us/en/p/memory/cmk32gx5m2e6000z36/vengeance-32gb-2x16gb-ddr5-dram-6000mt-s-c36-memory-kit-cmk32gx5m2e6000z36'
PAGES[gskill-trident-z5-ddr5-32gb-6400]='https://www.gskill.com/product/163/342/F5-6400J3239F32GX2-TZ5NR'
PAGES[kingston-fury-beast-ddr4-32gb-3200]='https://www.kingston.com/en/memory/search/model/186053/kf432c16bbk2-32'
PAGES[crucial-ddr4-16gb-3200]='https://www.crucial.com/memory/ddr4/ct16g4dfra32a'
PAGES[samsung-990-evo-plus-1tb]='https://semiconductor.samsung.com/consumer-storage/internal-ssd/990-evoplus/'
PAGES[samsung-990-evo-plus-2tb]='https://semiconductor.samsung.com/consumer-storage/internal-ssd/990-evoplus/'
PAGES[wd-black-sn770-1tb]='https://www.westerndigital.com/products/internal-drives/wd-black-sn770-nvme-ssd'
PAGES[crucial-t500-2tb]='https://www.crucial.com/ssd/t500/ct2000t500ssd8'
PAGES[samsung-870-evo-1tb]='https://semiconductor.samsung.com/consumer-storage/internal-ssd/870-evo-sata-2-5-ssd/'
PAGES[seagate-barracuda-4tb]='https://www.seagate.com/products/hard-drives/barracuda-hard-drive/'
PAGES[lg-27gp850-b]='https://www.lg.com/us/monitors/lg-27gp850-b-gaming-monitor'
PAGES[samsung-odyssey-g5-c27g55]='https://www.samsung.com/za/computing/monitors/gaming/27-odyssey-g5-g55c-ls27fg552enxza/'
PAGES[dell-s2721dgf]='https://www.dell.com/en-us/shop/s2721dgf/apd/210-bdnx/monitors-monitor-accessories'
PAGES[asus-vg27aq]='https://rog.asus.com/us/monitors/27-to-31-5-inches/asus-tuf-gaming-vg27aq/'
PAGES[aoc-24g2]='https://aoc.com/us/gaming/gaming-monitors/24g2/'
PAGES[msi-mag-274qf]='https://www.msi.com/Monitor/MAG-274QF'
PAGES[asus-rog-zephyrus-g16]='https://rog.asus.com/us/laptops/rog-zephyrus/rog-zephyrus-g16-2025/'
PAGES[asus-tuf-gaming-a15]='https://www.asus.com/us/laptops/for-gaming/tuf-gaming/asus-tuf-gaming-a15-2024/'
PAGES[lenovo-legion-5-pro]='https://www.lenovo.com/us/en/p/laptops/legion-laptops/legion-5-pro-16iah10/83jc000kus'
PAGES[dell-xps-15]='https://www.dell.com/en-us/shop/cty/pdp/spd/xps-15-laptop'
PAGES[hp-victus-15]='https://www.hp.com/us-en/shop/pdp/hp-victus-15'
PAGES[apple-macbook-pro-14-m3]='https://www.apple.com/shop/buy-mac/macbook-pro/14-inch-m3-pro-or-max-chip'
PAGES[apple-macbook-air-m2]='https://www.apple.com/shop/buy-mac/macbook-air'
PAGES[samsung-galaxy-s24-ultra]='https://www.samsung.com/za/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-256gb-sm-s928bzsaxar/'
PAGES[xiaomi-redmi-note-13]='https://www.mi.com/global/product/redmi-note-13-4g/'
PAGES[apple-iphone-15-pro]='https://www.apple.com/shop/buy-iphone/iphone-15-pro'
PAGES[samsung-galaxy-tab-s9]='https://www.samsung.com/za/tablets/galaxy-tab-s/galaxy-tab-s9-wi-fi-128gb-sm-x710nzsaxar/'

verify() {
  # $1 = url -> prints "OK" if reachable image
  local out code ctype size
  out=$(curl -sL --max-time 10 -A "$UA" -r 0-4000 -o /dev/null -w '%{http_code}|%{content_type}|%{size_download}' "$1" 2>/dev/null)
  code="${out%%|*}"; rest="${out#*|}"; ctype="${rest%%|*}"; size="${rest##*|}"
  if [ "$code" = "200" ] && [[ "$ctype" == image/* ]] && [ "${size:-0}" -gt 500 ]; then
    echo OK
  else
    echo "BAD($code,$ctype,$size)"
  fi
}

clean() {
  # stdin: raw url -> stdout: cleaned url or empty
  sed 's/&amp;/\&/g' | tr -d '\r' | grep -oE 'https?://[^"'"'"' <>)\\]+' | head -1
}

echo '{'
first=1
# group keys by URL so each page is fetched/extracted once
declare -A URLKEYS
for key in "${!PAGES[@]}"; do
  url="${PAGES[$key]}"
  URLKEYS[$url]="${URLKEYS[$url]} $key"
done
for url in "${!URLKEYS[@]}"; do
  html=$(curl -sL --max-time 25 --compressed -A "$UA" "$url" 2>/dev/null)

  # candidate list, in priority order
  cands=$(mktemp)
  # 1) og:image / twitter:image meta (any attribute order)
  printf '%s' "$html" | grep -oiE '<meta[^>]+(og:image|twitter:image)[^>]*>' | head -4 \
    | grep -oiE 'content="[^"]+"' | sed 's/content="//;s/"$//' >> "$cands"
  # 2) all absolute image URLs in markup/JSON
  printf '%s' "$html" | grep -oiE 'https?://[^"'"'"' <>)\\]+\.(png|jpe?g|webp)(\?[^"'"'"' <>)\\]*)?' >> "$cands"

  best=""
  while IFS= read -r raw; do
    img=$(printf '%s' "$raw" | clean)
    [ -z "$img" ] && continue
    lc=$(printf '%s' "$img" | tr 'A-Z' 'a-z')
    if printf '%s' "$lc" | grep -qE "$JUNK_RE"; then continue; fi
    res=$(verify "$img")
    if [ "$res" = "OK" ]; then best="$img"; break; fi
  done < <(awk '!seen[$0]++' "$cands" | head -25)
  rm -f "$cands"

  if [ -n "$best" ]; then
    for key in ${URLKEYS[$url]}; do
      [ $first -eq 0 ] && echo ','
      first=0
      printf '  "%s": ["%s"]' "$key" "$best"
      echo "  # $key <- $url" >&2
    done
  else
    for key in ${URLKEYS[$url]}; do echo "FAIL $key" >&2; done
  fi
  sleep 0.3
done
echo ''
echo '}'
