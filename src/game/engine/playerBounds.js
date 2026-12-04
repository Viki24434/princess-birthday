import { PLAYER_WIDTH, PLAYER_HEIGHT, CROUCH_HEIGHT } from "../constants.js";

// Posisi dunia tetap memakai tinggi berdiri agar kaki tidak bergeser saat menunduk.
export function getPlayerBounds(player) {
  const height = player.crouching ? CROUCH_HEIGHT : PLAYER_HEIGHT;
  return { x: player.x, y: player.y + PLAYER_HEIGHT - height, w: PLAYER_WIDTH, h: height };
}
