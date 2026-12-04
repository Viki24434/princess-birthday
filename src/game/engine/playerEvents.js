// Memanjat biasa dan turun dari pijakan tidak dihitung sebagai lompatan.
export function didPlayerJump(before, player) {
  return Boolean((before.onGround || before.onLadder)
    && !player.onGround && !player.onLadder && player.vy < 0 && player.y < before.y);
}
