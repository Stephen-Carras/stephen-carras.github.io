# stephencarras.com

Source for my personal site, live at **https://stephencarras.com**.

A fast, static, security-minded portfolio: career story, projects, and the personal side. Built with Astro, hosted on GitHub Pages behind Cloudflare.

## Stack

- [Astro](https://astro.build) in static mode (`output: 'static'`), no client framework
- Content in `src/data/*.yaml`, rendered by components in `src/components/`
- Images optimized at build time with `sharp`
- Plain TypeScript for the small interactive pieces in `src/scripts/`
- Deployed to GitHub Pages by GitHub Actions

## Quick start

Requires Node 22 or newer (see `.nvmrc` and `engines` in `package.json`).

```bash
npm ci
npm run dev        # local dev server
npm run check      # type check (astro check)
npm run build      # static build into dist/
npm run check:dist # verify the built site (CSP, metadata, images, security.txt)
npm run preview    # serve the production build locally
```

## Project layout

| Path | What it is |
| --- | --- |
| `src/pages/` | Pages, plus `/.well-known/security.txt` |
| `src/components/` | Astro components, one per site section |
| `src/data/` | YAML content (edit text here, not in components) |
| `src/layouts/Base.astro` | Document head, CSP, metadata |
| `src/scripts/` | Small TypeScript modules for interactions |
| `public/` | Favicons, share image, manifest, theme script |
| `source-images/` | Original images and `image-manifest.json` |
| `design/Main.dc.html` | Design source of truth (synced copy) |
| `scripts/check-dist.mjs` | Post-build checks that fail CI on problems |
| `CLAUDE.md`, `MOTION.md` | Build spec and motion spec |
| `SECURITY-CHECKLIST.md` | Repo and account hardening tracker |
| `docs/cloudflare-edge.md` | Cloudflare edge and DNS settings (configured in Cloudflare, not here) |

## Security

- Strict Content Security Policy with no inline scripts or styles (stylesheets and small assets are never inlined at build)
- npm install scripts disabled (`ignore-scripts=true`) and `npm ci --ignore-scripts` in CI
- GitHub Actions pinned to full commit SHAs
- Dependabot weekly updates for npm and Actions, with a cooldown
- CodeQL scans on pull requests, pushes to `main`, and weekly
- `npm audit` gate (high severity) on every build
- Unreferenced original images are pruned from the build, and `check:dist` verifies image metadata (EXIF/GPS) is gone
- `security.txt` is generated at build time; the monthly rebuild keeps its expiry fresh
- Cloudflare in front of GitHub Pages sets security response headers at the edge (`frame-ancestors 'none'` CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`); the page CSP also stays in the HTML as defense in depth
- HTTPS only, TLS 1.2 minimum, HSTS on the apex (no preload)
- DNSSEC, plus SPF, DMARC (`p=reject`) and a null MX so nobody can send email as the domain
- Edge and DNS settings live in Cloudflare, not in this repo; they are documented in [docs/cloudflare-edge.md](docs/cloudflare-edge.md)
- Dated verification log, with commands to re-check each control: [docs/verification.md](docs/verification.md)

To report a vulnerability, see [SECURITY.md](SECURITY.md). Please use GitHub private vulnerability reporting rather than a public issue.

## Deployment

`.github/workflows/deploy.yml` builds and checks every pull request. A push to `main`, a manual run, or the monthly scheduled run builds, checks, and deploys to GitHub Pages.

## AI assistance

Built with AI assistance (Claude Code). I review and own every change.

## Copyright

The source code is under the [MIT License](LICENSE). The site content (text in `src/data`, and all images in `source-images`, `public` and `site-assets`) is copyright Stephen Carras, all rights reserved.
