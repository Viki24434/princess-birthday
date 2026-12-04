// Level bonus tanpa foto atau pesan personal tambahan.
export const LANTERN_LEVEL = {
  worldWidth: 5600,
  stairs: [],
  platforms: [
    { x: 0, y: 330, w: 1000, h: 70 },
    { x: 1260, y: 330, w: 520, h: 70 },
    { x: 2060, y: 330, w: 780, h: 70 },
    { x: 3220, y: 330, w: 520, h: 70 },
    { x: 4260, y: 330, w: 800, h: 70 },
    { x: 5180, y: 330, w: 420, h: 70 },
    { x: 320, y: 235, w: 180, h: 18 },
    { x: 1350, y: 210, w: 200, h: 18 },
    { x: 2130, y: 275, w: 110, h: 18 },
    { x: 2300, y: 220, w: 100, h: 18 },
    { x: 2460, y: 165, w: 140, h: 18 },
    { x: 2995, y: 240, w: 85, h: 18, kind: "tower" },
    { x: 3755, y: 135, w: 130, h: 18, kind: "tower" },
    { x: 4110, y: 145, w: 200, h: 18, kind: "bridge" },
    { x: 4440, y: 275, w: 110, h: 18 },
    { x: 4620, y: 220, w: 110, h: 18 },
    // Dua lompatan ke arah sebaliknya dari lift membawa pemain ke ceruk tersembunyi.
    { x: 3480, y: 205, w: 105, h: 18, kind: "secret-step" },
    { x: 3290, y: 110, w: 90, h: 18, kind: "secret" }
  ],
  ladders: [
    { x: 350, y: 235, w: 32, h: 95 },
    { x: 4265, y: 145, w: 32, h: 185 }
  ],
  movingPlatforms: [
    { id: "night-ferry", x: 980, y: 270, targetX: 1180, targetY: 245, w: 120, h: 16, period: 260 },
    { id: "moon-lift", x: 3610, y: 285, targetX: 3610, targetY: 155, w: 100, h: 16, period: 320 },
    { id: "lantern-lift", x: 4800, y: 250, targetX: 4840, targetY: 150, w: 150, h: 16, period: 230 }
  ],
  pulsePlatforms: [
    { id: "moon-step-1", x: 2865, y: 285, w: 95, h: 16, period: 240, solidFor: 160, offset: 0 },
    { id: "moon-step-2", x: 3120, y: 265, w: 90, h: 16, period: 240, solidFor: 160, offset: 120 }
  ],
  vents: [
    { x: 5250, y: 330, w: 36, h: 130, period: 240, warningFor: 30, activeFor: 70, offset: 0 },
    { x: 5350, y: 330, w: 36, h: 130, period: 240, warningFor: 30, activeFor: 70, offset: 120 }
  ],
  crumblePlatforms: [
    { id: "fragile-1", x: 1780, y: 280, w: 70, h: 16 },
    { id: "fragile-2", x: 1875, y: 250, w: 70, h: 16 },
    { id: "fragile-3", x: 1970, y: 280, w: 70, h: 16 },
    { id: "fragile-4", x: 3915, y: 165, w: 65, h: 16 },
    { id: "fragile-5", x: 4010, y: 185, w: 65, h: 16 }
  ],
  lanterns: [{ x: 410, y: 235 }, { x: 2530, y: 165 },
    { x: 4875, y: 250, platformId: "lantern-lift", offsetX: 75 }],
  hazards: [
    { x: 780, y: 252, rangeX: 0, rangeY: 54, radius: 13, period: 180, phase: 0 },
    { x: 1680, y: 278, rangeX: 50, rangeY: 16, radius: 13, period: 210, phase: 1.4 },
    { x: 2690, y: 278, rangeX: 45, rangeY: 16, radius: 13, period: 200, phase: 0.8 },
    { x: 3370, y: 252, rangeX: 0, rangeY: 54, radius: 13, period: 190, phase: 1.1 }
  ],
  checkpoints: [
    { x: 925, respawnX: 900 },
    { x: 1590, respawnX: 1560 },
    { x: 2125, respawnX: 2090 },
    { x: 2780, respawnX: 2760 },
    { x: 3450, respawnX: 3420 },
    { x: 4340, respawnX: 4300 },
    { x: 5010, respawnX: 4995 }
  ],
  portal: { x: 5420, y: 240, w: 70, h: 90 },
  secret: {
    heart: { x: 3335, y: 78 },
    cover: { x: 3282, y: 38, w: 116, h: 66 },
    revealDistance: { x: 55, y: 26 }
  }
};
