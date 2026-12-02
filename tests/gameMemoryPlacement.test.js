import test from "node:test";
import assert from "node:assert/strict";
import { WORLD_WIDTH, HEIGHT, GROUND_Y } from "../src/game/constants.js";
import { backgroundMemorySpots, platforms, movingPlatformTemplates, ladders, END_STAIRS, enemyTemplates, heartItems, CHECKPOINTS, SECRET_AREA } from "../src/game/levels/level1.js";

// Ukuran visual Polaroid di renderer, termasuk pita caption di bagian bawah.
function frameBounds(spot) {
  const cos = Math.cos(spot.rotation);
  const sin = Math.sin(spot.rotation);
  const corners = [[0, 0], [122, 0], [122, 126], [0, 126]].map(([x, y]) => ({
    x: spot.x + x * cos - y * sin,
    y: spot.y + x * sin + y * cos
  }));
  return {
    x: Math.min(...corners.map(point => point.x)),
    y: Math.min(...corners.map(point => point.y)),
    right: Math.max(...corners.map(point => point.x)),
    bottom: Math.max(...corners.map(point => point.y))
  };
}

function box(name, x, y, w, h) {
  return { name, x, y, right: x + w, bottom: y + h };
}

function assertClear(frames, obstacles) {
  for (const [index, frame] of frames.entries()) {
    for (const obstacle of obstacles) {
      const gap = 2;
      assert.ok(frame.right + gap <= obstacle.x || frame.x >= obstacle.right + gap
        || frame.bottom + gap <= obstacle.y || frame.y >= obstacle.bottom + gap,
      `memory ${index + 1} overlaps ${obstacle.name}`);
    }
  }
}

const frames = backgroundMemorySpots.map(frameBounds);

test("every complete tilted photo stays inside the world and clear of terrain, ladders and moving platforms", () => {
  for (const [index, frame] of frames.entries()) {
    assert.ok(frame.x >= 0 && frame.right <= WORLD_WIDTH);
    assert.ok(frame.y >= 0 && frame.bottom < HEIGHT);
    assertClear([frame], frames.slice(index + 1).map((other, next) => ({
      ...other, name: `other photo ${index + next + 2}`
    })));
  }
  const terrain = platforms.map(platform => {
    if (["garden", "secret"].includes(platform.kind)) {
      return box(`flower platform ${platform.x}`, platform.x, platform.y - 10, platform.w, platform.h + 28);
    }
    if (platform.kind === "bridge") {
      return box(`bridge ropes ${platform.x}`, platform.x, platform.y - 34, platform.w, platform.h + 50);
    }
    if (platform.kind === "pavilion") {
      return box(`pavilion ${platform.x}`, platform.x - 4, platform.y, platform.w + 8, GROUND_Y - platform.y);
    }
    return box(`platform ${platform.x}`, platform.x, platform.y, platform.w, platform.h);
  });
  const moving = movingPlatformTemplates.map(platform => box(platform.id,
    Math.min(platform.x, platform.targetX), Math.min(platform.y, platform.targetY),
    Math.abs(platform.x - platform.targetX) + platform.w,
    Math.abs(platform.y - platform.targetY) + platform.h));
  const fixed = [...ladders, ...END_STAIRS].map(item => box(`ladder/stairs ${item.x}`, item.x, item.y, item.w, item.h));
  assertClear(frames, [...terrain, ...moving, ...fixed]);
});

test("photos avoid the entire mob patrol, floating hearts, checkpoint flags and secret foliage", () => {
  const enemies = enemyTemplates.map(enemy => box(`mob patrol ${enemy.minX}`, enemy.minX, enemy.y,
    enemy.maxX - enemy.minX + enemy.w, enemy.h));
  const hearts = heartItems.map(heart => box(`floating heart ${heart.x}`, heart.x - 22, heart.y - 22, 44, 44));
  const checkpoints = CHECKPOINTS.map(point => box(`checkpoint ${point.x}`, point.x - 4, GROUND_Y - 80, 46, 80));
  const { x, y, w, h } = SECRET_AREA.cover;
  const foliage = box("secret foliage", x, y, w, h);
  assertClear(frames, [...enemies, ...hearts, ...checkpoints, foliage]);
});
