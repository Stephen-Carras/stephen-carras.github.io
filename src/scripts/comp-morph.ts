// Pill morph for "Show all" lists: Expertise & Tools (#focus) and Beyond work's
// Hobbies & Interests. When "Show all" opens, the featured pills glide to their twins in
// the full list; on "Show fewer" they glide back. A pill and its twin are matched by
// each one's own first text node, so the "Titan" pill pairs with "Titan · Ron Chernow".
// FLIP with fixed-position clones on the Web Animations API: measure the pills, toggle
// the <details>, measure again, then fly a clone of each pill between the two places
// while the real pill is hidden. Only position, width, font size and padding change.
// The native <details> stays in charge: Enter and Space on the summary fire the same
// click, and the open state and its announcement are the browser's own. Visitors who
// prefer reduced motion, or whose browser lacks scroll-driven animations (the motion
// CSS is gated on the same check), get the plain toggle.
import { $$, reducedMotion } from './util';

const DURATION = 760;
const STAGGER = 30;
const EASE = 'cubic-bezier(0.22, 0.7, 0.2, 1)'; // --ease

interface MorphList {
  /** The <details> holding the full list. */
  details: string;
  /** The featured pills' container, inside the same wrapper as the <details>. */
  featured: string;
  /** Featured pill class (the clone gets it too, so it looks the same). */
  chip: string;
  /** Full-list item class. */
  item: string;
  /** Shuffle the featured pills once on load (their entrance stagger follows DOM order). */
  shuffle?: boolean;
}

const LISTS: MorphList[] = [
  { details: '#comp-all', featured: '.hl', chip: 'comp-chip', item: 'comp-item' },
  { details: '#hob-all', featured: '.hob-feat', chip: 'hob-chip', item: 'hob-item', shuffle: true },
];

type Box = { left: number; top: number; width: number; fontSize: string; padding: string };

/** The pill's own first text node ("Titan" in "Titan<span> · Ron Chernow</span>"). */
const name = (el: Element) => {
  const t = Array.from(el.childNodes).find((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
  return (t?.textContent || '').trim();
};

function measure(els: HTMLElement[]) {
  const m = new Map<string, Box>();
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    m.set(name(el), { left: r.left, top: r.top, width: r.width, fontSize: cs.fontSize, padding: cs.padding });
  });
  return m;
}

/** Where the clones go. position: fixed is relative to the viewport only while no
    ancestor has a transform, filter or backdrop-filter (those become the containing
    block, and backdrop-filter also clips); if one does, use the section instead. */
function cloneHost(wrap: HTMLElement): HTMLElement {
  const section = wrap.closest('section') ?? document.body;
  for (let el: HTMLElement | null = wrap; el && el !== section; el = el.parentElement) {
    const cs = getComputedStyle(el);
    const bf = cs.backdropFilter || cs.getPropertyValue('-webkit-backdrop-filter');
    if (cs.transform !== 'none' || cs.filter !== 'none' || (bf && bf !== 'none') || cs.perspective !== 'none') return section;
  }
  return wrap;
}

function morph(list: MorphList, details: HTMLDetailsElement, wrap: HTMLElement, hl: HTMLElement): Promise<unknown> {
  const opening = !details.open;
  const featured = $$(`.${list.chip}`, hl);
  const names = new Set(featured.map(name));
  const items = $$(`.${list.item}`, details);
  const twins = items.filter((el) => names.has(name(el)));

  // .meas stops every animation and transition inside, so nothing is read mid-flight
  // and the list opens or closes at once; the rows' own entrance plays after it.
  wrap.classList.add('meas');
  const first = measure(opening ? featured : twins);
  if (opening) {
    hl.style.display = 'none';
    details.open = true;
  } else {
    items.forEach((el) => el.classList.remove('mland'));
    details.open = false;
    hl.style.display = ''; // back to the stylesheet's display: flex
  }
  const targets = opening ? twins : featured;
  const last = measure(targets);
  // Landing twins skip their pop: the clone already brings them in.
  if (opening) twins.forEach((el) => el.classList.add('mland'));
  void wrap.offsetWidth;
  wrap.classList.remove('meas');

  const host = cloneHost(wrap);
  const flights = targets.map((real, k) => {
    const a = first.get(name(real));
    const b = last.get(name(real));
    if (!a || !b) return Promise.resolve();
    const c = document.createElement('span');
    c.className = `${list.chip} mclone`;
    c.textContent = name(real);
    c.setAttribute('aria-hidden', 'true');
    host.appendChild(c);
    // Fixed position, measured against wherever left 0 / top 0 actually lands, in case
    // an ancestor is still a containing block.
    const o = c.getBoundingClientRect();
    real.classList.add('mfly');
    const anim = c.animate(
      [
        { left: `${a.left - o.left}px`, top: `${a.top - o.top}px`, width: `${a.width}px`, fontSize: a.fontSize, padding: a.padding },
        { left: `${b.left - o.left}px`, top: `${b.top - o.top}px`, width: `${b.width}px`, fontSize: b.fontSize, padding: b.padding },
      ],
      { duration: DURATION, delay: k * STAGGER, easing: EASE, fill: 'both' },
    );
    return anim.finished
      .catch(() => undefined)
      .then(() => {
        real.classList.remove('mfly');
        c.remove();
      });
  });
  return Promise.all(flights);
}

/** Fisher–Yates on the element's children, in place. */
function shuffleChildren(box: HTMLElement) {
  const kids = Array.from(box.children);
  for (let i = kids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kids[i], kids[j]] = [kids[j]!, kids[i]!];
  }
  box.append(...kids);
}

function setup(list: MorphList) {
  const details = document.querySelector<HTMLDetailsElement>(list.details);
  const summary = details?.querySelector('summary');
  const wrap = details?.parentElement?.closest<HTMLElement>('.comp, .hob');
  const hl = wrap?.querySelector<HTMLElement>(list.featured);
  if (!details || !summary || !wrap || !hl) return;
  if (list.shuffle) shuffleChildren(hl);
  let busy = false;
  summary.addEventListener('click', (e) => {
    if (busy) {
      e.preventDefault(); // a second click mid-flight does nothing
      return;
    }
    if (reducedMotion() || !CSS.supports('animation-timeline: view()')) return;
    e.preventDefault();
    busy = true;
    morph(list, details, wrap, hl).finally(() => {
      busy = false;
    });
  });
}

export function initPillMorphs() {
  LISTS.forEach(setup);
}
