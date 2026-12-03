import test from "node:test";
import assert from "node:assert/strict";
import { PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED } from "../src/game/constants.js";
import { LANTERN_LEVEL } from "../src/game/levels/level2.js";
import { createLanternGame, respawnLanternGame, updateLanternGame, getLanternHazard, CRUMBLE_DELAY, CRUMBLE_RECOVERY, LANTERN_CELEBRATION } from "../src/game/systems/lanternLevel.js";
import { getCameraX } from "../src/game/rendering/viewport.js";

function advance(game, controls = {}, delta = 1) {
  const result = updateLanternGame(game, controls, delta);
  assert.equal(result.failure, undefined, `unexpected ${result.failure} at x=${game.player.x}, y=${game.player.y}, time=${game.elapsed}`);
  return result;
}

function steer(game, target, delta) {
  const dx = target - game.player.x;
  const tolerance = PLAYER_SPEED * delta;
  return { right: dx > tolerance, left: dx < -tolerance };
}

function until(game, predicate, controls = () => ({}), delta = 1, limit = 1000) {
  for (let index = 0; index < limit; index++) {
    if (predicate()) return;
    advance(game, controls(index), delta);
  }
  assert.fail(`route stalled at x=${game.player.x}, y=${game.player.y}`);
}

function walk(game, target, delta) {
  until(game, () => Math.abs(game.player.x - target) <= PLAYER_SPEED * delta,
    () => steer(game, target, delta), delta);
}

function jumpTo(game, x, surfaceY, delta) {
  for (let frame = 0; frame < 200; frame++) {
    advance(game, { ...steer(game, x, delta), jump: frame === 0 }, delta);
    if (frame > 0 && game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - surfaceY) < 0.01) {
      walk(game, x, delta);
      return;
    }
  }
  assert.fail(`jump could not reach ${x}, ${surfaceY}`);
}

function board(game, platform, delta) {
  for (let frame = 0; frame < 180; frame++) {
    advance(game, { ...steer(game, platform.x + platform.w / 2 - PLAYER_WIDTH / 2, delta), jump: frame === 0 }, delta);
    if (game.player.supportingPlatformId === platform.id) return;
  }
  assert.fail(`could not board ${platform.id}`);
}

function waitForHighOrb(game, index, delta) {
  until(game, () => getLanternHazard(LANTERN_LEVEL.hazards[index], game.elapsed).y <= 210, undefined, delta);
}

test("the entire bonus route can be completed with real movement at several frame rates", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createLanternGame();
    walk(game, 335, delta);
    until(game, () => game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - 235) < 0.01,
      () => ({ up: true }), delta);
    walk(game, 395, delta);
    assert.ok(game.lit.has(0));

    walk(game, 720, delta);
    waitForHighOrb(game, 0, delta);
    walk(game, 950, delta);
    const ferry = game.movingPlatforms[0];
    until(game, () => ferry.x <= 1000, undefined, delta);
    board(game, ferry, delta);
    until(game, () => ferry.x >= 1170, undefined, delta);
    jumpTo(game, 1425, 210, delta);
    assert.equal(game.lit.size, 1);

    walk(game, 1570, delta);
    until(game, () => game.player.onGround, undefined, delta);
    until(game, () => {
      const hazard = LANTERN_LEVEL.hazards[1];
      return getLanternHazard(hazard, game.elapsed).y <= 266
        && getLanternHazard(hazard, game.elapsed + 5).y < getLanternHazard(hazard, game.elapsed).y;
    }, undefined, delta);
    walk(game, 1740, delta);
    jumpTo(game, 1790, 280, delta);
    jumpTo(game, 1885, 250, delta);
    jumpTo(game, 1980, 280, delta);
    jumpTo(game, 2090, 330, delta);
    jumpTo(game, 2160, 275, delta);
    jumpTo(game, 2315, 220, delta);
    jumpTo(game, 2515, 165, delta);
    assert.ok(game.lit.has(1));

    // Jalur atas memberi pilihan untuk melompati bola, bukan selalu menunggu di tanah.
    jumpTo(game, 2780, 330, delta);
    const moonFerry = game.movingPlatforms.find(platform => platform.id === "moon-ferry");
    until(game, () => moonFerry.x <= 2840, undefined, delta);
    board(game, moonFerry, delta);
    until(game, () => moonFerry.x >= 3090, undefined, delta);
    jumpTo(game, 3280, 330, delta);

    walk(game, 3310, delta);
    waitForHighOrb(game, 3, delta);
    walk(game, 3590, delta);
    const lift = game.movingPlatforms.find(platform => platform.id === "moon-lift");
    until(game, () => lift.y >= 282, undefined, delta);
    board(game, lift, delta);
    until(game, () => lift.y <= 160, undefined, delta);
    jumpTo(game, 3780, 135, delta);
    walk(game, 3860, delta);
    jumpTo(game, 3925, 165, delta);
    jumpTo(game, 4020, 185, delta);
    jumpTo(game, 4140, 145, delta);
    walk(game, 4300, delta);
    until(game, () => game.player.onGround, undefined, delta);

    jumpTo(game, 4455, 275, delta);
    jumpTo(game, 4635, 220, delta);
    jumpTo(game, 4885, 160, delta);
    assert.equal(game.lit.size, 3);

    walk(game, 5030, delta);
    until(game, () => game.player.onGround, undefined, delta);
    jumpTo(game, 5190, 330, delta);
    waitForHighOrb(game, 4, delta);
    walk(game, 5350, delta);

    until(game, () => game.finishStep === "celebrate", () => ({ right: true }), delta);
    const result = advance(game, {}, LANTERN_CELEBRATION);
    assert.equal(result.won, true);
    assert.equal(game.secretFound, false, "the ordinary route must not accidentally collect the optional secret");
  }
});

