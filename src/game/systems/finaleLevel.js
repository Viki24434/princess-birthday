import { HEIGHT, PLAYER_WIDTH, PLAYER_HEIGHT } from "../constants.js";
import { FINALE_LEVEL } from "../levels/level3.js";
import { createGame, respawnPlayer } from "../engine/gameState.js";
import { updatePlayer } from "../engine/physics.js";
import { createMovingPlatforms, updateMovingPlatforms } from "./movingPlatforms.js";
import { resolveEnemyContact } from "../entities/enemies.js";
import { createFinaleEnemies, updateFinaleEnemies } from "../entities/finaleEnemies.js";
import { getPlayerBounds } from "../engine/playerBounds.js";
import { overlaps } from "../engine/collision.js";
import { beginFinishSequence, updateFinishSequence } from "./finishSequence.js";
import { didPlayerJump } from "../engine/playerEvents.js";

export const FINALE_CELEBRATION = 180;

export function createFinaleGame() {
  return {
    ...createGame(), level: 3, elapsed: 0, highestX: 55, percent: 0, warnedGate: null,
    movingPlatforms: createMovingPlatforms(FINALE_LEVEL.movingPlatforms), enemies: createFinaleEnemies(FINALE_LEVEL.enemies),
    partner: { ...FINALE_LEVEL.partner,
      w: PLAYER_WIDTH, h: PLAYER_HEIGHT, facing: "kiri", vx: 0, holdingHands: false }
  };
}

export function respawnFinaleGame(game) {
  respawnPlayer(game);
  game.warnedGate = null;
}

export function isFinaleGateOpen(gate, elapsed) {
  return ((elapsed + gate.offset) % gate.period + gate.period) % gate.period < gate.openFor;
}

export function getFinaleWind(player) {
  if (player.onLadder) return 0;
  const centerX = player.x + PLAYER_WIDTH / 2;
  const centerY = player.y + PLAYER_HEIGHT / 2;
  return FINALE_LEVEL.winds.find(wind => centerX >= wind.x && centerX <= wind.x + wind.w
    && centerY >= wind.y && centerY <= wind.y + wind.h)?.strength || 0;
}

function springAt(player) {
  if (!player.onGround) return null;
  const centerX = player.x + PLAYER_WIDTH / 2;
  return FINALE_LEVEL.springs.find(spring => centerX >= spring.x && centerX <= spring.x + spring.w
    && Math.abs(player.y + PLAYER_HEIGHT - spring.y) < 3);
}

function resolveGates(game, previousX, events) {
  const player = game.player;
  const bounds = getPlayerBounds(player);
  for (const gate of FINALE_LEVEL.gates) {
    if (game.warnedGate === gate.id && (player.x >= gate.x + gate.w || player.x + PLAYER_WIDTH < gate.x - 5)) {
      game.warnedGate = null;
      events.passedGate = true;
    }
    if (isFinaleGateOpen(gate, game.elapsed) || bounds.y + bounds.h <= gate.y || bounds.y >= gate.y + gate.h) continue;
    let blocked = false;
    if (previousX + PLAYER_WIDTH <= gate.x + 0.01 && player.x + PLAYER_WIDTH > gate.x) {
      player.x = gate.x - PLAYER_WIDTH;
      blocked = true;
    } else if (previousX >= gate.x + gate.w - 0.01 && player.x < gate.x + gate.w) {
      player.x = gate.x + gate.w;
      blocked = true;
    }
    // Jika gerbang menutup saat pemain sedang melintas, biarkan ia keluar dengan aman.
    if (blocked) {
      player.vx = 0;
      if (game.warnedGate !== gate.id) events.blocked = true;
      game.warnedGate = gate.id;
    }
  }
}

export function updateFinaleGame(game, controls, delta) {
  game.elapsed += delta;
  if (game.finishStep) {
    return { won: updateFinishSequence(game, delta) };
  }
  const events = {};
  const player = game.player;
  const previousPlayer = { x: player.x, y: player.y, onGround: player.onGround, onLadder: player.onLadder };
  const previousX = player.x;
  const launch = springAt(player);
  updateMovingPlatforms(game.movingPlatforms, delta);
  updateFinaleEnemies(game.enemies, game.elapsed, delta);
  updatePlayer(player, controls, delta, game.movingPlatforms, FINALE_LEVEL, { windX: getFinaleWind(player) });
  const spring = launch || springAt(player);
  if (spring) {
    player.y = spring.y - PLAYER_HEIGHT;
    player.vy = -spring.force;
    player.onGround = false;
    player.onLadder = false;
    player.crouching = false;
    player.supportingPlatformId = null;
    events.spring = true;
  }
  events.jumped = didPlayerJump(previousPlayer, player);
  resolveGates(game, previousX, events);
  if (player.y > HEIGHT + 50) return { failure: "fall" };
  if (resolveEnemyContact(player, FINALE_LEVEL.spikes, previousPlayer).hit) return { failure: "hazard" };
  const contact = resolveEnemyContact(player, game.enemies, previousPlayer);
  if (contact.hit) return { failure: "mob" };
  if (contact.stomped) events.stomped = contact.stomped;
  for (const checkpoint of FINALE_LEVEL.checkpoints) {
    if (player.onGround && player.x >= checkpoint.x && game.checkpoint < checkpoint.respawnX) {
      game.checkpoint = checkpoint.respawnX;
      events.checkpoint = true;
    }
  }
  const goal = FINALE_LEVEL.goal;
  const flag = FINALE_LEVEL.flag;
  const touchedFlag = overlaps(getPlayerBounds(player), {
    x: flag.x - 10, y: flag.top, w: 24, h: flag.bottom - flag.top
  });
  // Tangkap tiang saat disentuh, termasuk ketika pemain masih melompat dari tangga.
  const landedBeyondFlag = player.onGround && Math.abs(player.y + PLAYER_HEIGHT - goal.surfaceY) < 1
    && player.x >= goal.x + 10;
  if (touchedFlag || landedBeyondFlag) {
    beginFinishSequence(game);
    events.finish = true;
  }
  game.highestX = Math.max(game.highestX, player.x);
  const percent = game.finishStep ? 100 : Math.min(99, Math.floor((game.highestX - 55) / (goal.x + 16 - 55) * 100));
  if (percent !== game.percent) {
    game.percent = percent;
    events.progress = percent;
  }
  return events;
}
