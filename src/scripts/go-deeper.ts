// "Go deeper." scene at the end of the hero run (Hero.astro, motion.css .hgo).
// - Arriving at /#learn (the guide's and Security page's "Back to site" link): the
//   browser jumps before the page has settled, so jump again once it has, landing
//   where both pills are fully in (420vh, the same spot as the last scene of
//   hero-steps.ts).
// - The pills stay in the tab order while the scene is still faded out (it is a
//   scroll-driven fade on a pinned stage, so focusing them scrolls nothing). When focus
//   reaches them early, scroll to #learn so the focused pill is visible.
import { scrollBehavior } from './util';

export function initGoDeeper() {
  const anchor = document.getElementById('learn');
  const scene = document.querySelector<HTMLElement>('.hgo');
  if (!anchor || !scene) return;

  if (window.location.hash === '#learn') {
    const jump = () => anchor.scrollIntoView({ behavior: 'auto', block: 'start' });
    window.setTimeout(jump, 60);
    window.setTimeout(jump, 400);
  }

  scene.addEventListener('focusin', () => {
    if (parseFloat(getComputedStyle(scene).opacity) < 0.99) {
      anchor.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  });
}
