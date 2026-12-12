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

## Next: AI vibe-to-fonts (the headline feature)
- **Agent bridge.** A small local MCP server (`npx enfont-mcp`) that talks to the panel over a localhost WebSocket, so Claude Code, Codex or any MCP client can read the project, write a vibe brief, search, load a shortlist, pin A/B/C and read back the owner's picks without a browser tool.
- **Claude Code skill.** `/enfont`: reads brand notes, copy and CSS, proposes a brief, runs the search, checks licences, sets up the comparison, and writes production CSS once the owner picks.
- **Find fonts like this.** Drop or paste a screenshot of type you like. The assistant's vision describes it and maps it to moods and styles; an offline option compares rendered glyph shapes locally.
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
