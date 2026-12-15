# Embedding & creative use / 嵌入及创作指南

## Choose a presentation

| Component | Typical container | Use |
|---|---|---|
| milkdrop-player | 960 × 540 or larger | Full player with docked pane |
| milkdrop-player | 480–900 × 300 or taller | Compact player and drawer |
| milkdrop-player | 320–479 × 400 or taller | Mobile player |
| milkdrop-player mode="mini" | 240–319 × 86 | Music widget |
| milkdrop-visualizer | 320 × 240 or larger | Music-reactive visual canvas |

Auto mode chooses mini when width is below 320px or height below 205px, otherwise compact at <=900px and full above 900px. Use at least 240×86 for a comfortable mini layout. Mini supports classic (cover, 86px), strip (no cover, 70px) and visual (86px, optional overlay) variants. The visual overlay expands the iframe over the page without changing its host layout or restarting playback. These are layout guidelines, not fixed aspect ratios.

## Install

Host the dist/ output under any static path (HTTPS recommended). Keep adjacent runtime files. Load embed.js from the same directory as index.html. Each custom element owns an iframe so the media graph, styles, renderer, identifiers and fullscreen state do not collide with your site or other players. CSS on the custom element defines the allocated viewport. No framework dependency.

```html
<script defer src="/milkdrop/embed.js"></script>
<milkdrop-player id="player" style="width:100%;height:460px"
  src="/media/music.mp3" title="My song"></milkdrop-player>
<milkdrop-visualizer id="vj" controls="0" style="width:100%;height:300px"></milkdrop-visualizer>
```

You may also embed index.html?mode=mini or index.html?mode=visual in an iframe with allow="autoplay; fullscreen; microphone" and allowfullscreen. The host must grant microphone access for microphone use. Embed.js provides the convenient JavaScript bridge. File URLs work for local file selection, but serve over HTTPS or localhost for cross-origin media and microphone features.

## Attributes

- mode: auto (default), mini, visual, full (responsive full player presentation).
- src: optional HTTP(S) media URL; relative URLs resolve against the embedding page.
- title: display name for the initial source.
- media: audio (default) or video.
- preset: exact preset name, optional.
- controls: 0 hides the visual overlay controls; otherwise they auto-hide during playback and return on pointer interaction.

Changing an attribute reloads that instance. Use methods for live state changes. The visualizer tag always selects visual mode.

## API

Listen for ready before sending commands; each method returns a Promise.

```js
const player = document.querySelector('#player');
player.addEventListener('ready', async () => {
  await player.addSource({src: '/media/another.mp3', title: 'Another track'});
  const names = await player.getPresets();
  console.log(names, await player.getState());
});
document.querySelector('#play-button').onclick = () => player.play();
```

| Method | Behavior |
|---|---|
| addSource({src,title,audio}) | Append media URL; audio:false selects video |
| play(), pause() | Transport |
| next(), previous() | Navigate playlist |
| seek(seconds) | Seek current media |
| setVolume(0..1) | Media volume |
| getPresets() | Exact preset names |
| setPreset(name) | Request a preset; rendering availability depends on the device |
| getState() | paused, time, duration, preset, layout |
| openPresets() | Open preset browser |

Browser autoplay policies may require clicking the embedded play button; the parent click does not guarantee user activation transfers into an iframe. Remote media needs appropriate CORS headers for Web Audio; do not use unsupported or protected streams. Audio URLs are fetched by the browser, not proxied. Multiple visualizers increase CPU/GPU usage.

## Standalone visuals and VJ

Use mode=visual, or the milkdrop-visualizer component. Pick local audio, or select Microphone to react to a live input with no microphone monitoring through the speakers. Microphone requires browser permission, a secure context and a compatible device. Stop Mic releases the input. Select a preset via MilkDrop or use setPreset(name). Full Screen maximizes the canvas, and double-click also requests fullscreen when supported. For an artwork installation, use controls="0" and operate playback/preset selection through the host API. This is a browser-based creative tool, not a guarantee of professional live-performance latency or hardware compatibility.

## Styling

