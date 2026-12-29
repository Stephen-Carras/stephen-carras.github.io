// Theme toggle, shared by every page that has a [data-theme-toggle] button (the home
// nav pill and the sub-page pill, SubPage.astro, so any page built on it gets this).
// public/theme.js already set data-theme before first paint (saved choice, else the
// system setting). Here: the toggle, remembering the choice in localStorage under
// "theme" (one origin, so a choice on one page applies to all of them), and
// following system changes until the visitor picks.
type Theme = 'light' | 'dark';

function saved(): Theme | null {
  try {
    const t = localStorage.getItem('theme');
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
    b.setAttribute('aria-label', label);
  });
  // Keep the browser UI color in step with the chosen theme, not just the system one.
  const color = theme === 'dark' ? '#000000' : '#FFFFFF';
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    m.content = color;
  });
}

export function initTheme() {
  const root = document.documentElement;
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  apply((root.getAttribute('data-theme') as Theme) || (mq.matches ? 'dark' : 'light'));

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
    b.addEventListener('click', () => {
      const next: Theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try {
        localStorage.setItem('theme', next);
      } catch {
        /* storage blocked: the choice lasts for this page view only */
      }
    });
  });

  mq.addEventListener('change', (e) => {
    if (!saved()) apply(e.matches ? 'dark' : 'light');
  });

  // Another tab (or page) changed the saved choice: follow it.
  window.addEventListener('storage', (e) => {
    if (e.key === 'theme') apply(saved() ?? (mq.matches ? 'dark' : 'light'));
  });
  // Back/forward cache: the page may have been frozen before a choice made elsewhere.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) apply(saved() ?? (mq.matches ? 'dark' : 'light'));
  });
}
