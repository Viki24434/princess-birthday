
import { FLAG } from "../levels/level1";

export function drawFlagPole(ctx, game, flag = FLAG) {
  ctx.save();

  // Dasar tiang
  ctx.fillStyle = "#C6A16A";
  ctx.fillRect(
    flag.x - 13,
    318,
    26,
    12
  );

  // Tiang putih
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(
    flag.x - 4,
    flag.top,
    8,
    flag.bottom - flag.top
  );

  // Bayangan
  ctx.fillStyle = "#E1C9D3";
  ctx.fillRect(
    flag.x + 1,
    flag.top,
    3,
    flag.bottom - flag.top
  );

  // Bola di atas tiang
  ctx.beginPath();
  ctx.arc(
    flag.x,
    flag.top,
    10,
    0,
    Math.PI * 2
  );

  ctx.fillStyle = "#E8C77C";
  ctx.fill();

  // Posisi bendera mengikuti animasi game
  const flagY = game.flagY ?? flag.top + 15;

  // Bendera pink
  ctx.fillStyle = "#E88DB3";
  ctx.beginPath();

  ctx.moveTo(flag.x - 4, flagY);
  ctx.lineTo(flag.x - 54, flagY);
  ctx.lineTo(flag.x - 43, flagY + 19);
  ctx.lineTo(flag.x - 54, flagY + 38);
  ctx.lineTo(flag.x - 4, flagY + 38);

  ctx.closePath();
  ctx.fill();

  // Simbol hati
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "23px Georgia";
  ctx.textAlign = "center";

  ctx.fillText(
    "♡",
    flag.x - 29,
    flagY + 27
  );

  ctx.restore();
}
