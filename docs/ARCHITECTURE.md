# Developer guide / 开发指南

## Runtime map

| File | Responsibility |
|---|---|
| index.html | Host setup, language strings, modal UI, local media imports, preset catalog, engine routing, fullscreen and lifecycle |
| wmplayer.js | Web component, media transport, playlist and shadow DOM |
| wmplayer.playlist.js / wmplayer.slider.js | Playlist model and slider interactions |
| wmplayer.css / wmplayer.buttons.css / wmplayer.slider.css | Shared WMP chrome, responsive pane and transport styles |
| vendor/butterchurn.min.js | WebGL renderer for converted presets |
| vendor/md2web-embedded.js | Embedded WebGPU renderer, built from vendor/md2web-source |
| vendor/7.scoped.css | Scoped Windows 7 control artwork, not a global reset |
| scripts/files.mjs | Explicit build and server asset allowlist |

## Rendering contract

One media element and one MediaElementAudioSourceNode supply the audio. The WebGL and WebGPU canvases are separate because a canvas cannot switch context types. Only the selected engine renders frames. The media element, track, volume and position are never recreated on preset changes. Native presets take priority if a matching original is present; converted counterparts provide compatibility. Pause feeds silence while animation continues; video, hidden tabs and unavailable engines stop unnecessary visual rendering.

The embedded renderer is a marked modification of Ryan Geiss's source. It exposes embeddedStart, embeddedSelect, embeddedRender, embeddedCancel, embeddedTextures and embeddedDispose. It does not install the original independent playback UI. Keep the upstream notices and the source changes when rebuilding.

```sh
npm exec --yes --package esbuild@0.28.2 -- esbuild vendor/md2web-source/embedded-entry.js --bundle --format=iife --minify --legal-comments=inline --outfile=vendor/md2web-embedded.js
```

After changing any vendored asset, update its SHA-256 in vendor/manifest.json deliberately and run npm run check. Do not edit a minified bundle by hand.

## Catalog

Use source collection membership rather than engine or inferred dates. MD1 represents the historical MilkDrop 1 converted collection; base contains MilkDrop 2 selections; Extra combines community packs. Raw imports matching names use the native version with converted fallback. The local stock archive is private and optional, ignored by Git and omitted from dist. Keep author/remix names. For stock textures use the local folder import. The native renderer's texture adapter does not fetch external textures.

## UI conventions

Top navigation and pane tabs share chrome states. Only maximize/restore is a functional caption control. Use scoped 7.css for specific controls without replacing the overall player theme. Dialogs are modal and their event propagation is isolated. Keep interface text in the zh/en dictionary; the globe + Language entry remains intelligible in either language. At <=900 px use a drawer, touch targets, equal-width icon navigation, and a compact footer; verify portrait and landscape.

## Verification

Run check, unit tests, browser tests, and build. Test both WebGL and WebGPU with generated local audio, a real .milk import, unavailable WebGPU, same-name fallback, rapid preset switching, paused visual frames, dialog links, narrow viewport and video. Headless Chromium emulation is not a substitute for actual iOS/Android testing. See TESTING.md. Do not publish personal files or backups.

## Embedding boundary

embed.js defines milkdrop-player and milkdrop-visualizer with isolated iframe instances. The host bridge uses request/reply messages restricted to the actual frame and parent. index.html exposes a per-instance media/preset API; ResizeObserver chooses full, compact or mini based on allocated space, with explicit visual presentation. The mini view pauses unused visual rendering and preserves media state. One analysis bus receives media audio and optional microphone input; only the media source is connected to speakers. Slider artwork retains native dimensions, while volume moves into a compact popover. See EMBEDDING.md for the public interface.
