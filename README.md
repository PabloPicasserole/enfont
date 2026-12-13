# enFont

**Try fonts and colours on your real page, not on a specimen site.** enFont is one script you drop into a local preview. It adds a small panel where you can step through fonts for each kind of text, find new ones by vibe across four free catalogues, compare options side by side, and export the result as CSS, Tailwind or design tokens.

![enFont hero](docs/hero.png)

- **Zero setup.** One file, no dependencies, no build step, works offline with six starter fonts built in.
- **Inspect any text.** Click text on the page to see its CSS (like WhatFont), then turn it into a role in one click.
- **Find fonts by vibe.** Type "warm, vintage, editorial" and enFont ranks fonts from Fontsource, Google Fonts' mood tags and Font Squirrel, with live previews. DaFont downloads can be dropped straight onto the panel.
- **Compare A/B/C.** Pin up to three combinations and flip between them with 1, 2 and 3. Press O to see the original page.
- **Keyboard first.** Arrows step through fonts, Shift+arrows change weight, P tries the next headline and body pairing.
- **Exports people use.** Preview CSS with fonts embedded, clean CSS variables, Tailwind v4 or v3, W3C design tokens, install notes with licences, and a JSON handoff you can import again.
- **Your AI assistant drives it.** The MCP bridge lets Claude Code, Codex or any MCP client read your page, sense its vibe, load fonts and set up A/B/C for you to judge.
- **Design a font for your project.** The assistant can make a new font that fits the vibe, show it on your page, and hand you an editable source to refine in [Fontra](https://fontra.xyz). Saves in Fontra show up on your page live.

[Try the live demo](https://pablopicasserole.github.io/enfont/). It opens with three directions in A/B/C, two of them in fonts enFont made for the page. Press 1, 2 and 3 to flip between them.

## Quick start

Download `dist/enfont.js` and put this just before `</body>` in the page you're previewing:

```html
<script src="./enfont.js"></script>
```

Want all 26 bundled fonts offline? Load the font pack first:

```html
<script src="./enfont-fonts.js"></script>
<script src="./enfont.js"></script>
```

Keep it out of production. enFont is a design tool for local previews.

## Use it with your AI assistant

![The demo page showing slot A: a font enFont made for the page, with the assistant's reason under the compare buttons](docs/ai-compare.png)

enFont ships an MCP server, `enfont-mcp`. It needs Node 18 or newer and has no dependencies. Your assistant talks to the server, and the server talks to the panel open in your browser (on `127.0.0.1:7357`, local pages only).

**1. Add the server.** For Claude Code:

```sh
claude mcp add enfont -- npx -y github:PabloPicasserole/enfont
```

On Windows, use `claude mcp add enfont -- cmd /c npx -y github:PabloPicasserole/enfont`. Other MCP clients use the same command, `npx -y github:PabloPicasserole/enfont`.

**2. Connect the panel.** Add `bridge: true` to `enFontOptions`, or click **Connect AI** in the panel's Export tab. A green AI badge shows when it's linked.

**3. Add the skill (optional).** Copy [skill/enfont](skill/enfont) to `~/.claude/skills/enfont` so `/enfont` runs the whole flow: vibe brief, search, three directions, hand-off.

Then just ask: *"Find fonts that fit this site's vibe and give me three directions to compare."*

| Tool | What it does |
|---|---|
| `enfont_status` | Lists connected pages |
| `enfont_read_page` | Title, headings, sample text, colours, roles and their current fonts |
| `enfont_search_fonts` | Search by name, mood and style across installed fonts, Fontsource and Font Squirrel |
| `enfont_load_fonts` | Load fonts into the panel by name |
| `enfont_apply` | Set fonts for roles now |
| `enfont_compare` | Fill A/B/C with labelled directions and a reason for each |
| `enfont_show` | Show A, B, C or the original page |
| `enfont_get_state` | Read back what you picked or tweaked |
| `enfont_export` | CSS variables, Tailwind, tokens, install notes or JSON |
| `enfont_make_font` | Design a new font and load it |
| `enfont_open_in_fontra` | Open a made font in Fontra and reload it on every save |

### Fonts made for your project

`enfont_make_font` builds a complete font (A–Z, a–z, 0–9 and punctuation) by running a pen along centre-line letter skeletons. The assistant sets the pen from your project's vibe: weight, thick-thin contrast, nib angle, width, slant, x-height, roundness and stroke ends. There are five skeletons: sans, serif, script, cursive and blackletter. It can also draw signature characters itself, such as an ampersand or the letters of your logo.

Each font is saved in your project's `enfont-fonts/` folder:

- `name.ttf`, ready for the web
- `name.ufo`, the editable source. Open it in [Fontra](https://fontra.xyz), a free, open-source font editor (Fontra Pak is the desktop app). While the bridge runs, every save in Fontra reloads the font on your page.

Be realistic about what you get: display fonts with a hand-drawn, slightly retro character. They suit headlines, wordmarks and labels, but they aren't polished text families. The skeletons come from the public-domain [Hershey fonts](bridge/hershey/LICENSE). You may use, change and sell what you make, as long as you keep the short acknowledgement in `enfont-fonts/README.txt`.

### Without MCP

The panel also has a plain JavaScript API (below), so any agent with a browser tool can drive it directly.

## Using the panel

| Tab | What it does |
|---|---|
| **Type** | Pick a role (Headlines, Body…), step through fonts with ‹ ›, heart favourites, choose which set the arrows cycle (all, favourites, shortlist, tried), try pairings, tune weight, tracking, line height and size. |
| **Find** | Describe the vibe or click moods, filter by style and source, and click a result to apply it. Fonts from Fontsource and Font Squirrel load on demand and are remembered. Drop a .zip, .ttf, .otf or .woff2 to add your own. |
| **Colors** | Edit hex colours defined as `:root` variables. |
| **Versions** | Save and recall named combinations. |
| **Export** | Copy or download any of the six formats, or import a JSON handoff. |

The ⌖ button (or I) starts inspect mode. The footer holds the compare slots: click an empty slot to save the current look to it, click a filled one to show it, right-click to clear it.

### Keyboard

| Key | Action |
|---|---|
| ← → | Previous or next font |
| Shift ← → | Weight down or up |
| [ ] | Previous or next role |
| P | Next headline and body pairing |
| F | Favourite this font |
| 1 2 3 | Show compare slot A, B or C (saves to it when empty) |
| O | Original page or your edits |
| I | Inspect text on the page |
| / | Search installed fonts |
| Esc | Close or cancel |
| ? | Show these shortcuts |

Shortcuts only work while the panel is open and you're not typing in a field. Turn them off with `keys: false`.

## Options

```html
<script>
  window.enFontOptions = {
    project: 'my-site',                 // storage key; defaults to the page path
    roles: {                            // name: CSS selector
      Headlines: 'h1, h2',
      Body: 'main p',
      Wordmark: '.logo'
    },
    colors: ['--ink', '--paper', '--accent'], // otherwise found on :root automatically
    minimized: false,
    keys: true
  };
</script>
<script src="./enfont.js"></script>
```

Without `roles`, enFont uses Headlines, Body, Controls and Wordmark (add `data-type="logo"` to your wordmark). You can add more roles any time with inspect mode.

For apps that mount later, load the script with `data-manual` and call `enFont.mount(options)`. Call `enFont.instance.refresh()` after route changes and `enFont.destroy()` on cleanup.

## API

```js
const ef = enFont.instance;
await ef.search({ moods: ['Calm', 'Business'], category: 'serif', sources: ['installed', 'fontsource', 'squirrel'] });
await ef.addFontsource(['fraunces', 'literata']);
ef.setShortlist(['Fraunces', 'Literata']);
ef.choose('Fraunces', 'Headlines', { weight: 650, tracking: -20 }); // tracking in 1/1000 em
ef.setRole('Pull quote', 'blockquote p');
ef.setSlot(0, ef.settings()); ef.showSlot(0);
ef.getState();
ef.exportCSS(); ef.exportVariables(); ef.exportTailwind(); ef.exportTokens(); ef.exportInstall(); ef.exportJSON();
window.addEventListener('enfont:change', e => console.log(e.detail));
```

## Font sources and licences

| Source | How enFont uses it |
|---|---|
| Bundled | 26 OFL fonts (6 in `enfont.js`, 20 more in `enfont-fonts.js`). Licences in `dist/FONT-LICENSES.txt`. |
| [Fontsource](https://fontsource.org) | Searched through its public API; fonts load from the jsDelivr CDN when you preview them. |
| [Google Fonts](https://fonts.google.com) | Its published mood scores ([google/fonts tags](https://github.com/google/fonts/tree/main/tags)) power the vibe search. The fonts themselves come through Fontsource. |
| [Font Squirrel](https://www.fontsquirrel.com) | Searched through its public API; clicking a font downloads its kit and shows the licence that came with it. |
| [DaFont](https://www.dafont.com) | No API, and its site rules don't allow automated search or downloads. Browse it yourself, then drop the zip on the panel. Many DaFont fonts are free for personal use only. |

enFont shows each font's licence or flags when none came with it, but it can't decide whether a licence covers your use. Check before you ship.

Network use: nothing is fetched until you open the Find tab. After that, catalogues are cached in your browser for a week.

## Scope and limits

- Restyles HTML text in the current document. It can't change text inside images, canvases, other frames or closed shadow roots.
- Preview CSS uses `!important` overrides and fixed pixel sizes. Use the CSS variables, Tailwind or token exports for real code.
- Colour editing covers `:root` variables with 3- or 6-digit hex values.
- Pages with a strict Content Security Policy may block the inline styles or font loading.
- Dropped and Font Squirrel fonts are stored in your browser (IndexedDB) for this site only.

## Develop

```sh
node build.cjs          # writes dist/ and docs/index.html
node bridge/server.mjs  # runs the MCP bridge by hand (it speaks MCP on stdin/stdout)
```

Bridge settings (environment variables): `ENFONT_PORT` (default 7357; match it with `bridge: 7358` in the page options), `ENFONT_FONTS_DIR` (default `./enfont-fonts`), and `ENFONT_ORIGINS` to allow page origins beyond localhost, comma separated. The live demo's origin is allowed too, so you can try the bridge there. `node tools/make-demo-fonts.mjs` rebuilds the demo's made fonts.

Then serve the folder (for example `python -m http.server`) and open `/demo/`. Source lives in `src/`, fonts and their licences in `fonts/`. See [ROADMAP.md](ROADMAP.md) for what's next.

## Licence

Code: [MIT](LICENSE). Bundled fonts: SIL Open Font License 1.1, see [dist/FONT-LICENSES.txt](dist/FONT-LICENSES.txt). Hershey skeleton data: see [bridge/hershey/LICENSE](bridge/hershey/LICENSE). Fontra is a separate GPL-3.0 project; enFont only writes files it can open.
