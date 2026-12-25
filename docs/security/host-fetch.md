# Security record: `nish/host/fetch` and its page half

The record of the HTTP request a browser game makes by importing
`nish/host/fetch`: the module's storage, and the page file that makes the
request and writes the answer back. Two sides are attacker-facing. The server
chooses what comes back and how fast, and the module's storage is read by page
code that must not trust it. This record says what is bounded or refused, what
is not, and which test pins each answer. The design is
[the WP111 note](https://github.com/amritk/nish/blob/main/docs/wp111-realtime-3d-pages.md).
It was written on top of `main` at `a37fcb11`, in the change that adds the
files, and names functions rather than lines, so it has no `file:line` anchors
to move.

**Result.** The page makes one request at a time. It keeps at most 65,536 bytes
of an answer and stops the request at the first byte past that, so the program
is never given a body that the page cut. One timer, 8 seconds by default, covers
the request from its start to the last byte of its body. Cookies go to the
page's own origin alone. Nothing an earlier request reports reaches the module once a
later one has started. Three findings, all Low: one decided and two open.

## Scope

| File | What |
| --- | --- |
| `std/host/fetch.wasm32.ts` | the module as a page runs it: its control words, its storage and every call |
| `std/host/fetch.ts` | the native twin, whose requests answer `FETCH_UNSUPPORTED` |
| `runtime/page-fetch.mjs` | `attachFetch`: the request, its bounds, and every read of module storage |
| `runtime/page-fetch.d.ts` | the types of its options |

`runtime/page-parts.mjs` gains one entry, `FETCH_CTRL`, that names the page file
to load. How a part is chosen and loaded is
[host-socket.md](host-socket.md)'s.

Out of scope:

- The browser's `fetch`: TLS, CORS, the cookie rules, how a redirect is
  followed, and the Content Security Policy (`connect-src`) that decides where a
  page may connect.
- What the program does with a body. It is the server's text, and the guide
  reads it with `nish/json-tokenizer`, which checks every byte.
- The server. The one in the test is written for the test.

## Threat model

Two attackers.

1. **The server, or whoever answers for it.** It chooses the status, the
   headers, the bytes of the body, their number and their rate. It may stall,
   break off, never end, or redirect the request somewhere else.
2. **The module's storage.** The page treats every word and byte it reads there
   as untrusted, because a bug in the program can write anything to it.

The page's own code, the compiler and the browser are trusted. The embedder's
options (`base`, `timeoutMs`, `fetch`) are trusted too, and `attachFetch` still
refuses a `base` or a `timeoutMs` that is not what it claims.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| HF-1 | Low | `std/host/fetch.wasm32.ts` (the module declares no capability) | A program built with `--deny net` can still make requests when it runs in a page, because the page makes them and the module only writes its own storage. A capability report does not show that the game talks to a server. | **Decided**, as HS-1 in [host-socket.md](host-socket.md#findings) was: capabilities do not govern what a page opens; the browser's `connect-src` does. Both builds compile with `net` and eleven other capabilities denied ("link/std_host_fetch_wasm32: exits with 0 and stdout matches expected.out" and "link/std_host_fetch: exits with 0 and stdout matches expected.out", whose `args` deny them). A `page.net` capability that would report it is [#3104](https://github.com/amritk/nish/issues/3104). |
| HF-2 | Low | `runtime/page-fetch.mjs` (`read`) | Redirects are followed, and a browser sends a `POST`'s body again after a 307 or 308. So a server the program trusts can pass that body to any origin it names. CORS does not prevent it: with no content type, or one such as `text/plain`, the other origin received the body without allowing the page, and only the answer was withheld (`FETCH_LOST`). With `application/json` the browser asked that origin first, and the body stopped there. When the other origin does allow the page, the program learns of the redirect afterwards, from `fetchRedirected()`. | **Open.** The page cannot see where a redirect goes before the browser follows it: it could only refuse them all. No cookie of the page's goes along. `connect-src` stops it, as the browser checks each hop. |
| HF-3 | Low | `runtime/page-fetch.mjs` (`run`) | CI runs the page half under Node, whose `fetch` has no cookies, CORS or Content Security Policy. What a browser does with those was run once by hand, in Chromium alone. | **Open.** The settings the browser is given are pinned ("page: a GET sends cookies to its own origin alone, and follows redirects"). [What was run by hand](#tests) is listed below. |

## Properties verified

Two sets of checks were seen to fail with what they pin removed, and every CI
run repeats both:

- the "page:" and "parts:" checks, on 48 mutants of `runtime/page-fetch.mjs`
  and 4 of its entry in `runtime/page-parts.mjs`, each without one guard or one
  step (`tests/host-fetch/page/mutant-list.mjs` names the check that fails first
  for each);
- the `host-fetch-scope` checks, on records that do not name a file.

Every other check named here is a record of what passed, not of what was seen
to fail.

### What a server sends is bounded

- **Bytes.** The body is counted as it arrives. One of exactly 65,536 bytes is
  given whole ("page: a body of exactly FETCH_BODY bytes is given whole", "net:
  a body of FETCH_BODY bytes is given whole"). One byte more stops the request
  ("page: one byte more stops the request there") and is `FETCH_TOO_LONG` with
  no body ("page: one byte more is FETCH_TOO_LONG, with no body", "net: one byte
  more is FETCH_TOO_LONG, not a cut body"). No header is trusted for the length.
  The browser counts for the page after it has decompressed, so a small
  compressed answer that grows past the bound is stopped too.
- **Time.** The timer runs until the last byte, not the first ("page: the time
  limit still runs while a body arrives"). A silent server and one that trickles
  for ever both end in `FETCH_TIMED_OUT` ("page: a silent server times out",
  "page: a body that never ends times out", "net: one that trickles is stopped at
  the time limit").
- **Connections.** Every ending goes through `drop`, which clears the timer and
  aborts the request ("page: an answered request's timer and connection are let
  go", "page: a body that never ends is stopped at the time limit", "page: a
  lost request's timer is let go", "net: and its connection is let go", "net:
  and its connection is let go too"). So does the page's `close()` ("page:
  close() stops the request and its timer", "parts: closing them stops the
  request under way, and its timer").
- **A break the browser reports is a failure.** It is `FETCH_LOST`, with no body
  ("page: a body cut short is lost, not short"). In Chromium that is a reset, a
  body shorter than its `Content-Length` and a chunked body without its end. Two
  short bodies are not reported there and end in `FETCH_DONE`: one with neither
  length nor chunks whose connection closes cleanly, and a gzip body cut short
  whose `Content-Length` matches the cut. The page cannot tell either from a
  finished answer, so the guide says to read a body as one that may be
  incomplete.
- **Memory.** An answer is held once, in one buffer of 65,536 bytes that the
  page makes for each answer, besides the piece the browser is handing over. How
  large a piece may be is the browser's choice.

### Where a request goes and what it carries

- Only `http:` and `https:` URLs are asked for ("page: no other scheme is"), and
  none with a user name or a password ("page: a URL with a user name or a
  password is refused"). The page's own are taken off before a relative URL is
  read against it ("page: options.base is what a relative URL resolves against,
  without its user").
- A relative URL is read against the page's own address, `location.href`, which a
  `<base href>` does not change ("page: a relative URL resolves against the
  page", "net: a relative URL climbs from the page's own directory"). Some
  that look relative name another host, such as `//host/path` and `/\host`, so
  the guide says not to build a URL from untrusted text.
- Cookies are sent under the `same-origin` rule ("page: a GET sends cookies to
  its own origin alone, and follows redirects"). A `GET` carries no header of
  the page's own, and a `POST` carries the content type the program named and
  nothing else ("page: a POST is its method, its body and its content type
  alone", "page: a POST with no content type sets no header"). A type that
  is not a header's value refuses the request ("page: a content type that is not
  a header's value is refused"), so it cannot add a header.
- A followed redirect is told to the program ("page: a followed redirect is
  told", "net: a redirect to another origin is followed, and said"). HF-2 is
  what that leaves.

### The page reads module storage as untrusted

- `attachFetch` refuses a layout it could not use: "page: control words it
  cannot read are refused", "page: a layout without FETCH_URL is refused" and
  "page: a FETCH_URL it cannot read is refused", with the same two for
  `FETCH_TYPE`, `FETCH_SEND` and `FETCH_BODY`.
- Each length the module writes is checked against its storage before a byte is
  read ("page: a negative URL length is refused", "page: a URL length past its
  storage is refused", with the same two for the content type and the request
  body).
- An unknown request does nothing ("page: a request word it does not know is
  ignored").
- The page never reads back the words it writes: it holds the state of a
  request itself.
- The URL, the type and the body are copied out before the browser sees them, so
  a later write by the module does not reach it ("page: a request's bytes are
  the ones it was made with").
- No text of the page's or the server's reaches the module except the body. A
  failure is a number.

### An old request cannot speak for a new one

The module's own calls refuse a second request while one is pending. A program
that writes the request word itself gets the new request in place of the old:
"page: a request over another drops the first". After that, nothing the old one
does is heard: "page: a dropped request's failure is not told", "page: a dropped
request's long body is not told", "page: a dropped request's answer is not told"
and "page: an answer nobody was told is dropped with its request".

### The module's own bounds

- A URL over 1,024 bytes, a content type over 128 and a body over 16,384 are
  refused, and ask for nothing ("module: a URL of 1025 bytes is refused",
  "module: a content type of 129 bytes is refused", "module: a body of 16385
  bytes is refused", "module: a refused call asks for nothing").
- A range outside the caller's own bytes is refused ("module: a body of 1 at -1,
  outside the caller's bytes, is refused", and the same for 1 at 65536, 7 at
  65530 and -1 at 0).
- A body that does not fit the caller's array is refused whole ("module: a body
  past the caller's buffer is refused whole"), and so is a length the storage
  cannot hold ("module: a length past FETCH_BODY is refused", "module: a negative
  length is refused").
- While a request is under way nothing of an answer can be read ("module:
  nothing is read while pending").

### A program that does not import it is unchanged

"host-fetch-size: the module without the import has no FETCH_ entry in its
layout, no fetch unit and no fetch export", so the page loads no fetch code for
it.

## Divergences from the native build

A native program makes no request through this module: `fetchGet` and `fetchPost`
answer `false` with `FETCH_UNSUPPORTED`
("link/std_host_fetch: exits with 0 and stdout matches expected.out"). A native
program uses `nish/net/fetch`.

## Tests

`node tests/run.js host-fetch` runs every section below, and
`node tests/run.js std_host_fetch` the two link cases. None needs a browser.

- `host-fetch`: the module's calls and the page's `attachFetch` under Node, with
  a stand-in for `fetch` and for the clock (`tests/host-fetch/page/check.mjs`,
  the names that start with `module:`, `page:` or `parts:`). Then the same check under
  each mutant (`tests/host-fetch/page/mutants.mjs`). Then Node's own `fetch`
  against a server built on `nish/net/http-server` on loopback
  (`tests/host-fetch/net/check.mjs`, the names that start with `net:`).
- `host-fetch-size`: a program with the import and one without it.
- `host-fetch-scope`: `scripts/security-scope.mjs` refuses each of the three
  code files when no record's scope names it, also when the index's table does.

Run once by hand, in Chromium 159, with the page on one port of `127.0.0.1` and
a second server on another as the other origin:

- a relative URL carried the page's cookie, and a request to the other origin
  did not, though the cookie matched its host;
- the page's own origin redirecting to the other one was followed with no
  cookie, and `fetchRedirected()` was true;
- a `POST` answered with a 307 to the other origin sent its body and content
  type there, with no cookie (HF-2);
- an origin that does not allow the page under CORS was `FETCH_LOST`, asked
  directly or through a redirect. The server had still received the request;
- a `POST` answered with a 307 to an origin that does not allow the page: the
  body arrived there when it had no content type or `text/plain`. With
  `application/json` that origin received an `OPTIONS` and no body (HF-2);
- 1 MiB that arrived as 1,051 bytes of gzip was `FETCH_TOO_LONG`;
- under `connect-src 'self'` the other origin was `FETCH_LOST` and received
  nothing, asked directly or through a redirect.
