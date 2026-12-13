<p align="center"><img src="logo.svg" alt="MilkDrop Player logo" width="76"></p>
<h1 align="center">MilkDrop Player</h1>
<p align="center"><strong>The classic Windows media experience, brought back to the web.</strong></p>
<p align="center">Retro media playback, real-time visualizers, customizable glass chrome and embeddable components.</p>
<p align="center"><a href="https://mazkosoft.github.io/Milkdrop-Player/"><img alt="Live preview" src="https://img.shields.io/badge/Live%20Preview-Open-345b89"></a> <a href="https://mazkosoft.github.io/Milkdrop-Player/examples.html"><img alt="Components" src="https://img.shields.io/badge/Components-11-536681"></a></p>
<p align="center"><a href="https://mazkosoft.github.io/Milkdrop-Player/">Open player</a> · <a href="https://mazkosoft.github.io/Milkdrop-Player/examples.html">Component gallery</a> · <a href="docs/EMBEDDING.md">Embedding guide</a> · <a href="THIRD_PARTY_NOTICES.md">Credits</a> · <a href="README.zh-CN.md">简体中文</a></p>

![Actual MilkDrop Player rendering a generated tone](docs/images/player-md3.png)

## Features

- WMP-inspired vector glass and transport, audio/video playback and playlists.
- MilkDrop 1/2, Windows legacy visualizations and MilkDrop 3-compatible rendering.
- Six selected MilkDrop 3 double presets; import additional compatible .milk2 files.
- Browser favorites with JSON import/export and saved local playlists.
- 11 embeddable layouts, live shell/accent colors, microphone and fullscreen.

![Component gallery and live color controls](docs/images/components.png)

## Quick start

Try the online preview or start a local server. Use a modern Chromium browser with hardware acceleration; MilkDrop 3 requires a working WebGPU adapter.

```sh
npm ci
npm run dev
```

http://127.0.0.1:8080 · http://127.0.0.1:8080/examples.html

- Proportional drag resizing; generated markup preserves the scale, or unlock for independent width and height.

## Embed on your website

Host the complete dist folder on your website, for example under /milkdrop/. Load the script once. The gallery generates copyable markup and color options.

```html
<script defer src="/milkdrop/embed.js"></script>
<milkdrop-player mode="mini" variant="classic"
  style="width:260px;height:86px"
  color="#59647d" accent="#387bc9"
  src="/music/song.mp3"></milkdrop-player>

<milkdrop-visualizer style="width:100%;height:320px"></milkdrop-visualizer>
```

[Embedding guide](docs/EMBEDDING.md) · [Component gallery](https://mazkosoft.github.io/Milkdrop-Player/examples.html)

## Visualization libraries

| Library | Source and version |
| --- | --- |
| Classic | MilkDrop 1 classics |
| Winamp | 552 original MilkDrop presets, upstream on-demand loading and texture cache |
| Curated | Selected MilkDrop 2 ports |
| Community | MilkDrop 2 expansion packs |
| Windows | Screened WMP legacy ports and two demos |
| MilkDrop 3 | Lactea; six double presets |
| Other | 9 M0Rf30 MilkDrop 2 additions and uncategorized presets |
| Imported / Favorites / All | Local imports, personal favorites, all available effects |

![Preset library in the actual player](docs/images/preset-library.png)

## Privacy and compatibility

The file-mode loader supports compatible local devices, but cannot provide missing GPU support. HTTPS or localhost is recommended for microphone access. Files are processed locally. Favorites and explicitly saved media stay in browser storage; clear site data to remove them.

[Privacy](PRIVACY.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md)

## Build

```sh
npm run check
npm test
npm run build
```

## Credits and release status

Independent public preview by mazko. Original integrations use MIT; upstream components retain their terms. Permission for the original wmp-svg assets remains pending. The combined preview is not a fully cleared open-source release.

[Third-party notices](THIRD_PARTY_NOTICES.md) · [Licensing](docs/LICENSING.md) · [Changelog](CHANGELOG.md)

<p align="center">Made by <a href="https://github.com/mazkosoft">mazko</a> · <a href="https://max-os.netlify.app/">Website</a> · <a href="mailto:mazko3000@outlook.com">Email</a> · <a href="https://mazkosoft.github.io/Milkdrop-Player/about.html">About the creator</a></p>
