import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const runtimeFiles = [
    'index.html', 'embed.js', 'player-theme.js', 'examples.html', 'logo.svg', 'vendor/iro.min.js', 'vendor/LICENSE-iro', 'chrome-dark.svg', 'wmplayer.js', 'wmplayer.playlist.js', 'wmplayer.slider.js',
    'wmplayer.css', 'wmplayer.buttons.css', 'wmplayer.slider.css',
    ...readdirSync(root).filter(name => /^spritesheet-[\w-]+\.svg$/.test(name)),
    'vendor/butterchurn.min.js', 'vendor/butterchurnPresets.min.js', 'vendor/milkdropClassicPacks.js',
    'vendor/LICENSE-butterchurn', 'vendor/LICENSE-butterchurn-presets', 'vendor/jsmediatags.min.js', 'vendor/LICENSE-jsmediatags', 'vendor/7.scoped.css', 'vendor/LICENSE-7.css', "vendor/md2web-embedded.js", "vendor/md2web-source/LICENSE.txt", "vendor/md2web-source/MILKDROP-LICENSE.txt", "vendor/md2web-source/NOTICE.txt", "vendor/md2web-source/NS-EEL-LICENSE.txt", "vendor/md2web-source/OUTPUTS.txt",
];
export const distributionFiles = [...runtimeFiles, 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'PRIVACY.md', 'vendor/manifest.json', 'docs/LICENSING.md', 'docs/provenance.json', 'docs/DESIGN_REFERENCE.md', 'docs/EMBEDDING.md'];
