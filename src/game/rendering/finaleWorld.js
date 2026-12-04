import { HEIGHT } from "../constants";
import { FINALE_LEVEL } from "../levels/level3";
import { isFinaleGateOpen } from "../systems/finaleLevel";
import { getCameraX } from "./viewport";
import { drawPlayer, drawPartner, drawHoldingHands } from "./characters";
import { drawFinaleMobs } from "./finaleMobs";

function drawDawn(ctx, width, cameraX) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#C9D8F2");
  sky.addColorStop(0.62, "#F5D9DB");
  sky.addColorStop(1, "#FFF0CC");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, HEIGHT);
  const sunX = width - 85;
  const glow = ctx.createRadialGradient(sunX, 90, 12, sunX, 90, 100);
  glow.addColorStop(0, "#FFF3CFCC");
  glow.addColorStop(1, "#FFF3CF00");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 100, -10, 200, 200);
  ctx.fillStyle = "#FFF3D8";
  ctx.beginPath(); ctx.arc(sunX, 90, 29, 0, Math.PI * 2); ctx.fill();
  for (let index = -1; index < width / 220 + 2; index++) {
    const x = index * 220 - cameraX * 0.15 % 220;
    ctx.fillStyle = index % 2 ? "#B5BDDB" : "#C7C6DF";
    ctx.beginPath(); ctx.moveTo(x - 70, 400); ctx.lineTo(x + 80, 205 + index % 3 * 22);
    ctx.lineTo(x + 250, 400); ctx.fill();
    ctx.fillStyle = "#F7EEEF99";
    ctx.beginPath(); ctx.moveTo(x + 38, 262 + index % 3 * 22); ctx.lineTo(x + 80, 205 + index % 3 * 22);
    ctx.lineTo(x + 132, 267 + index % 3 * 22); ctx.lineTo(x + 82, 251 + index % 3 * 22); ctx.fill();
  }
}

function drawIsland(ctx, platform) {
  if (platform.y < 330) {
    ctx.fillStyle = "#B2B6CF";
    ctx.beginPath(); ctx.moveTo(platform.x + 3, platform.y + 10);
    ctx.lineTo(platform.x + platform.w * 0.35, platform.y + 44);
    ctx.lineTo(platform.x + platform.w * 0.7, platform.y + 34);
    ctx.lineTo(platform.x + platform.w - 3, platform.y + 10); ctx.fill();
  }
  ctx.fillStyle = "#B8B1C4";
  ctx.beginPath(); ctx.roundRect(platform.x, platform.y, platform.w, platform.h, 5); ctx.fill();
  ctx.fillStyle = "#E6DECB";
  ctx.fillRect(platform.x + 2, platform.y, platform.w - 4, 7);
  ctx.fillStyle = "#A9BEAE";
  ctx.fillRect(platform.x + 4, platform.y, platform.w - 8, 3);
}

