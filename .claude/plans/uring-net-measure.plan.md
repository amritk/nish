---
name: Measure the ring's last unmeasured costs
overview: docs/BENCHMARKS.md has figures for the ring's per-CQE path, send path, enters and NO_SQARRAY, but none for four things it does on every connection — the setup flags each alone, the EXT_ARG wait, registered socket files and the copy nish_net_write makes into the send chunks. The main build already does all four, so each is measured by turning it off in a candidate patch applied to a worktree of main and benched against main in the same run.
priority: 70
labels: [ready]
issue: 3230
stages:
  - id: measure-flags
    title: uring measure S1 — the candidate harness and each setup flag alone
    goal: bench/http-server-ring/candidate.sh builds any patch in bench/http-server-ring/candidates/ against a worktree of HEAD, and docs/BENCHMARKS.md records each io_uring setup flag turned off alone (and COOP_TASKRUN turned on) against main at 10,000 connections, with its noise band, enters by cause and syscall mix.
    verification: bash bench/http-server-ring/run.sh --rounds 5 --conns 10000 --rates 20000 --designs "ring ring-copy ref" --compiler <candidate> --ref-compiler build/nish --cpu x86-64-v3 --uring-stats per candidate, node tests/run.js net_ring in each candidate worktree, then npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: completed
    issue: 3230
    todos:
      - id: harness
        content: Add candidate.sh and the setup-flag patches (no-defer, no-defer-no-single, no-single, no-taskrun-flag, no-submit-all, coop)
        status: completed
      - id: behaviour
        content: Run net_ring, net_handler_ring and uring in each candidate worktree and record any behaviour change instead of a cost
        status: completed
      - id: bench
        content: Bench each candidate against main in one run each, and record the table with the commit main can reach
        status: completed
  - id: measure-wait
    title: uring measure S2 — the EXT_ARG wait
    goal: docs/BENCHMARKS.md records a candidate whose nish_uring_wait_direct answers -EOPNOTSUPP, so waits sleep on nish_uring_fd, against main at the default rate and with --batch, with the strace mix of epoll_wait, eventfd reads and io_uring_enter.
    verification: the S1 bench command with candidate wait-no-ext-arg, with and without --batch, then node docs/check-links.mjs
    status: completed
    issue: 3230
    todos:
      - id: wait-patch
        content: Add candidates/wait-no-ext-arg.patch
        status: completed
      - id: wait-bench
        content: Bench it at the default rate and with --batch and record it
        status: completed
  - id: measure-files
    title: uring measure S3 — registered socket files and the nish_net_write copy
    goal: docs/BENCHMARKS.md records a candidate that accepts into plain descriptors against main, and the callgrind share of nish_uring_send's copy at a 102 B, 4 KiB and 64 KiB response (server.ts's sixth argument and callgrind.sh --resp-body; --body sizes the request) with a bench-only candidate that sends from the caller's buffer; #3230 closes and #3189 gets its final note.
    verification: the S1 bench command with candidates files-plain and send-no-copy, bash bench/http-server-ring/callgrind.sh at each body size, then node docs/check-links.mjs
    status: completed
    issue: 3230
    todos:
      - id: files-patch
        content: Add candidates/files-plain.patch and bench it
        status: completed
      - id: copy-share
        content: Measure the copy's callgrind share at three body sizes and bench candidates/send-no-copy.patch
        status: completed
      - id: close
        content: Record both, close #3230 and note the result on #3189
        status: completed
---

# Measure the ring's last unmeasured costs (#3230)

The owner's decision on #3230: measure the four areas with no figures in
`docs/BENCHMARKS.md`. Tracking: #3189.

## Method

Main already sets every flag, waits with EXT_ARG, registers socket files and
copies into send chunks, so there is no "before" commit. Each area is turned
off in a patch under `bench/http-server-ring/candidates/`, built by
`bash bench/http-server-ring/candidate.sh <name> <dir>` (a worktree of HEAD
with this checkout's compiler, which reads the worktree's `runtime/`), and
benched against main in one `run.sh` run, `ring` and `ring-copy` the candidate
and `ref` main. Figures are compared only within one run. A candidate that
beats its band gets its own issue; no candidate is kept in these PRs.

## Out of scope

- Keeping any candidate. These PRs add measurements and patches only.
- The rows #3221 already recorded (NO_SQARRAY, registered ring fds, flush cut).
