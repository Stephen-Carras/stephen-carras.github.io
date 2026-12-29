// Guide guard, shared by the build (astro.config.mjs, astro:build:done) and
// scripts/check-dist.mjs. The everyday security guide (/guide/) must have tips 1 to
// TIP_COUNT in order, with no gap or duplicate, each with the id tip-N, a level
// (basic or advanced), risk text and help text. It checks the built page, so it covers
// the data (src/data/guide-tips.ts) and the markup (src/components/TipCard.astro).
import fs from 'node:fs';
import path from 'node:path';

/** Raise this when tips are added at the end. */
export const TIP_COUNT = 97;

/** Whether an HTML fragment has any text outside its tags. @param {string} html */
const hasText = (html) => /(?:^|>)\s*[^<\s]/.test(html.replaceAll('&nbsp;', ' '));

/**
 * @param {string} html the built guide page
 * @param {number} [count]
 * @returns {string[]} problems
 */
export function guideProblems(html, count = TIP_COUNT) {
  /** @type {string[]} */
  const out = [];
  /** @type {number[]} */
  const seen = [];
  for (const [card, attrs = ''] of html.matchAll(/<article\b([^>]*)>[\s\S]*?<\/article>/g)) {
    const n = Number(attrs.match(/\bid="tip-(\d+)"/)?.[1]);
    if (!n) {
      out.push(`the tip after ${seen.at(-1) ?? 'the start'} has no tip-N id`);
      continue;
    }
    if (seen.includes(n)) out.push(`tip ${n} appears more than once`);
    else if (n !== (seen.at(-1) ?? 0) + 1) out.push(`tip ${n} is out of order (after ${seen.at(-1) ?? 'the start'})`);
    seen.push(n);
    const level = attrs.match(/\bdata-level="(basic|advanced)"/)?.[1];
    if (!level) out.push(`tip ${n} has no level (basic or advanced)`);
    else if (!card.includes(`Tip ${n}, ${level}. `)) out.push(`tip ${n}: number or level missing from its title`);
    for (const [name, cls] of [['risk', 'gl-risk'], ['help', 'gl-help']]) {
      const body = card.match(new RegExp(`class="gl ${cls}"[^>]*>[^<]*</div>\\s*<div class="gv"[^>]*>([\\s\\S]*?)</div>`))?.[1];
      if (!body || !hasText(body)) out.push(`tip ${n} has no ${name} text`);
    }
  }
  for (let n = 1; n <= count; n++) if (!seen.includes(n)) out.push(`tip ${n} is missing (no id tip-${n})`);
  for (const n of seen) if (n > count) out.push(`tip ${n} is above TIP_COUNT (${count}) in scripts/guide-guard.mjs`);
  return out;
}

/** @param {string} root dist directory @returns {string[]} problems, as "path: message" */
export function guideFileProblems(root) {
  const rel = path.join('guide', 'index.html');
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return [`${rel}: missing /guide/`];
  return guideProblems(fs.readFileSync(file, 'utf8')).map((p) => `${rel}: ${p}`);
}

/** Self-test, so a broken pattern can't pass silently. */
export function guideSelfTest() {
  /** @param {number} n */
  const tip = (n, level = 'basic', risk = 'r', help = 'h') =>
    `<article class="gtip" id="tip-${n}" data-level="${level}"><h3><span>Tip ${n}, ${level}. </span>T</h3><div class="gl gl-risk">The risk</div><div class="gv">${risk}</div><div class="gl gl-help">How the tip helps</div><div class="gv">${help}</div></article>`;
  const flag = {
    gap: tip(1) + tip(3),
    'missing last': tip(1) + tip(2),
    duplicate: tip(1) + tip(2) + tip(2) + tip(3),
    'out of order': tip(2) + tip(1) + tip(3),
    'extra tip': tip(1) + tip(2) + tip(3) + tip(4),
    'no level': tip(1) + tip(2, 'undefined') + tip(3),
    'no risk': tip(1) + tip(2, 'basic', '') + tip(3),
    'no help': tip(1) + tip(2, 'basic', 'r', '<b> </b>') + tip(3),
    'no id': tip(1) + tip(2).replace('id="tip-2"', '') + tip(3),
  };
  const bad = Object.entries(flag).filter(([, h]) => !guideProblems(h, 3).length).map(([k]) => `not flagged: ${k}`);
  const clean = guideProblems(tip(1) + tip(2, 'advanced') + tip(3), 3);
  if (clean.length) bad.push(`false alarm: ${clean[0]}`);
  if (bad.length) throw new Error(`guide guard self-test failed: ${bad.join(' | ')}`);
}
