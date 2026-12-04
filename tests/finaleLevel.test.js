import test from "node:test";
import assert from "node:assert/strict";
import { PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED } from "../src/game/constants.js";
import { FINALE_LEVEL } from "../src/game/levels/level3.js";
import { createFinaleGame, respawnFinaleGame, updateFinaleGame, getFinaleWind, isFinaleGateOpen, FINALE_CELEBRATION } from "../src/game/systems/finaleLevel.js";
import { getCameraX } from "../src/game/rendering/viewport.js";
import { updatePlayer } from "../src/game/engine/physics.js";

function advance(game, controls = {}, delta = 1) {
  const events = updateFinaleGame(game, controls, delta);
  assert.equal(events.failure, undefined, `unexpected ${events.failure} at x=${game.player.x}, y=${game.player.y}, time=${game.elapsed}`);
  return events;
}

function steer(game, x, delta) {
  const difference = x - game.player.x;
  return { right: difference > PLAYER_SPEED * delta, left: difference < -PLAYER_SPEED * delta };
}

function until(game, predicate, controls, delta = 1, limit = 1200) {
  const holdX = game.player.x;
  for (let frame = 0; frame < limit; frame++) {
    if (predicate()) return;
    const support = game.movingPlatforms.find(platform => platform.id === game.player.supportingPlatformId);
    const target = support ? support.x + (support.w - PLAYER_WIDTH) / 2 : holdX;
    advance(game, controls ? controls(frame) : steer(game, target, delta), delta);
  }
  assert.fail(`route stalled at x=${game.player.x}, y=${game.player.y}`);
}

function walk(game, x, delta) {
  until(game, () => Math.abs(game.player.x - x) <= PLAYER_SPEED * delta, () => steer(game, x, delta), delta);
}

function jumpNow(game, x, surface, delta) {
  for (let frame = 0; frame < 220; frame++) {
    advance(game, { ...steer(game, x, delta), jump: frame === 0 }, delta);
    if (frame > 1 && game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - surface) < 0.01) {
      walk(game, x, delta);
      return;
    }
  }
  assert.fail(`jump could not reach ${x}, ${surface}`);
}

// Cari waktu aman sebelum melompat; semua mob tetap bergerak dan bisa menyerang.
function whenSafe(game, action, delta) {
  let lastError;
  const holdX = game.player.x;
  for (let frame = 0; frame < 1200; frame++) {
    try {
      action(structuredClone(game));
    } catch (error) {
      lastError = error;
      const support = game.movingPlatforms.find(platform => platform.id === game.player.supportingPlatformId);
      advance(game, steer(game, support ? support.x + (support.w - PLAYER_WIDTH) / 2 : holdX, delta), delta);
      continue;
    }
    action(game);
    return;
  }
  throw lastError;
}

function jumpTo(game, x, surface, delta) {
  whenSafe(game, trial => jumpNow(trial, x, surface, delta), delta);
}

function springTo(game, x, surface, delta) {
  let launched = false;
  for (let frame = 0; frame < 220; frame++) {
    const events = advance(game, steer(game, x, delta), delta);
    launched ||= Boolean(events.spring);
    if (launched && game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - surface) < 0.01) {
      walk(game, x, delta);
      return;
    }
  }
  assert.fail(`spring could not reach ${x}, ${surface}`);
}

function board(game, platform, delta) {
  for (let frame = 0; frame < 220; frame++) {
    advance(game, { ...steer(game, platform.x + platform.w / 2 - PLAYER_WIDTH / 2, delta), jump: frame === 0 }, delta);
    if (game.player.supportingPlatformId === platform.id) return;
  }
  assert.fail(`could not board ${platform.id}`);
}

