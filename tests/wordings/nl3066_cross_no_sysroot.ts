// NL3066: a cross link for the other Linux architecture needs NISH_SYSROOT, the
// directory holding that triple's glibc; the corpus runs with it cleared.
// Host-bound: its target is the other architecture only on an x86-64 Linux
// host such as CI's runners; on an aarch64 host it would be a native link.
export const main = (): number => 0;
