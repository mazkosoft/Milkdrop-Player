/* MilkDrop 2 Web — persistent custom preset ratings. */
const kStorageKey = 'md2web.customPresetRatings';
const overrides = new Map();
const valid_rating = rating => typeof rating === 'number' && Number.isFinite(rating) && rating >= 0 && rating <= 5;
const filename_key = path => typeof path === 'string' ? path.split('/').pop() : '';
const valid_path = path => typeof path === 'string' && path.length > 0 && !/[\t\r\n\0]/.test(path);
try {
  const stored = JSON.parse(localStorage.getItem(kStorageKey) || '{}');
  // Migrate the previous two namespaces. Imported edits win on collisions.
  const entries = stored.bundled || stored.imported ? [stored.bundled, stored.imported] : [stored];
  for (const group of entries) {
    if (group && typeof group === 'object') {
      for (const [path, rating] of Object.entries(group)) {
        const key = filename_key(path);
        if (valid_path(key) && valid_rating(rating)) overrides.set(key, rating);
      }
    }
  }
} catch { /* Storage can be blocked or corrupt. */ }

export function custom_rating(path) {
  return overrides.get(filename_key(path));
}

export function set_custom_rating(path, rating) {
  const key = filename_key(path);
  if (!valid_path(key) || !valid_rating(rating)) return false;
  overrides.set(key, rating);
  try {
    localStorage.setItem(kStorageKey, JSON.stringify(Object.fromEntries(overrides)));
    return true;
  } catch { return false; }
}

export function download_custom_ratings() {
  const entries = overrides;
  if (!entries.size) return 0;
  const text = [...entries].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([path, rating]) => `${rating}\t${path}\n`).join('');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/tab-separated-values;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'milkdrop_custom_ratings.tsv';
  document.body.appendChild(link);
  try { link.click(); } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return entries.size;
}
