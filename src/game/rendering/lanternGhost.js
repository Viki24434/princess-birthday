// Hantu kecil mengikuti posisi tubuh rintangan; tangan dan ujung kain hanya hiasan.
export function drawLanternGhost(ctx, ghost, time, playerX) {
  const { x, y, radius } = ghost;
  const scale = radius / 13;
  const flutter = Math.sin(time / 180 + x * 0.03);
  const look = Math.sign(playerX - x) * 0.7;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(time / 600 + x * 0.01) * 0.04);

  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 32);
  glow.addColorStop(0, "#E9EBFF22");
  glow.addColorStop(1, "#E9EBFF00");
  ctx.fillStyle = glow;
  ctx.fillRect(-32, -32, 64, 64);

  const body = ctx.createLinearGradient(-10, -18, 12, 20);
  body.addColorStop(0, "#FFFFFF");
  body.addColorStop(0.55, "#F1F2F7");
  body.addColorStop(1, "#D3D7E5");
  ctx.fillStyle = body;
  ctx.strokeStyle = "#BEC5DE";
  ctx.lineWidth = 0.8;
  for (const direction of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(direction * 15.5, 1 + flutter * direction * 2, 5.5, 8, direction * 0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(-14, 11);
  ctx.lineTo(-13.5, -5);
  ctx.bezierCurveTo(-14, -24, 13, -25, 13.5, -5);
  ctx.lineTo(15, 10);
  ctx.quadraticCurveTo(21, 24, 10, 17 + flutter);
  ctx.quadraticCurveTo(5, 14, 1, 20);
  ctx.quadraticCurveTo(-4, 25, -9, 17 - flutter);
  ctx.quadraticCurveTo(-21, 24, -14, 11);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Alis dan mata besar seperti referensi, dengan tatapan mengikuti pemain.
  ctx.strokeStyle = "#25232E";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-9, -12); ctx.quadraticCurveTo(-5, -14.5, -2, -11.5);
  ctx.moveTo(2, -11.5); ctx.quadraticCurveTo(6, -15, 9, -13); ctx.stroke();
  ctx.fillStyle = "#25232E";
  for (const eyeX of [-5.5, 5.5]) {
    ctx.beginPath(); ctx.ellipse(eyeX + look, -4.5, 3, 5.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFFAA";
    ctx.beginPath(); ctx.ellipse(eyeX + look - 0.6, -6.5, 0.8, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#25232E";
  }
  ctx.fillStyle = "#E6A9BF99";
  for (const cheekX of [-10, 10]) {
    ctx.beginPath(); ctx.ellipse(cheekX, 3, 2.2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#37313F";
  ctx.beginPath();
  ctx.moveTo(-7.5, 5); ctx.quadraticCurveTo(-3, 2, 1, 6);
  ctx.quadraticCurveTo(6, 9, 8, 4.5); ctx.quadraticCurveTo(7, 12, 0, 9);
  ctx.quadraticCurveTo(-5, 5, -7.5, 5); ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#B9BFCE";
  ctx.lineWidth = 0.5;
  for (const [fangX, fangY] of [[-5, 5.2], [4, 8]]) {
    ctx.beginPath(); ctx.moveTo(fangX, fangY); ctx.lineTo(fangX + 1.3, fangY + 5.5);
    ctx.lineTo(fangX + 3, fangY + 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
