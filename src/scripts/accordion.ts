// Trips & Places and Photography accordions (components/Beyond.astro, sections.css).
// At 761px and up one panel is wide and its neighbors get progressively thinner. With
// plain :hover the layout moves under a still cursor as the panels resize, so the hover
// lands on another panel and the wide one "chases" along the row. Here only real
// pointer movement picks the active panel:
// - The panel under the pointer becomes active (.on on it, .act on the row) and keeps
//   that until the pointer moves out of the box that panel had when it was picked, so
//   the panels shifting under a resting cursor change nothing.
// - Keyboard focus (:focus-visible) makes the focused panel active.
// - A tap (touch or pen) makes the tapped panel active.
// - Leaving the row returns it to its default (first panel wide), or to the focused
//   panel if keyboard focus is still inside.
// Without this script the rows keep their default state.
import { $$ } from './util';

interface Zone {
  left: number;
  right: number;
}

function initRow(row: HTMLElement, panelSel: string) {
  const panels = $$<HTMLElement>(panelSel, row);
  if (!panels.length) return;
  let active: HTMLElement | null = null;
  let zone: Zone | null = null;
  let lastX = NaN;
  let lastY = NaN;

  const set = (p: HTMLElement | null) => {
    if (p === active) return;
    active?.classList.remove('on');
    active = p;
    active?.classList.add('on');
    row.classList.toggle('act', !!active);
  };
  const pick = (p: HTMLElement) => {
    const r = p.getBoundingClientRect();
    zone = { left: r.left, right: r.right };
    set(p);
  };
  const focused = () => panels.find((p) => p.matches(':focus-visible')) ?? null;

  row.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    // Ignore events without real movement (some browsers send them after layout).
    if (e.clientX === lastX && e.clientY === lastY) return;
    lastX = e.clientX;
    lastY = e.clientY;
    const p = (e.target as Element).closest<HTMLElement>(panelSel);
    if (!p || p === active) return;
    if (active && zone && e.clientX >= zone.left && e.clientX <= zone.right) return;
    pick(p);
  });

  row.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    lastX = lastY = NaN;
    zone = null;
    set(focused());
  });

  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const p = (e.target as Element).closest<HTMLElement>(panelSel);
    if (p) pick(p);
  });

  row.addEventListener('focusin', (e) => {
    const p = (e.target as Element).closest<HTMLElement>(panelSel);
    if (p && p.matches(':focus-visible')) {
      zone = null;
      set(p);
    }
  });

  row.addEventListener('focusout', (e) => {
    if (row.contains(e.relatedTarget as Node | null)) return;
    if (!row.matches(':hover')) set(null);
  });
}

export function initAccordions() {
  $$('.tstrip').forEach((row) => initRow(row, '.tv'));
  $$('.pgrid').forEach((row) => initRow(row, '.pg'));
}
