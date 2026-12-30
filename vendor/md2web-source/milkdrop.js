/*
 * MilkDrop 2 Web (md2web)
 * Portions of this file were adapted from the MilkDrop 2.25c Winamp plug-in.
 *
 * Original MilkDrop code:
 * Copyright 2005-2013 Nullsoft, Inc. All rights reserved.
 * Licensed under the BSD 3-Clause License. See MILKDROP-LICENSE.txt
 * for the copyright notice, conditions, and disclaimer.
 *
 * Web-port additions and modifications:
 * Copyright (c) 2026 Ryan Geiss.
 * Licensed under the Apache License, Version 2.0. See LICENSE.txt.
 *
 * See NOTICE.txt for project credits and OUTPUTS.txt for permissions
 * covering generated images and video.
 */

import { kAutoFadeSeconds, create_shader_frame } from './milkdrop_shader_frame.js';
import { create_blend_pattern, blend_warp_meshes } from './milkdrop_blend.js';
import { g_version } from './version.js';
import { ShowError } from './error.js';
import { create_shared } from './eel/eel.mjs';
import { add_dropped_textures } from './milkdrop_textures.js';
import { create_renderer } from './milkdrop_gpu.js';
import { MilkDropAudio, CustomWaveAudio } from './milkdrop_audio.js';
import {
  ModeZeroWave,
  ModeOneWave,
  SpiroWave,
  builtin_wave_mode,
  ModeFourWave,
  ModeFiveWave,
  LineWave,
  builtin_wave_alpha,
} from './milkdrop_wave.js';
import { parse_preset, create_failed_preset, PresetState } from './milkdrop_preset.js';

import { ShapeGeometry } from './milkdrop_shapes.js';
import { preset_files as catalog_files, preset_ratings as catalog_ratings } from './milkdrop_catalog.js';
import { create_preset_browser } from './milkdrop_browser.js';
import { filter_preset_name } from './milkdrop_profanity.js';
import { custom_rating, set_custom_rating, download_custom_ratings } from './milkdrop_ratings.js';

const feedback_geometry = new ShapeGeometry();
// Dropped files live only in this tab and replace existing entries by filename.
// Keep indices stable for navigation, history and ratings.
const preset_files = [...catalog_files];
const preset_ratings = catalog_ratings.map((rating, index) => custom_rating(catalog_files[index]) ?? rating);
const kLastPresetKey = 'md2web.lastPreset';
const dropped_files = new Map();
let pending_drop = -1;
let texture_revision = 0;
let pending_drop_ratings = Promise.resolve();
const names = preset_files.map(path => path.split('/').pop().slice(0, -5));
// Calibrate captured PCM before MilkDrop quantizes it for wave drawing and beat analysis.
const kAudioInputGain = 2.0;
const kTargetFps = 30;
let limit_fps = true;     // Via skips.
let context;
let renderer;
let pending_title;
export function on_track_change(info) {
  // The playlist can start playback while WebGPU pipelines are still compiling.
  pending_title = info?.embed_string ?? '';
}
let program;
let browser;
let random_order = true;
const history = [];
let history_position = -1;
let selection_request = 0;
const kCompiledPresetCacheSize = 10;
// Only successful activations affect the LRU. The lookahead has its own slot.
const compiled_presets = new Map();
const pending_compiles = new Map();
let predicted_preset = null;
let compile_queue = Promise.resolve();
let failed_preset_promise = null;
let cursor = -1;
let state;
const kUserFadeSeconds = 1.7;
let fading_from = null;
const startup_params = new URLSearchParams(location.search);
let preset_locked = startup_params.get('start_locked') === '1';
let loading_request = 0;
let timed_request = 0;
let preset_age = 0, next_auto_age = Infinity;
let queued_fade = false;
let active = -1;
let started_at;
let previous;
let frame_divisor = 1;
let callbacks_since_render = 0;
let frozen_at = null;
let callback_fps = 0;
let frame = 0;
let fps_sample_start = 0, fps_sample_frame = 0, display_fps = 0;
let show_help = false, show_preset = false, show_debug = false, show_rating = false;
const kHelp = [
  'Visuals:',
  '  F          Toggle fullscreen',
  '  Enter      Hard cut to next preset',
  '  Space      Soft fade to next preset',
  '  Backspace  Previous preset',
  '  K          Lock/unlock current preset',
  '  L          Browse presets',
  '  + / -      Change preset rating',
  '  CTRL+E     Download custom preset ratings',
  '  T          Animate song title',
  '',
  'Music:',
  '  Z          Previous song',
  '  C          Play/pause song',
  '  B          Next song',
  '  ← →        Seek within song',
  '  ↑ ↓        Adjust volume',
  '  U          Toggle shuffle',
  '  P          Open playlist',
  '  /          Search playlist',
  '  CTRL+M     Switch to mic/line-in',
  '  CTRL+D     Switch to demo songs',
  '  CTRL+L     Switch to mp3s',
  '',
  'Info:',
  '  I          Show track info (4 states)',
  '  Shift+I    Show track time (3 states)',
  '  F4         Show preset name',
  '  F5         Show debug info',
  '  F6         Show preset rating',
  '  H          Show this help screen',
  '  ESC        Dismiss this help screen',
  '',
  'Debug:',
  '  [          Toggle 30 fps limiting',
  '  Shift+F    Freeze/unfreeze image',
  '  Shift+C    Copy link to start on cur. preset',
  '  CTRL+C     Copy preset name to clipboard',
  '  R          Random vs sequential preset order',
].join('\n');
let stopped = false;
const shared = create_shared();
const custom_audio = new CustomWaveAudio();
const audio = new MilkDropAudio();
const line_wave = new LineWave();
const spiral_wave = new ModeOneWave();
const script_wave = new ModeFourWave();
const complex_wave = new ModeFiveWave();
const circular_wave = new ModeZeroWave();
const spiro_wave = new SpiroWave();

