import { HEIGHT } from "../constants";
import { LANTERN_LEVEL } from "../levels/level2";
import { getLanternHazard, getLanternPosition, getPulsePlatformState, getLanternVentState, CRUMBLE_DELAY } from "../systems/lanternLevel";
import { getCameraX } from "./viewport";
import { drawPlayer } from "./characters";
import { drawMovingPlatforms, drawSecretArea } from "./bonusObjects";

function drawNightSky(ctx, width, cameraX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#19213E");
  sky.addColorStop(1, "#71638B");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, HEIGHT);
  for (let index = 0; index < 42; index++) {
    const x = ((index * 149 + 23 - cameraX * 0.12) % (width + 40) + width + 40) % (width + 40);
    ctx.globalAlpha = 0.4 + (Math.sin(time / 850 + index) + 1) * 0.25;
    ctx.fillStyle = "#FFF2CB";
    ctx.beginPath();
    ctx.arc(x, 20 + index * 37 % 185, index % 5 ? 1 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#FFECCD";
  ctx.beginPath();
  ctx.arc(width - 78, 64, 24, 0, Math.PI * 2);
  ctx.fill();
  for (let index = -1; index < width / 180 + 2; index++) {
    ctx.fillStyle = index % 2 ? "#363C59" : "#42465E";
    ctx.beginPath();
    ctx.ellipse(index * 180 - cameraX * 0.22 % 180, 350, 170, 95, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTile(ctx, tile, fragile = false) {
  if (tile.kind === "tower" || tile.kind === "bridge") {
    ctx.fillStyle = "#655F7A";
    for (const x of [tile.x + 9, tile.x + tile.w - 19]) {
      ctx.fillRect(x, tile.y + tile.h, 10, 330 - tile.y - tile.h);
    }
    ctx.strokeStyle = "#BBA6B8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tile.x + 4, tile.y - 18);
    ctx.quadraticCurveTo(tile.x + tile.w / 2, tile.y - 4, tile.x + tile.w - 4, tile.y - 18);
    ctx.stroke();
    for (const x of [tile.x + 3, tile.x + tile.w - 6]) ctx.fillRect(x, tile.y - 22, 3, 24);
  }
  ctx.fillStyle = fragile ? "#B58B86" : "#716780";
  ctx.beginPath();
  ctx.roundRect(tile.x, tile.y, tile.w, tile.h, 4);
  ctx.fill();
  ctx.fillStyle = fragile ? "#EDD4A4" : "#B3C1AF";
  ctx.fillRect(tile.x + 2, tile.y, tile.w - 4, 5);
  if (fragile) {
    ctx.strokeStyle = "#705568";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tile.x + tile.w * 0.45, tile.y + 3);
    ctx.lineTo(tile.x + tile.w * 0.55, tile.y + 8);
    ctx.lineTo(tile.x + tile.w * 0.4, tile.y + tile.h);
    ctx.stroke();
  }
}

function drawLantern(ctx, lantern, lit, index, time) {
  const x = lantern.x;
  const y = lantern.y - 45;
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 65);
    glow.addColorStop(0, "#FFE6A477");
    glow.addColorStop(1, "#FFE6A400");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 65, y - 65, 130, 130);
  }
  ctx.strokeStyle = "#BDB0C7";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 16, lantern.y);
  ctx.lineTo(x - 16, y - 22);
  ctx.quadraticCurveTo(x - 16, y - 32, x, y - 25);
  ctx.lineTo(x, y - 15);
  ctx.stroke();
  ctx.fillStyle = lit ? "#F6D58C" : "#615E79";
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 15, 20, 28, 6);
  ctx.fill();
  ctx.strokeStyle = lit ? "#FFF0CB" : "#B6A7C3";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = lit ? "#FFF5D5" : "#B5A5C3";
  ctx.beginPath();
  ctx.arc(x, y, lit ? 3 + Math.sin(time / 200) * 0.5 : 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(lit ? "✓" : String(index + 1), x, lantern.y - 5);
}

function drawPulsePlatforms(ctx, game, time) {
  for (const platform of game.pulsePlatforms) {
    const state = getPulsePlatformState(platform, game.elapsed);
    ctx.save();
    if (state.active) {
      ctx.globalAlpha = state.warning ? 0.55 + Math.sin(time / 65) * 0.2 : 1;
      drawTile(ctx, platform);
      ctx.fillStyle = state.warning ? "#F3CE8D" : "#9CE0DB";
      ctx.fillRect(platform.x + 2, platform.y, platform.w - 4, 5);
    } else {
      ctx.strokeStyle = "#9CE0DB88";
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(platform.x, platform.y, platform.w, platform.h);
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#333D60";
    ctx.fillRect(platform.x + 8, platform.y + 22, platform.w - 16, 4);
    ctx.fillStyle = state.active ? "#9CE0DB" : "#B1ADCD";
    ctx.fillRect(platform.x + 8, platform.y + 22, (platform.w - 16) * state.remaining, 4);
    ctx.restore();
  }
}

function drawVents(ctx, game, time) {
  for (const vent of LANTERN_LEVEL.vents) {
    const state = getLanternVentState(vent, game.elapsed);
    ctx.fillStyle = "#73647E";
    ctx.fillRect(vent.x - 4, vent.y - 5, vent.w + 8, 7);
    if (state.active) {
      const beam = ctx.createLinearGradient(0, vent.y - vent.h, 0, vent.y);
      beam.addColorStop(0, "#F8BC8711");
      beam.addColorStop(0.3, "#F8BC87AA");
      beam.addColorStop(1, "#FFF0C7");
      ctx.fillStyle = beam;
      ctx.fillRect(vent.x, vent.y - vent.h, vent.w, vent.h);
      ctx.strokeStyle = "#FFEACB";
      ctx.lineWidth = 2;
      for (let index = 0; index < 3; index++) {
        const y = vent.y - (time / 9 + index * 43) % vent.h;
        ctx.beginPath(); ctx.moveTo(vent.x + 8, y); ctx.lineTo(vent.x + vent.w - 8, y); ctx.stroke();
      }
    } else if (state.warning) {
      ctx.fillStyle = "#F5CF94";
      ctx.font = "bold 19px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", vent.x + vent.w / 2, vent.y - 13);
    }
    ctx.fillStyle = state.active || state.warning ? "#F5CF94" : "#B5E4C0";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.active || state.warning ? "TUNGGU" : "LEWAT", vent.x + vent.w / 2, vent.y + 21);
  }
}

