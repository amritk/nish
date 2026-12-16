#!/usr/bin/env bash
# Builds one measured-but-not-kept change to the ring layer, so a row of
# docs/BENCHMARKS.md's "The ring's setup flags, each alone (#3230)" or "The
# per-completion prefetch candidates at 100,000 and 250,000 connections"
# can be run again from `main`:
#
#   bash bench/http-server-ring/candidate.sh setup-no-defer /tmp/cand
#   bash bench/http-server-ring/run.sh --rounds 5 --conns 10000 --rates 20000 \
#     --designs "ring ring-copy ref" --compiler /tmp/cand/build/nish \
#     --ref-compiler build/nish --cpu x86-64-v3 --uring-stats
#
# It adds a detached git worktree of HEAD at <dir>, applies
# bench/http-server-ring/candidates/<name>.patch to it, and copies this
# checkout's build/nish into <dir>/build/. A compiler reads runtime/ and std/
# from beside its own binary, so the copy compiles every program with the
# patched runtime and is otherwise this checkout's compiler. `npm run build`
# first. The patches touch only runtime/, which the compiler does not embed.
# Remove the worktree with `git worktree remove --force <dir>`.
#
#   bash bench/http-server-ring/candidate.sh --list    # the patches' names
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
dir="$root/bench/http-server-ring/candidates"
if [ "${1:-}" = "--list" ]; then
  for p in "$dir"/*.patch; do basename "$p" .patch; done
  exit 0
fi
if [ "$#" -ne 2 ]; then
  echo "usage: candidate.sh <name> <dir> | --list" >&2
  exit 2
fi
patch="$dir/$1.patch"
if [ ! -f "$patch" ]; then
  echo "candidate.sh: no candidate $1 (candidate.sh --list)" >&2
  exit 2
fi
if [ ! -x "$root/build/nish" ]; then
  echo "candidate.sh: no build/nish; run npm run build first" >&2
  exit 2
fi
if [ -e "$2" ]; then
  echo "candidate.sh: $2 exists" >&2
  exit 2
fi
git -C "$root" worktree add --quiet --detach "$2" HEAD
git -C "$2" apply "$patch"
mkdir -p "$2/build"
cp "$root/build/nish" "$2/build/nish"
echo "$2/build/nish"