// Browser ID:
const ua = navigator.userAgent;
console.log(`Browser: ${ua}`);
const g_is_chrome_or_similar = /Chrome|Chromium|CriOS/i.test(ua);
const g_is_firefox = /Firefox\/\d+/i.test(ua) || /FxiOS\/\d+/i.test(ua);
const g_is_safari = /Safari/i.test(ua) && !g_is_chrome_or_similar;

const g_yellow_text = `<span style="color:#FF0;">`;
const g_red_text = `<span style="color:#F00;">`;
const g_end_color = `</span>`;

// Toasts support framework markup. Preset filenames and compiler diagnostics are text.
function escape_hud_text(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function toast(text, seconds = 3) {
  context.Toast(escape_hud_text(filter_preset_name(text)), 22025, seconds);
}

async function read_preset(index) {
  const file = dropped_files.get(index);
  if (file) return file.text();
  const path = preset_files[index].split('/').map(encodeURIComponent).join('/');
  const response = await fetch(new URL('./presets/' + path, window.location.href));
  if (!response.ok) throw new Error('HTTP ' + response.status + ' loading ' + preset_files[index]);
  return response.text();
}

// Compile independently of activation. Never create a PresetState here: its
// EEL variables, mesh and initialization belong to each individual activation.
function prepare_preset(index, request = null) {
  if (compiled_presets.has(index)) return Promise.resolve(compiled_presets.get(index));
  if (predicted_preset?.index === index && predicted_preset.prepared)
    return Promise.resolve(predicted_preset.prepared);
  const pending = pending_compiles.get(index);
  if (pending) {
    if (request !== null) pending.request = request;
    return pending.promise;
  }
  const entry = { request, promise: null };
  const wanted = () => !stopped && pending_compiles.get(index) === entry &&
    (entry.request === selection_request || predicted_preset?.index === index);
  const filename = preset_files[index], name = names[index];
  // Serialize renderer.compile calls so speculative work cannot interleave
  // its GPU error scopes with a foreground compile. Skip obsolete queued work.
  entry.promise = compile_queue.then(async () => {
    if (!wanted()) throw new Error('Preset preparation superseded');
    const text = await read_preset(index);
    if (!wanted()) throw new Error('Preset preparation superseded');
    if (!/^\s*\[preset\d+\]/im.test(text)) throw new Error('Missing preset section in ' + filename);
    const preset = parse_preset(text);
    const compiled = await renderer.compile(preset, name, filename);
    return { preset, compiled };
  });
  pending_compiles.set(index, entry);
  compile_queue = entry.promise.catch(() => {});
  const finish = () => {
    if (pending_compiles.get(index) === entry) pending_compiles.delete(index);
  };
  entry.promise.then(finish, finish);
  return entry.promise;
}

// Share one sentinel pipeline pair, serialized with normal shader compilation.
function prepare_failed_preset() {
  if (!failed_preset_promise) {
    failed_preset_promise = compile_queue.then(async () => {
      const preset = create_failed_preset();
      const compiled = await renderer.compile(preset, 'Failed preset sentinel', 'failed-preset.milk');
      return { preset, compiled };
    });
    compile_queue = failed_preset_promise.catch(() => {});
    failed_preset_promise.catch(() => { failed_preset_promise = null; });
  }
  return failed_preset_promise;
}

function report_failed_preset(index, error) {
  const prefix = names[index] + ', ';
  const raw = String(error?.message ?? error);
  const detail = raw.startsWith(prefix) ? raw.slice(prefix.length) : raw;
  const preset_name = escape_hud_text(filter_preset_name(names[index]));
  const error_msg = escape_hud_text(filter_preset_name(detail));
  browser.mark_failed(index, true);
  context.Toast(`${g_yellow_text}ERROR loading preset:\n${preset_name}\n${error_msg}${g_end_color}`, 22025, 6);
}

function remember_compiled(index, prepared) {
  compiled_presets.delete(index);
  compiled_presets.set(index, prepared);
  while (compiled_presets.size > kCompiledPresetCacheSize)
    compiled_presets.delete(compiled_presets.keys().next().value);
}

function invalidate_compiled(index) {
  compiled_presets.delete(index);
  pending_compiles.delete(index);
  if (predicted_preset?.index === index) predicted_preset = null;
}

function precompile_next_preset() {
  predicted_preset = null;
  if (stopped || active < 0 || !names.length) return;
  let index;
  if (!random_order) {
    index = browser.adjacent(active, 1);
  } else if (history_position + 1 < history.length) {
    index = history[history_position + 1];
  } else {
    const pool = [];
    for (let i = 0; i < names.length; ++i) if (i !== active) pool.push(i);
    if (!pool.length) return;
    index = pool[weighted_slot(pool)];
  }
  if (index === undefined || index === active) return;
  const prediction = predicted_preset = { index, prepared: null };
  // A speculative failure is invisible to the player. The normal selection
  // path will retry/report it if the user actually advances to that preset.
  prepare_preset(index).then(prepared => {
    if (predicted_preset === prediction) prediction.prepared = prepared;
  }, () => {});
}

// Match parse_preset's case-insensitive key, last-value-wins semantics and
// numeric fallback, without compiling any EEL or shaders.
function read_embedded_rating(text) {
  let value;
  for (const line of text.split(/\r?\n/)) {
    const at = line.indexOf('=');
    if (at > 0 && line.slice(0, at).trim().toLowerCase() === 'frating')
      value = Number(line.slice(at + 1).trim());
  }
  return Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 3;
}

async function read_drop_ratings(files) {
  // Bound concurrent file reads for large drops.
  const items = [...files];
  let next = 0;
  const changed = new Set();
  async function worker() {
    while (next < items.length) {
      const [index, file] = items[next++];
      if (dropped_files.get(index) !== file) continue;
      let rating = 3;
      try {
        rating = read_embedded_rating(await file.text());
      } catch (error) {
        console.warn('Could not read imported preset rating:', file.name, error);
      }
      // A later drop may have replaced this index, or the user may have
      // adjusted its rating while the file was being read.
      if (dropped_files.get(index) !== file) continue;
      preset_ratings[index] = custom_rating(preset_files[index]) ?? rating;
      changed.add(index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(16, items.length) }, worker));
  browser?.refresh_ratings(changed);
  if (random_order && !loading_request && active >= 0) precompile_next_preset();
}

export function handle_drop(entries, action) {
  const presets = entries.filter(({file}) => /\.milk$/i.test(file.name));
  // Register every image before choosing a preset, regardless of drop order.
  // The add/replace targets apply only to the music and preset libraries.
  if (add_dropped_textures(entries)) {
    ++texture_revision;
    compiled_presets.clear();
    pending_compiles.clear();
    predicted_preset = null;
    if (!presets.length && !loading_request && active >= 0) {
      if (state?.preset.failed) void select_preset(active, history_position);
      else precompile_next_preset();
    }
  }
  if (!presets.length) return;
  if (action === 'replace') {
    // File indices can now refer to different presets. Invalidate pending
    // loads, browser rows and playback history together before reusing them.
    ++selection_request;
    compiled_presets.clear();
    pending_compiles.clear();
    predicted_preset = null;
    preset_files.length = names.length = preset_ratings.length = history.length = 0;
    dropped_files.clear();
    active = cursor = pending_drop = history_position = -1;
    browser?.reset_library();
  }
  let first = -1;
  const imported = new Map();
  for (const {file} of presets) {
    const key = file.name;
    // Ignore the import directory: exported ratings target presets/<filename>.
    let index = preset_files.findIndex(path => path.split('/').pop() === key);
    if (index < 0) {
      index = preset_files.length;
      preset_files.push(key);
      names.push(file.name.slice(0, -5));
      preset_ratings.push(custom_rating(key) ?? 3);
    }
    invalidate_compiled(index);
    dropped_files.set(index, file);
    preset_ratings[index] = custom_rating(key) ?? 3;
    imported.set(index, file);
    if (first < 0) first = index;
  }
  browser?.dropped(first);
  browser?.refresh_ratings(imported.keys());
  const batch = read_drop_ratings(imported);
  pending_drop_ratings = action === 'replace' ? batch :
    Promise.all([pending_drop_ratings, batch]);
  if (state) void select_preset(first);
  else pending_drop = first; // The audio picker can receive drops before WebGPU starts.
}

async function load_preset(index, request, revisit, fade_seconds, skip_failed_preset = false) {
  let prepared;
  let revision;
  do {
    revision = texture_revision;
    try {
      prepared = await prepare_preset(index, request);
    } catch (error) {
      if (request !== selection_request || stopped) return;
      if (revision !== texture_revision) continue;
      // A broken shared link should still start the visualizer with a working preset.
      if (skip_failed_preset) throw error;
      const sentinel = await prepare_failed_preset();
      prepared = { ...sentinel, error };
    }
    if (request !== selection_request || stopped) return;
    // A JPEG may arrive while this shader is compiling against older bindings.
  } while (revision !== texture_revision);
  const { preset, compiled } = prepared;
  // A slower fetch or compile must never supersede a newer keypress.
  if (request !== selection_request || stopped) return;
  const next_state = new PresetState(preset, shared, !compiled.warp);
  // GPU pipelines are reusable; randomized shader registers and duration are not.
  const next_program = { ...compiled, shader_frame: create_shader_frame() };
  if (state && fade_seconds && !preset.failed && !state.preset.failed) {
    fading_from = {
      state, program, age: preset_age, duration: fade_seconds, elapsed: 0,
      pattern: create_blend_pattern(context.canvas.width, context.canvas.height),
    };
  } else {
    fading_from = null;
    renderer.release_blend();
  }
  preset_age = 0;
  next_auto_age = next_program.shader_frame.duration;
  state = next_state;
  program = next_program;
  const override = custom_rating(preset_files[index]);
  if (override !== undefined) preset_ratings[index] = override;
  else if (!preset.failed) preset_ratings[index] = Math.max(0, Math.min(5, preset.rating));
  browser.loaded(index);
  active = cursor = index;
  // Do not cache failures by index: a transient fetch error or edited file can recover.
  if (preset.failed) report_failed_preset(index, prepared.error);
  else {
    remember_compiled(index, prepared);
    context.Toast('', 22025, 0.001);
  }
  // Store the filename only after this load wins and becomes active. A dropped
  // preset may live in a different folder from its bundled counterpart.
  try {
    localStorage.setItem(kLastPresetKey, preset_files[index].split('/').pop());
  } catch {
    // Playback also works when the browser disables storage or its quota is full.
  }
  if (random_order) {
    if (revisit >= 0) history_position = revisit;
    else {
      // A fresh choice after going back starts a new branch of native preset history.
      history.splice(history_position + 1, Infinity, index);
      if (history.length > 65) history.shift();
      history_position = history.length - 1;
    }
  }
  precompile_next_preset();
  //if (!show_preset) {
  //  toast(names[index]);
  //}
}

async function select_preset(index, revisit = -1, fade_seconds = 0) {
  queued_fade = false;
  const request = loading_request = ++selection_request;
  cursor = index;
  try {
    await load_preset(index, request, revisit, fade_seconds);
  } catch (error) {
    if (request !== selection_request) return;
    // Only a failure of the sentinel itself (or activation) should reach here.
    report_failed_preset(index, error);
  } finally {
    if (loading_request === request) loading_request = 0;
  }
}

function weighted_slot(pool) {
  const total = pool.reduce((sum, index) => sum + preset_ratings[index], 0);
  // Native MilkDrop draws uniformly when the eligible ratings have negligible mass.
  if (total < 0.1) return Math.floor(Math.random() * pool.length);
  let ticket = Math.random() * total;
  for (let slot = 0; slot < pool.length; ++slot) {
    ticket -= preset_ratings[pool[slot]];
    if (ticket < 0) return slot;
  }
  // Floating-point rounding at the upper boundary must still select a positive weight.
  return pool.findLastIndex(index => preset_ratings[index] > 0);
}

async function select_random(startup = false, fade_seconds = 0, preferred = -1, linked_index = -1) {
  const request = loading_request = ++selection_request;
  // Reserve the weighted random choice during lookahead, not at the cut.
  if (!startup && preferred < 0) preferred = predicted_preset?.index ?? -1;
  // Draw without replacement if even the fallback cannot be activated.
  // Ordinary preset failures activate the sentinel and end this selection.
  const pool = [];
  for (const [i, name] of names.entries()) {
    if (startup && dropped_files.size < names.length && dropped_files.has(i)) continue;
    if (i !== active && !(startup && i !== preferred && name === 'Geiss - Thumb Drum')) pool.push(i);
  }
  let last_error;
  while (pool.length && request === selection_request) {
    // Try the remembered preset first, then use the usual weighted draw. Both
    // paths remove their pick from the pool so a failed restore is never retried.
    const preferred_slot = preferred >= 0 ? pool.indexOf(preferred) : -1;
    const slot = preferred_slot >= 0 ? preferred_slot : weighted_slot(pool);
    preferred = -1;
    const index = pool[slot];
    pool[slot] = pool[pool.length - 1];
    pool.pop();
    try {
      await load_preset(index, request, -1, fade_seconds, index === linked_index);
      if (loading_request === request) loading_request = 0;
      return;
    } catch (error) {
      if (request !== selection_request) return;
      browser.mark_failed(index, true);
      if (index === linked_index) share_notice('ERROR: Could not load linked preset: ' + preset_files[index], 10);
      last_error = error;
      console.warn(preset_files[index], error);
    }
  }
  if (loading_request === request) loading_request = 0;
  if (request !== selection_request) return;
  const message = 'Could not load a random preset. Check the presets/ folder. ' + last_error;
  if (startup) throw new Error(filter_preset_name(message));
  toast(message, 6);
}

function navigate(direction, fade_seconds = 0) {
  // Finish the visible wipe before starting another; Space can queue one advance.
  if (fade_seconds && fading_from) {
    queued_fade = true;
    return;
  }
  queued_fade = false;
  if (!random_order) {
    void select_preset(browser.adjacent(cursor, direction), -1, fade_seconds);
    return;
  }
  if (names.length === 1 && active === 0) return;
  const revisit = history_position + direction;
  if (revisit >= 0 && revisit < history.length) void select_preset(history[revisit], revisit, fade_seconds);
  else if (direction > 0) void select_random(false, fade_seconds);
}

function toggle_preset_lock() {
  preset_locked = !preset_locked;
  // Cancel a timer-triggered load still compiling when K was pressed.
  // A manual load has its own request ID and should finish normally.
  if (preset_locked && loading_request && loading_request === timed_request) {
    ++selection_request;
    loading_request = 0;
    cursor = active;
  }
  context.Toast(preset_locked ? 'Preset locked' : 'Preset unlocked', 22029);
}

function install_touch_controls(canvas, is_phone) {
  const kHoldMs = 250;
  const kTapSlop = 12; // CSS pixels, independent of the internal texture size.
  const kDoubleTapMs = 250;
  const kDoubleTapDistance = 32; // Allow modest finger placement differences between taps.
  let press, pending_tap;
  canvas.style.touchAction = 'manipulation'; // Keep pinch zoom, disable native double-tap zoom.

  function finish_pending_tap(cut) {
    if (!pending_tap) return;
    clearTimeout(pending_tap.timer);
    pending_tap = null;
    if (!cut || !available()) return;
    if (is_phone && preset_locked) {
      context.Toast('preset is locked; long press to unlock', 22029, 3);
      return;
    }
    navigate(1, 0);
  }

  function cancel() {
    if (press) clearTimeout(press.timer);
    press = null;
  }
  function available() {
    return !stopped && !show_help && !browser.open && !context.playlist.browser_open;
  }
  function moved(e) {
    return Math.hypot(e.clientX - press.x, e.clientY - press.y) > kTapSlop;
  }

  // Watch the second finger even if it lands outside the canvas during a pinch.
  window.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    if (press) {
      finish_pending_tap(false);
      cancel();
      return;
    }
    if (!e.isPrimary || e.target !== canvas || !available()) {
      finish_pending_tap(false);
      return;
    }
    const second = !!pending_tap && e.timeStamp - pending_tap.time <= kDoubleTapMs &&
      Math.hypot(e.clientX - pending_tap.x, e.clientY - pending_tap.y) <= kDoubleTapDistance;
    finish_pending_tap(!second);
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, second };
    press.timer = setTimeout(() => {
      cancel(); // Consume the hold so lifting the finger cannot also advance.
      if (available()) toggle_preset_lock();
    }, kHoldMs);
  }, true);
  canvas.addEventListener('pointermove', e => {
    if (press?.id === e.pointerId && moved(e)) cancel();
  });
  canvas.addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId) return;
    const tap = !moved(e) && available();
    const second = press.second;
    cancel();
    if (!tap) return;
    if (second) {
      if (context.playlist.playing_mp3s) void context.playlist.next_track();
      return;
    }
    // Defer the cut until a second tap can no longer claim the gesture.
    pending_tap = { x: e.clientX, y: e.clientY, time: e.timeStamp,
      timer: setTimeout(() => finish_pending_tap(true), kDoubleTapMs) };
  });
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('lostpointercapture', cancel);
  canvas.addEventListener('contextmenu', e => {
    if (press || e.pointerType === 'touch') e.preventDefault();
  });
  window.addEventListener('blur', () => {
    cancel();
    finish_pending_tap(false);
  });
}

