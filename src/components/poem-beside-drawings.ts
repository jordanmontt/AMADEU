/**
 * Keeps the whole poem in view beside its drawings (RF-77): marks the poem's column with
 * `data-fits` when it fits on the screen above the player, so CSS makes it sticky. A longer
 * poem scrolls with the page, so no verse is hidden. Runs once; Astro's ClientRouter
 * replaces the page on navigation, so each event looks the column up again.
 */

import { playerHeight } from './player/player-height';

/** The space above the poem when it stays in view, in pixels (CSS `top: 1.5rem`). */
const TOP_MARGIN = 24;

function update(): void {
  const column = document.querySelector<HTMLElement>('[data-verses-column]');
  if (column === null) return;
  const room = window.innerHeight - TOP_MARGIN - playerHeight();
  column.toggleAttribute('data-fits', column.offsetHeight <= room);
}

window.addEventListener('resize', update);
document.addEventListener('astro:page-load', update);
const player = document.querySelector('amadeu-player');
if (player !== null) new ResizeObserver(update).observe(player);
