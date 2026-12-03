export const FINALE_LEVEL = {
  worldWidth: 6200,
  stairs: [],
  platforms: [
    { x: 0, y: 330, w: 780, h: 70 },
    { x: 1060, y: 330, w: 260, h: 70 },
    { x: 1600, y: 330, w: 560, h: 70 },
    { x: 2620, y: 330, w: 580, h: 70 },
    { x: 4060, y: 330, w: 660, h: 70 },
    { x: 5040, y: 330, w: 500, h: 70 },
    { x: 5680, y: 330, w: 520, h: 70 },
    { x: 900, y: 200, w: 140, h: 18 },
    { x: 1230, y: 245, w: 120, h: 18 },
    { x: 1430, y: 190, w: 130, h: 18 },
    { x: 3150, y: 145, w: 130, h: 18 },
    { x: 3420, y: 180, w: 115, h: 18 },
    { x: 3820, y: 150, w: 160, h: 18 },
    { x: 4700, y: 195, w: 140, h: 18 },
    { x: 4930, y: 175, w: 110, h: 18 },
    { x: 5790, y: 270, w: 110, h: 18 },
    { x: 5940, y: 220, w: 240, h: 18 }
  ],
  ladders: [
    { x: 1255, y: 245, w: 32, h: 85 },
    { x: 5950, y: 220, w: 32, h: 110 }
  ],
  movingPlatforms: [
    { id: "dawn-ferry", x: 2115, y: 265, targetX: 2470, targetY: 250, w: 120, h: 16, period: 320 },
    { id: "dawn-lift", x: 3010, y: 285, targetX: 3010, targetY: 160, w: 100, h: 16, period: 300 },
    { id: "dawn-cloud", x: 3570, y: 225, targetX: 3680, targetY: 185, w: 100, h: 16, period: 240 }
  ],
  springs: [
    { x: 710, y: 330, w: 55, force: 16 },
    { x: 4510, y: 330, w: 55, force: 16 }
  ],
  winds: [
    { x: 760, y: 60, w: 340, h: 260, strength: 0.9 },
    { x: 1320, y: 60, w: 280, h: 255, strength: -0.75 },
    { x: 2190, y: 70, w: 400, h: 240, strength: 0.65 },
    { x: 3310, y: 55, w: 240, h: 255, strength: -0.65 },
    { x: 4560, y: 55, w: 450, h: 255, strength: 0.8 }
  ],
  gates: [
    { id: "gate-1", x: 620, y: 170, w: 22, h: 160, period: 240, openFor: 110, offset: 120 },
    { id: "gate-2", x: 1840, y: 170, w: 22, h: 160, period: 220, openFor: 105, offset: 70 },
    { id: "gate-3", x: 5980, y: 60, w: 22, h: 160, period: 210, openFor: 100, offset: 130 }
  ],
  checkpoints: [
    { x: 540, respawnX: 510 },
    { x: 1150, respawnX: 1120 },
    { x: 1980, respawnX: 1950 },
    { x: 2810, respawnX: 2770 },
    { x: 4210, respawnX: 4170 },
    { x: 5150, respawnX: 5110 },
    { x: 5740, respawnX: 5710 }
  ],
  goal: { x: 6050, y: 130, w: 70, h: 90, surfaceY: 220 }
};
