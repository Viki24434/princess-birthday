import test from "node:test";
import assert from "node:assert/strict";
import { GAME_LEVELS, TOTAL_GAME_LEVELS, canPlayLevel, getNextPlayableLevel } from "../src/game/levels/catalog.js";
import { createGameProgressStore, normalizeGameProgress, GAME_PROGRESS_KEY } from "../src/services/gameProgress.js";

function memoryStorage(initial = null) {
  let value = initial;
  return { getItem: () => value, setItem(key, next) { assert.equal(key, GAME_PROGRESS_KEY); value = next; } };
}

function storageEvent(target, storage, value, key = GAME_PROGRESS_KEY) {
  const event = new Event("storage");
  Object.assign(event, { key, newValue: value, storageArea: storage });
  target.dispatchEvent(event);
}

test("new players can only start level one; inspecting choices never saves a completion", () => {
  const storage = memoryStorage();
  const store = createGameProgressStore({ storage });
  assert.equal(store.canPlay(1), true);
  assert.equal(store.canPlay(2), false);
  assert.equal(store.canPlay(3), false);
  assert.deepEqual(store.getSnapshot().completed, []);
  assert.equal(storage.getItem(GAME_PROGRESS_KEY), null);
});

test("winning level one survives a reload and allows skipping straight to level two", () => {
  const storage = memoryStorage();
  const first = createGameProgressStore({ storage });
  assert.equal(first.completeLevel(1), true);
  const returned = createGameProgressStore({ storage });
  assert.deepEqual(returned.getSnapshot().completed, [1]);
  assert.equal(returned.canPlay(1), true);
  assert.equal(returned.canPlay(2), true);
  assert.equal(getNextPlayableLevel(returned.getSnapshot().completed, 1), 2);
});

test("levels cannot be completed out of order and unavailable level three stays unavailable", () => {
  const catalog = GAME_LEVELS.map(level => ({ ...level, available: level.id !== 3 }));
  const store = createGameProgressStore({ storage: memoryStorage(), catalog });
  assert.equal(store.completeLevel(2), false);
  assert.equal(store.completeLevel(3), false);
  store.completeLevel(1);
  store.completeLevel(2);
  assert.equal(store.completeLevel(3), false);
  assert.equal(store.canPlay(3), false);
  assert.equal(getNextPlayableLevel(store.getSnapshot().completed, 2, catalog), null);
  for (const level of [0, 4, -1, 1.5, "2", null]) {
    assert.equal(store.canPlay(level), false);
    assert.equal(store.completeLevel(level), false);
  }
});

test("replaying a completed level does not remove later completions or repeatedly notify the UI", () => {
  const storage = memoryStorage();
  const store = createGameProgressStore({ storage });
  let changes = 0;
  const unsubscribe = store.subscribe(() => { changes++; });
  store.completeLevel(1);
  store.completeLevel(2);
  const completed = store.getSnapshot();
  store.completeLevel(1);
  store.completeLevel(2);
  assert.equal(store.getSnapshot(), completed);
  assert.equal(changes, 2);
  assert.deepEqual(createGameProgressStore({ storage }).getSnapshot().completed, [1, 2]);
  unsubscribe();
});

test("all three implemented levels can be replayed after completion and there is no fourth level", () => {
  const catalog = GAME_LEVELS;
  const storage = memoryStorage();
  const store = createGameProgressStore({ storage, catalog });
  for (const level of [1, 2, 3]) assert.equal(store.completeLevel(level), true);
  const returned = createGameProgressStore({ storage, catalog });
  assert.equal(TOTAL_GAME_LEVELS, 3);
  assert.deepEqual(catalog.filter(level => returned.canPlay(level.id)).map(level => level.id), [1, 2, 3]);
  assert.equal(canPlayLevel(returned.getSnapshot().completed, 4, catalog), false);
  assert.equal(getNextPlayableLevel(returned.getSnapshot().completed, 3, catalog), null);
});

test("existing level-one and level-two wins unlock the new final level without having to replay them", () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, completed: [1, 2] }));
  const store = createGameProgressStore({ storage });
  assert.equal(store.canPlay(3), true);
  assert.equal(getNextPlayableLevel(store.getSnapshot().completed, 2), 3);
  store.completeLevel(3);
  assert.deepEqual(createGameProgressStore({ storage }).getSnapshot().completed, [1, 2, 3]);
});

