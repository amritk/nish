---
name: HttpServer.trailers answers a client that cannot take trailers
overview: A client on HTTP/1.1 or HTTP/3 ends any server whose handler calls HttpServer.trailers, because the call panics on those versions. It finishes the response without the trailers instead, and tells the program they were not sent.
stages:
  - id: s1-trailers-unsent
    title: Finish the response without its trailers on HTTP/1.1 and HTTP/3, not a panic
    goal: HttpServer.trailers on an HTTP/1.1 or HTTP/3 request ends the response as end does, answers HANDLER_REFUSED with a whyRefused text of its own, and leaves the connection and the server running.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js net_http_server && node tests/run.js grpc && node tests/run.js std-panics
    todos:
      - id: s1-code
        content: Replace the two version panics in HttpServer.trailers as "The behaviour" says, add the constant, and correct the doc comments on trailers, whyRefused and HANDLER_REFUSED
        status: pending
      - id: s1-tests
        content: Turn net_http_server_trailers_h1 and _h3 into passing programs, add the coverage under "Tests", and record each one failing with the std/ change reverted
        status: pending
      - id: s1-docs
        content: Add HTTPSRV-41, correct HTTPSRV-13, HTTPSRV-40 and the threat model, the README row and Total, the guide page and docs/http-one-handler.md
        status: pending
      - id: s1-generated
        content: Regenerate the goldens, the reference and tests/std-panics.json with its hand-written trailers reason, move the line pin in tests/suite/cli.js, declare new programs under tests/nish-cmp/, and run the break-web and gfx --check
        status: pending
---

# HttpServer.trailers answers a client that cannot take trailers

## Context

`HttpServer.trailers` (`std/net/http-server.ts`) sends a trailer section on
HTTP/2 only. On an HTTP/1.1 or HTTP/3 request it panics. The client picks the
version, so one request ends a server whose handler does not check
`r.version === 2` first, and every connection with it.

Reproduced on 2026-12-27: a server with an HTTP/1.1 and an h2c listener whose
handler calls `start`, `write`, `trailers` answered `curl` over h2c with 200,
the body and `grpc-status: 0`. One `curl` over HTTP/1.1 then got an empty
reply, the process exited 1 with "HttpServer.trailers: trailers are not sent on
HTTP/1.1; end the response with end", and the h2c port refused connections.

The HTTP/3 panic reproduced the same day: `node tests/run.js
net_http_server_trailers_h` runs a QUIC client against a loopback server, which
exits 1 with the HTTP/3 text.

A survey of every other `panic` in `http-server.ts` found none that a client's
choice of version or bytes reaches in a correct program. They are configuration
checks, and calls made in the wrong order or with a window outside its buffer.
One needs an HTTP/2 client and stays: `trailers` after a head that declared
length 0. The lead reports the survey to the owner.

PR #4207 (HTTPSRV-40) fixed the same class of crash for refused response
fields. This follows its pattern.

## Out of scope

- Sending trailers on HTTP/1.1 or HTTP/3. That is a separate feature.
- Any other panic in `http-server.ts`. One found on the way that a client can
  reach is not fixed here: the PR body names it, and the owner is asked.
- `std/net/grpc.ts`. Its `admit` answers every request that is not HTTP/2 with
  an empty 505 before a call exists. `fail` on a request that was never
  admitted breaks its documented contract; over HTTP/1.1 that ended the server
  and now answers `HANDLER_REFUSED`.
