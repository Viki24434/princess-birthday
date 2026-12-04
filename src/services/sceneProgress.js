import { scenes } from "../data/scenes.js";

export const LAST_SCENE_KEY = "princess-birthday-last-scene-v1";

function browserStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

function isScene(sceneId) {
  return scenes.some(scene => scene.id === sceneId);
}

export function readLastScene(storage = browserStorage()) {
  try {
    const saved = JSON.parse(storage?.getItem(LAST_SCENE_KEY) ?? "null");
    return saved?.version === 1 && isScene(saved.scene) ? saved.scene : "welcome";
  } catch { return "welcome"; }
}

export function saveLastScene(sceneId, storage = browserStorage()) {
  if (!storage || !isScene(sceneId)) return false;
  try {
    storage.setItem(LAST_SCENE_KEY, JSON.stringify({ version: 1, scene: sceneId }));
    return true;
  } catch { return false; }
}