function closest_frame_divisor(rate) {
  // Compare the two possible output rates: rounding rate / 30 alone would
  // choose 44 FPS over 22 FPS on a 44 Hz display.
  const n = Math.max(1, Math.floor(rate / kTargetFps));
  return Math.abs(rate / n - kTargetFps) <= Math.abs(rate / (n + 1) - kTargetFps) ? n : n + 1;
}

export async function start(framework) {
  context = framework;
  renderer = await create_renderer(context.canvas);
  browser = create_preset_browser(names, preset_files, select_preset, context.on_browser_change,
    preset_ratings, index => dropped_files.has(index));
  function stop(message) {
    if (stopped) return;
    stopped = true;
    ShowError(filter_preset_name(message));
  }
  renderer.device.lost.then((info) => stop('WebGPU device lost: ' + info.message));
  renderer.device.addEventListener('uncapturederror', (e) => stop('WebGPU: ' + e.error.message));
  // Drops can arrive before the renderer starts. Use their real ratings
  // before choosing the first preset, including any newer overlapping drop.
  while (true) {
    const pending = pending_drop_ratings;
    await pending;
    if (pending === pending_drop_ratings) break;
  }
  if (pending_drop < 0) {
    let preferred = -1;
    try {
      const saved = localStorage.getItem(kLastPresetKey);
      if (saved) preferred = preset_files.findIndex(path => path.split('/').pop() === saved);
    } catch {
      // Fall back to random startup when storage is unavailable.
    }
    const linked_name = startup_params.get('preset');
    // Only resolve names against the installed catalog; URL text never becomes a fetch path.
    const linked_index = linked_name ? preset_files.indexOf(linked_name) : -1;
    if (linked_name && linked_index < 0) share_notice('ERROR: Linked preset not found: ' + linked_name, 10);
    await select_random(true, 0, linked_index >= 0 ? linked_index : preferred, linked_index);
  }
  while (pending_drop >= 0) {
    const index = pending_drop;
    pending_drop = -1;
    await select_preset(index);
    // A bad file dropped at startup must not leave the render loop without a preset.
    if (!state && pending_drop < 0) await select_random(true);
  }
  const is_phone = navigator.userAgentData?.mobile ?? /iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent);
  install_touch_controls(context.canvas, is_phone);
  // Touch input is also common on tablets and laptops. Reserve the startup hint for phones.
  if (is_phone) {
    context.Toast('Tap for next preset.\n' +
      'Double-tap for next song.\n' +
      'Long press to lock/unlock preset.', 22033, 5);
  }
  const touch_first = window.matchMedia('(pointer: coarse), (hover: none)');
  window.addEventListener('pointermove', e => {
    // Touch browsers can synthesize mouse events after taps.
    if (touch_first.matches || e.pointerType !== 'mouse') return;
    // Reuse the ID so continued movement refreshes one hint.
    if (frozen_at == null) {
      context.Toast('press H for help', 22026, 1.5);
    } else {
      context.Toast('press H for help; SHIFT+F to unfreeze animation', 22026, 2.6);
    }
  });
  started_at = previous = performance.now();
  let sample_start, callback_count = 0;
  function tick(now) {
    if (stopped) return;
    // Keep measuring browser callbacks even on frames the cap skips.
    requestAnimationFrame(tick);
    if (sample_start === undefined || now - sample_start > 1000) {
      sample_start = now;
      callback_count = 0;
      callback_fps = 0;
      frame_divisor = 1;
      callbacks_since_render = 0;
    } else {
      ++callback_count;
      if (now - sample_start >= 250) {
        callback_fps = callback_count * 1000 / (now - sample_start);
        frame_divisor = closest_frame_divisor(callback_fps);
        sample_start = now;
        callback_count = 0;
      }
    }

    // Count every callback above, including those on which we skip drawing.
    ++callbacks_since_render;
    if (limit_fps && callbacks_since_render < frame_divisor) return;
    callbacks_since_render = 0;
    try {
      render(now);
    } catch (error) {
      stop(String(error));
    }
  }
  requestAnimationFrame(tick);
}

