// Case study guard, shared by the build (astro.config.mjs, astro:build:done) and
// scripts/check-dist.mjs. A case study page is any built page under /case-studies/
// or any page marked data-case-study. It may not ship while a highlighted draft
// placeholder is left in it: a <mark> element, or bracketed draft text such as
// "[Alone, or with a small team? Say which.]". The Compliance case study is not
// published at all yet, so any built page named compliance fails too.
import fs from 'node:fs';
import path from 'node:path';

const PLACEHOLDER = /<mark\b|\[(?:[A-Z][^\]<>]{2,}|\.\.\.|…)\]/;

/** @param {string} rel path relative to dist, @param {string} html */
export const isCaseStudy = (rel, html) =>
  rel.split(path.sep).includes('case-studies') || /\bdata-case-study\b/.test(html);

/**
 * @param {string} root dist directory
 * @returns {string[]} problems, as "path: message"
 */
export function caseStudyProblems(root) {
  /** @param {string} d @returns {string[]} */
  const walk = (d) =>
    fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(d, e.name);
      return e.isDirectory() ? walk(p) : [p];
    });
  const out = [];
  for (const f of walk(root).filter((f) => f.endsWith('.html'))) {
    const rel = path.relative(root, f);
    if (/compliance/i.test(rel)) out.push(`${rel}: the Compliance case study is unpublished and must not be built`);
    const html = fs.readFileSync(f, 'utf8');
    if (!isCaseStudy(rel, html)) continue;
    const m = html.match(PLACEHOLDER);
    if (m) out.push(`${rel}: case study still has a highlighted placeholder (${html.slice(m.index, m.index + 60)})`);
  }
  return out;
}

/** Self-test, so a broken pattern can't pass silently. */
export function caseStudySelfTest() {
  const flag = ['<p>x <mark>[Alone, or with a small team? Say which.]</mark></p>', '<p>[Refresh cadence: daily?]</p>', '<p>[...]</p>'];
  const clean = ['<p>Tip 3 (see [1])</p>', '<p>An array [a, b] in code</p>'];
  const bad = [...flag.filter((h) => !PLACEHOLDER.test(h)), ...clean.filter((h) => PLACEHOLDER.test(h))];
  if (bad.length) throw new Error(`case-study guard self-test failed: ${bad.join(' | ')}`);
}
