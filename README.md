# enFont

**Try fonts and colours on your real page, not on a specimen site.** enFont is one script you drop into a local preview. It adds a small panel where you can step through fonts for each kind of text, find new ones by vibe across four free catalogues, compare options side by side, and export the result as CSS, Tailwind or design tokens.

![enFont hero](docs/hero.png)

- **Zero setup.** One file, no dependencies, no build step, works offline with six starter fonts built in.
- **Inspect any text.** Click text on the page to see its CSS (like WhatFont), then turn it into a role in one click.
- **Find fonts by vibe.** Type "warm, vintage, editorial" and enFont ranks fonts from Fontsource, Google Fonts' mood tags and Font Squirrel, with live previews. DaFont downloads can be dropped straight onto the panel.
- **Compare A/B/C.** Pin up to three combinations and flip between them with 1, 2 and 3. Press O to see the original page.
- **Keyboard first.** Arrows step through fonts, Shift+arrows change weight, P tries the next headline and body pairing.
- **Exports people use.** Preview CSS with fonts embedded, clean CSS variables, Tailwind v4 or v3, W3C design tokens, install notes with licences, and a JSON handoff you can import again.
- **Made for AI assistants.** A small JavaScript API lets Claude, Codex or any agent with a browser search fonts, load a shortlist and read back your picks.

[Try the live demo](https://pablopicasserole.github.io/enfont/)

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

## Give this to your AI assistant

> Read the enFont README and FONT-SOURCING.md. Add enfont.js to a local preview of this project, only in development. Read the project's brand notes, copy and current CSS and write a one-paragraph vibe brief for me to confirm. Map the text roles to the real selectors, including the wordmark. Use `enFont.instance.search()` and the catalogues in FONT-SOURCING.md to find 6 to 9 fitting fonts, check their licences, load them with `addFontsource()` and `setShortlist()`, and pin three contrasting combinations to slots A, B and C. Then let me compare. When I pick, write the production CSS from `exportVariables()` and `exportInstall()`.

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
node build.cjs   # writes dist/ and docs/index.html
```

Then serve the folder (for example `python -m http.server`) and open `/demo/`. Source lives in `src/`, fonts and their licences in `fonts/`. See [ROADMAP.md](ROADMAP.md) for what's next.

## Licence

Code: [MIT](LICENSE). Bundled fonts: SIL Open Font License 1.1, see [dist/FONT-LICENSES.txt](dist/FONT-LICENSES.txt).
