---
name: Interop — bound the server image's apt step so a stalled mirror cannot time the build out
overview: Interop's `build the server image` job failed on main twice (runs 47782466528 and 48004098618, Dec 7 and 8) with the same signature. In tests/interop/server.dockerfile, `apt-get update` goes through a mirror+file list whose first entry, mirrors.edge.kernel.org, stopped answering from the runners; apt fell back to archive.ubuntu.com for InRelease, then stalled on the Packages indexes with no output until the step's 10-minute limit. APT_OPTS' Acquire::http::Timeout bounds an idle connection, not a trickling one. This run gives every apt-get call in the image's build a wall-clock bound and a retry that does not start from the host that stalled, keeps Error-Mode=any so a build no mirror can serve still fails, and records it.
priority: 90
stages:
  - id: s1-apt-bound
    title: "fix(interop): bound the server image's apt step and retry past a stalled mirror"
    goal: Every apt-get call in tests/interop/server.dockerfile has a wall-clock bound, a stall at one mirror falls through to another well inside the step's 10-minute limit, and a build that no mirror can serve still fails.
    verification: npm run lint && npm run lint:dead && node docs/check-links.mjs && shellcheck -S warning scripts/*.sh docs/cookbook/regen.sh install.sh .github/*.sh .claude/hooks/*.sh
    status: pending
    todos:
      - id: s1-repro
        content: Reproduce the stall locally without Docker — a fake HTTP mirror (python) that serves a real InRelease and then trickles a Packages index, placed where the runner's working fallback sat, run through the dockerfile's apt RUN line against this container's noble apt with a scratch Dir::State — and record the before time (runs to the bound you give it) — see S1
        status: pending
      - id: s1-bound
        content: In tests/interop/server.dockerfile wrap each apt-get update and install in `timeout -k` with a per-attempt cap, retry a bounded number of times, and on each retry rotate the mirror list so the host that stalled is not tried first; add at least one more amd64 mirror that serves noble, noble-updates, noble-backports and noble-security (probe it); keep APT::Update::Error-Mode=any — see S1
        status: pending
      - id: s1-after
        content: Rerun the reproduction against the changed RUN line and record the after time; also show a build where every mirror is dead still exits non-zero — see S1
        status: pending
      - id: s1-docs
        content: Update the dockerfile's comment and docs/wp10-ci.md ("Shards and time limits", the apt paragraph) to describe the bound and cite runs 47782466528 and 48004098618; report in the PR body, without changing it, whether .github/apt-mirror.sh and .github/actions/apt-install have the same exposure on the host — see S1
        status: pending
---

# Interop — bound the server image's apt step

## S1 — fix(interop): bound the server image's apt step and retry past a stalled mirror

**Owns:** `tests/interop/server.dockerfile`, `docs/wp10-ci.md`

`.github/**` is not owned: it is CODEOWNERS-sensitive, and the host-side
`.github/apt-mirror.sh` and `.github/actions/apt-install` already cut each
download attempt at a minute. The worker reports whether `apt-get update`
there has the same exposure; a change to it is a follow-up.

### Evidence

- Failed: run 48004098618 (job 147266028798) on abd7a706 and run 47782466528
  (job 146504508634). Both: kernel.org `Ign` after 30 s, `archive.ubuntu.com`
  InRelease `Get`, then nothing for about 9.5 minutes, then
  `The action 'Build tests/interop/server.dockerfile' has timed out after 10 minutes`.
- Passed: run 47960117174, where mirrors.edge.kernel.org served every index in
  6 s.
- 2 failures in the last 100 Interop runs, both on Dec 7–8.
- A dead first mirror that refuses at once does not reproduce it: apt falls
  back in 2 s. The stall is a fallback host trickling, which a per-connection
  idle timeout never trips.

### Constraints

- No Docker daemon in a cloud session: reproduce with noble's apt directly.
- Nothing turns a failure green: `Error-Mode=any` stays, and a build no mirror
  can serve exits non-zero.
- The PR needs the `ci:interop` label for Interop to run on it (the lead adds
  it).

## Acceptance criteria

1. Interop's `build the server image` job passes on the PR and on main after merge.
2. With the first reachable mirror stalling mid-index, the apt step falls through to another mirror and finishes well inside the 10-minute step limit (local repro, before vs after).
3. Every apt-get call in the image's build has a wall-clock bound; no single attempt can run to the step limit.
4. A build where no mirror serves an index still fails (Error-Mode=any kept).
5. The dockerfile comment and docs/wp10-ci.md describe the bound and cite both failed runs.