The surrounding page owns the component width, height and placement. Player chrome is isolated from your site's CSS. For deeper skin customization, fork the project and edit wmplayer.css and the original SVG sprite assets, retaining upstream terms. The embed wrapper deliberately does not expose arbitrary internal DOM styling as a stable public API.

## Limits

Local imports are session-only; refresh clears them. The Winamp library includes a 552-entry upstream file index. Selecting a preset downloads its original file and the texture pack files directly from projectM; downloaded assets are cached in IndexedDB. The original payloads are excluded from dist/. Actual device performance, microphone behavior and fullscreen permissions vary. Use browser developer tools to check media/network errors; see TESTING.md.

### Mini variants / 迷你样式

`mode="mini" variant="classic"` (default, 260 × 86 recommended); `variant="strip"` (220 × 70); `variant="visual"` (260 × 86, click the visual icon to open a MilkDrop overlay). The visual overlay does not change host dimensions, and omits fullscreen controls. The host page must allow visible overflow in its ancestors for the overlay to be visible. / 三种样式独立选择，默认不展示视觉入口；视觉版浮层不改变网页排版。Avoid forcing a smaller height than recommended.

## Mini layout collection / 迷你组件布局收藏

- `mode="mini" variant="ultra"` — Ultra Strip, 320 × 34px. 极窄横向 · 时间与进度.
- `mode="mini" variant="capsule"` — Web 2.0 Capsule, 360 × 52px. 深灰玻璃横条 · 歌名与实时频谱.
- `mode="mini" variant="transport"` — Transport Bar, 300 × 46px. 纯播放控制.
- `mode="mini" variant="lcd"` — LCD Player, 300 × 118px. 数字显示 · 频谱与控制分区.
- `mode="mini" variant="square"` — Artwork Player, 220 × 322px. Square artwork with equal outer insets in a portrait player.
- `mode="mini" variant="desktop"` — Desktop Widget, 320 × 154px. 封面与信息并排 · 实时波形.

The capsule, LCD and square meters show real analyser frequency data; the desktop display shows the waveform. Transport intentionally omits seek and metadata. Existing classic, strip and visual variants remain available. Recommended sizes are layout-specific. / 频谱和波形使用真实音频数据；保留已有组件接口。

The full player uses the original 69px WMP tray asset. Secondary controls adapt to the usable playback area (excluding a docked sidebar); the component gallery groups horizontal strips first. / 原版底栏与可用宽度自适应，横条组件优先展示。

The dark tray retains the original SVG end-cap slices (110px at full scale) and the middle is extended to fit the transport; the shell radius is 6px, with 4px for the ultra strip and smaller inset/button radii. LCD uses a cool blue monochrome display. / 底栏保留原始矢量曲线比例，组件外壳统一适度圆角。

## Interactive gallery / 交互式组件教程

Open [examples.html](../examples.html) on the local server for live components, a three-step guide and configurable copyable HTML. Set the real hosting folder before copying. / 打开组件展示页可试用组件、阅读三步教程并生成嵌入代码；复制前请填写实际部署目录。

## Player colors / 播放器配色

Use the gallery palette to preview all player components live and copy their configured markup. Optional `color="#356c50"` and `accent="#77c83b"` attributes accept six-digit hex colors; omit both for the original skin. `color` changes the chrome and `accent` changes the play jewel, seek/volume fills and meter. The original vector geometry, media artwork and visualizer canvas remain unchanged. Set attributes dynamically or call `await player.setTheme({color:"#356c50", accent:"#77c83b"})` after ready. Pass null to restore a channel; changing colors does not reload playback.

组件展示页提供实时调色与预设，复制代码时自动保留配色。外壳 `color` 和播放键/进度 `accent` 分别接受六位 HEX 色值；省略属性即可恢复原版。动态调色不重新加载播放会话，不改变封面、视频或 MilkDrop 画面。

```html
<milkdrop-player mode="mini" variant="classic" color="#356c50" accent="#77c83b"
  style="width:260px;height:86px"></milkdrop-player>
```

