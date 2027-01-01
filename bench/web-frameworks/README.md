# The web-frameworks entry

The `nish/http-server` entry for the scenario v2 workload of
[the-benchmarker/web-frameworks](https://github.com/the-benchmarker/web-frameworks),
in its `<language>/<framework>/` layout. Every body is computed from its
request, and nothing is cached by URL.

It is written against upstream commit
`2041016e52e7fc5e1e0122539954e6b711383197` (`develop`, 2026-12-23). The routes,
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
default to port 3000, host `0.0.0.0`, one worker per core (or
`NISH_WORKERS`'s count when it is set), and 1024 slots, the entry's own
`SLOTS`. One worker serves without prefork. SIGINT or SIGTERM stops every
worker, and the program then exits 0; `tests/link/web_frameworks_entry` checks
that with one worker only.

## Copying it into a checkout

Copy `nish/` to the checkout's root as `nish/`, and rename `nish.dockerfile`
to `Dockerfile`. Upstream reads the language's template under that name; this
repository's file-name lint refuses a capitalised one, as it does for
`bench/httparena/` and `bench/techempower/`.

```sh
git clone https://github.com/the-benchmarker/web-frameworks "$WF"
git -C "$WF" checkout 2041016e52e7fc5e1e0122539954e6b711383197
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
kill %1
```

At the pinned commit, against the entry's container, it reported
`386 scenarios (386 passed)` and `1633 steps (1633 passed)`. The container
ran Nish 0.74.0 with four workers on four cores, and exited 0 when it was
stopped. `bundle exec rake config` rendered the `.Dockerfile.default` it was
built from. Two things differed from
[Submitting upstream](#submitting-upstream), because that machine reaches the
network only through a proxy: the `ubuntu:24.04` base had the proxy's
certificate and settings added, and the `docker build` and `docker run`
commands of the generated `build` target were run by hand, the build with
`--network host`. No load was run.

`tests/link/web_frameworks_entry` checks the same contract inside this
repository, in CI. It builds `server.ts`, starts one worker, and sends every
accepted and refused case of the four v2 features over one keep-alive
connection. That includes Content-Length and chunked bodies, a 256 KiB upload
both ways, and three requests split across writes. It runs one worker, so the
prefork path that starts a worker per core is not tested there. Its
fixtures are its own: the shared ones, the checksum 4950 the suite expects
of `deserialization.json` and the SHA-256 of `upload.bin`, are checked only by the
upstream suite run above.

## Submitting upstream

No one opens the upstream pull request from this repository's automation.
Upstream's README asks a framework's maintainer to say so in the pull request,
and `CONTRIBUTING.md` sets the steps. `nish/http-server` is part of Nish, so
its maintainer (`amritk`, the reviewer in `config.yaml`) submits it, from
their own fork.

1. Fork the-benchmarker/web-frameworks, and branch from `develop`. Upstream's
   reviewer workflow runs on pull requests that target `develop`.
2. Copy the entry in, as in [Copying it into a checkout](#copying-it-into-a-checkout).
   Re-read `SCENARIO.md` and `.spec/v2/` if `develop` has moved past the
   pinned commit.
3. Generate the manifests, the per-framework `.Makefile` and the
   `.Dockerfile.default`:

   ```sh
   bundle install
   bundle exec rake config
   ```

4. Build the image and run the contract against its container, as
   `CONTRIBUTING.md` asks of a v2 entry:

   ```sh
   make -f nish/http-server/.Makefile build
   make -f nish/http-server/.Makefile test
   make -f nish/http-server/.Makefile unbuild
   ```

   The generated `test` target runs `bundle exec ruby .spec/run.rb`. To run
   it against a local server instead, use the command in
   [Running upstream's spec suite](#running-upstreams-spec-suite).
   `unbuild` stops the container, and the `clean` target removes it.
   `CONTRIBUTING.md` also asks for
   a target in `Makefile` and `neph.yaml` and an entry in `benchmarker.cr`;
   at the pinned commit there is no `neph.yaml` or `benchmarker.cr`, and the
   root `Makefile` has only a `clean` target, so there is nothing to add there.
   The pull request holds only the files copied in step 2: upstream's
   `.gitignore` covers what step 3 generates, but not the `cid-default.txt`
   and `ip-default.txt` that `build` writes, so run the root `make clean`,
   which deletes them, before you commit.
5. Open the pull request against `develop`, with the title and body below.

The title:

```
Add Nish (nish/http-server)
```

The body:

```markdown
Adds [Nish](https://nishlang.com) with its standard library's HTTP server,
`nish/net/http-server`, on the scenario v2 workload (`specs: v2`).

I maintain Nish and this entry.

- **Modules**: `nish/net/http-server` serves HTTP/1.1, `nish/net/prefork`
  runs one worker per core on port 3000, and `nish/net/multipart` parses
  `/upload`. JSON is parsed by `nish/json-value` and written by `nish/json`.
  SHA-256 comes from `nish/crypto/sha256`.
- **Image**: a released compiler from Nish's `install.sh` (it checks the
  download's SHA-256) and LLVM 18 in a build stage. The runtime stage holds
  only the linked binary on `ubuntu:24.04`.
- **Work per request**: every body is computed from its request, and nothing
  is cached by URL.
- **Contract**: `bundle exec ruby .spec/run.rb` passes every v2 scenario
  against the container.
```
