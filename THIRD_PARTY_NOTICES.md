# Third-party notices

The root MIT license applies only to original contributions owned by mazko. It does not relicense the following third-party components. Keep this file and the notices below in redistributed copies.

## DavidJCobb / wmp-svg

- Project: https://github.com/DavidJCobb/wmp-svg
- Author credited by upstream: DavidJCobb.
- Reviewed revision: `84df38f3cebcc0d6d34547b60afd1beb5dbec3d7`.
- Files: `wmplayer.js`, `wmplayer.playlist.js`, `wmplayer.slider.js`, `wmplayer.css`, `wmplayer.buttons.css`, `wmplayer.slider.css`, and all ten `spritesheet-*.svg` files.
- Local modifications: playlist layout and UI, fullscreen integration, playback promise handling, responsive styling, now-playing metadata, immersive controls, slider stylesheet URL normalization and related player integration. Some modifications predate this preparation.
- Permission status: unresolved. No explicit license was located in the reviewed tree. These files are not covered by mazko's MIT grant. Resolve permission before public redistribution or deployment.
- Evidence and next steps: [licensing review](docs/LICENSING.md), [per-file provenance](docs/provenance.json).

## Butterchurn 2.6.7

- Project: https://github.com/jberg/butterchurn
- Bundled file: `vendor/butterchurn.min.js`.
- License: MIT, copyright (c) 2013-2018 Jordan Berg, as stated in the upstream notice.
- Full notice: [vendor/LICENSE-butterchurn](vendor/LICENSE-butterchurn).
- Bundle is preserved without local edits.

## butterchurn-presets 2.4.7

- Project: https://github.com/jberg/butterchurn-presets
- Bundled file: `vendor/butterchurnPresets.min.js`.
- Package license: MIT, copyright (c) 2013-2018 Jordan Berg, as stated in the upstream notice.
- Full notice: [vendor/LICENSE-butterchurn-presets](vendor/LICENSE-butterchurn-presets).
- The package provides 100 presets in this bundled version. The supplied package notice is preserved; this is not a new authorship claim over individual presets.

Fixed download URLs and checksums are recorded in `vendor/manifest.json`.

## Development tooling

Playwright and playwright-core 1.62.1 are development-only dependencies under Apache-2.0. Sources: https://github.com/microsoft/playwright. Installed packages include their own license/notice files. They are excluded from the player build. Dependency versions and integrity values are recorded in `package-lock.json`.

Official GitHub Actions are pinned to full commit IDs in the workflows. They run in GitHub's CI environment and are not bundled into the player.

## Names and media

Windows Media Player and Microsoft names are used to describe the visual inspiration. This is an independent project and does not claim Microsoft affiliation, endorsement or trademark rights.

No commercial songs, videos, album covers or extracted Microsoft raster assets are added by this project preparation. Documentation screenshots show the real application playing a programmatically generated test tone. The WMP-inspired SVG assets retain the permission status described above.

## UI design reference

