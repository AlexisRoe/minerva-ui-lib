# Deployment headers

A built app is a folder of files. **Your web server has to send the security headers,** because Vite does it only on your computer. Without them the browser blocks nothing.

`pnpm build` writes them next to `dist/`, into `dist-headers/`. This folder is for your server. Don't publish it.

| File | For |
| --- | --- |
| `nginx.conf` | nginx |
| `Caddyfile` | Caddy |
| `security-headers.json` | Everything else, with a script |

Use the files as they are, and copy them again after each build. When you change `connectSrc` or update the library, the headers change too.

## nginx

```nginx
server {
  root /srv/app/dist;

  location / {
    include /srv/app/dist-headers/nginx.conf;
    try_files $uri /index.html;
  }
}
```

`add_header` in a `location` replaces every header set outside it. So include the file in each `location` that has an `add_header` of its own.

## Caddy

```caddyfile
import /srv/app/dist-headers/Caddyfile

app.example.com {
  import minerva_security_headers
  root * /srv/app/dist
  try_files {path} /index.html
  file_server
}
```

Both examples send `index.html` for unknown paths, because the app decides what a path means.

## Another address

Your API has its own address? Allow it in `vite.config.ts`, not in the server:

```ts
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig({ connectSrc: ['https://api.example.com'] })
```

`imgSrc` does the same for images, and `frameAncestors` for sites that may show the app in a frame. Write full addresses. `*`, `unsafe-inline`, `unsafe-eval` and plain `http:` are refused.

## Before the first deployment

`Strict-Transport-Security` tells browsers to use only https for this address **and every subdomain, for two years**. Make sure that all of them have https.

## Check it

```bash
curl --head https://app.example.com
```

The answer contains `content-security-policy` with `default-src 'none'`. Then open the app with the browser's console: it names everything the policy blocks.

## Outlook add-in

With `profile: 'outlook-addin'` Outlook may show the app in a frame, and Office.js may load. So `X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` and Trusted Types are left out. If you host Exchange yourself, add its address to `frameAncestors`. This profile was not tested inside Outlook yet.
