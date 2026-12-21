# Quion suite launcher

The front door to Quion M, D and V. Pure static HTML, CSS and ES modules: no build, no npm, no framework, no CDN.

This pass delivers the web UI only. The Tauri shell (`src-tauri/`) is not written yet.

## Structure

```
vercel.json            serves web/ statically, no build command, no functions
.gitignore             already covers src-tauri/target, .vercel, node_modules, logs
index.html             workspace preview redirect to web/ (Vercel and Tauri never serve it)
web/
  index.html           page shell; contains no app names or cards
  apps/registry.js     every app: the only file to edit to add, reorder, disable or remove one
  js/app.js            renders rows, keys, command palette, readout and footer from the registry
  js/theme-boot.js     applies the stored Ink/Paper choice before first paint
  css/quion.css        tokens, layout, motion
  brand/               marks, fonts and font licences
```

## Add, change or remove an app

Edit `web/apps/registry.js` only. The field list is documented at the top of that file.

- Array order is display order and sets the number keys (1, 2, 3 and so on). `letter` sets the letter key.
- `enabled: false` hides an entry everywhere.
- `status: "live"` opens `webUrl` (or `desktop.url` in the desktop shell). `status: "source"` shows "View source" and opens `sourceUrl`. `status: "planned"` lists the app with no action.
- An entry with an unknown status, a repeated id or letter, or no https destination for its status is not rendered.

All three apps are currently `source` because none of their READMEs lists a deployed URL. When an app is deployed, set its `webUrl` and change `status` to `live`.

## Keys

| Key | Action |
|---|---|
| M, D, V or 1, 2, 3 | Open that app (letters and numbers come from the registry) |
| Up, Down, then Enter | Move through the apps and open the focused one |
| Ctrl/Cmd K or / | Command palette |
| T | Switch Ink and Paper |

The theme is stored in `localStorage` under `quion.theme` (`ink` or `paper`). Nothing else is stored.

## Run locally

ES modules need HTTP, not `file:`. From the repository root:

```
python -m http.server 8080 --directory web
```

Then open `http://localhost:8080/`.

## Vercel

`vercel.json` sets everything. In the project settings leave Framework Preset as Other, Build Command and Install Command empty, Root Directory as the repository root. Output Directory is `web` (set by `vercel.json`). The file also sends a `default-src 'self'` Content-Security-Policy, so adding any remote asset will be blocked by design.

## Brand assets

- `brand/m.svg`, `display.woff2` (Bricolage Grotesque), `sans.woff2` (IBM Plex Sans), `mono.woff2` (IBM Plex Mono), `OFL-Display.txt` and `OFL-Plex.txt` are copied unchanged from `datakid/Quion-M` `brand/`.
- `brand/d.svg`, `brand/v.svg`, `brand/quion.svg` (for Ink) and `brand/quion-ink.svg` (for Paper) were not in that folder. They are constructed from `m.svg` and the identity board rule: the same 96 x 96, rx 18 tile with the bottom-right corner cut away, one letter, and for the suite mark a Q with all three pigments in the corner. Replace them with the official files if those exist elsewhere.

## Not done yet

- `src-tauri/` (Tauri 2 shell with `frontendDist: "../web"`, opener capability limited to https, icons from the suite mark). `app.js` already detects Tauri and calls `window.__TAURI__.opener.openUrl`, which needs `withGlobalTauri: true` and the opener plugin.
- Real `webUrl` values for M, D and V.