export function render(now) {
  if (frozen_at !== null) return;
  renderer.resize();
  if (pending_title !== undefined || !context.playlist.playing_mp3s) {
    renderer.launch_title(context.playlist.playing_mp3s ? pending_title : '');
    pending_title = undefined;
  }
  const { canvas, playlist } = context;
  const dt = frame ? Math.min(0.1, Math.max(0.001, (now - previous) / 1000)) : 1 / 60;
  const ax = Math.min(1, canvas.width / canvas.height),
    ay = Math.min(1, canvas.height / canvas.width);
  const source = playlist.audio;
  const waves = source?.getFrame({ waveScale: kAudioInputGain, wantSpec: false })?.waves;
  // Preset levels use the mono mix. DrawWave and custom waves use the same
  // capture frame's left and right channels, with independent alignment.
  const levels = audio.update(waves?.[2], dt, frame);
  const fade = fading_from;
  const elapsed = frame ? Math.max(0, (now - previous) / 1000) : 0;
  // Unlimited keeps the previous 60 FPS mesh-performance target. A stable
  // budget lets the detector recognize when vertex equations slow down rAF.
  if (!fade) state.consider_mesh(elapsed * 1000, limit_fps ? kTargetFps : 60);
  const inputs = {
    ...levels,
    time: (now - started_at) / 1000,
    frame,
    fps: 1 / dt,
    progress: 0,
    pixelsx: canvas.width,
    pixelsy: canvas.height,
    aspectx: 1 / ax,
    aspecty: 1 / ay,
    meshx: state.mesh_x,
    meshy: state.mesh_y,
  };
  // The audio simulation clamps long frames; the preset timer uses elapsed seconds.
  if (!preset_locked) preset_age += elapsed;
  const lifetime = program.shader_frame.duration;
  inputs.progress = Math.min(1, preset_age / lifetime);
  let old_inputs, old_values;
  if (fade) {
    old_inputs = {
      ...inputs,
      meshx: fade.state.mesh_x,
      meshy: fade.state.mesh_y,
      progress: Math.min(1, (fade.age + fade.elapsed) / fade.program.shader_frame.duration),
    };
    old_values = fade.state.update(old_inputs, ax, ay);
  }
  const values = state.update(inputs, ax, ay, !fade && state.mesh_step === 1);
  // Both live presets must see the same aligned PCM. Updating alignment twice
  // would advance its history twice for a single audio frame.
  if (needs_audio(state, values, levels) || (fade && needs_audio(fade.state, old_values, levels))) {
    const spectrum = wave => wave.settings.spectrum;
    custom_audio.update(waves, state.waves.some(spectrum) || !!fade?.state.waves.some(spectrum), audio);
  } else custom_audio.reset();
  if (fade) {
    const opacity = fade.pattern(fade.elapsed / fade.duration);
    blend_warp_meshes(state.mesh, fade.state.mesh, opacity);
    draw_preset(fade.state, fade.program, old_values, old_inputs, ax, ay, {outgoing:true});
    draw_preset(state, program, values, inputs, ax, ay, {opacity, old_program:fade.program});
    fade.elapsed += elapsed;
    if (fade.elapsed >= fade.duration) {
      fading_from = null;
      renderer.release_blend();
      if (queued_fade) navigate(1, kUserFadeSeconds);
    }
  } else {
    draw_preset(state, program, values, inputs, ax, ay, null);
    if (!preset_locked && !loading_request && preset_age >= next_auto_age) {
      // Keep advancing on the normal schedule, including from a failed sentinel.
      next_auto_age = preset_age + lifetime;
      navigate(1, kAutoFadeSeconds);
      timed_request = loading_request;
    }
  }
  previous = now;
  ++frame;
  // Measure frames actually drawn. The clamped simulation delta hides stalls.
  if (frame === 1) fps_sample_start = now;
  else if (now - fps_sample_start >= 500) {
    display_fps = (frame - 1 - fps_sample_frame) * 1000 / (now - fps_sample_start);
    fps_sample_frame = frame - 1;
    fps_sample_start = now;
  }

  if (frame == 1 && g_is_safari) {
    context.Toast(`${g_yellow_text}PLEASE NOTE: Safari browser is not recommended,\nas preset switching is very slow.${g_end_color}\nPlease try Google Chrome instead.`, 22913, 90.0);
  }
}

