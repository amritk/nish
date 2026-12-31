# WP94: LLVM 21 in place of 18

**Status: S1, the trial lane and the probe.** CI and the releases still use
LLVM 18. Plan: `.claude/plans/wp94-llvm21.plan.md` (issue
[#4577](https://github.com/amritk/nish/issues/4577)).

[`llvm-next.yml`](../.github/workflows/llvm-next.yml) runs the whole suite on
Ubuntu 26.04 with that release's own LLVM 21, weekly and on demand. It blocks
nothing. `node scripts/llvm-probe.mjs --clang clang-21` prints what one clang
disagrees with in the compiler.

The first run's results are not in yet.
