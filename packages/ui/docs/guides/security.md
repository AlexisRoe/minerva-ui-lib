---
type: Guide
title: Security
description: What does the library protect, and what is up to me?
---

# Security

Your app shows what attackers wrote. The library shows it safely and sets strict rules for the browser. Some things only your app can do.

## Content from an email

Subjects, senders, file names, links, calendar titles: everything from outside is hostile. Show it with these, and with nothing else:

```tsx
import { UntrustedEmailAddress, UntrustedText, UntrustedUrl } from 'minerva-ui-lib/security'

<UntrustedText text={email.subject} />
<UntrustedEmailAddress address={email.sender} />
<UntrustedUrl url={email.link} />
```

They show text as text, make hidden characters visible, and show where an address really leads. They never make a link.

For whole headers or a log, use `CodeEditorView`. It does this for every line, with numbers, and marks the lines your backend names.

To look at the bytes of an attachment without opening it, use `HexView`. It asks for one page at a time ([what your backend does](#the-bytes-of-an-attachment)). It shows bytes as numbers and never says what kind of file it is, or whether it is safe.

To teach which part of an address counts, use `CompareCard`. You supply the parts; it never works them out.

- **Never render an email's HTML,** and never use `dangerouslySetInnerHTML`.
- **Keep your buttons outside** the quoted content, so an email can't pretend to be part of the app. `EmailSummaryCard` does this for you.
- **The library does not judge.** It doesn't warn about a suspicious link. Your backend decides, and you show its finding in plain words.
- **Not in titles, addresses or logs:** no subjects or senders in the document title, in a URL or in error reports.

## Links and redirects

`SafeLink` takes a target that may be wrong, such as one from an API, and shows plain text instead of a dangerous link. After sign-in, check where people go:

```tsx
navigate(safeRedirectPath(searchParams.get('next'), '/'))
```

## The bytes of an attachment

`fromUrl` lets `HexView` look into a file on your backend. **Your backend decides who may read the file. The frontend can't.** Anyone who is signed in can send the same request without your app.

For an address such as `/api/attachments/42`, your backend:

1. **Checks for every request** that this person may read this file. If not, it answers 403, or 404 so that nobody learns that the file exists.
2. **Sends the part that `Range` asks for,** with status 206. `HexView` asks for 256 bytes at a time, such as `Range: bytes=0-255`.
3. **Sends these headers,** so that a browser never opens, runs or keeps the file:

```http
HTTP/1.1 206 Partial Content
Accept-Ranges: bytes
Content-Range: bytes 0-255/2400000
Content-Length: 256
Content-Type: application/octet-stream
X-Content-Type-Options: nosniff
Content-Disposition: attachment
Cache-Control: no-store
```

- **`Content-Range` always has the size of the whole file,** not `*`. At the end of the file it names the bytes that are left.
- **After the end of the file, and for an empty one,** the answer is 416 with `Content-Range: bytes */2400000`, or `*/0`. For an empty file, 200 with `Content-Length: 0` works too.
- **Never answer 200 with the whole file.** `fromUrl` refuses it.
- **No redirect,** such as one to a sign-in page or to storage at another address. Answer 401, and pass the bytes on yourself.
- **No compression** for this address, also not in a proxy.
- **An id in the address,** not the name of the file. Addresses end up in logs.

Many frameworks do parts for you when they send a file. Check it, with the cookie of a session:

```bash
curl --include --range 0-255 --cookie "$SESSION" --output - https://app.example.com/api/attachments/42 | head -c 600
```

## Browser rules

`defineMinervaConfig` sends a strict Content-Security-Policy in development and preview. On your server you [send it yourself](deployment-headers.md).

| The browser blocks | Do instead |
| --- | --- |
| A script or image from another address | Put the file into your app. For images you can add the address to `imgSrc` |
| A call to another address | Add your API to `connectSrc` |
| A `<script>` or `<style>` in the page | Import a file |
| `eval`, and strings used as HTML | Another package. One that needs this is a risk |

**Never add `unsafe-inline` or `unsafe-eval`** to make a page work. The library refuses them. `overrides` that weaken a header cause a warning, and `minerva-ui-lib doctor` fails.

## Secrets

Everything in the browser is public. Vite puts every variable that starts with `VITE_` into the JavaScript, so the build stops when such a name contains `SECRET`, `TOKEN`, `PASSWORD` or `PRIVATE`. Keep the value on the server.

The Biome preset reports keys and tokens in the code: every known format, such as those of GitHub, AWS and npm, and other text that looks very random. It needs Biome 2.6.2 or newer. It does not look at tests and fixtures (`*.test.*`, `*.spec.*`, `fixtures/`, `test/`), so **use invented keys there**. A key that was in the code once is no longer secret, also after you removed it: make it invalid where it was issued.

## Cookies and sign-in

- Give session cookies a name that starts with `__Host-`, with `Secure`, `HttpOnly`, `SameSite` and `Path=/`.
- **Never set `Domain=mnrv.cc`.** Other sites run under the same domain, and a flaw in one of them could then reach your session.
- On sign-out, call `resetClientState()` ([stores](stores.md)), and let the server end the session.

## People

Show figures for teams, never for one employee. Store nothing about people or emails in the browser.

## Packages

- `init` sets the safety rules of pnpm or npm: exact versions, nothing younger than three days, no install scripts. Keep them, and commit the lockfile. pnpm protects a little more ([the differences](installing.md#with-npm)).
- **An urgent fix in a package the library brings along,** before the library has a new version: force the exact version in `pnpm-workspace.yaml`, and remove the line after the next update.

  ```yaml
  overrides:
    # The exact version that contains the fix, from the security advisory
    '@base-ui/react': 1.10.1
  ```

  With npm: `"overrides": { "@base-ui/react": "1.10.1" }` in `package.json`.

- `minerva-ui-lib` has no install scripts. If it ever asks to run one, stop and report it.

## Check it

```bash
pnpm exec minerva-ui-lib doctor
```

It finds weakened headers, security rules that are switched off, and versions that are not exact. Run it in CI.

**Found a vulnerability in the library?** Report it privately: https://github.com/AlexisRoe/minerva-ui-lib/security/policy
