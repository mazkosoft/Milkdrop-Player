# Testing / 验收指南

Run npm run check, npm test, npm run test:browser, npm run build. Use PLAYWRIGHT_CHANNEL=msedge for installed Edge. Tests use generated audio/video and local fixtures. Check desktop 1280×800, mobile 390×844 and 320×640, and landscape 844×390. On a real phone verify file picker, touch controls, language dropdown, side pane scrolling, safe-area edges, video and fullscreen.

For the two renderers: select a converted preset, a raw preset, then another converted preset without resetting audio. Pause, resume and verify render lifecycle. Test missing WebGPU and missing texture without losing audio. Imported files remain in the tab. Validate that dialog interactions do not trigger playback. Check that decorative caption buttons do not minimize or close the player.

Public builds must contain only allowlisted static assets and license notices; do not include local-preset-library, backups, private music or development fixtures. Release checks are separate from engineering tests.

## Embedded layout

Inspect examples.html using the local server and run the browser tests. Verify two simultaneous instances, mini 260x86 inside a wide page, compact 750x420, visual 310x300, independent pause/volume, resizing without media reload, seek head and volume panel. The microphone test uses a simulated browser device; real hardware is still a separate check.