function needs_audio(state, values, levels) {
  const mode = builtin_wave_mode(values);
  return state.waves.length || mode === 3 || mode === 7 ||
    builtin_wave_alpha(values, state.preset, renderer.width, levels) >= .004;
}

function draw_preset(state, program, values, inputs, ax, ay, blend) {
  const mode = builtin_wave_mode(values);
  let alpha = builtin_wave_alpha(values, state.preset, renderer.width, inputs);
  const [left, right] = custom_audio.channels;
  if (mode === 3) {
    alpha = builtin_wave_alpha(
      values,
      state.preset,
      renderer.width,
      inputs,
      audio.raw_treble(left.wave),
    );
  }
  let vertices = null;
  if (alpha >= 0.004) {
    if (mode === 0) {
      vertices = circular_wave.update(right.wave, state.preset, values, ax, ay, inputs.time);
    } else if (mode === 1) {
      vertices = spiral_wave.update(
        left.wave,
        right.wave,
        state.preset,
        values,
        ax,
        ay,
        inputs.time,
      );
    } else if (mode === 2 || mode === 3)
      vertices = spiro_wave.update(left.wave, right.wave, state.preset, values, ax, ay);
    else if (mode === 4) {
      vertices = script_wave.update(left.wave, right.wave, state.preset, values, renderer.width);
    } else if (mode === 5) {
      vertices = complex_wave.update(
        left.wave,
        right.wave,
        state.preset,
        values,
        ax,
        ay,
        inputs.time,
      );
    } else if (mode === 6 || mode === 7) {
      vertices = line_wave.update(left.wave, right.wave, state.preset, values, renderer.width);
    } else throw new Error('Unsupported visible built-in waveform mode ' + mode);
  }
  feedback_geometry.clear();
  for (const shape of state.shapes)
    shape.evaluate(inputs, values, (v) =>
      feedback_geometry.append(v, renderer.width, renderer.height),
    );
  // DrawCustomShapes, DrawCustomWaves, then DrawWave: the order affects blending.
  for (const custom of state.waves) {
    const field = custom.settings.spectrum ? 'spectrum' : 'wave';
    custom.update(inputs, values, left[field], right[field], state.preset.wave_scale);
    custom.append(feedback_geometry, renderer.width, renderer.height);
  }
  renderer.draw(
    values,
    state.mesh,
    vertices,
    program,
    feedback_geometry,
    inputs.time,
    alpha,
    inputs,
    blend,
  );
}

