# <img src="web/brand/quion.svg" height="30" align="top" alt="Quion Launcher logo"> Quion launcher

One static UI, served as-is by Vercel and embedded by Tauri 2. No npm, frontend build, remote font service or runtime asset download. The launcher is local; following a launch or repository link requires network access.

![Quion Launcher desktop app](docs/screenshot.png)

## Prepare a fresh workspace

From the repo root, run `python3 tools/vendor.py` once before publishing. This uses the Python standard library to reuse existing assets or fetch missing original files from Quion-M `brand/`: display.woff2 (Bricolage Grotesque), sans.woff2 (IBM Plex Sans), mono.woff2 (IBM Plex Mono), OFL-Display.txt and OFL-Plex.txt. It writes local declarations in web/brand/fonts.css. Commit the whole web/brand folder. Without that step the launcher works with installed/system fonts. The italic headline accent uses a system serif. SVG geometry follows datakid/Quion-launcher web/brand.

## Web

Run `python3 -m http.server 8080 --directory web` and visit http://localhost:8080. ES modules need HTTP rather than file URLs. The repository root index.html is only a preview redirect. In Vercel use Other, repository root, no install or build command; vercel.json publishes web/ with a same-origin CSP and no functions.

- web/index.html and style.css: page, controls, responsive switcher. style.css is the restyled sheet for this copy. The hero enlarges the Q mark's geometry; the art-m, art-d and art-v symbols in index.html are the card illustrations. Brand marks and icons are unchanged; the header lockup reads Quion Launcher instead of Quion / Launcher.
- Not carried over from the original repository: web/css/quion.css, web/js/app.js and web/js/theme-boot.js, which no page loads.
- Desktop layout: from 900 px wide, the header, hero, cards and footer share one window. Hero type, card art and padding scale with window height, with a compact step at 780 px tall and below. Card shortcut chips (M / 1) show from 1000 px wide. It fits at 560 px tall even at 900 px wide, and scrolls slightly at 520. Under 900 px wide the cards stack, the footer stacks under the legal line, and the page scrolls. The desktop window opens at 1180 × 640 so it fits a 768 px tall screen.
- Focus: a card's primary button, card body and Source link give the same tint, accent and arrow nudge when reached by keyboard as on hover.
- Command palette: an empty search shows a muted message; the palette is capped at 28 vh from the top and scrolls its results, so it stays inside the window even at 500 px tall.
- Hero clearance: the slogan is capped at 10 vw below 900 px wide and 10.8 vw from 900 px, so it stops short of the Q guide circle at every side-by-side size tested (621–1920 px, at least 13 px clearance).
- Card art notch: the black corner triangle is min(52 px, 42% of panel height), so it shrinks with short panels instead of nearly filling them.
- Quoin (https://power-query-manager.vercel.app/) is a separate file-based tool, not a suite app. It has a footer link (#quoin in index.html) and a command palette entry, "Open a workbook in Quoin web", in app.js, and is deliberately absent from the registry.
- web/grain.svg: local paper texture used by style.css.
- web/brand/: marks, vendored WOFF2 fonts, licences and fonts.css, all committed in this copy.
- web/theme.js: before-paint System (default), Light (paper), Dark (ink); localStorage key quion.theme. Updates the theme-color meta.
- web/app.js: validated registry, navigation, command search (matches name, role, language; shows app marks, promotes the last launched app first, pointer follows keyboard highlight), status and legal line. Anywhere on an active card launches it; the last launched app is remembered in localStorage key quion.last and shows a Last opened badge. Skip link jumps to the applications list.
- web/manifest.webmanifest: installable standalone app using the existing brand SVGs as icons.
- web/apps/registry.js: only source of app entries. Duplicate an object; give it a unique id, uppercase letter, name, role, blurb, language, accent, existing local brand/*.svg mark, status, (accent also tints the card), enabled flag, HTTPS sourceUrl and, for live entries, HTTPS webUrl. desktop is null for the same destination or {url: 'https://…'} for a different HTTPS target. Use source for source-only releases and planned for status only. A new app shows a plain accent panel until an SVG symbol named art-<id> is added to index.html. Reorder the array to reassign number keys. Delete or set enabled:false to remove everywhere. Unknown statuses, duplicate ids/letters and invalid required URLs are ignored.

## Desktop

Install current stable Rust (1.90+) and OS dependencies listed at https://v2.tauri.app/start/prerequisites/. From the root:

```sh
cd src-tauri
cargo generate-lockfile  # only for the initial checkout without Cargo.lock
cargo check --locked
cargo build --locked
cargo run --locked
```

Commit src-tauri/Cargo.lock and src-tauri/icons/ after the first check. build.rs rasterizes the suite SVG to PNG and a five-size ICO (16–256) and ICNS before Tauri consumes them. It does not rebuild the UI. src/main.rs and src/lib.rs start the native window defined by tauri.conf.json. Plugins: opener (HTTPS only, opened from the page through plugin:opener), single-instance (relaunching focuses the existing window) and window-state (remembers size and position; configured from Rust only, no JS permission granted). The main window capability only grants opener for HTTPS in the default browser; no path access or shell plugin. To package on the target OS, install `cargo install tauri-cli --version '^2' --locked` and run `cargo tauri build` from the repository root.

## Smoke checks

- Verify only same-origin assets in Network, no Console errors. Check at 375, 768 and 1280 px and with reduced motion. Inspect launcher offline via the desktop build.
- Try M/D/V and 1/2/3, arrows and Enter, and each Source link. Confirm one external destination per action. Open commands with Ctrl/Cmd K or /, type to filter, use arrows, Enter and Escape.
- Change appearance, reload, then select System and change OS appearance.
- Temporarily disable or reorder one registry entry. Reload and verify entries, status count, numeric keys, palette and legal line. Try a new unique planned entry and ensure there is no launch link. Revert the fixture changes.