test("the complete final route can be finished with every mob, spike bed, spring, wind and gate active", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createFinaleGame();
    walk(game, 110, delta);
    jumpTo(game, 230, 330, delta);
    jumpTo(game, 380, 330, delta);
    jumpTo(game, 510, 330, delta);
    walk(game, 690, delta);
    springTo(game, 950, 200, delta);
    jumpTo(game, 1120, 330, delta);
    walk(game, 1240, delta);
    until(game, () => game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - 245) < 0.01, () => ({ up: true }), delta);
    walk(game, 1310, delta);
    jumpTo(game, 1450, 190, delta);
    jumpTo(game, 1660, 330, delta);
    jumpTo(game, 1795, 330, delta);
    walk(game, 1950, delta);
    jumpTo(game, 2125, 330, delta);
    const ferry = game.movingPlatforms.find(platform => platform.id === "dawn-ferry");
    until(game, () => ferry.x <= 2150, undefined, delta);
    board(game, ferry, delta);
    until(game, () => ferry.x >= 2460, undefined, delta);
    jumpTo(game, 2740, 330, delta);

    walk(game, 2790, delta);
    jumpTo(game, 2970, 330, delta);
    walk(game, 2985, delta);
    const lift = game.movingPlatforms.find(platform => platform.id === "dawn-lift");
    until(game, () => lift.y >= 282, undefined, delta);
    board(game, lift, delta);
    until(game, () => lift.y <= 165, undefined, delta);
    jumpTo(game, 3190, 145, delta);
    walk(game, 3250, delta);
    jumpTo(game, 3440, 180, delta);
    walk(game, 3500, delta);
    const cloud = game.movingPlatforms.find(platform => platform.id === "dawn-cloud");
    until(game, () => cloud.x <= 3590, undefined, delta);
    board(game, cloud, delta);
    until(game, () => cloud.x >= 3670, undefined, delta);
    jumpTo(game, 3860, 150, delta);
    jumpTo(game, 4170, 330, delta);

    walk(game, 4200, delta);
    jumpTo(game, 4350, 235, delta);
    jumpTo(game, 4490, 330, delta);
    springTo(game, 4750, 195, delta);
    jumpTo(game, 4960, 175, delta);
    jumpTo(game, 5150, 330, delta);
    walk(game, 5160, delta);
    jumpTo(game, 5270, 330, delta);
    jumpTo(game, 5505, 330, delta);
    jumpTo(game, 5720, 330, delta);
    jumpTo(game, 5805, 270, delta);
    jumpTo(game, 5950, 220, delta);
    walk(game, 6100, delta);
    jumpTo(game, 6220, 266, delta);
    jumpTo(game, 6330, 202, delta);
    jumpTo(game, 6380, 170, delta);
    jumpTo(game, 6480, 330, delta);
    until(game, () => game.finishStep === "celebrate", () => ({ right: true }), delta);
    assert.equal(game.percent, 100);
    assert.equal(game.player.holdingHands, true);
    assert.equal(game.partner.holdingHands, true);
    assert.equal(advance(game, {}, FINALE_CELEBRATION).won, true);
  }
});

test("springs launch consistently whether the player walks on them or presses jump", () => {
  for (const jump of [false, true]) for (const delta of [0.5, 1, 2]) {
    const game = createFinaleGame();
    Object.assign(game.player, { x: 720, y: 330 - PLAYER_HEIGHT });
    assert.equal(advance(game, { jump }, delta).spring, true);
    assert.equal(game.player.vy, -16);
    assert.equal(game.player.onGround, false);
    let highestFeet = 330;
    for (let time = 0; time < 32; time += delta) {
      advance(game, {}, delta);
      highestFeet = Math.min(highestFeet, game.player.y + PLAYER_HEIGHT);
    }
    assert.ok(highestFeet < 190, "the boost must reach platforms beyond ordinary jump height");
  }
});

test("wind visibly pushes grounded and airborne players in the arrow direction, but never on ladders or outside its area", () => {
  const game = createFinaleGame();
  Object.assign(game.player, { x: 1450, y: 190 - PLAYER_HEIGHT, onGround: true });
  assert.ok(getFinaleWind(game.player) < 0);
  for (let frame = 0; frame < 8; frame++) advance(game);
  assert.ok(game.player.x < 1437, "the push must be visible even while standing still on a platform");
  Object.assign(game.player, { x: 950, y: 200 - PLAYER_HEIGHT, onGround: true, vy: 0 });
  for (let frame = 0; frame < 8; frame++) advance(game);
  assert.ok(game.player.x > 964);
  Object.assign(game.player, { x: 1400, y: 120, onGround: false, vy: 0 });
  assert.ok(getFinaleWind(game.player) < 0);
  advance(game);
  assert.ok(game.player.x < 1400);
  Object.assign(game.player, { x: 820, y: 120, onGround: false, vy: 0 });
  assert.ok(getFinaleWind(game.player) > 0);
  advance(game);
  assert.ok(game.player.x > 820);
  game.player.onLadder = true;
  assert.equal(getFinaleWind(game.player), 0);
  Object.assign(game.player, { x: 1120, y: 330 - PLAYER_HEIGHT, onGround: true, onLadder: false, vy: 0 });
  for (let frame = 0; frame < 8; frame++) advance(game);
  assert.equal(game.player.x, 1120);
});

