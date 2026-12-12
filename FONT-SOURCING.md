# Font sourcing guide for AI coding assistants

Use this workflow when asked to explore typography in a web project with enFont. Understand the project's vibe, find fitting fonts, load them into the local enFont preview so the owner can compare them on the real page, and verify the result. Leave the production stylesheet and deployed app alone unless the owner requests implementation.

## 1. Define the brief from the actual project

Read its brand notes, existing type rules, routes and copy. Note the languages, character sets, price limits, distribution plans, and the smallest and largest typesetting contexts. Keep the current design available as a baseline. Use fictional examples when searching. Keep confidential names, assets and unpublished copy local.

Use the owner's requested roles and mood. With no direction, try one quiet family, one geometric family, one warmer family and one expressive outlier before expanding. If the project covers more than one tone (for example launches and apologies, or parties and quiet stories), check the type works for each. Test names with accents, apostrophes, numerals and punctuation at actual sizes. Check distinctive letters in the wordmark. Look at the letter pairs in the brand name at 16, 24 and 40 px. Keep the symbol fixed when testing the wordmark.

## 2. Search the catalogs and acquire the files

enFont's Find tab already searches Fontsource, Google Fonts' mood tags and Font Squirrel live, and its API exposes the same search (see "Drive enFont from an assistant" below). Search all four sources when variety is requested. Follow a style reference to its designer or foundry when useful. Choose genuinely different designs. Remove duplicates across catalogs by checking the family, designer and version. Use existing files first where they match the brief.

