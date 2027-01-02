/**
 * The skips CI expects, and the check that fails a job for any other (#4117).
 *
 * A skip is no failure on a contributor's machine, where a tool may be missing.
 * In CI the runner is ours, so a skip nobody wrote down here means that a check
 * has quietly stopped running: a package left the image, or a probe went wrong.
 *
 * The list does not make a skipped check run. It says which ones do not, where,
 * and why, so that a new one is a decision somebody makes in a pull request.
 */

/** The jobs that run the whole suite between them. A section can move from one to the other, so they share a list. */
const SUITE = ["quick", "test"]

/** Why the sections that draw natively skip in the suite's jobs. */
const NO_GFX = "the suite's jobs do not fetch the graphics libraries; the gfx jobs do, and may not skip this"

/** Why a check that wants a mount or network of its own skips: it makes one with a user namespace. */
const NO_USERNS = "the runner refuses user namespaces to an unprivileged user"

const NO_SYSROOT = "the job installs no WASI sysroot; the test job does, and may not skip this"

/**
 * Each skip that is allowed: the jobs of `.github/workflows/ci.yml` it is
 * allowed in, its reason as `skip()` is given it, and why the job cannot run
 * the check. A reason that holds a version, or that many programs share, is a
 * pattern, which has to match the whole of it.
 */
