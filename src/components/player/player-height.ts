/** The height of the persistent player at the bottom of the screen, 0 while it is hidden. */
export function playerHeight(): number {
  const player = document.querySelector<HTMLElement>('amadeu-player');
  return player === null || player.hidden ? 0 : player.getBoundingClientRect().height;
}
