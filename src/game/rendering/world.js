import { WIDTH } from "../constants";
import { getCameraX } from "./viewport";
import { drawBackground } from "./background";
import { drawTerrain } from "./terrain";
import { drawMovingPlatforms } from "./bonusObjects";
import { drawCollectibles, drawEnemies } from "./objects";
import { drawFlagPole } from "./flag";
import { drawPlayer } from "./characters";
import { drawBackgroundMemories } from "./memories";
import { drawCheckpoints } from "./checkpoints";

// Level 1 berakhir di bendera; pertemuan dan istana hanya ada di Level 3.
export function drawWorld(ctx, game, time, sprites, viewport = { width: WIDTH, scale: 1 }, memories = []) {
  const cameraX = getCameraX(game.player.x, viewport.width);
  drawBackground(ctx, cameraX, viewport.width);
  ctx.save();
  ctx.translate(-cameraX, 0);
  drawBackgroundMemories(ctx, cameraX, viewport.width, memories);
  drawTerrain(ctx);
  drawMovingPlatforms(ctx, game.movingPlatforms ?? []);
  drawCheckpoints(ctx, game, time);
  drawCollectibles(ctx, game, time);
  drawEnemies(ctx, game.enemies, time);
  drawFlagPole(ctx, game);
  const checkpointAge = time - (game.checkpointCelebration?.startedAt ?? -Infinity);
  drawPlayer(ctx, game.player, time, sprites, {
    finishStep: game.finishStep,
    failed: Boolean(game.failureType),
    celebrating: checkpointAge >= 0 && checkpointAge < 1000
  });
  ctx.restore();
}
