#!/usr/bin/env bash
# Wayback-based official image fetcher.
# For each product page URL: get latest archived HTML via web.archive.org,
# extract og:image / image candidates, then verify the image is retrievable
# (direct CDN first, else via wayback im_ replay). Emits JSON map.
# Usage: bash scripts/fetch-wayback-images.sh > /tmp/wbmap.json
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
WB='https://web.archive.org'

JUNK_RE='logo|icon|favicon|sprite|social|share[-_]?image|flag|payment|avatar|badge|pixel|spinner|loader|placeholder|blank\.|spacer|1x1|tracking|beacon|og-default|new-logo|like-|facebook-|twitter-|instagram-|advert|pageNotFound|gnusmas|error/|operatorx|CyberMonday|data:|\.svg($|\?)'

declare -A PAGES
while IFS=$'\t' read -r k u; do PAGES[$k]="$u"; done < <(node -e "
const p=require('C:/Users/ahmad/AppData/Local/Temp/imgfetch/pages-todo.json');
for(const[k,u]of Object.entries(p))console.log(k+'\t'+u);
")

img_ok() {
  # $1 candidate image url -> echoes final usable URL or empty
  local img="$1" out code ctype size
  # 1) try direct
  out=$(curl -sL --max-time 12 --compressed -A "$UA" -r 0-4000 -o /dev/null -w '%{http_code}|%{content_type}|%{size_download}' "$img" 2>/dev/null)
  code="${out%%|*}"; rest="${out#*|}"; ctype="${rest%%|*}"; size="${rest##*|}"
  if [ "$code" = "200" ] && [[ "$ctype" == image/* ]] && [ "${size:-0}" -gt 2000 ]; then
    echo "$img"; return
  fi
  # 2) try wayback im_ replay (no timestamp -> nearest capture)
  local wbimg="$WB/web/2025im_/$img"
  out=$(curl -sL --max-time 25 --compressed -A "$UA" -r 0-4000 -o /dev/null -w '%{http_code}|%{content_type}|%{size_download}' "$wbimg" 2>/dev/null)
  code="${out%%|*}"; rest="${out#*|}"; ctype="${rest%%|*}"; size="${rest##*|}"
  if [ "$code" = "200" ] && [[ "$ctype" == image/* ]] && [ "${size:-0}" -gt 2000 ]; then
    echo "$wbimg"; return
  fi
  echo ""
}

echo '{'
first=1
declare -A URLKEYS
for key in "${!PAGES[@]}"; do URLKEYS[${PAGES[$key]}]="${URLKEYS[${PAGES[$key]}]} $key"; done
fetch_wb() {
  # $1 = url suffix path -> html or empty; retries on throttle
  local target="$WB/web/2025id_/$1" out
  for attempt in 1 2 3; do
    out=$(curl -sL --max-time 40 --compressed -A "$UA" -w '\n%{http_code}' "$target" 2>/dev/null)
    local code="${out##*$'\n'}"
    local body="${out%$'\n'*}"
    if [ "$code" = "200" ] && [ ${#body} -gt 3000 ]; then printf '%s' "$body"; return; fi
    sleep 4
  done
  echo ""
}

for url in "${!URLKEYS[@]}"; do
  html=$(fetch_wb "$url")
  best=""
  if [ ${#html} -gt 3000 ]; then
    cands=$(mktemp)
    printf '%s' "$html" | grep -oiE '<meta[^>]+(og:image|twitter:image)[^>]*>' | head -4 \
      | grep -oiE 'content="[^"]+"' | sed 's/content="//;s/"$//' >> "$cands"
    printf '%s' "$html" | grep -oiE 'https?://[^"'"'"' <>)\\]+\.(png|jpe?g|webp)(\?[^"'"'"' <>)\\]*)?' >> "$cands"
    while IFS= read -r raw; do
      img=$(printf '%s' "$raw" | sed 's/&amp;/\&/g' | grep -oE 'https?://[^"'"'"' <>)\\]+' | head -1)
      [ -z "$img" ] && continue
      lc=$(printf '%s' "$img" | tr 'A-Z' 'a-z')
      printf '%s' "$lc" | grep -qE "$JUNK_RE" && continue
      best=$(img_ok "$img")
      [ -n "$best" ] && break
    done < <(awk '!seen[$0]++' "$cands" | head -30)
    rm -f "$cands"
  fi
  if [ -n "$best" ]; then
    for key in ${URLKEYS[$url]}; do
      [ $first -eq 0 ] && echo ','
      first=0
      printf '  "%s": ["%s"]' "$key" "$best"
      echo "  # $key" >&2
    done
  else
    for key in ${URLKEYS[$url]}; do echo "FAIL $key" >&2; done
  fi
  sleep 2
done
echo ''
echo '}'
