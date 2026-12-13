# MilkDrop 3 integration


## MilkDrop 3 compatibility / MilkDrop 3 兼容

Lactea is an additional on-demand WebAssembly/WebGPU renderer, not the native MilkDrop 3 executable. It shares the existing audio analysis bus and uses its own canvas; switching back to MilkDrop or WMP does not recreate the media source. The MilkDrop 3 group initially includes six .milk2 double presets and accepts local .milk2 files; external textures must be imported separately. WebGPU and AudioWorklet support are required; on engine startup or rendering failure, the player restores a classic preset without stopping audio. Six bundled presets and representative engine round-trips were tested in desktop Edge. This is not a guarantee of all MilkDrop 3 features or presets.

MilkDrop 3 分类含六个双预设，支持导入 .milk2。Lactea 引擎独立按需加载，与原有引擎共享音频，不重新播放媒体。需要 WebGPU 和 AudioWorklet；失败时恢复经典预设。麦克风按钮在底栏、独立画面和全屏中统一使用原有 SVG 玻璃底板及图标状态。

Source: https://github.com/M0Rf30/lactea/tree/cc02ed3cc1bbd7bf03c840b2a8b504cd0fd3e2ac . The unmodified deployment artifacts were retrieved from https://m0rf30.github.io/lactea/pkg/ and hashed; exact build-to-source identity is not verified. See vendor/lactea for license texts and third-party notices. The local adapter uses Lactea.create, load_preset, push_pcm, render, resize and free. No external runtime requests are required. Browser support and full preset fidelity vary.

## Local file mode

The classic script loader embeds identical deployed WASM bytes to avoid file:// module/fetch restrictions. AudioWorklet falls back to a muted ScriptProcessor tap where necessary. A usable WebGPU adapter is still required. Six selected double presets remain; the ten CaYaDev additions were removed; nine M0Rf30 MilkDrop 2 extensions remain in Other.
