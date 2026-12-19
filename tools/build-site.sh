#!/usr/bin/env bash
# Builds the published site into _site/.
# index.html is the only page source. It is copied to one folder per section so that
# each section has its own address (/heliwaa/, /contact/ ...) that analytics can count
# and that still loads when someone opens or refreshes it directly.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site && mkdir _site
cp index.html data.js standards.js inventory.js Hamoud_Academic_CV.pdf favicon.png apple-touch-icon.png og-image.png .nojekyll _site/
[ -f CNAME ] && cp CNAME _site/
for d in somalia mogadishu heliwaa inventory standards contact; do
  mkdir -p "_site/$d" && cp index.html "_site/$d/index.html"
done
cp index.html _site/404.html
echo "Built _site/ with $(find _site -name index.html | wc -l) section pages"
