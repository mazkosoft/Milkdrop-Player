# 嵌入与创作指南

将 MilkDrop Player 作为个人网站的音乐播放器、独立可视化画布或复古媒体组件。所有组件使用独立 iframe，不影响宿主页面的样式与音频会话。

## 选择组件

| 组件 | 建议尺寸 | 用途 |
|---|---|---|
| Full Player | 960 × 540 | 完整播放器、播放列表与可视化 |
| Ultra Strip | 320 × 34 | 极窄横条、时间与进度 |
| Transport Bar | 300 × 46 | 纯播放控制 |
| Web 2.0 Capsule | 360 × 52 | 横向玻璃外壳、歌名与实时频谱 |
| Mini Classic | 260 × 86 | 封面与播放控制 |
| Mini Strip | 220 × 70 | 无封面紧凑组件 |
| Mini Visual | 260 × 86 | 可展开的方形可视化浮层 |
| LCD Player | 300 × 118 | 数字显示、频谱与控制区 |
| Square Player | 220 × 220 | 封面优先的方形布局 |
| Desktop Widget | 320 × 154 | 封面、信息及实时波形 |
| MilkDrop Visualizer | 320 × 240 或更大 | 独立可视化画布 |

自动模式根据容器宽高选择完整、紧凑或迷你布局。迷你组件建议保留对应高度；Mini Visual 的浮层不改变页面排版，祖先容器应允许溢出显示。频谱和波形均来自真实音频分析数据。

## 安装

将完整 dist/ 目录部署至任意静态网站路径（推荐 HTTPS），例如 /milkdrop/。在页面中加载一次 embed.js，并添加所需组件。无需前端框架。

~~~html
<script defer src="/milkdrop/embed.js"></script>
<milkdrop-player id="player" style="width:100%;height:460px"
  src="/media/music.mp3" title="My song"></milkdrop-player>
<milkdrop-visualizer id="vj" controls="0" style="width:100%;height:300px"></milkdrop-visualizer>
~~~

也可使用 iframe，设置 allow="autoplay; fullscreen; microphone" 和 allowfullscreen。麦克风权限需要宿主页面允许。直接打开本地文件可以选取媒体；跨域媒体与麦克风推荐 HTTPS 或 localhost。

## 属性

| 属性 | 说明 |
|---|---|
| mode | auto、mini、visual、full |
| variant | ultra、transport、capsule、classic、strip、visual、lcd、square、desktop |
| src | HTTP(S) 或相对媒体地址 |
| title | 初始媒体显示名称 |
| media | audio（默认）或 video |
| preset | 精确预设名称 |
| controls | 0 隐藏可视化工具栏 |
| color | 六位 HEX 外壳色 |
| accent | 六位 HEX 重点色 |

颜色属性支持实时更新，其他媒体属性可能重新加载实例。独立可视化标签始终选择 visual 模式。

## JavaScript API

等待 ready 事件后调用方法；方法返回 Promise。

~~~js
const player = document.querySelector('#player');
player.addEventListener('ready', async () => {
  await player.addSource({src: '/media/another.mp3', title: 'Another track'});
  console.log(await player.getPresets(), await player.getState());
});
~~~

| 方法 | 说明 |
|---|---|
| addSource({src,title,audio}) | 追加媒体，audio:false 选择视频 |
| play(), pause() | 播放、暂停 |
| next(), previous() | 切换媒体 |
| seek(seconds) | 跳转进度 |
| setVolume(0..1) | 音量 |
| getPresets() | 获取预设名称 |
| setPreset(name) | 切换预设 |
| randomPreset() | 当前分类内随机 |
| getState() | 播放状态、时间、预设、布局及配色 |
| openPresets() | 打开预设菜单 |
| setTheme({color,accent}) | 实时调色 |

浏览器可能要求用户在组件内点击播放。远程媒体必须允许 CORS 才能进行 Web Audio 分析，播放器不会代理媒体请求。多个可视化组件可能增加 GPU 和 CPU 负载。

## 组件调色

在[组件展示页](../examples.html)调整外壳色和重点色、查看实时效果并复制代码。省略颜色属性可恢复原版；通过 setTheme 将单个颜色设为 null 可重置。真实封面、视频与可视化画面不受调色影响。

~~~html
<milkdrop-player mode="mini" variant="classic"
  color="#356c50" accent="#77c83b"
  style="width:260px;height:86px"></milkdrop-player>
~~~

## 可视化、收藏与播放列表

经典、Winamp、精选、社区、Windows、MilkDrop 3、其他、已导入、收藏、全部分类具有各自来源说明。Windows 库包含 192 个筛选后的 WMP 移植预设及两个内置示例；筛选排除了部分空白输出及同名历史版本，并非完整还原度认证。

Winamp 分类直接列出 552 个原版预设，选中时从 projectM 原始仓库加载对应文件及配套纹理，已下载资源缓存留在当前浏览器；也可手动下载 ZIP、解压后导入。原版资源不随本项目重新打包。收藏支持 JSON 导入导出，外部纹理可能需要另行导入。随机遵循当前分类和搜索范围。

播放列表点击保存后，文件与地址保存在浏览器 IndexedDB；清空可删除已保存列表。恢复后不会自动播放。浏览器容量与清理规则可能影响保存结果。暂未加入自动切换预设规则。

## 独立画面与麦克风

使用 milkdrop-visualizer 或 mode=visual。选择本地音频或麦克风输入；麦克风不会回放至扬声器，停止麦克风释放输入。全屏状态仍可切换预设和随机选择。controls="0" 可隐藏工具栏，用宿主 API 进行控制。实际实时性能取决于设备。

## MilkDrop 3 与兼容性

Lactea 为独立按需加载的 WebAssembly/WebGPU 兼容引擎，不是原生 MilkDrop 3 程序。内置六个双预设，其他分类包含九个 M0Rf30 MilkDrop 2 扩展预设。支持导入 .milk2，外部纹理需另行导入。切换引擎共用音频通路；渲染失败时恢复经典效果，音乐继续播放。本地文件模式包含备用加载器，但仍需要可用的 WebGPU 适配器。

## 样式和限制

宿主页面控制组件尺寸与位置，内部样式独立。深入修改可编辑 wmplayer.css 和 SVG 素材，遵循上游授权。导入的普通预设通常仅在当前会话有效；收藏与已保存的媒体、Winamp 下载缓存除外。不同浏览器的解码、GPU、权限和全屏行为可能不同。

[组件展示](../examples.html) · [鸣谢与许可](../THIRD_PARTY_NOTICES.md) · [隐私说明](../PRIVACY.md)

## 等比例缩放

在组件展示页拖动组件右下角的缩放手柄，复制或配置会保留选定的比例。生成器默认锁定比例，文字、按钮、封面和可视化画面一起缩放；取消锁定可独立设置宽高。可选的 scale 属性接受 0.5 至 3 的数值，保留内部原始视口并按容器实际宽度整体缩放。例如 scale="1.5" 会在空间充足时将 Mini Classic 放大为 390 × 129 px。较窄容器自动缩小，不重新加载音频；省略 scale 恢复原本响应式布局。Mini Visual 的展开浮层仍需祖先容器允许溢出。
