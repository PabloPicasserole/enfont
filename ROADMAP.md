# Roadmap

No scope limits: this is the full list, roughly in build order. Done items stay here so the history is clear.

## 0.1 (built)
- Rename from TypeDesk, MIT licence, private references removed
- Starter build (6 fonts, one file, offline) plus optional 20-font pack, now with serif, mono and script
- Inspect mode: hover any text to see its font, click for full CSS, copy it, or turn it into a role
- Compare slots A, B and C; O for the original page
- Keyboard shortcuts and a help sheet
- Headline and body pairings (P)
- Find tab: vibe text and mood chips (Google Fonts mood scores), style filter, live previews, Fontsource and Font Squirrel search and download, DaFont and local file drop with licence capture
- Exports: preview CSS, CSS variables, Tailwind v4/v3, W3C design tokens, install notes, JSON handoff; JSON import
- Public JavaScript API and `enfont:change` event for assistants and tests

## 0.2 (built)
- **Agent bridge.** `enfont-mcp`: a dependency-free MCP server. The panel connects over Server-Sent Events on 127.0.0.1:7357, and only local origins are allowed. A second assistant relays through the first. Tools: status, read page, search, load, apply, compare with labels and reasons, show, state, export, make font, open in Fontra.
- **Claude Code skill.** `skill/enfont`: vibe brief, search, three directions, hand-off.
- **Font maker.** A pen run along Hershey skeletons (sans, serif, script, cursive, blackletter), with weight, contrast, nib angle, width, slant, x-height, roundness, caps and spacing. Also takes hand-drawn SVG glyphs. Writes TTF and UFO.
- **Fontra round trip.** `enfont_open_in_fontra` launches Fontra if it is installed. The UFO is watched, so every save rebuilds the TTF and reloads it on the page.

## Next: AI
- **Find fonts like this.** Drop or paste a screenshot of type you like. The assistant's vision describes it and maps it to moods and styles. An offline option compares rendered glyph shapes locally.
- **Better made fonts.** Remove overlaps so sources are cleaner in Fontra; add kerning, more skeletons (a humanist sans, a slab), accented letters (Latin-1), bold/light masters as a designspace so Fontra can interpolate, and WOFF2 output.
- **Remix a font.** Start from an OFL font instead of a skeleton (widen, round, slant, change x-height), renamed as the licence requires.
- **Local vibe box.** Optional in-panel vibe search through a local model (Ollama) for people without an agent. No API key, no cost.
- **Better ranking.** Blend Google's mood scores with style tags (geometric, humanist, slab…), popularity and the owner's favourites.

## Comparing
- Split view: A on the left half of the page, B on the right, with a draggable divider
- Side-by-side frames at phone and desktop widths
- Change all roles at once from a type system (scale ratio plus pairing)

## Sources
- Google Fonts direct (static and variable axes such as width and optical size)
- Italic faces and extra axes in the sliders
- Per-font glyph coverage check for accents and the page's own characters

## Install options
- Bookmarklet that loads enFont on any page
- npm package and a Vite / Next.js plugin that injects it in development only
- Browser extension (load unpacked; store listing later) with WhatFont-style click-to-inspect on any site

## Polish
- Hero GIF recorded with Playwright so it can be refreshed every release
- Light theme for the panel
- Tests for the zip reader, exports and import
