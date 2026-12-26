#!/bin/bash
# SessionStart hook: give a Claude Code on the web container the same toolchain
# CI has, so an agent's `npm test` means what it means on a developer machine.
#
# Without LLVM 18 the toolchain-dependent half of `tests/run.js` *skips rather
# than fails* (.claude/orientation.md, .claude/node.md), so a green run proves
# far less than it looks. That trap is the whole reason this hook exists: it
# installs the npm development dependencies every time, the six tools
# `tests/run.js` probes for and the clang runtime libraries when any of them is
# missing, and the seed compiler when there is none.
#
# Local sessions are left alone -- a developer's machine already has whatever
# they chose. Run it by hand with CLAUDE_CODE_REMOTE=true to test it.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$(dirname "$(dirname "$(readlink -f "$0")")")")}"

# The development dependencies (`typescript`, biome, knip, typedoc). `ci`, not
# `install`: it installs exactly what package-lock.json names and never
# rewrites it, and `--ignore-scripts` runs no dependency's install code, as in
# CI (SC-30 in docs/security/supply-chain.md).
npm ci --ignore-scripts --no-audit --no-fund

# The six binaries tests/run.js and scripts/build.sh look for by plain name.
TOOLS=(clang llc llvm-as opt ld.lld wasm-ld)
missing=0
for tool in "${TOOLS[@]}"; do
  command -v "$tool" >/dev/null 2>&1 || missing=1
done

if [ "$missing" -eq 1 ]; then
  # Same packages as .github/workflows/ci.yml. Debian ships versioned binaries
  # (clang-18, llc-18, ...), so expose the plain names through a private bin
  # dir ahead of /usr/bin, as CI does.
  sudo apt-get update -qq
  sudo apt-get install -y --no-install-recommends clang-18 lld-18 llvm-18 libclang-rt-18-dev

  bin="$HOME/.local/llvm-bin"
  mkdir -p "$bin"
  for tool in clang clang++ "${TOOLS[@]}" lld; do
    [ -x "/usr/bin/$tool-18" ] && ln -sf "/usr/bin/$tool-18" "$bin/$tool"
  done
  export PATH="$bin:$PATH"
  if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
    echo "export PATH=\"$bin:\$PATH\"" >> "$CLAUDE_ENV_FILE"
  fi
fi

# The sanitizer, libFuzzer and profile runtimes scripts/fuzz.sh and
# tests/run.js's `runtime_sanitize`, `fuzz` and `pgo` sections link (tests/fuzz/README.md). An image
# with clang but without them gets them here; non-fatal, as those sections
# name the package in their skip.
if ! clang -print-file-name=libclang_rt.fuzzer-"$(uname -m)".a 2>/dev/null | grep -q /; then
  # The package index may be empty in a fresh image (the LLVM install above
  # only refreshes it when a tool is missing), so refresh it here too.
  { sudo apt-get update -qq && sudo apt-get install -y --no-install-recommends libclang-rt-18-dev; } || true
fi

# The WASI sysroot the wasm32-wasi checks link against, and compiler-rt's wasm32
# builtins. Without them those checks skip, and `npm run ci:local` leaves their
# sections to CI. Non-fatal, as each skip names what is missing.
if [ ! -d /usr/lib/wasm32-wasi ]; then
  { sudo apt-get update -qq && sudo apt-get install -y --no-install-recommends wasi-libc libclang-rt-18-dev-wasm32; } || true
fi

# The seed: the last released compiler, in build/seed (scripts/fetch-seed.sh).
# `npm test` and `npm run build` build the compiler from it, and would fetch
# it themselves; fetching here is so the session starts with one. Non-fatal,
# because a network that is down or a proxy that refuses github.com must not
# stop the session from starting. It is a no-op once a seed is there, and
# bounded, so a network that hangs rather than refuses costs a minute and not
# the session.
if fetched="$(timeout 60 bash scripts/fetch-seed.sh 2>/dev/null)"; then
  seed="${fetched#fetch-seed: }"
else
  seed="MISSING (bash scripts/fetch-seed.sh failed; npm test cannot build its compiler without one)"
fi

# The same seed as NISH_BOOTSTRAP, so that `npm test` also runs nish-cmp and
# the stage1 fuzz, which compare HEAD with the last release. Without it they
# are a counted skip, which the definition of done does not allow. CI leaves the
# variable unset in its `test` job and runs nish-cmp as a job of its own, and
# `npm run ci:local` unsets it to match, so this is for a direct `npm test` in a
# session only. A value already set wins.
bootstrap=""
if [ -z "${NISH_BOOTSTRAP:-}" ] && [ -x "$PWD/build/seed/bin/nish" ]; then
  bootstrap="$PWD/build/seed/bin/nish"
  if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
    echo "export NISH_BOOTSTRAP=\"$bootstrap\"" >> "$CLAUDE_ENV_FILE"
  fi
fi

# Say what the session actually got, so the agent can see at a glance whether
# `npm test` will run the real suite or the degraded one.
echo "session-start: node $(node --version), npm $(npm --version)"
for tool in "${TOOLS[@]}"; do
  if command -v "$tool" >/dev/null 2>&1; then
    printf 'session-start: %-8s %s\n' "$tool" "$(command -v "$tool")"
  else
    printf 'session-start: %-8s MISSING (toolchain-dependent checks will skip)\n' "$tool"
  fi
done
printf 'session-start: %-8s %s\n' seed "$seed"
printf 'session-start: %-8s %s\n' NISH_BOOTSTRAP "${NISH_BOOTSTRAP:-${bootstrap:-unset (npm test will skip nish-cmp and the stage1 fuzz)}}"
