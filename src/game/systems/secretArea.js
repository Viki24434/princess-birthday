import { PLAYER_WIDTH, PLAYER_HEIGHT } from "../constants.js";
import { SECRET_AREA } from "../levels/level1.js";

export function revealSecret(game) {
  if (game.secretRevealed || game.secretFound) return false;
  const centerX = game.player.x + PLAYER_WIDTH / 2;
  const centerY = game.player.y + PLAYER_HEIGHT / 2;
  const { heart, revealDistance } = SECRET_AREA;
  if (Math.abs(centerX - heart.x) > revealDistance.x || Math.abs(centerY - heart.y) > revealDistance.y) return false;
  game.secretRevealed = true;
  return true;
}

export function collectSecret(game) {
  if (game.secretFound) return false;
  revealSecret(game);
  if (!game.secretRevealed) return false;
  const centerX = game.player.x + PLAYER_WIDTH / 2;
  const centerY = game.player.y + PLAYER_HEIGHT / 2;
  if (Math.abs(centerX - SECRET_AREA.heart.x) >= 24 || Math.abs(centerY - SECRET_AREA.heart.y) >= 30) return false;
  game.secretFound = true;
  return true;
}