| Source | When to use it | Where to look and what to get |
|---|---|---|
| [Fontsource](https://fontsource.org/) | Variable weights, predictable self-hosted web assets | Open the family, check the Preview, About and Get font pages. Record the package ID, weight range, supported scripts, version and license. Prefer the upright weight axis for the picker. |
| [Google Fonts](https://fonts.google.com/) | Comparing coverage, widths and type families | Use the language and category filters, preview the actual text locally and open the family specimen. Download the family from Get font. Keep its license and check the variable axes or static styles. A matching Fontsource package may provide smaller WOFF2 files. |
| [Font Squirrel](https://www.fontsquirrel.com/) | Independent foundries, strong display options and webfont kits | Filter for relevant classifications and web use. Open each family’s License tab, inspect embedding permissions and follow the publisher's download link. Prefer an authorized webfont kit when offered. Check the downloaded terms. [FAQ](https://www.fontsquirrel.com/faq) |
| [DaFont](https://www.dafont.com/) | Unusual titles, retro, decorative, hand-lettered or playful experiments | Search Themes and the relevant subcategory. Use More options to narrow by rights and check accents where needed. Inspect the author's link, downloaded readme and license. Free for personal use and demo releases are poor candidates for commercial projects. [FAQ](https://www.dafont.com/faq.php) |

Use the normal catalog or publisher download controls. Save files in a project-local review folder. Inspect the archive contents before extracting the chosen font files and terms. Do not run installers or install system fonts. Skip broken links, questionable mirrors and login or purchase barriers and keep working with usable candidates.

## 3. Check rights for the intended deliverable

For each candidate record family, designer, source URL, version, license path, scopes allowed, required notices and any conditions. Check commercial use, logo or trademark use, web embedding, conversion or subsetting, and redistribution in an editable picker or exported CSS as separate questions. App embedding may have additional terms. Check project-specific restrictions such as page views or seats. Follow the actual license. A catalog label alone cannot settle these questions.

The importers copy the font into JavaScript. CSS export embeds the selected add-ons again. Only include files whose terms support that use and the planned distribution. When a designer permits a desktop mockup only, leave the font out of this bundle. If rights are unclear, record the source link separately as a candidate pending permission, select a cleared alternative and proceed. Do not buy a license, accept binding terms on behalf of the owner, or upload a font to a conversion service without authorization.

## 4. Add the cleared candidates

For fonts that should load without the network, use the helpers in `tools/`. Use Node 20 or newer, run them from your project folder. No npm installation is needed. The scripts write only new files under `enfont-addons/`. They do not edit the page or install fonts.

### Fontsource downloader

For an example with Latin and extended Latin, run

```sh
node path/to/enfont/tools/add-font.cjs karla latin,latin-ext
```

The helper reads the latest Fontsource v5 variable package version from the npm registry. It retrieves wght.css, LICENSE and the requested WOFF2 files from jsDelivr for that version. It checks the family, axes, OFL notice and WOFF2 headers. Read the license yourself. These checks do not evaluate the project's rights. The helper needs network access.

If a matching package already exists locally, point to the unpacked package root containing package.json, wght.css, LICENSE and files. Example

```sh
node path/to/enfont/tools/add-font.cjs karla latin,latin-ext --local ./node_modules/@fontsource-variable/karla
```

If the package or subset is unavailable, inspect the published family metadata and use the local importer for a verified alternative.

### Google Fonts, DaFont, Font Squirrel or foundry downloads

After checking the specific license, replace the example paths, family, weight and URL with the real values. Keep the original attribution, source link, version, original license and any additional notices with the project. Supply the applicable license in plain text.

```sh
node path/to/enfont/tools/import-font.cjs "Example Display" 600 ./review/display-semibold.otf ./review/LICENSE.txt "https://example.org/family" --rights-checked
node path/to/enfont/tools/import-font.cjs "Example Sans" 200-800 ./review/sans-variable.ttf ./review/OFL.txt "https://example.org/sans" --rights-checked
```

Use one actual weight for a static face and the documented minimum and maximum for a variable weight axis. Multiple static cuts need distinct picker names and filenames, e.g. "Example Regular" and "Example Bold". The importer takes upright WOFF2, WOFF, TTF or OTF files with simple Latin picker labels. It preserves the original font bytes. It does not convert formats, merge files, expose width or optical axes, or infer rights. Never guess the range.

### Wire the result into the preview

Copy each generated script tag from the command output into the development page before enfont.js. For example

```html
<script src="./enfont-addons/karla.js"></script>
<script src="./enfont.js"></script>
```

For a quick look without the helpers, the owner can also drop a downloaded .zip, .ttf, .otf or .woff2 onto the panel. enFont keeps it in the browser and shows any licence text that came with it. DaFont has no API and does not allow automated search or downloads, so suggest DaFont families with links and let the owner download and drop them.

Use the same order in framework script loaders. Load add-ons before mounting. A matching family name replaces that bundled family within the picker for this page. Include all needed subsets when doing this. The loader uses the new files only in the local page that includes them.

## 5. Verify and report

- Open the saved demo or local preview. Select each imported family from the font list. Check browser font loading, rendered glyphs, distinctive shapes, weights at both endpoints, line breaks and clipping. A computed family name alone does not prove that the glyphs rendered.
- Check the main desktop and phone layouts, zoom, light and dark backgrounds and any supported non-Latin text. Keep a stable body size and text sample for comparisons. Test tradeoffs with the same copy.
- Save two or three contrasting combinations under Versions. Export JSON for the coding assistant and CSS for inspection. Verify the CSS in a separate offline preview without enFont. Keep only approved files in any shared package and retain required notices. Flag unsupported glyphs, unavailable sources, ambiguous rights and untested environments.
- Report the shortlist, why each face works for the role, the source and license files, and the exact path to open the preview. Ask for a final selection only when the user wants implementation.

## Drive enFont from an assistant

When a browser tool can run JavaScript in the preview, use `window.enFont.instance`:

```js
const ef = enFont.instance;
await ef.search({ moods: ['Calm', 'Sincere'], category: 'serif' }); // ranked candidates from all catalogues
await ef.addFontsource(['fraunces', 'newsreader', 'literata']);      // load candidates into the panel
ef.setShortlist(['Fraunces', 'Newsreader', 'Literata']);            // arrows now cycle the shortlist
ef.choose('Fraunces', 'Headlines', { weight: 600 });
ef.setSlot(0, ef.settings());                                       // pin as compare slot A
ef.getState();                                                      // roles, choices, favorites, shortlist
ef.exportVariables();                                               // or exportTailwind, exportTokens, exportInstall
```

The page also fires an `enfont:change` event on `window` after every edit, with the same state as `getState()`.
