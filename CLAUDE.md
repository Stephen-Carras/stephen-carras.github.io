# Personal Website: Build Spec for Claude Code

Last updated: 2026-12-02. Supersedes every earlier version, including the dark/techy spec and the first light-theme spec.

## Goal
Static personal career site for Stephen, sent to recruiters. LinkedIn-style sections plus a human side ("Beyond work"). Target roles (the Contact "Open to" row, two groups): Startups and growth companies (AI Operations, AI Strategy, AI Engineering, Software Development, AI Security Engineering and Threat Intelligence roles) and Big Tech (AI Engineering, AI Security Engineering and Threat Intelligence roles), leading a small team at a company of roughly 1,000 to 5,000 people or fewer (about $180K to $220K base). Seattle-based, open to relocating (WA, TX, CA, NY, MA, SC, CO, UT) plus remote/hybrid.

## Source of truth for design and content
- The finished design is `design/Main.dc.html` in this repo (a Design Component: markup, CSS and one script in a single file; open it in a browser or read it as text). It is also published as the claude.ai artifact "Stephen — Personal Website": https://claude.ai/artifact/EYd7mipGDavQYu92LniX6i. Match it visually and copy text verbatim. Do not rewrite Stephen's wording.
- In `design/Main.dc.html`, images appear as `/_blob/<id>`. `source-images/image-manifest.json` maps every id to a real file in `source-images/`, with alt text and where it is used.
- Stephen's resume was compared line by line with the site on 2026-11-21 and the differences were resolved (see Decisions). The site text is now the reference. Do not "fix" content on your own; ask.
- `MOTION.md` (same folder) is the animation spec.

## Stack (decided)
- Astro, static output only (`output: 'static'`). No SSR, no server, no database, no auth.
- Content in structured files (JSON or YAML: `profile`, `roles`, `education`, `recommendations`, `trips`, `gallery`, `competencies`, `results`, `howIWork`) so a future multi-user profile product could reuse the schema. Templates read from these files. The search index is generated from the same files at build time (see Search).
- Fonts: system stack only, `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', Inter, 'Segoe UI', Arial, sans-serif`. No webfonts, no Google Fonts.
- Hosting: GitHub Pages, served at the custom domain `stephencarras.com` with Cloudflare in front (proxy, TLS, HSTS and security response headers; see `docs/cloudflare-edge.md`). The repo is public.
- Type checking: `npm run check` (`astro check`; `@astrojs/check`, `typescript` 6.x and `@types/node` 22.x as exact devDependencies). CI runs it as the "Type check" step before "Build". Fix real errors; never suppress them.
- Interactivity must work under the strict CSP, so ship one small external script file (no inline scripts, no inline event handlers). The design file uses inline handlers and an inline script; port them to the external file. Use native `<details>` and CSS wherever possible.

## Design (decided: Apple-style, light and minimal)
- Look: white and soft-gray alternating full-width sections, one blue accent, big semibold headlines with tight letter-spacing, generous whitespace, rounded 28px cards without borders, hairline dividers, no emojis, no mono type, no bordered pill clutter.
- Tokens (light): bg `#FFFFFF`, alt bg `#F5F5F7`, hairline `#D2D2D7` / `#E8E8ED`, text `#1D1D1F`, secondary `#424245`, tertiary `#5C5C61`, muted `#6E6E73` (both darkened from the original to meet WCAG AA), accent text `#0066CC`, button fill `#0071E3` with white text. Nav link rest `#58585C`, hover `#000000`.
- Tokens (dark): bg `#000000`, alt `#121214`, card `#1D1D1F`, hairline `#3A3A3C` / `#2A2A2D`, text `#F5F5F7`, secondary `#D2D2D7`, tertiary `#A1A1A6`, accent `#2997FF`. Nav link rest `#C7C7CC`, hover `#FFFFFF`.
- Award pill colors (TIME pill): light bg `#FFF3DC` / text `#9A4A00`; dark bg `rgba(255,159,10,0.16)` / text `#FFB340`.
- Focus: every interactive element gets a visible `:focus-visible` ring in the accent color (`--ring`). Hover styles live inside `@media (hover:hover)` so touch devices never get stuck hovers.
- Theme toggle (sun/moon in the nav). Default to the visitor's system preference (`prefers-color-scheme`), follow system changes until the visitor picks, remember the choice, and avoid a flash of wrong theme in a CSP-compatible way (external script in `<head>`, set `data-theme` before paint). `color-scheme` meta is set.
- Layout: max content width 1080px, fluid, must work at phone width. Touch targets at least 44px (below 860px the small controls grow to 44px). Contrast at least 4.5:1. Respect `prefers-reduced-motion`.
- Sticky translucent top nav (48px): personal mark + name, links, Search button, theme toggle. Links hidden on narrow screens except name, search and toggle.
- **Personal mark**: Stephen's illustrated black-and-white hooded portrait. 28px round mark beside his name in the nav, 96px round portrait in Beyond work. It is an opaque image on a white circle in both themes (do not invert it in dark mode; inverting turns the face into a negative). The current source is only about 288x360px, so never display it larger than about 100px until Stephen provides a higher-resolution version (ask him to regenerate it at 1024px or larger).
- Print: a print stylesheet exists (hides nav and search, expands all details, no animations, avoids breaking figures). It currently prints about 24 pages; a one-page resume-style print view is an optional later task.