export const CI_SKIPS = [
  {
    jobs: SUITE,
    reason: "-g --link (speed profile): the line table names its source: llvm-dwarfdump not found",
    why: "the LLVM packages the jobs install put no llvm-dwarfdump on PATH",
  },
  {
    jobs: SUITE,
    reason: "the self-hosted compiler: -g names a compile unit: llvm-dwarfdump not found",
    why: "the LLVM packages the jobs install put no llvm-dwarfdump on PATH",
  },
  {
    jobs: SUITE,
    reason: "spec: test/spec/hex.ts: nish/hex has no std/hex.ts yet",
    why: "the module the spec is for is not written",
  },
  {
    jobs: SUITE,
    reason:
      "spec: test/spec/rfc7748-x25519.ts: [5.2-ITER-1M] RFC 7748 5.2: 1,000,000 iterations from k = u = 9 (R-ITER) (slow: pass --slow to run)",
    why: "a million iterations take too long for every run, and the 1 and 1,000 iterations of the RFC do run",
  },
  {
    jobs: SUITE,
    reason:
      /net_tls_record_size_limit: OpenSSL .+: s_client has no -record_size_limit, so the interop run did not happen/,
    why: "the runner's OpenSSL has no such flag",
  },
  {
    jobs: SUITE,
    reason:
      "waitPid: no arena-scope probe (@nish_wait_pid takes or answers a shape the generator cannot write)",
    why: "the generator of the probes cannot write this builtin's arguments",
  },
  {
    jobs: SUITE,
    reason: "sandbox: no unprivileged user namespace; the capability drop did not run",
    why: NO_USERNS,
  },
  {
    jobs: SUITE,
    reason: "sandbox: no mount namespace with a cgroup tmpfs; the primed CPU count was not checked",
    why: NO_USERNS,
  },
  {
    jobs: SUITE,
    reason:
      "runtime-parallel: unshare -rm cannot mount a tmpfs here (no unprivileged user namespaces): the cgroup quota's count is not checked",
    why: NO_USERNS,
  },
  {
    jobs: SUITE,
    reason:
      "runtime-parallel: unshare -rm cannot mount over /sys/fs and /proc/self/cgroup here, or the affinity mask holds one CPU: the cgroup path's guard is not checked",
    why: NO_USERNS,
  },
  {
    jobs: SUITE,
    reason:
      "rust: the hosts, the cargo project and the Rust static library: CI's `rust` job runs them, with the toolchain it pins",
    why: "the rust job runs them, and may not skip them",
  },
  {
    jobs: SUITE,
    reason:
      "credential-keychain: nish/credential on a throwaway Keychain (needs macOS and /usr/bin/security; this is linux)",
    why: "the macos-keychain job runs it, and may not skip it",
  },
  {
    jobs: SUITE,
    reason:
      "keychain-roots: pkiLoadSystemRoots and the macOS trust settings (needs macOS and NISH_TRUST_SETTINGS_TEST=1, which lets it change what the whole machine trusts; this is linux)",
    why: "the macos-keychain job runs it, and may not skip it",
  },
  {
    jobs: SUITE,
    reason:
      "credential-secret-service: the real Secret Service (needs secret-tool, gnome-keyring-daemon on PATH)",
    why: "the jobs install no keyring daemon",
  },
  {
    jobs: SUITE,
    reason:
      /simd: this host cannot run an AArch64 binary \(no binfmt_misc entry for qemu-user\): the .+ is not run/,
    why: "the runner's kernel does not hand AArch64 programs to an emulator; the simd-arm64 job runs these on an AArch64 machine",
  },
  {
    jobs: SUITE,
    reason:
      /simd: aes-gcm: this CPU cannot run a (?:x86-64-v3|haswell|znver3|x86-64-v4) build, so what one leaves on the stack is not read \(\/proc\/cpuinfo\)/,
    why: "the runners are of several x86-64 models, and a build for a newer one stops at its first new instruction; the baseline build and each one the machine has the instructions for are read",
  },
  {
    jobs: SUITE,
    reason:
      "net_http2_cleartext: h2load is not installed (nghttp2-client), so the carrier is not loaded by one",
    why: "the jobs install no nghttp2-client",
  },
  {
    jobs: SUITE,
    reason:
      "NISH_BOOTSTRAP is unset: there is no released nish to compare HEAD against, so tests/nish-cmp.js (WP19 G2) and tests/differential/fuzz.js --stage1 did not run",
    why: "the nish-cmp job compares HEAD with the released compiler",
  },
  {
    jobs: SUITE,
    reason:
      "nish-cli: CLI-7: a cache root another user owns (only root can give a directory to another user)",
    why: "the suite does not run as root",
  },
  {
    jobs: SUITE,
    reason: /gfx(?: [a-z]+)?: SDL3 and wgpu-native are not installed, so .+ (?:is|are) not .+/,
    why: NO_GFX,
  },
  {
    jobs: SUITE,
    reason:
      /gfx: tests\/gfx\/\S+\.ts was not drawn natively, so its browser grid is not matched against a native one/,
    why: NO_GFX,
  },
  {
    jobs: SUITE,
    reason: /gfx: \S+\/SDL3\/SDL\.h is not there, so the shim is not built: run scripts\/fetch-gfx\.sh/,
    why: NO_GFX,
  },
  {
    jobs: SUITE,
    reason:
      "gfx touch time: no GPU library for this platform, so the native loop and the guide's swing are not linked",
    why: NO_GFX,
  },
  {
    jobs: SUITE,
    reason:
      "gfx stream: the program and the samples it plays (needs clang and the libraries: `bash scripts/fetch-gfx.sh`)",
    why: NO_GFX,
  },
  {
    jobs: SUITE,
    reason: "gfx meshes: no build of the graphics libraries here, so tests/gfx/meshes-shim.c is not built",
    why: NO_GFX,
  },
  {
    jobs: SUITE,
    reason: "gfx bloom: no clang or no build of the graphics libraries here, so no glow is drawn natively",
    why: NO_GFX,
  },
  {
    jobs: ["simd-arm64"],
    reason:
      "simd: chacha20: /proc/cpuinfo names no AVX2 for linux-arm64, so no x86-64 kernel path is required to run",
    why: "the machine is an AArch64 one",
  },
  {
    jobs: ["simd-arm64"],
    reason: /(?:skipped: )?(?:simd|float-corpus): no WASI sysroot \(set WASI_SYSROOT\): .+/,
    why: NO_SYSROOT,
  },
  {
    jobs: ["simd-arm64"],
    reason:
      /(?:aes|chacha20|crc32|adler32) kernel: no WASI sysroot \(set WASI_SYSROOT\): the wasm32 build of \S+ is not checked for kernel references/,
    why: NO_SYSROOT,
  },
  {
    jobs: ["simd-arm64", "sha256-macos"],
    reason:
      "sha256 kernel: no WASI sysroot (set WASI_SYSROOT): the wasm32 build of sha256_hw_vectors is not checked for kernel references",
    why: NO_SYSROOT,
  },
  {
    jobs: ["sha256-macos"],
    reason:
      "sha256 kernel: the kernel's calls are counted with GNU ld's --wrap and judged against /proc/cpuinfo, and this host is darwin",
    why: "macOS has neither GNU ld nor /proc",
  },
  {
    jobs: ["ref32-macos"],
    reason: "compact debugger: gdb is not installed",
    why: "the job reads compact links in lldb, which is macOS's debugger",
  },
  {
    jobs: ["gfx-macos"],
    reason: /gfx: no GPU adapter answered .+/,
    why: "some of the macOS runners are virtual machines whose GPU is not offered to a program",
  },
]

const allows = ({ reason }, skipped) =>
  typeof reason === "string" ? reason === skipped : new RegExp(`^(?:${reason.source})$`).test(skipped)

/**
 * The job of the CI run whose skips are judged, or null where none are: on a
 * contributor's machine, and in a suite that a section starts for a test of its
 * own. Takes the job out of `env`, which is how such a suite knows that it is one.
 */
export const judgedJob = (env) => {
  const job = env.GITHUB_JOB
  delete env.GITHUB_JOB
  return env.GITHUB_ACTIONS === "true" && job ? job : null
}

/** Each of the reasons `skipped` once that no entry of the list allows in `job`. */
export const unlistedSkips = (job, skipped) =>
  [...new Set(skipped)].filter(
    (reason) => !CI_SKIPS.some((entry) => entry.jobs.includes(job) && allows(entry, reason))
  )
