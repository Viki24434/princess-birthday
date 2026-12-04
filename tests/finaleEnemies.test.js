import test from "node:test";
import assert from "node:assert/strict";
import { PLAYER_HEIGHT } from "../src/game/constants.js";
import { FINALE_LEVEL } from "../src/game/levels/level3.js";
import { STOMP_BOUNCE } from "../src/game/entities/enemies.js";
import { createFinaleEnemies, updateFinaleEnemies, getChargerPose } from "../src/game/entities/finaleEnemies.js";
import { createFinaleGame, updateFinaleGame, respawnFinaleGame } from "../src/game/systems/finaleLevel.js";

test("the finale includes the original green and spiked mobs plus flying bats and charging beetles", () => {
  const game = createFinaleGame();
  assert.equal(game.enemies.length, 15);
  assert.deepEqual([...new Set(game.enemies.map(enemy => enemy.kind))].sort(), ["bat", "charger", "slime", "spiked"]);
  assert.equal(new Set(game.enemies.map(enemy => enemy.id)).size, game.enemies.length);
  game.enemies[0].defeated = true;
  assert.equal(createFinaleGame().enemies[0].defeated, false);
  assert.equal(FINALE_LEVEL.enemies[0].defeated, undefined);
});

test("stomping an original green mob in the finale bounces the player and emits a stomp event", () => {
  const game = createFinaleGame();
  const enemy = game.enemies.find(item => item.kind === "slime");
  Object.assign(game.player, { x: enemy.x + 3, y: enemy.y - PLAYER_HEIGHT - 2, vy: 8, onGround: false });
  const events = updateFinaleGame(game, {}, 1);
  assert.equal(events.failure, undefined);
  assert.equal(events.stomped, 1);
  assert.equal(enemy.defeated, true);
  assert.equal(game.player.vy, STOMP_BOUNCE);
  assert.equal(game.player.onGround, false);
  respawnFinaleGame(game);
  assert.equal(enemy.defeated, true, "retrying must not revive a mob that has already been stomped");
});

test("spiked, flying and charging mobs hurt even when the player tries to stomp them", () => {
  for (const kind of ["spiked", "bat", "charger"]) {
    const game = createFinaleGame();
    const enemy = game.enemies.find(item => item.kind === kind);
    Object.assign(game.player, { x: enemy.x + 2, y: enemy.y - PLAYER_HEIGHT - 2, vy: 8, onGround: false });
    assert.equal(updateFinaleGame(game, {}, 1).failure, "mob", `${kind} must not be stompable`);
    assert.equal(enemy.defeated, false);
  }
});

test("bats move on both axes and the new mobs follow the same positions at different frame rates", () => {
  const snapshots = [];
  for (const delta of [0.5, 1, 2]) {
    const enemies = createFinaleEnemies(FINALE_LEVEL.enemies);
    const bat = enemies.find(enemy => enemy.kind === "bat");
    const start = { x: bat.x, y: bat.y };
    for (let elapsed = delta; elapsed <= 120; elapsed += delta) {
      updateFinaleEnemies(enemies, elapsed, delta);
      for (const enemy of enemies) {
        assert.ok(Number.isFinite(enemy.x) && Number.isFinite(enemy.y));
        assert.ok(enemy.x >= enemy.minX && enemy.x <= enemy.maxX);
      }
    }
    assert.notEqual(bat.x, start.x);
    assert.notEqual(bat.y, start.y);
    snapshots.push(enemies.filter(enemy => enemy.kind === "bat" || enemy.kind === "charger")
      .map(({ x, y }) => ({ x, y })));
  }
  assert.deepEqual(snapshots[0], snapshots[1]);
  assert.deepEqual(snapshots[1], snapshots[2]);
});

test("a charger holds its position while warning, charges, and warns again before charging back", () => {
  const enemy = FINALE_LEVEL.enemies.find(item => item.kind === "charger");
  const pose = step => getChargerPose(enemy, step * enemy.legDuration - enemy.offset);
  assert.deepEqual(pose(0.5), { x: enemy.minX, dir: 1, mode: "warning" });
  assert.deepEqual(pose(1.5), { x: (enemy.minX + enemy.maxX) / 2, dir: 1, mode: "charging" });
  assert.deepEqual(pose(3.5), { x: enemy.maxX, dir: -1, mode: "warning" });
  assert.deepEqual(pose(4.5), { x: (enemy.minX + enemy.maxX) / 2, dir: -1, mode: "charging" });
  assert.equal(pose(6).x, enemy.minX);
});

test("touching a spike bed causes a trap failure while clearing it with a real jump is safe", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createFinaleGame();
    Object.assign(game.player, { x: 121, y: 330 - PLAYER_HEIGHT });
    assert.equal(updateFinaleGame(game, { right: true }, delta).failure, "hazard");
    Object.assign(game.player, { x: 110, y: 330 - PLAYER_HEIGHT, onGround: true, vy: 0 });
    for (let frame = 0; frame < 120; frame++) {
      const events = updateFinaleGame(game, { right: game.player.x < 225, jump: frame === 0 }, delta);
      assert.equal(events.failure, undefined);
      if (frame > 0 && game.player.onGround) break;
    }
    assert.ok(game.player.x >= 195, "the player must land beyond the spikes");
    assert.equal(game.player.onGround, true);
  }
});

test("enemies stop moving and cannot cause a late failure during the final celebration", () => {
  const game = createFinaleGame();
  Object.assign(game.player, { x: FINALE_LEVEL.goal.x + 16, y: FINALE_LEVEL.goal.surfaceY - PLAYER_HEIGHT });
  assert.equal(updateFinaleGame(game, {}, 1).finish, true);
  const enemies = structuredClone(game.enemies);
  let won = false;
  for (let frame = 0; frame < 1500 && !won; frame++) {
    const events = updateFinaleGame(game, {}, 1);
    assert.equal(events.failure, undefined);
    won = Boolean(events.won);
  }
  assert.equal(won, true);
  assert.deepEqual(game.enemies, enemies);
});
