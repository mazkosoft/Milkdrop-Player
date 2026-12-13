<p align="center"><img src="logo.svg" alt="MilkDrop Player logo" width="76"></p>
<h1 align="center">MilkDrop Player</h1>
<p align="center"><strong>让经典 Windows 媒体体验回到网页。</strong></p>
<p align="center">复古音视频播放器 · 实时音乐可视化 · 个性化调色 · 网页嵌入组件</p>
<p align="center"><a href="https://mazkosoft.github.io/Milkdrop-Player/"><img alt="Live preview" src="https://img.shields.io/badge/Live%20Preview-Open-345b89"></a> <a href="https://mazkosoft.github.io/Milkdrop-Player/examples.html"><img alt="Components" src="https://img.shields.io/badge/Components-11-536681"></a></p>
<p align="center"><a href="https://mazkosoft.github.io/Milkdrop-Player/">打开播放器</a> · <a href="https://mazkosoft.github.io/Milkdrop-Player/examples.html">组件展示</a> · <a href="docs/EMBEDDING.md">嵌入指南</a> · <a href="THIRD_PARTY_NOTICES.md">鸣谢</a> · <a href="README.md">English</a></p>

![Actual MilkDrop Player rendering a generated tone](docs/images/player-md3.png)

## 核心功能

- WMP 风格的矢量玻璃材质、音视频播放与播放列表。
- MilkDrop 1/2、经典 Windows 可视化和 MilkDrop 3 兼容引擎。
- MilkDrop 3 保留 6 个双预设，支持导入其他兼容 .milk2 文件。
- 收藏支持 JSON 导入导出，播放列表可保存至浏览器。
- 11 种嵌入布局、实时外壳色与重点色、麦克风和全屏。

![Component gallery and live color controls](docs/images/components.png)

## 快速开始

打开在线预览，或在本地启动服务器。建议使用开启硬件加速的新版 Chromium 浏览器；MilkDrop 3 需要可用的 WebGPU 适配器。

```sh
npm ci
npm run dev
```

http://127.0.0.1:8080 · http://127.0.0.1:8080/examples.html

- 组件支持拖拽等比例缩放；生成代码保留比例，亦可解锁独立宽高。

## 嵌入个人网站

将完整 dist 目录托管到网站（例如 /milkdrop/），只加载一次脚本。组件展示页可实时调色并生成可复制的 HTML。

```html
<script defer src="/milkdrop/embed.js"></script>
<milkdrop-player mode="mini" variant="classic"
  style="width:260px;height:86px"
  color="#59647d" accent="#387bc9"
  src="/music/song.mp3"></milkdrop-player>

<milkdrop-visualizer style="width:100%;height:320px"></milkdrop-visualizer>
```

[嵌入指南](docs/EMBEDDING.md) · [组件展示](https://mazkosoft.github.io/Milkdrop-Player/examples.html)

## 可视化预设库

| 分类 | 来源与版本 |
| --- | --- |
| 经典 | MilkDrop 1 经典预设 |
| Winamp | 552 个原版 MilkDrop 预设，按需从上游加载及纹理缓存 |
| 精选 | MilkDrop 2 精选移植 |
| 社区 | MilkDrop 2 社区扩展 |
| Windows | 筛选后的 WMP 经典移植效果及两个演示 |
| MilkDrop 3 | Lactea，六个双预设 |
| 其他 | 9 个 M0Rf30 MilkDrop 2 扩展及未归类预设 |
| 已导入 / 收藏 / 全部 | 用户导入、个人收藏及全部可用效果 |

![Preset library in the actual player](docs/images/preset-library.png)

## 隐私与兼容性

本地文件加载器支持兼容设备直接打开，但不能让不支持 WebGPU 的设备获得 GPU 功能。麦克风推荐使用 HTTPS 或 localhost。媒体在本机处理；收藏及主动保存的播放列表留在浏览器，清理网站数据可删除记录。

[Privacy](PRIVACY.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md)

## 构建

```sh
npm run check
npm test
npm run build
```

## 鸣谢与发布状态

mazko 独立制作的公开预览。原创集成使用 MIT，第三方资源遵循各自条款。原 wmp-svg 资源的授权仍待确认；合并项目并非已取得完整授权的开源发行版。

[Third-party notices](THIRD_PARTY_NOTICES.md) · [Licensing](docs/LICENSING.md) · [Changelog](CHANGELOG.md)

<p align="center">Made by <a href="https://github.com/mazkosoft">mazko</a> · <a href="https://max-os.netlify.app/">个人网站</a> · <a href="mailto:mazko3000@outlook.com">Email</a> · <a href="https://mazkosoft.github.io/Milkdrop-Player/about.html">关于创作者</a></p>
