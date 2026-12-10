# The web-frameworks entry

The `nish/http-server` entry for the scenario v2 workload of
[the-benchmarker/web-frameworks](https://github.com/the-benchmarker/web-frameworks),
in its `<language>/<framework>/` layout. Every body is computed from its
request, and nothing is cached by URL.

It is written against upstream commit
`84788f2e0abcf8be53f0472f298f1691200e64f7` (`develop`, 2026-12-09). The routes,
the answers and the refusals follow `SCENARIO.md` and `.spec/v2/*.feature` at
that commit. A later upstream commit can change the contract, so re-read both
before you submit against it.

## Files

| File | What it is |
| --- | --- |
| `nish/config.yaml` | The language config: version, the `**/*.ts` files the image copies, the `default` engine's command (`/opt/web/entry`), and the cloud provider's `bootstrap` steps. |
| `nish/nish.dockerfile` | The image template that `bundle exec rake config` renders: a released compiler from `install.sh` and LLVM 18 in a build stage, then the linked `entry` alone on `ubuntu:24.04`. |
| `nish/http-server/config.yaml` | The framework config: `specs: v2`, the reviewer, the website and the version. |
| `nish/http-server/main.ts` | The entry point. It calls `entryMain` with the process's arguments and prints `listening <port>` from each worker. |
| `nish/http-server/server.ts` | The routes, served by `nish/net/http-server` on port 3000 in one `nish/net/prefork` worker per core. It uses `nish/net/multipart` for `/upload`, and `nish/net/http-fields`'s `mediaTypeParse` and `mediaTypeParam` for the media types. |

The program's arguments are `main [port] [host] [workers] [slots]`. They
default to port 3000, host `0.0.0.0`, one worker per core, and the server's
default slots. One worker serves without prefork. SIGINT or SIGTERM stops
every worker, and the program then exits 0.

## Copying it into a checkout

Copy `nish/` to the checkout's root as `nish/`, and rename `nish.dockerfile`
to `Dockerfile`. Upstream reads the language's template under that name; this
repository's file-name lint refuses a capitalised one, as it does for
`bench/httparena/` and `bench/techempower/`.

```sh
git clone https://github.com/the-benchmarker/web-frameworks "$WF"
git -C "$WF" checkout 84788f2e0abcf8be53f0472f298f1691200e64f7
cp -r bench/web-frameworks/nish "$WF/nish"
mv "$WF/nish/nish.dockerfile" "$WF/nish/Dockerfile"
```

## Running upstream's spec suite

Upstream's v2 contract is a set of Cucumber features, `.spec/v2/*.feature`.
`.spec/run.rb` picks v1 or v2 from the framework's `config.yaml`, and sends
every request to `BENCHMARK_URL` when it is set. With the entry copied in,
start a server built from this repository and point the suite at it:

```sh
nish --allow-panics bench/web-frameworks/nish/http-server/main.ts --link build/wfe --profile speed
build/wfe 3000 127.0.0.1 &
cd "$WF" && bundle install
BENCHMARK_URL=http://127.0.0.1:3000 ENGINE=default LANGUAGE=nish FRAMEWORK=http-server \
  bundle exec ruby .spec/run.rb
```

At the pinned commit, against a two-worker server built by the 0.61.0 seed
(without `--profile speed`), it reported
`382 scenarios (382 passed)` and `1615 steps (1615 passed)`. The suite was run
with no other upstream step: no `bundle exec rake config`, no Docker build,
and no load.

`tests/link/web_frameworks_entry` checks the same contract inside this
repository, in CI. It builds `server.ts`, starts one worker, and sends every
accepted and refused case of the four v2 features over one keep-alive
connection. That includes Content-Length and chunked bodies, a 256 KiB upload
both ways, and three requests split across writes. It runs one worker, so the
prefork path that starts a worker per core is not tested there.
