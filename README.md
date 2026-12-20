# terhon.com — Hybrid Static Site (GitHub Pages + PC Backend Bridge)

- **Static frontend (24/7 on GitHub Pages):** all marketing pages, pricing, blog, changelog, legal docs (en/ru/zh/ko), robots.txt, sitemap.xml, and 24/7 app downloads via GitHub Releases (Terhon.exe + terhon-latest.apk).
- **Dynamic backend bridge (terhon-hybrid.js + terhon-config.json):** routes /api/* requests to the live Terhon backend running on DESKTOP-5G4E4PS via Cloudflare Tunnel, with a clean offline fallback banner if the PC is temporarily off.
- **Cutover to terhon.com:** add CNAME (terhon.com) and update Porkbun DNS records when authorized.
