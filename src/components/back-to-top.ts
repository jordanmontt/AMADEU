/**
 * Behaviour of the "back to the top" button (RF-73). Runs once; the page navigation of
 * Astro's ClientRouter replaces the button on every page, so each event looks it up again.
 */

/** How far down, in screens, the reader must be before the button appears. */
const SCREENS_BEFORE_SHOWING = 1.5;
/** Space between the button and the player or the bottom of the screen, in pixels. */
const MARGIN = 16;

function button(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>('[data-back-to-top]');
}

function playerHeight(): number {
  const player = document.querySelector<HTMLElement>('amadeu-player');
  return player === null || player.hidden ? 0 : player.getBoundingClientRect().height;
}

function update(): void {
  const current = button();
  if (current === null) return;
  current.hidden = window.scrollY < window.innerHeight * SCREENS_BEFORE_SHOWING;
  current.style.bottom = `${String(playerHeight() + MARGIN)}px`;
}

function backToTop(event: Event): void {
  if (!(event.target instanceof Element) || event.target.closest('[data-back-to-top]') === null) {
    return;
  }
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  // Keyboard and screen reader users continue from the top too.
  const heading = document.querySelector<HTMLElement>('main h1');
  if (heading !== null) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

window.addEventListener('scroll', update, { passive: true });
window.addEventListener('resize', update);
document.addEventListener('click', backToTop);
document.addEventListener('astro:page-load', update);
const player = document.querySelector('amadeu-player');
if (player !== null) new ResizeObserver(update).observe(player);
