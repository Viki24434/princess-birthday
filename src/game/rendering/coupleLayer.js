import { HEIGHT } from "../constants";
import { drawPlayer, drawPartner, drawHoldingHands } from "./characters";

let canvas;
let context;

// Gabungkan kedua karakter sebelum fade agar kepala dan badan memudar serempak.
export function drawCoupleLayer(ctx, game, time, sprites, cameraX, viewport) {
  if (!canvas) {
    canvas = document.createElement("canvas");
    context = canvas.getContext("2d");
  }
  if (!context) return;
  const scale = viewport.scale || 1;
  const width = Math.round(viewport.width * scale);
  const height = Math.round(HEIGHT * scale);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  context.save();
  context.scale(scale, scale);
  context.translate(-cameraX, 0);
  const expression = { finishStep: game.finishStep, failed: Boolean(game.failureType) };
  drawPartner(context, time, sprites, game.partner, expression);
  drawPlayer(context, game.player, time, sprites, expression);
  drawHoldingHands(context, game.player, game.partner);
  context.restore();
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, game.coupleOpacity ?? 1));
  ctx.drawImage(canvas, cameraX, 0, viewport.width, HEIGHT);
  ctx.restore();
}