- The Release PR (#4196).

## Decisions

- **Assumed:** `trailers` reuses `HANDLER_REFUSED`, with one meaning on every
  version: the trailers were not sent. On HTTP/2 the stream was reset. On
  HTTP/1.1 and HTTP/3 the response ended normally without them. `r.version`, read
  before the call, and `whyRefused()` tell which. In every case the request is
  handed back and the program does nothing more with it. A new code was the
  alternative: it would add a public constant for one method, and a program
  that treats every non-zero answer as "not sent" needs no change this way.
- **Assumed:** the answer is `HANDLER_REFUSED` for every live HTTP/1.1 and
  HTTP/3 client, a HEAD, 204 and 304 answer included, so it depends on the
  version alone. HTTP/2 keeps answering `HANDLER_SENT` there and sends none.
- **Assumed:** the fields are not checked on HTTP/1.1 and HTTP/3, since nothing
  of them is written.
- **Assumed:** a client that has gone answers `HANDLER_DROPPED`, as `end` does.
- **Approved:** by the owner, 2026-12-27, against main @ bab4e5f7
- **Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. A server on an HTTP/1.1 and an h2c listener whose handler calls `trailers`
   without checking the version answers an HTTP/1.1 `curl` with 200 and the
   whole body, stays up, and answers the next request on the same connection.
2. The same server still sends its trailers to an h2c client.
3. `node tests/run.js net_http_server_trailers` passes, with
   `net_http_server_trailers_h1` and `_h3` exiting 0 and printing the return
   code, the `whyRefused()` text and the complete body.
4. A program covers each of HTTP/1.1, HTTP/2 and HTTP/3: the complete body, the
   return code and `whyRefused()`, a HEAD, 204 and 304 answer, a second request
   on the connection, and more calls than the request pool holds with no pool
   drain and no arena growth. On HTTP/2 the trailers arrive and the code is
   `HANDLER_SENT`.
5. The PR body shows each new or changed test failing with the `std/` change
   reverted.
6. The four panics that are the program's mistake still end it:
   `net_http_server_trailers_unstarted`, `_after_end`, `_short` and `_ended`
   pass unchanged, and a new `_h1_short` pins the short body over HTTP/1.1.
7. `docs/security/http-server.md` has HTTPSRV-41, no page says a client can
   panic a program through `trailers`, and `docs/security/README.md` counts it.

## Finish the response without its trailers on HTTP/1.1 and HTTP/3, not a panic

**Owns:** `std/net/http-server.ts`, `std/net/handler.ts`,
`tests/link/net_http_server_*/**`, `tests/nish-cmp.js`, `tests/nish-cmp/**`,
`tests/std-panics.json`, `tests/suite/cli.js`, `tests/self/goldens/**`,
`docs/security/http-server.md`, `docs/security/README.md`,
`docs/guide/using-nish/http-server.md`, `docs/http-one-handler.md`, `docs/wp72-grpc.md`,
`docs/reference/**`, `docs/site/break/**`, `demos/manifest.json`

### The behaviour

In `trailers`, after `own` and the `HTTP_SERVER_STREAMING` check, replace the
two version panics with one branch for `r.kind !== HTTP_SERVER_H2`:

1. If the client is live and the body is short (`r.left > 0 && !r.quiet`),
   panic with the `HttpServer.trailers:` text the HTTP/2 path uses, not
   `end`'s.
2. Otherwise return what `end(r)` answers when that is `HANDLER_DROPPED`.
3. Otherwise set `refusal` to a new module constant beside
   `HTTP_SERVER_TRAILERS_REFUSED` and return `HANDLER_REFUSED`. The text says
   the trailers were not sent because only an HTTP/2 response carries them here,
   and that the response ended without them. It does not say the program's
   response arrived, because after a refused head the client has a bare 500. It
   is a constant, not built: a peer causes it, so it allocates nothing.

`end(r)` hands the request back, so read nothing from `r` after it. The HTTP/2
path does not change. A head that declared length 0 is a mistake on HTTP/2
only; on the other versions it just finishes.

After a refused head (`start` answered `HANDLER_REFUSED`), `trailers` takes the
same branch, hands the request back and replaces the reason in `whyRefused()`.
The doc comment on `whyRefused` says it holds the last refusal, so a program
reads it before its next call.

`std/net/handler.ts` says twice what this makes untrue: the module comment
("never something a peer can cause") and the comment on `HANDLER_REFUSED` ("the
program's mistake, not the peer's", "leaves `r` as it was"). Both describe
`HttpHandler`, so keep that and add that `HttpServer.trailers` differs.

### Tests

- `net_http_server_trailers_h1` and `_h3`: delete `expected.stderr`, add
  `expected.out`, set `expected.code` to 0. Each shows the body, the code and
  `whyRefused()`. Correct the comment at the top of each `main.ts`.
- One new program in the shape of `tests/link/net_http_server_refused/main.ts`,
  with the clients of `tests/link/net_http_server_carriers/rig.ts`, for
  acceptance 4. `rig.ts` has no route that gives trailers on a 204 or 304 yet;
  add it without changing what its other users see.
- In that program, a handler that ignores a refused `start` and calls
  `trailers`, over HTTP/1.1 and HTTP/3: a bare 500, then the next request is
  served. A client gone before the call answers `HANDLER_DROPPED` on both.
- `net_http_server_trailers_h1_short`, new, in the shape of `_short`: a short
  body over HTTP/1.1 panics with the `HttpServer.trailers:` text. It fails if
  the branch leaves that to `end`.
- HTTP/2 in that program still receives its trailer section and answers
  `HANDLER_SENT`.
- Run each with the `std/` change reverted and keep the output for the PR body.
- A program that calls `whyRefused` or prints new output against the reference
  release needs a `DECLARED` entry in a file of its own under `tests/nish-cmp/`
  (`tests/nish-cmp/http-server-refused-fields.js` is the model). The
  older entries for `_h1` and `_h3` (`serverTrailersDeclared` in
  `tests/nish-cmp.js`) would hide the new difference, so correct or replace
  them. The `changelog` text must be in the PR title word for word.

### Docs

- `docs/security/http-server.md`: HTTPSRV-41 (Medium, fixed; before and after,
  naming the tests); the end of HTTPSRV-13; "one of two constants" in
  HTTPSRV-40; the summary; the threat-model sentences that call `trailers` the
  exception; the list of which rows are fixed; the paragraph that lists `_h1` and
  `_h3` among the programs that exit 1. If another PR takes 41 first,
  use the next free number.
- `docs/security/README.md`: the HTTP server row and the Total.
- `docs/guide/using-nish/http-server.md`: the version check becomes a choice a
  program makes to send its status another way, not a guard against a crash.
  Say what each version does and what `trailers` returns.
- `docs/http-one-handler.md`: the `trailers` bullet and the "all" row of the
  table of what is not offered.
- `docs/wp72-grpc.md`: the paragraph that says the call panics on HTTP/1.1 and
  HTTP/3 "as other misuse is". It is dated history, so correct it with one
  sentence that names HTTPSRV-41.
- Try each guide condition against a program built to break it and name the
  program in the PR body. No paragraph is over 120 words.

### Before the push

- `node tests/self/goldens.js --update`, `node scripts/gen-reference.mjs`,
  `node tests/run.js std-panics --update-std-panics` and then the hand-written
  `trailers` reason, and the `std/net/http-server.ts:LINE` pin in
  `tests/suite/cli.js`. Run the long ones in the background, one at a time.
- `node examples/break-web/build.mjs --check` and
  `node examples/gfx/demos/build.mjs --check`; regenerate only if one fails.
- `npm run ci:local` last, unless `.claude/testing.md` rules it out. Deleting
  the two `expected.stderr` files is expected to select the whole suite, which
  rules it out in a cloud session; run the scope preview there to confirm, and
  say so in the PR body.
- Commits and the PR carry no session link, model name or tool attribution.
- PR title: `fix(runtime): finish a response without its trailers on HTTP/1.1
and HTTP/3, not a panic`, on one line.
