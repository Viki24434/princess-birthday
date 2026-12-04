import { HEIGHT, PLAYER_WIDTH, PLAYER_HEIGHT } from "../constants.js";
import { LANTERN_LEVEL } from "../levels/level2.js";
import { createGame, respawnPlayer } from "../engine/gameState.js";
import { updatePlayer } from "../engine/physics.js";
import { createMovingPlatforms, updateMovingPlatforms } from "./movingPlatforms.js";
import { collectSecret } from "./secretArea.js";
import { getPlayerBounds } from "../engine/playerBounds.js";
import { didPlayerJump } from "../engine/playerEvents.js";

export const CRUMBLE_DELAY = 40;
export const CRUMBLE_RECOVERY = 150;
export const LANTERN_CELEBRATION = 120;

function cycleAt(template, elapsed) {
  return ((elapsed + template.offset) % template.period + template.period) % template.period;
}

export function getPulsePlatformState(platform, elapsed) {
  const phase = cycleAt(platform, elapsed);
  const active = phase < platform.solidFor;
  return { active, warning: active && phase >= platform.solidFor - 30,
    remaining: active ? (platform.solidFor - phase) / platform.solidFor
      : (platform.period - phase) / (platform.period - platform.solidFor) };
}

export function getLanternVentState(vent, elapsed) {
  const phase = cycleAt(vent, elapsed);
  return { warning: phase < vent.warningFor,
    active: phase >= vent.warningFor && phase < vent.warningFor + vent.activeFor };
}

export function getLanternPosition(lantern, game) {
  const platform = game.movingPlatforms.find(item => item.id === lantern.platformId);
  return platform ? { x: platform.x + lantern.offsetX, y: platform.y } : lantern;
}

function createCrumblePlatforms() {
  return LANTERN_LEVEL.crumblePlatforms.map(platform => ({
    ...platform, previousY: platform.y, previousX: platform.x,
    dx: 0, dy: 0, active: true, triggered: false, timer: 0
  }));
}

export function createLanternGame({ secretFound = false } = {}) {
  return {
    ...createGame(), level: 2, elapsed: 0, lit: new Set(),
    secretFound: Boolean(secretFound), secretRevealed: Boolean(secretFound),
    movingPlatforms: createMovingPlatforms(LANTERN_LEVEL.movingPlatforms),
    pulsePlatforms: LANTERN_LEVEL.pulsePlatforms.map(platform => ({ ...platform,
      previousX: platform.x, previousY: platform.y, dx: 0, dy: 0 })),
    crumblePlatforms: createCrumblePlatforms(), enemies: []
  };
}

export function respawnLanternGame(game) {
  respawnPlayer(game);
  game.crumblePlatforms = createCrumblePlatforms();
  game.warned = false;
}

export function getLanternHazard(hazard, elapsed) {
  const wave = Math.sin(elapsed / hazard.period * Math.PI * 2 + hazard.phase);
  return { x: hazard.x + wave * hazard.rangeX, y: hazard.y + wave * hazard.rangeY, radius: hazard.radius };
}

function hitsHazard(player, hazard) {
  const bounds = getPlayerBounds(player);
  const closestX = Math.max(bounds.x, Math.min(hazard.x, bounds.x + bounds.w));
  const closestY = Math.max(bounds.y, Math.min(hazard.y, bounds.y + bounds.h));
  return Math.hypot(hazard.x - closestX, hazard.y - closestY) < hazard.radius;
}

export function updateCrumblePlatforms(game, delta) {
  for (const platform of game.crumblePlatforms) {
    if (!platform.triggered && platform.active) continue;
    platform.timer -= delta;
    if (platform.timer > 0) continue;
    if (platform.active) {
      platform.active = false;
      platform.timer = CRUMBLE_RECOVERY;
    } else {
      platform.active = true;
      platform.triggered = false;
      platform.timer = 0;
    }
  }
}

export function updateLanternGame(game, controls, delta) {
  game.elapsed += delta;
  if (game.finishStep === "celebrate") {
    game.finishTimer += delta;
    return { won: game.finishTimer >= LANTERN_CELEBRATION };
  }

  const events = {};
  updateMovingPlatforms(game.movingPlatforms, delta);
  updateCrumblePlatforms(game, delta);
  const solidPulses = game.pulsePlatforms.filter(platform => getPulsePlatformState(platform, game.elapsed).active);
  const before = { y: game.player.y, onGround: game.player.onGround, onLadder: game.player.onLadder };
  updatePlayer(game.player, controls, delta,
    [...game.movingPlatforms, ...solidPulses, ...game.crumblePlatforms.filter(platform => platform.active)], LANTERN_LEVEL);
  const player = game.player;
  events.jumped = didPlayerJump(before, player);

  const fragile = game.crumblePlatforms.find(platform => platform.id === player.supportingPlatformId);
  if (fragile && !fragile.triggered) {
    fragile.triggered = true;
    fragile.timer = CRUMBLE_DELAY;
  }

  if (player.y > HEIGHT + 50) return { failure: "fall" };
  if (LANTERN_LEVEL.hazards.some(hazard => hitsHazard(player, getLanternHazard(hazard, game.elapsed)))) {
    return { failure: "hazard" };
  }
  const bounds = getPlayerBounds(player);
  if (LANTERN_LEVEL.vents.some(vent => getLanternVentState(vent, game.elapsed).active
    && player.x + PLAYER_WIDTH > vent.x && player.x < vent.x + vent.w
    && bounds.y + bounds.h > vent.y - vent.h && bounds.y < vent.y)) {
    return { failure: "hazard" };
  }
  if (collectSecret(game)) {
    events.secret = true;
    return events;
  }

  for (const point of LANTERN_LEVEL.checkpoints) {
    if (player.onGround && player.x >= point.x && game.checkpoint < point.respawnX) {
      game.checkpoint = point.respawnX;
      events.checkpoint = true;
    }
  }
  LANTERN_LEVEL.lanterns.forEach((lantern, index) => {
    const position = getLanternPosition(lantern, game);
    if (!game.lit.has(index) && player.onGround
      && (!lantern.platformId || player.supportingPlatformId === lantern.platformId)
      && Math.abs(player.x + PLAYER_WIDTH / 2 - position.x) < 28
      && Math.abs(player.y + PLAYER_HEIGHT - position.y) < 8) {
      game.lit.add(index);
      events.lit = true;
    }
  });

  const portal = LANTERN_LEVEL.portal;
  if (game.lit.size < LANTERN_LEVEL.lanterns.length && player.x + PLAYER_WIDTH > portal.x) {
    player.x = portal.x - PLAYER_WIDTH;
    player.vx = 0;
    if (!game.warned) events.locked = true;
    game.warned = true;
  } else if (player.x + PLAYER_WIDTH < portal.x - 10) {
    game.warned = false;
  }
  if (game.lit.size === LANTERN_LEVEL.lanterns.length && player.onGround && player.x >= portal.x + 10) {
    game.finishStep = "celebrate";
    player.crouching = false;
    game.finishTimer = 0;
    player.vx = 0;
    events.finish = true;
  }
  return events;
}
