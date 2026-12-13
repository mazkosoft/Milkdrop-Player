/*
 * MilkDrop 2 Web (md2web)
 * Copyright (c) 2026 Ryan Geiss.
 * https://www.geisswerks.com/milkdrop2web/
 *
 * Licensed under the Apache License, Version 2.0. See LICENSE.txt.
 * See NOTICE.txt for project credits and OUTPUTS.txt for permissions
 * covering generated images and video.
 */

// Set to false to use only the existing, in-tab local playlist.
export const kRememberLocalLibrary = true;

const kDatabase = 'md2web-local-music';
const kPosition = 'md2web-local-music-position';
let database;

function open_database() {
  if (!database) {
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open(kDatabase, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('library');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(error => { database = null; throw error; });
  }
  return database;
}

export async function read_library() {
  const db = await open_database();
  return new Promise((resolve, reject) => {
    const request = db.transaction('library').objectStore('library').get('selection');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function write_library(songs, order, shuffle, replace = false) {
  // Store handles and playlist metadata only. Never copy the audio into IndexedDB.
  const tracks = songs.map(song => ({
    id: song.library_id, handle: song.handle, root: song.root, path: song.path,
    tags: song.tags_scanned ? song.tags : null,
  }));
  const db = await open_database();
  // Once the new list is playing, explicitly forget the prior selection.
  // Commit this first so a failed handle write cannot restore the old songs.
  if (replace) {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('library', 'readwrite');
      tx.objectStore('library').delete('selection');
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
    if (!tracks.some(track => track.handle)) return;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction('library', 'readwrite');
    const store = tx.objectStore('library');
    if (tracks.some(track => track.handle)) store.put({tracks, order, shuffle}, 'selection');
    else store.delete('selection'); // A replacement must not resurrect an older library.
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
}

export async function write_library_tags(songs) {
  const updates = new Map(songs.filter(s => s.library_id && s.tags_scanned).map(s => [s.library_id, s.tags]));
  if (!updates.size) return;
  const db = await open_database();
  await new Promise((resolve, reject) => {
    // A scan may finish after shuffle changes or another tab replaces the list.
    // Merge by persistent track ID inside one transaction to preserve both edits.
    const tx = db.transaction('library', 'readwrite');
    const store = tx.objectStore('library');
    const request = store.get('selection');
    request.onsuccess = () => {
      const saved = request.result;
      if (!saved) return;
      let changed = false;
      for (const track of saved.tracks) {
        if (!updates.has(track.id)) continue;
        track.tags = updates.get(track.id);
        changed = true;
      }
      if (changed) store.put(saved, 'selection');
    };
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
}

export function clear_position() {
  try { localStorage.removeItem(kPosition); }
  catch { /* Playback still works if storage is blocked. */ }
}

export function read_position() {
  try { return JSON.parse(localStorage.getItem(kPosition)); }
  catch { return null; }
}

export function write_position(id, time, paused) {
  if (!id || !Number.isFinite(time)) return;
  try { localStorage.setItem(kPosition, JSON.stringify({id, time, paused})); }
  catch { /* Storage may be blocked while playback remains available. */ }
}

export async function walk_music_handle(handle, entries, path = handle.name, root = handle) {
  if (handle.kind === 'file') {
    const file = await handle.getFile();
    entries.push({file, path, handle, root});
  } else {
    for await (const child of handle.values()) {
      await walk_music_handle(child, entries, path + '/' + child.name, root);
    }
  }
}
