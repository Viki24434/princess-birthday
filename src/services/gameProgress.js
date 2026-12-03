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
  try { return normalizeGameProgress(JSON.parse(value)); } catch { return []; }
}

function browserStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function createGameProgressStore(options = {}) {
  const storage = Object.hasOwn(options, "storage") ? options.storage : browserStorage();
  const eventTarget = Object.hasOwn(options, "eventTarget") ? options.eventTarget : globalThis.window;
  const catalog = options.catalog || GAME_LEVELS;
  const listeners = new Set();
  let snapshot = { completed: [], canPersist: Boolean(storage) };

  function read() {
    if (!storage) return { completed: [], canPersist: false };
    try { return { completed: parseProgress(storage.getItem(GAME_PROGRESS_KEY)), canPersist: true }; }
    catch { return { completed: [], canPersist: false }; }
  }

  function publish(completed, canPersist) {
    if (snapshot.canPersist === canPersist && snapshot.completed.join(",") === completed.join(",")) return;
    snapshot = { completed, canPersist };
    for (const listener of listeners) listener();
  }

  function merge(left, right) {
    return normalizeGameProgress({ version: 1, completed: [...left, ...right] });
  }

  function sync() {
    const latest = read();
    const completed = merge(snapshot.completed, latest.completed);
    let canPersist = latest.canPersist;
    if (storage && completed.length > latest.completed.length) {
      try { storage.setItem(GAME_PROGRESS_KEY, JSON.stringify({ version: 1, completed })); }
      catch { canPersist = false; }
    }
    publish(completed, canPersist);
  }

  function handleStorage(event) {
    if (event.key !== GAME_PROGRESS_KEY && event.key !== null) return;
    if (event.storageArea && event.storageArea !== storage) return;
    if (event.key === null || event.newValue === null) {
      publish([], Boolean(storage));
      return;
    }
    const incoming = parseProgress(event.newValue);
    const completed = merge(snapshot.completed, incoming);
    let canPersist = Boolean(storage);
    if (storage && completed.length > incoming.length) {
      // Main ulang di tab lain tidak boleh menimpa progres yang lebih baru.
      try { storage.setItem(GAME_PROGRESS_KEY, JSON.stringify({ version: 1, completed })); }
      catch { canPersist = false; }
    }
    publish(completed, canPersist);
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
      const completed = merge(snapshot.completed, latest.completed);
      if (!canPlayLevel(completed, level, catalog)) return false;
      const updated = normalizeGameProgress({ version: 1, completed: [...completed, level] });
      let canPersist = latest.canPersist;
      if (storage) {
        try {
          storage.setItem(GAME_PROGRESS_KEY, JSON.stringify({ version: 1, completed: updated }));
          canPersist = latest.canPersist;
        } catch { canPersist = false; }
      }
      publish(updated, canPersist);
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
