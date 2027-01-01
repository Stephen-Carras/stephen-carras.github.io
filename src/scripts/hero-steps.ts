// The hero scrolls one scene per gesture (Hero.astro, motion.css): a trackpad swipe, a
// mouse wheel notch, a finger swipe, or an Arrow, Page or Space key moves exactly one
// scene and stops there. Scenes: the opening name, the globe and headline, the statement,
// "Go deeper." After the last one the page scrolls normally; scrolling back up from below
// stops at Go deeper first.
// - Positions are hundredths of a screen, measured as .hrun height / 520, so the same
//   numbers work for the vh run and the svh run on phones.
// - Off with reduced motion and without scroll-driven animations (the hero is a static
//   layout there), and while a dialog is open.
// - Jumps (nav links, search results, # links, back and forward) go straight to their
//   target: they are never stopped at Go deeper or pulled back to a scene.
// - The wheel and touchmove listeners can block scrolling, so they are attached only while
//   .hrun is on screen. The rest of the page scrolls natively.

const STOPS = [0, 68, 274, 420] as const;
const MS = [0, 1200, 1700, 1400] as const; // time to reach each scene from the one before
const LAST = STOPS.length - 1;
const QUIET_MS = 140; // a wheel stream that pauses this long has ended
const WHEEL_MIN = 10; // px of wheel travel that counts as a gesture
const CARRY_MS = 500; // after a stop at Go deeper, momentum this recent is still held there
const INPUT_MS = 1500; // a scroll this soon after a wheel or finger event is its momentum
const SWIPE_MIN = 28; // px of finger travel that counts as a swipe

const INTERACTIVE = 'a[href], button, summary, label, [role="button"]';

/** A modal is open: search, the contact popup, or any other dialog. */
const blocked = () => document.querySelector('dialog[open], [popover]:popover-open') !== null;
/** Pinch zoomed in: leave panning alone. */
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.05;

