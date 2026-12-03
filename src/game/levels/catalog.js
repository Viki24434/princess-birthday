export const TOTAL_GAME_LEVELS = 3;

// Aktifkan level terakhir di sini saat gameplay Level 3 sudah diimplementasikan.
export const GAME_LEVELS = [
  { id: 1, available: true, symbol: "🏰", contentKey: null },
  { id: 2, available: true, symbol: "🏮", contentKey: "level2" },
  { id: 3, available: false, symbol: "✦", contentKey: "level3" }
];

export function isValidLevel(level) {
  return Number.isInteger(level) && level >= 1 && level <= TOTAL_GAME_LEVELS;
}

export function isLevelUnlocked(completed, level) {
  if (!isValidLevel(level)) return false;
  return Array.from({ length: level - 1 }, (_, index) => index + 1)
    .every(previous => completed.includes(previous));
}

export function canPlayLevel(completed, level, catalog = GAME_LEVELS) {
  return isLevelUnlocked(completed, level) && catalog.some(item => item.id === level && item.available);
}

export function getNextPlayableLevel(completed, level, catalog = GAME_LEVELS) {
  return isValidLevel(level) && canPlayLevel(completed, level + 1, catalog) ? level + 1 : null;
}
