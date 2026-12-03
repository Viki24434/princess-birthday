import { PLAYER_WIDTH, PLAYER_HEIGHT } from "../constants.js";
import { LANTERN_LEVEL } from "../levels/level2.js";

export function getSecretArea(game) {
  return game.level === 2 ? LANTERN_LEVEL.secret : null;
}

export function revealSecret(game) {
  const area = getSecretArea(game);
  if (!area || game.secretRevealed || game.secretFound) return false;
  const centerX = game.player.x + PLAYER_WIDTH / 2;
  const centerY = game.player.y + PLAYER_HEIGHT / 2;
  const { heart, revealDistance } = area;
  if (Math.abs(centerX - heart.x) > revealDistance.x || Math.abs(centerY - heart.y) > revealDistance.y) return false;
  game.secretRevealed = true;
  return true;
}

export function collectSecret(game) {
  const area = getSecretArea(game);
  if (!area || game.secretFound) return false;
  revealSecret(game);
  if (!game.secretRevealed) return false;
  const centerX = game.player.x + PLAYER_WIDTH / 2;
  const centerY = game.player.y + PLAYER_HEIGHT / 2;
  if (Math.abs(centerX - area.heart.x) >= 24 || Math.abs(centerY - area.heart.y) >= 30) return false;
  game.secretFound = true;
  return true;
}