/** Start the behavior on the hero run. Returns a function that removes it. */
function start(run: HTMLElement): () => void {
  let idx = 0;
  let anim = 0;
  let moving = false; // a step is animating
  let hold = false; // swallow the rest of the gesture that caused the last stop
  let quiet = 0;
  let settle = 0;
  let last = 0;
  let lastD = 0;
  let lastV = 0;
  let sum = 0;
  let sumT = 0;
  let prevY = 0;
  let touchX = 0;
  let touchY: number | null = null;
  let touchDone = false; // this swipe has had its step, or started below the hero
  let caughtAt = -Infinity; // when scrolling up from below was last stopped at Go deeper
  let inputAt = -Infinity; // last wheel or finger event
  let user = false; // the last input was a scroll gesture, not a jump
  let jump = window.location.hash !== ''; // a jump is under way: let it land
  let interrupted = false; // a dialog cut a step short: finish it once the dialog closes
  let listening = false;

  const y = () => window.scrollY;
  // 'instant': the site sets smooth scrolling in CSS.
  const put = (top: number) => window.scrollTo({ top, behavior: 'instant' });
  const at = (i: number) =>
    Math.round(run.getBoundingClientRect().top + y() + (STOPS[i]! * run.offsetHeight) / 520);
  const active = () => {
    const h = window.innerHeight;
    return !zoomed() && h > 200 && h < 2400 && run.offsetHeight > h * 4 && !blocked();
  };
  const inside = () => y() < at(LAST) - 2;
  const near = () => {
    const c = y();
    let i = 0;
    let d = Infinity;
    STOPS.forEach((_, k) => {
      const q = Math.abs(at(k) - c);
      if (q < d) {
        d = q;
        i = k;
      }
    });
    return { i, d };
  };

  const release = () => {
    window.clearTimeout(quiet);
    quiet = window.setTimeout(() => {
      hold = false;
      sum = 0;
    }, QUIET_MS);
  };
  const settleSoon = () => {
    window.clearTimeout(settle);
    settle = window.setTimeout(rest, 180);
  };
  /** Drop a running step where it is. */
  const stop = () => {
    cancelAnimationFrame(anim);
    moving = false;
    hold = false;
    prevY = y();
  };
  const stopAtLast = () => {
    put(at(LAST));
    idx = LAST;
    prevY = y();
    hold = true;
    caughtAt = performance.now();
    release();
  };

  /**
   * A gesture from below has reached or passed Go deeper: stop it there. Landing within the
   * 2px tolerance counts, or the next frame of momentum would go through. Checked on every
   * input event too, not only on scroll: the position changes before the scroll event
   * arrives, and a wheel event in between would take the page for one inside the hero.
   */
  const catchCrossing = (): boolean => {
    const c = y();
    const end = at(LAST);
    if (moving || !user || c > end + 2 || !active()) return false;
    const now = performance.now();
    // More than a screen at once is a jump, unless a gesture is behind it (a hard fling).
    const crossed = prevY > end + 2 && (prevY - c < window.innerHeight || now - inputAt < INPUT_MS);
    // Momentum, or a finger still down, that the browser doesn't let us cancel.
    const carried = c < end - 2 && idx === LAST && (now - caughtAt < CARRY_MS || (touchDone && touchY !== null));
    if (!crossed && !carried) return false;
    stopAtLast();
    return true;
  };

  const go = (target: number) => {
    const i = Math.max(0, Math.min(LAST, target));
    const from = y();
    const to = at(i);
    const leg = Math.max(1, i);
    const full = Math.abs(at(leg) - at(leg - 1)) || 1;
    const ms = Math.max(500, MS[Math.max(1, i, idx)]! * Math.min(1, Math.abs(to - from) / full));
    idx = i;
    caughtAt = -Infinity;
    if (Math.abs(to - from) < 1) {
      prevY = y();
      return;
    }
    cancelAnimationFrame(anim);
    moving = true;
    hold = true;
    const t0 = performance.now();
    const step = (now: number) => {
      if (blocked()) {
        // A dialog opened mid-step: the page behind it stays still. Settled on close.
        stop();
        interrupted = true;
        return;
      }
      const t = Math.max(0, Math.min(1, (now - t0) / ms));
      const cubic = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const quad = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      put(from + (to - from) * (cubic * 0.35 + quad * 0.65));
      if (t < 1) {
        anim = requestAnimationFrame(step);
        return;
      }
      put(at(i));
      moving = false;
      prevY = y();
      release();
    };
    anim = requestAnimationFrame(step);
  };

  const stepBy = (dir: 1 | -1) => {
    const n = near();
    if (n.d <= 3) {
      go(n.i + dir);
      return;
    }
    // Between scenes: the next one in that direction.
    const c = y();
    let i = dir > 0 ? 0 : LAST;
    while (i > 0 && dir < 0 && at(i) >= c - 3) i--;
    while (i < LAST && dir > 0 && at(i) <= c + 3) i++;
    go(i);
  };

  const onWheel = (e: WheelEvent) => {
    inputAt = performance.now();
    user = true;
    jump = false;
    // Zooming (ctrl, cmd, trackpad pinch) and sideways scrolling are never blocked.
    if (e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !active()) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    // The event's own time: a busy page handles events late, which would look like a pause.
    const now = e.timeStamp;
    const gap = now - last;
    last = now;
    // A new gesture: after a pause, or a clear jump in strength inside a fading fling. The
    // speed must jump too: a busy browser merges events into one big one, which is no faster.
    const size = Math.abs(d);
    const speed = size / Math.max(gap, 1);
    const fresh = gap > QUIET_MS || (size > 24 && size > lastD * 1.8 && speed > lastV * 1.8);
    lastD = size;
    lastV = speed;
    if (moving || catchCrossing()) {
      e.preventDefault();
      return;
    }
    if (hold) {
      if (!fresh) {
        e.preventDefault();
        release();
        return;
      }
      hold = false;
      window.clearTimeout(quiet);
    }
    if (!inside()) {
      const end = at(LAST);
      if (d < 0 && y() + d <= end + 1) {
        // Back up to Go deeper: stop there first.
        e.preventDefault();
        if (y() > end + 2) stopAtLast();
        else if (fresh) go(LAST - 1);
        else {
          hold = true;
          release();
        }
      }
      return;
    }
    e.preventDefault();
    if (now - sumT > 220) sum = 0;
    sumT = now;
    sum += d;
    if (Math.abs(sum) >= WHEEL_MIN) {
      const dir = sum > 0 ? 1 : -1;
      sum = 0;
      stepBy(dir);
    }
  };

  const onKey = (e: KeyboardEvent) => {
    const space = e.key === ' ';
    const down = e.key === 'ArrowDown' || e.key === 'PageDown' || (space && !e.shiftKey);
    const up = e.key === 'ArrowUp' || e.key === 'PageUp' || (space && e.shiftKey);
    user = down || up;
    // Any other key may start a jump (Enter on a result, Home, End, Tab).
    jump = !user;
    if (moving && (e.key === 'Home' || e.key === 'End')) stop();
    if (!user || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !active()) return;
    const t = e.target instanceof HTMLElement ? e.target : null;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (space && t?.closest(INTERACTIVE)) return;
    if (catchCrossing()) {
      e.preventDefault();
      return;
    }
    const c = y();
    const end = at(LAST);
    if (down && c >= end - 2) {
      if (moving) e.preventDefault();
      return;
    }
    if (up && c > end + 2) return;
    e.preventDefault();
    if (!moving) stepBy(down ? 1 : -1);
  };

  const onTouchStart = (e: TouchEvent) => {
    inputAt = performance.now();
    user = true;
    jump = false;
    catchCrossing();
    caughtAt = -Infinity;
    const t = e.touches.length === 1 ? e.touches[0]! : null;
    touchX = t?.clientX ?? 0;
    touchY = t?.clientY ?? null;
    // A swipe that starts below the hero can only return to Go deeper.
    touchDone = y() > at(LAST) + 2;
  };
  const onTouchMove = (e: TouchEvent) => {
    if (touchY === null || e.touches.length !== 1 || !active()) return;
    const t = e.touches[0]!;
    const d = touchY - t.clientY;
    inputAt = performance.now();
    catchCrossing();
    if (!moving && Math.abs(touchX - t.clientX) > Math.abs(d)) return; // sideways
    const c = y();
    const end = at(LAST);
    if (c > end + 2 || (c >= end - 2 && d > 0 && !touchDone && !moving)) return;
    if (e.cancelable) e.preventDefault();
    if (!touchDone && !moving && Math.abs(d) > SWIPE_MIN) {
      touchDone = true;
      stepBy(d > 0 ? 1 : -1);
    }
  };
  const onTouchEnd = () => {
    inputAt = performance.now();
    touchY = null;
    settleSoon();
  };

  /** Scrolling has stopped: between scenes (a dragged scrollbar, find in page), go to the nearest. */
  function rest() {
    if (moving || touchY !== null || !active()) return;
    const n = near();
    const landed = jump && !interrupted;
    interrupted = false;
    jump = false;
    if (landed) {
      idx = n.i;
      return;
    }
    if (!inside()) return;
    if (n.d > 3) go(n.i);
    else idx = n.i;
  }

  const onScroll = () => {
    if (moving) return;
    catchCrossing();
    prevY = y();
    settleSoon();
  };
  const onResize = () => {
    if (moving || !active()) return;
    if (jump) {
      settleSoon();
      return;
    }
    if (y() < at(LAST) + 2) {
      put(at(idx));
      prevY = y();
    }
  };

  const startJump = () => {
    user = false;
    jump = true;
    if (moving) stop();
  };
  // A click is a jump (nav link, search result), so it is never stopped at Go deeper.
  // A step that is under way gives up only for a link within the page.
  const onClick = (e: MouseEvent) => {
    user = false;
    jump = true;
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (moving && a?.hash && a.pathname === window.location.pathname) stop();
  };
  // A dialog closed (close events don't bubble): settle if it interrupted a step.
  const onClose = () => settleSoon();

  const listen = (on: boolean) => {
    if (on === listening) return;
    listening = on;
    if (on) {
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('touchmove', onTouchMove, { passive: false });
    } else {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
    }
  };
  const io = new IntersectionObserver((entries) => listen(entries[entries.length - 1]!.isIntersecting));
  io.observe(run);

  const off = new AbortController();
  const { signal } = off;
  window.addEventListener('keydown', onKey, { signal });
  window.addEventListener('touchstart', onTouchStart, { passive: true, signal });
  window.addEventListener('touchend', onTouchEnd, { signal });
  window.addEventListener('touchcancel', onTouchEnd, { signal });
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  window.addEventListener('resize', onResize, { signal });
  window.addEventListener('popstate', startJump, { signal });
  window.addEventListener('hashchange', startJump, { signal });
  document.addEventListener('click', onClick, { capture: true, signal });
  document.addEventListener('close', onClose, { capture: true, signal });

  idx = near().i;
  prevY = y();

  return () => {
    off.abort();
    io.disconnect();
    listen(false);
    cancelAnimationFrame(anim);
    window.clearTimeout(quiet);
    window.clearTimeout(settle);
  };
}

export function initHeroSteps() {
  const run = document.querySelector<HTMLElement>('.hrun');
  if (!run || !('IntersectionObserver' in window)) return;
  if (!window.CSS?.supports?.('animation-timeline: view()')) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let remove: (() => void) | null = null;
  const update = () => {
    if (reduced.matches) {
      remove?.();
      remove = null;
    } else {
      remove ??= start(run);
    }
  };
  reduced.addEventListener('change', update);
  update();
}
