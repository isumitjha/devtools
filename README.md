# devtools

[![CI](https://github.com/isumitjha/devtools/actions/workflows/ci.yml/badge.svg)](https://github.com/isumitjha/devtools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Everyday developer utilities, such as a JSON formatter and a JWT decoder, that run entirely in your browser. Pasting a token or an API response into an online decoder means trusting a site you know nothing about: it can log what you paste or load third-party scripts that read it. This page cannot send your input anywhere, and you can check that yourself.

Use it at <https://isumitjha.github.io/devtools/>.

## Your input stays in your browser

- **No network access.** The code makes no network requests, and `index.html` sets this Content-Security-Policy, which the browser enforces even if the code has a bug:

  ```text
  default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self';
  connect-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'
  ```

  `connect-src 'none'` blocks `fetch`, `XMLHttpRequest`, WebSockets, `EventSource` and `sendBeacon`; `worker-src 'none'` blocks web workers and service workers; `form-action 'none'` blocks form submissions. Scripts, styles and images may only come from the page's own origin, so no CDN, web font, analytics or other third-party code can load, and there is no inline script or style.
- **Nothing is stored.** Input lives in memory only: no `localStorage`, `sessionStorage`, IndexedDB or cookies. Reloading the page clears it.
- **No cloud spell checking.** Every input has `spellcheck="false"`, so browsers that spell check on a server (such as Chrome's enhanced spell check) never receive it.
- **Works offline.** The page is one script and one stylesheet, loaded before you type anything. Once it is open you can disconnect and keep working.
- **Tested.** `src/privacy.test.ts` fails if the policy is loosened, commented out or moved below a script, if `index.html` gains an inline script or style, or if the source mentions a network, storage, worker or WebRTC API or creates an `Image`. `npm run build` fails if the built `dist/index.html` does not carry the same policy.

What the policy cannot block:

- **Requests to the page's own origin.** Scripts, styles and images may load from the GitHub Pages site the page is served from, so code could still put data in the URL of such a request. The code makes no such requests, and the source check above catches the usual ways of making them.
- **WebRTC.** Current browsers let a page open a peer-to-peer connection whatever its policy says. The source check forbids `RTCPeerConnection`.
- **Links and DNS prefetching.** A policy does not restrict following links or DNS prefetching, which is why the page has no third-party code at all. Its only runtime dependency is React.
- **Browser extensions.** They can read every page you open, this one included, so use a profile without extensions for really sensitive values.

## Check it yourself

1. Open the page, then your browser's developer tools on the **Network** tab, and reload. The only requests are the page's own files: the HTML, one script, one stylesheet and the icon. Paste into every tool; nothing new appears.
2. In the **Console**, run `fetch("https://example.com")`. The browser refuses with a Content Security Policy error that names `connect-src 'none'`.
3. Read the policy the browser enforces: view the page source, or run `curl -s https://isumitjha.github.io/devtools/ | grep -A2 Content-Security-Policy`. It is the first tag after `<meta charset>`, so it applies to everything after it.
4. Switch the Network tab to **Offline** and keep using the tools.

## Tools

### JSON formatter

Indents with 2 or 4 spaces or tabs, or minifies. It works on the text instead of `JSON.parse`, so large numbers such as 64-bit IDs, string escapes and key order stay exactly as written, and errors give the same line and column in every browser.

```text
{"id":12345678901234567890,"tags":["a","b"]}
```

becomes

```json
{
  "id": 12345678901234567890,
  "tags": [
    "a",
    "b"
  ]
}
```

and `[1, 2,]` reports `Line 1, column 7: Expected a value.`

### JWT decoder

Shows the header and payload, `iat`, `nbf` and `exp` as dates in your time zone with how long ago or how far ahead they are, and whether the token has expired. A `Bearer ` prefix is ignored. **The signature is not verified**, and the page says so: that needs the issuer's key, and decoding alone proves nothing about who made a token.

```text
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI0MiIsIm5hbWUiOiJBZGEiLCJpYXQiOjE3NjcyMjU2MDAsImV4cCI6MTc2NzIyOTIwMH0.0HV1qO4fKoyqKpNtZD-viGhfF56xjAuLHoTPLk-mUQk
```

decodes to `{"sub": "42", "name": "Ada", "iat": 1767225600, "exp": 1767229200}`: issued 1 January 2026 at 00:00 UTC, expired an hour later.

### Base64

Encodes the UTF-8 bytes of text as Base64, or as Base64URL (`-` and `_`, no padding) for JWTs and URLs. Decoding accepts either alphabet, with or without padding and line breaks, and says so when the result is not UTF-8 text.

`héllo wörld` encodes to `aMOpbGxvIHfDtnJsZA==`, or `aMOpbGxvIHfDtnJsZA` as Base64URL.

### Hashes

SHA-1, SHA-256 and SHA-512 of the text's UTF-8 bytes, from the browser's Web Crypto API.

`abc` gives the SHA-256 `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`, the same as `printf 'abc' | shasum -a 256`.

### Timestamp converter

Reads a Unix timestamp in seconds, milliseconds, microseconds or nanoseconds (told apart by size) or an ISO 8601 date, and shows it as Unix seconds and milliseconds, ISO 8601 in UTC, an HTTP date and the time in any time zone, with how long ago or how far ahead it is.

`1767225600` is `2026-01-01T00:00:00.000Z`, which in `America/New_York` is Wednesday, December 31, 2025 at 7:00:00 PM EST.

### URL encoding

Percent-encodes text as UTF-8 for a query value or path segment, like `encodeURIComponent`, or decodes it again and points at a broken `%` sequence. The query parameter list takes a URL, a path or a bare query string and shows every name and value decoded, in order and including repeated names. In a URL it reads the query, and the fragment too when that holds parameters, as OAuth callbacks such as `/callback#access_token=…&state=…` do.

`café au lait & more` encodes to `caf%C3%A9%20au%20lait%20%26%20more`, and `https://example.com/search?q=caf%C3%A9+au+lait&tag=a&tag=b` lists `q` = `café au lait`, `tag` = `a` and `tag` = `b`.

### UUID generator

Generates 1 to 100 UUIDs at a time from `crypto.getRandomValues`: random version 4, or version 7 as defined in RFC 9562, which starts with the creation time in milliseconds so that IDs sort in creation order, a good fit for database keys.

```text
26ca74b3-23ba-4680-a2cd-965a3ec10af8    version 4
01a23bc6-9600-77b7-b9dd-eb61c503c9de    version 7, made at 2026-12-03T12:00:00Z
```

## Run locally

Requires Node.js 24 or newer.

```sh
git clone https://github.com/isumitjha/devtools
cd devtools
npm ci
npm run dev        # http://localhost:5173/devtools/
```

The dev server runs without the Content-Security-Policy, because Vite's hot reloading needs an inline script and a WebSocket. To use the page exactly as it is deployed, policy included, run `npm run build && npm run preview` and open <http://localhost:4173/devtools/>.

## Deploy

`.github/workflows/pages.yml` runs `npm run check` and publishes `dist/` to GitHub Pages on every push to `main`. Enable Pages once under **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The site is built for `https://<owner>.github.io/devtools/`; for a different repository name or a custom domain, change `base` in `vite.config.ts`. GitHub Pages cannot send custom headers, which is why the policy is a `<meta>` tag. If you host it somewhere that can, send the same policy as a `Content-Security-Policy` header as well and add `frame-ancestors 'none'`, which only works in a header.

## Development

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Dev server with hot reloading, without the policy |
| `npm run lint` | Biome lint and format check |
| `npm run format` | Apply Biome formatting and safe fixes |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run build` | Production build in `dist/`; fails if it lacks the policy |
| `npm run preview` | Serve `dist/` locally, with the policy |
| `npm run check` | Lint, typecheck, test and build, as CI does |

Each tool is a module of pure functions in `src/tools/` with its tests next to it, plus a small React component (`JsonTool.tsx` and so on). See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
