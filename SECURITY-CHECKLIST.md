# Security checklist

Tracks the "Security requirements (non-negotiable)" in CLAUDE.md. **[x]** = done (in the repo,
or in GitHub or Cloudflare settings). **[ ]** = still to do. Tick them off as they're done.

Dated evidence log (how each control was verified, and how to re-check it):
[docs/verification.md](docs/verification.md).

## Repo and account

- [x] **1. Passkey/2FA on the GitHub account; recovery codes stored offline.**
      github.com → Settings → Password and authentication.
- [x] **2. Branch protection on `main`.** Ruleset "Protect main" on the default branch:
  - Restrict deletions
  - Require linear history
  - Require a pull request before merging; squash merge only
  - Require status checks to pass: **Build and check** (from
    `.github/workflows/deploy.yml`), **Analyze (actions)** and
    **Analyze (javascript-typescript)** (from `.github/workflows/codeql.yml`)
  - Block force pushes
  - Require signed commits (item 3)
  - Bypass list: empty
- [x] **3. Signed commits.** Set up an SSH signing key locally
      (`git config --global gpg.format ssh`, `user.signingkey`, `commit.gpgsign true`), add
      the same key on GitHub as a *Signing key*, and keep "Require signed commits" in the
      ruleset. The commits on the build branches so far are unsigned; squash-merging them
      through a PR on GitHub produces a signed (GitHub-verified) commit on `main`.
- [x] **4. Secret scanning and push protection.** Repo → Settings → Advanced Security
      (or "Code security"): enable Secret scanning and Push protection.
  - [x] `.gitignore` excludes `.env`, `.env.*`, `node_modules`, `dist`, `.astro`, and
        `.claude/settings.local.json`
- [x] **5. `SECURITY.md`** with a reporting contact (GitHub private vulnerability reporting).
  - [x] Turn the form on: Repo → Settings → Advanced Security → **Private vulnerability
        reporting → Enable**.

## Supply chain

- [x] **6. Lockfile committed; `npm ci` in CI; minimal dependencies.** Two runtime
      dependencies (`astro`, `sharp`) at exact versions. CI runs
      `npm ci --ignore-scripts`, and `.npmrc` sets `ignore-scripts=true` locally too, so no
      dependency can run an install script. CI also runs `npm audit --omit=dev --audit-level=high`.
- [x] **7. Dependabot** for npm and GitHub Actions (`.github/dependabot.yml`, weekly, with
      a 7-day cooldown on brand-new releases). **CodeQL** (`.github/workflows/codeql.yml`,
      JavaScript/TypeScript and Actions, `security-extended` queries).
  - [x] Enable Dependabot alerts and security updates: Repo → Settings → Advanced Security.
- [x] **8. Actions pinned to full commit SHAs**, release noted in a comment. Workflow
      `permissions: {}` at the top; the build job gets `contents: read`, the deploy job only
      `pages: write` and `id-token: write`, CodeQL only `contents: read` and
      `security-events: write`. Checkout uses `persist-credentials: false`.
- [x] **9. Official Pages Actions flow** (`upload-pages-artifact` → `deploy-pages`), OIDC,
      no long-lived token.
  - [x] Repo → Settings → Pages → Build and deployment → Source: **GitHub Actions**.
  - [x] Repo → Settings → Environments → `github-pages` → Deployment branches: **main only**.

### Actions settings

- [x] Repo → Settings → Actions → General:
  - Only actions created by GitHub are allowed
  - Actions must be pinned to a full commit SHA
  - Workflow `GITHUB_TOKEN` is read-only by default
  - GitHub Actions cannot create or approve pull requests
  - Approval required for workflows on fork pull requests from all external contributors

## Site hardening (verified on every build by `npm run check:dist`)

- [x] **10. No third-party scripts, trackers, fonts or embeds; no inline scripts, styles
      or event handlers.** One external script bundle, one blocking `/theme.js`, external
      stylesheets. JSON-LD and the search index are non-executable data blocks.
- [x] **11. Strict CSP meta** on every page:
      `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'`.
      Verified in Chrome: no violations on any page or interaction.
- [x] **12. External links** use `rel="noopener noreferrer"` with "(opens in a new tab)"
      text; `<meta name="referrer" content="strict-origin-when-cross-origin">`.
- [x] **13. `/.well-known/security.txt`** (RFC 9116), generated at build time; `Expires` is
      180 days out and the monthly scheduled rebuild keeps it fresh.
  - [x] Repo → Settings → Pages → **Enforce HTTPS**.
  - [x] Custom domain `stephencarras.com` verified on the GitHub account (prevents
        subdomain takeover).
- [x] **14. Lighthouse and accessibility check before launch** (2026-11-22, local build).
      Lighthouse 100/100/100/100 (performance, accessibility, best practices, SEO) on mobile
      and desktop; the 404 page scores 100/100/100 and SEO 63 only because it is
      deliberately `noindex`. axe-core 4.14: no violations in light and dark, at 1440px
      and 390px, with everything expanded, and with search and the contact popup open.
  - [x] Re-run Lighthouse against the live URL after the first deploy (2026-12-02,
        Lighthouse 13.7.0, https://stephencarras.com). Home page 100/100/100/100 on mobile
        and desktop; `/404.html` 100/100/100 and SEO 66 (deliberately `noindex`). The new
        Agentic Browsing category flagged `role="button"` on the Experience toggle labels
        (ARIA allows no role on `<label>`); the role moved to a span inside each label,
        and a local build then scored 100 there.

Also checked by `check:dist`: images carry no EXIF/GPS/XMP, no unreferenced originals in
`dist/_astro`, no plain-text email address, no `YOUR-DOMAIN` placeholder, a valid search
index whose targets all exist.

## Edge and DNS (Cloudflare)

Configured in Cloudflare, not in this repo. Full settings and a verification command:
[docs/cloudflare-edge.md](docs/cloudflare-edge.md).

- [x] Cloudflare proxies the apex A and AAAA records and the `www` CNAME.
- [x] SSL/TLS mode **Full (strict)**, minimum TLS 1.2, TLS 1.3 on, Always Use HTTPS on,
      Automatic HTTPS Rewrites on.
- [x] HSTS: max-age 6 months, no `includeSubDomains`, no preload.
- [x] DNSSEC active.
- [x] Response header Transform Rule "Security headers" (see below).
- [x] Cloudflare Web Analytics disabled (no third-party script injected); Rocket Loader off;
      Email Address Obfuscation on (it rewrites nothing on this site).
- [x] Email spoofing protection: SPF `v=spf1 -all`, DMARC `p=reject` with strict
      alignment, and a null MX record. The domain sends and receives no email.

## Response headers (was "Known limitation")

GitHub Pages can't set response headers, so they are now set at the Cloudflare edge by
the Transform Rule "Security headers":

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `frame-ancestors 'none'` |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |

- The page CSP stays as a `<meta http-equiv="Content-Security-Policy">` tag in the HTML
  as defense in depth. The browser enforces both policies; the header adds
  `frame-ancestors`, which a meta CSP cannot express.
- HSTS applies to the apex only (no `includeSubDomains`).
- HSTS preload is deliberately not enabled. Preload is hard to undo and would commit every
  subdomain to HTTPS permanently.
- Not set: COEP (`Cross-Origin-Embedder-Policy`); the site does not need cross-origin
  isolation.
- If the site ever moves off Cloudflare, these headers disappear: re-create them on the
  new host. Never leave dangling DNS records.
