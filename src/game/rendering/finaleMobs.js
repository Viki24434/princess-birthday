import { drawEnemies } from "./objects";

function drawBat(ctx, enemy, time) {
  const { x, y, w, h } = enemy;
  const flap = Math.sin(time / 85 + enemy.minX) * 10;
  ctx.fillStyle = "#77568F";
  for (const direction of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h / 2);
    ctx.lineTo(x + w / 2 + direction * 29, y - 7 + flap);
    ctx.lineTo(x + w / 2 + direction * 23, y + 12);
    ctx.lineTo(x + w / 2 + direction * 15, y + 9);
    ctx.lineTo(x + w / 2 + direction * 11, y + h);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#9871AE";
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, 12, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  for (const offset of [6, 23]) {
    ctx.beginPath(); ctx.moveTo(x + offset, y + 6); ctx.lineTo(x + offset + 1, y - 6);
    ctx.lineTo(x + offset + 8, y + 5); ctx.fill();
  }
  ctx.fillStyle = "#FFE1B0";
  ctx.fillRect(x + 10, y + 10, 5, 4); ctx.fillRect(x + 22, y + 10, 5, 4);
  ctx.fillStyle = "#56385F";
  ctx.fillRect(x + 12, y + 10, 2, 4); ctx.fillRect(x + 23, y + 10, 2, 4);
  ctx.fillStyle = "#FFF9E7";
  for (const offset of [14, 21]) {
    ctx.beginPath(); ctx.moveTo(x + offset, y + 19); ctx.lineTo(x + offset + 2, y + 24);
    ctx.lineTo(x + offset + 4, y + 19); ctx.fill();
  }
}

function drawCharger(ctx, enemy, time) {
  const { x, y, w, h, dir, mode } = enemy;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(dir, 1);
  if (mode === "warning") ctx.translate(Math.sin(time / 30) * 1.5, 0);
  ctx.fillStyle = "#B96748";
  for (const leg of [-10, 6]) ctx.fillRect(leg, h / 2 - 6, 8, 6);
  ctx.fillStyle = mode === "warning" ? "#E99B5E" : "#CD8255";
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 + 4, w, h - 7, 10); ctx.fill();
  ctx.strokeStyle = "#9F5943"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-5, -h / 2 + 5); ctx.lineTo(-5, h / 2 - 5); ctx.stroke();
  ctx.fillStyle = "#FFE8BE";
  ctx.beginPath(); ctx.moveTo(8, -h / 2 + 7); ctx.lineTo(15, -h / 2 - 5);
  ctx.lineTo(20, -h / 2 + 10); ctx.fill();
  ctx.fillStyle = "#583C42"; ctx.fillRect(6, -2, 5, 4);
  if (mode === "charging") {
    ctx.strokeStyle = "#EFB97E";
    for (const offset of [-5, 3, 10]) {
      ctx.beginPath(); ctx.moveTo(-w / 2 - 15, offset); ctx.lineTo(-w / 2 - 4, offset); ctx.stroke();
    }
  }
  ctx.restore();
  if (mode === "warning") {
    ctx.fillStyle = "#9D4E46"; ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("!", x + w / 2, y - 9);
  }
}

export function drawFinaleMobs(ctx, enemies, time) {
  drawEnemies(ctx, enemies.filter(enemy => enemy.kind === "slime" || enemy.kind === "spiked"), time);
  for (const enemy of enemies) {
    if (enemy.kind === "bat") drawBat(ctx, enemy, time);
    if (enemy.kind === "charger") drawCharger(ctx, enemy, time);
  }
}