export function get_hud_text() {
  const lines = [];
  if (show_preset && active >= 0) {
    const name = escape_hud_text(filter_preset_name(names[active]));
    lines.push(state?.preset.failed ? g_red_text + name + g_end_color : name);
  }
  if (show_rating && state && active >= 0) lines.push('Rating: ' + preset_ratings[active]);
  if (show_help) {
    if (lines.length > 0) lines.push('');
    lines.push(kHelp);
  }
  if (show_debug && renderer?.width) {
    if (lines.length > 0) lines.push('');
    lines.push(
      `Texture: ${renderer.width}×${renderer.height}`,
      `Window:  ${context.canvas.width}×${context.canvas.height}`,
      `Mesh:    ${state ? state.mesh_x + 'x' + state.mesh_y : '…'}`,
      `FPS:     ${display_fps ? display_fps.toFixed(2) : '…'} (${limit_fps ? `target 30, 1/${frame_divisor}` : 'unlimited'}, rAF ${callback_fps ? callback_fps.toFixed(1) : '…'})`,
      'Version: ' + g_version,
    );
  }
  return lines.join('\n');
}

export function is_browser_open() {
  return !!browser?.open;
}

export function is_help_open() {
  return show_help;
}

function share_notice(message, duration = 4) {
  // Successful loads clear the compiler toast; keep link feedback independent.
  context.Toast(escape_hud_text(filter_preset_name(message)), 22035, duration);
}

