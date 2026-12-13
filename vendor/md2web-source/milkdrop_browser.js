/*
 * MilkDrop 2 Web (md2web)
 * Copyright (c) 2026 Ryan Geiss.
 * https://www.geisswerks.com/milkdrop2web/
 *
 * Licensed under the Apache License, Version 2.0. See LICENSE.txt.
 * See NOTICE.txt for project credits and OUTPUTS.txt for permissions
 * covering generated images and video.
 */

import { filter_preset_name } from './milkdrop_profanity.js';

// MilkDrop 2.25c compares the entire filename, including ".milk". Its LC2UC
// table folds ASCII case and gives a space weight 255, after ordinary punctuation.
export function preset_order(files) {
  const keys = files.map(file => file.split('/').pop().replace(/[A-Z ]/g,
    c => c === ' ' ? '\u00ff' : c.toLowerCase()));
  return files.map((_, i) => i).sort((a, b) =>
    keys[a] < keys[b] ? -1 : keys[a] > keys[b] ? 1 : 0);
}

// Flat, alphabetical preset list. Match the playlist panel's colors and row spacing.
export function create_preset_browser(names, files, choose, on_browser_change, ratings, is_imported) {
  const panel = document.createElement('div');
  panel.id = 'preset_browser';
  panel.style.cssText = `position:fixed;left:16px;top:12vh;height:87vh;
    width:calc(100vw - 32px);max-width:620px;box-sizing:border-box;padding:12px;
    background:rgba(10,14,22,.96);border:1px solid #526078;border-radius:6px;
    box-shadow:0 8px 32px #0008;color:#dce3ee;font:14px/20px monospace;
    text-align:left;z-index:2147483647;display:none;flex-direction:column;user-select:none`;
  const heading = document.createElement('div');
  heading.textContent = 'MilkDrop presets';
  const label = document.createElement('label');
  label.style.cssText = 'float:right;cursor:pointer';
  const show_ratings = document.createElement('input');
  show_ratings.type = 'checkbox';
  label.append(show_ratings, ' show ratings');
  const sort_label = document.createElement('label');
  sort_label.style.cssText = 'float:right;cursor:pointer;margin-right:12px';
  const sort_by_rating = document.createElement('input');
  sort_by_rating.type = 'checkbox';
  sort_label.append(sort_by_rating, ' sort by rating');
  heading.append(label, sort_label);
  const search = document.createElement('input');
  search.type = 'text';
  search.placeholder = 'Search presets by filename';
  search.setAttribute('aria-label', search.placeholder);
  search.autocomplete = 'off';
  search.spellcheck = false;
  search.hidden = true;
  search.style.cssText = 'margin-top:8px;padding:4px 8px;background:#101622;color:#fff;border:1px solid #526078;font:inherit';
  const list = document.createElement('div');
  list.style.cssText = 'flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;overflow-anchor:none;margin:8px 0';
  const footer = document.createElement('div');
  footer.style.cssText = 'color:#8995a8;line-height:18px;flex-shrink:0';
  panel.append(heading, search, list, footer);
  document.body.appendChild(panel);

  const failed = new Set();
  const rows = new Map();
  let selected = -1, active = -1, open = false;
  // Keep history, ratings and errors keyed by file ID even when a drop inserts
  // a row in the middle of the visible list.
  let alphabetical = preset_order(files);
  let order = alphabetical;
  let matches = null;
  let saved_selection, saved_scroll;
  let wide = false;
  // Remember only the last result confirmed with Enter, independently of the highlight.
  let picked = -1;
  function sorted_order() {
    if (alphabetical.length !== files.length) alphabetical = preset_order(files);
    // Stable sort preserves the existing alphabetical order for equal ratings.
    return sort_by_rating.checked
      ? [...alphabetical].sort((a, b) => ratings[b] - ratings[a])
      : alphabetical;
  }
  function reorder_rows() {
    order = sorted_order();
    const fragment = document.createDocumentFragment();
    for (const index of order) fragment.append(rows.get(index));
    list.append(fragment);
    if (matches) {
      const matching = new Set(matches);
      matches = order.filter(index => matching.has(index));
    }
  }
  function resort_visible() {
    if (!open || rows.size !== files.length) return;
    reorder_rows();
    highlight((matches ?? order).indexOf(selected));
  }
  // Rating changes can move a preset hundreds of rows. Keep the viewport and
  // highlight at their previous positions, rather than following that preset.
  function resort_at_position() {
    if (!open || rows.size !== files.length) return;
    const position = (matches ?? order).indexOf(selected);
    const scroll = list.scrollTop;
    reorder_rows();
    highlight(position, null);
    list.scrollTop = scroll;
  }
  function paint(index) {
    const row = rows.get(index);
    if (!row) return;
    row.style.background = index === selected ? '#245bb3' : '';
    if (failed.has(index)) row.style.color = '#ff8080';
    else if (index === active) row.style.color = '#89e5ae';
    else row.style.color = is_imported(index) ? '#FFFF00' : '';
    // Keep the prefix separate from the name used by sorting and keyboard jumps.
    row.firstChild.textContent = ratings[index] + ' ';
    row.firstChild.hidden = !show_ratings.checked;
    row.lastChild.textContent = (index === active ? '▶ ' : '\u00a0\u00a0') + filter_preset_name(names[index]);
  }
  function highlight(position, block = matches ? 'center' : 'nearest') {
    const previous = selected;
    const visible = matches ?? order;
    position = Math.max(0, Math.min(visible.length - 1, position));
    selected = visible[position] ?? -1;
    paint(previous);
    paint(selected);
    const count = visible.length;
    const i = count ? position + 1 : 0;
    const percent = count ? Math.round(100 * i / count) + '%' : '0%';
    footer.textContent = matches
      ? (count ? `match ${i} of ${count}` : 'No matching presets') + ' · ↑↓ · PgUp/PgDn · Enter loads · Esc returns to list'
      : `preset ${i} of ${count} · ${percent} · ↑↓ · PgUp/PgDn · A-Z/0-9 jump · . jump to current · / search · Enter · Esc closes`;
    footer.textContent += wide ? ' · [ narrower view' : ' · ] wider view';
    if (block !== null) rows.get(selected)?.scrollIntoView({ block });
  }
  function filter_rows() {
    const query = search.value.toLowerCase();
    matches = [];
    for (const index of order) {
      const match = files[index].split('/').pop().toLowerCase().includes(query);
      rows.get(index).hidden = !match;
      if (match) matches.push(index);
    }
    highlight(0);
  }
  function start_search() {
    picked = -1;
    saved_selection = selected;
    saved_scroll = list.scrollTop;
    search.hidden = false;
    search.value = '';
    filter_rows();
    search.focus();
  }
  function end_search(jump_to_pick = false) {
    search.blur();
    search.hidden = true;
    matches = null;
    for (const row of rows.values()) row.hidden = false;
    if (jump_to_pick && picked >= 0) {
      highlight(order.indexOf(picked), 'center');
    } else {
      highlight(order.indexOf(saved_selection));
      list.scrollTop = saved_scroll;
    }
  }
  search.addEventListener('input', filter_rows);
  function append_missing_rows() {
    for (let i = rows.size; i < files.length; i++) {
      const row = document.createElement('div');
      row.style.cssText = 'height:20px;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      row.dataset.index = i;
      row.title = filter_preset_name(files[i]);
      const rating = document.createElement('span');
      rating.style.opacity = '0.7';
      row.append(rating, document.createTextNode(''));
      rows.set(i, row);
      paint(i);

    }
    reorder_rows();
  }
  sort_by_rating.addEventListener('change', resort_visible);
  show_ratings.addEventListener('change', () => {
    for (const index of rows.keys()) paint(index);
  });
  function close() {
    open = false;
    panel.style.display = 'none';
    on_browser_change?.();
  }
  // Let native scrolling and touch handle the list. Delegate clicks so each
  // filename only needs a text row, not an event handler of its own.
  panel.addEventListener('click', event => {
    event.stopPropagation();
    const row = event.target.closest('[data-index]');
    if (row?.parentElement === list) {
      highlight((matches ?? order).indexOf(Number(row.dataset.index)));
    }
  });
  panel.addEventListener('dblclick', event => {
    const row = event.target.closest('[data-index]');
    if (row?.parentElement === list) choose(Number(row.dataset.index));
  });
  return {
    adjacent(index, direction) {
      // Use the full list even during search, and include rating edits made while closed.
      const sequence = sorted_order();
      const position = sequence.indexOf(index);
      return sequence[(position + direction + sequence.length) % sequence.length];
    },
    get open() { return open; },
    show(index) {
      const previous = active;
      active = index;
      open = true;
      panel.style.display = 'flex';
      on_browser_change?.();
      if (rows.size < files.length) append_missing_rows();
      else reorder_rows();
      paint(previous);
      highlight((matches ?? order).indexOf(active));
    },
    reset_library() {
      list.replaceChildren();
      rows.clear();
      failed.clear();
      alphabetical = order = [];
      active = selected = -1;
      search.blur();
      search.hidden = true;
      search.value = '';
      matches = null;
      list.scrollTop = 0;
    },
    dropped(index) {
      if (!open) return;
      if (rows.size < files.length) append_missing_rows();
      if (matches) {
        filter_rows();
        // A drop explicitly selects its file, even if the current query hides it.
        if (!matches.includes(index)) end_search();
      }
      highlight((matches ?? order).indexOf(index));
    },
    loaded(index) {
      const previous = active;
      active = index;
      failed.delete(index);
      // The user may have moved the highlight while the shader compiled.
      paint(previous);
      paint(active);
      if (sort_by_rating.checked) resort_at_position();
    },
    refresh_rating(index) {
      paint(index);
      if (sort_by_rating.checked) resort_at_position();
    },
    refresh_ratings(indices) {
      for (const index of indices) paint(index);
      if (sort_by_rating.checked) resort_at_position();
    },
    mark_failed(index, value) {
      if (value) failed.add(index);
      else failed.delete(index);
      paint(index);
    },
    key(e) {
      if (!open) return false;
      if ((e.key === '[' || e.key === ']') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing) {
        e.preventDefault();
        if (!e.repeat) {
          wide = !wide;
          panel.style.maxWidth = wide ? 'none' : '620px';
          highlight((matches ?? order).indexOf(selected));
        }
        return true;
      }
      // Let the native input edit, paste and compose text without triggering
      // player shortcuts. Only result navigation and Escape consume the event.
      if (matches && (e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
          !['Escape','Enter','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key))) return true;
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      if ((e.target === show_ratings || e.target === sort_by_rating) && e.key === ' ') {
        // Let the checkbox handle Space without loading the highlighted preset.
        return true;
      }
      const page = Math.max(1, Math.floor(list.clientHeight / 20));
      const position = (matches ?? order).indexOf(selected);
      switch (e.key) {
        case '/': if (!e.repeat) start_search(); break;
        case 'Escape':
          if (!e.repeat) {
            if (matches) end_search(true);
            else close();
          }
          break;
        case ' ':
        case 'Enter':
          if (!e.repeat && selected >= 0) {
            if (matches) picked = selected;
            choose(selected);
          }
          break;
        case 'ArrowUp': highlight(position - 1); break;
        case 'ArrowDown': highlight(position + 1); break;
        case 'PageUp': highlight(position - page); break;
        case 'PageDown': highlight(position + page); break;
        case '.':
          if (active >= 0 && !e.repeat) highlight((matches ?? order).indexOf(active), 'center');
          break;
        case 'Home': highlight(0); break;
        case 'End': highlight((matches ?? order).length - 1); break;
        default: {
          if (!/^[a-z0-9]$/i.test(e.key)) return false;
          // Each keystroke starts over, including a repeated letter.
          const first = (matches ?? order).findIndex(index => names[index][0]?.toLowerCase() === e.key.toLowerCase());
          if (first >= 0) highlight(first, 'center');
        }
      }
      e.preventDefault();
      return true;
    },
  };
}
