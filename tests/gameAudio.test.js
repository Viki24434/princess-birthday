import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate } from "node:timers";

const flush = () => new Promise(resolve => setImmediate(resolve));
let nextModule = 0;

async function withAudio(run, { deferMusic = false, resumeFails = false, regularModule = false } = {}) {
  const keys = ["window", "localStorage", "fetch"];
  const previous = keys.map(key => Object.getOwnPropertyDescriptor(globalThis, key));
  const sources = [];
  const requests = [];
  const labels = new WeakMap();
  const pendingMusic = [];
  let contexts = 0;
  const storage = new Map();
  class FakeAudioContext {
    constructor() { this.state = "suspended"; this.destination = {}; contexts++; }
    resume() {
      if (resumeFails) return Promise.reject(Error("autoplay blocked"));
      this.state = "running";
      return Promise.resolve();
    }
    createGain() { return { gain: { value: 0 }, connect() {}, disconnect() {} }; }
    decodeAudioData(bytes) {
      const buffer = { file: labels.get(bytes) };
      const defer = deferMusic === true ? buffer.file === "background.mp3"
        : Array.isArray(deferMusic) && deferMusic.includes(buffer.file);
      return defer ? new Promise(resolve => pendingMusic.push({ file: buffer.file, resolve: () => resolve(buffer) }))
        : Promise.resolve(buffer);
    }
    createBufferSource() {
      const source = { loop: false, stopped: false, connect(gain) { this.gain = gain; }, disconnect() {},
        start() { sources.push(this); }, stop() { this.stopped = true; this.onended?.(); } };
      return source;
    }
  }
  const replacements = [
    { AudioContext: FakeAudioContext },
    { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    async url => {
      const file = String(url).split("/").at(-1);
      requests.push(file);
      const bytes = readFileSync(new URL(`../public/game/audio/${file}`, import.meta.url));
      const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      labels.set(data, file);
      return { ok: true, arrayBuffer: async () => data };
    }
  ];
  keys.forEach((key, index) => Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: replacements[index] }));
  const url = new URL("../src/game/audio/gameAudio.js", import.meta.url);
  if (!regularModule) url.searchParams.set("audioTest", String(++nextModule));
  let audio;
  try {
    audio = await import(url.href);
    await run({ audio, sources, requests, contexts: () => contexts,
      releaseMusic(file) {
        for (let index = pendingMusic.length - 1; index >= 0; index--) {
          if (!file || pendingMusic[index].file === file) pendingMusic.splice(index, 1)[0].resolve();
        }
      } });
  } finally {
    audio?.stopGameAudio();
    keys.forEach((key, index) => {
      if (previous[index]) Object.defineProperty(globalThis, key, previous[index]);
      else delete globalThis[key];
    });
  }
}

test("every game action uses its matching existing audio file and a stomp differs from taking damage", async () => {
  await withAudio(async ({ audio, sources, requests, contexts }) => {
    assert.equal(await audio.unlockGameAudio(), true);
    await flush();
    const actions = ["jump", "heart", "checkpoint", "fall", "hit", "stomp", "flag", "firework", "win"];
    for (const action of actions) audio.playGameSound(action);
    assert.deepEqual(sources.map(source => source.buffer.file), actions.map(action => `${action}.wav`));
    assert.equal(sources.every(source => !source.loop && source.gain.gain.value > 0 && source.gain.gain.value <= 1), true);
    assert.equal(new Set(requests).size, 10);
    assert.equal(requests.length, 10);
    assert.equal(contexts(), 1);
    assert.notDeepEqual(readFileSync(new URL("../public/game/audio/stomp.wav", import.meta.url)),
      readFileSync(new URL("../public/game/audio/hit.wav", import.meta.url)));
  });
});

test("starting or resuming music repeatedly never stacks background tracks or reloads cached buffers", async () => {
  await withAudio(async ({ audio, sources, requests }) => {
    audio.startGameMusic(); audio.startGameMusic(); audio.startGameMusic();
    await flush();
    assert.equal(sources.length, 1);
    assert.equal(sources[0].buffer.file, "background.mp3");
    assert.equal(sources[0].loop, true);
    audio.startGameMusic();
    await flush();
    assert.equal(sources.length, 1);
    assert.equal(requests.length, 10);
  });
});

