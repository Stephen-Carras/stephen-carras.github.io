# Cloudflare edge configuration

**This configuration lives in the Cloudflare dashboard, not in this repo.** Nothing here
deploys it. This page records it so it can be checked and rebuilt by hand if needed.

The site is built and hosted by GitHub Pages (see `.github/workflows/deploy.yml`).
Cloudflare sits in front of it as a proxy for `stephencarras.com`.

## DNS

| Type | Name | Value | Proxy |
| --- | --- | --- | --- |
| A | `@` | GitHub Pages IPv4 addresses | Proxied |
| AAAA | `@` | GitHub Pages IPv6 addresses | Proxied |
| CNAME | `www` | `stephen-carras.github.io` | Proxied |

The domain is verified on the GitHub account (prevents subdomain takeover). Never leave
dangling DNS records.

### Email spoofing protection

The domain does not send or receive email, so these records tell receivers to reject
any mail that claims to come from it.

| Type | Name | Value |
| --- | --- | --- |
| TXT | `@` | `v=spf1 -all` |
| TXT | `_dmarc` | `v=DMARC1; p=reject; adkim=s; aspf=s` |
| MX | `@` | Null MX (priority `0`, target `.`) |

### DNSSEC

DNSSEC: **active** (DNS → Settings → DNSSEC). If the registrar is not Cloudflare, the DS
record must also be present at the registrar.

## SSL/TLS

| Setting | Value |
| --- | --- |
| Encryption mode | Full (strict) |
| Minimum TLS version | 1.2 |
| TLS 1.3 | On |
| Always Use HTTPS | On |
| Automatic HTTPS Rewrites | On |

### HSTS

SSL/TLS → Edge Certificates → HTTP Strict Transport Security:

| Setting | Value |
| --- | --- |
| Enable HSTS | On |
| Max-Age | 6 months (`max-age=15552000`) |
| Include subdomains | Off (apex only) |
| Preload | Off (deliberately: preload is hard to undo) |

## Response headers

Rules → Transform Rules → Response Header Transform Rules → **"Security headers"**.
It sets these headers (static values) on responses for the site:

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `frame-ancestors 'none'` |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |

The full page CSP stays as a `<meta http-equiv="Content-Security-Policy">` tag in the
HTML (`src/layouts/Base.astro`) as defense in depth. The browser enforces both; the header
adds `frame-ancestors`, which a meta CSP cannot express.

## Other settings

| Setting | Value | Why |
| --- | --- | --- |
| Web Analytics (Real User Monitoring) | Disabled | Otherwise Cloudflare injects a third-party script, which the CSP would block and the site rules forbid |
| Rocket Loader | Off | It rewrites script tags, which breaks the strict CSP |
| Email Address Obfuscation | On | It rewrites nothing on this site: the email address is never in the HTML as plain text |

## Verify

Cloudflare injects the Web Analytics script only for browser-like requests, so a plain
`curl` can look clean even when injection is on. Send a browser User-Agent and an
`Accept: text/html` header:

```bash
curl -sS -D - -o /dev/null \
  -A 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' \
  -H 'Accept: text/html' \
  https://stephencarras.com/
```

Expect `strict-transport-security: max-age=15552000`, the six headers above, and
`server: cloudflare`. To confirm nothing is injected, run the same command with
`-o - | grep -c 'cloudflareinsights'` in place of `-D - -o /dev/null`; it should print `0`.
