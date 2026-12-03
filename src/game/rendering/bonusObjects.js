import { getSecretArea } from "../systems/secretArea";
import { drawHeart } from "./objects";

export function drawMovingPlatforms(ctx, platforms) {
  for (const platform of platforms) {
    const vertical = platform.startY !== platform.targetY;
    ctx.save();
    ctx.strokeStyle = "#C2AC8C";
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.moveTo(platform.startX + platform.w / 2, platform.startY + 8);
    ctx.lineTo(platform.targetX + platform.w / 2, platform.targetY + 8);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#C6A364";
    for (const [x, y] of [[platform.startX, platform.startY], [platform.targetX, platform.targetY]]) {
      ctx.beginPath();
      ctx.arc(x + platform.w / 2, y + 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = vertical ? "#9DB9A3" : "#C598AE";
    ctx.beginPath();
    ctx.roundRect(platform.x, platform.y, platform.w, platform.h, 5);
    ctx.fill();
    ctx.fillStyle = "#FFF0C5";
    ctx.fillRect(platform.x + 3, platform.y, platform.w - 6, 5);
    ctx.strokeStyle = "#FFF9EB";
    ctx.lineWidth = 2;
    const center = platform.x + platform.w / 2;
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(center - 4, platform.y + 10);
      ctx.lineTo(center, platform.y + 7);
      ctx.lineTo(center + 4, platform.y + 10);
      ctx.moveTo(center - 4, platform.y + 12);
      ctx.lineTo(center, platform.y + 15);
      ctx.lineTo(center + 4, platform.y + 12);
    } else {
      ctx.moveTo(center - 5, platform.y + 7);
      ctx.lineTo(center - 9, platform.y + 10);
      ctx.lineTo(center - 5, platform.y + 13);
      ctx.moveTo(center + 5, platform.y + 7);
      ctx.lineTo(center + 9, platform.y + 10);
      ctx.lineTo(center + 5, platform.y + 13);
    }
    ctx.stroke();
    ctx.restore();
  }
}

export function drawSecretArea(ctx, game, time) {
  const area = getSecretArea(game);
  if (!area) return;
  const { x, y } = area.heart;
  const cover = area.cover;
  const revealed = game.secretRevealed || game.secretFound;
  ctx.save();

  // Ceruk menyatu dengan tanaman; tidak ada gerbang atau penunjuk emas dari jalur utama.
  ctx.fillStyle = revealed ? "#697D67" : "#465C57";
  ctx.beginPath();
  ctx.ellipse(x, cover.y + cover.h / 2, cover.w * 0.43, cover.h * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sulur di kedua sisi menjaga pijakan tetap terbaca saat ceruk sudah ditemukan.
  for (const side of [-1, 1]) {
    const vineX = x + side * 43;
    ctx.strokeStyle = "#5D7868";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vineX, cover.y + 6);
    ctx.quadraticCurveTo(vineX - side * 10, cover.y + 42, vineX + side * 5, cover.y + cover.h - 3);
    ctx.stroke();
    for (let index = 0; index < 5; index++) {
      ctx.fillStyle = index % 2 ? "#7A9077" : "#617E6C";
      ctx.beginPath();
      ctx.ellipse(vineX + side * (index % 2 ? -5 : 4), cover.y + 12 + index * (cover.h - 18) / 4,
        revealed ? 7 : 11, 5, side * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (!revealed) {
    // Dedaunan menyembunyikan hati sepenuhnya sampai pemain mendekati ceruk dari atas.
    for (const [offsetX, offsetY] of [[-20, 7], [8, 4], [-8, 25], [22, 29], [-20, 47], [10, 51]]) {
      ctx.fillStyle = offsetY % 2 ? "#687F6A" : "#567363";
      ctx.beginPath();
      ctx.ellipse(x + offsetX, cover.y + offsetY, 19, 12, offsetX * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (!game.secretFound) {
    const floatY = y + Math.sin(time / 420) * 3;
    const glow = ctx.createRadialGradient(x, floatY, 4, x, floatY, 22);
    glow.addColorStop(0, "#FFE4A688");
    glow.addColorStop(1, "#FFE4A600");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 22, floatY - 22, 44, 44);
    drawHeart(ctx, x, floatY, 25, "#DEAD47");
  } else {
    drawHeart(ctx, x, y, 13, "#ABC4A5");
  }
  ctx.restore();
}