test("leaving the game while music is loading prevents it from starting after departure", async () => {
  await withAudio(async ({ audio, sources, releaseMusic }) => {
    audio.startGameMusic();
    await flush();
    audio.stopGameAudio();
    releaseMusic();
    await flush();
    assert.equal(sources.length, 0);
  }, { deferMusic: true });
});

test("each level gets its own theme, and retrying or unmuting preserves the selected theme without stacked music", async () => {
  await withAudio(async ({ audio, sources, requests }) => {
    const liveMusic = () => sources.filter(source => source.loop && !source.stopped);
    audio.startGameMusic(2);
    await flush();
    assert.deepEqual(liveMusic().map(source => source.buffer.file), ["level2-lanterns.mp3"]);
    assert.equal(requests.includes("background.mp3"), false, "starting level two must not preload the first level's theme");
    assert.equal(requests.includes("level3-finale.mp3"), false);
    audio.setGameSoundEnabled(false);
    assert.equal(liveMusic().length, 0);
    audio.setGameSoundEnabled(true);
    await flush();
    assert.deepEqual(liveMusic().map(source => source.buffer.file), ["level2-lanterns.mp3"]);
    audio.stopGameMusic();
    audio.startGameMusic(2);
    await flush();
    assert.deepEqual(liveMusic().map(source => source.buffer.file), ["level2-lanterns.mp3"]);
    audio.startGameMusic(3);
    await flush();
    assert.deepEqual(liveMusic().map(source => source.buffer.file), ["level3-finale.mp3"]);
    const count = sources.length;
    audio.startGameMusic(3);
    await flush();
    assert.equal(sources.length, count);
    audio.setGameSoundEnabled(false); audio.setGameSoundEnabled(true);
    await flush();
    assert.deepEqual(liveMusic().map(source => source.buffer.file), ["level3-finale.mp3"]);
    audio.startGameMusic(1);
    await flush();
    assert.deepEqual(liveMusic().map(source => source.buffer.file), ["background.mp3"]);
    assert.equal(requests.length, 12, "cache all nine effects and only the three themes actually selected");
  });
});

test("switching levels before a theme finishes decoding cannot start the previous level's music late", async () => {
  await withAudio(async ({ audio, sources, releaseMusic }) => {
    audio.startGameMusic(2);
    await flush();
    audio.startGameMusic(3);
    await flush();
    releaseMusic("level2-lanterns.mp3");
    await flush();
    assert.equal(sources.length, 0);
    releaseMusic("level3-finale.mp3");
    await flush();
    assert.deepEqual(sources.map(source => source.buffer.file), ["level3-finale.mp3"]);
  }, { deferMusic: ["level2-lanterns.mp3", "level3-finale.mp3"] });
});

test("mute stops both effects and music, cancels pending playback, and unmute respects the current game state", async () => {
  await withAudio(async ({ audio, sources, releaseMusic }) => {
    audio.startGameMusic();
    await flush();
    audio.playGameSound("jump");
    assert.equal(sources.length, 1);
    audio.setGameSoundEnabled(false);
    assert.equal(audio.getGameSoundEnabled(), false);
    assert.equal(sources[0].stopped, true);
    releaseMusic();
    await flush();
    audio.playGameSound("hit");
    assert.equal(sources.length, 1, "muted audio must not start any new source");
    audio.setGameSoundEnabled(true);
    await flush();
    assert.equal(sources.at(-1).buffer.file, "background.mp3");
    assert.equal(sources.at(-1).loop, true);
    audio.stopGameAudio();
    assert.equal(sources.every(source => source.stopped), true);
    const count = sources.length;
    audio.setGameSoundEnabled(false); audio.setGameSoundEnabled(true);
    await flush();
    assert.equal(sources.length, count, "unmuting a paused or finished game must not restart its background track");
  }, { deferMusic: true });
});

test("effects requested before loading do not play late, and browser autoplay rejection remains silent", async () => {
  await withAudio(async ({ audio, sources }) => {
    audio.playGameSound("jump");
    await audio.unlockGameAudio();
    await flush();
    assert.equal(sources.length, 0);
    audio.playGameSound("jump");
    assert.equal(sources.length, 1);
  });
  await withAudio(async ({ audio, sources }) => {
    assert.equal(await audio.unlockGameAudio(), false);
    audio.startGameMusic();
    await flush();
    audio.playGameSound("hit");
    assert.equal(sources.length, 0);
  }, { resumeFails: true });
});

