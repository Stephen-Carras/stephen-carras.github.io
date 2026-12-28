// Phone reveals (motion.css, "Phones: reveals not tied to the scroll timeline").
// On phones and touch tablets, scroll-linked animation state can lag or go stale
// during momentum scrolling, and svh ranges drift from the real scrollport while the
// browser toolbar collapses. So two reveals there are switched by classes instead:
//
// - Hero "Go deeper." pills: .hgo-zone spans the hero run from its top down to the
//   Go deeper point. While any of it is on screen the pills are off; once it has
//   scrolled fully above the screen, the header gets .go-on. A zone (not a 1px
//   sentinel) means even a fast flick can't skip the change: the observer always
//   fires when isIntersecting flips.
// - Results tiles: each gets .in once, when its top passes 88% of the screen, and
//   keeps it. Tiles revealed together are staggered (--rd).
//
// The CSS only acts on these classes on phones (desktop is unchanged), and only
// after this script has marked the elements (.go-io, .rs-io), so without JS or
// IntersectionObserver nothing is ever hidden by it.

const STAGGER_MS = 110;

function initHeroGo() {
  const hero = document.querySelector<HTMLElement>('header.hero');
  const zone = document.querySelector<HTMLElement>('.hgo-zone');
  if (!hero || !zone) return;
  // Past the zone = its bottom at or above the top of the screen. A zone with no
  // height (static layout) never switches anything on.
  const check = () => {
    const r = zone.getBoundingClientRect();
    hero.classList.toggle('go-on', r.height > 0 && r.bottom <= 0);
  };
  const io = new IntersectionObserver((entries) => {
    const e = entries[entries.length - 1]!;
    hero.classList.toggle('go-on', e.boundingClientRect.height > 0 && !e.isIntersecting && e.boundingClientRect.bottom <= 0);
  });
  io.observe(zone);
  // Belt and braces after momentum scrolling, a resize, or a back/forward restore.
  window.addEventListener('scrollend', check, { passive: true });
  window.addEventListener('resize', check, { passive: true });
  window.addEventListener('pageshow', check);
  check();
  hero.classList.add('go-io');
}

function initResultsTiles() {
  const section = document.getElementById('results');
  const tiles = section ? Array.from(section.querySelectorAll<HTMLElement>('.res-tile')) : [];
  if (!section || !tiles.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      let k = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const t = e.target as HTMLElement;
        t.style.setProperty('--rd', `${k++ * STAGGER_MS}ms`);
        t.classList.add('in');
        io.unobserve(t);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  // Tiles already above the screen (a reload part way down) start revealed.
  for (const t of tiles) {
    if (t.getBoundingClientRect().bottom <= 0) t.classList.add('in');
    else io.observe(t);
  }
  section.classList.add('rs-io');
}

export function initMobileReveal() {
  if (!('IntersectionObserver' in window)) return;
  initHeroGo();
  initResultsTiles();
}