## Page structure (in order)
Skip link ("Skip to content") first, then the nav, then `<main id="main">`.
1. Nav: round personal mark + "Stephen Carras", links (Results, About, Experience, Education, Recommendations, Beyond work, Contact), Search button (⌘K hint), theme toggle. Between 861px and 1100px the links sit closer together (and the ⌘K hint hides up to 940px) so all seven fit on one line.
2. Hero (centered, `id="top"`): round headshot, name, headline "From whiteboard / to shipped" (two lines, `hero.headline` in `profile.yaml`), sub-line "Security, AI, and strategy. Turning business goals into secure builds that launch." (`hero.sub` in `profile.yaml`, white with a text shadow over the photo, `text-wrap: balance`; see Decisions 2026-12-02), one button: "Contact me" (opens the popup). There is no resume download anywhere. The hero ends with a statement band that fades in near the end of its scroll: a large statement (`.hstmt`) and three short lines under it (`.hsub`), text in `profile.yaml` `hero.statement` (see Decisions 2026-12-02). Then "Seattle, WA · Penn State MBA & M.S. in Cybersecurity", the wide Seattle skyline image (4:1, not cropped), and "Experience across Boeing · T-Mobile · FTSE Russell · InductEV · Constellation Energy".
3. Results (gray, `id="results"`): "Results that moved the business." Four tiles in a 2x2 grid: $13.4M (new revenue potential unlocked in 8 months by a 5-person strategy team, Startup · Series C), $3.46M (network modernization in progress to handle future rate increases, Boeing), 37 days (facility WiFi upgrade delivered without impacting production-rate targets, Boeing), 45,000 (unassigned assets traced to owners with automated tools; unknown-owner backlog cut 30%, T-Mobile). Each tile has its own view timeline (`--tile`) and is assembled by the time its top reaches the 2/3 line (see MOTION.md).
4. About (white, `id="about"`): bold lead paragraph, then all body paragraphs shown in full (no Read more / Show less toggle; removed at Stephen's request 2026-11-22). All paragraph gaps equal (26px). The text ends with "I'd love to connect." Then Expertise & Tools (gray, `id="focus"`): 12 highlighted chips (mostly AI tools plus three leadership skills: Claude & Claude Code, Cursor, OpenAI Codex, AI Agents & MCP Multi-Agent Workflows, Anthropic & OpenAI APIs, ChatGPT, Gemini, Perplexity, Microsoft 365 Copilot, Cross-Functional & People Leadership, Executive & Board Communication, Organizational Change Management), "Show all +" / "Show fewer −" (no count) shows every item in two labelled blocks: Skills (AI & Transformation, Leadership, Business Strategy & Operations) then Tools (AI Tools, Data & Analytics, Platforms & Infrastructure). The title and chips fade in when the title's top edge is 67svh from the top of the screen (`--focus-reveal-y`; see MOTION.md).
5. Experience (white, `id="experience"`): an intro line, then per company a two-column group (left: logo, name, tenure, an "Expand all roles +" / "Hide roles −" pill, status pills shown when open; right: role cards). Each company is a CSS-first accordion (one hidden checkbox per company, `jr-0`..; every toggle is a `<label for>` that checkbox holding a `span.jr-tg` with `role="button"`, `tabindex="0"`, `aria-expanded` and `aria-controls`, because ARIA allows no role on `<label>`; the focus ring is drawn on the label); opening it morphs every role card in place (meta lines collapse; pills, Role Overview, Key accomplishments and Skills grow in, staggered). Several companies can be open at once. See "Role and company format" and `src/scripts/experience.ts`.
6. Education (gray, `id="education"`): Penn State, sticky left column like Experience; four degrees (MBA 3.93 GPA, M.S. Cybersecurity Analytics and Operations 3.97 cumulative GPA summa cum laude, and two bachelor's degrees with **no GPA shown**); MBA and M.S. coursework collapsed behind "Coursework +" / "Hide coursework −" (no count), shown open as labelled rows (see Decisions 2026-11-30).
7. How I work (white, `id="how"`): lead sentence plus six numbered rows (01 to 06, large numbers, text and number swapping sides each row): Hands-off, with a clear rhythm / Hands-on when it counts / Start with the data / Keep the long view / Learn the whole business / Simplify until it's obvious (built an internal tool with Amazon Kiro that lets division executives at a Fortune 500 company track manufacturing milestones in real time; no outcome metric yet).
8. Recommendations (gray, `id="recommendations"`): "What people say." Four horizontal scroll-snap cards, newest first: Collin Long (Aug 28, 2025), Kevin Murphy (Dec 9, 2023), Allen Khaligh, Kelsey Heick. Quotes clamp with Read more / Show less. Quote typos ("inisitatives", "pursing", "recommend course of action") are the writers' own words and stay verbatim. A "Swipe or scroll to read more" hint with a nudging arrow sits above the track with round previous/next buttons. The carousel loops (see Behaviors). Cards and the previous/next buttons are white (`--card`) on the gray band.
9. Beyond work (`id="beyond"`, over the pinned airplane-window photo), in this order: intro line, "A little about me" (96px portrait beside four paragraphs), Hobbies & Interests (`id="hobbies"`), Trips & Places panels, then the Photography grid, where the section ends. There are no "Ask me about", "Now", Books or Music cards; books and music live only in the Hobbies & Interests breakdown. See "Beyond work layout" under Behaviors.
10. Contact (gray, `id="contact"`; one top-padding rule, `max(24px, 36svh)` in `sections.css`, so the top of "Let's talk." sits about 38% of the screen height below the section top): "Let's talk.", an intro paragraph naming the target roles (see Decisions 2026-11-30), buttons Email me and LinkedIn (no resume button), rows for Open to, Reply time, Where (grouped by state).
11. Footer: two small lines, "Designed and built with Claude" and "Views expressed on this site are my own." Nothing else (no copyright line, no links).

## Role and company format (decided, keep uniform)
Every role shows three lines under its title:
1. `Full-time · {duration}` (all roles are full-time)
2. `{Mon YYYY} – {Mon YYYY | Present}`
3. `{City, State, Country} · {On-site | Hybrid | Remote}` (a role may have only a country, or no location line)
Every company header (left column) shows `Full-time · {total tenure}`, computed from the earliest start to the latest end (or today). Status pills (shown when the company is open):
- InductEV: grey-blue "Company acquired", then an amber link pill "TIME Best Inventions 2024 ↗" to https://time.com/collections/best-inventions-2024/7094804/inductev-wireless-charging-network/ (opens in a new tab, screen-reader text says so).
- Atlantian Labs (formerly shown as "Stealth Startup"): pills "Bootstrapped" then "Company shut down", and an "AL" initials tile in place of a logo.
Inside an expanded role, in this order: pills ("Most recent" on the current role, dates, Full-time, short location), Key accomplishments bullets (16px, metrics semi-bold: `**…**` in `roles.yaml`), Role Overview (the sentence, then its `overviewBullets`), Skills pills. No per-role toggles. All Experience text (titles, accomplishments, overviews, overview bullets, skills, header pills) matches the approved design mock word for word (published design, 2026-11-29); dates, durations and locations come from `roles.yaml`.

## Search (built, must be ported)
A full-screen search overlay opened by the nav button, ⌘/Ctrl+K, or `/`. Esc closes. Behavior:
- Index is generated at build time from the content files (about 195 entries). Kinds, in ranking priority: Company, Role, Skill, Tool, Education, Coursework, Result, Recommendation, About, How I work, Place, Interest, Book, Music, Podcast, Recognition, Contact, Jump to. Entries with the same title are merged into one row with combined kinds (for example "Skill · Tool") so there are never duplicates.
- Matching: lowercase, accent-stripped (NFD) tokens; every token must match the entry's haystack text; titles that start with the query score higher; ties broken by kind priority. Haystack text must never contain template placeholders. Company rows show "Full-time" as their subtitle (not a computed duration).
- Empty query shows quick jumps (the sections, Contact me, LinkedIn) and suggestion pills: Boeing, AI strategy, Tableau, Penn State, Startups, Leadership.
- Nothing is highlighted until the visitor hovers or uses arrow keys. Hovering the header, heading or pills clears the highlight. Enter with no highlight opens the top result.
- Choosing a result closes the overlay, scrolls to the target, opens it if it is collapsed (role, coursework, Expertise & Tools, the Hobbies & Interests breakdown), and flashes a soft highlight for 2s. A recommender's name opens and scrolls to that person's card in the carousel. Contact me opens the popup. LinkedIn opens in a new tab.
- Accessibility: combobox/listbox pattern (`role="combobox"`, `aria-controls`, `aria-activedescendant`, options with ids), a live-region result count, focus trap, focus returns to the opener on close, page scroll locked while open.
- **Maintenance rule:** every new recommendation, role, trip, book and so on must be added to its content file so it appears in the index automatically. If a recommender is missing from the recommendations file, search cannot jump to that card.

## Behaviors to implement exactly
- **Durations are computed**, never typed. Each role stores `start` and `end` as `YYYY-MM` (`end` null means Present). Months count inclusively (start month through end month), like LinkedIn: for example Jun 2020 to Nov 2023 is 3 yrs 6 mos. Company totals are computed from the earliest start to the latest end (or today). The current Boeing role and Boeing total must keep counting up: compute client-side, or rebuild monthly with a scheduled GitHub Action. Do not leave a stale number. Ended roles may be static.
- **Contact me popup**: modal with focus trap, Escape and backdrop click to close, close button, `role="dialog"` `aria-modal="true"`, returns focus to the opener. Content order: LinkedIn (linkedin.com/in/stephencarras), then email with a Copy button (live-region confirmation), then "Usually within 1–2 business days." No resume row.
- **Email me**: the `mailto:` address is assembled at runtime (split string) with the subject "Hello Stephen". Click tries to open the visitor's mail app. If no mail app takes focus within about 2 seconds (no window blur, page still visible), open the contact popup so the visitor can copy the address. Inside an iframe, open the `mailto:` with `window.open`.
- **Looping carousel**: Recommendations loops endlessly (the only carousel left; `src/scripts/carousel.ts`). Render the cards once in HTML and add the two clone sets in JS (clones are `aria-hidden="true"` and their links and buttons get `tabindex="-1"`, so crawlers and screen readers see each item once). Start scrolled to the middle set. After scrolling stops (about 140ms), if the position leaves the middle set, jump by exactly one set width with scroll-snap temporarily off. Previous/next buttons scroll by one card (smooth, `auto` for reduced motion). Tracks are `role="region"` with an `aria-label`, keyboard focusable.
- **Beyond work layout** (from the published design mock, 2026-11-29; `src/components/Beyond.astro`, data in `beyond.yaml`, `gallery.yaml`, `trips.yaml`):
  - "A little about me": the 96px portrait on the left, the heading and four paragraphs (`gallery.yaml` `paragraphs`, Stephen edits them) to its right, full content width; stacked on phones.
  - Hobbies & Interests: no card, straight on the section like Expertise & Tools. 10 featured pills (18px, glass fill `--cardw`) shuffled once on each page load (entrance stagger follows DOM order), then "Show all +" / "Show fewer −" (no count; 29 items). The breakdown rows, in order: Podcasts, Hobbies & Interests, Books (title, author muted), Music. Same morph as Expertise & Tools (`src/scripts/comp-morph.ts` handles both; pills pair with their twins by their own first text node; clones attach to the section if an ancestor has a transform, filter or backdrop-filter). New class names only (`.hob-*`); never reuse `.hl`.
  - Trips & Places: 11 panels (Toronto, Seoul, Florence, Rome, Jeju Island, Vancouver, Boston, New York City, Los Angeles, Baltimore, Washington DC) in one 380px row (`.tstrip`), an accordion at 761px and up: one panel wide, its neighbors progressively thinner (flex-grow 6, 2.4, 1.4, .9 on each side, the rest .5), Toronto starts wide, pointing at or keyboard-focusing a panel makes it the wide one, caption only on the wide panel. `src/scripts/accordion.ts` picks the active panel (`.on`, with `.act` on the row) from real pointer movement, keyboard focus or a tap, and keeps it until the pointer leaves the box the panel had when picked; plain `:hover` made the wide panel chase along the row as panels resized under a resting cursor. Without the script the row keeps its default state. The gaps are 3px transparent side borders so the pointer never drops out between panels; the previous-sibling `:has()` rules sit in their own `@supports selector(:has(+ *))` block (it also stops the minifier merging them). Caption: city 22px/600 and country 14px over a dark gradient. Panels have `tabindex="0"` and `aria-label` ("Toronto, Canada"), which labels the thin panels that show no caption. At 760px and below: a swipeable 300px row of 240px panels, captions always visible, no grow.
  - Photography: at 761px and up an accordion like Trips & Places (300px tall, 4px transparent side borders, the first photo starts wide, caption only on the wide photo, one line with an ellipsis, the slight zoom on the wide photo; same `accordion.ts`); every figure has `tabindex="0"` and its figcaption names it. At 760px and below the unchanged 2-column grid. Photos in order: driftwood stump, Seattle skyline, beach silhouettes, snow-capped range, Mount Rainier from a hilltop, Rainier through the evergreens, each with a short caption over a bottom gradient and a slight zoom on hover. Phones: two columns, first tile full width, 200px tall (12px corners, hairline border, 14px gap). No carousel, dots, autoplay or lightbox.
  - Section headings use the normal h3 (24px, 600): no monospace, no "~/" prefixes.
- Recommendation Read more / Show less: the quote's height animates between a clamp (5 lines) and its measured full height; the button has `aria-expanded`.
- Recommendations: no "Write a recommendation" button at launch.
- Beyond work: no placeholder links. A Spotify/Apple Music link is omitted until Stephen provides a public playlist URL (link out only, no embed).
- External links open in a new tab with `rel="noopener noreferrer"` and visually hidden "(opens in a new tab)" text.

## Accessibility (already built, keep)
Skip link, `<main>` landmark, one `h1`, ordered headings, `aria-expanded` on every toggle, `aria-live` on the copy button, `role="status"` on the search count, visible focus rings, 44px touch targets on mobile, WCAG AA contrast in both themes, reduced-motion support everywhere (see MOTION.md). Run an accessibility check (axe or Lighthouse) before launch.

## Sharing and first impression
Assets are in `site-assets/`: `og-image.png` (1200x630), `favicon.ico`, `favicon-32.png`, `favicon-48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`, `head-snippet.html`, `404.html`. `head-snippet.html` holds the full `<head>` (title "Stephen Carras | Security, AI, and Strategy", description, Open Graph and Twitter tags, icons, manifest, `color-scheme`, referrer policy, CSP). **The site URL is `https://stephencarras.com`, set once as `site` in `astro.config.mjs`; the canonical link, Open Graph URLs and the JSON-LD schema are built from it. Change that one line for a custom domain.** Open Graph and Twitter titles equal the page title. The 404 page matches the site. Do not use em dashes anywhere in site copy or metadata (Stephen asked for them to be removed); use commas, colons, periods or a pipe in titles. En dashes in date ranges are fine.

## Content rules
- Do not invent content. Anything missing is asked for, not filled in.
- Boeing is a current employer. Stephen confirmed with Boeing that the content as written (including the Kiro tool description and the numbers) is fine to publish. Keep wording exactly as in the design.
- Do not publish a home address or phone number. There is no resume download.
- Photos: strip EXIF/GPS at build time, resize (max about 1200px for gallery photos, 960px for cards, 640px for the headshot), `loading="lazy"` below the fold, meaningful alt text. Add width and height (or aspect-ratio) to every image to prevent layout shift. A blur or skeleton placeholder while images load is a good Astro-side improvement.
- Trip and gallery photos: Stephen confirmed he is okay with the current photos. Gallery images are only 480x360, so they look soft on large or high-density screens; use originals if he supplies them.
- Logos are trademarks of those companies; keep them small and used only to identify the employer.

## Privacy and consent (resolved)
- Resume PDF: not published, no download link. Phone number and Gmail address are not in the HTML as plain text; the email is built at runtime.
- Recommendations: all four people (Allen Khaligh, Kelsey Heick, Collin Long, Kevin Murphy) confirmed Stephen may publish their quote and photo.
- Boeing: Stephen confirmed external posting is fine.
- Gallery silhouettes photo: Stephen is comfortable with it.

## Security requirements (non-negotiable)
Repo and account
1. Passkey/2FA on the GitHub account. Recovery codes stored offline.
2. Branch protection on `main`: PR required, status checks required, no force-push, linear history.
3. Signed commits (SSH or GPG) and "require signed commits" on `main`.
4. Secret scanning + push protection enabled. Never commit `.env` files. Add a `.gitignore` first.
5. `SECURITY.md` with a reporting contact.

Supply chain
6. Commit the lockfile. `npm ci` in CI. Minimal dependencies, review every addition.
7. Dependabot for npm and GitHub Actions. CodeQL enabled.
8. All GitHub Actions pinned to full commit SHAs. Workflow `permissions:` least privilege (`contents: read`; `pages: write` and `id-token: write` only on the deploy job).
9. Deploy via the official GitHub Pages Actions flow, no long-lived token.

Site hardening
10. No third-party scripts, trackers, fonts, or embeds. No inline scripts or inline event handlers. (The design file uses inline styles and an inline script; move them to a stylesheet and an external script.)
11. Strict CSP via `<meta http-equiv="Content-Security-Policy">`: `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'`. Meta CSP cannot cover `frame-ancestors`. Note: `mailto:` links and `window.location` to `mailto:` are not blocked by this policy.
12. External links `rel="noopener noreferrer"`. `<meta name="referrer" content="strict-origin-when-cross-origin">`.
13. HTTPS enforced in Pages settings. Add `/.well-known/security.txt`.
14. Lighthouse and accessibility check before launch.

## Response headers (Cloudflare edge; was "Known limitation")
GitHub Pages cannot set response headers, so Cloudflare sets them (Transform Rule "Security headers"): `Content-Security-Policy: frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment, usb, accelerometer, gyroscope, magnetometer all off), `Cross-Origin-Opener-Policy: same-origin`. The page CSP stays as a meta tag in the HTML as defense in depth. HSTS is 6 months, apex only, and preload is deliberately off. This configuration lives in Cloudflare, not in the repo: `docs/cloudflare-edge.md` records it and gives the verification curl (it needs a browser User-Agent and `Accept: text/html`). Keep Cloudflare Web Analytics and Rocket Loader off (both would inject or rewrite scripts). The domain is verified on the GitHub account; never leave dangling DNS records.

## Assets (all provided in this repo)
- `source-images/`: 31 images (hero headshot, personal mark, Seattle banner, 7 company logos, 4 recommender photos, 11 trip photos, 6 gallery photos) plus `image-manifest.json` (id, file, where used, alt text). Atlantian Labs has no logo; it uses the "AL" tile.
- `site-assets/`: sharing image, favicons, manifest, head snippet, 404 page.
- Still wanted from Stephen when he has them: a higher-resolution personal mark (original is about 288x360), originals of the 480x360 gallery photos, and a wider Seattle banner (about 1400px).

## Decisions made with Stephen (2026-11-21)
- Resume download removed from hero, Contact section, popup and search.
- "Stealth Startup" renamed "Atlantian Labs". "Constellation" renamed "Constellation Energy" everywhere.
- Undergraduate GPAs (3.8 and 3.4) removed. Graduate GPAs stay.
- Boeing Lead role stays "Auburn, Washington · On-site" on the site, even though his resume says Seattle, Hybrid (he will update the resume).
- Boeing bullet says VP briefings "reach Boeing's CIO, CEO, and Board" (his resume wording); the About paragraph says he briefs "VPs and Directors" monthly. Both stay.
- T-Mobile title is "Security Engineer".
- InductEV Senior Manager: reports to the CEO, location Renton, Washington · Remote, paragraph says "formerly Momentum Dynamics".
- The "Apple simplicity" fun fact was tried and removed; it does not belong anywhere right now.

## Decisions made with Stephen (2026-11-25)
- Placement rule: Claude Code and Amazon Kiro are named only in Experience, "How I work" and Expertise & Tools. Personal hobbies (AI podcasts, biographies, trips, GitHub profile, Muse, Netflix) appear only in Beyond work. About names neither.
- Core competencies: Microsoft 365, Visio and Smartsheet removed (28 total). Salesforce stays. (Superseded 2026-11-25, see below.)
- Section renamed "Expertise & Tools" (anchor stays `#focus`) and split into Skills and Tools blocks, 54 items (52 at the split; Cloud Security and AWS added 2026-12-05). Microsoft 365, Visio and Smartsheet are back in (Platforms & Infrastructure). In search, Skills-block items are kind "Skill" and Tools-block items are kind "Tool".

## Decisions made with Stephen (2026-11-27)
- New positioning (PR #53). Open to: Startups and growth companies, "Head of AI Operations or AI Strategy. Looking to own AI-driven strategy and operations for a business area end-to-end: deciding what gets built and why, and working hands-on across engineering, data, security and automation." Big Tech, "AI Engineering and AI Security Engineering roles." Chief of Staff is no longer a target role.
- Page title "Stephen Carras | AI, Strategy & Operations"; `og:title` and `twitter:title` equal it. Meta description (147 characters): "Stephen Carras works across AI, strategy, operations, engineering and security, and builds AI workflows used by teams and executives. Seattle area." One-sentence summary (JSON-LD `description`, `og:description`, `twitter:description`): the same sentence ending "Based in the Seattle area."
- Use the approved strings exactly; no present-tense ownership claims ("I lead", "I own", "I run") unless Stephen approves them.
- Left unchanged in #53, pending Stephen's wording: the How I work lead ("data-driven"), and the last About paragraph ("turning ideas into execution"). The JSON-LD `jobTitle` was settled on 2026-11-30.

## Decisions made with Stephen (2026-11-29)
- Beyond work rebuilt from the published design mock (PR #68; `docs/design-ref/beyond.reference.html` was never committed). New "A little about me" text (four paragraphs), Hobbies & Interests with a 29-item breakdown, Trips & Places panels and a Photography grid replace the gallery and trips carousels. The Books and Music cards and their pop-ups are removed. Hobbies dropped from the old list: Building My GitHub Profile, Planning Trips with Muse, Reading Biographies, Watching Netflix. The "Ask me about" and "Now" cards were then removed too (PR #70), so the section ends with Photography.
- Nav gains "Beyond work". Contact's top padding is one rule, `max(24px, 36svh)` (PR #71): the cap top of "Let's talk." sits about 38% of the screen height below the section top at 1440x900, 1920x1080 and 1280x800. (An earlier "192px less" rule removed too much and was replaced.)
- Experience text is taken from the published design mock (the `docs/design-ref/` content file was never committed). Key accomplishments now come before Role Overview, most roles gained overview bullets, T-Mobile's overview is the TSD&O sentence, and Atlantian Labs has a "Bootstrapped" pill.

## Decisions made with Stephen (2026-11-30)
- New share image: `og-image.png` is `source-images/Waves.png` scaled and center-cropped to 1200x630 (a dark wave background, no text). `og:image` is `/og-image.png?v=2` to bust social caches (bump the version on the next change); the JSON-LD `image` keeps the plain URL. `og:image:alt` is "Dark background with flowing wave lines."
- Contact intro (PR #83): "I'm open to conversations about AI and Security Engineering roles and Engineering Leadership roles, ideally leading a small team at a fast-moving company of up to about 5,000 people, or at Big Tech. Based in Seattle, open to relocating, remote and hybrid." The "Open to" search entry's subtitle is "AI & Security Engineering · Engineering Leadership" (`contact.sub` in `search.yaml`; without it the subtitle falls back to the Open to group labels). The visible Open to rows keep their #53 wording. `design/Main.dc.html` matches (PR #84). Chief of Staff no longer appears anywhere on the site.
- Boeing's current role is "Lead, Subsidiary Cybersecurity Strategy" (PR #75). Key accomplishments, in order: the Spirit AeroSystems CISO merger bullet (new), "Own milestone alignment for a multi-year transformation roadmap…", the VP briefings bullet (**$5M**), the subsidiaries-on-two-continents bullet. The $30M capital funding bullet was removed. Role Overview gained four bullets under the paragraph (PR #77): risk register, governance reviews, link to Boeing enterprise security, monthly VP-level dashboards.
- Graduate coursework is grouped (PRs #80, #81, #82): the MBA shows "Core Classes" (13) then "Concentration Classes" (6), the M.S. one "Core Classes" row (10), every class on its own line, no counts in the labels or the toggle. Data: `courseworkGroups` in `education.yaml` (the schema flattens it into `coursework` for search and fails the build on a repeated class or more than 19).
- Expertise & Tools reveal trigger (PR #79): starts when the title's top edge is at 67svh, fully in 7.5svh later, on the `--sec` timeline. The latch point follows it (`--rise-end-len`, a registered length, read by `section-latch.ts`).
- Source images (PRs #76, #78): the unused wave background images are deleted (the wave sections had no photo); `source-images/Waves.png` (the share-image source) and `source-images/Seattle Skyline.avif` (the 2940x1960 original of the Results background) are kept in the repo. Keep `Seattle Skyline.avif`.
- Contact "Open to", Startups and growth companies (replaces the #53 text): "AI Operations, AI Strategy, AI Engineering, Software Development, AI Security Engineering, and Threat Intelligence roles. Looking to work hands-on across engineering, data, security, and automation." No "Head of" in this entry. Big Tech: "AI Engineering, AI Security Engineering, and Threat Intelligence roles."
- JSON-LD `jobTitle` is "Cybersecurity & AI Engineering" (`src/layouts/Base.astro`; was "Strategy & Operations Leader"). It is metadata only, not shown on the page.

## Decisions made with Stephen (2026-12-02)
- Hero sub-line under the headline: "Security, AI, and strategy. Turning business goals into secure builds that launch." (Was "Strategy, operations, and rapid AI prototyping" followed by an em dash and "turning business goals into builds that launch."; the em dash exception no longer applies.)
- Hero statement: "Tech, security, and business used to be separate jobs. AI is merging them. I already operate across them." (PR #91 first used "Business, tech, and security…"; was "Business and tech used to be separate jobs. AI is merging them. I'm already in both.") The smaller text under it is three fixed lines in one `<p class="hsub">`, each a `display:block` span with the lead word bold (600) in `--t0` and the rest in the muted `--t2`: "**Technical** enough to build it." / "**Security-minded** enough to trust it." / "**Business-minded** enough to know why it matters." (Was one line: "Technical enough to build it. Business-minded enough to know why it matters.") Data: `hero.statement.support` in `profile.yaml` is a list of `{ lead, rest }`. Each line has `text-wrap: balance`, so on phones the third line wraps as "Business-minded enough / to know why it matters." Font size, max-widths and the scroll fade are unchanged. The statement appears only in `profile.yaml` (not in search, metadata, JSON-LD or the design file).
- Share preview v3: page title, `og:title` and `twitter:title` are "Stephen Carras | Security, AI, and Strategy" (replaces the 2026-11-27 title). `og-image.png` is a new 1200x630 image (illustrated portrait, "Stephen Carras", "From whiteboard to shipped." and a blue rule on a dark wave background; source `source-images/card for text link.png`, metadata stripped), in `public/`, `site-assets/` and `docs/design-ref/`. `og:image` is `/og-image.png?v=3`. `og:image:alt` is "Stephen Carras, illustrated portrait, with the line From whiteboard to shipped, on a dark wave background." (replaces the 2026-11-30 image and alt). The meta description and `og:description` were left unchanged.

## Decisions made with Stephen (2026-12-02, T-Mobile title, Trips & Places and Photography, PRs #104 and #105)
- T-Mobile role title is "Security Engineer" (PR #104; was "Engineer, Cybersecurity | Strategy & Transformation Lead"). Summary, bullets and skills unchanged; "Cybersecurity Engineering" stays as a skill.
- Trips & Places gains six places after Jeju Island: Vancouver (Canada), Boston (Massachusetts), New York City (New York), Los Angeles (California), Baltimore (Maryland), Washington (DC), with photos and alt text in `image-manifest.json`. All 11 panels sit in one row: an accordion at 761px and up, a swipeable row at 760px and below. A small script (`accordion.ts`) picks the active panel so hovering never chases along the row. Photography becomes an accordion at 761px and up (first photo starts wide); the 2-column grid at 760px and below is unchanged.
- The six trip photos are committed as Stephen provided them (960px wide, no EXIF, not re-encoded).
- `design/Main.dc.html` was not hand-edited for #104 or #105. It still has the old T-Mobile title and the old Trips & Places and Photography layouts until it is re-synced from the Claude Design artifact; the site and this file are the reference for those parts.
- Search has no alias support: "boston", "los angeles", "washington" and "new york" find their places; "nyc" finds nothing, "la" and "dc" match other entries first (substring matching). No aliases were added.

## Decisions made with Stephen (2026-12-02, repo hardening, PRs #98, #99 and #102)
- Security checklist: items 1 to 5, 7, 9 and 13 done in GitHub settings, plus the Actions settings (GitHub-created actions only, full-SHA pinning required, read-only workflow token, Actions cannot approve PRs, approval for all external contributors' fork PR workflows). Ruleset "Protect main": PR required, squash only, linear history, signed commits, no force push or deletion, empty bypass list, required checks "Build and check", "Analyze (actions)", "Analyze (javascript-typescript)". Do not rename those jobs.
- Cloudflare in front of GitHub Pages: SSL Full (strict), TLS 1.2 minimum, TLS 1.3, Always Use HTTPS, Automatic HTTPS Rewrites, HSTS (see "Response headers"), DNSSEC, Email Address Obfuscation on (rewrites nothing here). The domain sends and receives no email: SPF `v=spf1 -all`, DMARC `p=reject; adkim=s; aspf=s`, null MX.
- LICENSE: MIT for the source code only; site content (text in `src/data`, images in `source-images`, `public`, `site-assets`) is copyright Stephen Carras, all rights reserved. `package.json` has `license`, `repository`, `homepage` and stays `private: true`. `.github/CODEOWNERS` is `* @Stephen-Carras`. README has an "AI assistance" section: "Built with AI assistance (Claude Code). I review and own every change."
- `START-HERE.md` removed.
- Lighthouse on the live URL (13.7.0): home page 100 in Performance, Accessibility, Best Practices, SEO and Agentic Browsing on mobile and desktop (Agentic Browsing after the Experience toggle fix above); `/404.html` SEO 66 only because it is `noindex`. The checklist's last open box is ticked.
- Public verification log `docs/verification.md` (PR #102), linked from the README Security section and the top of `SECURITY-CHECKLIST.md`. It records, dated 2026-12-02: the "Protect main" ruleset and two gate tests (a direct push to `main` rejected with GH013; PR #101 with a deliberate type error failed "Build and check", merge was blocked with no bypass, deploy skipped; closed without merging), the Actions settings, branch hygiene (auto-delete merged branches, only `main`), supply chain and secrets (gitleaks 8.30.1 full-history scan: 110 commits, no leaks; only GitHub noreply author addresses), point-in-time grades (Security Headers A+, Mozilla HTTP Observatory A+ 130/100 with 12 of 12, SSL Labs A+ on all four endpoints, Lighthouse scores as in `SECURITY-CHECKLIST.md`), security.txt (RFC 9116, expires 2027-06-01), the email-spoofing DNS records, copy-paste re-check commands, and known limitations (solo maintainer so no required approval and CODEOWNERS not enforced, full CSP as a meta tag, HSTS apex only without preload, GitHub Pages `access-control-allow-origin: *`).
- Rules for `docs/verification.md`: facts only, dated, reproducible; use only facts Stephen gives and add no claims. Never mention the type of two-factor authentication or passkeys, where recovery codes are kept, registrar or domain lock status, any account, token or key identifiers, any email address, outstanding or planned to-do items, or any control not already listed there. Lighthouse numbers must match `SECURITY-CHECKLIST.md`.

## Decisions made with Stephen (2026-12-05, Expertise & Tools)
- Expertise & Tools gains two items (54 total): "Cloud Security" after "Cybersecurity" in Skills > AI & Transformation, and "AWS" before "Cloudflare" in Tools > Platforms & Infrastructure. Neither is highlighted. Search picks them up automatically (Cloud Security as kind Skill, AWS as kind Tool, both open the "Show all" panel).

## Decisions made with Stephen (2026-11-28)
- Experience rebuilt as a company accordion from the Claude Design mock (Main.dc.html in the published design). InductEV shows one role: the Strategic Advisor role is removed. FTSE Russell has no Key accomplishments and no "An LSEG Business" pill. No per-role "Key impact +" buttons, no duplicate tenure pill, no role-count pills.
- How I work uses numbered rows (01 to 06) instead of the 3-column grid. Copy unchanged.

## Open items
- Higher-resolution personal mark; use it as the favicon source once available.
- Optional: add resume context lines (for example "Supporting 737, 767, 777 & 787 programs", "acquired by Electreon") back to roles.
- Optional: an outcome metric for the "Simplify until it's obvious" card.
- Optional: a force-directed "through-line" career graph (proposal only: about 25 to 30 nodes, five capability hubs, companies on a time axis, list fallback on phones, no CDN). Stephen has not decided whether to build it or whether the panel should be dark.
- Optional: one-page printable resume view.
- Spotify or Apple Music public playlist link (omitted for now).
- Known small nits: FTSE Russell and Atlantian Labs each have a paragraph that nearly repeats their single bullet(s); the T-Mobile skills line is still security-heavy while the bullets are strategy-focused.
- Re-sync `design/Main.dc.html` from the Claude Design artifact (T-Mobile title, Trips & Places, Photography).
- Test on a real device: Recommendations loop, Trips & Places and Photography accordions on touch (tap to open at 761px and up), Email me fallback, system dark default.

## Definition of done
- `npm ci && npm run build` succeeds.
- Deployed via GitHub Actions to Pages.
- Visual match to `design/Main.dc.html` in light and dark at 1440px and 390px widths.
- Durations match the computed values; search, popup, the Recommendations carousel, Trips & Places panels and all toggles are keyboard-accessible; no console errors under the strict CSP.
- All security items checked off in `SECURITY-CHECKLIST.md` in the repo.