test("a fragile platform gives time to jump, collapses, and recovers instead of becoming permanently impassable", () => {
  const game = createLanternGame();
  const platform = game.crumblePlatforms[0];
  Object.assign(game.player, { x: platform.x + 10, y: platform.y - PLAYER_HEIGHT });
  advance(game);
  assert.equal(platform.triggered, true);
  for (let frame = 0; frame < CRUMBLE_DELAY - 1; frame++) advance(game);
  assert.equal(platform.active, true);
  advance(game);
  assert.equal(platform.active, false);
  assert.equal(game.player.onGround, false);

  // Recovery also happens while the player waits safely elsewhere.
  Object.assign(game.player, { x: 100, y: 330 - PLAYER_HEIGHT, vy: 0, onGround: true, supportingPlatformId: null });
  for (let frame = 0; frame < CRUMBLE_RECOVERY; frame++) advance(game);
  assert.equal(platform.active, true);
  assert.equal(platform.triggered, false);
});

test("lit lanterns survive a retry, fragile platforms reset, and a restart is a fresh level", () => {
  const game = createLanternGame();
  game.lit.add(0);
  game.checkpoint = 1560;
  game.crumblePlatforms[0].active = false;
  game.player.supportingPlatformId = "fragile-1";
  respawnLanternGame(game);
  assert.equal(game.player.x, 1560);
  assert.equal(game.player.supportingPlatformId, null);
  assert.equal(game.lit.size, 1);
  assert.ok(game.crumblePlatforms.every(platform => platform.active));
  const restarted = createLanternGame();
  assert.equal(restarted.lit.size, 0);
  assert.equal(restarted.checkpoint, 55);
  assert.deepEqual(restarted.enemies, []);
});

test("the portal requires all three lit lanterns and lighting a base is idempotent", () => {
  const game = createLanternGame();
  const lantern = LANTERN_LEVEL.lanterns[0];
  Object.assign(game.player, { x: lantern.x - 15, y: lantern.y - PLAYER_HEIGHT });
  assert.equal(advance(game).lit, true);
  assert.equal(advance(game).lit, undefined);
  Object.assign(game.player, { x: LANTERN_LEVEL.portal.x, y: 330 - PLAYER_HEIGHT });
  assert.equal(advance(game).locked, true);
  assert.equal(game.finishStep, null);
  assert.ok(game.player.x + PLAYER_WIDTH <= LANTERN_LEVEL.portal.x);
  game.lit = new Set([0, 1, 2]);
  game.player.x = LANTERN_LEVEL.portal.x + 10;
  assert.equal(advance(game).finish, true);
  assert.equal(advance(game, {}, LANTERN_CELEBRATION - 1).won, false);
  assert.equal(advance(game).won, true);
});

test("moving hazards have actual safe windows and only their solid body causes damage", () => {
  const game = createLanternGame();
  const hazard = LANTERN_LEVEL.hazards[0];
  game.player.x = hazard.x - PLAYER_WIDTH / 2;
  game.elapsed = hazard.period / 4 - 1;
  assert.equal(updateLanternGame(game, {}, 1).failure, "hazard");
  game.elapsed = hazard.period * 3 / 4 - 1;
  assert.equal(updateLanternGame(game, {}, 1).failure, undefined);
});

test("the bonus level uses its own collision, world boundary and camera instead of the castle map", () => {
  const game = createLanternGame();
  Object.assign(game.player, { x: 1150, y: 300, onGround: false, vy: 2 });
  advance(game);
  assert.equal(game.player.onGround, false, "the river must not collide with level-one ground");
  game.lit = new Set([0, 1, 2]);
  Object.assign(game.player, { x: LANTERN_LEVEL.worldWidth - PLAYER_WIDTH, y: 50, onGround: false, vy: 0 });
  advance(game, { right: true });
  assert.equal(game.player.x, LANTERN_LEVEL.worldWidth - PLAYER_WIDTH);
  for (const width of [280, 720, 1200]) {
    assert.equal(getCameraX(LANTERN_LEVEL.worldWidth - 10, width, LANTERN_LEVEL.worldWidth), LANTERN_LEVEL.worldWidth - width);
  }
});

test("every checkpoint has safe ground and remains outside the moving hazards throughout a full cycle", () => {
  for (const point of LANTERN_LEVEL.checkpoints) {
    assert.ok(LANTERN_LEVEL.platforms.some(platform => platform.y === 330
      && point.respawnX >= platform.x && point.respawnX + PLAYER_WIDTH <= platform.x + platform.w));
    const game = createLanternGame();
    game.checkpoint = point.respawnX;
    respawnLanternGame(game);
    for (let frame = 0; frame < 420; frame++) advance(game);
  }
});

test("the upper bridge has a climbable return route if an earlier lantern was missed", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createLanternGame();
    Object.assign(game.player, { x: 4270, y: 330 - PLAYER_HEIGHT });
    until(game, () => game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - 145) < 0.01,
      () => ({ up: true }), delta);
    walk(game, 4140, delta);
    jumpTo(game, 4020, 185, delta);
    jumpTo(game, 3925, 165, delta);
    jumpTo(game, 3780, 135, delta);
    walk(game, 3430, delta);
    until(game, () => game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - 330) < 0.01, undefined, delta);
    assert.ok(game.player.x > 3220 && game.player.x + PLAYER_WIDTH < 3740);
  }
});