async function copy_preset_link() {
  if (dropped_files.has(active)) {
    share_notice('Send the .milk file to share this imported preset.');
    return;
  }
  const url = new URL('https://www.geisswerks.com/milkdrop2web/');
  url.searchParams.set('start_locked', '0');
  url.searchParams.set('preset', preset_files[active]);
  try {
    await navigator.clipboard.writeText(url.href);
    share_notice('Preset link copied to clipboard.');
  } catch {
    share_notice('Could not copy preset link to clipboard.');
  }
}

async function copy_preset_name() {
  const filename = preset_files[active].split('/').pop();
  try {
    await navigator.clipboard.writeText(filename);
    let text = `preset name copied to clipboard`;
    if (!show_preset) {
      text += `:\n${escape_hud_text(filter_preset_name(filename))}`;
    }    
    context.Toast(text, 22030);
  } catch {
    context.Toast('Could not copy preset name to clipboard.', 22030);
  }
}

function adjust_rating(delta) {
  if (active < 0 || !state) return;
  const old_rating = preset_ratings[active];
  const rating = Math.max(0, Math.min(5, Math.round((old_rating + delta) * 1000000) / 1000000));
  let saved = true;
  if (rating !== old_rating) {
    saved = set_custom_rating(preset_files[active], rating);
    const filename = preset_files[active].split('/').pop();
    for (let i = 0; i < preset_files.length; ++i) {
      if (preset_files[i].split('/').pop() !== filename) continue;
      preset_ratings[i] = rating;
      browser.refresh_rating(i);
    }
    // Re-draw the speculative weighted choice, but do not disturb an active load.
    if (random_order && !loading_request) precompile_next_preset();
  }
  context.Toast('Preset rating: ' + rating + (saved ? '' : ' (not saved to local storage)'), 22034, 2);
}

