import test from "node:test";
import assert from "node:assert/strict";
import { PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED } from "../src/game/constants.js";
import { createGame } from "../src/game/engine/gameState.js";
import { updatePlayer } from "../src/game/engine/physics.js";
import { updateMovingPlatforms } from "../src/game/systems/movingPlatforms.js";
import { createFinaleGame } from "../src/game/systems/finaleLevel.js";
import { createLanternGame, respawnLanternGame, updateLanternGame } from "../src/game/systems/lanternLevel.js";
import { collectSecret, revealSecret, getSecretArea } from "../src/game/systems/secretArea.js";
import { LANTERN_LEVEL } from "../src/game/levels/level2.js";

const secret = LANTERN_LEVEL.secret;

function advance(game, controls = {}, delta = 1) {
  const events = updateLanternGame(game, controls, delta);
  assert.equal(events.failure, undefined, `unexpected failure at ${game.player.x}, ${game.player.y}`);
  return events;
}

function steer(game, target, delta) {
  const dx = target - game.player.x;
  return { right: dx > PLAYER_SPEED * delta, left: dx < -PLAYER_SPEED * delta };
}

function until(game, predicate, controls = () => ({}), delta = 1) {
  for (let frame = 0; frame < 1000; frame++) {
    if (predicate()) return;
    advance(game, controls(frame), delta);
  }
  assert.fail(`secret route stalled at ${game.player.x}, ${game.player.y}`);
}

function jumpTo(game, target, surface, delta) {
  for (let frame = 0; frame < 160; frame++) {
    advance(game, { ...steer(game, target, delta), jump: frame === 0 }, delta);
    if (frame > 0 && game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - surface) < 0.01) {
      until(game, () => Math.abs(game.player.x - target) <= PLAYER_SPEED * delta,
        () => steer(game, target, delta), delta);
      return;
    }
  }
  assert.fail(`could not reach secret route platform ${target}, ${surface}`);
}

test("the gold heart can only exist in level two, never in the castle or finale", () => {
  for (const game of [createGame(), createFinaleGame()]) {
    Object.assign(game.player, { x: secret.heart.x - PLAYER_WIDTH / 2, y: secret.heart.y - PLAYER_HEIGHT / 2 });
    assert.equal(getSecretArea(game), null);
    assert.equal(revealSecret(game), false);
    assert.equal(collectSecret(game), false);
    assert.equal(game.secretFound, false);
  }
});

test("ground jumps and taking the main lift do not expose or collect the hidden heart", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createLanternGame();
    // Stand away from the patrolling orb, but still beneath the reveal range.
    Object.assign(game.player, { x: secret.heart.x - 60, y: 330 - PLAYER_HEIGHT });
    for (let frame = 0; frame < 100; frame++) {
      advance(game, { jump: frame === 0 }, delta);
      assert.equal(game.secretRevealed, false);
      assert.equal(game.secretFound, false);
    }
    const lift = game.movingPlatforms.find(platform => platform.id === "moon-lift");
    Object.assign(game.player, { x: lift.x + 35, y: lift.y - PLAYER_HEIGHT,
      onGround: true, vy: 0, supportingPlatformId: lift.id });
    for (let time = 0; time < lift.period; time += delta) {
      advance(game, {}, delta);
      assert.equal(game.secretRevealed, false);
      assert.equal(game.secretFound, false);
    }
  }
});

test("two deliberate backward jumps reach the secret and allow returning to the main route", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createLanternGame();
    const lift = game.movingPlatforms.find(platform => platform.id === "moon-lift");
    Object.assign(game.player, { x: lift.x + 35, y: lift.y - PLAYER_HEIGHT, supportingPlatformId: lift.id });
    until(game, () => lift.y <= 160, undefined, delta);
    jumpTo(game, 3490, 205, delta);
    assert.equal(game.secretRevealed, false, "the first detour alone must not show the reward");
    assert.equal(game.secretFound, false);
    jumpTo(game, secret.heart.x - PLAYER_WIDTH / 2, 110, delta);
    assert.equal(game.secretRevealed, true);
    assert.equal(game.secretFound, true);
    assert.equal(game.lit.size, 0, "the secret must not replace a required lantern");
    assert.equal(collectSecret(game), false, "the reward is only collected once");

    // Releasing movement when its modal opens must leave the player on a safe ledge.
    until(game, () => game.player.onGround, undefined, delta);
    jumpTo(game, 3490, 205, delta);
    until(game, () => lift.y >= 175 && lift.y <= 205, undefined, delta);
    let boarded = false;
    for (let frame = 0; frame < 180; frame++) {
      advance(game, { ...steer(game, lift.x + 35, delta), jump: frame === 0 }, delta);
      if (game.player.supportingPlatformId === lift.id) { boarded = true; break; }
    }
    assert.equal(boarded, true);
    until(game, () => lift.y <= 160, undefined, delta);
    jumpTo(game, 3780, 135, delta);
    assert.equal(game.player.onGround, true);
  }
});

test("even jumping directly from the left edge of the lift cannot skip the intermediate secret platform", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createLanternGame();
    const lift = game.movingPlatforms.find(platform => platform.id === "moon-lift");
    Object.assign(game.player, { x: lift.x + 35, y: lift.y - PLAYER_HEIGHT, supportingPlatformId: lift.id });
    until(game, () => lift.y <= 160, undefined, delta);
    game.player.x = lift.x - PLAYER_WIDTH + 2;
    for (let frame = 0; frame < 100; frame++) {
      updateMovingPlatforms(game.movingPlatforms, delta);
      updatePlayer(game.player, { left: true, jump: frame === 0 }, delta, game.movingPlatforms, LANTERN_LEVEL);
      const onSecretLedge = game.player.onGround && Math.abs(game.player.y + PLAYER_HEIGHT - 110) < 0.01;
      assert.equal(onSecretLedge, false);
      if (game.player.y > 450) break;
    }
  }
});

test("the secret survives a retry while a new profile still starts without discovery", () => {
  const game = createLanternGame();
  Object.assign(game.player, { x: secret.heart.x - PLAYER_WIDTH / 2, y: secret.heart.y - PLAYER_HEIGHT / 2 });
  assert.equal(advance(game).secret, true, "the engine must notify the UI to open the existing secret message");
  assert.equal(advance(game).secret, undefined);
  game.lit.add(0);
  game.checkpoint = 3420;
  respawnLanternGame(game);
  assert.equal(game.secretFound, true);
  assert.equal(game.secretRevealed, true);
  assert.equal(game.lit.size, 1);
  const restarted = createLanternGame();
  assert.equal(restarted.secretFound, false);
  assert.equal(restarted.secretRevealed, false);
});

test("replaying with saved discovery keeps the secret without reopening its message automatically", () => {
  const game = createLanternGame({ secretFound: true });
  assert.equal(game.secretFound, true);
  assert.equal(game.secretRevealed, true);
  assert.equal(game.lit.size, 0, "a saved discovery must not collect required lanterns");
  Object.assign(game.player, { x: secret.heart.x - PLAYER_WIDTH / 2, y: secret.heart.y - PLAYER_HEIGHT / 2 });
  assert.equal(advance(game).secret, undefined);
  respawnLanternGame(game);
  assert.equal(game.secretFound, true);
  assert.equal(game.secretRevealed, true);
});