test("real level events play one jump per spring, one reward per lantern and the finale sounds in story order", async () => {
  await withAudio(async ({ audio, sources }) => {
    await audio.unlockGameAudio();
    await flush();
    const { playAdventureSounds } = await import("../src/game/audio/gameSoundEvents.js");
    const { createGame } = await import("../src/game/engine/gameState.js");
    const { beginFinishSequence, updateFinishSequence } = await import("../src/game/systems/finishSequence.js");
    const { createLanternGame, updateLanternGame } = await import("../src/game/systems/lanternLevel.js");
    const { createFinaleGame, updateFinaleGame } = await import("../src/game/systems/finaleLevel.js");
    const { FINALE_LEVEL } = await import("../src/game/levels/level3.js");
    const { LANTERN_LEVEL } = await import("../src/game/levels/level2.js");
    const filesSince = count => sources.slice(count).map(source => source.buffer.file);

    let start = sources.length;
    const spring = createFinaleGame();
    Object.assign(spring.player, { x: 720, y: 288 });
    playAdventureSounds(updateFinaleGame(spring, { jump: true }, 1), 3);
    assert.deepEqual(filesSince(start), ["jump.wav"]);

    start = sources.length;
    const lantern = createLanternGame();
    Object.assign(lantern.player, { x: 395, y: 235 - 42 });
    playAdventureSounds(updateLanternGame(lantern, {}, 1), 2);
    playAdventureSounds(updateLanternGame(lantern, {}, 1), 2);
    assert.deepEqual(filesSince(start), ["heart.wav"]);

    start = sources.length;
    const checkpoint = createLanternGame();
    Object.assign(checkpoint.player, { x: 925, y: 288 });
    playAdventureSounds(updateLanternGame(checkpoint, {}, 1), 2);
    playAdventureSounds(updateLanternGame(checkpoint, {}, 1), 2);
    assert.deepEqual(filesSince(start), ["checkpoint.wav"]);

    start = sources.length;
    const secret = createLanternGame();
    Object.assign(secret.player, { x: LANTERN_LEVEL.secret.heart.x - 15, y: LANTERN_LEVEL.secret.heart.y - 21 });
    playAdventureSounds(updateLanternGame(secret, {}, 1), 2);
    assert.deepEqual(filesSince(start), ["checkpoint.wav"]);

    start = sources.length;
    playAdventureSounds({ failure: "fall", jumped: true, lit: true }, 2);
    assert.deepEqual(filesSince(start), [], "failure handling must take precedence over jump and reward cues");

    start = sources.length;
    const solo = createGame();
    beginFinishSequence(solo);
    for (let frame = 0; frame < 1000 && solo.finishStep !== "done"; frame++) updateFinishSequence(solo, 1);
    assert.deepEqual(filesSince(start), ["flag.wav", "win.wav"]);

    start = sources.length;
    const garden = createLanternGame();
    garden.checkpoint = LANTERN_LEVEL.checkpoints.at(-1).respawnX;
    garden.lit = new Set([0, 1, 2]);
    Object.assign(garden.player, { x: LANTERN_LEVEL.portal.x + 10, y: 288 });
    playAdventureSounds(updateLanternGame(garden, {}, 1), 2);
    playAdventureSounds(updateLanternGame(garden, {}, 120), 2);
    assert.deepEqual(filesSince(start), ["win.wav"]);

    start = sources.length;
    const finale = createFinaleGame();
    finale.checkpoint = FINALE_LEVEL.checkpoints.at(-1).respawnX;
    Object.assign(finale.player, { x: FINALE_LEVEL.goal.x + 16, y: 288 });
    playAdventureSounds(updateFinaleGame(finale, {}, 1), 3);
    assert.deepEqual(filesSince(start), ["flag.wav"], "the final level must not play its victory fanfare before the meeting");
    for (let frame = 0; frame < 1500 && finale.finishStep !== "done"; frame++) {
      playAdventureSounds(updateFinaleGame(finale, {}, 1), 3);
    }
    const ending = filesSince(start);
    assert.equal(ending[0], "flag.wav");
    assert.ok(ending.includes("firework.wav"));
    assert.equal(ending.at(-1), "win.wav");
    assert.equal(ending.filter(file => file === "win.wav").length, 1);
  }, { regularModule: true });
});
