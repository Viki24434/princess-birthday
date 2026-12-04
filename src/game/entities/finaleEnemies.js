import { updateEnemies } from "./enemies.js";

export function getChargerPose(enemy, elapsed) {
  const duration = enemy.legDuration;
  const phase = ((elapsed + enemy.offset) % (duration * 6) + duration * 6) % (duration * 6);
  const step = Math.floor(phase / duration);
  const progress = phase / duration - step;
  const distance = enemy.maxX - enemy.minX;
  return {
    x: step === 0 || step === 5 ? enemy.minX
      : step === 1 ? enemy.minX + distance * progress
        : step === 4 ? enemy.maxX - distance * progress : enemy.maxX,
    dir: step < 3 ? 1 : -1,
    mode: step === 0 || step === 3 ? "warning" : step === 1 || step === 4 ? "charging" : "resting"
  };
}

function flyingPose(enemy, elapsed) {
  const angle = (elapsed + enemy.offset) / enemy.period * Math.PI * 2;
  return { x: enemy.minX + (enemy.maxX - enemy.minX) * (1 - Math.cos(angle)) / 2,
    y: enemy.baseY + Math.sin(angle) * enemy.rangeY };
}

export function createFinaleEnemies(templates) {
  return templates.map(template => {
    const enemy = { ...template, baseY: template.y, defeated: false, defeatTimer: 0, dir: template.dir || 1 };
    if (enemy.kind === "charger") Object.assign(enemy, getChargerPose(enemy, 0));
    if (enemy.kind === "bat") Object.assign(enemy, flyingPose(enemy, 0));
    enemy.previousX = enemy.x;
    enemy.previousY = enemy.y;
    return enemy;
  });
}

export function updateFinaleEnemies(enemies, elapsed, delta) {
  updateEnemies(enemies.filter(enemy => enemy.kind === "slime" || enemy.kind === "spiked"), delta);
  for (const enemy of enemies) {
    if (enemy.kind !== "bat" && enemy.kind !== "charger") continue;
    enemy.previousX = enemy.x;
    enemy.previousY = enemy.y;
    if (enemy.kind === "charger") Object.assign(enemy, getChargerPose(enemy, elapsed));
    else {
      Object.assign(enemy, flyingPose(enemy, elapsed));
      enemy.dir = enemy.x >= enemy.previousX ? 1 : -1;
    }
  }
}
