// Experience accordion (components/Experience.astro, sections.css .jr). The open state
// is one hidden checkbox per company and works with no script: every toggle is a
// <label for> it. This adds:
// - Clicks: a label click would focus the hidden checkbox and the browser would scroll
//   to it, so the click is cancelled and the checkbox flipped here. The meta lines
//   (duration, dates, location) toggle too, and a closed role row opens its company
//   from anywhere inside it (an open card only closes from its title, the logo, the
//   name or the pill).
// - Closing keeps the closed group's top where it was while the cards shrink (a rAF
//   loop for about 800ms, never above the 96px under the sticky nav). Opening never
//   scrolls.
// - Keyboard: the pill and the role titles are the Tab stops: a span.jr-tg
//   (role="button") inside each label, since ARIA allows no role on <label>. Enter or
//   Space toggles, Escape closes. The checkboxes are out of the Tab order.
// - aria-expanded on every toggle, kept in step with its checkbox.
// - #co-... and #r-... (links, the browser's own hash jump, search) open that company.
import { $$, reducedMotion } from './util';

const KEEP_MS = 800;
const NAV_CLEAR = 96;

function boxFor(el: Element | null): HTMLInputElement | null {
  const g = el?.closest<HTMLElement>('.jr-g');
  if (!g) return null;
  return document.querySelector<HTMLInputElement>(`input.jr-in[data-group="${g.id}"]`);
}

function sync(box: HTMLInputElement) {
  const g = document.getElementById(box.dataset.group!);
  if (!g) return;
  $$('[aria-expanded]', g).forEach((t) => t.setAttribute('aria-expanded', String(box.checked)));
}

const USER_SCROLL = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

/** Hold the group's top in place while its cards collapse. Under reduced motion they
    collapse at once, so one correction is enough. Stops as soon as the visitor scrolls
    or presses a key, so it never fights them. */
function keepTop(g: HTMLElement) {
  const top0 = g.getBoundingClientRect().top;
  const target = Math.max(top0, NAV_CLEAR);
  const t0 = performance.now();
  const ms = reducedMotion() ? 0 : KEEP_MS;
  let stopped = false;
  const stop = () => {
    stopped = true;
    USER_SCROLL.forEach((t) => window.removeEventListener(t, stop, true));
  };
  // Registered after this click/keydown has finished dispatching.
  requestAnimationFrame(() => {
    if (!stopped) USER_SCROLL.forEach((t) => window.addEventListener(t, stop, { capture: true, passive: true }));
  });
  const step = (t: number) => {
    if (stopped) return;
    const d = g.getBoundingClientRect().top - target;
    if (Math.abs(d) > 0.5) window.scrollBy(0, d);
    if (t - t0 < ms) requestAnimationFrame(step);
    else stop();
  };
  requestAnimationFrame(step);
}

function setOpen(box: HTMLInputElement, open: boolean) {
  if (box.checked === open) return;
  const g = document.getElementById(box.dataset.group!);
  box.checked = open;
  sync(box);
  if (!open && g) keepTop(g);
}

/** Open the company that holds `el` (a group or a role card). True if it was closed. */
export function openCompanyFor(el: Element | null): boolean {
  const box = boxFor(el);
  if (!box || box.checked) return false;
  setOpen(box, true);
  return true;
}

function openFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!/^(co|r)-/.test(id)) return;
  openCompanyFor(document.getElementById(id));
}

export function initExperience() {
  const jr = document.querySelector<HTMLElement>('.jr');
  if (!jr) return;
  const boxes = $$<HTMLInputElement>('input.jr-in', jr);
  boxes.forEach(sync); // the browser may have restored checked boxes on back/forward

  jr.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t.closest('a')) return; // the TIME link
    const hit = t.closest('label.jr-hx') ?? t.closest('.jr-mt');
    if (hit) {
      const box = boxFor(hit);
      if (!box) return;
      e.preventDefault();
      setOpen(box, !box.checked);
      // A mouse or touch click focuses the title label; Chrome would then show its
      // focus ring on the next key press. Drop that focus (keyboard toggles go through
      // keydown below and keep theirs). The Tab position stays where the click was.
      if (e.detail > 0 && document.activeElement instanceof HTMLElement && jr.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      return;
    }
    // A closed role row opens its company from anywhere inside it (blank space, gaps).
    // Pointer convenience only: the title stays the keyboard control. An open card never
    // closes this way, so its text can be selected and its links used.
    const row = t.closest('.jr-rb');
    if (!row) return;
    const control = t.closest('a, button, input, select, textarea, summary, [tabindex]');
    if (control && row.contains(control)) return; // its own controls keep their clicks
    const box = boxFor(row);
    if (!box || box.checked) return;
    if (!(window.getSelection()?.isCollapsed ?? true)) return; // finishing a text selection
    e.preventDefault();
    setOpen(box, true);
  });

  jr.addEventListener('keydown', (e) => {
    const t = e.target as Element;
    const isToggle = t.matches('.jr-tg[role="button"]');
    if (!isToggle && !t.matches('input.jr-in')) return;
    const box = isToggle ? boxFor(t) : (t as HTMLInputElement);
    if (!box) return;
    if (e.key === 'Enter' || (isToggle && e.key === ' ')) {
      e.preventDefault();
      setOpen(box, !box.checked);
    } else if (e.key === 'Escape' && box.checked) {
      e.preventDefault();
      setOpen(box, false);
    }
  });

  // A checkbox only changes on its own if the browser activates it directly (no script
  // path above handled it); keep the ARIA state right anyway.
  boxes.forEach((b) => b.addEventListener('change', () => sync(b)));

  openFromHash();
  window.addEventListener('hashchange', openFromHash);
}
