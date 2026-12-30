import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
function listDirFiles(relDir) {
    const abs = join(root, relDir);
    if (!existsSync(abs)) return [];
    return readdirSync(abs, { withFileTypes: true }).filter(d => d.isFile()).map(d => `${relDir}/${d.name}`);
}
export const runtimeFiles = [
    'index.html', 'embed.js', 'player-theme.js', 'player-storage.js', 'md3-adapter.js', 'md3-pcm-worklet.js', 'vendor/lactea/lactea_web_demo.js', 'vendor/lactea/lactea_web_demo_bg.wasm', 'vendor/lactea/LICENSE-MIT', 'vendor/lactea/LICENSE-APACHE', 'vendor/lactea/THIRD_PARTY_NOTICES.md', 'vendor/lactea/presets.js', 'vendor/lactea/LICENSE-M0Rf30-presets', 'vendor/lactea/file-loader.js', 'vendor/wmp-legacy-catalog.js', 'vendor/wmp-legacy-engine.js', 'vendor/LICENSE-wmp-legacy', 'vendor/LICENSE-wmp-goom', 'examples.html', 'about.html', 'guide.html', 'credits.html', 'privacy.html', 'licensing.html', 'docs.css', 'site.css', 'site-language.js', 'vendor/winamp-index.js', 'vendor/wmp-legacy-source.zip', 'vendor/wmp-legacy-rebuild.ts', 'logo.svg', 'vendor/iro.min.js', 'vendor/LICENSE-iro', 'chrome-dark.svg', 'wmplayer.js', 'wmplayer.playlist.js', 'wmplayer.slider.js',
    'wmplayer.css', 'wmplayer.buttons.css', 'wmplayer.slider.css',
    ...readdirSync(root).filter(name => /^spritesheet-[\w-]+\.svg$/.test(name)),
    'vendor/butterchurn.min.js', 'vendor/butterchurnPresets.min.js', 'vendor/milkdropClassicPacks.js',
    'vendor/LICENSE-butterchurn', 'vendor/LICENSE-butterchurn-presets', 'vendor/jsmediatags.min.js', 'vendor/LICENSE-jsmediatags', 'vendor/7.scoped.css', 'vendor/LICENSE-7.css', "vendor/md2web-embedded.js", "vendor/md2web-source/LICENSE.txt", "vendor/md2web-source/MILKDROP-LICENSE.txt", "vendor/md2web-source/NOTICE.txt", "vendor/md2web-source/NS-EEL-LICENSE.txt", "vendor/md2web-source/OUTPUTS.txt",
    ...listDirFiles('vendor/winamp-original/Milkdrop-Original'),
    ...listDirFiles('vendor/winamp-original/textures'),
];
export const distributionFiles = [...runtimeFiles, 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'PRIVACY.md', 'vendor/manifest.json', 'docs/LICENSING.md', 'docs/provenance.json', 'docs/DESIGN_REFERENCE.md', 'docs/EMBEDDING.md'];