The color picker uses locally hosted iro.js (MPL-2.0). The built-in disc placeholder, title-bar mark and welcome emblem follow the accent, while actual media artwork is untouched. / 默认封面和标志跟随高亮色，真实媒体封面保持原色；通过二维色板直接选择饱和度和亮度。



## Presets, favorites and saved playlists / 预设、收藏与播放列表

The library is organized as Classic, Winamp, Curated, Community, Windows, Imported, Favorites and All. The Windows catalog contains 192 screened WMP Legacy Visualizers entries plus two built-in waveform presets. Screening excluded 102 entries without visible output under the synthetic input, and collapsed 104 duplicate historical versions; it is not a fidelity or universal compatibility certification. Winamp lists 552 original presets; selecting a preset retrieves it directly from the pinned upstream source and caches it. The 67 texture files are retrieved on first native playback. Manual import remains available. Original files are not bundled. The star saves the current preset in browser storage; Favorites supports JSON import/export. Imported raw preset text is included where available, but external textures must be imported separately. Random respects the current group and search. The microphone sits next to fullscreen on the main transport; full-screen and standalone visual tools share microphone, random, preset selection and media controls. Save stores the current list and local file blobs in IndexedDB; Clear removes the current and saved list. Browser storage is device/origin-specific, subject to quota and eviction; media is not uploaded. Restoring does not autoplay. Automatic preset scheduling is not implemented.

分类：经典、Winamp、精选、社区、Windows、已导入、收藏、全部。Windows 库保留 192 项筛选后的移植效果和两个内置效果。点击星标收藏；在收藏分类导入、导出 JSON。外部纹理需另行导入。随机仅在当前分类与搜索结果内选择。麦克风位于底栏全屏按钮旁；独立画面和全屏菜单均可调整预设、随机及麦克风。播放列表保存至本机浏览器 IndexedDB，包含本地文件；清空会删除已保存列表。浏览器存储有容量限制，也可能被清理；文件不上传，恢复后不自动播放。暂未加入自动切换规则。

## MilkDrop 3 compatibility / MilkDrop 3 兼容

Lactea is an additional on-demand WebAssembly/WebGPU renderer, not the native MilkDrop 3 executable. It shares the existing audio analysis bus and uses its own canvas; switching back to MilkDrop or WMP does not recreate the media source. The MilkDrop 3 group initially includes six .milk2 double presets and accepts local .milk2 files; external textures must be imported separately. WebGPU and AudioWorklet support are required; on engine startup or rendering failure, the player restores a classic preset without stopping audio. Six bundled presets and representative engine round-trips were tested in desktop Edge. This is not a guarantee of all MilkDrop 3 features or presets.

MilkDrop 3 分类含六个双预设，支持导入 .milk2。Lactea 引擎独立按需加载，与原有引擎共享音频，不重新播放媒体。需要 WebGPU 和 AudioWorklet；失败时恢复经典预设。麦克风按钮在底栏、独立画面和全屏中统一使用原有 SVG 玻璃底板及图标状态。

## Documentation pages

The component gallery links to rendered guide.html, credits.html, privacy.html and licensing.html. Version labels and sources appear below the preset selector. The Other category includes nine M0Rf30 MilkDrop 2 additions and uncategorized presets. MilkDrop 3 is a selected six-preset library; add compatible .milk2 files locally. Direct file use is supported when WebGPU is available; localhost or HTTPS is recommended.

## Commercial preset reference

The Commercial (MIT) filter contains nine original M0Rf30 MilkDrop 2 presets from projectm-presets revision 3c2c5170f4238363594f4c6bf2f4f0050ecfbc2a. Bundled preset contents and MIT license were matched to the upstream checkout; shaders reference built-in noise/feedback samplers. This is an overlapping filter, not a new rendering engine or a blanket guarantee for exported visuals. Audio, externally supplied textures, third-party artwork and other rights remain separate. Keep the MIT copyright and permission notice when distributing the presets or substantial portions. See [upstream source](https://github.com/M0Rf30/projectm-presets) and the bundled license in vendor/lactea/LICENSE-M0Rf30-presets. Other collections are not classified as commercially cleared.
