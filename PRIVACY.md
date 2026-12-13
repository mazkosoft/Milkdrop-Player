# Privacy / 隐私说明

## Local processing

Media and microphone input are processed in the browser. There is no media upload endpoint, account or analytics service. Remote media is requested from its supplied address. Hosted pages request static application assets.

## Storage

Favorites use localStorage. Save stores local media blobs, titles and supported media URLs in IndexedDB. This is opt-in, device- and origin-specific, subject to quotas and eviction. Clear removes the current and saved playlist. Browser site-data settings remove local records. Favorites can be exported as JSON. External textures may need separate import.

Microphone access requires browser permission and is not monitored to speakers. Browser extensions and hosting-provider logs are outside this application’s control.

## 中文

媒体与麦克风音频在本机浏览器处理，不上传文件。收藏使用 localStorage；主动保存的播放列表使用 IndexedDB（含本地文件），清空可删除当前及已保存的列表。清理网站数据可删除全部记录。浏览器决定存储容量与保留时间；收藏可导出 JSON，外部纹理可能需另行导入。麦克风需要浏览器授权，不回放至扬声器。

## Winamp upstream downloads

Selecting an original Winamp preset makes requests directly to projectM files hosted on raw.githubusercontent.com. The selected preset and texture files are cached in IndexedDB. No personal media is sent to GitHub. Clear site data to remove the cached files. The first download requires network access.
