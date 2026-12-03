# Security verification log

This log records how the repository and site security controls were verified on
2026-12-02, with commands to reproduce each check. Results are point-in-time; re-run the
commands for the current state. The Cloudflare configuration lives in Cloudflare, not in
this repo, and is documented in [cloudflare-edge.md](cloudflare-edge.md).

## Repository controls (verified 2026-12-02)

- **Ruleset "Protect main"** on the default branch: pull request required, linear
  history, signed commits required, squash merge only, no force pushes, no deletion,
  empty bypass list. Required status checks: **Build and check**, **Analyze (actions)**,
  **Analyze (javascript-typescript)**.
- **Gate test 1:** a direct push to `main` was rejected by GitHub with error `GH013`.
  Reasons given: changes must be made through a pull request, and 3 of 3 required status
  checks are expected.
- **Gate test 2:** a pull request containing a deliberate type error (PR #101, closed
  without merging) failed the required **Build and check** job. The other two required
  checks passed, the Squash and merge button was disabled with no bypass option, and the
  **Deploy to GitHub Pages** job was skipped on the pull request.
- **Actions:** only GitHub-created actions are allowed, all actions are pinned to full
  commit SHAs, the workflow token is read-only, Actions cannot approve pull requests, and
  approval is required for fork pull request workflows from all external contributors.
- **Branch hygiene:** automatic deletion of merged branches is on; the repository
  currently has only the `main` branch.

## Supply chain and secrets (verified 2026-12-02)

- Dependabot alerts and security updates are enabled, CodeQL runs on pull requests,
  secret scanning and push protection are enabled, and private vulnerability reporting is
  enabled.
- **Full-history secret scan** with gitleaks 8.30.1: 110 commits scanned, no leaks found.
  Reproduce with:

  ```bash
  gitleaks git --redact --verbose
  ```

- **Commit authors:** the commit history contains only GitHub noreply author addresses
  (including the Dependabot bot's). Reproduce with:

  ```bash
  git log --format='%ae' | sort -u
  ```

## Site and edge controls (verified 2026-12-02)

Point-in-time grades, each with a link to re-run it:

| Check | Result | Re-run |
| --- | --- | --- |
| Security Headers (securityheaders.com) | A+ | [securityheaders.com](https://securityheaders.com/?q=https%3A%2F%2Fstephencarras.com&followRedirects=on) |
| Mozilla HTTP Observatory | A+, score 130/100, 12 of 12 tests passed | [developer.mozilla.org/observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=stephencarras.com) |
| Qualys SSL Labs | A+ on all four tested endpoints (two IPv4, two IPv6) | [ssllabs.com](https://www.ssllabs.com/ssltest/analyze.html?d=stephencarras.com) |
| Lighthouse 13.7.0 on the live URL | Home page 100/100/100/100 (performance, accessibility, best practices, SEO) on mobile and desktop; `/404.html` 100/100/100 and SEO 66 (deliberately `noindex`) | [PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fstephencarras.com%2F) |

- **security.txt** is served at
  [/.well-known/security.txt](https://stephencarras.com/.well-known/security.txt), valid
  per RFC 9116, expires 2027-06-01.
- **Email spoofing protection** in DNS: SPF `v=spf1 -all`, DMARC `p=reject` with strict
  alignment, and a null MX record, because the domain neither sends nor receives email.

## How to re-check

Response headers:

```bash
curl -sI -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" https://stephencarras.com
```

No injected third-party scripts (expect `0`). Cloudflare injects its analytics script
only for browser-like requests, so a plain `curl` can miss it; this one sends a browser
User-Agent and `Accept: text/html`:

```bash
curl -s -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" -H "Accept: text/html" "https://stephencarras.com/?t=$(date +%s)" | grep -c cloudflareinsights
```

DMARC:

```bash
dig +short TXT _dmarc.stephencarras.com
```

SPF:

```bash
dig +short TXT stephencarras.com
```

DNSSEC:

```bash
dig +dnssec stephencarras.com
```

## Known limitations

- **Solo maintainer.** Pull requests require passing CI and signed commits but no human
  approval, because a sole maintainer cannot approve their own pull request. CODEOWNERS
  is present but not enforced for the same reason.
- **CSP delivery.** The full Content Security Policy is delivered as a meta tag in the
  HTML. Only `frame-ancestors` (which a meta tag cannot set) and the other headers are
  sent as HTTP headers from the Cloudflare edge.
- **HSTS scope.** HSTS is set for 6 months on the apex only, without `includeSubDomains`
  or preload. This is deliberate, because preload is hard to reverse.
- **CORS header.** GitHub Pages adds `access-control-allow-origin: *` by default. The site
  is fully public static content with no cookies or user data, so this exposes nothing.
