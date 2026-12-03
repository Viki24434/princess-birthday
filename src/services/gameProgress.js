import { GAME_LEVELS, TOTAL_GAME_LEVELS, canPlayLevel } from "../game/levels/catalog.js";

export const GAME_PROGRESS_KEY = "princess-birthday-game-progress-v1";

export function normalizeGameProgress(value) {
  if (value?.version !== 1 || !Array.isArray(value.completed)) return [];
  // Progres harus berurutan. Data rusak seperti [3] tidak membuka level sebelumnya.
  const completed = [];
  for (let level = 1; level <= TOTAL_GAME_LEVELS; level++) {
    if (!value.completed.includes(level)) break;
    completed.push(level);
  }
  return completed;
}

function parseProgress(value) {
  try {
    const record = JSON.parse(value);
    return {
      completed: normalizeGameProgress(record),
      secretFound: record?.version === 1 && Array.isArray(record.completed) && record.secretFound === true
    };
  } catch { return { completed: [], secretFound: false }; }
}

function browserStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function createGameProgressStore(options = {}) {
  const storage = Object.hasOwn(options, "storage") ? options.storage : browserStorage();
  const eventTarget = Object.hasOwn(options, "eventTarget") ? options.eventTarget : globalThis.window;
  const catalog = options.catalog || GAME_LEVELS;
  const listeners = new Set();
  let snapshot = { completed: [], secretFound: false, canPersist: Boolean(storage) };

  function read() {
    if (!storage) return { completed: [], secretFound: false, canPersist: false };
    try { return { ...parseProgress(storage.getItem(GAME_PROGRESS_KEY)), canPersist: true }; }
    catch { return { completed: [], secretFound: false, canPersist: false }; }
  }

  function publish(record, canPersist) {
    if (snapshot.canPersist === canPersist && snapshot.secretFound === record.secretFound
      && snapshot.completed.join(",") === record.completed.join(",")) return;
    snapshot = { ...record, canPersist };
    for (const listener of listeners) listener();
  }

  function merge(left, right) {
    return {
      completed: normalizeGameProgress({ version: 1, completed: [...left.completed, ...right.completed] }),
      secretFound: left.secretFound || right.secretFound
    };
  }

  function needsRepair(record, saved) {
    return record.completed.length > saved.completed.length || (record.secretFound && !saved.secretFound);
  }

  function persist(record, canRead) {
    if (!storage) return false;
    try {
      storage.setItem(GAME_PROGRESS_KEY, JSON.stringify({ version: 1, completed: record.completed, secretFound: record.secretFound }));
      return canRead;
    } catch { return false; }
  }

  function sync() {
    const latest = read();
    const record = merge(snapshot, latest);
    let canPersist = latest.canPersist;
    if (needsRepair(record, latest)) canPersist = persist(record, latest.canPersist);
    publish(record, canPersist);
  }

  function handleStorage(event) {
    if (event.key !== GAME_PROGRESS_KEY && event.key !== null) return;
    if (event.storageArea && event.storageArea !== storage) return;
    if (event.key === null || event.newValue === null) {
      publish({ completed: [], secretFound: false }, Boolean(storage));
      return;
    }
    const incoming = parseProgress(event.newValue);
    const record = merge(snapshot, incoming);
    let canPersist = Boolean(storage);
    // Main ulang dan tab versi lama tidak boleh menghapus kemenangan atau penemuan hati emas.
    if (needsRepair(record, incoming)) canPersist = persist(record, Boolean(storage));
    publish(record, canPersist);
  }

  snapshot = read();
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      const first = listeners.size === 0;
      listeners.add(listener);
      if (first) {
        eventTarget?.addEventListener("storage", handleStorage);
        sync();
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) eventTarget?.removeEventListener("storage", handleStorage);
      };
    },
    completeLevel(level) {
      const latest = read();
      const record = merge(snapshot, latest);
      if (!canPlayLevel(record.completed, level, catalog)) return false;
      record.completed = normalizeGameProgress({ version: 1, completed: [...record.completed, level] });
      publish(record, persist(record, latest.canPersist));
      return true;
    },
    discoverSecret() {
      const latest = read();
      const record = { ...merge(snapshot, latest), secretFound: true };
      publish(record, persist(record, latest.canPersist));
      return true;
    },
    canPlay(level) { return canPlayLevel(snapshot.completed, level, catalog); }
  };
}

let sessionStore;
export function getGameProgressStore() {
  // Tetap menyimpan progres selama aplikasi terbuka jika localStorage diblokir.
  sessionStore ||= createGameProgressStore();
  return sessionStore;
}