test("corrupted and unsupported storage cannot unlock levels or crash the menu", () => {
  for (const saved of ["not-json", "null", "[]", '{"version":2,"completed":[1,2]}', '{"version":1,"completed":"all"}', '{"version":1,"completed":[3]}']) {
    const storage = memoryStorage(saved);
    const store = createGameProgressStore({ storage });
    assert.deepEqual(store.getSnapshot().completed, []);
    assert.equal(store.canPlay(2), false);
    store.completeLevel(1);
    assert.deepEqual(JSON.parse(storage.getItem(GAME_PROGRESS_KEY)).completed, [1]);
  }
  assert.deepEqual(normalizeGameProgress({ version: 1, completed: [1, 3] }), [1]);
  assert.deepEqual(normalizeGameProgress({ version: 1, completed: [3, 2, 1, 2, 4] }), [1, 2, 3]);
});

test("blocked browser storage still unlocks levels for the current session and reports that saving failed", () => {
  for (const storage of [null, { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); } },
    { getItem: () => null, setItem() { throw Error("quota"); } }]) {
    const store = createGameProgressStore({ storage });
    assert.equal(store.completeLevel(1), true);
    assert.equal(store.canPlay(2), true);
    assert.equal(store.getSnapshot().canPersist, false);
    assert.equal(store.completeLevel(2), true);
    assert.deepEqual(store.getSnapshot().completed, [1, 2]);
    const unsubscribe = store.subscribe(() => {});
    assert.equal(store.getSnapshot().canPersist, false, "returning to the menu must not claim unsaved wins were saved");
    unsubscribe();
  }
});

test("a replay in another tab merges newer wins before saving", () => {
  const storage = memoryStorage();
  const first = createGameProgressStore({ storage });
  first.completeLevel(1);
  const other = createGameProgressStore({ storage });
  first.completeLevel(2);
  other.completeLevel(1);
  assert.deepEqual(JSON.parse(storage.getItem(GAME_PROGRESS_KEY)).completed, [1, 2]);
});

test("storage events update subscribed menus and repair a stale write without losing completed levels", () => {
  const storage = memoryStorage();
  const target = new EventTarget();
  const store = createGameProgressStore({ storage, eventTarget: target });
  let changes = 0;
  const unsubscribe = store.subscribe(() => { changes++; });
  const firstWin = JSON.stringify({ version: 1, completed: [1] });
  storage.setItem(GAME_PROGRESS_KEY, firstWin);
  storageEvent(target, storage, firstWin);
  assert.equal(store.canPlay(2), true);
  store.completeLevel(2);
  storage.setItem(GAME_PROGRESS_KEY, firstWin);
  storageEvent(target, storage, firstWin);
  assert.deepEqual(store.getSnapshot().completed, [1, 2]);
  assert.deepEqual(JSON.parse(storage.getItem(GAME_PROGRESS_KEY)).completed, [1, 2]);
  assert.equal(changes, 2);
  unsubscribe();
  storageEvent(target, storage, null);
  assert.deepEqual(store.getSnapshot().completed, [1, 2]);
});

test("clearing browser progress relocks levels, and subscribing again catches changes made while away", () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, completed: [1, 2] }));
  const target = new EventTarget();
  const store = createGameProgressStore({ storage, eventTarget: target });
  const unsubscribe = store.subscribe(() => {});
  storage.setItem(GAME_PROGRESS_KEY, null);
  storageEvent(target, storage, null);
  assert.deepEqual(store.getSnapshot().completed, []);
  assert.equal(store.canPlay(2), false);
  unsubscribe();
  storage.setItem(GAME_PROGRESS_KEY, JSON.stringify({ version: 1, completed: [1] }));
  const detach = store.subscribe(() => {});
  assert.equal(store.canPlay(2), true);
  detach();
});

