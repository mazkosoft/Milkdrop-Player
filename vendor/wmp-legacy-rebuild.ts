import {createEngine, makeLevel, PRESETS} from './visualizers/src/index';
import {createAnalyserSource} from './visualizers/src/audio/analyser';
(window as any).WmpLegacy={createEngine,makeLevel,PRESETS,createAnalyserSource};
