// The hero's looping globe video (Hero.astro). The markup has no autoplay attribute and
// preload="none", so nothing is downloaded until play() is called here. It plays only
// while the hero is on screen and the tab is visible, and starts after the page has
// loaded so the video never competes with the page itself.
// With reduced motion or data saver on, play() is never called: the poster stays and no
// video file is requested. Turning reduced motion on while the page is open stops the
// video and brings the poster back; turning it off starts the video again.
// Without IntersectionObserver the poster stays.

export function initHeroGlobe() {
  const video = document.querySelector<HTMLVideoElement>('.hglobe');
  const hero = video?.closest<HTMLElement>('.hero');
  if (!video || !hero || !('IntersectionObserver' in window)) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Not in every browser, nor in TypeScript's DOM types.
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let onScreen = false;
  let started = false;

  const update = () => {
    if (reduced.matches || connection?.saveData) {
      video.pause();
      // load() resets the element to its poster; with preload="none" it fetches nothing.
      if (started) video.load();
      started = false;
    } else if (onScreen && !document.hidden && document.readyState === 'complete') {
      started = true;
      // Refused (low power mode, autoplay settings) or interrupted by a pause: the
      // poster or the current frame stays, which is fine.
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1]!.isIntersecting;
    update();
  }).observe(hero);
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('load', update);
  // Back/forward cache: the restored page may come back paused.
  window.addEventListener('pageshow', update);
}
