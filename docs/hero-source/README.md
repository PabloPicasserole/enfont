# Hero image source

`docs/hero.png` is drawn with Stageshow (a React kit for product illustrations), not screenshotted. To redraw it, copy these two files into a Stageshow checkout as `examples/enfont-hero/` together with `fonts/fraunces.woff2`, `fonts/inter.woff2` and `fonts/bricolage-grotesque.woff2`, run `npm run dev`, then:

```sh
node scripts/film.mjs "http://127.0.0.1:5173/?capture=enfont-hero" --select '#example .ss-stage' --still --pad 0 --out hero.png
```