test("direction controls cannot cancel the wind force and its displacement stays consistent across frame rates", () => {
  for (const delta of [0.5, 1, 2]) for (const x of [820, 1400]) for (const controls of [{ left: true }, { right: true }]) {
    const game = createFinaleGame();
    Object.assign(game.player, { x, y: 120, onGround: false, vy: 0 });
    const baseline = structuredClone(game.player);
    const wind = getFinaleWind(game.player);
    for (let time = 0; time < 8; time += delta) {
      advance(game, { ...controls }, delta);
      updatePlayer(baseline, { ...controls }, delta, [], FINALE_LEVEL);
    }
    assert.ok(Math.abs(game.player.x - baseline.x - wind * 8) < 0.000001,
      `wind must contribute its full push with ${Object.keys(controls)[0]} held at delta=${delta}`);
    assert.ok(Math.abs(game.player.vx - baseline.vx - wind) < 0.000001);
  }
});

test("a closed gate blocks entry until its green phase and never crushes a player already crossing", () => {
  const gate = FINALE_LEVEL.gates[0];
  const game = createFinaleGame();
  Object.assign(game.player, { x: gate.x - PLAYER_WIDTH - 1, y: 330 - PLAYER_HEIGHT });
  assert.equal(isFinaleGateOpen(gate, 1), false);
  assert.equal(advance(game, { right: true }).blocked, true);
  assert.equal(game.player.x + PLAYER_WIDTH, gate.x);
  for (let frame = 0; frame < 20; frame++) advance(game, { right: true });
  assert.equal(game.player.x + PLAYER_WIDTH, gate.x);
  game.elapsed = gate.period - gate.offset;
  for (let frame = 0; frame < 18; frame++) advance(game, { right: true });
  assert.ok(game.player.x > gate.x + gate.w);

  Object.assign(game.player, { x: gate.x + 1, y: 330 - PLAYER_HEIGHT });
  game.elapsed = 0;
  for (let frame = 0; frame < 8; frame++) advance(game, { right: true });
  assert.ok(game.player.x > gate.x + gate.w);
  Object.assign(game.player, { x: gate.x + gate.w + 1, y: 330 - PLAYER_HEIGHT });
  game.elapsed = 0;
  advance(game, { left: true });
  assert.equal(game.player.x, gate.x + gate.w);
});

test("retries keep the furthest progress and checkpoint; restarting resets the final journey", () => {
  const game = createFinaleGame();
  Object.assign(game.player, { x: 4210, y: 330 - PLAYER_HEIGHT });
  advance(game);
  const percent = game.percent;
  assert.ok(percent > 60);
  assert.equal(game.checkpoint, 4170);
  respawnFinaleGame(game);
  assert.equal(game.player.x, 4170);
  assert.equal(game.percent, percent);
  assert.equal(game.player.supportingPlatformId, null);
  advance(game);
  assert.equal(game.percent, percent);
  assert.equal(createFinaleGame().percent, 0);
});

test("the old terrace does not finish the game; the last flag starts the castle meeting sequence", () => {
  const game = createFinaleGame();
  Object.assign(game.player, { x: 6050, y: 330 - PLAYER_HEIGHT });
  advance(game);
  assert.equal(game.finishStep, null);
  assert.ok(game.percent < 100);
  game.player.x = FINALE_LEVEL.goal.x + 16;
  game.player.y = FINALE_LEVEL.goal.surfaceY - PLAYER_HEIGHT;
  assert.equal(advance(game).finish, true);
  assert.equal(game.finishStep, "slide");
  assert.equal(game.player.holdingHands, false);
  until(game, () => game.finishStep === "celebrate");
  assert.equal(advance(game, {}, FINALE_CELEBRATION - 1).won, false);
  assert.equal(advance(game).won, true);
});

test("all final checkpoints are safe to stand on and the camera stops at this level's boundary", () => {
  for (const checkpoint of FINALE_LEVEL.checkpoints) {
    assert.ok(FINALE_LEVEL.platforms.some(platform => platform.y === 330 && checkpoint.respawnX >= platform.x
      && checkpoint.respawnX + PLAYER_WIDTH <= platform.x + platform.w));
    const game = createFinaleGame(); game.checkpoint = checkpoint.respawnX;
    respawnFinaleGame(game);
    for (let frame = 0; frame < 400; frame++) advance(game);
    assert.equal(game.player.onGround, true);
    assert.equal(game.player.x, checkpoint.respawnX);
  }
  for (const width of [280, 720, 1200]) {
    assert.equal(getCameraX(FINALE_LEVEL.worldWidth - 10, width, FINALE_LEVEL.worldWidth), FINALE_LEVEL.worldWidth - width);
  }
});
