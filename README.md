# MilkDrop Player

**Bring the classic Windows media experience back to the web.**

A customizable, embeddable retro media player that combines the visual identity of classic Windows Media Player with the expressive music visualizations of MilkDrop. Created by [Mazko / Mazkosoft](https://max-os.netlify.app).

Use it as a full media player, a mini music widget in a personal website, or an independent visual canvas for digital art, creative coding and live visual experiences.

[简体中文](README.zh-CN.md) · [Embedding & API](docs/EMBEDDING.md) · [Development](docs/ARCHITECTURE.md) · [Credits](THIRD_PARTY_NOTICES.md)

**Release status:** development candidate. The root MIT notice applies only to original contributions; permission for upstream wmp-svg components remains unconfirmed. See [licensing review](docs/LICENSING.md).

## Try it

Keep the project files together and open `index.html` in a recent Chrome or Edge. Select a local audio/video file. No account or media upload is required.

For development, install Node.js 22+ and run:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:8080 or `examples.html` on the same server for the embedded component demo.

## Put it on your website

Copy the generated `dist/` directory into your site, e.g. /milkdrop/. Load embed.js once:

```html
<script defer src="/milkdrop/embed.js"></script>

<milkdrop-player style="width:100%;height:480px"></milkdrop-player>

<milkdrop-player mode="mini" style="width:260px;height:86px"
  src="/music/song.mp3" title="My track"></milkdrop-player>

<milkdrop-visualizer style="width:100%;height:320px"></milkdrop-visualizer>
```

The components adapt to their own allocated dimensions rather than the surrounding website viewport. Each instance has an isolated media session and rendering context. Mini mode preserves artwork, title, transport, progress; the optional visual variant adds a MilkDrop popover. Visual mode has local media, microphone, preset and fullscreen controls; use controls="0" for a clean canvas controlled by your own code.

The API is ready after the `ready` event. See [embedding guide](docs/EMBEDDING.md) for complete working examples, URL and CORS requirements, methods, microphone permissions, and size guidance.

## The experience

- Original-style transport, artwork extraction, seek, volume, audio/video playback and playlist.
- Historical MilkDrop collections, preset search, original .milk and texture import, and automatic WebGL/WebGPU rendering selection.
- Full, compact and mini layouts, plus a standalone visualization surface.
- One audio graph per instance; preset switching does not interrupt playback. Audio pause keeps the visualization running with silent input.
- English and Simplified Chinese, with an internationally recognizable Language menu.
- Local media and imported presets stay in the browser session. Remote media is fetched from the URL supplied by the embedding developer.

## Presets and compatibility

The converted classic and community collections retain author names. The original Winamp collection may be installed as a private local library or imported by the user; it is not included in public builds. Matching original presets can fall back to converted versions when supported. WebGPU, Web Audio, decoding, microphone permission and fullscreen depend on the browser/device. Chrome and Edge are recommended; real mobile hardware and individual presets may vary.

## Build and contribute

```sh
npm run check
npm test
npx playwright install chromium
npm run test:browser
npm run build
```

The build produces dist/ using an explicit asset allowlist. See [architecture](docs/ARCHITECTURE.md), [tests](docs/TESTING.md) and [contribution guide](CONTRIBUTING.md). Preserve third-party notices and original source terms when redistributing. Independent project inspired by Windows Media Player, not affiliated with Microsoft or Winamp.

### Mini variants / 迷你样式

`mode="mini" variant="classic"` (default, 260 × 86 recommended); `variant="strip"` (220 × 70); `variant="visual"` (260 × 86, click the visual icon to open a MilkDrop overlay). The visual overlay does not change host dimensions, and omits fullscreen controls. The host page must allow visible overflow in its ancestors for the overlay to be visible. / 三种样式独立选择，默认不展示视觉入口；视觉版浮层不改变网页排版。Avoid forcing a smaller height than recommended.

## Mini layout collection / 迷你组件布局收藏

- `mode="mini" variant="ultra"` — Ultra Strip, 320 × 34px. 极窄横向 · 时间与进度.
- `mode="mini" variant="capsule"` — Web 2.0 Capsule, 360 × 52px. 深灰玻璃横条 · 歌名与实时频谱.
- `mode="mini" variant="transport"` — Transport Bar, 300 × 46px. 纯播放控制.
- `mode="mini" variant="lcd"` — LCD Player, 300 × 118px. 数字显示 · 频谱与控制分区.
- `mode="mini" variant="square"` — Square Player, 220 × 220px. 封面优先 · 方形布局.
- `mode="mini" variant="desktop"` — Desktop Widget, 320 × 154px. 封面与信息并排 · 实时波形.

The capsule, LCD and square meters show real analyser frequency data; the desktop display shows the waveform. Transport intentionally omits seek and metadata. Existing classic, strip and visual variants remain available. Recommended sizes are layout-specific. / 频谱和波形使用真实音频数据；保留已有组件接口。

The full player uses the original 69px WMP tray asset. Secondary controls adapt to the usable playback area (excluding a docked sidebar); the component gallery groups horizontal strips first. / 原版底栏与可用宽度自适应，横条组件优先展示。

## Interactive gallery / 交互式组件教程

Open [examples.html](examples.html) on the local server for live components, a three-step guide and configurable copyable HTML. Set the real hosting folder before copying. / 打开组件展示页可试用组件、阅读三步教程并生成嵌入代码；复制前请填写实际部署目录。

## Player colors / 播放器配色

Use the gallery palette to preview all player components live and copy their configured markup. Optional `color="#356c50"` and `accent="#77c83b"` attributes accept six-digit hex colors; omit both for the original skin. `color` changes the chrome and `accent` changes the play jewel, seek/volume fills and meter. The original vector geometry, media artwork and visualizer canvas remain unchanged. Set attributes dynamically or call `await player.setTheme({color:"#356c50", accent:"#77c83b"})` after ready. Pass null to restore a channel; changing colors does not reload playback.

组件展示页提供实时调色与预设，复制代码时自动保留配色。外壳 `color` 和播放键/进度 `accent` 分别接受六位 HEX 色值；省略属性即可恢复原版。动态调色不重新加载播放会话，不改变封面、视频或 MilkDrop 画面。

```html
<milkdrop-player mode="mini" variant="classic" color="#356c50" accent="#77c83b"
  style="width:260px;height:86px"></milkdrop-player>
```

### Refined color materials / 配色材质

The local iro.js picker provides a two-dimensional saturation/value field, hue slider and HEX entry. Shell color uses HSV-aware saturation and a material luminance ramp. Accent color controls playback highlights; the built-in disc artwork uses a neutral grayscale base with restrained accent tint. The welcome emblem uses shell color for its circular base and accent color for the mark. Actual media artwork and visualization are unchanged.

外壳色使用更灵敏的明度映射与 HSV 饱和度；重点色控制播放高亮。默认光盘采用中性银灰底色与轻微染色，欢迎图形的底座和标志分别跟随外壳色与重点色。取色器为本地 iro.js，支持二维色板、色相及 HEX。真实媒体不染色。