export function HandleKeyOverride(e) {
  // A focused preset search field gets native text shortcuts, including Copy.
  if (browser?.key(e)) return true;
  // Preset browser checkboxes are not text editors; rating keys still work
  // after clicking either checkbox. Search input retains native typing.
  const preset_checkbox = browser?.open && e.target?.type === 'checkbox' &&
    e.target?.closest?.('#preset_browser');
  const editing = e.isComposing || e.target?.isContentEditable ||
    (!preset_checkbox && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? ''));
  if (!editing && context && !context.playlist.browser_open) {
    const key = e.key.toLowerCase();
    if (active >= 0 && key === 'c' && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (!e.repeat) void copy_preset_link();
      return true;
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && key === 'e') {
      e.preventDefault();
      if (!e.repeat) {
        try {
          const count = download_custom_ratings();
          context.Toast(count ? 'Downloaded ' + count + ' custom preset ratings' : 'No custom preset ratings to download', 22034, 3);
        } catch (error) { toast(String(error), 5); }
      }
      return true;
    }
    if (active >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey && ['+', '=', '-'].includes(key)) {
      e.preventDefault();
      if (!e.repeat) adjust_rating(key === '-' ? -1 : 1);
      return true;
    }
  }
  // Handle Shift+F before the framework handles F for fullscreen. An open
  // browser still gets first use of the letter for search and filename jumps.
  if (started_at !== undefined && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey &&
      e.key.toLowerCase() === 'f') {
    e.preventDefault();
    if (!e.repeat) {
      const now = performance.now();
      if (frozen_at === null) {
        frozen_at = now;
      } else {
        // Exclude the pause from preset time, transitions and the FPS sample.
        const pause = now - frozen_at;
        started_at += pause;
        previous += pause;
        fps_sample_start += pause;
        callbacks_since_render = 0;
        frozen_at = null;
      }
      context.Toast(frozen_at === null ? 'Image unfrozen' : 'Image frozen', 22032);
    }
    return true;
  }
  // Handle the copy shortcuts before the playlist gets C for play/pause.
  if (active >= 0 && (e.ctrlKey !== e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'c') {
    e.preventDefault();
    if (!e.repeat) void copy_preset_name();
    return true;
  }
  return false;
}

// Let the framework consume its playlist and media keys before preset navigation.
export function HandleKeyNormal(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const key = e.key.toLowerCase();
  if (key === '[') {
    e.preventDefault();
    if (!e.repeat) {
      limit_fps = !limit_fps;
      callbacks_since_render = 0;
      context.Toast(limit_fps ? 'FPS target: 30' : 'FPS limit: unlimited', 22031);
    }
    return true;
  }
  if (['h', 'f4', 'f5', 'f6'].includes(key) || (key === 'escape' && show_help)) {
    e.preventDefault();
    if (!e.repeat) {
      if (key === 'f4') show_preset = !show_preset;
      else if (key === 'f5') show_debug = !show_debug;
      else if (key === 'f6') show_rating = !show_rating;
      else {
        show_help = key === 'h' && !show_help;
        context.on_browser_change?.();
      }
    }
    return true;
  }
  if (key === 'k') {
    e.preventDefault();
    if (!e.repeat) {
      toggle_preset_lock();
    }
    return true;
  }
  if (key === 'l' || key === 'r') {
    if (context.playlist.browser_open) return false;
    e.preventDefault();
    if (!e.repeat) {
      if (key === 'l') browser.show(active);
      else {
        random_order = !random_order;
        ++selection_request;
        queued_fade = false;
        loading_request = 0;
        cursor = active;
        history.length = 0;
        if (active >= 0) history.push(active);
        history_position = history.length - 1;
        precompile_next_preset();
        toast('Preset order: ' + (random_order ? 'random' : 'sequential'));
      }
    }
    return true;
  }
  if (e.key.toLowerCase() === 't' && context.playlist.playing_mp3s) {
    on_track_change(context.playlist.song_info());
    e.preventDefault();
    return true;
  }
  if (!['enter', ' ', 'backspace'].includes(key)) return false;
  e.preventDefault();
  if (!e.repeat) navigate(key === 'backspace' ? -1 : 1, key === ' ' ? kUserFadeSeconds : 0);
  return true;
}

// Modified by Mazko: embeddable host entry points, no independent audio player,
// global input handlers, catalog navigation or autonomous animation loop.
export async function embeddedStart(canvas, audioSource, onFailure) {
  if (renderer) { try { renderer.device.destroy(); } catch {} renderer = null; }
  context={canvas,playlist:{playing_mp3s:true,audio:audioSource},Toast:()=>{}};
  const current=await create_renderer(canvas);
  renderer=current;
  stopped=false;preset_locked=true;limit_fps=false;
  started_at=previous=performance.now();frame=0;
  current.device.lost.then(info=>{if(renderer!==current)return;stopped=true;onFailure('WebGPU device lost: '+info.message);});
  current.device.addEventListener('uncapturederror',event=>{if(renderer!==current)return;stopped=true;onFailure(String(event.error?.message||event.error));});
}
let embeddedRequest=0, embeddedQueue=Promise.resolve();
export function embeddedSelect(text,name) {
  const ticket=++embeddedRequest;
  const task=embeddedQueue.then(async()=>{
    if(ticket!==embeddedRequest) return false;
    if(!renderer||stopped)throw Error('Renderer unavailable');
    if(!/^\s*\[preset\d+\]/im.test(text))throw Error('Invalid MilkDrop preset');
    const preset=parse_preset(text);
    const compiled=await renderer.compile(preset,name,name+'.milk');
    if(ticket!==embeddedRequest)return false;
    const nextState=new PresetState(preset,shared,!compiled.warp);
    fading_from=null;renderer.release_blend();preset_age=0;next_auto_age=Infinity;
    state=nextState;program={...compiled,shader_frame:create_shader_frame()};
    return true;
  });
  embeddedQueue=task.catch(()=>{});
  return task;
}
export function embeddedCancel(){++embeddedRequest;}
export function embeddedRender(now){if(state&&!stopped)render(now);}
export function embeddedTextures(files){add_dropped_textures(files.map(file=>({file})));}
export function embeddedDispose(){stopped=true;renderer?.device.destroy();}