function drawWind(ctx, wind, time) {
  ctx.save();
  ctx.beginPath(); ctx.rect(wind.x, wind.y, wind.w, wind.h); ctx.clip();
  ctx.strokeStyle = "#FFFFFF9C";
  ctx.lineWidth = 1.8;
  const shift = time / 45 * Math.sign(wind.strength) % 95;
  for (let row = 0; row < 4; row++) {
    for (let offset = -95; offset < wind.w + 95; offset += 95) {
      const x = wind.x + offset + shift;
      const y = wind.y + 30 + row * 52;
      const direction = Math.sign(wind.strength);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 26, y - 8, x + 52, y); ctx.stroke();
      const tip = x + (direction > 0 ? 52 : 0);
      ctx.beginPath(); ctx.moveTo(tip - direction * 6, y - 4); ctx.lineTo(tip, y);
      ctx.lineTo(tip - direction * 6, y + 4); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCloud(ctx, platform) {
  ctx.fillStyle = "#F8F6FF";
  ctx.beginPath(); ctx.roundRect(platform.x, platform.y, platform.w, 18, 9); ctx.fill();
  for (const [fraction, radius] of [[0.2, 13], [0.46, 18], [0.73, 14]]) {
    ctx.beginPath(); ctx.ellipse(platform.x + platform.w * fraction, platform.y + 15,
      radius, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#A6B6D0";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(platform.x + 8, platform.y + 2); ctx.lineTo(platform.x + platform.w - 8, platform.y + 2); ctx.stroke();
}

function drawGate(ctx, gate, elapsed) {
  const open = isFinaleGateOpen(gate, elapsed);
  ctx.fillStyle = "#9A90AE";
  for (const x of [gate.x - 5, gate.x + gate.w + 2]) ctx.fillRect(x, gate.y, 4, gate.h);
  ctx.fillStyle = open ? "#8BAF99" : "#D2A47D";
  ctx.beginPath(); ctx.roundRect(gate.x - 8, gate.y - 10, gate.w + 16, 12, 5); ctx.fill();
  ctx.fillStyle = open ? "#E8F9D7" : "#FFF0CC";
  ctx.beginPath(); ctx.arc(gate.x + gate.w / 2, gate.y - 4, 3, 0, Math.PI * 2); ctx.fill();
  if (!open) {
    ctx.fillStyle = "#E1AD8B88";
    ctx.fillRect(gate.x, gate.y, gate.w, gate.h);
    ctx.strokeStyle = "#FFF0D9";
    ctx.lineWidth = 1;
    for (let y = gate.y + 9; y < gate.y + gate.h; y += 18) {
      ctx.beginPath(); ctx.moveTo(gate.x, y); ctx.lineTo(gate.x + gate.w, y + 8); ctx.stroke();
    }
  }
}

function drawCelebration(ctx, goal, time) {
  for (let burst = 0; burst < 4; burst++) {
    const progress = (time / 1400 + burst * 0.27) % 1;
    const centerX = goal.x - 100 + burst * 65;
    const centerY = 48 + burst % 2 * 42;
    ctx.globalAlpha = (1 - progress) * 0.85;
    ctx.fillStyle = ["#D58EAC", "#F0C773", "#9AAED9", "#C7A0D3"][burst];
    for (let index = 0; index < 18; index++) {
      const angle = index / 18 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(centerX + Math.cos(angle) * progress * 64,
        centerY + Math.sin(angle) * progress * 52 + progress * progress * 15, 2.1, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawFinaleWorld(ctx, game, time, sprites, viewport) {
  const cameraX = getCameraX(game.player.x, viewport.width, FINALE_LEVEL.worldWidth);
  drawDawn(ctx, viewport.width, cameraX);
  ctx.save();
  ctx.translate(-cameraX, 0);
  for (const wind of FINALE_LEVEL.winds) drawWind(ctx, wind, time);
  for (const platform of FINALE_LEVEL.platforms) drawIsland(ctx, platform);
  for (const bed of FINALE_LEVEL.spikes) {
    ctx.fillStyle = "#A17791";
    ctx.fillRect(bed.x, bed.y + bed.h - 3, bed.w, 3);
    for (let x = bed.x; x < bed.x + bed.w; x += 12) {
      ctx.fillStyle = "#EAD4DC"; ctx.strokeStyle = "#9C728D"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, bed.y + bed.h); ctx.lineTo(x + 5, bed.y);
      ctx.lineTo(Math.min(x + 11, bed.x + bed.w), bed.y + bed.h); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  for (const ladder of FINALE_LEVEL.ladders) {
    ctx.strokeStyle = "#B3A0AE";
    ctx.lineWidth = 4;
    for (const x of [ladder.x + 4, ladder.x + ladder.w - 4]) {
      ctx.beginPath(); ctx.moveTo(x, ladder.y); ctx.lineTo(x, ladder.y + ladder.h); ctx.stroke();
    }
    for (let y = ladder.y + 10; y < ladder.y + ladder.h; y += 14) {
      ctx.beginPath(); ctx.moveTo(ladder.x + 4, y); ctx.lineTo(ladder.x + ladder.w - 4, y); ctx.stroke();
    }
  }
  for (const cloud of game.movingPlatforms) {
    ctx.save();
    ctx.strokeStyle = "#9AAAC177";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 7]);
    ctx.beginPath(); ctx.moveTo(cloud.startX + cloud.w / 2, cloud.startY + 8);
    ctx.lineTo(cloud.targetX + cloud.w / 2, cloud.targetY + 8); ctx.stroke();
    ctx.restore();
    drawCloud(ctx, cloud);
  }
  for (const spring of FINALE_LEVEL.springs) {
    ctx.fillStyle = "#8FAFC5";
    ctx.beginPath(); ctx.roundRect(spring.x, spring.y - 9, spring.w, 9, 4); ctx.fill();
    ctx.strokeStyle = "#EEF8FF";
    ctx.lineWidth = 2;
    const x = spring.x + spring.w / 2;
    ctx.beginPath(); ctx.moveTo(x - 6, spring.y - 16); ctx.lineTo(x, spring.y - 22);
    ctx.lineTo(x + 6, spring.y - 16); ctx.stroke();
  }
  for (const gate of FINALE_LEVEL.gates) drawGate(ctx, gate, game.elapsed);
  for (const checkpoint of FINALE_LEVEL.checkpoints) {
    const active = game.checkpoint >= checkpoint.respawnX;
    ctx.fillStyle = active ? "#8CA68D" : "#ADA3B8";
    ctx.fillRect(checkpoint.x, 307, 3, 23);
    ctx.beginPath(); ctx.moveTo(checkpoint.x + 3, 307); ctx.lineTo(checkpoint.x + 21, 312);
    ctx.lineTo(checkpoint.x + 3, 318); ctx.fill();
  }
  const goal = FINALE_LEVEL.goal;
  ctx.strokeStyle = "#C5A165";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(goal.x, goal.y, goal.w, goal.h, [34, 34, 0, 0]); ctx.stroke();
  ctx.fillStyle = "#FFF1CB88"; ctx.fill();
  ctx.fillStyle = "#B79657";
  ctx.font = "26px Georgia"; ctx.textAlign = "center"; ctx.fillText("✦", goal.x + goal.w / 2, goal.y - 14);
  if (game.finishStep) drawCelebration(ctx, goal, time);
  drawFinaleMobs(ctx, game.enemies, time);
  const expression = { celebrating: Boolean(game.finishStep), failed: Boolean(game.failureType) };
  drawPartner(ctx, time, sprites, game.partner, expression);
  drawPlayer(ctx, game.player, time, sprites, expression);
  if (game.finishStep) drawHoldingHands(ctx, game.player, game.partner);
  ctx.restore();
}