The Aero layout was visually informed by [Ingan121/WMPotify](https://github.com/Ingan121/WMPotify). No WMPotify resources, compiled theme, screenshots or source snippets are bundled. See [design reference](docs/DESIGN_REFERENCE.md).

## Classic MilkDrop preset packs

`vendor/milkdropClassicPacks.js` packages the MD1, Extra and Extra2 converted presets from butterchurn-presets 2.4.7, with author names retained. The package MIT license is in `vendor/LICENSE-butterchurn-presets`; individual community preset terms may differ. Source: https://github.com/jberg/butterchurn-presets. Original MilkDrop by Ryan Geiss.

## Embedded media artwork

jsmediatags 3.9.7, BSD-3-Clause license (`vendor/LICENSE-jsmediatags`), https://github.com/aadsm/jsmediatags. Reads embedded artwork from local ID3, MP4 and FLAC tags.

## 7.css

7.css 0.21.1 by khang-nd, MIT. https://github.com/khang-nd/7.css. The unmodified scoped distribution and its license are retained in `vendor/7.scoped.css` and `vendor/LICENSE-7.css`. Used for Windows 7 dialog controls and caption buttons.

## MilkDrop 2 Web (embedded adaptation)

Ryan Geiss / Nullsoft / Cockos. Source snapshot downloaded from https://www.geisswerks.com/milkdrop2web/ . Web port and Geiss HDR portions Apache-2.0, MilkDrop 2.25c portions BSD-3-Clause, NS-EEL evaluator under its original license. Full original LICENSE.txt, MILKDROP-LICENSE.txt, NOTICE.txt, NS-EEL-LICENSE.txt and OUTPUTS.txt retained in vendor/md2web-source. Modified host integration, local-only texture handling and bundling are marked in source. The original community preset/texture archive is not bundled; raw .milk files and images may be imported by the user. Two simple original demonstration presets are provided. Individual third-party presets retain their own rights. Rebuild the bundle with `npm exec --package esbuild -- esbuild vendor/md2web-source/embedded-entry.js --bundle --format=iife --minify --legal-comments=inline --outfile=vendor/md2web-embedded.js`.

### Color skin derivation

The optional `player-theme.js` palette engine contains color-adjustable copies of the original credited WMP SVG spritesheets. The underlying vector geometry, masks and gradient structure remain derived from the original assets; their upstream terms apply. No new redistribution permission is implied. The original files remain in place for the default skin.

### iro.js 5.5.2

Unmodified color picker by James Daniel, MPL-2.0. License: vendor/LICENSE-iro. Corresponding source: https://github.com/jaames/iro.js/tree/v5.5.2 (or the package repository at https://github.com/jaames/iro.js). Distributed locally; no CDN requests are required.

## WMP legacy visualizers (ported)

Ryan Circelli, https://github.com/ryancircelli/wmp-legacy-visualizers, revision cc79d5f28640d6c00926e9a90c039f645f59b03f. The upstream implementation is MIT except its Goom subsystem (LGPL-2.1-only). The original visual designs remain their authors’ work; some image assets and TwistedPixel scripts are recreated by upstream. See vendor/LICENSE-wmp-legacy and vendor/LICENSE-wmp-goom. The engine is loaded only when a WMP effect is selected. The upstream source at the pinned revision and the adapter build recipe are needed for redistribution review. This is a local integration, not a claim of independent byte-exact verification or clearance to redistribute all original artwork.

## Lactea

M0Rf30, https://github.com/M0Rf30/lactea (MIT OR Apache-2.0), with additional third-party notices in vendor/lactea/THIRD_PARTY_NOTICES.md. Local development uses the public upstream browser deployment JS/WASM retrieved 2026-12-13; exact deployed build revision has not been independently verified against the cloned source revision cc02ed3cc1bbd7bf03c840b2a8b504cd0fd3e2ac. The six .milk2 examples are from that source checkout. See vendor/manifest.json for checksums and docs/MD3.md for scope. Public release needs source/artifact provenance verification.

## WMP corresponding source

[Source archive](vendor/wmp-legacy-source.zip) and [rebuild adapter](vendor/wmp-legacy-rebuild.ts) are provided. See [rebuild instructions](docs/WMP_LEGACY.md) for replacing the separately loaded engine. Original visual design rights and wmp-svg authorization remain unresolved.

## M0Rf30 additional presets

Nine original MilkDrop 2 presets from https://github.com/M0Rf30/projectm-presets/tree/3c2c5170f4238363594f4c6bf2f4f0050ecfbc2a , MIT, copyright 2026 Gianluca Boiano. Unmodified preset text packaged in the catalog. License: vendor/lactea/LICENSE-M0Rf30-presets.

## Winamp upstream catalog

The filename index contains 552 original presets from https://github.com/projectM-visualizer/presets-milkdrop-original/tree/e03b83e3338d8f1ed6cbcf908c719f249ef24288 and 67 texture file paths from https://github.com/projectM-visualizer/presets-milkdrop-texture-pack/tree/6368812f27bc747b517218fbf89d21d59afce4d9 . A selected original file and texture files are fetched directly from raw.githubusercontent.com and cached locally; the preset and texture payloads are not redistributed by this project. A collection-wide redistribution license has not been verified. Preserve original authorship and terms.

## Commercial (MIT) preset filter

Only the nine verified original M0Rf30 presets already bundled from projectm-presets revision 3c2c5170f4238363594f4c6bf2f4f0050ecfbc2a are listed initially. This filter identifies MIT-licensed preset source, not blanket clearance of every rendered frame or associated music/third-party assets. The bundled MIT notice remains applicable to redistributed preset source. Other preset collections are unchanged.
