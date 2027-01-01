---
type: Guide
title: Cloudflare
description: How do I serve an app from Cloudflare?
---

# Cloudflare

How to serve an app as static files from Cloudflare Workers, with the security headers. For another server, see [Deployment headers](deployment-headers.md).

## Switch it on

```ts
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig({ cloudflare: {} })
```

The build then writes two more files into the build folder, usually `dist/`. Cloudflare reads them and does not publish them.

| File | What it does |
| --- | --- |
| `_headers` | Sends the headers of your [profile](deployment-headers.md#which-profile) with every file |
| `.assetsignore` | Keeps source maps (`*.map`) from being published. Your own `public/.assetsignore` is kept and extended |

Do you have a `public/_headers`? The build stops, because both would be the same file. Move its rules to `cloudflare.rules` and delete it.

## Headers for single paths

```ts
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig({
  cloudflare: {
    rules: {
      '/*': { 'Accept-CH': 'Sec-CH-UA-Model' },
      '/reports/*': { 'Cache-Control': 'no-store' },
    },
  },
})
```

- **A rule adds headers.** It cannot repeat or remove a security header. Change those with `profile`, `connectSrc` and the other options.
- **A path** starts with `/` and has at most one `*`, which stands for any text. It is the address the browser asks for: the start page is `/`, because Cloudflare redirects `/index.html` there.
- **Set a header in one matching rule only.** If two rules match and set the same header, Cloudflare joins the values with a comma. `Cache-Control` then contradicts itself.
- **Limits of Cloudflare:** 100 rules, the one for the security headers included, and 2,000 characters in a line. The build stops at both.

## No long lifetime for build files

Don't give `/assets/*` a long `max-age` or `immutable`, although the names of these files change with their content. Cloudflare sends the header also when a file is missing, for example during a deploy. The browser then keeps the missing file, and the page stays broken after a reload. The build warns about such a rule.

Without a rule, browsers ask each time whether a file has changed, and download only what did.

## Answers of a Worker

`_headers` applies to files only. If your Worker answers requests itself, such as `/api/*`, its code has to send the headers. For answers in JSON, these are a good start:

```ts
const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
}
```

## Settings to look at

In `wrangler.jsonc`:

| Setting | Why |
| --- | --- |
| `"workers_dev": false`, `"preview_urls": false` | One address only, so no copy without the rules of your domain |
| `"observability": { "enabled": false }` | No logs of visitors' requests, unless you need them |
| `"run_worker_first": ["/api/*"]` in `assets` | Your code runs only where it is needed |

In Cloudflare's dashboard:

| Setting | Why |
| --- | --- |
| Always use HTTPS: on. Minimum TLS version: 1.2 | No unprotected connection |
| Bot Fight Mode and JavaScript Detections: off | They add an inline script to the page. The policy blocks it, and the browser's console shows an error |
| Web Analytics: no automatic setup | It adds a script as well |

## Check it

Run `npx wrangler dev` after a build, then:

```bash
curl --head http://localhost:8787
```

The answer contains `content-security-policy`. After the deployment, check your real address in the same way.

More: [Headers](https://developers.cloudflare.com/workers/static-assets/headers/) and [ignoring files](https://developers.cloudflare.com/workers/static-assets/binding/) in Cloudflare's documentation.
