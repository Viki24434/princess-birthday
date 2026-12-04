import test from "node:test";
import assert from "node:assert/strict";
import { PLAYER_WIDTH, PLAYER_HEIGHT, WORLD_WIDTH } from "../src/game/constants.js";
import { createGame } from "../src/game/engine/gameState.js";
import { FLAG, FINISH_WALK_X } from "../src/game/levels/level1.js";
import { FINALE_LEVEL } from "../src/game/levels/level3.js";
import { beginFinishSequence, updateFinishSequence } from "../src/game/systems/finishSequence.js";
import { createFinaleGame, updateFinaleGame } from "../src/game/systems/finaleLevel.js";
import { getCameraX } from "../src/game/rendering/viewport.js";

test("level one finishes alone after lowering the flag without a meeting, castle entrance or fireworks", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createGame();
    game.player.x = FLAG.x;
    beginFinishSequence(game);
    const visited = new Set();
    let done = false;
    for (let time = 0; time < 300 && !done; time += delta) {
      visited.add(game.finishStep);
      done = updateFinishSequence(game, delta);
    }
    assert.equal(done, true);
    assert.deepEqual([...visited], ["slide", "walk"]);
    assert.equal(game.finishStep, "done");
    assert.equal(game.partner, null);
    assert.equal(game.player.holdingHands, false);
    assert.equal(game.player.x, FINISH_WALK_X);
    assert.ok(game.player.x + PLAYER_WIDTH < WORLD_WIDTH);
    assert.equal(game.fireworks.length, 0);
  }
});

test("the final stairs, flag, meeting area and castle occur in order on safe ground", () => {
  assert.equal(FINALE_LEVEL.stairs.length, 5);
  assert.ok(FINALE_LEVEL.stairs.at(-1).x + FINALE_LEVEL.stairs.at(-1).w < FINALE_LEVEL.flag.x);
  assert.equal(FINALE_LEVEL.flag.x - (FINALE_LEVEL.stairs.at(-1).x + FINALE_LEVEL.stairs.at(-1).w), 190,
    "the flag must retain the original level-one staircase spacing");
  assert.ok(FINALE_LEVEL.flag.x < FINALE_LEVEL.finishWalkX);
  assert.ok(FINALE_LEVEL.finishWalkX + PLAYER_WIDTH < FINALE_LEVEL.partner.x);
  assert.ok(FINALE_LEVEL.partner.x < FINALE_LEVEL.castle.x);
  assert.ok(FINALE_LEVEL.castle.x + 180 < FINALE_LEVEL.worldWidth);
  assert.ok(FINALE_LEVEL.checkpoints.at(-1).x < FINALE_LEVEL.stairs[0].x);
});

test("jumping from the very edge of the last stair catches the flag in midair instead of passing over it", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createFinaleGame();
    const stair = FINALE_LEVEL.stairs.at(-1);
    Object.assign(game.player, { x: stair.x + stair.w - 2, y: stair.y - PLAYER_HEIGHT, onGround: true });
    let caught = false;
    for (let frame = 0; frame < 180; frame++) {
      const events = updateFinaleGame(game, { right: true, jump: frame === 0 }, delta);
      assert.equal(events.failure, undefined);
      if (events.finish) { caught = true; break; }
      assert.ok(game.player.x < FINALE_LEVEL.flag.x, "the player must not get past the flag before contact");
    }
    assert.equal(caught, true);
    assert.equal(game.finishStep, "slide");
    assert.equal(game.player.isFlagSliding, true);
    assert.ok(game.player.y + PLAYER_HEIGHT < 330, "the catch should start before the player lands");
    assert.equal(game.player.x, FINALE_LEVEL.flag.x - PLAYER_WIDTH - 5);
  }
});

test("only level three performs the full meeting, handholding, castle entrance and balcony celebration", () => {
  for (const delta of [0.5, 1, 2]) {
    const game = createFinaleGame();
    Object.assign(game.player, { x: FINALE_LEVEL.goal.x + 16, y: 330 - PLAYER_HEIGHT });
    assert.equal(updateFinaleGame(game, {}, delta).finish, true);
    const visited = new Set();
    let done = false;
    for (let time = 0; time < 1500 && !done; time += delta) {
      visited.add(game.finishStep);
      for (const width of [320, 464, 720]) {
        const camera = getCameraX(game.player.x, width, FINALE_LEVEL.worldWidth);
        for (const actor of [game.player, game.partner]) {
          assert.ok(actor.x >= camera && actor.x + PLAYER_WIDTH <= camera + width,
            `characters must remain visible during ${game.finishStep} at width=${width}`);
        }
      }
      const events = updateFinaleGame(game, {}, delta);
      assert.equal(events.failure, undefined);
      done = Boolean(events.won);
    }
    assert.equal(done, true);
    assert.deepEqual([...visited], ["slide", "walk", "meet", "together", "enter", "appear", "celebrate"]);
    assert.equal(game.finishStep, "done");
    assert.equal(game.percent, 100);
    assert.equal(game.player.holdingHands, true);
    assert.equal(game.partner.holdingHands, true);
    assert.equal(game.player.facing, "depan");
    assert.equal(game.partner.facing, "depan");
    assert.equal(game.player.y + PLAYER_HEIGHT, FINALE_LEVEL.castle.balconyY);
    assert.equal(game.partner.y + PLAYER_HEIGHT, FINALE_LEVEL.castle.balconyY);
    assert.equal(game.coupleOpacity, 1);
    assert.ok(game.fireworks.length > 0);
  }
});
