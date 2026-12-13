# MilkDrop Player

**发布状态：** 开发候选版本。根目录 MIT 声明仅覆盖原创贡献；wmp-svg 上游文件的再分发授权尚未确认。详见[授权核对](docs/LICENSING.md)。

**让经典 Windows 媒体体验回到现代网页。**

由 [Mazko / Mazkosoft](https://max-os.netlify.app) 制作的可嵌入、可定制的复古网页媒体播放器，融合经典 Windows Media Player 的拟物化界面与 MilkDrop 音乐视觉艺术。

它不仅可以作为完整的播放器使用，也可以成为个人网站里的迷你音乐组件，或成为数字艺术、创意编程及现场视觉创作中的独立画面。项目希望让早期数字界面富有个性与表现力的体验，以灵活、开放的形式融入现代网页。

[English](README.md) · [嵌入与 API 指南](docs/EMBEDDING.md) · [开发指南](docs/ARCHITECTURE.md) · [鸣谢](THIRD_PARTY_NOTICES.md)

## 快速体验

保留完整项目文件，用 Chrome 或 Edge 打开 index.html，选择本地音频或视频即可使用。无需注册和上传文件。

开发者安装 Node.js 22+ 后运行：

```sh
npm ci
npm run dev
```

访问 http://127.0.0.1:8080；也可以打开同一服务下的 examples.html 查看三种实际组件示例。

## 嵌入个人网站

将构建生成的 dist/ 文件夹放进站点，例如 /milkdrop/，加载一次 embed.js：

```html
<script defer src="/milkdrop/embed.js"></script>
<milkdrop-player style="width:100%;height:480px"></milkdrop-player>
<milkdrop-player mode="mini" style="width:260px;height:86px"
  src="/music/song.mp3" title="My track"></milkdrop-player>
<milkdrop-visualizer style="width:100%;height:320px"></milkdrop-visualizer>
```

播放器按自身分配到的空间切换布局，并非只看整个浏览器窗口的宽度。迷你模式保留封面、名称、播放控制、进度；可选视觉样式提供不挤占网页布局的 MilkDrop 浮窗。独立视觉模式支持文件、麦克风、预设和全屏；controls="0" 可提供仅由外部代码控制的纯画面。

详细的接入方法、尺寸、属性、API、媒体来源及跨域限制见[嵌入指南](docs/EMBEDDING.md)。

## 功能与兼容性

- 经典 Windows 播放界面，音视频、封面读取、播放列表与进度控制。
- 历史 MilkDrop 预设、作者搜索、原始 .milk 和纹理导入，双引擎自动选择。
- 完整、紧凑、迷你、独立视觉四种使用形态，各实例独立。
- 暂停音乐时维持静音输入下的视觉运算；切换预设不重置音乐。
- 中英文界面，Language 入口在不同语言中均可识别。
- 本地媒体及导入预设只在当前会话中使用；开发者指定的远程媒体会从指定 URL 加载。

原版 Winamp 收藏可作为私人本地收藏安装，也可手动导入，不随公开构建分发。浏览器的 WebGPU、编解码、麦克风及全屏权限存在差异，建议使用新版 Chrome/Edge。真实移动设备和个别预设仍需按实际使用环境验证。

## 开发与构建

运行 npm run check、npm test、npm run test:browser、npm run build。浏览器测试需先安装 Playwright Chromium。dist/ 仅包含允许发布的静态运行资源，勿公开私人收藏和备份。参见[架构](docs/ARCHITECTURE.md)、[测试](docs/TESTING.md)及[贡献指南](CONTRIBUTING.md)。保留原作者及第三方许可证。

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
