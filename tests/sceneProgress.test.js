import test from "node:test";
import assert from "node:assert/strict";
import { scenes } from "../src/data/scenes.js";
import { LAST_SCENE_KEY, readLastScene, saveLastScene } from "../src/services/sceneProgress.js";

function memoryStorage(initial = null) {
  let value = initial;
  return {
    getItem(key) { assert.equal(key, LAST_SCENE_KEY); return value; },
    setItem(key, next) { assert.equal(key, LAST_SCENE_KEY); value = next; }
  };
}

test("any chapter can be remembered directly and restored after reopening, including returning to the start", () => {
  const storage = memoryStorage();
  assert.equal(readLastScene(storage), "welcome");
  for (const scene of [...scenes].reverse()) {
    assert.equal(saveLastScene(scene.id, storage), true);
    assert.equal(readLastScene(storage), scene.id);
  }
});

test("damaged or unsupported chapter data falls back to the opening and invalid targets cannot overwrite a saved chapter", () => {
  for (const value of ["not-json", "null", '"letter"', '{"version":2,"scene":"letter"}',
    '{"version":1,"scene":"missing"}', '{"version":1,"scene":["letter"]}']) {
    assert.equal(readLastScene(memoryStorage(value)), "welcome");
  }
  const storage = memoryStorage();
  saveLastScene("letter", storage);
  for (const invalid of [null, undefined, 3, "", "missing", ["cake"]]) {
    assert.equal(saveLastScene(invalid, storage), false);
    assert.equal(readLastScene(storage), "letter");
  }
});

test("blocked or full browser storage does not throw or interfere with scene navigation", () => {
  for (const storage of [null, { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); } },
    { getItem: () => null, setItem() { throw Error("quota"); } }]) {
    assert.equal(readLastScene(storage), "welcome");
    assert.equal(saveLastScene("final", storage), false);
  }
});
