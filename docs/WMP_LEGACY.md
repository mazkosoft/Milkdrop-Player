# WMP legacy engine integration

Upstream: https://github.com/ryancircelli/wmp-legacy-visualizers/tree/cc79d5f28640d6c00926e9a90c039f645f59b03f

The engine is MIT with an LGPL-2.1-only Goom subsystem. Original visual designs retain their authorship. The adapter imports createEngine, makeLevel and PRESETS from visualizers/src/index.ts and createAnalyserSource from visualizers/src/audio/analyser.ts, then exports those four values as window.WmpLegacy. Build with esbuild --bundle --format=iife --minify --legal-comments=inline --loader:.vbs=text --loader:.js=text. Retain both license files and corresponding source/build recipe before public redistribution. No original DLLs are included.

398 entries were run for four synthetic audio frames at 320x240 in Edge. 102 produced no nonblack pixels, including 99 image-dependent Picture Viz entries. 104 same-name historical entries were consolidated, leaving 192. These checks do not establish perfect visual fidelity or long-duration stability. The two original built-in demos remain in Windows. A representative 13-family integration playback test was previously passed.

## Corresponding source

The [source archive](../vendor/wmp-legacy-source.zip) contains the tracked upstream renderer source, Goom source, assembly and build tools at the pinned revision. Extract it, copy [wmp-legacy-rebuild.ts](../vendor/wmp-legacy-rebuild.ts) into the extracted root, then run npm exec --yes --package esbuild -- esbuild wmp-legacy-rebuild.ts --bundle --format=iife --minify --legal-comments=inline --loader:.vbs=text --loader:.js=text --outfile=wmp-legacy-engine.js. Replace the separate vendor engine file with your rebuilt engine. The license notices apply. No original DLLs are distributed.