test("discovering the secret survives reload without awarding a level completion", () => {
  const storage = memoryStorage();
  const store = createGameProgressStore({ storage });
  let changes = 0;
  const unsubscribe = store.subscribe(() => { changes++; });
  assert.equal(store.getSnapshot().secretFound, false);
  store.discoverSecret();
  const discovered = store.getSnapshot();
  store.discoverSecret();
  assert.equal(store.getSnapshot(), discovered);
  assert.equal(changes, 1);
  const returned = createGameProgressStore({ storage });
  assert.equal(returned.getSnapshot().secretFound, true);
  assert.deepEqual(returned.getSnapshot().completed, []);
  assert.equal(returned.canPlay(2), false);
  unsubscribe();
});

test("legacy wins migrate safely and replaying any level retains the secret", () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, completed: [1, 2] }));
  const store = createGameProgressStore({ storage });
  assert.equal(store.getSnapshot().secretFound, false, "old wins do not imply discovery");
  store.discoverSecret();
  for (const level of [1, 2, 3, 1]) store.completeLevel(level);
  assert.deepEqual(createGameProgressStore({ storage }).getSnapshot(), {
    completed: [1, 2, 3], secretFound: true, canPersist: true
  });
  const undiscovered = createGameProgressStore({ storage: memoryStorage() });
  for (const level of [1, 2, 3]) undiscovered.completeLevel(level);
  assert.equal(undiscovered.getSnapshot().secretFound, false, "normal wins never unlock the message");
});

test("cross-tab discoveries update the menu and stale legacy writes cannot erase them", () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, completed: [1] }));
  const target = new EventTarget();
  const store = createGameProgressStore({ storage, eventTarget: target });
  const unsubscribe = store.subscribe(() => {});
  const other = createGameProgressStore({ storage });
  other.discoverSecret();
  storageEvent(target, storage, storage.getItem(GAME_PROGRESS_KEY));
  assert.equal(store.getSnapshot().secretFound, true);
  const stale = JSON.stringify({ version: 1, completed: [1, 2] });
  storage.setItem(GAME_PROGRESS_KEY, stale);
  storageEvent(target, storage, stale);
  assert.deepEqual(JSON.parse(storage.getItem(GAME_PROGRESS_KEY)), {
    version: 1, completed: [1, 2], secretFound: true
  });
  assert.deepEqual(store.getSnapshot().completed, [1, 2]);
  unsubscribe();
});

test("a tab returning from gameplay merges a discovery saved elsewhere before replaying", () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, completed: [1] }));
  const oldTab = createGameProgressStore({ storage });
  const other = createGameProgressStore({ storage });
  other.discoverSecret();
  oldTab.completeLevel(1);
  assert.equal(oldTab.getSnapshot().secretFound, true);
  assert.equal(JSON.parse(storage.getItem(GAME_PROGRESS_KEY)).secretFound, true);
});

test("blocked storage keeps the discovery in memory without claiming permanent saving", () => {
  for (const storage of [null, { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); } },
    { getItem: () => null, setItem() { throw Error("quota"); } }]) {
    const store = createGameProgressStore({ storage });
    store.discoverSecret();
    store.completeLevel(1);
    const unsubscribe = store.subscribe(() => {});
    assert.equal(store.getSnapshot().secretFound, true);
    assert.equal(store.getSnapshot().canPersist, false);
    assert.equal(store.canPlay(2), true);
    unsubscribe();
  }
});

test("invalid secret flags are ignored and clearing website data resets discovery too", () => {
  for (const record of [{ version: 2, completed: [], secretFound: true },
    { version: 1, completed: "all", secretFound: true },
    { version: 1, completed: [], secretFound: "true" }]) {
    const store = createGameProgressStore({ storage: memoryStorage(JSON.stringify(record)) });
    assert.equal(store.getSnapshot().secretFound, false);
  }
  const storage = memoryStorage(JSON.stringify({ version: 1, completed: [1, 2], secretFound: true }));
  const target = new EventTarget();
  const store = createGameProgressStore({ storage, eventTarget: target });
  const unsubscribe = store.subscribe(() => {});
  storage.setItem(GAME_PROGRESS_KEY, null);
  storageEvent(target, storage, null);
  assert.equal(store.getSnapshot().secretFound, false);
  assert.deepEqual(store.getSnapshot().completed, []);
  unsubscribe();
});
