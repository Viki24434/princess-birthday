import test from "node:test";
import assert from "node:assert/strict";
import { PLAYER_HEIGHT, PLAYER_SPEED, CROUCH_HEIGHT, CROUCH_SPEED_RATIO } from "../src/game/constants.js";
import { createGame, respawnPlayer } from "../src/game/engine/gameState.js";
import { updatePlayer } from "../src/game/engine/physics.js";
import { getPlayerBounds } from "../src/game/engine/playerBounds.js";
import { createMovingPlatforms, updateMovingPlatforms } from "../src/game/systems/movingPlatforms.js";
import { createLanternGame, updateLanternGame } from "../src/game/systems/lanternLevel.js";
import { createFinaleGame, updateFinaleGame } from "../src/game/systems/finaleLevel.js";
import { updateFinaleEnemies } from "../src/game/entities/finaleEnemies.js";
import { LANTERN_LEVEL } from "../src/game/levels/level2.js";

const flat = { worldWidth: 900, platforms: [{ x: 0, y: 330, w: 900, h: 70 }], stairs: [], ladders: [] };

test("holding Down reduces body height without moving the feet, and releasing it restores standing immediately", () => {
  for (const delta of [0.5, 1, 2]) {
    const player = createGame().player;
    const feet = player.y + PLAYER_HEIGHT;
    updatePlayer(player, { down: true }, delta, [], flat);
    assert.equal(player.crouching, true);
    assert.equal(getPlayerBounds(player).h, CROUCH_HEIGHT);
    assert.equal(getPlayerBounds(player).y + CROUCH_HEIGHT, feet);
    assert.equal(player.y + PLAYER_HEIGHT, feet);
    updatePlayer(player, {}, delta, [], flat);
    assert.equal(player.crouching, false);
    assert.equal(getPlayerBounds(player).h, PLAYER_HEIGHT);
    assert.equal(player.y + PLAYER_HEIGHT, feet);
  }
});

test("crouch walking is slower in both directions while the wind still applies its full push", () => {
  for (const delta of [0.5, 1, 2]) for (const direction of [-1, 1]) {
    const player = { ...createGame().player, x: 300 };
    const controls = { down: true, left: direction < 0, right: direction > 0 };
    updatePlayer(player, controls, delta, [], flat, { windX: 1.8 });
    const expected = direction * PLAYER_SPEED * CROUCH_SPEED_RATIO + 1.8;
    assert.ok(Math.abs(player.vx - expected) < 0.000001);
    assert.ok(Math.abs(player.x - 300 - expected * delta) < 0.000001);
    assert.equal(player.onGround, true);
  }
});

test("jumping stands up even with Down held; Down in midair only crouches after landing", () => {
  const player = createGame().player;
  updatePlayer(player, { down: true }, 1, [], flat);
  updatePlayer(player, { down: true, jump: true }, 1, [], flat);
  assert.equal(player.crouching, false);
  assert.equal(player.onGround, false);
  assert.ok(player.vy < 0);
  let landed = false;
  for (let frame = 0; frame < 100; frame++) {
    updatePlayer(player, { down: true }, 1, [], flat);
    if (player.onGround) { landed = true; break; }
    assert.equal(player.crouching, false);
  }
  assert.equal(landed, true);
  assert.equal(player.crouching, true);
});

test("Down on a ladder descends instead of crouching, and Down at its bottom can crouch", () => {
  const ladder = LANTERN_LEVEL.ladders[0];
  const player = { ...createGame().player, x: ladder.x, y: ladder.y - PLAYER_HEIGHT };
  updatePlayer(player, { down: true }, 1, [], LANTERN_LEVEL);
  assert.equal(player.onLadder, true);
  assert.equal(player.crouching, false);
  assert.ok(player.y > ladder.y - PLAYER_HEIGHT);
  Object.assign(player, { y: 330 - PLAYER_HEIGHT, onGround: true, onLadder: false });
  updatePlayer(player, { down: true }, 1, [], LANTERN_LEVEL);
  assert.equal(player.onLadder, false);
  assert.equal(player.crouching, true);
});

test("crouching keeps the player carried by a moving platform without shifting the feet", () => {
  const platforms = createMovingPlatforms([{ id: "test-lift", x: 100, y: 250,
    targetX: 200, targetY: 225, w: 120, h: 16, period: 120 }]);
  const player = { ...createGame().player, x: 130, y: 250 - PLAYER_HEIGHT, supportingPlatformId: "test-lift" };
  for (let frame = 0; frame < 120; frame++) {
    updateMovingPlatforms(platforms, 1);
    updatePlayer(player, { down: true }, 1, platforms, { ...flat, platforms: [] });
    assert.equal(player.crouching, true);
    assert.equal(player.supportingPlatformId, "test-lift");
    assert.ok(Math.abs(player.y + PLAYER_HEIGHT - platforms[0].y) < 0.000001);
  }
});

test("a real finale bat can pass over a crouching player while the same encounter hits a standing player", () => {
  for (const down of [false, true]) {
    const game = createFinaleGame();
    game.elapsed = 180;
    updateFinaleEnemies(game.enemies, game.elapsed, 0);
    const bat = game.enemies.find(enemy => enemy.id === "dawn-bat-3");
    Object.assign(game.player, { x: bat.x, y: 330 - PLAYER_HEIGHT, onGround: true });
    assert.equal(updateFinaleGame(game, { down }, 1).failure, down ? undefined : "mob");
  }
});

test("ducking below a lantern-level orb works, but ground mobs and spike beds still hurt", () => {
  for (const down of [false, true]) {
    const game = createLanternGame();
    game.elapsed = 42;
    Object.assign(game.player, { x: 3355, y: 330 - PLAYER_HEIGHT });
    assert.equal(updateLanternGame(game, { down }, 1).failure, down ? undefined : "hazard");
  }
  const spikes = createFinaleGame();
  Object.assign(spikes.player, { x: 155, y: 330 - PLAYER_HEIGHT });
  assert.equal(updateFinaleGame(spikes, { down: true }, 1).failure, "hazard");
  const slime = createFinaleGame();
  Object.assign(slime.player, { x: 280, y: 330 - PLAYER_HEIGHT });
  assert.equal(updateFinaleGame(slime, { down: true }, 1).failure, "mob");
});

test("retrying or restarting clears the crouching pose", () => {
  const game = createGame();
  game.player.crouching = true;
  respawnPlayer(game);
  assert.equal(game.player.crouching, false);
  assert.equal(createGame().player.crouching, false);
});
