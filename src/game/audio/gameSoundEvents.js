import { playGameSound } from "./gameAudio.js";

// Satu kejadian lompat/pegas cukup berbunyi sekali. Kegagalan ditangani oleh respawn.
export function playAdventureSounds(events, levelNumber) {
  if (events.failure) return;
  if (events.secret) {
    playGameSound("checkpoint");
    return;
  }
  if (events.jumped || events.spring) playGameSound("jump");
  if (events.stomped > 0) playGameSound("stomp");
  if (events.lit) playGameSound("heart");
  if (events.checkpoint) playGameSound("checkpoint");
  // Level 3 memainkan bendera, kembang api, lalu kemenangan di urutan penutupnya.
  if (events.finish && levelNumber === 2) playGameSound("win");
}
