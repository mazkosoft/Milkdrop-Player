# 鸣谢与第三方许可

根目录 MIT 许可证仅适用于 mazko 拥有的原创贡献，不会重新授权以下第三方素材。分发时请保留相应许可与署名。项目为独立公开预览，与 Microsoft、Winamp 无隶属或背书关系。

## DavidJCobb / wmp-svg

- 原始项目：https://github.com/DavidJCobb/wmp-svg
- 核对版本：84df38f3cebcc0d6d34547b60afd1beb5dbec3d7。
- 涉及 wmplayer.js、wmplayer.playlist.js、wmplayer.slider.js、对应 CSS 与十个 spritesheet SVG。
- 本项目修改包括布局、播放列表、全屏、响应式、媒体状态与调色；调色引擎沿用原始 SVG 几何及渐变。
- **授权仍待确认**：核对版本未找到明确许可证，原始资源不受 mazko 的 MIT 授权覆盖。授权申请：https://github.com/DavidJCobb/wmp-svg/issues/1
- [授权审查](docs/LICENSING.md) · [逐文件来源](docs/provenance.json)

## Butterchurn 与预设库

- Butterchurn 2.6.7，Jordan Berg，MIT，原始包未修改。https://github.com/jberg/butterchurn
- butterchurn-presets 2.4.7，MIT 包许可；内置 100 个精选预设，保留原作者名称。https://github.com/jberg/butterchurn-presets
- MD1、Extra、Extra2 来自同一上游包，社区预设个别权利可能不同；不宣称本项目拥有预设版权。
- 原始 MilkDrop 由 Ryan Geiss 创作。
- [Butterchurn 许可](vendor/LICENSE-butterchurn) · [预设包许可](vendor/LICENSE-butterchurn-presets)

## Winamp 原版库

- 原始预设：https://github.com/projectM-visualizer/presets-milkdrop-original
- 配套纹理：https://github.com/projectM-visualizer/presets-milkdrop-texture-pack
- 整套原版资源的统一再分发授权未确认。播放器内置 552 个文件名索引；选中效果时直接从上游获取对应预设，并缓存 67 张配套纹理。不由本项目重新打包原版文件。

## MilkDrop 2 Web

Ryan Geiss / Nullsoft / Cockos。https://www.geisswerks.com/milkdrop2web/ 。Web 移植及 Geiss HDR 部分 Apache-2.0，MilkDrop 2.25c 部分 BSD-3-Clause，NS-EEL 使用原始许可。相关许可保留于 vendor/md2web-source。宿主集成和本地纹理处理有所修改，原社区预设档案不打包。

## WMP Legacy Visualizers

Ryan Circelli，https://github.com/ryancircelli/wmp-legacy-visualizers 。版本 cc79d5f28640d6c00926e9a90c039f645f59b03f。MIT，Goom 子系统 LGPL-2.1-only；原视觉设计归各作者。部分图像与 TwistedPixel 脚本由上游重制，不代表本项目取得所有素材的授权。

[对应源码压缩包](vendor/wmp-legacy-source.zip) · [重建适配器](vendor/wmp-legacy-rebuild.ts) · [重建说明](docs/WMP_LEGACY.md)

## Lactea 与 M0Rf30

M0Rf30，https://github.com/M0Rf30/lactea ，MIT 或 Apache-2.0。采用公开部署的 JS/WASM，获取日期 2026-12-13；与核对的源码版本 cc02ed3cc1bbd7bf03c840b2a8b504cd0fd3e2ac 的精确构建一致性尚未独立核实。六个 .milk2 示例来自该源码版本。

另外九个原创 MilkDrop 2 扩展来自 https://github.com/M0Rf30/projectm-presets/tree/3c2c5170f4238363594f4c6bf2f4f0050ecfbc2a ，MIT，Copyright 2026 Gianluca Boiano。预设文本未修改。

[第三方声明](vendor/lactea/THIRD_PARTY_NOTICES.md) · [MIT](vendor/lactea/LICENSE-MIT) · [Apache](vendor/lactea/LICENSE-APACHE) · [扩展预设许可](vendor/lactea/LICENSE-M0Rf30-presets)

## 其他组件与设计参考

| 项目 | 用途与许可 |
|---|---|
| [iro.js](https://github.com/jaames/iro.js) 5.5.2 | James Daniel，二维取色器，MPL-2.0 |
| [jsmediatags](https://github.com/aadsm/jsmediatags) 3.9.7 | 媒体封面读取，BSD-3-Clause |
| [7.css](https://github.com/khang-nd/7.css) 0.21.1 | Windows 7 对话框控件，MIT |
| [WMPotify](https://github.com/Ingan121/WMPotify) | Aero 视觉设计参考；不打包其源码或素材 |
| [Playwright](https://github.com/microsoft/playwright) 1.62.1 | 开发测试，Apache-2.0，不进入播放器构建 |

完整资源哈希与来源记录在 [vendor/manifest.json](vendor/manifest.json)。截图来自程序实际运行及合成测试音频，不包含商业音乐、视频或封面。

[英文原始许可声明](https://github.com/mazkosoft/Milkdrop-Player/blob/main/THIRD_PARTY_NOTICES.md)

## 商用参考分类

首批 9 个 M0Rf30 原创预设已核对原文件和 MIT 许可（固定版本 3c2c5170f4238363594f4c6bf2f4f0050ecfbc2a）。分类仅表示预设来源和许可已核实，不代表音乐、外部纹理、所有输出或其他第三方权利均已取得授权。
