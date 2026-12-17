# Somali Systems website

Public website for Somali Systems: a map of Somalia's national roads, Mogadishu, the Heliwaa pilot district, the Heliwaa street inventory and the national street design templates, in English, Somali and Chinese.

It is a static site (HTML and JavaScript only), served by GitHub Pages.

## Publishing

Settings → Pages → Build and deployment → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`. The site appears at `https://somali-systems.github.io/somali-systems-website/` a minute or two after each push.

## Custom domain (later)

1. Buy the domain (for example somalisystems.com).
2. Settings → Pages → Custom domain: enter it and save. GitHub adds a `CNAME` file.
3. At the domain registrar, add four `A` records for the bare domain pointing to 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153, and a `CNAME` record for `www` pointing to `somali-systems.github.io`.
4. Once the check passes, tick **Enforce HTTPS**.

## Data and credits

Roads and facilities © OpenStreetMap contributors, ODbL 1.0 (OSM Somalia snapshot 30 Nov 2026 via Geofabrik). District boundaries: OCHA COD-AB working boundaries, simplified. Sample content and concept renderings are illustrative; this is not an approved government plan.
