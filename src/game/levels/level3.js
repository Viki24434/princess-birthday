export const FINALE_LEVEL = {
  worldWidth: 7160,
  stairs: [
    { x: 6150, y: 298, w: 54, h: 32 },
    { x: 6204, y: 266, w: 54, h: 64 },
    { x: 6258, y: 234, w: 54, h: 96 },
    { x: 6312, y: 202, w: 54, h: 128 },
    { x: 6366, y: 170, w: 54, h: 160 }
  ],
  platforms: [
    { x: 0, y: 330, w: 780, h: 70 },
    { x: 1060, y: 330, w: 260, h: 70 },
    { x: 1600, y: 330, w: 560, h: 70 },
    { x: 2620, y: 330, w: 580, h: 70 },
    { x: 4060, y: 330, w: 660, h: 70 },
    { x: 5040, y: 330, w: 500, h: 70 },
    { x: 5680, y: 330, w: 1480, h: 70 },
    { x: 900, y: 200, w: 140, h: 18 },
    { x: 1230, y: 245, w: 120, h: 18 },
    { x: 1430, y: 190, w: 130, h: 18 },
    { x: 3150, y: 145, w: 130, h: 18 },
    { x: 3420, y: 180, w: 115, h: 18 },
    { x: 3820, y: 150, w: 160, h: 18 },
    { x: 4320, y: 235, w: 100, h: 18 },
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
    { x: 760, y: 60, w: 340, h: 260, strength: 1.8 },
    { x: 1320, y: 60, w: 280, h: 255, strength: -1.7 },
    { x: 2190, y: 70, w: 400, h: 240, strength: 1.6 },
    { x: 3310, y: 55, w: 240, h: 255, strength: -1.6 },
    { x: 4560, y: 55, w: 450, h: 255, strength: 1.8 }
  ],
  gates: [
    { id: "gate-1", x: 620, y: 170, w: 22, h: 160, period: 240, openFor: 110, offset: 120 },
    { id: "gate-2", x: 1840, y: 170, w: 22, h: 160, period: 220, openFor: 105, offset: 70 },
    { id: "gate-3", x: 5980, y: 60, w: 22, h: 160, period: 210, openFor: 100, offset: 130 }
  ],
  enemies: [
    { id: "dawn-slime-1", kind: "slime", x: 280, y: 302, w: 30, h: 28, minX: 260, maxX: 350, speed: 1.6, dir: 1 },
    { id: "dawn-spike-1", kind: "spiked", x: 430, y: 302, w: 30, h: 28, minX: 410, maxX: 460, speed: 1.2, dir: -1 },
    { id: "dawn-bat-1", kind: "bat", y: 110, w: 36, h: 26, minX: 1500, maxX: 1540, rangeY: 55, period: 200, offset: 20 },
    { id: "dawn-slime-2", kind: "slime", x: 1705, y: 302, w: 30, h: 28, minX: 1690, maxX: 1760, speed: 1.9, dir: 1 },
    { id: "dawn-charge-1", kind: "charger", y: 300, w: 38, h: 30, minX: 1995, maxX: 2080, legDuration: 30, offset: 15 },
    { id: "dawn-spike-2", kind: "spiked", x: 2660, y: 302, w: 30, h: 28, minX: 2650, maxX: 2690, speed: 1.5, dir: 1 },
    { id: "dawn-slime-3", kind: "slime", x: 2900, y: 302, w: 30, h: 28, minX: 2885, maxX: 2930, speed: 1.8, dir: -1 },
    { id: "dawn-bat-2", kind: "bat", y: 105, w: 36, h: 26, minX: 3330, maxX: 3390, rangeY: 40, period: 210, offset: 80 },
    { id: "dawn-spike-3", kind: "spiked", x: 3915, y: 122, w: 30, h: 28, minX: 3910, maxX: 3935, speed: 0.8, dir: 1 },
    { id: "dawn-slime-4", kind: "slime", x: 4320, y: 302, w: 30, h: 28, minX: 4310, maxX: 4340, speed: 2, dir: 1 },
    { id: "dawn-charge-2", kind: "charger", y: 300, w: 38, h: 30, minX: 4390, maxX: 4445, legDuration: 25, offset: 60 },
    { id: "dawn-bat-3", kind: "bat", y: 240, w: 36, h: 26, minX: 5310, maxX: 5380, rangeY: 45, period: 190, offset: 30 },
    { id: "dawn-slime-5", kind: "slime", x: 5430, y: 302, w: 30, h: 28, minX: 5420, maxX: 5460, speed: 1.9, dir: -1 },
    { id: "dawn-spike-4", kind: "spiked", x: 5820, y: 302, w: 30, h: 28, minX: 5810, maxX: 5850, speed: 1.5, dir: 1 },
    { id: "dawn-bat-4", kind: "bat", y: 95, w: 36, h: 26, minX: 5870, maxX: 5905, rangeY: 50, period: 180, offset: 50 }
  ],
  spikes: [
    { x: 150, y: 314, w: 45, h: 16, kind: "spiked" },
    { x: 2840, y: 314, w: 38, h: 16, kind: "spiked" },
    { x: 4240, y: 314, w: 38, h: 16, kind: "spiked" },
    { x: 5200, y: 314, w: 45, h: 16, kind: "spiked" }
  ],
  checkpoints: [
    { x: 540, respawnX: 510 },
    { x: 1150, respawnX: 1120 },
    { x: 1980, respawnX: 1950 },
    { x: 2810, respawnX: 2770 },
    { x: 4210, respawnX: 4170 },
    { x: 5150, respawnX: 5110 },
    { x: 5740, respawnX: 5710 },
    { x: 6075, respawnX: 6050 }
  ],
  // Jarak ujung tangga ke tiang 190 px, sama seperti penutup Level 1 dahulu.
  flag: { x: 6610, top: 90, bottom: 330 },
  castle: { x: 6860, doorX: 6930, balconyY: 170 },
  finishWalkX: 6698,
  partner: { x: 6740, y: 288, w: 28, h: 42 },
  goal: { x: 6610, y: 90, w: 24, h: 240, surfaceY: 330 }
};