export function drawLanternWorld(ctx, game, time, sprites, viewport) {
  const cameraX = getCameraX(game.player.x, viewport.width, LANTERN_LEVEL.worldWidth);
  drawNightSky(ctx, viewport.width, cameraX, time);
  ctx.save();
  ctx.translate(-cameraX, 0);

  // Air sungai tetap terlihat di bawah celah, bukan lubang hitam tanpa petunjuk.
  ctx.fillStyle = "#343E67";
  ctx.fillRect(0, 330, LANTERN_LEVEL.worldWidth, 70);
  ctx.strokeStyle = "#ABB0D94D";
  ctx.lineWidth = 1;
  for (let x = Math.floor(cameraX / 42) * 42; x < cameraX + viewport.width + 42; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 353 + Math.sin(time / 600 + x) * 3);
    ctx.lineTo(x + 19, 353 + Math.sin(time / 600 + x) * 3);
    ctx.stroke();
  }
  for (const platform of LANTERN_LEVEL.platforms) drawTile(ctx, platform);
  for (const ladder of LANTERN_LEVEL.ladders) {
    ctx.strokeStyle = "#C0A4A2";
    ctx.lineWidth = 4;
    for (const x of [ladder.x + 4, ladder.x + ladder.w - 4]) {
      ctx.beginPath(); ctx.moveTo(x, ladder.y); ctx.lineTo(x, ladder.y + ladder.h); ctx.stroke();
    }
    for (let y = ladder.y + 10; y < ladder.y + ladder.h; y += 14) {
      ctx.beginPath(); ctx.moveTo(ladder.x + 4, y); ctx.lineTo(ladder.x + ladder.w - 4, y); ctx.stroke();
    }
  }
  drawMovingPlatforms(ctx, game.movingPlatforms);
  drawPulsePlatforms(ctx, game, time);
  for (const platform of game.crumblePlatforms) {
    ctx.save();
    if (platform.active) {
      if (platform.triggered) ctx.translate(Math.sin(time / 25) * (1 - platform.timer / CRUMBLE_DELAY) * 2, 0);
      drawTile(ctx, platform, true);
    } else {
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = "#E6D7B8";
      ctx.setLineDash([4, 5]);
      ctx.strokeRect(platform.x, platform.y, platform.w, platform.h);
    }
    ctx.restore();
  }
  drawSecretArea(ctx, game, time);
  for (const point of LANTERN_LEVEL.checkpoints) {
    const active = game.checkpoint >= point.respawnX;
    ctx.fillStyle = active ? "#B5E4C0" : "#85879E";
    ctx.fillRect(point.x, 306, 3, 24);
    ctx.beginPath(); ctx.arc(point.x + 1.5, 302, 5, 0, Math.PI * 2); ctx.fill();
  }
  LANTERN_LEVEL.lanterns.forEach((lantern, index) => drawLantern(ctx, getLanternPosition(lantern, game), game.lit.has(index), index, time));
  drawVents(ctx, game, time);
  for (const template of LANTERN_LEVEL.hazards) {
    const hazard = getLanternHazard(template, game.elapsed);
    ctx.strokeStyle = "#E9AE97AA";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#EEA292";
    ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFF1C8";
    ctx.beginPath(); ctx.arc(hazard.x - 3, hazard.y - 3, 3, 0, Math.PI * 2); ctx.fill();
  }
  const portal = LANTERN_LEVEL.portal;
  const unlocked = game.lit.size === LANTERN_LEVEL.lanterns.length;
  ctx.strokeStyle = unlocked ? "#F5DDA2" : "#9B91AE";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(portal.x, portal.y, portal.w, portal.h, [34, 34, 0, 0]);
  ctx.stroke();
  ctx.fillStyle = unlocked ? "#FFE8B92E" : "#9280AC44";
  ctx.fill();
  if (!unlocked) {
    for (let x = portal.x + 12; x < portal.x + portal.w; x += 16) ctx.fillRect(x, portal.y + 24, 3, portal.h - 24);
  }
  drawPlayer(ctx, game.player, time, sprites, { celebrating: Boolean(game.finishStep), failed: Boolean(game.failureType) });
  // Kunang-kunang menjadi perayaan visual, tanpa menambahkan foto atau surat baru.
  const count = game.finishStep ? 44 : 16;
  for (let index = 0; index < count; index++) {
    const x = game.finishStep ? portal.x - 120 + index * 53 % 310 : Math.floor(cameraX / 220) * 220 + index * 97;
    const y = 70 + index * 43 % 215 + Math.sin(time / 600 + index) * 8;
    ctx.globalAlpha = 0.25 + (Math.sin(time / 300 + index) + 1) * 0.35;
    ctx.fillStyle = game.finishStep ? "#FFE29F" : "#D9E3AD";
    ctx.beginPath(); ctx.arc(x, y, game.finishStep ? 2.5 : 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
