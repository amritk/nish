/**
 * nish:simd and the code that uses its lanes.
 */
import { spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import zlib from "node:zlib"
import { NODE_FLAGS as emitTsNodeFlags } from "../differential/emit-ts.js"
import { CT_TARGETS, functionBody } from "../ct-asm.js"
import { ctAtLevel, ctTargetName, runtimeChecks } from "../ct-asm-runtime.js"
import {
  HAS_CLANG,
  NATIVE_RUN_LIMIT,
  WASI_SYSROOT,
  buildCaseIn,
  buildDir,
  casesDir,
  check,
  dealtHere,
  diagnosticsOf,
  has,
  linkDir,
  only,
  root,
  runCaseUnderPrelude,
  shown,
  skip,
  snakeKeys,
  spawnNish,
  picks,
} from "./harness.js"

export const simdSections = () => {
  if (dealtHere("simd")) {
    // ---- WP38 S1: the vector kernels agree with a plain loop -----------------------------
    // runtime/runtime-simd.c answers one question three ways -- a scalar loop, the vectors
    // every machine of the target has, and AVX2 where the CPU has it -- and a program runs
    // whichever its machine picks, so a path that is wrong only on some machines is a bug
    // that ships. tests/simd/index-of-any.c includes the file, calls every path it has on
    // a seeded corpus (every match position of every length 0..300, 400,000 fuzzed
    // searches with sets of 1..16 bytes that favour 0x00 and the bytes at and above 0x80)
    // against a reference loop, and checks the resolver's pick for each `NISH_SIMD` value.
    // It runs natively, as wasm32-wasi with and without simd128 under Node's WASI when a
    // sysroot is installed, and as a static AArch64 binary when the host can run one
    // (binfmt_misc and qemu-user), which is how the NEON path runs on an x86-64 host. A
    // path the host cannot run is said, not skipped quietly: the driver's own line names
    // it, as the AVX2 path on a CPU without AVX2 is. tests/simd/regex-scan.c holds
    // `nish_regex_scan`, the byte-set search `nish/regex` starts its matches with, to
    // the same: 1..8 positions of random sets with the window anywhere in them, every
    // planted position of every length 0..300, and the resolver's pick, on the same
    // targets.
    /** The CPU feature words /proc/cpuinfo names (`flags` on x86-64, `Features` on AArch64); none off Linux. */
    const cpuFeatures = new Set(
      (
        (fs.existsSync("/proc/cpuinfo") ? fs.readFileSync("/proc/cpuinfo", "utf8") : "").match(
          /^(flags|Features)\s*:(.*)$/m
        )?.[2] ?? ""
      )
        .trim()
        .split(/\s+/)
    )
    /** Whether /proc/cpuinfo names the instructions runtime-sha256.c's kernel runs on. */
    const cpuHasSha =
      (process.arch === "x64" &&
        cpuFeatures.has("sha_ni") &&
        cpuFeatures.has("sse4_1") &&
        cpuFeatures.has("ssse3")) ||
      (process.arch === "arm64" && cpuFeatures.has("sha2"))
    /** Whether /proc/cpuinfo names the instructions runtime-sha256.c's AVX2 body runs on. */
    const cpuHasShaAvx2 =
      process.arch === "x64" && cpuFeatures.has("avx2") && cpuFeatures.has("bmi1") && cpuFeatures.has("bmi2")
    /** Whether a program with NISH_SHA256 unset should call runtime-sha256.c's kernel, on either body. */
    const cpuRunsShaKernel = cpuHasSha || cpuHasShaAvx2
    /** The modules of tests/link/<program>, or of `source`, compiled into a directory of their own, or none with the reason. */
    const compileLinkModules = (
      program,
      dir,
      flags,
      source = path.join("tests", "link", program, "main.ts")
    ) => {
      const r = spawnNish([source, "-o", `${dir}${path.sep}`, ...flags], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, ...(WASI_SYSROOT ? { WASI_SYSROOT } : {}) },
      })
      const lls =
        r.status === 0
          ? fs
              .readdirSync(dir)
              .filter((f) => f.endsWith(".ll"))
              .sort()
              .map((f) => path.join(dir, f))
          : []
      return { lls, why: r.status === 0 ? "" : r.stderr }
    }

    if (!only || "simd".includes(only)) {
      const simdDir = path.join(buildDir, "simd")
      fs.mkdirSync(simdDir, { recursive: true })
      const driver = "tests/simd/index-of-any.c"
      const strict = ["-std=c11", "-Wall", "-Wextra", "-Werror", "-O2"]
      /** Build `source`, the index-of-any driver unless named, with `flags` into `out`; the compile's result. */
      const build = (flags, out, source = driver) =>
        spawnSync("clang", [...strict, ...flags, source, "-o", out], { cwd: root, encoding: "utf8" })
      /** The check on one run of a driver: exit 0 and its summary line, which is also the check's name. The line. */
      const judge = (label, cc, r) => {
        const said = r === null ? "" : String(r.stdout ?? "").trim()
        check(
          `simd: ${label}: ${said.replace(/^(index-of-any|byte-runs|regex-scan|aes-gcm|sha256|chacha20|crc32|adler32): /, "") || "the agreement driver"}`,
          r !== null && r.status === 0 && /cases agree/.test(said),
          cc.status !== 0 ? cc.stderr : `${r.stdout}${r.stderr}${r.error ?? ""}`
        )
        return said
      }
      /** Build `source` with `flags`, run it with `run`, and judge it; its summary line. */
      const agree = (label, flags, out, run, source = driver) => {
        const cc = build(flags, out, source)
        return judge(label, cc, cc.status === 0 ? run(out) : null)
      }
      const native = (exe) => spawnSync(exe, [], { encoding: "utf8" })
      agree(`native ${process.arch}`, [], path.join(simdDir, "index-of-any"), native)
      const scanDriver = "tests/simd/regex-scan.c"
      agree(`regex-scan native ${process.arch}`, [], path.join(simdDir, "regex-scan"), native, scanDriver)

      // WP38 S6a: the byte-class runs of runtime-bytes.c, which `nish/bytes`'s skips
      // lower to, are held to the same standard by tests/simd/byte-runs.c: every class
      // edge planted at every offset of every length 0..160, every UTF-8 sequence at each
      // narrowed second-byte edge cut by `to` at every byte, each edge of the writer's
      // plain class (0x1f to 0xff) at every offset of every range up to 80 bytes and
      // stopped by `to` on either side of it, and 150,000 fuzzed runs,
      // each read up to a guard page so a path that loads past `to` faults, against a
      // reference that decodes the code point; then the resolver under each `NISH_SIMD`.
      // It runs everywhere the byte search's driver does.
      const runs = "tests/simd/byte-runs.c"
      agree(`byte-runs native ${process.arch}`, [], path.join(simdDir, "byte-runs"), native, runs)

      // The JSON writer's x86-64 paths join two overlapping loads into one mask of
      // stops (the short path) and end the AVX2 walk on one block that overlaps the
      // last (its `back` shift), and byte-runs holds them at every length 0..96 with a
      // stop at every position. Each mutant below moves one of those boundaries by one
      // byte in a copy of runtime-bytes.c, and byte-runs built against it must fail:
      // a mutant it passes is a boundary no case reaches. The AVX2 ones run only where
      // the CPU has AVX2, since byte-runs reaches that walk only there.
      if (process.arch === "x64") {
        const bytesSource = fs.readFileSync(path.join(root, "runtime", "runtime-bytes.c"), "utf8")
        const avx2 = cpuFeatures.has("avx2")
        // Built for x86-64-v3, `nish_json_put_string` calls the AVX2 entry directly
        // once the chooser has stored it (`__AVX2__`), a branch the plain build never
        // compiles: byte-runs built that way must pass, and the last mutant below,
        // built the same way, moves that direct call's start by one byte.
        if (avx2) {
          const v3 = path.join(simdDir, "byte-runs-v3")
          const cc = spawnSync(
            "clang",
            [...strict, "-march=x86-64-v3", "-I", path.join(root, "runtime"), runs, "-o", v3],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 120_000,
            }
          )
          const r = cc.status === 0 ? spawnSync(v3, [], { encoding: "utf8", timeout: 120_000 }) : null
          check(
            "simd: byte-runs built for x86-64-v3 passes, the writer's direct AVX2 call included",
            r !== null && r.status === 0 && r.error === undefined,
            cc.status !== 0
              ? `${cc.stderr}${cc.error ?? ""}`
              : `status ${r?.status}${r?.error ? `, ${r.error}` : ""}: ${String(r?.stdout ?? "").slice(-300)}`
          )
        } else {
          skip("skipped: simd: byte-runs built for x86-64-v3: the CPU has no AVX2")
        }
        /** [the text, its mutant, what the mutant does, whether it needs AVX2, extra clang flags] */
        const mutants = [
          [
            "m = (v & 0xff) | (v >> 8) << (n - 8);",
            "m = (v & 0xff) | (v >> 8) << (n - 9);",
            "short path, 8..15 bytes: the back half's stops one byte early",
            false,
          ],
          [
            "m = (v & 0xf) | ((v >> 4) & 0xf) << (n - 4);",
            "m = (v & 0xf) | ((v >> 4) & 0xf) << (n - 5);",
            "short path, 4..7 bytes: the back half's stops one byte early",
            false,
          ],
          [
            "_mm_storel_epi64((__m128i *)(buf + o + n - 8), b);",
            "_mm_storel_epi64((__m128i *)(buf + o + n - 7), b);",
            "short path, 8..15 bytes: the back half stored one byte late",
            false,
          ],
          // `+ (n - k > 1)` keeps the shift at most 31 (n - k == 1 leaves 31 as it is), so the mutant stays defined C.
          [
            "buf + o + n - 32, 32 - (n - k));",
            "buf + o + n - 32, 32 - (n - k) + (n - k > 1));",
            "AVX2 entry: the last block's first new byte shifted out of its stops",
            true,
          ],
          [
            "buf + o + n - 32, 32 - (n - k));",
            "buf + o + n - 31, 32 - (n - k));",
            "AVX2 entry: the last block stored one byte late",
            true,
          ],
          [
            "if (f == nish_json_put_avx2) return nish_json_put_avx2(buf, o, cap, src, i, to);",
            "if (f == nish_json_put_avx2) return nish_json_put_avx2(buf, o, cap, src, i + 1, to);",
            "x86-64-v3 build: the direct AVX2 call starts one byte late",
            true,
            ["-march=x86-64-v3"],
          ],
        ]
        mutants.forEach(([from, to, what, needsAvx2, flags = []], at) => {
          if (needsAvx2 && !avx2) {
            skip(
              `skipped: simd: byte-runs mutant "${what}": the CPU has no AVX2, so byte-runs does not reach that walk`
            )
            return
          }
          const dir = path.join(simdDir, "byte-runs-mutants", String(at))
          fs.mkdirSync(path.join(dir, "runtime"), { recursive: true })
          fs.mkdirSync(path.join(dir, "tests", "simd"), { recursive: true })
          const found = bytesSource.split(from).length - 1
          fs.writeFileSync(path.join(dir, "runtime", "runtime-bytes.c"), bytesSource.replace(from, to))
          fs.copyFileSync(path.join(root, runs), path.join(dir, "tests", "simd", "byte-runs.c"))
          const exe = path.join(dir, "byte-runs")
          const cc = spawnSync(
            "clang",
            [
              ...strict,
              ...flags,
              "-I",
              path.join(root, "runtime"),
              path.join(dir, "tests", "simd", "byte-runs.c"),
              "-o",
              exe,
            ],
            { cwd: root, encoding: "utf8", timeout: 120_000 }
          )
          const r =
            found === 1 && cc.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 120_000 }) : null
          let detail = `byte-runs passed the mutant (status ${r?.status}${r?.error ? `, ${r.error}` : ""}): ${String(r?.stdout ?? "").slice(0, 300)}`
          if (found !== 1) {
            detail = `the mutant's text occurs ${found} times in runtime/runtime-bytes.c, not once: ${from}`
          } else if (cc.status !== 0) {
            detail = `${cc.stderr}${cc.error ?? ""}`
          }
          check(
            `simd: byte-runs fails on a mutant of runtime-bytes.c: ${what}`,
            r !== null && r.status !== 0 && r.error === undefined,
            detail
          )
        })
      }

      // WP38 S5: runtime/runtime-aes.c runs AES-GCM on AES-NI and PCLMULQDQ, or on the
      // ARMv8 AES and PMULL instructions, and a program takes that path or the bitsliced
      // Nish one by what its CPU has, so a kernel wrong on one family of machines is a bug
      // that ships. tests/simd/aes-gcm.c includes the file and holds every path this
      // machine has to a table AES and a bit-at-a-time GHASH -- FIPS 197's blocks, the
      // GCM test vectors, RFC 9001's header-protection samples, then every length
      // 0..4,096 and a fuzzed corpus with counters across 2^32 -- and checks `nish_aes_hw`
      // under each `NISH_AES`. Where /proc/cpuinfo (Linux's; elsewhere nothing is
      // required) says the CPU has the instructions, the line must name the path, so a
      // detector that wrongly answered no cannot pass as a machine without them. The
      // AArch64 path also runs below, through binfmt, and natively in CI's simd-arm64 job.
      const aesSaid = agree(
        `aes-gcm native ${process.arch}`,
        [],
        path.join(simdDir, "aes-gcm"),
        native,
        "tests/simd/aes-gcm.c"
      )
      const features = cpuFeatures
      let wantPath = null
      if (process.arch === "x64" && features.has("aes") && features.has("pclmulqdq")) {
        wantPath = "aesni-pclmul"
      } else if (process.arch === "arm64" && features.has("aes") && features.has("pmull")) {
        wantPath = "armv8-aes-pmull"
      }
      if (wantPath === null) {
        skip(
          `simd: aes-gcm: /proc/cpuinfo names no AES and carry-less multiply for ${process.platform}-${process.arch}, so no kernel path is required to run`
        )
      } else {
        check(
          `simd: aes-gcm ran the ${wantPath} path, which /proc/cpuinfo says this CPU has`,
          new RegExp(`cases agree across ${wantPath};`).test(aesSaid),
          aesSaid
        )

        // What the kernels leave below the stack pointer. tests/simd/aes-dead-stack.c runs
        // each one over the same painted stack under two keys and counts the bytes it left
        // that changed with the key, which finds a residue wherever the compiler put it: in
        // the linked program, after `-flto`, where the assembly check further down reads
        // one object. It runs at every level `scripts/build.sh` links a native program at,
        // for each `--cpu` this machine can execute. The twin with the kernels' wipes
        // removed must report a residue, or the count is not reading the stack.
        const runtimeDir = path.join(root, "runtime")
        const aesPath = path.join(runtimeDir, "runtime-aes.c")
        const cpuHas = (...names) => names.every((name) => features.has(name))
        const v3 = process.arch === "x64" && cpuHas("avx2", "bmi1", "bmi2", "fma", "f16c", "movbe", "abm")
        const v4 = v3 && cpuHas("avx512f", "avx512bw", "avx512cd", "avx512dq", "avx512vl")
        const variants =
          process.arch === "x64"
            ? [
                { march: "x86-64-v3", runs: v3 },
                { march: "haswell", runs: v3 },
                { march: "znver3", runs: v3 && cpuHas("vaes", "vpclmulqdq", "sha_ni") },
                { march: "x86-64-v4", runs: v4 },
              ]
            : []
        const marches = ["", ...variants.filter((v) => v.runs).map((v) => v.march)]
        for (const { march } of variants.filter((v) => !v.runs)) {
          skip(
            `simd: aes-gcm: this CPU cannot run a ${march} build, so what one leaves on the stack is not read (/proc/cpuinfo)`
          )
        }
        const deadStack = (kernels, level, march, name) => {
          const exe = path.join(simdDir, `aes-dead-stack-${name}`)
          const flags = [level, "-flto", "-fuse-ld=lld", "-I", runtimeDir, kernels]
          const cc = build(
            march === "" ? flags : [...flags, `-march=${march}`],
            exe,
            "tests/simd/aes-dead-stack.c"
          )
          return cc.status === 0 ? String(native(exe).stdout ?? "").trim() : String(cc.stderr)
        }
        for (const level of ["-Oz", "-O2", "-O3"]) {
          for (const march of marches) {
            const on = march === "" ? process.arch : march
            const said = deadStack(aesPath, level, march, `${level.slice(1)}-${on}`)
            check(
              `simd: the AES-GCM kernels leave no byte of the key, the keystream or a power of H on the stack (linked ${level} -flto, ${on})`,
              said === "aes-dead-stack: schedule 0 block 0 ctr 0 ghash 0",
              said
            )
          }
        }
        const unwiped = path.join(simdDir, "runtime-aes-unwiped.c")
        const aesText = fs.readFileSync(aesPath, "utf8")
        const noWipes = aesText.replace(/^ +nish_aes_wipe16\(.*\);$/gm, "")
        fs.writeFileSync(unwiped, `#pragma clang diagnostic ignored "-Wunused-function"\n${noWipes}`)
        const residue = deadStack(unwiped, "-O2", "", "unwiped")
        check(
          "simd: aes-dead-stack reports the keystream once the kernels' wipes are removed",
          noWipes !== aesText && /ctr [1-9]/.test(residue),
          residue
        )

        // The kernels can be clean and the key still be left behind: a caller that keeps H in
        // a register across a call has the callee push it, and nothing wipes that push.
        // tests/simd/aes-gcm-dead-stack.c paints the stack below its own frame, runs
        // std/crypto/aes.ts's seal, its seal in place, a good open and a refused open, each
        // under IVs of 12, 8 and 60 bytes, and looks there for
        // H to H^8, plain and multiplied or divided by x, in either byte order. `planted 2`
        // is its control: the two words of H it put there itself, found by the same scan.
        const gcm = compileLinkModules("crypto_aes_short", path.join(simdDir, "aes-gcm-modules"), [])
        const gcmUnits = [
          ...gcm.lls.filter((f) => ["aes.ll", "ct.ll"].includes(path.basename(f))),
          ...["runtime.c", "runtime-aes.c", "runtime-chacha20.c"].map((f) => path.join(runtimeDir, f)),
        ]
        check(
          "simd: nish/crypto/aes compiles to the two modules the stack scan links",
          gcmUnits.length === 5,
          gcm.why
        )
        for (const level of ["-Oz", "-O2", "-O3"]) {
          for (const march of marches) {
            const on = march === "" ? process.arch : march
            const exe = path.join(simdDir, `aes-gcm-dead-stack-${level.slice(1)}-${on}`)
            const flags = [
              level,
              "-flto",
              "-fuse-ld=lld",
              "-Wno-override-module",
              "-I",
              runtimeDir,
              ...gcmUnits,
              "-lm",
            ]
            const cc = build(
              march === "" ? flags : [...flags, `-march=${march}`],
              exe,
              "tests/simd/aes-gcm-dead-stack.c"
            )
            const said = cc.status === 0 ? String(native(exe).stdout ?? "").trim() : String(cc.stderr)
            check(
              `simd: aesGcmSeal, aesGcmSealInPlace and aesGcmOpen leave no power of H on the stack (linked ${level} -flto, ${on})`,
              said === "aes-gcm-dead-stack: seal 0 in-place 0 open 0 refused 0 planted 2",
              said
            )
          }
        }
      }

      // runtime/runtime-sha256.c runs SHA-256's block on SHA-NI or the ARMv8 SHA-256
      // instructions, or on AVX2 and BMI2 on an x86-64 without SHA-NI, in place of
      // std/crypto/sha256.ts's `sha256Compress`, by what the CPU has. tests/simd/sha256.c
      // includes the file and holds each body this CPU runs to FIPS 180-4's block
      // function written out word by word -- NIST's digests first, then 20,000 seeded
      // blocks at random offsets and the guard's every edge -- and checks
      // `nish_sha256_hw` under each `NISH_SHA256`. As with AES, /proc/cpuinfo's word
      // decides whether the line must name each path.
      const shaSaid = agree(
        `sha256 native ${process.arch}`,
        [],
        path.join(simdDir, "sha256"),
        native,
        "tests/simd/sha256.c"
      )
      const archSha = process.arch === "x64" ? "sha-ni" : "armv8-sha2"
      const wantSha = cpuHasSha ? archSha : null
      /** Whether the summary line names `name` among the paths it ran, before any SKIPPED note. */
      const shaRanPath = (name) =>
        new RegExp(`cases agree across (?:[\\w-]+ and )*${name}(?: and [\\w-]+)*[ ;]`).test(shaSaid)
      if (wantSha === null) {
        skip(
          `simd: sha256: /proc/cpuinfo names no SHA-256 instructions for ${process.platform}-${process.arch}, so no kernel path is required to run`
        )
      } else {
        check(
          `simd: sha256 ran the ${wantSha} path, which /proc/cpuinfo says this CPU has`,
          shaRanPath(wantSha),
          shaSaid
        )
      }
      if (process.arch === "x64" && !cpuHasShaAvx2) {
        skip(
          `simd: sha256: /proc/cpuinfo names no AVX2 and BMI2 for ${process.platform}-x64, so the avx2 path is not required to run`
        )
      } else if (process.arch === "x64") {
        check(
          "simd: sha256 ran the avx2 path, which /proc/cpuinfo says this CPU has",
          shaRanPath("avx2"),
          shaSaid
        )
      }

      // What the kernel leaves below the stack pointer: under HMAC and HKDF the block and the
      // state are secret, and the callers wipe only the arrays they own.
      // tests/simd/sha256-dead-stack.c runs each body twice over the same painted stack with
      // other secrets. It is linked with -flto, at every level a profile of scripts/build.sh
      // ships and for each CPU this one can run, because the register allocator decides what
      // is spilled, and -Oz and -O3 with AVX2 decide differently from -O2.
      const shaFile = path.join(root, "runtime", "runtime-sha256.c")
      const shaV3 = cpuHasShaAvx2 && ["fma", "f16c", "movbe", "abm"].every((name) => cpuFeatures.has(name))
      const shaV4 =
        shaV3 &&
        ["avx512f", "avx512bw", "avx512cd", "avx512dq", "avx512vl"].every((name) => cpuFeatures.has(name))
      const shaMarches = [
        "",
        ...(shaV3 ? ["x86-64-v3", "haswell"] : []),
        ...(shaV3 && cpuHasSha && cpuFeatures.has("vaes") && cpuFeatures.has("vpclmulqdq") ? ["znver3"] : []),
        ...(shaV4 ? ["x86-64-v4"] : []),
      ]
      const shaPaths = [...(cpuHasSha ? ["sha"] : []), ...(cpuHasShaAvx2 ? ["avx2"] : [])]
      /** Builds the dead-stack program from `kernel` and gives one line per body this CPU runs. */
      const shaDeadStack = (kernel, level, march, name, extra = []) => {
        const exe = path.join(simdDir, `sha256-dead-stack-${name}`)
        const flags = [level, "-flto", "-fuse-ld=lld", "-I", path.join(root, "runtime"), kernel, ...extra]
        const cc = build(
          march === "" ? flags : [...flags, `-march=${march}`],
          exe,
          "tests/simd/sha256-dead-stack.c"
        )
        return shaPaths.map((body) => {
          if (cc.status !== 0) {
            return [body, String(cc.stderr)]
          }
          const env = { ...process.env, NISH_SHA256: body === "avx2" ? "avx2" : "" }
          return [body, String(spawnSync(exe, [], { encoding: "utf8", env }).stdout ?? "").trim()]
        })
      }
      const shaSource = fs.readFileSync(shaFile, "utf8")
      const shaBurnBytes = Number(shaSource.match(/#define NISH_SHA256_BURN (\d+)/)?.[1] ?? 0)
      // The same program over a kernel whose AVX2 body is one that fills `bytes` below its
      // return address, which says how far the burn reaches whatever that body spills.
      const shaStain = path.join(simdDir, "runtime-sha256-stained.c")
      const shaAvx2Call =
        "    nish_sha256_block_avx2(h->data, (uint32_t *)(void *)w->data, src->data + at);\n"
      fs.writeFileSync(
        shaStain,
        `void nish_sha256_stain(void);\n${shaSource.replace(shaAvx2Call, "    (void)nish_sha256_block_avx2;\n    nish_sha256_stain();\n")}`
      )
      const shaStained = (level, march, bytes) =>
        shaDeadStack(shaStain, level, march, "stained", [`-DSTAIN=${bytes}`]).find(
          ([ran]) => ran === "avx2"
        )?.[1] ?? ""
      for (const level of ["-Oz", "-O2", "-O3"]) {
        for (const march of shaMarches) {
          const name = `${level.slice(1)}-${march === "" ? "base" : march}`
          for (const [body, said] of shaDeadStack(shaFile, level, march, name)) {
            check(
              `simd: sha256's ${body} body leaves nothing of its state or block on the stack at ${level}${march === "" ? "" : ` for ${march}`}`,
              said === `sha256-dead-stack: path ${body} block 0`,
              said
            )
          }
          if (cpuHasShaAvx2) {
            const left = shaStained(level, march, shaBurnBytes)
            check(
              `simd: sha256's burn reaches every one of the ${shaBurnBytes} bytes below the AVX2 body's return address at ${level}${march === "" ? "" : ` for ${march}`}`,
              left === `sha256-dead-stack: path avx2 0 of ${shaBurnBytes} stained bytes left`,
              left
            )
          }
        }
      }
      // The controls: a copy that parks one message vector in memory, and one that does not
      // overwrite the AVX2 body's spills. Each has to be seen, or a 0 above proves nothing.
      if (cpuHasShaAvx2) {
        const past = shaStained("-O2", "", shaBurnBytes + 64)
        check(
          "simd: the sha256 stain check sees bytes the burn does not reach",
          / [1-9]\d* of \d+ stained bytes left$/.test(past),
          past
        )
      }
      const turn = "    w0 = w1, w1 = w2, w2 = w3, w3 = next;"
      const burn = "    nish_sha256_burn();\n"
      const shaControls = [
        [
          "sha",
          "parks a message vector",
          turn,
          `    volatile __typeof__(w0) park = w0;\n    (void)park;\n${turn}`,
        ],
        ["avx2", "keeps its spills", burn, "    (void)nish_sha256_burn;\n"],
      ]
      for (const [body, what, from, to] of shaControls.filter(([needs]) => shaPaths.includes(needs))) {
        const twin = path.join(simdDir, `runtime-sha256-${body}-control.c`)
        fs.writeFileSync(twin, shaSource.replaceAll(from, to))
        const said = shaDeadStack(twin, "-Oz", "", `${body}-control`).find(([ran]) => ran === body)?.[1] ?? ""
        check(
          `simd: sha256-dead-stack reports a ${body} body that ${what}`,
          shaSource.includes(from) && new RegExp(`path ${body} block [1-9]`).test(said),
          said
        )
      }
      // `nish_sha256_burn` covers the AVX2 body's frame only while that frame is smaller than
      // its area: the pushes, the return address, what `sub` takes and what the red zone holds.
      for (const level of ["-Oz", "-O2", "-O3"]) {
        for (const target of [CT_TARGETS[0], ctAtLevel("x86-64-v3"), ctAtLevel("x86-64-v4")]) {
          const cc = spawnSync(
            "clang",
            [
              level,
              "-S",
              "-ffreestanding",
              `--target=${target.triple}`,
              ...(target.flags ?? []),
              "-I",
              path.join(root, "runtime"),
              shaFile,
              "-o",
              "-",
            ],
            { encoding: "utf8", maxBuffer: 1 << 26 }
          )
          const body = functionBody(String(cc.stdout).split("\n"), "nish_sha256_block_avx2", target)
          const listing = (body ?? []).join("\n")
          const pushed = 8 * (listing.match(/\bpush[q]?\b/g) ?? []).length
          const taken = Number(listing.match(/\bsubq?\s+\$(\d+), %rsp/)?.[1] ?? 0)
          const below = Math.max(0, ...[...listing.matchAll(/-(\d+)\(%rsp\)/g)].map((m) => Number(m[1])))
          const frame = 8 + pushed + taken + below
          check(
            `simd: nish_sha256_burn is at least twice the AVX2 body's frame at ${level} for ${ctTargetName(target)}`,
            pushed > 0 && shaBurnBytes >= 2 * frame,
            `the frame is ${frame} bytes and the area ${shaBurnBytes}`
          )
        }
      }
      // `nish_sha256_forget` clears the registers after either body. Read from the listings, so
      // that a target this machine cannot run is held too.
      const shaNumbers = (from, to) => Array.from({ length: to - from }, (_, i) => from + i)
      const shaKept = path.join(simdDir, "runtime-sha256-no-forget.c")
      fs.writeFileSync(shaKept, shaSource.replaceAll(/^ +nish_sha256_forget\(\);\n/gm, ""))
      for (const target of [...CT_TARGETS, ctAtLevel("x86-64-v3"), ctAtLevel("x86-64-v4")]) {
        const clears =
          target.name === "aarch64"
            ? [...shaNumbers(0, 8), ...shaNumbers(16, 32)].map((n) => `movi v${n}.16b, #0`)
            : [
                ...shaNumbers(0, 16).map((n) => `pxor %xmm${n}, %xmm${n}`),
                ...["eax", "ecx", "edx", "esi", "edi", "r8d", "r9d", "r10d", "r11d"].map(
                  (r) => `xorl %${r}, %${r}`
                ),
              ]
        /** Whether nothing follows the last use of a vector register, or the burn, but the clear. */
        const cleared = (file, level) => {
          const cc = spawnSync(
            "clang",
            [
              level,
              "-S",
              "-ffreestanding",
              `--target=${target.triple}`,
              ...(target.flags ?? []),
              "-I",
              path.join(root, "runtime"),
              file,
              "-o",
              "-",
            ],
            { encoding: "utf8", maxBuffer: 1 << 26 }
          )
          const body = (
            functionBody(String(cc.stdout).split("\n"), "nish_sha256_compress", target) ?? []
          ).map((line) => line.replace(/\s+/g, " "))
          const clearsAt = (at) => clears.every((line, i) => body[at + i] === line)
          const starts = body.flatMap((_, at) => (clearsAt(at) ? [at] : []))
          const inClear = (at) => starts.some((start) => at >= start && at < start + clears.length)
          const last = body.findLastIndex((line, at) => !inClear(at) && /%[xyz]mm\d|\b[qv]\d/.test(line))
          const burns = body.flatMap((line, at) => (/^callq? nish_sha256_burn$/.test(line) ? [at] : []))
          return {
            ok: last >= 0 && [last, ...burns].every((at) => clearsAt(at + 1)),
            why: `${cc.stderr}after the last vector register: ${body.slice(last + 1, last + 4).join("; ")}`,
          }
        }
        for (const level of ["-Oz", "-O2", "-O3"]) {
          const real = cleared(shaFile, level)
          const kept = cleared(shaKept, level)
          check(
            `simd: sha256's kernel returns with its registers cleared at ${level} for ${ctTargetName(target)}, where a twin without the clear is refused`,
            real.ok && !kept.ok,
            `${real.why}; the twin: ${kept.why}`
          )
        }
      }

      // WP38 S10: runtime/runtime-chacha20.c runs ChaCha20's keystream eight blocks at
      // once on AVX2, or four on NEON, in place of std/crypto/chacha20poly1305.ts's
      // `chacha20XorInto`. tests/simd/chacha20.c includes the file and holds the kernel to
      // RFC 8439's block function -- §2.4.2's vector, every length 1..4,096 and some up
      // to 64 KiB at offsets 0..17 in place and apart, every length to 1,024 with the counter
      // about to wrap, 20,000 fuzzed calls and the guard's
      // every edge -- and checks `nish_chacha20_hw` under each `NISH_CHACHA20`. Where
      // /proc/cpuinfo says the x86-64 CPU has AVX2, the line must name the path.
      const chachaSaid = agree(
        `chacha20 native ${process.arch}`,
        [],
        path.join(simdDir, "chacha20"),
        native,
        "tests/simd/chacha20.c"
      )
      if (process.arch === "x64" && cpuFeatures.has("avx2")) {
        check(
          "simd: chacha20 ran the avx2 path, which /proc/cpuinfo says this CPU has",
          /cases agree across avx2;/.test(chachaSaid),
          chachaSaid
        )
      } else {
        skip(
          `simd: chacha20: /proc/cpuinfo names no AVX2 for ${process.platform}-${process.arch}, so no x86-64 kernel path is required to run`
        )
      }

      // The stack below the kernel's frame holds nothing of the key once it has returned.
      // `nish_chacha20_blocks` spills state words wherever the register allocator puts them,
      // so `nish_chacha20_burn` zeroes an area below the same stack pointer, the smaller
      // NISH_CHACHA20_TAIL_BURN when only `nish_chacha20_tail` ran (under 256 bytes), and
      // `nish_chacha20_forget` clears the registers. tests/simd/chacha20-dead-stack.c calls
      // the linked kernel with two keys and compares the dead stack, at every level a profile
      // ships and every CPU level `--cpu` takes, with `-march=haswell`, `znver3` and
      // `x86-64-v4` besides.
      const chachaSource = fs.readFileSync(path.join(root, "runtime", "runtime-chacha20.c"), "utf8")
      const chachaBurn = Number(chachaSource.match(/^#define NISH_CHACHA20_BURN (\d+)$/m)?.[1] ?? 0)
      const chachaTailBurn = Number(chachaSource.match(/^#define NISH_CHACHA20_TAIL_BURN (\d+)$/m)?.[1] ?? 0)
      const chachaLevels = ["-Oz", "-O2", "-O3"]
      /** A copy of the kernel with `from` replaced by `to`, or null when the source has no `from`. */
      const chachaTwin = (name, from, to, head = "") => {
        if (!chachaSource.includes(from)) {
          return null
        }
        const file = path.join(simdDir, `chacha20-${name}.c`)
        fs.writeFileSync(file, head + chachaSource.replace(from, to))
        return file
      }
      const chachaBurnCall =
        "  nish_chacha20_burn(wide > 0 ? NISH_CHACHA20_BURN : NISH_CHACHA20_TAIL_BURN);\n"
      const noBurn = chachaTwin("no-burn", chachaBurnCall, "  (void)nish_chacha20_burn;\n")
      const noForget = chachaTwin("no-forget", "  nish_chacha20_forget();\n", "")
      const smallBurn = chachaTwin(
        "small-burn",
        `NISH_CHACHA20_BURN ${chachaBurn}\n`,
        "NISH_CHACHA20_BURN 512\n"
      )
      const smallTailBurn = chachaTwin(
        "small-tail-burn",
        `NISH_CHACHA20_TAIL_BURN ${chachaTailBurn}\n`,
        "NISH_CHACHA20_TAIL_BURN 64\n"
      )
      const stained = chachaTwin(
        "stained",
        `  if (wide > 0) nish_chacha20_blocks(words, from, to, wide);
  if (rest > 0) nish_chacha20_tail(words, from + wide, to + wide, rest);
`,
        `  (void)nish_chacha20_blocks, (void)nish_chacha20_tail, (void)words, (void)rest;
  nish_chacha20_stain();
`,
        "void nish_chacha20_stain(void);\n"
      )
      /** What the dead-stack program prints when it is linked with `kernel`. */
      const chachaDead = (kernel, level, march, extra = []) => {
        if (kernel === null) {
          return "the twin's line is not in the source"
        }
        const exe = path.join(simdDir, "chacha20-dead")
        const cc = build(
          [
            level,
            "-flto",
            "-fuse-ld=lld",
            "-I",
            path.join(root, "runtime"),
            kernel,
            ...(march === "" ? [] : [`-march=${march}`]),
            ...extra,
          ],
          exe,
          "tests/simd/chacha20-dead-stack.c"
        )
        return cc.status === 0
          ? String(spawnSync(exe, [], { encoding: "utf8" }).stdout ?? "").trim()
          : cc.stderr
      }
      const chachaKernel = path.join(root, "runtime", "runtime-chacha20.c")
      const chachaHasV3 = ["avx2", "fma", "f16c", "movbe", "abm", "bmi1", "bmi2"].every((name) =>
        cpuFeatures.has(name)
      )
      const chachaMarches = [
        "",
        ...(chachaHasV3 ? ["x86-64-v3", "haswell"] : []),
        ...(chachaHasV3 && ["sha_ni", "vaes", "vpclmulqdq"].every((name) => cpuFeatures.has(name))
          ? ["znver3"]
          : []),
        ...(chachaHasV3 &&
        ["avx512f", "avx512bw", "avx512cd", "avx512dq", "avx512vl"].every((name) => cpuFeatures.has(name))
          ? ["x86-64-v4"]
          : []),
      ]
      if (/cases agree across (avx2|neon);/.test(chachaSaid)) {
        for (const march of chachaMarches) {
          for (const level of chachaLevels) {
            const at = `at ${level}${march === "" ? "" : ` for ${march}`}`
            const dead = chachaDead(chachaKernel, level, march)
            check(
              `simd: chacha20's kernel leaves nothing of the key or keystream in the dead stack ${at}`,
              /^chacha20 dead stack:( \d+:0){14} differing bytes$/.test(dead),
              dead
            )
            // A call of 256 bytes takes the kernel's burn and one of 63 the tail's. The stain
            // is also the control for the line above at this level and CPU: 64 bytes more of it
            // than the burn reaches must be seen.
            for (const [length, area] of [
              [256, chachaBurn],
              [63, chachaTailBurn],
            ]) {
              const stain = (bytes) =>
                chachaDead(stained, level, march, [`-DSTAIN=${bytes}`, `-DSTAIN_LENGTH=${length}`])
              const left = stain(area)
              check(
                `simd: chacha20's burn after ${length} bytes reaches every one of the ${area} bytes below the kernel's return address ${at}`,
                left === `chacha20 dead stack: 0 of ${area} stained bytes left`,
                left
              )
              const past = stain(area + 64)
              check(
                `simd: the stain check after ${length} bytes sees bytes the burn does not reach ${at}`,
                /: [1-9]\d* of \d+ stained bytes left$/.test(past),
                past
              )
            }
          }
        }
        // Only x86-64's baseline is known to spill at every level: a v4 build has registers enough.
        for (const level of process.arch === "x64" ? chachaLevels : []) {
          const dead = chachaDead(noBurn, level, "")
          check(
            `simd: the dead-stack check sees the key words a kernel without the burn leaves at ${level}`,
            / \d+:[1-9]\d*.* differing bytes$/.test(dead),
            dead
          )
        }
      } else {
        skip("simd: chacha20: this CPU runs no kernel path, so there is no dead stack to read")
      }
      // The burn is a measured bound, not one C promises: these listings are what holds it
      // for the clang that runs them, on targets this machine cannot execute as well.
      for (const target of [
        ...CT_TARGETS,
        ...["x86-64-v3", "x86-64-v4", "haswell", "znver3"].map((march) => ctAtLevel(march)),
      ]) {
        const arm = target.name === "aarch64"
        /** What `kernel` uses of the stack, whether the `define` its burn is given is larger, and whether the registers are clear at the return. */
        const layout = (file, level, kernel = "nish_chacha20_blocks", define = "NISH_CHACHA20_BURN") => {
          const cc = spawnSync(
            "clang",
            [
              level,
              "-S",
              "-ffreestanding",
              `--target=${target.triple}`,
              ...(target.flags ?? []),
              "-I",
              path.join(root, "runtime"),
              file ?? "no-such-twin.c",
              "-o",
              "-",
            ],
            { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
          )
          const lines = String(cc.stdout).split("\n")
          const body = (name) => functionBody(lines, name, target) ?? []
          const sum = (list, pattern) =>
            list.reduce((total, line) => {
              const [, n = 0, shift = 0] = line.match(pattern) ?? []
              return total + Number(n) * 2 ** Number(shift)
            }, 0)
          const blocks = body(kernel)
          const calls = blocks.filter((line) => /^(callq?|blr?)\b/.test(line)).length
          const armFrame = /^(?:sub\s+sp, sp, #|st[rp]\s.*\[sp, #-)(\d+)(?:, lsl #(\d+))?/
          // A frame sized at run time is one the listing cannot answer for.
          const unsized = blocks.filter((line) => /^sub\s+sp, sp, [xw]|^subq\s+%\w+, %rsp/.test(line)).length
          const pushes = blocks.filter((line) => /^pushq?\b/.test(line)).length
          const below = Math.max(0, ...blocks.map((line) => Number(line.match(/-(\d+)\(%rsp\)/)?.[1] ?? 0)))
          // An aligned x86-64 frame loses up to 31 bytes to the alignment.
          const frame = arm
            ? sum(blocks, armFrame)
            : 8 * pushes + sum(blocks, /^subq\s+\$(\d+), %rsp/) + below + 31
          const xor = body("nish_chacha20_xor")
          // The burn takes its size in a register: the source's number, which the listing of
          // the function that calls it must load.
          const source = file === null ? "" : fs.readFileSync(file, "utf8")
          const area = Number(source.match(new RegExp(`^#define ${define} (\\d+)$`, "m"))?.[1] ?? 0)
          const loads = xor.some((line) => new RegExp(`[$#]${area}\\b|#${area / 4096}, lsl #12`).test(line))
          const after = xor.slice(
            xor.findLastIndex((line) => /^(callq?|bl)\s+nish_chacha20_burn$/.test(line)) + 1
          )
          const numbers = (from, to) => Array.from({ length: to - from }, (_, i) => from + i)
          const clears = arm
            ? [
                ...[...numbers(0, 8), ...numbers(16, 32)].map((n) => `movi v${n}.16b, #0`),
                ...numbers(0, 18).map((n) => `mov x${n}, xzr`),
              ]
            : [
                "vzeroall",
                ...["eax", "ecx", "edx", "esi", "edi", "r8d", "r9d", "r10d", "r11d"].map(
                  (r) => `xorl %${r}, %${r}`
                ),
                ...(target.level === "x86-64-v4"
                  ? numbers(16, 32).map((n) => `vpxord %zmm${n}, %zmm${n}, %zmm${n}`)
                  : []),
              ]
          const said = after.slice(0, clears.length).map((line) => line.replace(/\s+/g, " "))
          const clear =
            after.length < xor.length &&
            clears.every((line, i) => said[i] === line) &&
            !after.slice(clears.length).some((line) => /[xyz]mm\d|\b[qv]\d/.test(line))
          return {
            fits:
              cc.status === 0 &&
              blocks.length > 0 &&
              calls + unsized === 0 &&
              frame > 31 &&
              loads &&
              area > frame,
            clear,
            why: `${cc.stderr}${kernel} uses ${frame} bytes and ${calls} calls, the burn zeroes ${area}${loads ? "" : ", which the listing does not load"}; after it: ${said.slice(0, 4).join("; ")}`,
          }
        }
        for (const level of chachaLevels) {
          const where = `${level} for ${ctTargetName(target)}`
          const real = layout(chachaKernel, level)
          const small = layout(smallBurn, level)
          const kept = layout(noForget, level)
          check(
            `simd: chacha20's burn is larger than the kernel's frame at ${where}, where a twin with 512 bytes is refused`,
            real.fits && !small.fits && smallBurn !== null,
            `${real.why}; the twin: ${small.why}`
          )
          const tail = (file) => layout(file, level, "nish_chacha20_tail", "NISH_CHACHA20_TAIL_BURN")
          const short = tail(chachaKernel)
          const shortSmall = tail(smallTailBurn)
          check(
            `simd: chacha20's burn after a short buffer is larger than the one-block loop's frame at ${where}, where a twin with 64 bytes is refused`,
            short.fits && !shortSmall.fits && smallTailBurn !== null,
            `${short.why}; the twin: ${shortSmall.why}`
          )
          check(
            `simd: chacha20's kernel returns with its registers cleared at ${where}, where a twin without the clear is refused`,
            real.clear && !kept.clear && noForget !== null,
            `${real.why}; the twin: ${kept.why}`
          )
        }
      }

      // WP38 §3.1: runtime/runtime-checksum.c runs CRC-32 on PCLMULQDQ folding, or on the
      // ARMv8 CRC32 instructions, and
      // Crc32.update takes that path or std/compress/checksum.ts's tables. tests/simd/crc32.c
      // includes the file, computes its fold constants again from the polynomial, and
      // holds every path this machine has to a bit-at-a-time reference: the check value,
      // the empty input, every length 0..4,096 at offsets 0..15, inputs of 1 to 16 MiB and
      // streamed pieces of 1..16, 63..65 and 127..129 bytes, every length 0..256 ending
      // at a no-access page so an over-read faults; then `nish_crc32_hw` under
      // each `NISH_CRC32`. As for AES, the line must name the path /proc/cpuinfo says the
      // CPU has.
      const crcSaid = agree(
        `crc32 native ${process.arch}`,
        [],
        path.join(simdDir, "crc32"),
        native,
        "tests/simd/crc32.c"
      )
      let crcPath = null
      if (process.arch === "x64" && features.has("pclmulqdq") && features.has("sse4_1")) {
        crcPath = "pclmul;"
      } else if (process.arch === "arm64" && features.has("crc32")) {
        crcPath = "armv8-crc32;"
      }
      if (crcPath === null) {
        skip(
          `simd: crc32: /proc/cpuinfo names no carry-less multiply or CRC32 instructions for ${process.platform}-${process.arch}, so no kernel path is required to run`
        )
      } else {
        check(
          `simd: crc32 ran the ${crcPath.replace(/[;(]$/, "").trim()} path, which /proc/cpuinfo says this CPU has`,
          crcSaid.includes(`cases agree across ${crcPath}`),
          crcSaid
        )
      }

      // WP38 S8: the same unit runs Adler-32 on SSSE3 or NEON, and adler32Update takes
      // that path or std/compress/checksum.ts's loop. tests/simd/adler32.c includes the
      // file and holds every path this machine has to that loop, itself held to RFC 1950:
      // the check value, the empty input, every length 0..4,096 at offsets 0..15 from
      // starts most of them unreduced, the lengths either side of a kernel stretch and of
      // NMAX over random and all-0xff bytes, inputs of 1 to 16 MiB, streamed pieces and
      // one split, every length 0..256 against a no-access page; then `nish_adler32_hw`
      // under each `NISH_ADLER32`. The line must name the path /proc/cpuinfo says the CPU has.
      const adlerSaid = agree(
        `adler32 native ${process.arch}`,
        [],
        path.join(simdDir, "adler32"),
        native,
        "tests/simd/adler32.c"
      )
      let adlerPath = null
      if (process.arch === "x64" && features.has("ssse3")) {
        adlerPath = "ssse3;"
      } else if (process.arch === "arm64") {
        adlerPath = "neon;"
      }
      if (adlerPath === null) {
        skip(
          `simd: adler32: /proc/cpuinfo names no SSSE3 for ${process.platform}-${process.arch}, so no kernel path is required to run`
        )
      } else {
        check(
          `simd: adler32 ran the ${adlerPath.replace(";", "")} path, which /proc/cpuinfo says this CPU has`,
          adlerSaid.includes(`cases agree across ${adlerPath}`),
          adlerSaid
        )
      }

      if (WASI_SYSROOT && has("wasm-ld")) {
        for (const [label, flags, source, name] of [
          ["wasm32-wasi, the scalar base path", [], driver, "index-of-any"],
          ["wasm32-wasi -msimd128", ["-msimd128"], driver, "index-of-any"],
          ["byte-runs wasm32-wasi, the scalar base path", [], runs, "byte-runs"],
          ["byte-runs wasm32-wasi -msimd128", ["-msimd128"], runs, "byte-runs"],
          ["regex-scan wasm32-wasi, the scalar base path", [], scanDriver, "regex-scan"],
          ["regex-scan wasm32-wasi -msimd128", ["-msimd128"], scanDriver, "regex-scan"],
          ["crc32 wasm32-wasi, no kernel", [], "tests/simd/crc32.c", "crc32"],
          ["adler32 wasm32-wasi, no kernel", [], "tests/simd/adler32.c", "adler32"],
        ]) {
          agree(
            label,
            ["--target=wasm32-wasi", `--sysroot=${WASI_SYSROOT}`, ...flags],
            path.join(simdDir, `${name}${flags.join("")}.wasm`),
            (wasm) =>
              spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              }),
            source
          )
        }
      } else {
        skip("simd: no WASI sysroot (set WASI_SYSROOT): the wasm32 scalar and simd128 paths are not run")
      }

      // The NEON path, on a host that is not AArch64: a static cross link, run directly,
      // which works where binfmt_misc hands an AArch64 binary to qemu-user. Whether a
      // cross libc is installed is asked of a program with nothing in it, so that a
      // host without one is a skip and a driver that does not compile is a failure.
      if (process.arch !== "arm64") {
        const a64 = path.join(simdDir, "index-of-any.aarch64")
        const cross = ["--target=aarch64-linux-gnu", "-static", "-fuse-ld=lld"]
        const empty = path.join(simdDir, "empty.c")
        fs.writeFileSync(empty, "int main(void) { return 0; }\n")
        const libc = spawnSync("clang", [...cross, empty, "-o", path.join(simdDir, "empty.aarch64")], {
          cwd: root,
          encoding: "utf8",
        })
        if (libc.status !== 0) {
          // The probe needs clang's AArch64 backend, ld.lld and an AArch64 libc, so the
          // reason is the linker's own first line rather than a guess at which is missing.
          const why = String(libc.stderr).trim().split("\n")[0] || `clang exited ${libc.status}`
          skip(
            `simd: an empty program does not link statically for aarch64-linux-gnu here (${why}): the NEON path is not run`
          )
        } else {
          // The NEON path of the byte search, the ARMv8 AES and PMULL path of
          // runtime-aes.c, the ARMv8 SHA-256 path of runtime-sha256.c and the NEON path
          // of runtime-chacha20.c. qemu-user takes
          // its CPU from QEMU_CPU, and `max` has AES, PMULL and SHA2, so those drivers'
          // lines must name their paths: a soft-only run that
          // agreed would otherwise pass as the hardware one.
          for (const [label, source, out, what, wantLine] of [
            ["aarch64 through binfmt, the NEON path", driver, a64, "the NEON path", null],
            [
              "byte-runs aarch64 through binfmt, the NEON path",
              runs,
              path.join(simdDir, "byte-runs.aarch64"),
              "the NEON path of the byte-class runs",
              /cases agree across scalar base;/,
            ],
            [
              "regex-scan aarch64 through binfmt, the NEON path",
              scanDriver,
              path.join(simdDir, "regex-scan.aarch64"),
              "the NEON path of regex-scan",
              null,
            ],
            [
              "aes-gcm aarch64 through binfmt (QEMU_CPU=max), the ARMv8 AES and PMULL path",
              "tests/simd/aes-gcm.c",
              path.join(simdDir, "aes-gcm.aarch64"),
              "the ARMv8 AES path",
              /cases agree across armv8-aes-pmull;/,
            ],
            [
              "sha256 aarch64 through binfmt (QEMU_CPU=max), the ARMv8 SHA-256 path",
              "tests/simd/sha256.c",
              path.join(simdDir, "sha256.aarch64"),
              "the ARMv8 SHA-256 path",
              /cases agree across armv8-sha2;/,
            ],
            [
              "chacha20 aarch64 through binfmt, the NEON path",
              "tests/simd/chacha20.c",
              path.join(simdDir, "chacha20.aarch64"),
              "the NEON path of ChaCha20",
              /cases agree across neon;/,
            ],
            [
              "crc32 aarch64 through binfmt (QEMU_CPU=max), the ARMv8 CRC32 path",
              "tests/simd/crc32.c",
              path.join(simdDir, "crc32.aarch64"),
              "the ARMv8 CRC32 path",
              /cases agree across armv8-crc32;/,
            ],
            [
              "adler32 aarch64 through binfmt, the NEON path",
              "tests/simd/adler32.c",
              path.join(simdDir, "adler32.aarch64"),
              "the NEON path of Adler-32",
              /cases agree across neon;/,
            ],
          ]) {
            const linked = build(cross, out, source)
            const r =
              linked.status === 0
                ? spawnSync(out, [], { encoding: "utf8", env: { ...process.env, QEMU_CPU: "max" } })
                : null
            // A binary the kernel cannot execute is not an error to spawnSync: it hands the
            // file to /bin/sh, which fails on it. So the driver ran when it printed its own
            // line (a summary or a FAIL) or died of a signal, and not otherwise.
            const ran =
              r !== null &&
              (r.signal !== null ||
                /^(index-of-any:|byte-runs:|regex-scan:|aes-gcm:|sha256:|chacha20:|crc32:|adler32:|FAIL )/m.test(
                  String(r.stdout)
                ))
            if (linked.status !== 0 || ran) {
              const said = judge(label, linked, r)
              if (wantLine !== null) {
                check(
                  `simd: ${label} names ${wantLine.source.split("across ")[1].replace(";", "")} as the paths it ran`,
                  wantLine.test(said),
                  said
                )
              }
            } else {
              skip(
                `simd: this host cannot run an AArch64 binary (no binfmt_misc entry for qemu-user): ${what} is not run`
              )
            }
          }
        }
      }

      // Section GC: a program that never calls the kernel links none of the unit, and a
      // program that does keeps it. Both go through scripts/build.sh's speed and size
      // profiles, and the linker's map of the output says what survived, so LTO is part
      // of the answer. libgcc's CPU probe (`cpuinfo.o`, `__cpu_model`) is in the list
      // because it is the way this would fail quietly: once a link names it, its
      // constructor runs at every start-up, which is why the unit asks `cpuid` itself
      // (runtime/runtime-simd.c, `nish_cpu_has_avx2`).
      //
      // runtime-aes.c is held to the same. scripts/build.sh pairs it with runtime.c, so
      // hello's own link above already carries it and keeps none of it; and hello linked
      // that way is the same binary, byte for byte, as hello linked against a copy of the
      // runtime with no runtime-aes.c beside it, which build.sh then has nothing to pair.
      // Its control, which calls the kernels, runs them where the CPU has them.
      if (process.platform !== "linux") {
        skip(`simd section GC: read from an ELF link map, and this host is ${process.platform}`)
      } else {
        const helloLl = path.join(simdDir, "hello.ll")
        const compiled = spawnNish(["examples/hello.ts", "-o", helloLl], { cwd: root, encoding: "utf8" })
        /** Links `inputs` and the runtime through build.sh; the kernels' symbols the map keeps, and the binary. */
        const kept = (inputs, out, profile, runtimeC = "runtime/runtime.c") => {
          const map = `${out}.map`
          // build.sh hands an argument it does not know to clang with the inputs.
          const b = spawnSync(
            "bash",
            ["scripts/build.sh", ...inputs, runtimeC, `-Wl,-Map=${map}`, "-o", out, "--profile", profile],
            { cwd: root, encoding: "utf8" }
          )
          if (b.status !== 0) {
            return { ok: false, names: [], bytes: null, why: b.stderr }
          }
          const names = fs
            .readFileSync(map, "utf8")
            .split("\n")
            .map((line) => line.trim().split(/\s+/).pop())
            .filter((name) =>
              /^(nish_any\w*|nish_str_index_of_any|nish_run\w*|nish_bytes_\w*|nish_scan\w*|nish_regex_scan|nish_cpu_has_avx2|nish_aes\w*|nish_sha256\w*|nish_chacha20\w*|nish_crc32\w*|nish_adler32\w*|__cpu_model|__cpu_indicator_init)$/.test(
                name
              )
            )
          return { ok: true, names, bytes: fs.readFileSync(out), why: "" }
        }
        const aesControl = wantPath === null ? null : "nish_aes_hw: 1\n69c4e0d86a7b0430d8cdb78070b4c55a\n"
        const crcControl = crcPath === null ? null : "nish_crc32_hw: 1\ncbf43926\n"
        const adlerControl = adlerPath === null ? null : "nish_adler32_hw: 1\n091e01de\n"
        /** The runtime as it was before build.sh paired `unit`: every file but that one. */
        const runtimeWithout = (unit) => {
          const dir = path.join(simdDir, `runtime-without-${unit.replace(/^runtime-|\.c$/g, "")}`)
          fs.rmSync(dir, { recursive: true, force: true })
          fs.mkdirSync(dir, { recursive: true })
          for (const file of fs.readdirSync(path.join(root, "runtime"))) {
            if (/\.(c|h)$/.test(file) && file !== unit) {
              fs.copyFileSync(path.join(root, "runtime", file), path.join(dir, file))
            }
          }
          return dir
        }
        const noAesDir = runtimeWithout("runtime-aes.c")
        const shaControl =
          wantSha === null
            ? null
            : "nish_sha256_hw: 1\nba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad\n"
        const noShaDir = runtimeWithout("runtime-sha256.c")
        const noCrcDir = runtimeWithout("runtime-checksum.c")
        const chachaControl =
          process.arch === "x64" && cpuFeatures.has("avx2")
            ? "nish_chacha20_hw: 1\n10f1e7e4d13b5915500fdd1fa32071c4 5\n"
            : null
        const noChachaDir = runtimeWithout("runtime-chacha20.c")
        for (const profile of ["speed", "size"]) {
          const quiet =
            compiled.status === 0
              ? kept([helloLl], path.join(simdDir, `hello.${profile}`), profile)
              : { ok: false, names: [], bytes: null, why: compiled.stderr }
          const ctrlExe = path.join(simdDir, `calls-kernel.${profile}`)
          const ctrl = kept(["tests/simd/calls-kernel.c"], ctrlExe, profile)
          const ran = ctrl.ok ? spawnSync(ctrlExe, [], { encoding: "utf8" }) : null
          const paths = [
            "nish_any_scalar",
            "nish_any_base",
            "nish_any_resolve",
            "nish_run_scalar",
            "nish_run_base",
            "nish_run_resolve",
          ]
          if (process.arch === "x64") {
            paths.push("nish_any_avx2", "nish_run_avx2")
          }
          check(
            `simd: --profile ${profile} drops all of runtime-simd.c from hello, and keeps every path in a program that calls it`,
            quiet.ok &&
              quiet.names.length === 0 &&
              ctrl.ok &&
              paths.every((f) => ctrl.names.includes(f)) &&
              !ctrl.names.includes("__cpu_model") &&
              ran !== null &&
              String(ran.stdout) === "2\n4\n",
            `hello keeps: ${quiet.names.join(" ") || "(none)"} ${quiet.why}\n` +
              `the control keeps: ${ctrl.names.join(" ")} ${ctrl.why}\nthe control printed: ${ran ? ran.stdout : "(not run)"}`
          )

          const withoutAes =
            compiled.status === 0
              ? kept(
                  [helloLl],
                  path.join(simdDir, `hello-no-aes.${profile}`),
                  profile,
                  path.join(noAesDir, "runtime.c")
                )
              : { ok: false, names: [], bytes: null, why: compiled.stderr }
          const aesExe = path.join(simdDir, `calls-aes.${profile}`)
          const aesCtrl = kept(["tests/simd/calls-aes.c"], aesExe, profile)
          const aesRan = aesCtrl.ok ? spawnSync(aesExe, [], { encoding: "utf8" }) : null
          const printed = aesRan === null ? "" : String(aesRan.stdout)
          check(
            `simd: --profile ${profile} links hello with runtime-aes.c to the same bytes as without it, and a program that calls the kernels runs them`,
            withoutAes.ok &&
              quiet.ok &&
              quiet.names.length === 0 &&
              withoutAes.bytes.equals(quiet.bytes) &&
              aesCtrl.ok &&
              !aesCtrl.names.includes("__cpu_model") &&
              aesRan.status === 0 &&
              (aesControl === null ? /^nish_aes_hw: [01]\n/.test(printed) : printed === aesControl),
            `hello with runtime-aes.c: ${quiet.bytes?.length ?? "(not linked)"} bytes, keeps ${quiet.names.join(" ") || "(none)"} ${quiet.why}\n` +
              `hello without: ${withoutAes.bytes?.length ?? "(not linked)"} bytes ${withoutAes.why}\n` +
              `the control keeps: ${aesCtrl.names.join(" ") || "(none)"} ${aesCtrl.why}\nthe control printed: ${printed || "(not run)"}`
          )

          const withoutSha =
            compiled.status === 0
              ? kept(
                  [helloLl],
                  path.join(simdDir, `hello-no-sha256.${profile}`),
                  profile,
                  path.join(noShaDir, "runtime.c")
                )
              : { ok: false, names: [], bytes: null, why: compiled.stderr }
          const shaExe = path.join(simdDir, `sha256-calls.${profile}`)
          const shaCtrl = kept(["tests/simd/sha256-calls.c"], shaExe, profile)
          const shaRan = shaCtrl.ok ? spawnSync(shaExe, [], { encoding: "utf8" }) : null
          const shaPrinted = shaRan === null ? "" : String(shaRan.stdout)
          check(
            `simd: --profile ${profile} links hello with runtime-sha256.c to the same bytes as without it, and a program that calls the kernel runs it`,
            withoutSha.ok &&
              quiet.ok &&
              withoutSha.bytes.equals(quiet.bytes) &&
              shaCtrl.ok &&
              shaCtrl.names.includes("nish_sha256_compress") &&
              !shaCtrl.names.includes("__cpu_model") &&
              shaRan.status === 0 &&
              (shaControl === null ? /^nish_sha256_hw: [01]\n/.test(shaPrinted) : shaPrinted === shaControl),
            `hello with runtime-sha256.c: ${quiet.bytes?.length ?? "(not linked)"} bytes ${quiet.why}\n` +
              `hello without: ${withoutSha.bytes?.length ?? "(not linked)"} bytes ${withoutSha.why}\n` +
              `the control keeps: ${shaCtrl.names.join(" ") || "(none)"} ${shaCtrl.why}\nthe control printed: ${shaPrinted || "(not run)"}`
          )

          // runtime-checksum.c, the same way: hello is the same bytes without it, and its
          // control keeps the kernel and gives the check value where the CPU runs it.
          const withoutCrc =
            compiled.status === 0
              ? kept(
                  [helloLl],
                  path.join(simdDir, `hello-no-crc32.${profile}`),
                  profile,
                  path.join(noCrcDir, "runtime.c")
                )
              : { ok: false, names: [], bytes: null, why: compiled.stderr }
          const crcExe = path.join(simdDir, `calls-crc32.${profile}`)
          const crcCtrl = kept(["tests/simd/calls-crc32.c"], crcExe, profile)
          const crcRan = crcCtrl.ok ? spawnSync(crcExe, [], { encoding: "utf8" }) : null
          const crcPrinted = crcRan === null ? "" : String(crcRan.stdout)
          check(
            `simd: --profile ${profile} links hello with runtime-checksum.c to the same bytes as without it, and a program that calls the kernel runs it`,
            withoutCrc.ok &&
              quiet.ok &&
              withoutCrc.bytes.equals(quiet.bytes) &&
              crcCtrl.ok &&
              crcCtrl.names.some((name) => name.startsWith("nish_crc32_")) &&
              !crcCtrl.names.includes("__cpu_model") &&
              crcRan.status === 0 &&
              (crcControl === null ? /^nish_crc32_hw: [01]\n/.test(crcPrinted) : crcPrinted === crcControl),
            `hello with runtime-checksum.c: ${quiet.bytes?.length ?? "(not linked)"} bytes ${quiet.why}\n` +
              `hello without: ${withoutCrc.bytes?.length ?? "(not linked)"} bytes ${withoutCrc.why}\n` +
              `the control keeps: ${crcCtrl.names.join(" ") || "(none)"} ${crcCtrl.why}\nthe control printed: ${crcPrinted || "(not run)"}`
          )

          // Its Adler-32 half: hello is the same link as above, and this control keeps
          // that half's kernel and gives Adler-32's check value where the CPU runs it.
          const adlerExe = path.join(simdDir, `calls-adler32.${profile}`)
          const adlerCtrl = kept(["tests/simd/calls-adler32.c"], adlerExe, profile)
          const adlerRan = adlerCtrl.ok ? spawnSync(adlerExe, [], { encoding: "utf8" }) : null
          const adlerPrinted = adlerRan === null ? "" : String(adlerRan.stdout)
          check(
            `simd: --profile ${profile} keeps runtime-checksum.c's Adler-32 kernel in a program that calls it, and runs it`,
            quiet.ok &&
              !quiet.names.some((name) => name.startsWith("nish_adler32_")) &&
              adlerCtrl.ok &&
              adlerCtrl.names.some((name) => name.startsWith("nish_adler32_")) &&
              !adlerCtrl.names.includes("__cpu_model") &&
              adlerRan.status === 0 &&
              (adlerControl === null
                ? /^nish_adler32_hw: [01]\n/.test(adlerPrinted)
                : adlerPrinted === adlerControl),
            `hello keeps: ${quiet.names.join(" ") || "(none)"} ${quiet.why}\n` +
              `the control keeps: ${adlerCtrl.names.join(" ") || "(none)"} ${adlerCtrl.why}\nthe control printed: ${adlerPrinted || "(not run)"}`
          )

          // runtime-chacha20.c, the same way, its control giving RFC 8439 §2.3.2's block
          // where the CPU runs the kernel.
          const withoutChacha =
            compiled.status === 0
              ? kept(
                  [helloLl],
                  path.join(simdDir, `hello-no-chacha20.${profile}`),
                  profile,
                  path.join(noChachaDir, "runtime.c")
                )
              : { ok: false, names: [], bytes: null, why: compiled.stderr }
          const chachaExe = path.join(simdDir, `chacha20-calls.${profile}`)
          const chachaCtrl = kept(["tests/simd/chacha20-calls.c"], chachaExe, profile)
          const chachaRan = chachaCtrl.ok ? spawnSync(chachaExe, [], { encoding: "utf8" }) : null
          const chachaPrinted = chachaRan === null ? "" : String(chachaRan.stdout)
          check(
            `simd: --profile ${profile} links hello with runtime-chacha20.c to the same bytes as without it, and a program that calls the kernel runs it`,
            withoutChacha.ok &&
              quiet.ok &&
              withoutChacha.bytes.equals(quiet.bytes) &&
              chachaCtrl.ok &&
              chachaCtrl.names.includes("nish_chacha20_xor") &&
              !chachaCtrl.names.includes("__cpu_model") &&
              chachaRan.status === 0 &&
              (chachaControl === null
                ? /^nish_chacha20_hw: [01]\n/.test(chachaPrinted)
                : chachaPrinted === chachaControl),
            `hello with runtime-chacha20.c: ${quiet.bytes?.length ?? "(not linked)"} bytes ${quiet.why}\n` +
              `hello without: ${withoutChacha.bytes?.length ?? "(not linked)"} bytes ${withoutChacha.why}\n` +
              `the control keeps: ${chachaCtrl.names.join(" ") || "(none)"} ${chachaCtrl.why}\nthe control printed: ${chachaPrinted || "(not run)"}`
          )
        }
      }

      // `--profile wasi`: runtime-aes.c compiles for wasm32 to an answer of 0 and
      // kernels nothing reaches, so a link that pairs it links, and the control says 0.
      if (WASI_SYSROOT && has("wasm-ld")) {
        const wasm = path.join(simdDir, "calls-aes.wasm")
        const b = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            "tests/simd/calls-aes.c",
            "runtime/runtime.c",
            "-o",
            wasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
        )
        const ran =
          b.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        check(
          "simd: --profile wasi links runtime-aes.c, and nish_aes_hw answers 0 there",
          ran !== null && ran.status === 0 && ran.stdout === "nish_aes_hw: 0\n",
          b.status !== 0 ? b.stderr : `${ran.stdout}${ran.stderr}`
        )
        const shaWasm = path.join(simdDir, "sha256-calls.wasm")
        const shaB = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            "tests/simd/sha256-calls.c",
            "runtime/runtime.c",
            "-o",
            shaWasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
        )
        const shaRan =
          shaB.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", shaWasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        check(
          "simd: --profile wasi links runtime-sha256.c, and nish_sha256_hw answers 0 there",
          shaRan !== null && shaRan.status === 0 && shaRan.stdout === "nish_sha256_hw: 0\n",
          shaB.status !== 0 ? shaB.stderr : `${shaRan.stdout}${shaRan.stderr}`
        )
        const crcWasm = path.join(simdDir, "calls-crc32.wasm")
        const cb = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            "tests/simd/calls-crc32.c",
            "runtime/runtime.c",
            "-o",
            crcWasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
        )
        const crcRan =
          cb.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", crcWasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        check(
          "simd: --profile wasi links runtime-checksum.c, and nish_crc32_hw answers 0 there",
          crcRan !== null && crcRan.status === 0 && crcRan.stdout === "nish_crc32_hw: 0\n",
          cb.status !== 0 ? cb.stderr : `${crcRan.stdout}${crcRan.stderr}`
        )
        const adlerWasm = path.join(simdDir, "calls-adler32.wasm")
        const ab = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            "tests/simd/calls-adler32.c",
            "runtime/runtime.c",
            "-o",
            adlerWasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
        )
        const adlerRan =
          ab.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", adlerWasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        check(
          "simd: --profile wasi links runtime-checksum.c, and nish_adler32_hw answers 0 there",
          adlerRan !== null && adlerRan.status === 0 && adlerRan.stdout === "nish_adler32_hw: 0\n",
          ab.status !== 0 ? ab.stderr : `${adlerRan.stdout}${adlerRan.stderr}`
        )
        const chachaWasm = path.join(simdDir, "chacha20-calls.wasm")
        const chachaB = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            "tests/simd/chacha20-calls.c",
            "runtime/runtime.c",
            "-o",
            chachaWasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
        )
        const chachaRan =
          chachaB.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", chachaWasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        check(
          "simd: --profile wasi links runtime-chacha20.c, and nish_chacha20_hw answers 0 there",
          chachaRan !== null && chachaRan.status === 0 && chachaRan.stdout === "nish_chacha20_hw: 0\n",
          chachaB.status !== 0 ? chachaB.stderr : `${chachaRan.stdout}${chachaRan.stderr}`
        )
      } else {
        skip(
          "simd: no WASI sysroot (set WASI_SYSROOT): runtime-aes.c's, runtime-sha256.c's, runtime-chacha20.c's and runtime-checksum.c's wasm32 builds are not linked"
        )
      }

      // The freestanding `wasm` profile links runtime-wasm.c, not runtime.c, so nothing
      // pairs runtime-bytes.c with it: build.sh adds the unit for IR that calls one of its
      // kernels, compiled for the host or with `--target wasm32`, as it adds runtime-aes.c.
      // Each kind of IR links and answers the four calls as Node runs the source; a module
      // that calls none links no runtime-bytes.c, and an input list that names it is not
      // given a second copy. `--trace-symbol` says which objects define the blank kernel.
      if (has("wasm-ld")) {
        const freeDir = path.join(simdDir, "bytes-freestanding")
        fs.rmSync(freeDir, { recursive: true, force: true })
        fs.mkdirSync(freeDir, { recursive: true })
        const source = path.join(freeDir, "runs.ts")
        fs.writeFileSync(
          source,
          [
            'import { copyBytes, skipBlank, skipDigits, skipJsonText } from "nish/bytes"',
            "",
            "export const probe = (k: i32): i32 => {",
            "  const b: u8[] = [32, 32, 9, 49, 50, 51, 97, 98, 34, 120]",
            "  if (k === 0) {",
            "    return skipBlank(b, 0, 10)",
            "  }",
            "  if (k === 1) {",
            "    return skipDigits(b, 3, 10)",
            "  }",
            "  if (k === 2) {",
            "    return skipJsonText(b, 6, 10)",
            "  }",
            "  const d: u8[] = [0, 0, 0, 0]",
            "  copyBytes(d, 1, b, 3, 3)",
            "  return toI32(d[1]) + toI32(d[3])",
            "}",
            "",
          ].join("\n")
        )
        /** `file` compiled into `dir` with `flags`, and its `.ll` files. */
        const irOf = (file, dir, flags) => {
          const r = spawnNish([file, ...flags, "-o", `${dir}${path.sep}`], { cwd: root, encoding: "utf8" })
          const lls =
            r.status === 0
              ? fs
                  .readdirSync(dir)
                  .filter((f) => f.endsWith(".ll"))
                  .map((f) => path.join(dir, f))
              : []
          return { lls, why: r.status === 0 ? "" : r.stderr }
        }
        /** `ir` linked freestanding beside `extra`: the exit, its output, how many objects define the kernel, and what `probe` answers. */
        const linkFree = (ir, extra, name) => {
          if (ir.lls.length === 0) {
            return { ok: false, definitions: -1, got: "", why: ir.why }
          }
          const out = path.join(freeDir, `${name}.wasm`)
          const r = spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...ir.lls,
              "runtime/runtime-wasm.c",
              ...extra,
              "-Wl,--trace-symbol=nish_bytes_skip_blank",
              "-o",
              out,
              "--profile",
              "wasm",
            ],
            { cwd: root, encoding: "utf8" }
          )
          const definitions = `${r.stdout}${r.stderr}`
            .split("\n")
            .filter((l) => /definition of nish_bytes_skip_blank/.test(l)).length
          let got = ""
          if (r.status === 0 && ir.lls.some((f) => f.endsWith("runs.ll"))) {
            try {
              const instance = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(out)), {
                env: {},
              })
              got = [0, 1, 2, 3].map((k) => instance.exports.probe(k)).join(",")
            } catch (e) {
              got = `the module trapped: ${e}`
            }
          }
          return { ok: r.status === 0, definitions, got, why: r.stderr }
        }
        const hostRuns = irOf(source, path.join(freeDir, "host"), [])
        const wasmRuns = irOf(source, path.join(freeDir, "wasm32"), ["--target", "wasm32", "--memories", "1"])
        const kinds = [
          ["for the host", linkFree(hostRuns, [], "host")],
          ["with --target wasm32", linkFree(wasmRuns, [], "wasm32")],
        ]
        for (const [kind, linked] of kinds) {
          check(
            `simd: the freestanding --profile wasm link of nish/bytes's runs compiled ${kind} adds runtime-bytes.c once, and answers as Node does`,
            linked.ok && linked.definitions === 1 && linked.got === "3,6,8,100",
            `${linked.why}objects defining nish_bytes_skip_blank: ${linked.definitions}\ngot  ${linked.got}\nwant 3,6,8,100`
          )
        }
        const plain = linkFree(
          irOf(path.join(root, "examples", "add.ts"), path.join(freeDir, "plain"), []),
          [],
          "plain"
        )
        const named = linkFree(hostRuns, ["runtime/runtime-bytes.c"], "named")
        check(
          "simd: the freestanding --profile wasm link adds runtime-bytes.c to no module that calls no run, and not again when the inputs name it",
          plain.ok &&
            plain.definitions === 0 &&
            named.ok &&
            named.definitions === 1 &&
            named.got === "3,6,8,100",
          `a module with no run: ${plain.ok ? "linked" : "failed"}, ${plain.definitions} object(s) define nish_bytes_skip_blank\n${plain.why}\n` +
            `runtime-bytes.c named: ${named.ok ? "linked" : "failed"}, ${named.definitions} object(s)\n${named.why}`
        )
      } else {
        skip("simd: no wasm-ld: runtime-bytes.c's freestanding wasm32 link is not tried")
      }
    }

    // runtime/runtime-aes.c wipes the two stack buffers its kernels own -- the keystream of
    // a partial last block in `nish_aes_ctr`, the zero-padded last block in `nish_aes_ghash`
    // -- with volatile stores, as `nish:secret`'s wipe is made (the check above). Here the
    // unit's `clang -O2` IR, for both targets, must still hold each function's two volatile
    // zeros of eight bytes, and a twin of the file without `volatile` must have lost the
    // wipe in `nish_aes_ctr`, where nothing reads the buffer again: the proof the stores
    // would otherwise go.
    if (!only || "simd runtime-aes wipe survives -O2".includes(only)) {
      if (!HAS_CLANG) {
        skip("runtime-aes.c: no clang to show its wipes survive -O2")
      } else {
        const wipeDir = path.join(buildDir, "aes-wipe")
        fs.rmSync(wipeDir, { recursive: true, force: true })
        fs.mkdirSync(wipeDir, { recursive: true })
        const source = fs.readFileSync(path.join(root, "runtime", "runtime-aes.c"), "utf8")
        const volatileWipe = "volatile uint64_t *v = (volatile uint64_t *)p;"
        const twin = path.join(wipeDir, "runtime-aes-plain.c")
        fs.writeFileSync(twin, source.replace(volatileWipe, "uint64_t *v = (uint64_t *)p;"))
        /** Each function's body in `clang -O2` IR of `file` for `triple`, by name. */
        const bodies = (file, triple) => {
          const o = spawnSync(
            "clang",
            [
              "-O2",
              "-S",
              "-emit-llvm",
              "-ffreestanding",
              `--target=${triple}`,
              "-I",
              path.join(root, "runtime"),
              file,
              "-o",
              "-",
            ],
            { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
          )
          const out = new Map()
          for (const m of String(o.stdout).matchAll(/^define[^\n]*@(\w+)\([\s\S]*?\n\}/gm)) {
            out.set(m[1], m[0])
          }
          return { ok: o.status === 0, why: o.stderr, out }
        }
        for (const target of CT_TARGETS) {
          const real = bodies("runtime/runtime-aes.c", target.triple)
          const plain = bodies(twin, target.triple)
          const zeros = (fn) => (real.out.get(fn)?.match(/store volatile i64 0,/g) ?? []).length
          const plainCtr = plain.out.get("nish_aes_ctr") ?? ""
          check(
            `runtime-aes.c on ${target.name}: the wipes survive clang -O2 (two volatile zeros of 8 bytes in nish_aes_ctr and nish_aes_ghash), where a twin without volatile loses nish_aes_ctr's`,
            source.includes(volatileWipe) &&
              real.ok &&
              plain.ok &&
              zeros("nish_aes_ctr") === 2 &&
              zeros("nish_aes_ghash") === 2 &&
              plainCtr.length > 0 &&
              !/store i64 0,|@llvm\.memset/.test(plainCtr),
            `${real.why}${plain.why}nish_aes_ctr: ${zeros("nish_aes_ctr")}, nish_aes_ghash: ${zeros("nish_aes_ghash")} volatile zeros\n--- the twin's nish_aes_ctr:\n${plainCtr}`
          )
        }
      }
    }

    // runtime/runtime-aes.c's four kernels end with `nish_aes_clear`, which zeroes every vector
    // register the caller does not keep and every caller-saved general one, so no round key, H
    // power or keystream block outlives the call in a register (docs/security/crypto-aead.md,
    // AEAD-4). Here each kernel's assembly, at every level a profile compiles it at (`-Oz` by
    // default, `-O2`, and `-O3` under `--profile speed`) on x86-64, x86-64-v3, x86-64-v4 and
    // aarch64, and at `-O3` on haswell and znver3, must leave through the clear: every `ret`, and every tail jump, follows only the
    // epilogue (pops, the stack pointer, `vzeroupper`) back to a run of zeroing idioms or to a
    // call of `nish_aes_clear`, or is a jump to it, whose body must be nothing but zeroing
    // idioms and its `ret`. What the exit runs must zero every vector
    // register and caller-saved general register the rest of the body names; and a vector
    // register stored to the stack must land in a buffer the kernel wipes after the store (both
    // 8-byte halves stored zero: ctr's keystream, ghash's padded block), never a spill no clear
    // reaches. The levels and CPUs are crossed because the register allocator's answer moves with
    // both; tests/simd/aes-dead-stack.c asks the same of the linked code by running it. A twin of the file with no call of `nish_aes_clear` must have every kernel
    // refused, and a twin whose clear skips xmm0 and v0 must have nish_aes_block refused at the
    // baseline: the reading is register-exact.
    if (!only || "simd runtime-aes the AES kernels clear their registers".includes(only)) {
      if (!HAS_CLANG) {
        skip("runtime-aes.c: no clang to show its kernels clear their registers")
      } else {
        const clearDir = path.join(buildDir, "aes-clear")
        fs.rmSync(clearDir, { recursive: true, force: true })
        fs.mkdirSync(clearDir, { recursive: true })
        const source = fs.readFileSync(path.join(root, "runtime", "runtime-aes.c"), "utf8")
        const call = "  nish_aes_clear();\n"
        const noClear = path.join(clearDir, "runtime-aes-no-clear.c")
        fs.writeFileSync(noClear, source.replaceAll(call, ""))
        const firstZeros = ['"pxor %%xmm0, %%xmm0\\n\\t', '"movi v0.16b, #0\\n\\t']
        const partClear = path.join(clearDir, "runtime-aes-part-clear.c")
        fs.writeFileSync(
          partClear,
          firstZeros.reduce((text, line) => text.replace(line, '"'), source)
        )
        const kernels = ["nish_aes_schedule", "nish_aes_block", "nish_aes_ctr", "nish_aes_ghash"]
        const x86Names = {
          a: "rax",
          b: "rbx",
          c: "rcx",
          d: "rdx",
          si: "rsi",
          di: "rdi",
          bp: "rbp",
          sp: "rsp",
        }
        /** A register operand by its whole register: `v3` for xmm3, ymm3, q3 or d3; `rax` for eax; `x5` for w5. */
        const whole = (operand) => {
          let m = /^%[xyz]mm(\d+)$/.exec(operand) ?? /^[vqdsh](\d+)(\.\w+)?$/.exec(operand)
          if (m !== null) {
            return `v${m[1]}`
          }
          m = /^%r(\d+)[dwb]?$/.exec(operand)
          if (m !== null) {
            return `r${m[1]}`
          }
          m = /^%[re]?(a|b|c|d|si|di|bp|sp)[xlh]?$/.exec(operand)
          if (m !== null) {
            return x86Names[m[1]]
          }
          m = /^[xw](\d+)$/.exec(operand)
          if (m !== null) {
            return `x${m[1]}`
          }
          return null
        }
        const callerSaved = new Set(["rax", "rcx", "rdx", "rsi", "rdi", "r8", "r9", "r10", "r11"])
        for (let i = 0; i <= 17; i++) {
          callerSaved.add(`x${i}`)
        }
        /** The registers one zeroing idiom clears, or null for any other instruction. */
        const zeroes = (line) => {
          if (line === "vzeroall") {
            return Array.from({ length: 16 }, (_, i) => `v${i}`)
          }
          let m = /^pxor\s+(%xmm\d+), (%xmm\d+)$/.exec(line) ?? /^xorl\s+(%\w+), (%\w+)$/.exec(line)
          if (m !== null && m[1] === m[2]) {
            return [whole(m[1])]
          }
          m = /^movi\s+(v\d+)\.16b, #0$/.exec(line)
          if (m !== null) {
            return [m[1]]
          }
          m = /^mov\s+(x\d+), xzr$/.exec(line)
          if (m !== null) {
            return [m[1]]
          }
          return null
        }
        const epilogue =
          /^(popq\s|vzeroupper$|add\s+sp, sp, #|addq\s+\$\d+, %rsp$|ldp\s+x(19|2\d|30), x(2\d|30), \[sp|ldr\s+x(19|2\d|30), \[sp)/
        /** The registers `body` points into its own frame: `mov x12, sp`, `add x9, sp, #16`, `leaq 8(%rsp), %rdi`. */
        const frameBases = (body) =>
          new Set(
            body.flatMap(
              (line) =>
                /^(?:mov|add|sub)\s+(x\d+), (?:sp|x29)\b/.exec(line)?.[1] ??
                /^leaq\s+.*\(%r[sb]p(?:,[^)]*)?\), %(\w+)$/.exec(line)?.[1] ??
                []
            )
          )
        /**
         * The stack offsets a vector store writes, or null for any other instruction. A vector store
         * through any other base writes memory the caller passed (the output, the GHASH state), which is
         * the kernel's result, not a spill.
         */
        const vectorStore = (line, bases) => {
          let m = /^v?mov\w*\s+%([xyz])mm\d+, (-?\d*)\(%rsp\)$/.exec(line)
          if (m !== null) {
            return Array.from({ length: { x: 2, y: 4, z: 8 }[m[1]] }, (_, i) => Number(m[2] || 0) + 8 * i)
          }
          m = /^str\s+q\d+, \[sp(?:, #(\d+))?\]$/.exec(line)
          if (m !== null) {
            return [0, 8].map((i) => Number(m[1] ?? 0) + i)
          }
          // Any other vector store to the stack or the frame (a pair, an unscaled or indexed offset, a
          // register that points into the frame) is read as a spill no wipe reaches.
          if (
            /^(v?mov\w*\s+%[xyz]mm\d+, .*\(%r[sb]p(,[^)]*)?\)|st(r|p|ur)\s+[qd]\d+, .*\[(sp|x29)\b)/.test(
              line
            )
          ) {
            return [Number.NaN]
          }
          m =
            /^v?mov\w*\s+%[xyz]mm\d+, .*\(%(\w+)(?:,[^)]*)?\)$/.exec(line) ??
            /^st(?:r|p|ur)\s+[qd]\d+, .*\[(x\d+)\b/.exec(line)
          return m !== null && bases.has(m[1]) ? [Number.NaN] : null
        }
        /**
         * The stack offsets the zero store at `body[at]` clears, or null for any other instruction.
         * `-Oz` zeroes a register once and stores it, so a store of a register counts when nothing but
         * stores of it stands between it and the `xorl` that zeroed that register.
         */
        const zeroStore = (body, at) => {
          const line = body[at]
          const stored = /^movq\s+(%r\w+), (-?\d*)\(%rsp\)$/.exec(line)
          if (stored !== null) {
            let from = at - 1
            while (from >= 0 && body[from].startsWith("movq") && body[from].includes(`${stored[1]}, `)) {
              if (!/^movq\s+%r\w+, -?\d*\(%rsp\)$/.test(body[from])) {
                return null
              }
              from--
            }
            return from >= 0 && zeroes(body[from])?.includes(whole(stored[1]))
              ? [Number(stored[2] || 0)]
              : null
          }
          let m = /^movq\s+\$0, (-?\d*)\(%rsp\)$/.exec(line) ?? /^str\s+xzr, \[sp(?:, #(\d+))?\]$/.exec(line)
          if (m !== null) {
            return [Number(m[1] || 0)]
          }
          m = /^stp\s+xzr, xzr, \[sp(?:, #(\d+))?\]$/.exec(line)
          if (m !== null) {
            return [0, 8].map((i) => Number(m[1] ?? 0) + i)
          }
          return null
        }
        /** What is wrong with each kernel of `file` on `target` at `level`, by name: an empty list when it clears. */
        const read = (file, target, level) => {
          const o = spawnSync(
            "clang",
            [
              level,
              "-S",
              "-ffreestanding",
              `--target=${target.triple}`,
              ...(target.flags ?? []),
              "-I",
              path.join(root, "runtime"),
              file,
              "-o",
              "-",
            ],
            { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
          )
          const lines = String(o.stdout).split("\n")
          const out = new Map()
          // The registers `nish_aes_clear` zeroes, when its body is zeroing idioms and a `ret`.
          const clearBody = o.status === 0 ? functionBody(lines, "nish_aes_clear", target) : null
          const clearZeroes = clearBody?.slice(0, -1).map(zeroes) ?? [null]
          const cleared =
            /^retq?$/.test(clearBody?.at(-1) ?? "") && clearZeroes.every((regs) => regs !== null)
              ? new Set(clearZeroes.flat())
              : new Set()
          const toClear = /^(jmp|b|callq?|bl)\s+nish_aes_clear$/
          for (const kernel of kernels) {
            const body = o.status === 0 ? functionBody(lines, kernel, target) : null
            if (body === null) {
              out.set(kernel, [`no ${kernel} in the assembly${o.stderr ? `: ${o.stderr}` : ""}`])
              continue
            }
            const faults = []
            const clears = []
            const inClear = new Set()
            const bases = frameBases(body)
            body.forEach((line, at) => {
              const wiped = new Set(body.slice(at + 1).flatMap((_, n) => zeroStore(body, at + 1 + n) ?? []))
              if ((vectorStore(line, bases) ?? []).some((slot) => !wiped.has(slot))) {
                faults.push(`a vector spill no wipe reaches: ${line}`)
              }
              const tail = /^(jmp|b)\s+nish_aes_clear$/.test(line)
              if (!tail && !/^retq?$/.test(line)) {
                return
              }
              let i = at - 1
              while (i >= 0 && epilogue.test(body[i])) {
                i--
              }
              const zeroed = new Set()
              if (tail || (i >= 0 && toClear.test(body[i]))) {
                for (const reg of cleared) {
                  zeroed.add(reg)
                }
                if (!tail) {
                  i--
                }
              }
              for (; i >= 0 && zeroes(body[i]) !== null; i--) {
                for (const reg of zeroes(body[i])) {
                  zeroed.add(reg)
                }
                inClear.add(i)
              }
              clears.push({ at, zeroed })
            })
            if (clears.length === 0) {
              faults.push("no ret and no jump to nish_aes_clear")
            }
            const used = new Set()
            body.forEach((line, at) => {
              if (inClear.has(at)) {
                return
              }
              for (const operand of line.split(/[\s,()[\]{}]+/).slice(1)) {
                const reg = whole(operand)
                if (reg !== null && (reg.startsWith("v") || callerSaved.has(reg))) {
                  used.add(reg)
                }
              }
            })
            for (const { at, zeroed } of clears) {
              const left = [...used].filter((reg) => !zeroed.has(reg))
              if (left.length > 0) {
                faults.push(`the ret at instruction ${at} leaves ${left.join(" ")} uncleared`)
              }
            }
            out.set(kernel, faults)
          }
          return out
        }
        const show = (verdicts) =>
          [...verdicts]
            .map(([kernel, faults]) => `${kernel}: ${faults.length === 0 ? "clears" : faults.join("; ")}`)
            .join("\n")
        const everywhere = [...CT_TARGETS, ctAtLevel("x86-64-v3"), ctAtLevel("x86-64-v4")]
        const readings = [
          ...["-O2", "-O3", "-Oz"].flatMap((level) => everywhere.map((target) => ({ level, target }))),
          ...["haswell", "znver3"].map((cpu) => ({ level: "-O3", target: ctAtLevel(cpu) })),
        ]
        for (const { level, target } of readings) {
          const name = ctTargetName(target)
          const real = read("runtime/runtime-aes.c", target, level)
          const bare = read(noClear, target, level)
          check(
            `runtime-aes.c on ${name}: the AES kernels clear their registers at clang ${level} (each ret or tail jump reaches, past the epilogue, a run of zeroing idioms or nish_aes_clear that covers every vector and caller-saved register the kernel names, and every vector stored to the stack lands in a wiped buffer), where a twin with no nish_aes_clear call has all four refused`,
            source.split(call).length - 1 === kernels.length &&
              [...real.values()].every((faults) => faults.length === 0) &&
              [...bare.values()].every((faults) => faults.length > 0),
            `--- runtime-aes.c:\n${show(real)}\n--- the twin with no clear:\n${show(bare)}`
          )
          if (target.level === undefined && level === "-O2") {
            const part = read(partClear, target, level)
            check(
              `runtime-aes.c on ${name}: a twin whose clear skips the first vector register has nish_aes_block refused`,
              firstZeros.every((line) => source.includes(line)) &&
                (part.get("nish_aes_block") ?? []).some((fault) => / v0( |$)/.test(fault)),
              show(part)
            )
          }
        }
      }
    }

    // runtime/runtime-chacha20.c wipes the stack buffers its kernel owns -- each vector
    // loop's working words, input block and keystream, NEON's row buffer, the tail's
    // keystream -- with volatile vector stores, as runtime-aes.c does (above). Every
    // buffer is in `nish_chacha20_blocks` or `nish_chacha20_tail`, and clang keeps some wipes
    // as loops, so the stores are not counted one a buffer: the unit's `clang -O2` IR for each target must
    // hold at least one volatile zero for each wipe the source spells on that target (seven on
    // x86-64, five on aarch64), and a twin of the file without `volatile` must hold fewer zero
    // stores than the real one has volatile ones, the proof the compiler drops plain ones.
    if (!only || "simd runtime-chacha20 wipe survives -O2".includes(only)) {
      if (!HAS_CLANG) {
        skip("runtime-chacha20.c: no clang to show its wipes survive -O2")
      } else {
        const wipeDir = path.join(buildDir, "chacha20-wipe")
        fs.rmSync(wipeDir, { recursive: true, force: true })
        fs.mkdirSync(wipeDir, { recursive: true })
        const source = fs.readFileSync(path.join(root, "runtime", "runtime-chacha20.c"), "utf8")
        const volatileWipe = "volatile nish_chacha20_zeros *v = (volatile nish_chacha20_zeros *)p;"
        const twin = path.join(wipeDir, "runtime-chacha20-plain.c")
        fs.writeFileSync(
          twin,
          source.replace(volatileWipe, "nish_chacha20_zeros *v = (nish_chacha20_zeros *)p;")
        )
        /** The bodies of `nish_chacha20_blocks` and `nish_chacha20_tail` in the `clang -O2` IR of `file` for `triple`. */
        const xorBody = (file, triple) => {
          const o = spawnSync(
            "clang",
            [
              "-O2",
              "-S",
              "-emit-llvm",
              "-ffreestanding",
              `--target=${triple}`,
              "-I",
              path.join(root, "runtime"),
              file,
              "-o",
              "-",
            ],
            { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
          )
          const bodies =
            String(o.stdout).match(/^define[^\n]*@nish_chacha20_(?:blocks|tail)\([\s\S]*?\n\}/gm) ?? []
          return { ok: o.status === 0 && bodies.length === 2, why: o.stderr, body: bodies.join("\n") }
        }
        // The wipes the source spells: three in each of x86-64's two vector loops and one in
        // the tail; four in the NEON loop and one in the tail.
        const sites = { "x86-64": 7, aarch64: 5 }
        for (const target of CT_TARGETS) {
          const real = xorBody("runtime/runtime-chacha20.c", target.triple)
          const plain = xorBody(twin, target.triple)
          const volatileZeros = (real.body.match(/store volatile <\d+ x i64> zeroinitializer/g) ?? []).length
          const plainZeros = (
            plain.body.match(/store i64 0,|store <\d+ x i\d+> zeroinitializer|@llvm\.memset/g) ?? []
          ).length
          const want = sites[target.name] ?? 0
          check(
            `runtime-chacha20.c on ${target.name}: the wipes survive clang -O2 (a volatile zero vector for each of the kernel's ${want} wipes), where a twin without volatile keeps fewer zero stores`,
            source.includes(volatileWipe) &&
              real.ok &&
              plain.ok &&
              want > 0 &&
              volatileZeros >= want &&
              plainZeros < volatileZeros,
            `${real.why}${plain.why}volatile zeros: ${volatileZeros}, the twin's zero stores: ${plainZeros}`
          )
        }
      }
    }

    // The constant-time reading of runtime/runtime-aes.c and runtime-sha256.c
    // (tests/ct-asm-runtime.js): every kernel function's `clang -O2` assembly, for x86-64
    // and aarch64, holds no branch on a secret, no call, no load or store at a secret
    // address and no divide of one, and reads at least one loop branch, a callee's loops with their labels; tests/simd/aes-leaky.c's three leaks are each refused.
    if (!only || "ct_asm constant time assembly runtime-aes runtime-sha256".includes(only)) {
      if (!HAS_CLANG) {
        skip("ct_asm: no clang to compile runtime-aes.c and runtime-sha256.c to assembly")
      } else {
        // x86-64 is read again at the one `--cpu` level, as the fixtures are (CT-16).
        for (const r of [...runtimeChecks(root), ...runtimeChecks(root, "x86-64-v3")]) {
          const promises = {
            exports: `exports exactly the kernels read here and ${r.resolver}`,
            kernel: "no branch on a secret, call, secret-indexed access or secret-dependent latency",
            leak: `refused for ${r.expect}`,
          }
          check(`ct_asm: ${r.file} ${r.fn} on ${r.target}: ${promises[r.kind]}`, r.ok, r.detail)
        }
      }
    }

    // runtime/runtime-sha256.c for both Darwin targets, compiled here because no macOS
    // job runs the whole suite. The file declares `getenv` and `sysctlbyname` itself and
    // includes only stddef.h, stdint.h and the intrinsics headers, all of which clang
    // ships, so `-ffreestanding` (clang's stdint.h rather than this host's glibc one)
    // compiles it without an SDK. The aarch64 build must hold the kernel's SHA-256
    // rounds and ask sysctlbyname, never getauxval, which Darwin lacks; the x86-64 build
    // must hold SHA-NI rounds and CPUID. A clang without the target is a skip, any other
    // error a failure.
    if (!only || "runtime-sha256 darwin sha256 cross".includes(only)) {
      if (!HAS_CLANG) {
        skip(
          "runtime-sha256 darwin: no clang to compile runtime-sha256.c for x86_64-apple-darwin and aarch64-apple-darwin"
        )
      } else {
        for (const [target, rounds, resolver, why] of [
          ["x86_64-apple-darwin", /\bsha256rnds2\b/, (asm) => /\bcpuid\b/.test(asm), "a CPUID resolver"],
          [
            "aarch64-apple-darwin",
            /\bsha256h2?\b/,
            (asm) => /\b_sysctlbyname\b/.test(asm) && !/getauxval/.test(asm),
            "a sysctlbyname resolver",
          ],
        ]) {
          const built = spawnSync(
            "clang",
            [
              `--target=${target}`,
              "-ffreestanding",
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-O2",
              "-S",
              "-o",
              "-",
              "runtime/runtime-sha256.c",
            ],
            { cwd: root, encoding: "utf8" }
          )
          if (
            built.status !== 0 &&
            /unknown target|no available targets|unable to create target/i.test(built.stderr)
          ) {
            skip(
              `runtime-sha256 darwin: this clang cannot target ${target} (${built.stderr.trim().split("\n")[0]})`
            )
            continue
          }
          const asm = built.status === 0 ? built.stdout : ""
          check(
            `runtime-sha256 darwin: runtime-sha256.c compiles warning-free for ${target}, with _nish_sha256_compress, its SHA-256 rounds and ${why}`,
            built.status === 0 &&
              /^_nish_sha256_compress:/m.test(asm) &&
              /^_nish_sha256_hw:/m.test(asm) &&
              rounds.test(asm) &&
              resolver(asm),
            built.status !== 0
              ? built.stderr
              : asm
                  .split("\n")
                  .filter((l) => /sha256|sysctl|getauxval|cpuid/.test(l))
                  .join("\n")
          )
        }
      }
    }

    // runtime/runtime-sha256.c and runtime/runtime-aes.c on a toolchain without the
    // intrinsic headers (#1087): each selects its kernel only where `__has_include` finds
    // every header the kernel includes, as runtime-checksum.c does, and builds its stubs
    // otherwise, so a clang without them still links `--profile speed`. Compiled here for
    // x86-64 and AArch64 Linux with `-nostdinc` and an include directory holding only the
    // freestanding headers nish.h needs, each object must define the stubs' symbols and
    // nothing else, and ask the C library for nothing. The same build with the headers
    // visible is the control: it must hold the CPU probe (`nish_sha256_cpu`,
    // `nish_aes_cpu`), so a guard that always fell back cannot pass.
    if (!only || "runtime-sha256 runtime-aes hidden-headers crypto stub".includes(only)) {
      const nm = ["llvm-nm", "llvm-nm-18"].find(has)
      if (!HAS_CLANG || nm === undefined) {
        skip(
          "runtime-sha256/runtime-aes hidden headers: no clang and llvm-nm to compile the crypto kernels without their intrinsic headers"
        )
      } else {
        const dir = path.join(buildDir, "crypto-hidden-headers")
        const bare = path.join(dir, "include")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(bare, { recursive: true })
        const resource = spawnSync("clang", ["-print-resource-dir"], { encoding: "utf8" }).stdout.trim()
        for (const f of fs.readdirSync(path.join(resource, "include"))) {
          if (["stdint.h", "stdbool.h", "stddef.h"].includes(f) || /^__stddef_.*\.h$/.test(f)) {
            fs.copyFileSync(path.join(resource, "include", f), path.join(bare, f))
          }
        }
        /** The defined and undefined symbols of `file` built for `triple` with `extra`. */
        const symbols = (file, triple, extra, obj) => {
          const cc = spawnSync(
            "clang",
            [
              "-c",
              "-ffreestanding",
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              `--target=${triple}`,
              ...extra,
              "-Iruntime",
              file,
              "-o",
              obj,
            ],
            { cwd: root, encoding: "utf8" }
          )
          if (cc.status !== 0) {
            return { ok: false, cc, defined: [], undef: [] }
          }
          const out = spawnSync(nm, [obj], { encoding: "utf8" })
          const syms = out.stdout
            .split("\n")
            .map((l) => l.trim().split(/\s+/))
            .filter((f) => f.length >= 2)
            .map((f) => ({ type: f[f.length - 2], name: f[f.length - 1] }))
          return {
            ok: out.status === 0,
            cc,
            defined: syms
              .filter((x) => x.type !== "U")
              .map((x) => x.name)
              .sort(),
            undef: syms
              .filter((x) => x.type === "U")
              .map((x) => x.name)
              .sort(),
          }
        }
        for (const [file, stub, probe] of [
          ["runtime/runtime-sha256.c", ["nish_sha256_compress", "nish_sha256_hw"], "nish_sha256_cpu"],
          [
            "runtime/runtime-aes.c",
            ["nish_aes_block", "nish_aes_ctr", "nish_aes_ghash", "nish_aes_hw", "nish_aes_schedule"],
            "nish_aes_cpu",
          ],
        ]) {
          const base = path.basename(file, ".c")
          for (const triple of ["x86_64-linux-gnu", "aarch64-linux-gnu"]) {
            const hidden = symbols(
              file,
              triple,
              ["-nostdinc", "-isystem", bare],
              path.join(dir, `${base}-${triple}-hidden.o`)
            )
            if (
              !hidden.ok &&
              /no available targets|unknown target triple|unable to create target/i.test(hidden.cc.stderr)
            ) {
              skip(
                `runtime-sha256/runtime-aes hidden headers: this clang cannot compile for ${triple}: ${hidden.cc.stderr.trim().split("\n")[0]}`
              )
              continue
            }
            const shownSymbols = symbols(file, triple, [], path.join(dir, `${base}-${triple}.o`))
            check(
              `${base}.c for ${triple} with the intrinsic headers hidden is the stub, ${stub.join(", ")} and nothing it asks for, where the same build with them selects the kernel`,
              hidden.ok &&
                hidden.defined.join(" ") === stub.join(" ") &&
                hidden.undef.length === 0 &&
                shownSymbols.ok &&
                shownSymbols.defined.includes(probe),
              `hidden: ${hidden.cc.stderr}defined ${hidden.defined.join(" ")}; undefined ${hidden.undef.join(" ")}\n` +
                `shown: ${shownSymbols.cc.stderr}defined ${shownSymbols.defined.join(" ")}`
            )
          }
        }
      }
    }

    // ---- WP38 S5: the AES kernels against the bitsliced walkers, end to end ---------------
    // The compiler lowers each seam of std/crypto/aes.ts to a branch on `nish_aes_hw`: the
    // runtime kernel on one arm, the walker it replaces on the other (src/features/simd/kernels.ts). Two
    // programs run both arms here. `tests/link/crypto_aes` holds the module to its
    // specifications and every Wycheproof case it keeps; `tests/link/crypto_aes_agree`
    // adds a seeded corpus and folds every output into a checksum. Each is linked with
    // every kernel wrapped (`-Wl,--wrap`) by a counter that reports its calls on exit,
    // then run with `NISH_AES` unset and with `NISH_AES=soft`, and the two stdouts must be
    // each other's and `expected.out`, byte for byte. The soft run must call no kernel,
    // and where /proc/cpuinfo says the CPU has the instructions the unset run must call
    // all four: an agreement that only ever ran the walker would otherwise pass. The
    // debug profile links them, because a wrap is a linker rewrite of undefined symbols
    // and needs the calls still to be calls to an object's symbol when the linker sees
    // them; the speed profile's run of the same programs is `link/<name>`'s own.
    //
    // Neither runs under Node, which is where an agreement check would normally take its
    // third reading: std/crypto/aes.ts mixes `u64` and `u32` arithmetic that the prelude's
    // BigInt reading refuses (`Cannot mix BigInt and other types`), so its TypeScript
    // reading is not class A, and the bitsliced walker is the reading the soft run gives.
    //
    // A wasm32 build has no kernel to branch to, so the lowering is skipped there, and a
    // `--profile wasi` build of the corpus must name no `nish_aes_` symbol at all: not in
    // its IR, and not in the link, where `--trace-symbol` reports any reference to one.
    // That `nish_aes_hw` answers 0 on wasm32 would not be enough, because runtime-aes.c's
    // wasm32 build still defines the kernels, as traps. The native IR linked the same way
    // is the trace's control, so a trace that never reported anything cannot pass.
    if (!only || "aes kernel wasi crypto_aes_agree".includes(only)) {
      const aesKernels = ["nish_aes_schedule", "nish_aes_block", "nish_aes_ctr", "nish_aes_ghash"]
      const kernelDir = path.join(buildDir, "aes-kernel")
      fs.rmSync(kernelDir, { recursive: true, force: true })
      fs.mkdirSync(kernelDir, { recursive: true })
      const cpuHasAes =
        (process.arch === "x64" && cpuFeatures.has("aes") && cpuFeatures.has("pclmulqdq")) ||
        (process.arch === "arm64" && cpuFeatures.has("aes") && cpuFeatures.has("pmull"))

      if (!HAS_CLANG) {
        skip("aes kernel: no clang to link the AES programs against runtime-aes.c")
      } else if (process.platform !== "linux") {
        skip(
          `aes kernel: the kernels' calls are counted with GNU ld's --wrap and judged against /proc/cpuinfo, and this host is ${process.platform}`
        )
      } else {
        // One wrapper per kernel: count the call and make it. Declared over an opaque
        // `struct nish_array`, so this needs nothing from nish.h but the shapes.
        const counter = path.join(kernelDir, "count.c")
        const arr = "struct nish_array"
        const wrappers = [
          ["schedule", `const ${arr} *key, int32_t rounds, ${arr} *rk`, "key, rounds, rk"],
          [
            "block",
            `const ${arr} *rk, int32_t rounds, const ${arr} *src, ${arr} *dst`,
            "rk, rounds, src, dst",
          ],
          [
            "ctr",
            `const ${arr} *rk, int32_t rounds, const ${arr} *j0, const ${arr} *src, ${arr} *dst, int32_t length`,
            "rk, rounds, j0, src, dst, length",
          ],
          [
            "ghash",
            `${arr} *y, uint64_t hHi, uint64_t hLo, const ${arr} *rk, const ${arr} *data, int32_t length`,
            "y, hHi, hLo, rk, data, length",
          ],
        ]
        fs.writeFileSync(
          counter,
          [
            "#include <stdint.h>",
            "#include <stdio.h>",
            `${arr};`,
            "static unsigned long nish_aes_calls[4];",
            ...wrappers.flatMap(([name, params, args], i) => [
              `void __real_nish_aes_${name}(${params});`,
              `void __wrap_nish_aes_${name}(${params}) { nish_aes_calls[${i}]++; __real_nish_aes_${name}(${args}); }`,
            ]),
            "__attribute__((destructor)) static void nish_aes_report(void) {",
            '  fprintf(stderr, "aes kernel calls: %lu %lu %lu %lu\\n", nish_aes_calls[0], nish_aes_calls[1], nish_aes_calls[2], nish_aes_calls[3]);',
            "}",
            "",
          ].join("\n")
        )
        const unset = { ...process.env }
        delete unset.NISH_AES
        for (const program of ["crypto_aes", "crypto_aes_agree"]) {
          const dir = path.join(kernelDir, program)
          const compiled = compileLinkModules(program, dir, [])
          const exe = path.join(kernelDir, `${program}.counted`)
          const linked =
            compiled.lls.length > 0
              ? spawnSync(
                  "bash",
                  [
                    "scripts/build.sh",
                    ...compiled.lls,
                    "runtime/runtime.c",
                    counter,
                    `-Wl,${aesKernels.map((k) => `--wrap=${k}`).join(",")}`,
                    "-o",
                    exe,
                    "--profile",
                    "debug",
                  ],
                  { cwd: root, encoding: "utf8" }
                )
              : null
          if (linked === null || linked.status !== 0) {
            check(
              `aes kernel: ${program} links with every kernel counted`,
              false,
              linked === null ? compiled.why : linked.stderr
            )
            continue
          }
          const want = fs.readFileSync(path.join(root, "tests", "link", program, "expected.out"), "utf8")
          const code = Number(
            fs.readFileSync(path.join(root, "tests", "link", program, "expected.code"), "utf8").trim()
          )
          const hw = spawnSync(exe, [], { encoding: "utf8", env: unset })
          const soft = spawnSync(exe, [], { encoding: "utf8", env: { ...unset, NISH_AES: "soft" } })
          /** The four counts the wrapper printed, or null. */
          const calls = (r) => {
            const m = /^aes kernel calls: (\d+) (\d+) (\d+) (\d+)$/m.exec(r.stderr)
            return m === null ? null : m.slice(1).map(Number)
          }
          check(
            `aes kernel: ${program} prints the same bytes with NISH_AES unset and with NISH_AES=soft, and they are its expected.out`,
            hw.status === code && soft.status === code && hw.stdout === soft.stdout && hw.stdout === want,
            `--- NISH_AES unset (exit ${hw.status})\n${hw.stdout}${hw.stderr}--- NISH_AES=soft (exit ${soft.status})\n${soft.stdout}${soft.stderr}`
          )
          const softCalls = calls(soft)
          check(
            `aes kernel: ${program} under NISH_AES=soft calls no kernel`,
            softCalls !== null && softCalls.every((n) => n === 0),
            soft.stderr
          )
          const hwCalls = calls(hw)
          if (cpuHasAes) {
            check(
              `aes kernel: ${program} with NISH_AES unset calls all four kernels, which /proc/cpuinfo says this CPU runs`,
              hwCalls !== null && hwCalls.every((n) => n > 0),
              hw.stderr
            )
          } else {
            check(
              `aes kernel: ${program} with NISH_AES unset calls no kernel on a CPU /proc/cpuinfo names no AES for`,
              hwCalls !== null && hwCalls.every((n) => n === 0),
              hw.stderr
            )
          }
        }
      }

      // The freestanding `wasm` profile links IR compiled for the host, which calls the
      // kernels behind `nish_aes_hw`: the README's and examples/node-host.mjs's route,
      // `nish x.ts -o x.ll` then `build.sh x.ll runtime/runtime-wasm.c --profile wasm`.
      // build.sh adds runtime-aes.c for such IR, whose wasm32 build answers 0, so the
      // walker runs; held here to Node's own AES-128, every byte of three blocks. Two
      // arms beside it: a module that calls no AES links no runtime-aes.c, and an input
      // list that already names runtime-aes.c is left alone rather than given a second
      // copy. `--trace-symbol` says which objects define `nish_aes_hw`.
      if (has("wasm-ld")) {
        const freeDir = path.join(kernelDir, "freestanding")
        fs.mkdirSync(freeDir, { recursive: true })
        const source = path.join(freeDir, "block.ts")
        fs.writeFileSync(
          source,
          [
            'import { aesEncryptBlock, aesKey, AesKey } from "nish/crypto/aes"',
            "",
            "export const blockByte = (last: i32, at: i32): i32 => {",
            "  const k: AesKey | null = aesKey([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])",
            "  if (k === null) {",
            "    return -1",
            "  }",
            "  const b: u8[] | null = aesEncryptBlock(k, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, toU8(last)])",
            "  if (b === null || at < 0 || at >= toI32(b.length)) {",
            "    return -2",
            "  }",
            "  return toI32(b[at])",
            "}",
            "",
          ].join("\n")
        )
        /** `file` compiled for the host into `dir`, and its `.ll` files. */
        const hostIr = (file, dir, flags = []) => {
          const r = spawnNish([file, ...flags, "-o", `${dir}${path.sep}`], { cwd: root, encoding: "utf8" })
          const lls =
            r.status === 0
              ? fs
                  .readdirSync(dir)
                  .filter((f) => f.endsWith(".ll"))
                  .map((f) => path.join(dir, f))
              : []
          return { lls, why: r.status === 0 ? "" : r.stderr }
        }
        /** `inputs` linked freestanding with `nish_aes_hw` traced: the result, and how many objects define it. */
        const freestanding = (inputs, out) => {
          const r = spawnSync(
            "bash",
            ["scripts/build.sh", ...inputs, "-Wl,--trace-symbol=nish_aes_hw", "-o", out, "--profile", "wasm"],
            { cwd: root, encoding: "utf8" }
          )
          const definitions = `${r.stdout}${r.stderr}`
            .split("\n")
            .filter((l) => /definition of nish_aes_hw/.test(l)).length
          return { r, definitions }
        }
        const aesIr = hostIr(source, path.join(freeDir, "ir"))
        const lowered = aesIr.lls.some((f) => fs.readFileSync(f, "utf8").includes("@nish_aes_hw("))
        const wasm = path.join(freeDir, "block.wasm")
        const linked =
          aesIr.lls.length > 0 ? freestanding([...aesIr.lls, "runtime/runtime-wasm.c"], wasm) : null
        const key = Buffer.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])
        const lasts = [0, 15, 200]
        const want = lasts.map((last) => {
          const cipher = crypto.createCipheriv("aes-128-ecb", key, null)
          cipher.setAutoPadding(false)
          return [
            ...cipher.update(Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, last])),
          ].join(",")
        })
        let got = []
        let trapped = ""
        if (linked !== null && linked.r.status === 0) {
          try {
            const instance = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(wasm)), {
              env: {},
            })
            got = lasts.map((last) =>
              Array.from({ length: 16 }, (_, at) => instance.exports.blockByte(last, at)).join(",")
            )
          } catch (e) {
            trapped = `the module trapped: ${e}\n`
          }
        }
        check(
          "aes kernel: the freestanding --profile wasm link of an AES module compiled for the host links, and encrypts as Node's AES-128 does",
          lowered &&
            linked.r.status === 0 &&
            linked.definitions === 1 &&
            trapped === "" &&
            got.join(";") === want.join(";"),
          `${aesIr.why}IR calls nish_aes_hw: ${lowered}\n${linked === null ? "(not linked)" : `${linked.r.stderr}objects defining nish_aes_hw: ${linked.definitions}\n`}${trapped}got  ${got.join(";")}\nwant ${want.join(";")}`
        )

        // The two arms around it: no AES, no runtime-aes.c; runtime-aes.c named, not added again.
        const plainIr = hostIr(path.join(root, "examples", "add.ts"), path.join(freeDir, "plain"))
        const plain =
          plainIr.lls.length > 0
            ? freestanding([...plainIr.lls, "runtime/runtime-wasm.c"], path.join(freeDir, "plain.wasm"))
            : null
        const named =
          aesIr.lls.length > 0
            ? freestanding(
                [...aesIr.lls, "runtime/runtime-wasm.c", "runtime/runtime-aes.c"],
                path.join(freeDir, "named.wasm")
              )
            : null
        check(
          "aes kernel: the freestanding --profile wasm link adds runtime-aes.c to no module that calls no AES, and not again when the inputs name it",
          plain !== null &&
            plain.r.status === 0 &&
            plain.definitions === 0 &&
            named !== null &&
            named.r.status === 0 &&
            named.definitions === 1,
          `${plainIr.why}a module with no AES: ${plain === null ? "(not linked)" : `exit ${plain.r.status}, ${plain.definitions} object(s) define nish_aes_hw\n${plain.r.stderr}`}\n` +
            `runtime-aes.c named: ${named === null ? "(not linked)" : `exit ${named.r.status}, ${named.definitions} object(s) define nish_aes_hw\n${named.r.stderr}`}`
        )
      } else {
        skip("aes kernel: no wasm-ld, so the freestanding wasm link of an AES module is not checked")
      }

      if (WASI_SYSROOT && has("wasm-ld")) {
        const wasiDir = path.join(kernelDir, "wasi")
        const wasi = compileLinkModules("crypto_aes_agree", wasiDir, ["--profile", "wasi"])
        const nativeDir = path.join(kernelDir, "native")
        const native = compileLinkModules("crypto_aes_agree", nativeDir, [])
        const named = wasi.lls.filter((f) => fs.readFileSync(f, "utf8").includes("nish_aes_"))
        /** The modules linked for wasm32-wasi with every AES symbol traced, and what the linker said. */
        const traced = (lls, out) =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...lls,
              "runtime/runtime.c",
              `-Wl,${["nish_aes_hw", ...aesKernels].map((k) => `--trace-symbol=${k}`).join(",")}`,
              "-o",
              out,
              "--profile",
              "wasi",
            ],
            { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
          )
        const wasm = path.join(kernelDir, "crypto_aes_agree.wasm")
        const linked = wasi.lls.length > 0 ? traced(wasi.lls, wasm) : null
        const control = native.lls.length > 0 ? traced(native.lls, path.join(kernelDir, "native.wasm")) : null
        const refs = (r) =>
          r === null
            ? []
            : `${r.stdout}${r.stderr}`.split("\n").filter((l) => /reference to nish_aes_/.test(l))
        const imports =
          linked !== null && linked.status === 0
            ? WebAssembly.Module.imports(new WebAssembly.Module(fs.readFileSync(wasm))).map((i) => i.name)
            : []
        const ran =
          linked !== null && linked.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        const want = fs.readFileSync(
          path.join(root, "tests", "link", "crypto_aes_agree", "expected.out"),
          "utf8"
        )
        check(
          "aes kernel: --profile wasi compiles crypto_aes_agree to IR and a .wasm that reference no nish_aes_ symbol, and it prints its expected.out",
          wasi.lls.length > 0 &&
            named.length === 0 &&
            linked.status === 0 &&
            refs(linked).length === 0 &&
            imports.length > 0 &&
            imports.every((name) => !name.startsWith("nish_aes_")) &&
            control !== null &&
            control.status === 0 &&
            refs(control).length > 0 &&
            ran !== null &&
            ran.status === 0 &&
            ran.stdout === want,
          `${wasi.why}IR naming one: ${named.join(", ") || "(none)"}\n` +
            `references in the wasi link: ${refs(linked).join("; ") || "(none)"}\n` +
            `references in the control's link (want some): ${refs(control).join("; ") || "(none)"}\n` +
            `imports: ${imports.join(" ")}\n${linked === null ? "" : linked.stderr}` +
            `${ran === null ? "(not run)" : `${ran.stdout}${ran.stderr}`}`
        )
      } else {
        skip(
          "aes kernel: no WASI sysroot (set WASI_SYSROOT): the wasm32 build of crypto_aes_agree is not checked for kernel references"
        )
      }
    }

    // ---- The SHA-256 kernel against std/crypto/sha256.ts, end to end ---------------------
    // The compiler lowers every call of std/crypto/sha256.ts's `sha256Compress` to a branch
    // on `nish_sha256_hw`: runtime-sha256.c's `nish_sha256_compress` on one arm, the Nish
    // function on the other, and the walker again when the kernel's own copy of the
    // function's guard refuses the block, so a block outside its buffer panics with the
    // Nish message on either path (src/features/simd/kernels.ts). `tests/link/sha256_hw_vectors` holds
    // both arms to FIPS 180-4's digests and RFC 4231's HMAC-SHA-256 tags, and
    // `tests/link/sha256_hw_agree` to Node's digests of a seeded corpus hashed whole and
    // in pieces. Each is linked with the kernel wrapped (`-Wl,--wrap`) by a counter that
    // reports its calls on exit, then run with `NISH_SHA256` unset and set to `soft`: the
    // two stdouts must be each other's and `expected.out`, the soft run must call no
    // kernel, and where /proc/cpuinfo says the CPU has the instructions the unset run
    // must call it. The debug profile links them, for the reason the AES section gives.
    //
    // A wasm32 build has no kernel to branch to, so the lowering is skipped there: a
    // `--profile wasi` build must reference no `nish_sha256_` symbol, in its IR or in the
    // link, where the native IR linked the same way is the trace's control. The
    // freestanding `wasm` profile links IR compiled for the host, so build.sh adds
    // runtime-sha256.c for it, whose wasm32 build answers 0, and the walker runs.
    if (!only || "sha256 kernel wasi sha256_hw".includes(only)) {
      const shaDir = path.join(buildDir, "sha256-kernel")
      fs.rmSync(shaDir, { recursive: true, force: true })
      fs.mkdirSync(shaDir, { recursive: true })
      const programs = ["sha256_hw_vectors", "sha256_hw_agree"]
      const expected = (program) =>
        fs.readFileSync(path.join(root, "tests", "link", program, "expected.out"), "utf8")

      if (!HAS_CLANG) {
        skip("sha256 kernel: no clang to link the SHA-256 programs against runtime-sha256.c")
      } else if (process.platform !== "linux") {
        skip(
          `sha256 kernel: the kernel's calls are counted with GNU ld's --wrap and judged against /proc/cpuinfo, and this host is ${process.platform}`
        )
      } else {
        const counter = path.join(shaDir, "count.c")
        const arr = "struct nish_array"
        fs.writeFileSync(
          counter,
          [
            "#include <stdint.h>",
            "#include <stdio.h>",
            `${arr};`,
            "static unsigned long nish_sha256_calls;",
            `int32_t __real_nish_sha256_compress(${arr} *h, const ${arr} *w, const ${arr} *src, int32_t at);`,
            `int32_t __wrap_nish_sha256_compress(${arr} *h, const ${arr} *w, const ${arr} *src, int32_t at) { nish_sha256_calls++; return __real_nish_sha256_compress(h, w, src, at); }`,
            "__attribute__((destructor)) static void nish_sha256_report(void) {",
            '  fprintf(stderr, "sha256 kernel calls: %lu\\n", nish_sha256_calls);',
            "}",
            "",
          ].join("\n")
        )
        const unset = { ...process.env }
        delete unset.NISH_SHA256
        /** `compiled`'s modules linked into `exe` with the kernel wrapped by the counter; null when nothing compiled. */
        const linkCounted = (compiled, exe) =>
          compiled.lls.length > 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  ...compiled.lls,
                  "runtime/runtime.c",
                  counter,
                  "-Wl,--wrap=nish_sha256_compress",
                  "-o",
                  exe,
                  "--profile",
                  "debug",
                ],
                { cwd: root, encoding: "utf8" }
              )
            : null
        /** The count the wrapper printed, or null. */
        const calls = (r) => {
          const m = /^sha256 kernel calls: (\d+)$/m.exec(r.stderr)
          return m === null ? null : Number(m[1])
        }
        for (const program of programs) {
          const compiled = compileLinkModules(program, path.join(shaDir, program), [])
          const exe = path.join(shaDir, `${program}.counted`)
          const linked = linkCounted(compiled, exe)
          if (linked === null || linked.status !== 0) {
            check(
              `sha256 kernel: ${program} links with the kernel counted`,
              false,
              linked === null ? compiled.why : linked.stderr
            )
            continue
          }
          const want = expected(program)
          const hw = spawnSync(exe, [], { encoding: "utf8", env: unset })
          const soft = spawnSync(exe, [], { encoding: "utf8", env: { ...unset, NISH_SHA256: "soft" } })
          check(
            `sha256 kernel: ${program} prints the same bytes with NISH_SHA256 unset and with NISH_SHA256=soft, and they are its expected.out`,
            hw.status === 0 && soft.status === 0 && hw.stdout === soft.stdout && hw.stdout === want,
            `--- NISH_SHA256 unset (exit ${hw.status})\n${hw.stdout}${hw.stderr}--- NISH_SHA256=soft (exit ${soft.status})\n${soft.stdout}${soft.stderr}`
          )
          check(
            `sha256 kernel: ${program} under NISH_SHA256=soft calls no kernel`,
            calls(soft) === 0,
            soft.stderr
          )
          if (cpuHasShaAvx2) {
            const avx2 = spawnSync(exe, [], { encoding: "utf8", env: { ...unset, NISH_SHA256: "avx2" } })
            check(
              `sha256 kernel: ${program} under NISH_SHA256=avx2 calls the kernel and prints its expected.out`,
              avx2.status === 0 && avx2.stdout === want && (calls(avx2) ?? 0) > 0,
              `exit ${avx2.status}\n${avx2.stdout}${avx2.stderr}`
            )
          }
          if (cpuRunsShaKernel) {
            check(
              `sha256 kernel: ${program} with NISH_SHA256 unset calls the kernel, which /proc/cpuinfo says this CPU runs`,
              (calls(hw) ?? 0) > 0,
              hw.stderr
            )
          } else {
            check(
              `sha256 kernel: ${program} with NISH_SHA256 unset calls no kernel on a CPU /proc/cpuinfo names neither SHA-256 instructions nor AVX2 and BMI2 for`,
              calls(hw) === 0,
              hw.stderr
            )
          }
        }

        // The differential: a program hashes each path by argv[1] — sha
        // (FIPS 180-4's five vectors, the padding-edge lengths, then 200 seeded messages
        // of 0..1000 bytes), hmac (hmacSha256 over the same edges and the key edges, then
        // 200 seeded keys of 0..200 bytes and messages of 0..1000), hs256
        // (jwtSignString and verifyString under an HS256 key, the HmacKey path) and pbkdf2
        // (pbkdf2HmacSha256, whose every U_j resumes a hasher with hmacCopySha256) — and
        // Node's OpenSSL-backed crypto, fed the same xorshift32 stream, must print the same
        // lines under NISH_SHA256 unset and soft, with the kernel counted as above. The
        // program is written below, as the other sections here write theirs.
        /** The program's xorshift32 stream: `below` and `bytes` as its Rng has them. */
        const rng = () => {
          let x = 20261103
          const next = () => {
            x = (x ^ (x << 13)) >>> 0
            x = (x ^ (x >>> 17)) >>> 0
            x = (x ^ (x << 5)) >>> 0
            return x
          }
          return {
            below: (bound) => next() % bound,
            bytes: (n) => Buffer.from(Array.from({ length: n }, () => next() & 255)),
          }
        }
        const sha = (b) => crypto.createHash("sha256").update(b).digest("hex")
        const hmac = (k, m) => crypto.createHmac("sha256", k).update(m).digest()
        const b64url = (b) => Buffer.from(b).toString("base64url")
        const fips = [
          "",
          "abc",
          "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq",
          "abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu",
        ]
        // The lengths either side of a padding boundary, forced before the random
        // draws: 55 is the longest message with its padding in one block, 56 the
        // shortest that needs a second, and so on a block along. HMAC's inner hash
        // runs over the 64-byte padded key first, so the same message lengths are
        // its boundaries too; its key lengths either side of 64 are the hashed key.
        const edges = [55, 56, 63, 64, 65, 119, 120, 127, 128, 129]
        const keyEdges = [63, 64, 65, 128]
        /** Node's lines for each mode, from a fresh stream. */
        const wants = {
          sha: (r) => [
            ...fips.map((t) => sha(Buffer.from(t))),
            sha(Buffer.alloc(1000000, 97)),
            ...edges.map((n) => sha(r.bytes(n))),
            ...Array.from({ length: 200 }, () => sha(r.bytes(r.below(1001)))),
          ],
          hmac: (r) => [
            ...edges.map((n) => {
              const key = r.bytes(32)
              return hmac(key, r.bytes(n)).toString("hex")
            }),
            ...keyEdges.map((n) => {
              const key = r.bytes(n)
              return hmac(key, r.bytes(3)).toString("hex")
            }),
            ...Array.from({ length: 200 }, () => {
              const key = r.bytes(r.below(201))
              return hmac(key, r.bytes(r.below(1001))).toString("hex")
            }),
          ],
          hs256: (r) => {
            const key = r.bytes(32)
            return Array.from({ length: 50 }, () => {
              const body = `${b64url('{"alg":"HS256","typ":"JWT"}')}.${b64url(
                `{"sub":"${r.bytes(r.below(300)).toString("hex")}","iat":1700000000,"exp":1700003600}`
              )}`
              return `${body}.${b64url(hmac(key, body))}`
            })
          },
          pbkdf2: (r) =>
            Array.from({ length: 10 }, () => {
              const password = r.bytes(r.below(100))
              const salt = r.bytes(16)
              const iterations = 1 + r.below(500)
              return crypto.pbkdf2Sync(password, salt, iterations, 1 + r.below(80), "sha256").toString("hex")
            }),
        }
        const diffDir = path.join(shaDir, "differential")
        const diffSource = path.join(diffDir, "main.ts")
        fs.mkdirSync(diffDir, { recursive: true })
        fs.writeFileSync(
          diffSource,
          [
            'import { hmacSha256, pbkdf2HmacSha256 } from "nish/crypto/hmac"',
            'import { JWT_ALG_HS256, JWT_MAX_TOKEN, JWT_OK, JwtKey, JwtVerifier, jwtHmacKey, jwtSignString } from "nish/crypto/jwt"',
            'import { sha256 } from "nish/crypto/sha256"',
            'import { Secret, exposeWith, secret, wipe } from "nish:secret"',
            "",
            'const HEX_DIGITS: string = "0123456789abcdef"',
            "",
            "const hexOf = (bytes: u8[]): string => {",
            "  const parts: string[] = []",
            "  for (const b of bytes) {",
            "    const v: i32 = toI32(b)",
            "    parts.push(HEX_DIGITS.substring(v >> 4, (v >> 4) + 1))",
            "    parts.push(HEX_DIGITS.substring(v & 15, (v & 15) + 1))",
            "  }",
            '  return parts.join("")',
            "}",
            "",
            "/** Marsaglia's xorshift32, the steps tests/run.js mirrors. */",
            "class Rng {",
            "  x: u32 = 20261103",
            "  next(): u32 {",
            "    let x: u32 = this.x",
            "    x = x ^ (x << 13)",
            "    x = x ^ (x >>> 17)",
            "    x = x ^ (x << 5)",
            "    this.x = x",
            "    return x",
            "  }",
            "  /** A value in 0 .. bound - 1. */",
            "  below(bound: i32): i32 {",
            "    return toI32(this.next() % toU32(bound))",
            "  }",
            "  /** `n` bytes, one step a byte. */",
            "  bytes(n: i32): u8[] {",
            "    const out: u8[] = new Array<u8>(n)",
            "    for (let i: i32 = 0; i < toI32(out.length); i += 1) {",
            "      out[i] = toU8(this.next() & 255)",
            "    }",
            "    return out",
            "  }",
            "}",
            "",
            "const ascii = (text: string): u8[] => {",
            "  const out: u8[] = []",
            "  for (let i: i32 = 0; i < toI32(text.length); i += 1) {",
            "    out.push(toU8(text.charCodeAt(i)))",
            "  }",
            "  return out",
            "}",
            "",
            "const hexPlain = (plain: u8[], unused: i32): string => hexOf(plain)",
            "",
            "export const main = (): i32 => {",
            '  const mode: string = process.argv.length > 1 ? process.argv[1] : ""',
            "  const rng: Rng = new Rng()",
            `  const edges: i32[] = [${edges.join(", ")}]`,
            `  const keyEdges: i32[] = [${keyEdges.join(", ")}]`,
            '  if (mode === "sha") {',
            '    console.log(hexOf(sha256(ascii(""))))',
            '    console.log(hexOf(sha256(ascii("abc"))))',
            '    console.log(hexOf(sha256(ascii("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"))))',
            "    console.log(",
            "      hexOf(",
            "        sha256(",
            "          ascii(",
            '            "abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu"',
            "          )",
            "        )",
            "      )",
            "    )",
            "    const million: u8[] = new Array<u8>(1000000)",
            "    for (let i: i32 = 0; i < toI32(million.length); i += 1) {",
            "      million[i] = toU8(97)",
            "    }",
            "    console.log(hexOf(sha256(million)))",
            "    for (const n of edges) {",
            "      console.log(hexOf(sha256(rng.bytes(n))))",
            "    }",
            "    for (let i: i32 = 0; i < 200; i += 1) {",
            "      console.log(hexOf(sha256(rng.bytes(rng.below(1001)))))",
            "    }",
            "    return 0",
            "  }",
            '  if (mode === "hmac") {',
            "    for (const n of edges) {",
            "      const key: u8[] = rng.bytes(32)",
            "      console.log(hexOf(hmacSha256(key, rng.bytes(n))))",
            "    }",
            "    for (const n of keyEdges) {",
            "      const key: u8[] = rng.bytes(n)",
            "      console.log(hexOf(hmacSha256(key, rng.bytes(3))))",
            "    }",
            "    for (let i: i32 = 0; i < 200; i += 1) {",
            "      const key: u8[] = rng.bytes(rng.below(201))",
            "      console.log(hexOf(hmacSha256(key, rng.bytes(rng.below(1001)))))",
            "    }",
            "    return 0",
            "  }",
            '  if (mode === "hs256") {',
            "    const raw: Secret<u8[]> = secret(rng.bytes(32))",
            "    const key: JwtKey | null = jwtHmacKey(JWT_ALG_HS256, raw)",
            "    wipe(raw)",
            "    if (key === null) {",
            "      return 1",
            "    }",
            "    const v = new JwtVerifier(JWT_MAX_TOKEN)",
            "    for (let i: i32 = 0; i < 50; i += 1) {",
            '      const token: string | null = jwtSignString(key, `{"sub":"${hexOf(rng.bytes(rng.below(300)))}","iat":1700000000,"exp":1700003600}`)',
            "      if (token === null || v.verifyString(key, token, toI64(1700000000)) !== JWT_OK) {",
            "        key.wipe()",
            "        return 1",
            "      }",
            "      console.log(token)",
            "    }",
            "    key.wipe()",
            "    return 0",
            "  }",
            '  if (mode === "pbkdf2") {',
            "    for (let i: i32 = 0; i < 10; i += 1) {",
            "      const password: Secret<u8[]> = secret(rng.bytes(rng.below(100)))",
            "      const dk: Secret<u8[]> | null = pbkdf2HmacSha256(password, rng.bytes(16), 1 + rng.below(500), 1 + rng.below(80))",
            "      wipe(password)",
            "      if (dk === null) {",
            "        return 1",
            "      }",
            "      console.log(exposeWith(dk, 0, hexPlain))",
            "      wipe(dk)",
            "    }",
            "    return 0",
            "  }",
            "  return 2",
            "}",
            "",
          ].join("\n")
        )
        const built = compileLinkModules("differential", diffDir, [], diffSource)
        const diffExe = path.join(diffDir, "differential.counted")
        const diffLinked = linkCounted(built, diffExe)
        if (diffLinked === null || diffLinked.status !== 0) {
          check(
            "sha256 kernel: the SHA-256/HMAC differential program builds with the kernel counted",
            false,
            diffLinked === null ? built.why : diffLinked.stderr
          )
        } else {
          for (const [mode, want] of Object.entries(wants)) {
            const expectedLines = `${want(rng()).join("\n")}\n`
            for (const { setting, env, kernel } of [
              { setting: "unset", env: unset, kernel: cpuRunsShaKernel },
              { setting: "soft", env: { ...unset, NISH_SHA256: "soft" }, kernel: false },
              ...(cpuHasShaAvx2
                ? [{ setting: "avx2", env: { ...unset, NISH_SHA256: "avx2" }, kernel: true }]
                : []),
            ]) {
              const r = spawnSync(diffExe, [mode], { encoding: "utf8", env, maxBuffer: 1 << 26 })
              const n = calls(r)
              check(
                `sha256 kernel: the ${mode} differential prints Node's lines with NISH_SHA256 ${setting}, calling the kernel ${kernel ? "at least once" : "never"}`,
                r.status === 0 && r.stdout === expectedLines && (kernel ? (n ?? 0) > 0 : n === 0),
                `exit ${r.status}, kernel calls ${n}\n${r.stderr}${r.stdout === expectedLines ? "" : `--- got\n${r.stdout.slice(0, 2000)}--- want\n${expectedLines.slice(0, 2000)}`}`
              )
            }
          }
        }
      }

      // The freestanding `wasm` profile, as the AES section has it: host IR links with
      // runtime-wasm.c, build.sh adds runtime-sha256.c once, and the walker hashes as Node.
      if (has("wasm-ld")) {
        const freeDir = path.join(shaDir, "freestanding")
        fs.mkdirSync(freeDir, { recursive: true })
        const source = path.join(freeDir, "digest.ts")
        fs.writeFileSync(
          source,
          [
            'import { sha256 } from "nish/crypto/sha256"',
            "",
            "export const digestByte = (n: i32, at: i32): i32 => {",
            "  const msg: u8[] = []",
            "  for (let i: i32 = 0; i < n; i += 1) {",
            "    msg.push(toU8(i * 7))",
            "  }",
            "  const d: u8[] = sha256(msg)",
            "  if (at < 0 || at >= toI32(d.length)) {",
            "    return -1",
            "  }",
            "  return toI32(d[at])",
            "}",
            "",
          ].join("\n")
        )
        const ir = path.join(freeDir, "ir")
        const r = spawnNish([source, "-o", `${ir}${path.sep}`], { cwd: root, encoding: "utf8" })
        const lls =
          r.status === 0
            ? fs
                .readdirSync(ir)
                .filter((f) => f.endsWith(".ll"))
                .map((f) => path.join(ir, f))
            : []
        const lowered = lls.some((f) => fs.readFileSync(f, "utf8").includes("@nish_sha256_hw("))
        const wasm = path.join(freeDir, "digest.wasm")
        const linked =
          lls.length > 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  ...lls,
                  "runtime/runtime-wasm.c",
                  "-Wl,--trace-symbol=nish_sha256_hw",
                  "-o",
                  wasm,
                  "--profile",
                  "wasm",
                ],
                { cwd: root, encoding: "utf8" }
              )
            : null
        const definitions =
          linked === null
            ? 0
            : `${linked.stdout}${linked.stderr}`
                .split("\n")
                .filter((l) => /definition of nish_sha256_hw/.test(l)).length
        const lengths = [0, 55, 64, 200]
        const want = lengths.map((n) =>
          [
            ...crypto
              .createHash("sha256")
              .update(Buffer.from(Array.from({ length: n }, (_, i) => (i * 7) & 255)))
              .digest(),
          ].join(",")
        )
        let got = []
        let trapped = ""
        if (linked !== null && linked.status === 0) {
          try {
            const instance = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(wasm)), {
              env: {},
            })
            got = lengths.map((n) =>
              Array.from({ length: 32 }, (_, at) => instance.exports.digestByte(n, at)).join(",")
            )
          } catch (e) {
            trapped = `the module trapped: ${e}\n`
          }
        }
        check(
          "sha256 kernel: the freestanding --profile wasm link of a SHA-256 module compiled for the host adds runtime-sha256.c once, and hashes as Node does",
          lowered &&
            linked.status === 0 &&
            definitions === 1 &&
            trapped === "" &&
            got.join(";") === want.join(";"),
          `${r.stderr}IR calls nish_sha256_hw: ${lowered}\n${linked === null ? "(not linked)" : `${linked.stderr}objects defining nish_sha256_hw: ${definitions}\n`}${trapped}got  ${got.join(";")}\nwant ${want.join(";")}`
        )
      } else {
        skip("sha256 kernel: no wasm-ld, so the freestanding wasm link of a SHA-256 module is not checked")
      }

      if (WASI_SYSROOT && has("wasm-ld")) {
        const program = "sha256_hw_vectors"
        const wasi = compileLinkModules(program, path.join(shaDir, "wasi"), ["--profile", "wasi"])
        const native = compileLinkModules(program, path.join(shaDir, "native"), [])
        const named = wasi.lls.filter((f) => fs.readFileSync(f, "utf8").includes("nish_sha256_"))
        /** The modules linked for wasm32-wasi with both SHA-256 symbols traced. */
        const traced = (lls, out) =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...lls,
              "runtime/runtime.c",
              "-Wl,--trace-symbol=nish_sha256_hw,--trace-symbol=nish_sha256_compress",
              "-o",
              out,
              "--profile",
              "wasi",
            ],
            { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
          )
        const wasm = path.join(shaDir, `${program}.wasm`)
        const linked = wasi.lls.length > 0 ? traced(wasi.lls, wasm) : null
        const control = native.lls.length > 0 ? traced(native.lls, path.join(shaDir, "native.wasm")) : null
        const refs = (r) =>
          r === null
            ? []
            : `${r.stdout}${r.stderr}`.split("\n").filter((l) => /reference to nish_sha256_/.test(l))
        const ran =
          linked !== null && linked.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        check(
          `sha256 kernel: --profile wasi compiles ${program} to IR and a .wasm that reference no nish_sha256_ symbol, and it prints its expected.out`,
          wasi.lls.length > 0 &&
            named.length === 0 &&
            linked.status === 0 &&
            refs(linked).length === 0 &&
            control !== null &&
            control.status === 0 &&
            refs(control).length > 0 &&
            ran !== null &&
            ran.status === 0 &&
            ran.stdout === expected(program),
          `${wasi.why}IR naming one: ${named.join(", ") || "(none)"}\n` +
            `references in the wasi link: ${refs(linked).join("; ") || "(none)"}\n` +
            `references in the control's link (want some): ${refs(control).join("; ") || "(none)"}\n` +
            `${linked === null ? "" : linked.stderr}${ran === null ? "(not run)" : `${ran.stdout}${ran.stderr}`}`
        )
      } else {
        skip(
          "sha256 kernel: no WASI sysroot (set WASI_SYSROOT): the wasm32 build of sha256_hw_vectors is not checked for kernel references"
        )
      }
    }

    // ---- WP38 S10: the ChaCha20 kernel against std/crypto/chacha20poly1305.ts --------------
    // The compiler lowers every call of std/crypto/chacha20poly1305.ts's `chacha20XorInto`
    // to a branch on `nish_chacha20_hw`: runtime-chacha20.c's `nish_chacha20_xor` (eight
    // blocks at once on AVX2, four on NEON) on one arm, the Nish loop on the other, and the
    // Nish loop again when the kernel's guard refuses the call (under four blocks, an
    // offset or window it cannot vouch for), so a bad window takes the Nish loop on either
    // path, which stops at the window's end (WP83 S5; src/features/simd/kernels.ts). `tests/link/chacha20_hw_agree` holds both arms to
    // Node's ChaCha20-Poly1305 and raw ChaCha20 over a seeded corpus whose lengths sit at
    // each of the kernel's block boundaries. It is linked with the kernel wrapped
    // (`-Wl,--wrap`) by a counter that reports its calls on exit, then run with
    // `NISH_CHACHA20` unset and set to `soft`: the two stdouts must be each other's and
    // `expected.out`, the soft run must call no kernel, and where the CPU has the vectors
    // (AVX2 by /proc/cpuinfo, or any AArch64) the unset run must call it. The debug
    // profile links it, for the reason the AES section gives.
    //
    // A wasm32 build has no kernel to branch to, so the lowering is skipped there: a
    // `--profile wasi` build must reference no `nish_chacha20_` symbol, in its IR or in the
    // link, where the native IR linked the same way is the trace's control. The
    // freestanding `wasm` profile links IR compiled for the host, so build.sh adds
    // runtime-chacha20.c for it, whose wasm32 build answers 0, and the Nish loop runs.
    if (!only || "chacha20 kernel wasi chacha20_hw".includes(only)) {
      const ccDir = path.join(buildDir, "chacha20-kernel")
      fs.rmSync(ccDir, { recursive: true, force: true })
      fs.mkdirSync(ccDir, { recursive: true })
      const program = "chacha20_hw_agree"
      const want = fs.readFileSync(path.join(root, "tests", "link", program, "expected.out"), "utf8")
      /** Whether runtime-chacha20.c's resolver picks a vector path on this CPU. */
      const cpuHasChachaVectors =
        (process.arch === "x64" && cpuFeatures.has("avx2")) || process.arch === "arm64"

      if (!HAS_CLANG) {
        skip("chacha20 kernel: no clang to link chacha20_hw_agree against runtime-chacha20.c")
      } else if (process.platform !== "linux") {
        skip(
          `chacha20 kernel: the kernel's calls are counted with GNU ld's --wrap and judged against /proc/cpuinfo, and this host is ${process.platform}`
        )
      } else {
        const counter = path.join(ccDir, "count.c")
        const arr = "struct nish_array"
        const params = `${arr} *state, const ${arr} *src, int32_t src_at, int32_t len, ${arr} *dst, int32_t dst_at`
        fs.writeFileSync(
          counter,
          [
            "#include <stdint.h>",
            "#include <stdio.h>",
            `${arr};`,
            "static unsigned long nish_chacha20_calls;",
            `int32_t __real_nish_chacha20_xor(${params});`,
            `int32_t __wrap_nish_chacha20_xor(${params}) { nish_chacha20_calls++; return __real_nish_chacha20_xor(state, src, src_at, len, dst, dst_at); }`,
            "__attribute__((destructor)) static void nish_chacha20_report(void) {",
            '  fprintf(stderr, "chacha20 kernel calls: %lu\\n", nish_chacha20_calls);',
            "}",
            "",
          ].join("\n")
        )
        const unset = { ...process.env }
        delete unset.NISH_CHACHA20
        const compiled = compileLinkModules(program, path.join(ccDir, program), [])
        const exe = path.join(ccDir, `${program}.counted`)
        const linked =
          compiled.lls.length > 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  ...compiled.lls,
                  "runtime/runtime.c",
                  counter,
                  "-Wl,--wrap=nish_chacha20_xor",
                  "-o",
                  exe,
                  "--profile",
                  "debug",
                ],
                { cwd: root, encoding: "utf8" }
              )
            : null
        if (linked === null || linked.status !== 0) {
          check(
            `chacha20 kernel: ${program} links with the kernel counted`,
            false,
            linked === null ? compiled.why : linked.stderr
          )
        } else {
          const hw = spawnSync(exe, [], { encoding: "utf8", env: unset })
          const soft = spawnSync(exe, [], { encoding: "utf8", env: { ...unset, NISH_CHACHA20: "soft" } })
          /** The count the wrapper printed, or null. */
          const calls = (r) => {
            const m = /^chacha20 kernel calls: (\d+)$/m.exec(r.stderr)
            return m === null ? null : Number(m[1])
          }
          check(
            `chacha20 kernel: ${program} prints the same bytes with NISH_CHACHA20 unset and with NISH_CHACHA20=soft, and they are its expected.out`,
            hw.status === 0 && soft.status === 0 && hw.stdout === soft.stdout && hw.stdout === want,
            `--- NISH_CHACHA20 unset (exit ${hw.status})\n${hw.stdout}${hw.stderr}--- NISH_CHACHA20=soft (exit ${soft.status})\n${soft.stdout}${soft.stderr}`
          )
          check(
            `chacha20 kernel: ${program} under NISH_CHACHA20=soft calls no kernel`,
            calls(soft) === 0,
            soft.stderr
          )
          if (cpuHasChachaVectors) {
            check(
              `chacha20 kernel: ${program} with NISH_CHACHA20 unset calls the kernel, whose vectors this CPU has`,
              (calls(hw) ?? 0) > 0,
              hw.stderr
            )
          } else {
            check(
              `chacha20 kernel: ${program} with NISH_CHACHA20 unset calls no kernel on an x86-64 CPU /proc/cpuinfo names no AVX2 for`,
              calls(hw) === 0,
              hw.stderr
            )
          }
        }
      }

      // The freestanding `wasm` profile: host IR links with runtime-wasm.c, build.sh adds
      // runtime-chacha20.c once, and the Nish loop's keystream is Node's.
      if (has("wasm-ld")) {
        const freeDir = path.join(ccDir, "freestanding")
        fs.mkdirSync(freeDir, { recursive: true })
        const source = path.join(freeDir, "stream.ts")
        fs.writeFileSync(
          source,
          [
            'import { chacha20 } from "nish/crypto/chacha20poly1305"',
            "",
            "export const streamByte = (n: i32, at: i32): i32 => {",
            "  const key: u8[] = []",
            "  for (let i: i32 = 0; i < 32; i += 1) {",
            "    key.push(toU8(i * 5 + 1))",
            "  }",
            "  const nonce: u8[] = []",
            "  for (let i: i32 = 0; i < 12; i += 1) {",
            "    nonce.push(toU8(i * 3 + 2))",
            "  }",
            "  const msg: u8[] = []",
            "  for (let i: i32 = 0; i < n; i += 1) {",
            "    msg.push(toU8(i * 7))",
            "  }",
            "  const out: u8[] | null = chacha20(key, 1, nonce, msg)",
            "  if (out === null || at < 0 || at >= toI32(out.length)) {",
            "    return -1",
            "  }",
            "  return toI32(out[at])",
            "}",
            "",
          ].join("\n")
        )
        const ir = path.join(freeDir, "ir")
        const r = spawnNish([source, "-o", `${ir}${path.sep}`], { cwd: root, encoding: "utf8" })
        const lls =
          r.status === 0
            ? fs
                .readdirSync(ir)
                .filter((f) => f.endsWith(".ll"))
                .map((f) => path.join(ir, f))
            : []
        const lowered = lls.some((f) => fs.readFileSync(f, "utf8").includes("@nish_chacha20_hw("))
        const wasm = path.join(freeDir, "stream.wasm")
        const linked =
          lls.length > 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  ...lls,
                  "runtime/runtime-wasm.c",
                  "-Wl,--trace-symbol=nish_chacha20_hw",
                  "-o",
                  wasm,
                  "--profile",
                  "wasm",
                ],
                { cwd: root, encoding: "utf8" }
              )
            : null
        const definitions =
          linked === null
            ? 0
            : `${linked.stdout}${linked.stderr}`
                .split("\n")
                .filter((l) => /definition of nish_chacha20_hw/.test(l)).length
        const lengths = [0, 63, 256, 520]
        const key = Buffer.from(Array.from({ length: 32 }, (_, i) => (i * 5 + 1) & 255))
        const iv = Buffer.concat([
          Buffer.from([1, 0, 0, 0]),
          Buffer.from(Array.from({ length: 12 }, (_, i) => (i * 3 + 2) & 255)),
        ])
        const expect = lengths.map((n) =>
          [
            ...crypto
              .createCipheriv("chacha20", key, iv)
              .update(Buffer.from(Array.from({ length: n }, (_, i) => (i * 7) & 255))),
          ].join(",")
        )
        let got = []
        let trapped = ""
        if (linked !== null && linked.status === 0) {
          try {
            const instance = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(wasm)), {
              env: {},
            })
            got = lengths.map((n) =>
              Array.from({ length: n }, (_, at) => instance.exports.streamByte(n, at)).join(",")
            )
          } catch (e) {
            trapped = `the module trapped: ${e}\n`
          }
        }
        check(
          "chacha20 kernel: the freestanding --profile wasm link of a ChaCha20 module compiled for the host adds runtime-chacha20.c once, and its keystream is Node's",
          lowered &&
            linked.status === 0 &&
            definitions === 1 &&
            trapped === "" &&
            got.join(";") === expect.join(";"),
          `${r.stderr}IR calls nish_chacha20_hw: ${lowered}\n${linked === null ? "(not linked)" : `${linked.stderr}objects defining nish_chacha20_hw: ${definitions}\n`}${trapped}got  ${got.join(";").slice(0, 400)}\nwant ${expect.join(";").slice(0, 400)}`
        )
      } else {
        skip("chacha20 kernel: no wasm-ld, so the freestanding wasm link of a ChaCha20 module is not checked")
      }

      if (WASI_SYSROOT && has("wasm-ld")) {
        const wasi = compileLinkModules(program, path.join(ccDir, "wasi"), ["--profile", "wasi"])
        const native = compileLinkModules(program, path.join(ccDir, "native"), [])
        const named = wasi.lls.filter((f) => fs.readFileSync(f, "utf8").includes("nish_chacha20_"))
        /** The modules linked for wasm32-wasi with both ChaCha20 symbols traced. */
        const traced = (lls, out) =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...lls,
              "runtime/runtime.c",
              "-Wl,--trace-symbol=nish_chacha20_hw,--trace-symbol=nish_chacha20_xor",
              "-o",
              out,
              "--profile",
              "wasi",
            ],
            { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
          )
        const wasm = path.join(ccDir, `${program}.wasm`)
        const linked = wasi.lls.length > 0 ? traced(wasi.lls, wasm) : null
        const control = native.lls.length > 0 ? traced(native.lls, path.join(ccDir, "native.wasm")) : null
        const refs = (r) =>
          r === null
            ? []
            : `${r.stdout}${r.stderr}`.split("\n").filter((l) => /reference to nish_chacha20_/.test(l))
        const ran =
          linked !== null && linked.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        check(
          `chacha20 kernel: --profile wasi compiles ${program} to IR and a .wasm that reference no nish_chacha20_ symbol, and it prints its expected.out`,
          wasi.lls.length > 0 &&
            named.length === 0 &&
            linked.status === 0 &&
            refs(linked).length === 0 &&
            control !== null &&
            control.status === 0 &&
            refs(control).length > 0 &&
            ran !== null &&
            ran.status === 0 &&
            ran.stdout === want,
          `${wasi.why}IR naming one: ${named.join(", ") || "(none)"}\n` +
            `references in the wasi link: ${refs(linked).join("; ") || "(none)"}\n` +
            `references in the control's link (want some): ${refs(control).join("; ") || "(none)"}\n` +
            `${linked === null ? "" : linked.stderr}${ran === null ? "(not run)" : `${ran.stdout}${ran.stderr}`}`
        )
      } else {
        skip(
          "chacha20 kernel: no WASI sysroot (set WASI_SYSROOT): the wasm32 build of chacha20_hw_agree is not checked for kernel references"
        )
      }
    }

    // ---- WP38 S13: which of the two rounding paths ran --------------------------------------
    // On x86-64 `Math.floor`, `ceil`, `trunc` and `round` run SSE4.1's `roundsd` when the
    // CPU has it and libm's routine when it does not or under `NISH_SIMD=scalar`
    // (runtime-simd.c, #943). Both print the same bytes, so section A's two runs of
    // tests/cases/math_rounding cannot tell them apart. Here it is linked with libm's three
    // routines wrapped by a counter that reports on exit: the default run must call none of
    // them where /proc/cpuinfo names SSE4.1, and the scalar run must call each of them.
    if (!only || "rounding path math_rounding".includes(only)) {
      if (!HAS_CLANG) {
        skip("rounding path: no clang to link math_rounding with libm's rounding counted")
      } else if (process.platform !== "linux" || process.arch !== "x64") {
        skip(
          `rounding path: only x86-64 chooses a path, and its libm calls are counted with GNU ld's --wrap, and this host is ${process.platform} ${process.arch}`
        )
      } else {
        const roundDir = path.join(buildDir, "rounding-path")
        fs.rmSync(roundDir, { recursive: true, force: true })
        fs.mkdirSync(roundDir, { recursive: true })
        const routines = ["floor", "ceil", "trunc"]
        const ll = path.join(roundDir, "math_rounding.ll")
        const counter = path.join(roundDir, "count.c")
        const exe = path.join(roundDir, "math_rounding.counted")
        fs.writeFileSync(
          counter,
          [
            "#include <stdio.h>",
            ...routines.flatMap((f) => [
              `static unsigned long ${f}_calls;`,
              `double __real_${f}(double x);`,
              `double __wrap_${f}(double x) {`,
              `  ${f}_calls++;`,
              `  return __real_${f}(x);`,
              "}",
            ]),
            "__attribute__((destructor)) static void rounding_report(void) {",
            `  fprintf(stderr, "libm calls: %lu %lu %lu\\n", ${routines.map((f) => `${f}_calls`).join(", ")});`,
            "}",
            "",
          ].join("\n")
        )
        const compiled = spawnNish(["tests/cases/math_rounding.ts", "--number-mode", "f64", "-o", ll], {
          cwd: root,
          encoding: "utf8",
          timeout: 60_000,
        })
        const linked =
          compiled.status === 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  ll,
                  "runtime/runtime.c",
                  counter,
                  ...routines.map((f) => `-Wl,--wrap=${f}`),
                  "-o",
                  exe,
                  "--profile",
                  "debug",
                ],
                { cwd: root, encoding: "utf8", timeout: 300_000 }
              )
            : null
        if (linked === null || linked.status !== 0) {
          check(
            "rounding path: math_rounding links with libm's floor, ceil and trunc counted",
            false,
            linked === null ? compiled.stderr : linked.stderr
          )
        } else {
          const want = fs.readFileSync(path.join(root, "tests", "cases", "math_rounding.out"), "utf8")
          const unset = { ...process.env }
          delete unset.NISH_SIMD
          const run = (env) => {
            const r = spawnSync(exe, [], { cwd: root, encoding: "utf8", env, timeout: 60_000 })
            const m = /^libm calls: (\d+) (\d+) (\d+)$/m.exec(r.stderr ?? "")
            return {
              calls: m === null ? null : m.slice(1).map(Number),
              printed: r.status === 0 && r.stdout === want,
              detail: `exit ${r.status}\n${r.stdout}${r.stderr}`,
            }
          }
          const byDefault = run(unset)
          const scalar = run({ ...unset, NISH_SIMD: "scalar" })
          const hasSse41 = /^flags\s*:.*\bsse4_1\b/m.test(fs.readFileSync("/proc/cpuinfo", "utf8"))
          check(
            hasSse41
              ? "rounding path: with NISH_SIMD unset math_rounding prints its .out and calls no libm rounding, on a CPU /proc/cpuinfo says has SSE4.1's roundsd"
              : "rounding path: with NISH_SIMD unset math_rounding prints its .out and calls libm's floor, ceil and trunc, on a CPU /proc/cpuinfo names no SSE4.1 for",
            byDefault.printed &&
              byDefault.calls !== null &&
              byDefault.calls.every((n) => (hasSse41 ? n === 0 : n > 0)),
            byDefault.detail
          )
          check(
            "rounding path: under NISH_SIMD=scalar math_rounding prints its .out and calls libm's floor, ceil and trunc",
            scalar.printed && scalar.calls !== null && scalar.calls.every((n) => n > 0),
            scalar.detail
          )
        }
      }
    }

    // ---- WP38: the CRC-32 kernel against the Nish walk, end to end ------------------------
    // The compiler lowers `Crc32.update`'s call of std/compress/checksum.ts's `crc32Walk` to
    // a branch on `nish_crc32_hw`: runtime-checksum.c's `nish_crc32_update` (PCLMULQDQ
    // folding on x86-64, the ARMv8 CRC32 instructions on AArch64) on one arm, the walk on
    // the other (src/features/simd/kernels.ts). `tests/link/std_compress_crc_paths` holds the checksum to
    // its check value, empty input, gzip trailers and streamed pieces;
    // `tests/link/std_compress_crc_diff` folds 65,552 window CRCs and twelve large ones into
    // its stdout. Each is linked with the kernel wrapped (`-Wl,--wrap`) by a counter that
    // reports its calls on exit, then run with `NISH_CRC32` unset and with
    // `NISH_CRC32=soft`: the two stdouts must be each other's and `expected.out`, the soft
    // run must call no kernel, and where /proc/cpuinfo names the instructions the unset run
    // must call it. The debug profile links them, for the reason the AES section above gives.
    //
    // A wasm32 build has no kernel, so the lowering is skipped there: a `--profile wasi`
    // build names no `nish_crc32_` symbol in its IR or its link, against the native IR
    // linked the same way as the trace's control. IR compiled for the host and linked
    // freestanding (`--profile wasm`) gets runtime-checksum.c from build.sh, whose wasm32
    // build answers 0, and its CRCs must be Node's.
    if (
      !only ||
      "crc32 kernel wasi std_compress_crc_paths std_compress_crc_diff std_compress_gzip_files".includes(only)
    ) {
      const crcDir = path.join(buildDir, "crc32-kernel")
      fs.rmSync(crcDir, { recursive: true, force: true })
      fs.mkdirSync(crcDir, { recursive: true })
      const crcFeatures = new Set(
        (
          (fs.existsSync("/proc/cpuinfo") ? fs.readFileSync("/proc/cpuinfo", "utf8") : "").match(
            /^(flags|Features)\s*:(.*)$/m
          )?.[2] ?? ""
        )
          .trim()
          .split(/\s+/)
      )
      const cpuHasCrc =
        (process.arch === "x64" && crcFeatures.has("pclmulqdq") && crcFeatures.has("sse4_1")) ||
        (process.arch === "arm64" && crcFeatures.has("crc32"))
      /** The modules of tests/link/<program> compiled into a directory of their own, or none and the reason. */
      const compileCrc = (program, dir, flags) => {
        const r = spawnNish(
          [path.join("tests", "link", program, "main.ts"), "-o", `${dir}${path.sep}`, ...flags],
          {
            cwd: root,
            encoding: "utf8",
            env: { ...process.env, ...(WASI_SYSROOT ? { WASI_SYSROOT } : {}) },
          }
        )
        const lls =
          r.status === 0
            ? fs
                .readdirSync(dir)
                .filter((f) => f.endsWith(".ll"))
                .sort()
                .map((f) => path.join(dir, f))
            : []
        return { lls, why: r.status === 0 ? "" : r.stderr }
      }
      const crcPrograms = ["std_compress_crc_paths", "std_compress_crc_diff", "std_compress_gzip_files"]

      if (!HAS_CLANG) {
        skip("crc32 kernel: no clang to link the CRC-32 programs against runtime-checksum.c")
      } else if (process.platform !== "linux") {
        skip(
          `crc32 kernel: the kernel's calls are counted with GNU ld's --wrap and judged against /proc/cpuinfo, and this host is ${process.platform}`
        )
      } else {
        const counter = path.join(crcDir, "count.c")
        fs.writeFileSync(
          counter,
          [
            "#include <stdint.h>",
            "#include <stdio.h>",
            "struct nish_array;",
            "static unsigned long nish_crc32_calls;",
            "uint32_t __real_nish_crc32_update(uint32_t crc, const struct nish_array *buf, int32_t off, int32_t len);",
            "uint32_t __wrap_nish_crc32_update(uint32_t crc, const struct nish_array *buf, int32_t off, int32_t len) {",
            "  nish_crc32_calls++;",
            "  return __real_nish_crc32_update(crc, buf, off, len);",
            "}",
            "__attribute__((destructor)) static void nish_crc32_report(void) {",
            '  fprintf(stderr, "crc32 kernel calls: %lu\\n", nish_crc32_calls);',
            "}",
            "",
          ].join("\n")
        )
        const unset = { ...process.env }
        delete unset.NISH_CRC32
        for (const program of crcPrograms) {
          const compiled = compileCrc(program, path.join(crcDir, program), [])
          const exe = path.join(crcDir, `${program}.counted`)
          const linked =
            compiled.lls.length > 0
              ? spawnSync(
                  "bash",
                  [
                    "scripts/build.sh",
                    ...compiled.lls,
                    "runtime/runtime.c",
                    counter,
                    "-Wl,--wrap=nish_crc32_update",
                    "-o",
                    exe,
                    "--profile",
                    "debug",
                  ],
                  { cwd: root, encoding: "utf8" }
                )
              : null
          if (linked === null || linked.status !== 0) {
            check(
              `crc32 kernel: ${program} links with the kernel counted`,
              false,
              linked === null ? compiled.why : linked.stderr
            )
            continue
          }
          const want = fs.readFileSync(path.join(root, "tests", "link", program, "expected.out"), "utf8")
          const hw = spawnSync(exe, [], { cwd: root, encoding: "utf8", env: unset })
          const soft = spawnSync(exe, [], {
            cwd: root,
            encoding: "utf8",
            env: { ...unset, NISH_CRC32: "soft" },
          })
          /** The count the wrapper printed, or null. */
          const calls = (r) => {
            const m = /^crc32 kernel calls: (\d+)$/m.exec(r.stderr)
            return m === null ? null : Number(m[1])
          }
          check(
            `crc32 kernel: ${program} prints the same bytes with NISH_CRC32 unset and with NISH_CRC32=soft, and they are its expected.out`,
            hw.status === 0 && soft.status === 0 && hw.stdout === soft.stdout && hw.stdout === want,
            `--- NISH_CRC32 unset (exit ${hw.status})\n${hw.stdout}${hw.stderr}--- NISH_CRC32=soft (exit ${soft.status})\n${soft.stdout}${soft.stderr}`
          )
          check(
            `crc32 kernel: ${program} under NISH_CRC32=soft calls no kernel`,
            calls(soft) === 0,
            soft.stderr
          )
          if (cpuHasCrc) {
            check(
              `crc32 kernel: ${program} with NISH_CRC32 unset calls the kernel, which /proc/cpuinfo says this CPU runs`,
              calls(hw) > 0,
              hw.stderr
            )
          } else {
            check(
              `crc32 kernel: ${program} with NISH_CRC32 unset calls no kernel on a CPU /proc/cpuinfo names no CRC instructions for`,
              calls(hw) === 0,
              hw.stderr
            )
          }
        }
      }

      // The targets CI cannot run, compiled: runtime-checksum.c with `-c
      // -ffreestanding` for each, and the object's symbols read back. Darwin on
      // x86-64 and AArch64 selects the kernel (the AArch64 one asks sysctlbyname);
      // i686, ARMv7, big-endian AArch64 and a build whose intrinsic headers are
      // hidden select the stub, which defines `nish_crc32_hw` and
      // `nish_crc32_update` and nothing else, and asks the C library for nothing.
      // A target this clang has no backend for is skipped with its reason.
      const crcNm = ["llvm-nm", "llvm-nm-18"].find(has)
      if (!HAS_CLANG || crcNm === undefined) {
        skip("crc32 kernel: no clang and llvm-nm to compile runtime-checksum.c for the targets CI cannot run")
      } else {
        const xcDir = path.join(crcDir, "cross")
        fs.mkdirSync(xcDir, { recursive: true })
        // The three freestanding headers nish.h includes, and nothing else, for the hidden-header builds.
        const resource = spawnSync("clang", ["-print-resource-dir"], {
          encoding: "utf8",
        }).stdout.trim()
        const bare = path.join(xcDir, "include")
        fs.mkdirSync(bare, { recursive: true })
        for (const f of fs.readdirSync(path.join(resource, "include"))) {
          if (["stdint.h", "stdbool.h", "stddef.h"].includes(f) || /^__stddef_.*\.h$/.test(f)) {
            fs.copyFileSync(path.join(resource, "include", f), path.join(bare, f))
          }
        }
        const stub = {
          defined: ["nish_crc32_hw", "nish_crc32_update"],
          undefined: [],
        }
        const crossTargets = [
          [
            "x86_64-apple-darwin",
            [],
            {
              defined: ["nish_crc32_answer", "nish_crc32_clmul"],
              undefined: ["getenv"],
            },
          ],
          [
            "arm64-apple-darwin",
            [],
            {
              defined: ["nish_crc32_answer", "nish_crc32_arm"],
              undefined: ["getenv", "sysctlbyname"],
            },
          ],
          ["i686-linux-gnu", [], stub],
          ["armv7-linux-gnueabihf", [], stub],
          ["aarch64_be-linux-gnu", [], stub],
          ["x86_64-linux-gnu", ["-nostdinc", "-isystem", bare], stub],
          ["aarch64-linux-gnu", ["-nostdinc", "-isystem", bare], stub],
        ]
        for (const [triple, extra, want] of crossTargets) {
          const hidden = extra.length > 0
          const label = hidden ? `${triple} with the intrinsic headers hidden` : triple
          const obj = path.join(xcDir, `${triple}${hidden ? "-hidden" : ""}.o`)
          const cc = spawnSync(
            "clang",
            [
              "-c",
              "-ffreestanding",
              `--target=${triple}`,
              ...extra,
              "-Iruntime",
              "runtime/runtime-checksum.c",
              "-o",
              obj,
            ],
            { cwd: root, encoding: "utf8" }
          )
          if (
            cc.status !== 0 &&
            /no available targets|unknown target triple|unable to create target/i.test(cc.stderr)
          ) {
            skip(`crc32 kernel: this clang cannot compile for ${triple}: ${cc.stderr.trim().split("\n")[0]}`)
            continue
          }
          if (cc.status !== 0) {
            check(`crc32 kernel: runtime-checksum.c compiles for ${label}`, false, cc.stderr)
            continue
          }
          const nm = spawnSync(crcNm, [obj], { encoding: "utf8" })
          // Mach-O names carry a leading underscore; ELF's do not.
          const name = (n) => (triple.includes("apple") ? n.replace(/^_/, "") : n)
          const syms = nm.stdout
            .split("\n")
            .map((l) => l.trim().split(/\s+/))
            .filter((f) => f.length >= 2)
            .map((f) => ({ type: f[f.length - 2], name: name(f[f.length - 1]) }))
          // The Adler-32 half of the unit is the adler32 kernel section's.
          const defined = syms
            .filter((x) => x.type !== "U" && !x.name.startsWith("nish_adler32_"))
            .map((x) => x.name)
          const undef = syms.filter((x) => x.type === "U").map((x) => x.name)
          const ok =
            want === stub
              ? [...defined].sort().join(" ") === stub.defined.join(" ") && undef.length === 0
              : ["nish_crc32_hw", "nish_crc32_update", ...want.defined].every((n) => defined.includes(n)) &&
                [...undef].sort().join(" ") === want.undefined.join(" ")
          check(
            want === stub
              ? `crc32 kernel: runtime-checksum.c for ${label} is the stub, nish_crc32_hw and nish_crc32_update and nothing it asks for`
              : `crc32 kernel: runtime-checksum.c for ${label} selects the kernel, asking the C library for ${want.undefined.join(" and ")}`,
            nm.status === 0 && ok,
            `defined: ${defined.join(" ")}\nundefined: ${undef.join(" ")}\n${nm.stderr}`
          )
        }
      }

      // The freestanding `wasm` profile: IR compiled for the host calls the kernel behind
      // `nish_crc32_hw`, and build.sh adds runtime-checksum.c for it, once, whose wasm32
      // build answers 0, so the walk runs; held to Node's zlib.crc32. `--trace-symbol`
      // says which objects define `nish_crc32_hw`. checksum.ts's panic message joins
      // strings with `nish_str_concat`, which runtime-wasm.c does not define, so it is
      // left an import that throws: no window here panics. `zlib.crc32` is Node 22.2 on.
      if (has("wasm-ld") && typeof zlib.crc32 === "function") {
        const freeDir = path.join(crcDir, "freestanding")
        fs.mkdirSync(freeDir, { recursive: true })
        const source = path.join(freeDir, "crc.ts")
        fs.writeFileSync(
          source,
          [
            'import { crc32 } from "nish/compress/checksum"',
            "",
            "export const crcOf = (n: i32, seed: i32): i64 => {",
            "  const b: u8[] = new Array<u8>(n)",
            "  for (let i: i32 = 0; i < n; i += 1) {",
            "    if (i < toI32(b.length)) {",
            "      b[i] = toU8(i * seed + (i >> 3))",
            "    }",
            "  }",
            "  return crc32(b, 0, n)",
            "}",
            "",
          ].join("\n")
        )
        const built = spawnNish([source, "-o", `${path.join(freeDir, "ir")}${path.sep}`], {
          cwd: root,
          encoding: "utf8",
        })
        const lls =
          built.status === 0
            ? fs
                .readdirSync(path.join(freeDir, "ir"))
                .filter((f) => f.endsWith(".ll"))
                .map((f) => path.join(freeDir, "ir", f))
            : []
        const lowered = lls.some((f) => fs.readFileSync(f, "utf8").includes("@nish_crc32_hw("))
        const wasm = path.join(freeDir, "crc.wasm")
        const linked =
          lls.length > 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  ...lls,
                  "runtime/runtime-wasm.c",
                  "-Wl,--trace-symbol=nish_crc32_hw,--allow-undefined",
                  "-o",
                  wasm,
                  "--profile",
                  "wasm",
                ],
                { cwd: root, encoding: "utf8" }
              )
            : null
        const definitions =
          linked === null
            ? 0
            : `${linked.stdout}${linked.stderr}`
                .split("\n")
                .filter((l) => /definition of nish_crc32_hw/.test(l)).length
        const crcCases = [
          [0, 3],
          [9, 7],
          [100, 11],
          [5000, 13],
        ]
        const want = crcCases.map(([n, start]) =>
          zlib.crc32(Buffer.from(Array.from({ length: n }, (_, i) => (i * start + (i >> 3)) & 255)))
        )
        let got = []
        let trapped = ""
        if (linked !== null && linked.status === 0) {
          try {
            const env = snakeKeys({
              nishStrConcat: () => {
                throw new Error("a window panicked")
              },
            })
            const instance = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(wasm)), { env })
            got = crcCases.map(([n, start]) => Number(instance.exports.crcOf(n, start)))
          } catch (e) {
            trapped = `the module trapped: ${e}\n`
          }
        }
        check(
          "crc32 kernel: the freestanding --profile wasm link of a CRC-32 module compiled for the host links runtime-checksum.c once, and its CRCs are Node's",
          lowered &&
            linked.status === 0 &&
            definitions === 1 &&
            trapped === "" &&
            got.join(",") === want.join(","),
          `${built.stderr}IR calls nish_crc32_hw: ${lowered}\n${linked === null ? "(not linked)" : `${linked.stderr}objects defining nish_crc32_hw: ${definitions}\n`}${trapped}got  ${got.join(",")}\nwant ${want.join(",")}`
        )
      } else {
        skip(
          has("wasm-ld")
            ? "crc32 kernel: this Node has no zlib.crc32, so the freestanding wasm link of a CRC-32 module is not checked"
            : "crc32 kernel: no wasm-ld, so the freestanding wasm link of a CRC-32 module is not checked"
        )
      }

      if (WASI_SYSROOT && has("wasm-ld")) {
        const program = "std_compress_crc_paths"
        const wasi = compileCrc(program, path.join(crcDir, "wasi"), ["--profile", "wasi"])
        const native = compileCrc(program, path.join(crcDir, "native"), [])
        const named = wasi.lls.filter((f) => fs.readFileSync(f, "utf8").includes("nish_crc32_"))
        /** The modules linked for wasm32-wasi with the CRC-32 symbols traced. */
        const traced = (lls, out) =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...lls,
              "runtime/runtime.c",
              "-Wl,--trace-symbol=nish_crc32_hw,--trace-symbol=nish_crc32_update",
              "-o",
              out,
              "--profile",
              "wasi",
            ],
            { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
          )
        const wasm = path.join(crcDir, `${program}.wasm`)
        const linked = wasi.lls.length > 0 ? traced(wasi.lls, wasm) : null
        const control = native.lls.length > 0 ? traced(native.lls, path.join(crcDir, "native.wasm")) : null
        const refs = (r) =>
          r === null
            ? []
            : `${r.stdout}${r.stderr}`.split("\n").filter((l) => /reference to nish_crc32_/.test(l))
        const ran =
          linked !== null && linked.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        const want = fs.readFileSync(path.join(root, "tests", "link", program, "expected.out"), "utf8")
        check(
          `crc32 kernel: --profile wasi compiles ${program} to IR and a .wasm that reference no nish_crc32_ symbol, and it prints its expected.out`,
          wasi.lls.length > 0 &&
            named.length === 0 &&
            linked.status === 0 &&
            refs(linked).length === 0 &&
            control !== null &&
            control.status === 0 &&
            refs(control).length > 0 &&
            ran !== null &&
            ran.status === 0 &&
            ran.stdout === want,
          `${wasi.why}IR naming one: ${named.join(", ") || "(none)"}\n` +
            `references in the wasi link: ${refs(linked).join("; ") || "(none)"}\n` +
            `references in the control's link (want some): ${refs(control).join("; ") || "(none)"}\n` +
            `${linked === null ? "" : linked.stderr}${ran === null ? "(not run)" : `${ran.stdout}${ran.stderr}`}`
        )
      } else {
        skip(
          "crc32 kernel: no WASI sysroot (set WASI_SYSROOT): the wasm32 build of std_compress_crc_paths is not checked for kernel references"
        )
      }
    }

    // `adler32Update`'s call of checksum.ts's `adler32Walk` is lowered the same way, to a
    // branch on `nish_adler32_hw`: runtime-checksum.c's `nish_adler32_update` (SSSE3 on
    // x86-64, NEON on AArch64) on one arm, the walk on the other.
    // `tests/link/std_compress_adler_paths` holds the checksum to its check value, empty
    // input, zlib trailers, the 5552-byte stretch edges and streamed pieces;
    // `tests/link/std_compress_adler_diff` folds 69,648 window checksums and 48 large ones
    // into its stdout. Each is counted and run as the CRC-32 programs are, under
    // `NISH_ADLER32`; the targets CI cannot run are compiled the same way, and a
    // `--profile wasi` build names no `nish_adler32_` symbol.
    if (!only || "adler32 kernel wasi std_compress_adler_paths std_compress_adler_diff".includes(only)) {
      const adlerDir = path.join(buildDir, "adler32-kernel")
      fs.rmSync(adlerDir, { recursive: true, force: true })
      fs.mkdirSync(adlerDir, { recursive: true })
      const cpuHasAdler =
        (process.arch === "x64" && cpuFeatures.has("ssse3")) ||
        (process.arch === "arm64" && (cpuFeatures.has("asimd") || cpuFeatures.has("neon")))

      if (!HAS_CLANG) {
        skip("adler32 kernel: no clang to link the Adler-32 programs against runtime-checksum.c")
      } else if (process.platform !== "linux") {
        skip(
          `adler32 kernel: the kernel's calls are counted with GNU ld's --wrap and judged against /proc/cpuinfo, and this host is ${process.platform}`
        )
      } else {
        const counter = path.join(adlerDir, "count.c")
        fs.writeFileSync(
          counter,
          [
            "#include <stdint.h>",
            "#include <stdio.h>",
            "struct nish_array;",
            "static unsigned long nish_adler32_calls;",
            "uint32_t __real_nish_adler32_update(uint32_t adler, const struct nish_array *buf, int32_t off, int32_t len);",
            "uint32_t __wrap_nish_adler32_update(uint32_t adler, const struct nish_array *buf, int32_t off, int32_t len) {",
            "  nish_adler32_calls++;",
            "  return __real_nish_adler32_update(adler, buf, off, len);",
            "}",
            "__attribute__((destructor)) static void nish_adler32_report(void) {",
            '  fprintf(stderr, "adler32 kernel calls: %lu\\n", nish_adler32_calls);',
            "}",
            "",
          ].join("\n")
        )
        const unset = { ...process.env }
        delete unset.NISH_ADLER32
        for (const program of ["std_compress_adler_paths", "std_compress_adler_diff"]) {
          const compiled = compileLinkModules(program, path.join(adlerDir, program), [])
          const exe = path.join(adlerDir, `${program}.counted`)
          const linked =
            compiled.lls.length > 0
              ? spawnSync(
                  "bash",
                  [
                    "scripts/build.sh",
                    ...compiled.lls,
                    "runtime/runtime.c",
                    counter,
                    "-Wl,--wrap=nish_adler32_update",
                    "-o",
                    exe,
                    "--profile",
                    "debug",
                  ],
                  { cwd: root, encoding: "utf8" }
                )
              : null
          if (linked === null || linked.status !== 0) {
            check(
              `adler32 kernel: ${program} links with the kernel counted`,
              false,
              linked === null ? compiled.why : linked.stderr
            )
            continue
          }
          const want = fs.readFileSync(path.join(root, "tests", "link", program, "expected.out"), "utf8")
          const hw = spawnSync(exe, [], { cwd: root, encoding: "utf8", env: unset })
          const soft = spawnSync(exe, [], {
            cwd: root,
            encoding: "utf8",
            env: { ...unset, NISH_ADLER32: "soft" },
          })
          /** The count the wrapper printed, or null. */
          const calls = (r) => {
            const m = /^adler32 kernel calls: (\d+)$/m.exec(r.stderr)
            return m === null ? null : Number(m[1])
          }
          check(
            `adler32 kernel: ${program} prints the same bytes with NISH_ADLER32 unset and with NISH_ADLER32=soft, and they are its expected.out`,
            hw.status === 0 && soft.status === 0 && hw.stdout === soft.stdout && hw.stdout === want,
            `--- NISH_ADLER32 unset (exit ${hw.status})\n${hw.stdout}${hw.stderr}--- NISH_ADLER32=soft (exit ${soft.status})\n${soft.stdout}${soft.stderr}`
          )
          check(
            `adler32 kernel: ${program} under NISH_ADLER32=soft calls no kernel`,
            calls(soft) === 0,
            soft.stderr
          )
          if (cpuHasAdler) {
            check(
              `adler32 kernel: ${program} with NISH_ADLER32 unset calls the kernel, which /proc/cpuinfo says this CPU runs`,
              calls(hw) > 0,
              hw.stderr
            )
          } else {
            check(
              `adler32 kernel: ${program} with NISH_ADLER32 unset calls no kernel on a CPU /proc/cpuinfo names no SSSE3 or NEON for`,
              calls(hw) === 0,
              hw.stderr
            )
          }
        }
      }

      // The targets CI cannot run, as for CRC-32 above: Darwin on x86-64 and AArch64
      // selects the kernel, which asks the C library for nothing the CRC-32 kernel does
      // not; the rest select the stub, whose Adler-32 half is `nish_adler32_hw` and
      // `nish_adler32_update` alone.
      const adlerNm = ["llvm-nm", "llvm-nm-18"].find(has)
      if (!HAS_CLANG || adlerNm === undefined) {
        skip(
          "adler32 kernel: no clang and llvm-nm to compile runtime-checksum.c for the targets CI cannot run"
        )
      } else {
        const xcDir = path.join(adlerDir, "cross")
        fs.mkdirSync(xcDir, { recursive: true })
        const resource = spawnSync("clang", ["-print-resource-dir"], { encoding: "utf8" }).stdout.trim()
        const bare = path.join(xcDir, "include")
        fs.mkdirSync(bare, { recursive: true })
        for (const f of fs.readdirSync(path.join(resource, "include"))) {
          if (["stdint.h", "stdbool.h", "stddef.h"].includes(f) || /^__stddef_.*\.h$/.test(f)) {
            fs.copyFileSync(path.join(resource, "include", f), path.join(bare, f))
          }
        }
        const stub = ["nish_adler32_hw", "nish_adler32_update"]
        const crossTargets = [
          ["x86_64-apple-darwin", [], ["nish_adler32_answer", "nish_adler32_ssse3"]],
          ["arm64-apple-darwin", [], ["nish_adler32_answer", "nish_adler32_neon"]],
          ["i686-linux-gnu", [], stub],
          ["armv7-linux-gnueabihf", [], stub],
          ["aarch64_be-linux-gnu", [], stub],
          ["x86_64-linux-gnu", ["-nostdinc", "-isystem", bare], stub],
          ["aarch64-linux-gnu", ["-nostdinc", "-isystem", bare], stub],
        ]
        for (const [triple, extra, want] of crossTargets) {
          const hidden = extra.length > 0
          const label = hidden ? `${triple} with the intrinsic headers hidden` : triple
          const obj = path.join(xcDir, `${triple}${hidden ? "-hidden" : ""}.o`)
          const cc = spawnSync(
            "clang",
            [
              "-c",
              "-ffreestanding",
              `--target=${triple}`,
              ...extra,
              "-Iruntime",
              "runtime/runtime-checksum.c",
              "-o",
              obj,
            ],
            { cwd: root, encoding: "utf8" }
          )
          if (
            cc.status !== 0 &&
            /no available targets|unknown target triple|unable to create target/i.test(cc.stderr)
          ) {
            skip(
              `adler32 kernel: this clang cannot compile for ${triple}: ${cc.stderr.trim().split("\n")[0]}`
            )
            continue
          }
          if (cc.status !== 0) {
            check(`adler32 kernel: runtime-checksum.c compiles for ${label}`, false, cc.stderr)
            continue
          }
          const nm = spawnSync(adlerNm, [obj], { encoding: "utf8" })
          // Mach-O names carry a leading underscore; ELF's do not.
          const name = (n) => (triple.includes("apple") ? n.replace(/^_/, "") : n)
          const syms = nm.stdout
            .split("\n")
            .map((l) => l.trim().split(/\s+/))
            .filter((f) => f.length >= 2)
            .map((f) => ({ type: f[f.length - 2], name: name(f[f.length - 1]) }))
          const defined = syms
            .filter((x) => x.type !== "U" && x.name.startsWith("nish_adler32_"))
            .map((x) => x.name)
            .sort()
          const ok =
            want === stub
              ? defined.join(" ") === stub.join(" ")
              : ["nish_adler32_hw", "nish_adler32_update", ...want].every((n) => defined.includes(n))
          check(
            want === stub
              ? `adler32 kernel: runtime-checksum.c for ${label} is the stub, nish_adler32_hw and nish_adler32_update and no other nish_adler32_ symbol`
              : `adler32 kernel: runtime-checksum.c for ${label} selects the kernel, ${want[1]}`,
            nm.status === 0 && ok,
            `nish_adler32_ symbols: ${defined.join(" ")}\n${nm.stderr}`
          )
        }
      }

      if (WASI_SYSROOT && has("wasm-ld")) {
        const program = "std_compress_adler_paths"
        const wasi = compileLinkModules(program, path.join(adlerDir, "wasi"), ["--profile", "wasi"])
        const native = compileLinkModules(program, path.join(adlerDir, "native"), [])
        const named = wasi.lls.filter((f) => fs.readFileSync(f, "utf8").includes("nish_adler32_"))
        /** The modules linked for wasm32-wasi with the Adler-32 symbols traced. */
        const traced = (lls, out) =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...lls,
              "runtime/runtime.c",
              "-Wl,--trace-symbol=nish_adler32_hw,--trace-symbol=nish_adler32_update",
              "-o",
              out,
              "--profile",
              "wasi",
            ],
            { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
          )
        const wasm = path.join(adlerDir, `${program}.wasm`)
        const linked = wasi.lls.length > 0 ? traced(wasi.lls, wasm) : null
        const control = native.lls.length > 0 ? traced(native.lls, path.join(adlerDir, "native.wasm")) : null
        const refs = (r) =>
          r === null
            ? []
            : `${r.stdout}${r.stderr}`.split("\n").filter((l) => /reference to nish_adler32_/.test(l))
        const ran =
          linked !== null && linked.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : null
        const want = fs.readFileSync(path.join(root, "tests", "link", program, "expected.out"), "utf8")
        check(
          `adler32 kernel: --profile wasi compiles ${program} to IR and a .wasm that reference no nish_adler32_ symbol, and it prints its expected.out`,
          wasi.lls.length > 0 &&
            named.length === 0 &&
            linked.status === 0 &&
            refs(linked).length === 0 &&
            control !== null &&
            control.status === 0 &&
            refs(control).length > 0 &&
            ran !== null &&
            ran.status === 0 &&
            ran.stdout === want,
          `${wasi.why}IR naming one: ${named.join(", ") || "(none)"}\n` +
            `references in the wasi link: ${refs(linked).join("; ") || "(none)"}\n` +
            `references in the control's link (want some): ${refs(control).join("; ") || "(none)"}\n` +
            `${linked === null ? "" : linked.stderr}${ran === null ? "(not run)" : `${ran.stdout}${ran.stderr}`}`
        )
      } else {
        skip(
          "adler32 kernel: no WASI sysroot (set WASI_SYSROOT): the wasm32 build of std_compress_adler_paths is not checked for kernel references"
        )
      }
    }
  }
}

export const nishSimdSections = () => {
  if (!picks("nishSimd")) {
    return
  }
  // WP38 S3: `nish:simd` three ways. Each `simd_*` program with a `.out` is linked
  // natively, built with `--profile wasi` and run under Node's WASI where a
  // sysroot is installed, and run from source under `runtime/nish.mjs` (or, one
  // that zero-fills vectors, as `--emit-ts` writes it), where a vector is a typed
  // array; all three must print the `.out` section A holds the
  // native build to. Then the out-of-range load panics with the same words on
  // both sides, an exported function with a vector in its signature is left out
  // of the C header and the `.d.ts` with a comment naming the type, and no
  // golden names a target's intrinsic: the lowering is generic IR.
  if (!only || "nish:simd".includes(only) || only.includes("simd")) {
    const simdDir = path.join(buildDir, "nish-simd")
    fs.rmSync(simdDir, { recursive: true, force: true })
    fs.mkdirSync(simdDir, { recursive: true })
    const wasi = WASI_SYSROOT && has("wasm-ld")
    const programs = fs
      .readdirSync(casesDir)
      .filter((f) => /^simd_.*\.out$/.test(f))
      .map((f) => f.slice(0, -".out".length))
    check(
      "simd: the section finds the simd_* programs with a .out",
      programs.length >= 3,
      programs.join(", ")
    )
    // Each slot of a `new Array<V>(n)` is a fresh zero vector, which only the
    // `--emit-ts` route can build: its rewriter reads the element type.
    const zeroFilled = new Set(["simd_zero_fill"])
    for (const name of programs) {
      const want = fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8")
      const exe = buildCaseIn(simdDir, name)
      if (exe !== null) {
        const native = spawnSync(exe, [], { cwd: root, encoding: "utf8" })
        check(`${name}: native prints the .out`, native.status === 0 && native.stdout === want, shown(native))
      }
      if (zeroFilled.has(name)) {
        // `new Array<V>(n)` has holes under the prelude, which sees no type
        // argument (docs/RUN_UNDER_NODE.md): Node runs it as `--emit-ts` writes it.
        const out = path.join(simdDir, `ts_${name}`)
        const emitted = spawnNish([path.join(casesDir, `${name}.ts`), "--emit-ts", out + path.sep], {
          cwd: root,
          encoding: "utf8",
        })
        const node =
          emitted.status === 0
            ? spawnSync("node", [...emitTsNodeFlags, path.join(out, "entry.ts")], {
                cwd: root,
                encoding: "utf8",
              })
            : emitted
        check(
          `${name}: written by --emit-ts, runs under Node and prints the native .out`,
          emitted.status === 0 && node.status === 0 && node.stdout === want,
          `--- native (.out)\n${want}--- node\n${shown(node)}`
        )
      } else {
        const node = runCaseUnderPrelude(name, [])
        check(
          `${name}: runs under runtime/nish.mjs and prints the native .out`,
          node.status === 0 && node.stdout === want,
          `--- native (.out)\n${want}--- node\n${shown(node)}`
        )
      }
      if (wasi) {
        const wasm = path.join(simdDir, `${name}.wasm`)
        const built = spawnNish(
          [
            path.join(casesDir, `${name}.ts`),
            "-o",
            path.join(simdDir, `wasi_${name}`) + path.sep,
            "--link",
            wasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8" }
        )
        const run =
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : built
        check(
          `${name}: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints the native .out under Node's WASI`,
          built.status === 0 && run.status === 0 && run.stdout === want,
          shown(run)
        )
      }
    }
    if (!wasi) {
      skip(
        `skipped: simd: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi builds of simd_* are not run`
      )
    }

    // An access out of range panics before it reads or writes, naming the first
    // index past the end (a negative one as the unsigned value `xs[i]` names
    // too) and the length, natively and under runtime/nish.mjs alike.
    const oobCases = [
      ["simd_access_oob", "a load whose last lane is past the end", "5\n", "index out of range: 5 >= 5"],
      [
        "simd_access_oob_first",
        "a load whose first lane is past the end",
        "4\n",
        "index out of range: 6 >= 5",
      ],
      [
        "simd_access_oob_negative",
        "a load at a negative index",
        "2\n",
        "index out of range: 18446744073709551615 >= 5",
      ],
      ["simd_store_oob", "a store whose last lane is past the end", "7\n", "index out of range: 5 >= 5"],
      [
        "simd_access_oob_guard",
        "a load a too-short loop guard does not prove",
        "1\n2\n3\n",
        "index out of range: 6 >= 6",
      ],
      [
        "simd_access_oob_resized",
        "a load after a call that shrinks the array its guard proved",
        "4\n",
        "index out of range: 3 >= 2",
      ],
      [
        "simd_access_oob_unfloored",
        "a load under `i <= n - 16` with `i` not known non-negative",
        "3\n",
        "index out of range: 18446744073709551615 >= 20",
      ],
      [
        "simd_access_oob_loop_pop",
        "a load after a `pop` in the loop its hoisted guard proved",
        "1\n",
        "index out of range: 4 >= 4",
      ],
      [
        "simd_access_oob_alias_pop",
        "a load after its array shrinks through a second handle",
        "4\n",
        "index out of range: 3 >= 2",
      ],
      [
        "simd_access_oob_field_swap",
        "a load of a field array a method replaced after the guard",
        "4\n",
        "index out of range: 3 >= 2",
      ],
      [
        "simd_access_oob_strict",
        "a load a strict guard one lane short does not prove",
        "1\n2\n3\n",
        "index out of range: 6 >= 6",
      ],
      [
        "simd_access_oob_below",
        "a load `i <= n - 2` with `n < xs.length` does not prove",
        "1\n2\n3\n",
        "index out of range: 6 >= 6",
      ],
      [
        "simd_access_oob_huge_offset",
        "a load at `i + c` whose last lane is past INT_MAX",
        "1\n",
        "index out of range: 2147483640 >= 3",
      ],
      [
        "simd_access_oob_huge_literal",
        "a load at a literal whose last lane is past INT_MAX",
        "1\n",
        "index out of range: 2147483640 >= 3",
      ],
    ]
    for (const [name, what, stdout, words] of oobCases) {
      const exe = buildCaseIn(simdDir, name)
      if (exe !== null) {
        const native = spawnSync(exe, [], { cwd: root, encoding: "utf8" })
        check(
          `${name}: ${what} panics natively, after the access before it`,
          native.status !== 0 && native.stdout === stdout && native.stderr.includes(words),
          shown(native)
        )
      }
      const node = runCaseUnderPrelude(name, [])
      check(
        `${name}: ${what} panics under runtime/nish.mjs with the native words`,
        node.status !== 0 && node.stdout === stdout && node.stderr.includes(words),
        shown(node)
      )
    }

    // The sidecars spell no vector: a function with one anywhere in its
    // signature, as a parameter, a result, an array's element or a `Result` arm,
    // is skipped by the header, the Node-API shim and the wasm loader, each with
    // a comment naming the type; a class holding one at any depth -- a field, a
    // `Result` arm, an array's element, another class -- is opaque in the
    // header, as a `Map` holder is, and no `Result` over one is defined.
    const lib = path.join(simdDir, "lib.ts")
    fs.writeFileSync(
      lib,
      'import { i32x4, u8x16, f64x2, extract, splatI32x4, splatU8x16, splatF64x2 } from "nish:simd";\n' +
        "export class Holder { n: i32; v: i32x4; constructor(n: i32) { this.n = n; this.v = splatI32x4(n) } }\n" +
        "export class InResult { n: i32; r: Result<u8x16, string>; constructor(n: i32) { this.n = n; this.r = Ok(splatU8x16(1)) } }\n" +
        "export class InArray { n: i32; a: u8x16[]; constructor(n: i32) { this.n = n; this.a = [splatU8x16(1)] } }\n" +
        "export class Nested { n: i32; h: InResult; constructor(n: i32) { this.n = n; this.h = new InResult(n) } }\n" +
        'export const pair = (x: f64): Result<f64x2, string> => x > 0 ? Ok(splatF64x2(x)) : Err("neg");\n' +
        "export const peekNested = (h: Nested): i32 => h.n;\n" +
        "export const first = (v: i32x4): i32 => extract(v, 0);\n" +
        "export const make = (x: i32): i32x4 => splatI32x4(x);\n" +
        "export const sum = (vs: i32x4[]): i32 => extract(vs[0], 0);\n" +
        "export const peek = (h: Holder): i32 => h.n;\n" +
        "export const twice = (x: i32): i32 => x * 2;\n"
    )
    const header = path.join(simdDir, "lib.h")
    const dts = path.join(simdDir, "lib.d.ts")
    const napi = path.join(simdDir, "lib_napi.c")
    const sides = spawnNish(
      [
        lib,
        "-o",
        path.join(simdDir, "lib.ll"),
        "--emit-header",
        header,
        "--emit-dts",
        dts,
        "--emit-napi",
        napi,
      ],
      { cwd: root, encoding: "utf8" }
    )
    const read = (f) => (sides.status === 0 ? fs.readFileSync(f, "utf8") : "")
    const h = read(header)
    const d = read(dts)
    const m = read(path.join(simdDir, "lib.mjs"))
    const n = read(napi)
    const code = h.replace(/\/\*[\s\S]*?\*\//g, "")
    check(
      "simd: --emit-header leaves out a vector parameter, result, array of vectors and Result over one, naming each, and makes a holder at any depth opaque",
      sides.status === 0 &&
        h.includes("int32_t twice(int32_t x);") &&
        h.includes("int32_t peek(struct Holder *h);") &&
        h.includes("typedef struct Holder Holder;") &&
        !/struct Holder \{/.test(code) &&
        !/\b(first|make|sum)\(/.test(code) &&
        h.includes("first(v: i32x4): number: not declared") &&
        h.includes("make(x: number): i32x4: not declared") &&
        h.includes("sum(vs: i32x4[]): number: not declared") &&
        ["InResult", "InArray", "Nested"].every(
          (c) => h.includes(`typedef struct ${c} ${c};`) && !new RegExp(`struct ${c} \\{`).test(code)
        ) &&
        h.includes("int32_t peekNested(struct Nested *h);") &&
        !/\bpair\(/.test(code) &&
        h.includes("pair(x: number): Result<f64x2, string>: not declared") &&
        !/nish_result/.test(code),
      `${shown(sides)}\n--- lib.h\n${h}`
    )
    check(
      "simd: --emit-napi bridges none of the vector signatures, naming the type, nor a class that holds one",
      sides.status === 0 &&
        n.includes('{"twice", nish_shim_sync_twice}') &&
        !/nish_shim_sync_(first|make|sum)\b/.test(n) &&
        n.includes("first(v: i32x4): number -- not bridged: parameter 1 (v) is i32x4") &&
        n.includes("make(x: number): i32x4 -- not bridged: it returns i32x4") &&
        n.includes("sum(vs: i32x4[]): number -- not bridged: parameter 1 (vs) is i32x4[]") &&
        !/nish_shim_sync_pair\b/.test(n) &&
        n.includes(
          "pair(x: number): Result<f64x2, string> -- not bridged: it returns Result<f64x2, string>"
        ) &&
        !/nish_shim_sync_peek(Nested)?\b/.test(n) &&
        n.includes("peek(h: Holder): number -- not bridged: parameter 1 (h) is Holder") &&
        n.includes("peekNested(h: Nested): number -- not bridged: parameter 1 (h) is Nested"),
      `${shown(sides)}\n--- lib_napi.c\n${n}`
    )
    check(
      "simd: --emit-dts and its wasm loader export none of the vector signatures, naming the type, nor a class that holds one",
      sides.status === 0 &&
        d.includes("twice(x: number): number;") &&
        m.includes("twice: raw.twice") &&
        !/\b(first|make|sum): raw\./.test(m) &&
        d.includes("argument 1 (v) is `i32x4`, a `nish:simd` vector") &&
        d.includes("the result is `i32x4`, a `nish:simd` vector") &&
        d.includes("sum(vs: i32x4[]): number  -- not exported to JS") &&
        !/\bpair: raw\./.test(m) &&
        d.includes("the result is `Result<f64x2, string>`, which holds a `nish:simd` vector") &&
        !/\bpeek(Nested)?: raw\./.test(m) &&
        d.includes(
          "peek(h: Holder): number  -- not exported to JS: argument 1 (h) is `Holder`, which holds a `nish:simd` vector"
        ) &&
        d.includes(
          "peekNested(h: Nested): number  -- not exported to JS: argument 1 (h) is `Nested`, which holds a `nish:simd` vector"
        ),
      `${shown(sides)}\n--- lib.d.ts\n${d}\n--- lib.mjs\n${m}`
    )

    // Generic IR only: LLVM picks the instructions for the target it is given.
    const named = fs
      .readdirSync(casesDir)
      .filter((f) => /^simd_.*\.ll$/.test(f))
      .filter((f) => /llvm\.(x86|aarch64)\./.test(fs.readFileSync(path.join(casesDir, f), "utf8")))
    check(
      "simd: no simd_*.ll golden calls an llvm.x86. or llvm.aarch64. intrinsic",
      named.length === 0,
      named.join(", ")
    )

    // Diagnostics S3: NL9029 and NL9030 name a `nish:simd` rewrite for the two
    // loop shapes LLVM leaves scalar at -O2: a floating-point sum, which it keeps
    // in source order, and a search with an early exit. Each warned program has a
    // rewrite beside it (`<name>_simd`), and the claim the warning makes is pinned
    // on the IR itself: after `opt -O2`, no warned function holds a vector, each
    // rewritten one does, and the pair prints the same .out. `simd_hint_quiet`
    // holds the loops the hints leave alone, two of them because LLVM vectorises
    // them already, which it is held to here as well.
    {
      const hintDir = path.join(buildDir, "simd-hints")
      fs.mkdirSync(hintDir, { recursive: true })
      // Any vector type, fixed or scalable, so a warned loop LLVM widened to
      // `<8 x float>` or `<vscale x 4 x i32>` counts as vectorised too.
      const VECTOR = /<(vscale x )?\d+ x [a-z0-9]+>/
      const hinted = (name, extra) => {
        const r = spawnNish(
          [path.join(casesDir, `${name}.ts`), "-o", path.join(hintDir, `${name}.ll`), "--json", ...extra],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        const found = diagnosticsOf(r.stdout).filter((finding) => finding.severity === "performance")
        return {
          r,
          found,
          line: found.map((finding) => `${finding.code}@${finding.line}`).join(" "),
        }
      }
      const optimised = (name) => {
        const o = spawnSync(
          "opt",
          ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(hintDir, `${name}.ll`)],
          {
            encoding: "utf8",
          }
        )
        return (fn) => {
          const body =
            o.status === 0
              ? (o.stdout.match(new RegExp(`define[^\\n]*@${fn}\\b[\\s\\S]*?\\n}`))?.[0] ?? "")
              : ""
          return {
            body,
            vector: body !== "" && VECTOR.test(body),
            error: o.status === 0 ? "" : String(o.stderr),
          }
        }
      }
      const PAIRS = [
        {
          warned: "simd_hint_sum",
          want: "NL9029@8 NL9029@16",
          scalar: ["total", "totalF32"],
        },
        {
          warned: "simd_hint_find",
          want: "NL9030@6 NL9030@15 NL9030@25",
          // `hasByte` is warned for its own loop; its rewrite calls `find`, so
          // it holds a vector once opt -O2 inlines `find` into it.
          scalar: ["find", "findI32", "hasByte"],
        },
      ]
      for (const { warned, want, scalar } of PAIRS) {
        const rewrite = `${warned}_simd`
        const w = hinted(warned, [])
        const s = hinted(rewrite, [])
        check(
          `${warned}: each loop gets its nish:simd hint (${want}), and ${rewrite} gets none`,
          w.r.status === 0 && w.line === want && s.r.status === 0 && s.line === "",
          `${shown(w.r)}\nfound ${w.line}\n${rewrite}: ${s.line}`
        )
        if (has("opt") && w.r.status === 0 && s.r.status === 0) {
          const wo = optimised(warned)
          const so = optimised(rewrite)
          const shape = (found, vector) => {
            if (!found) {
              return "missing"
            }
            return vector ? "vector" : "scalar"
          }
          const kept = scalar.map((fn) => ({ fn, w: wo(fn), s: so(fn) }))
          check(
            `${warned}: after opt -O2 no warned loop holds a vector, and each of ${rewrite}'s rewrites does`,
            kept.every((k) => k.w.body !== "" && !k.w.vector && k.s.vector),
            kept
              .map(
                (k) =>
                  `${k.fn}: warned ${shape(k.w.body !== "", k.w.vector)}, rewrite ${shape(true, k.s.vector)}${k.w.error}${k.s.error}`
              )
              .join("\n")
          )
        } else {
          skip(`${warned}: the -O2 IR of the warned loops and ${rewrite} (needs opt and both compiles)`)
        }
        const outs = [warned, rewrite].map((part) =>
          fs.readFileSync(path.join(casesDir, `${part}.out`), "utf8")
        )
        check(
          `${warned}: the warned loops and ${rewrite}'s rewrites print the same .out`,
          outs[0] === outs[1] && outs[0] !== "",
          outs.join("---\n")
        )
      }
      const quiet = hinted("simd_hint_quiet", [])
      check(
        "simd_hint_quiet: an integer sum, a scale, a scalar tail and a for...of sum get no hint",
        quiet.r.status === 0 && quiet.line === "",
        `${shown(quiet.r)}\nfound ${quiet.line}`
      )
      if (has("opt") && quiet.r.status === 0) {
        const qo = optimised("simd_hint_quiet")
        const vectorised = ["isum", "scale"].map((fn) => ({ fn, ...qo(fn) }))
        check(
          "simd_hint_quiet: LLVM vectorises the integer sum and the scale itself at -O2, which is why they get no hint",
          vectorised.every((v) => v.vector),
          vectorised.map((v) => `${v.fn}: ${v.vector ? "vector" : "scalar"}${v.error}\n${v.body}`).join("\n")
        )
      } else {
        skip("simd_hint_quiet: the -O2 IR of the integer sum and the scale (needs opt and the compile)")
      }
      const wasm = ["simd_hint_sum", "simd_hint_find"].map((name) => ({
        name,
        ...hinted(name, ["--target", "wasm32"]),
      }))
      check(
        "simd hints: wasm32, built without simd128, gets neither NL9029 nor NL9030",
        wasm.every((x) => x.r.status === 0 && x.line === ""),
        wasm.map((x) => `${x.name}: ${shown(x.r)}\nfound ${x.line}`).join("\n")
      )
      // WP38 S19: the hints do not read the level, so turning it on adds none.
      const levelled = ["simd_hint_sum", "simd_hint_find"].map((name) => ({
        name,
        ...hinted(name, ["--target", "wasm32", "--cpu", "simd128"]),
      }))
      check(
        "simd hints: wasm32 built with --cpu simd128 gets neither NL9029 nor NL9030 either",
        levelled.every((x) => x.r.status === 0 && x.line === ""),
        levelled.map((x) => `${x.name}: ${shown(x.r)}\nfound ${x.line}`).join("\n")
      )
    }

    // WP38 S17: the loop recipe the guide teaches ("Writing loops that
    // vectorise"), held on bench/reduce-recipe.ts, the program its figures were
    // measured on. Each recommended form holds a vector and no panic call after
    // `opt -O2`, and the form it replaces holds no vector: a float sum with one
    // accumulator, a loop counting down with no guard, and a stencil whose bound
    // is written `i + 1 < n`. The pairs differ only in what the recipe changes,
    // so a regression that vectorised both, or neither, fails here. Each kernel
    // is kept out of line, as bench/reduce-recipe.mjs keeps it, so its own body
    // is read rather than the driver's after inlining.
    {
      const recipeDir = path.join(buildDir, "reduce-recipe")
      fs.mkdirSync(recipeDir, { recursive: true })
      const ll = path.join(recipeDir, "reduce-recipe.ll")
      const RECOMMENDED = ["sumFour", "sumF64x2", "sumFourF32", "sumF32x4", "reverseGuard", "stencilMinus"]
      const REPLACED = ["sumOne", "sumOneF32", "reverseChecked", "stencilPlus"]
      const kernels = [...RECOMMENDED, ...REPLACED]
      const built = spawnNish([path.join(root, "bench", "reduce-recipe.ts"), "-o", ll], {
        cwd: root,
        encoding: "utf8",
        timeout: 120_000,
      })
      if (!has("opt") || built.status !== 0) {
        check("reduce-recipe: bench/reduce-recipe.ts compiles", built.status === 0, shown(built))
        skip("reduce-recipe: the -O2 IR of the recipe's loops (needs opt)")
      } else {
        let marked = 0
        const source = fs
          .readFileSync(ll, "utf8")
          .replace(/^(define internal [^\n]*@(\w+)\([^\n]*\)) (#\d+ \{)$/gm, (line, head, fn, tail) => {
            if (!kernels.includes(fn)) {
              return line
            }
            marked++
            return `${head} noinline ${tail}`
          })
        const outOfLine = path.join(recipeDir, "reduce-recipe.noinline.ll")
        fs.writeFileSync(outOfLine, source)
        const o = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", outOfLine], {
          encoding: "utf8",
          timeout: 120_000,
          maxBuffer: 64 * 1024 * 1024,
        })
        const readBody = (fn) => {
          const body =
            o.status === 0
              ? (o.stdout.match(new RegExp(`\\ndefine[^\\n]*@${fn}\\([\\s\\S]*?\\n}`))?.[0] ?? "")
              : ""
          return {
            fn,
            found: body !== "",
            vector: /<(vscale x )?\d+ x (double|float)>/.test(body),
            panics: (body.match(/call[^\n]*panic/g) ?? []).length,
          }
        }
        const shape = (found, vector) => {
          if (!found) {
            return "missing"
          }
          return vector ? "vector" : "scalar"
        }
        const kept = RECOMMENDED.map(readBody)
        const replaced = REPLACED.map(readBody)
        check(
          "reduce-recipe: after opt -O2 each recommended loop holds a vector and no panic call, and each form it replaces holds no vector",
          marked === kernels.length &&
            kept.every((k) => k.found && k.vector && k.panics === 0) &&
            replaced.every((k) => k.found && !k.vector),
          `${o.stderr ?? ""}marked ${marked} of ${kernels.length} noinline\n${[...kept, ...replaced]
            .map((k) => `${k.fn}: ${shape(k.found, k.vector)}, ${k.panics} panic calls`)
            .join("\n")}`
        )
      }
    }
  }
}

/**
 * WP38 S19: `nish --profile wasi --link --cpu simd128` makes a module that runs
 * under Node's WASI and holds v128 code. The one the same command makes without
 * the level is the control: it prints the same and holds none.
 */
const simd128WasiChecks = (dir, nish) => {
  if (!HAS_CLANG || !WASI_SYSROOT || !has("wasm-ld")) {
    skip("cpu level: --cpu simd128 for WASI needs clang, wasm-ld and a WASI sysroot (set WASI_SYSROOT)")
    return
  }
  const tools = path.join(dir, "wasi-tools")
  fs.mkdirSync(tools, { recursive: true })
  const log = path.join(dir, "wasi-cc.log")
  fs.writeFileSync(path.join(tools, "cc-args"), `#!/bin/sh\necho "$*" >> '${log}'\nexec clang "$@"\n`, {
    mode: 0o755,
  })
  const env = {
    WASI_SYSROOT,
    XDG_CACHE_HOME: path.join(dir, "wasi-cache"),
    CC: "cc-args",
    PATH: `${tools}:${process.env.PATH}`,
  }
  const build = (name, ...flags) => {
    fs.rmSync(log, { force: true })
    const module = path.join(dir, `${name}.wasm`)
    const source = path.join(casesDir, "simd_access.ts")
    const args = [source, "-o", `${path.join(dir, name)}/`, "--link", module, "--profile", "wasi"]
    const made = nish([...args, "--allow-panics", ...flags], env)
    const ran = spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
      cwd: root,
      encoding: "utf8",
      timeout: 60000,
    })
    return {
      made,
      ran,
      bytes: made.status === 0 ? fs.readFileSync(module) : Buffer.alloc(0),
      runtimeLines: (fs.existsSync(log) ? fs.readFileSync(log, "utf8") : "")
        .split("\n")
        .filter((l) => /runtime[a-z0-9-]*\.c( |$)/.test(l)),
    }
  }
  const level = build("simd128", "--cpu", "simd128")
  const base = build("no-simd128")
  const expected = fs.readFileSync(path.join(casesDir, "simd_access.out"), "utf8")
  check(
    "cpu level: a --profile wasi --link --cpu simd128 module runs under Node's WASI and prints what the one without the level does",
    [level, base].every((m) => m.made.status === 0 && m.ran.status === 0 && m.ran.stdout === expected),
    [level, base].map((m) => shown(m.made) + shown(m.ran)).join("\n")
  )
  // `v128.const` (0xfd 0x0c) and the sixteen lanes of the program's own
  // `u8x16(1, 2, ..., 15, 255)`. Read from the bytes, so no disassembler is needed.
  const v128Const = Buffer.from([0xfd, 0x0c, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 255])
  check(
    "cpu level: the --cpu simd128 module holds the program's vector as a v128.const, and the one without the level does not",
    level.bytes.includes(v128Const) && base.bytes.length > 0 && !base.bytes.includes(v128Const),
    `${level.bytes.length} and ${base.bytes.length} bytes`
  )
  const named = build("simd128-named", "--target", "wasm32-wasi", "--cpu", "simd128")
  check(
    "cpu level: --target wasm32-wasi beside --profile wasi --link --cpu simd128 is accepted, and its module runs and holds the v128.const",
    named.made.status === 0 &&
      named.ran.status === 0 &&
      named.ran.stdout === expected &&
      named.bytes.includes(v128Const),
    shown(named.made) + shown(named.ran)
  )
  check(
    "cpu level: --link --cpu simd128 compiles the runtime with -msimd128, and a link without the level does not",
    level.runtimeLines.length > 0 &&
      level.runtimeLines.every((l) => l.includes("-msimd128")) &&
      base.runtimeLines.length > 0 &&
      !base.runtimeLines.some((l) => l.includes("-msimd128")),
    [...level.runtimeLines, ...base.runtimeLines].join("\n")
  )
}

export const cpuLevelSections = () => {
  if (!picks("cpuLevel")) {
    return
  }
  // ---- WP38 S2: the CPU level ---------------------------------------------------------
  // `--cpu x86-64-v3` (docs/LANGUAGE.md, "The CPU level") compiles the module and
  // the runtime for one level above the baseline, and nothing else: every other
  // level is refused, and so is a target that is not x86-64. The IR does not move,
  // each unit build.sh compiles and the link carry the level, the runtime cache
  // keeps the two builds apart, and on a CPU with AVX2 the binary prints what the
  // baseline one prints. That last check is gated on /proc/cpuinfo, so CI greps
  // its PASS line where the instructions are known to exist.
  if (!only || "cpu-level".includes(only)) {
    const cpuDir = path.join(buildDir, "cpu-level")
    fs.rmSync(cpuDir, { recursive: true, force: true })
    fs.mkdirSync(cpuDir, { recursive: true })
    const nish = (args, env = {}) =>
      spawnNish(args, { cwd: root, encoding: "utf8", env: { ...process.env, ...env } })
    const refusals = [
      [
        "`native`",
        ["--cpu", "native"],
        "--cpu native is refused: under clang 18 the constant-time check (CT-16) refuses",
      ],
      ["`x86-64-v4`", ["--cpu", "x86-64-v4"], "unknown cpu level `x86-64-v4`"],
      ["`armv8.2-a`", ["--cpu", "armv8.2-a"], "unknown cpu level `armv8.2-a`"],
      ["a missing level", ["--cpu"], "--cpu needs a level"],
      ["--profile wasi", ["--cpu", "x86-64-v3", "--profile", "wasi"], "cannot be used with --profile wasi"],
      [
        "--target aarch64-unknown-linux-gnu",
        ["--cpu", "x86-64-v3", "--target", "aarch64-unknown-linux-gnu"],
        "the target is aarch64-unknown-linux-gnu",
      ],
    ]
    for (const [what, flags, says] of refusals) {
      const r = nish(["examples/hello.ts", "-o", path.join(cpuDir, "refused.ll"), ...flags])
      check(
        `cpu level: --cpu with ${what} is refused with exit 2 and one line`,
        r.status === 2 &&
          r.stdout === "" &&
          r.stderr.split("\n").filter((l) => l.length > 0).length === 1 &&
          r.stderr.includes(says),
        `${r.status}: ${r.stderr}`
      )
    }
    const runRefused = nish(["run", "--cpu", "native", "examples/hello.ts"])
    check(
      "cpu level: nish run --cpu native is refused with exit 2 before anything runs",
      runRefused.status === 2 &&
        runRefused.stdout === "" &&
        runRefused.stderr.includes("--cpu native is refused: under clang 18 the constant-time check (CT-16)"),
      `${runRefused.status}: ${runRefused.stderr}`
    )
    for (const [what, flags, says] of [
      [
        "`native`",
        ["--cpu", "native"],
        "--cpu native is refused: under clang 18 the constant-time check (CT-16) refuses",
      ],
      ["a missing level", ["--cpu"], "--cpu needs a level"],
      ["the wasm profile", ["--profile", "wasm", "--cpu", "x86-64-v3"], "the wasm profile does not take it"],
      ["the wasi profile", ["--profile", "wasi", "--cpu", "x86-64-v3"], "the wasi profile does not take it"],
    ]) {
      const r = spawnSync(
        "bash",
        ["scripts/build.sh", "nothing.ll", "-o", path.join(cpuDir, "refused"), ...flags],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        `cpu level: build.sh --cpu with ${what} is refused with exit 2`,
        r.status === 2 && r.stderr.includes(says),
        `${r.status}: ${r.stderr}`
      )
    }

    // WP38 S19: `simd128` is wasm32's level. A native build, `nish run` and a
    // `--link` without the WASI profile, which makes a native executable, refuse it.
    const simd128 = ["--cpu", "simd128"]
    const wasmOnly = "--cpu simd128 is a wasm32 level"
    for (const [what, args, says] of [
      [
        "a native --link",
        ["examples/hello.ts", "--link", path.join(cpuDir, "refused"), ...simd128],
        wasmOnly,
      ],
      ["nish run", ["run", ...simd128, "examples/hello.ts"], wasmOnly],
      [
        "nish run --profile wasi",
        ["run", ...simd128, "--profile", "wasi", "examples/hello.ts"],
        "`nish run` builds a native binary",
      ],
      [
        "--target wasm32-wasi --link",
        ["examples/hello.ts", "--target", "wasm32-wasi", "--link", path.join(cpuDir, "refused"), ...simd128],
        "--cpu simd128 cannot be used with --link unless --profile wasi is given",
      ],
      [
        "--profile wasi and a native --target",
        [
          "examples/hello.ts",
          "--profile",
          "wasi",
          "--target",
          "x86_64-unknown-linux-gnu",
          "-o",
          path.join(cpuDir, "refused"),
          ...simd128,
        ],
        "--cpu simd128 is a wasm32 level, and the target is x86_64-unknown-linux-gnu",
      ],
    ]) {
      // A row that wrongly links would otherwise fail every row after it.
      fs.rmSync(path.join(cpuDir, "refused"), { force: true })
      const r = nish(args)
      check(
        `cpu level: --cpu simd128 with ${what} is refused with exit 2, one line and no code`,
        r.status === 2 &&
          r.stdout === "" &&
          r.stderr.split("\n").filter((l) => l.length > 0).length === 1 &&
          r.stderr.includes(says) &&
          !/NL\d{4}/.test(r.stderr) &&
          !fs.existsSync(path.join(cpuDir, "refused")),
        shown(r)
      )
    }
    simd128WasiChecks(cpuDir, nish)

    if (process.arch !== "x64") {
      skip("cpu level: the level is x86-64's, so this host refuses it and links nothing at it")
    } else {
      const baseIr = nish(["examples/hello.ts", "-o", path.join(cpuDir, "base.ll")])
      const levelIr = nish(["examples/hello.ts", "-o", path.join(cpuDir, "level.ll"), "--cpu", "x86-64-v3"])
      check(
        "cpu level: --cpu x86-64-v3 changes no byte of the IR",
        baseIr.status === 0 &&
          levelIr.status === 0 &&
          fs.readFileSync(path.join(cpuDir, "base.ll"), "utf8") ===
            fs.readFileSync(path.join(cpuDir, "level.ll"), "utf8"),
        baseIr.stderr + levelIr.stderr
      )
      if (!HAS_CLANG) {
        skip("cpu level: clang not on PATH, so nothing can be linked at the level")
      } else {
        const tools = path.join(cpuDir, "tools")
        fs.mkdirSync(tools, { recursive: true })
        const ccLog = path.join(cpuDir, "cc.log")
        fs.writeFileSync(
          path.join(tools, "cc-args"),
          `#!/bin/sh\necho "$*" >> '${ccLog}'\nexec clang "$@"\n`,
          {
            mode: 0o755,
          }
        )
        const cache = path.join(cpuDir, "cache")
        const env = { XDG_CACHE_HOME: cache, CC: "cc-args", PATH: `${tools}:${process.env.PATH}` }
        const entries = (kind) => {
          const dir = path.join(cache, "nish", kind)
          return fs.existsSync(dir) ? fs.readdirSync(dir).length : 0
        }
        // Each clang line a link made, but the `--version` probes the driver asks
        // and the `-dumpmachine` scripts/build.sh asks to pick its control-flow flag.
        const ccLines = () => {
          const lines = fs.existsSync(ccLog) ? fs.readFileSync(ccLog, "utf8").split("\n") : []
          fs.rmSync(ccLog, { force: true })
          return lines.filter((l) => l.length > 0 && l !== "--version" && l !== "-dumpmachine")
        }
        const base = nish(["examples/hello.ts", "--link", path.join(cpuDir, "hello-base")], env)
        const baseLines = ccLines()
        const level = nish(
          ["examples/hello.ts", "--link", path.join(cpuDir, "hello-v3"), "--cpu", "x86-64-v3"],
          env
        )
        const levelLines = ccLines()
        const marched = (l) => l.includes("-march=x86-64-v3") && l.includes("-ffp-contract=off")
        check(
          "cpu level: the baseline link passes no -march to any clang line",
          base.status === 0 && baseLines.length > 0 && !baseLines.some((l) => l.includes("-march")),
          base.stderr + baseLines.join("\n")
        )
        // WP50 S5: clang contracts a C a*b+c into one rounding on any CPU with a
        // fused multiply-add (every arm64), so every unit says it may not.
        check(
          "cpu level: the baseline link puts -ffp-contract=off on every clang line",
          base.status === 0 &&
            baseLines.length > 0 &&
            baseLines.every((l) => l.includes("-ffp-contract=off")),
          base.stderr + baseLines.join("\n")
        )
        check(
          "cpu level: --cpu x86-64-v3 puts -march=x86-64-v3 -ffp-contract=off on all twenty runtime units, the module and the link",
          level.status === 0 &&
            levelLines.filter((l) => / -c /.test(l) && /runtime[a-z0-9-]*\.c( |$)/.test(l)).length === 20 &&
            levelLines.some((l) => !/ -c /.test(l)) &&
            levelLines.every(marched),
          level.stderr + levelLines.join("\n")
        )
        check(
          "cpu level: the runtime cache keeps the level in its own entry beside the baseline's",
          entries("runtime") === 2,
          `${entries("runtime")} runtime entries`
        )
        // SQLite's units are compiled apart from the runtime's (build.sh's
        // `sqlite_units`, from inside runtime/sqlite/ by their bare names), so the
        // level reaching the twenty runtime units says nothing about them. Each
        // unit, every `runtime/sqlite/*.c` but sqlite3.c, has its own clang line,
        // and that line carries the level. The amalgamation has no line of its
        // own: nish-sqlite.c includes it, so it is compiled at that unit's level.
        const sqliteUnits = fs
          .readdirSync(path.join(root, "runtime", "sqlite"))
          .filter((f) => f.endsWith(".c") && f !== "sqlite3.c")
          .sort()
        const sqlite = nish(
          [
            path.join(root, "tests", "link", "sqlite_link", "main.ts"),
            "-o",
            path.join(cpuDir, "sqlite.ir") + "/",
            "--link",
            path.join(cpuDir, "sqlite-v3"),
            "--cpu",
            "x86-64-v3",
          ],
          env
        )
        const sqliteLines = ccLines()
        const unitLines = (unit) =>
          sqliteLines.filter((l) => new RegExp(` -c ${unit.replace(".", "\\.")}( |$)`).test(l))
        check(
          `cpu level: --cpu x86-64-v3 puts -march=x86-64-v3 -ffp-contract=off on every runtime/sqlite/ unit (${sqliteUnits.join(", ")}, which includes sqlite3.c), the module and the link`,
          sqlite.status === 0 &&
            sqliteUnits.includes("nish-sqlite.c") &&
            sqliteUnits.every((unit) => unitLines(unit).length === 1) &&
            unitLines("sqlite3.c").length === 0 &&
            sqliteLines.some((l) => !/ -c /.test(l)) &&
            sqliteLines.every(marched),
          sqlite.stderr + sqliteLines.join("\n")
        )
        const flags = fs.existsSync("/proc/cpuinfo")
          ? (fs.readFileSync("/proc/cpuinfo", "utf8").match(/^flags\s*:.*$/m) ?? [""])[0]
          : ""
        if (!/\bavx2\b/.test(flags)) {
          skip("cpu level: this CPU has no avx2 in /proc/cpuinfo, so an x86-64-v3 binary cannot run here")
        } else {
          const ranBase = spawnSync(path.join(cpuDir, "hello-base"), [], { encoding: "utf8" })
          const ranLevel = spawnSync(path.join(cpuDir, "hello-v3"), [], { encoding: "utf8" })
          check(
            "cpu level: a --cpu x86-64-v3 link of hello prints what the baseline link prints",
            ranBase.status === 0 &&
              ranLevel.status === 0 &&
              ranBase.stdout === "hello from Nish\n" &&
              ranLevel.stdout === ranBase.stdout,
            `${ranBase.status} ${ranLevel.status}: ${JSON.stringify(ranLevel.stdout)} ${ranLevel.stderr}`
          )
          const runBase = nish(["run", "examples/hello.ts"], env)
          const runLevel = nish(["run", "--cpu", "x86-64-v3", "examples/hello.ts"], env)
          check(
            "cpu level: nish run with and without --cpu x86-64-v3 prints the same and caches two binaries",
            runBase.status === 0 &&
              runLevel.status === 0 &&
              runLevel.stdout === runBase.stdout &&
              runBase.stdout === "hello from Nish\n" &&
              entries("run") === 2,
            `${runBase.stderr}${runLevel.stderr}${entries("run")} run entries`
          )
        }
      }
    }
  }
}

export const jsonTokLanesSections = () => {
  if (!picks("jsonTokLanes")) {
    return
  }
  // Fastest S7 (#3442): the tokenizer's string probe classifies sixteen bytes at
  // once, so a stop byte (an escape, a control byte, a high byte, a quote) at
  // lane 15, lane 16 or past the window's end must land where the scalar kernel
  // put it. The program walks every such placement in four shapes (an array
  // element, a bare string, a window cut before the closing quote with a quote
  // past it, an unaligned key) and Node holds each line against JSON.parse, or,
  // for a document JSON.parse refuses, against the first bad byte of the string.
  if (!only || "json_tok_lanes".includes(only)) {
    if (!HAS_CLANG) {
      skip("skipped: json_tok_lanes: no clang, so there is no native tokenizer to hold against JSON.parse")
    } else {
      const dir = path.join(buildDir, "json_tok_lanes")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const src = path.join(dir, "main.ts")
      const exe = path.join(dir, "app")
      const rel = (p) => path.relative(dir, p).split(path.sep).join("/")
      const tok = rel(path.join(root, "std", "json-tokenizer"))
      const common = rel(path.join(linkDir, "std_json_tokenizer", "common"))
      const program = [
        "// Strings whose stop byte sits at every lane around the tokenizer's 16-byte",
        "// probe: one line per document, the hex of its bytes, the window's length,",
        "// then the token words `jtWord` gives with `hex`, and the verdict.",
        'import { JSON_TOK_END, JsonLimits, JsonTokenizer } from "${tok}";',
        'import { jtCodeName, jtHex, jtWord } from "${common}";',
        "",
        "/**",
        ' * Appends one special to `out`: 0 `\\"`, 1 `\\\\`, 2 `\\n`, 3 `\\u00e9`, 4 to 6 a',
        " * well-formed sequence of two, three and four bytes, 7 a control byte, 8 the",
        " * byte 0xff, 9 the control byte 0x1f, 10 a blank, 11 the byte 0x7f (the",
        " * edges of the probe's compares), 12 a quote.",
        " */",
        "const putSpecial = (out: u8[], sp: i32): void => {",
        "  if (sp === 0) {",
        "    out.push(0x5c);",
        "    out.push(0x22);",
        "  } else if (sp === 1) {",
        "    out.push(0x5c);",
        "    out.push(0x5c);",
        "  } else if (sp === 2) {",
        "    out.push(0x5c);",
        "    out.push(0x6e);",
        "  } else if (sp === 3) {",
        "    out.push(0x5c);",
        "    out.push(0x75);",
        "    out.push(0x30);",
        "    out.push(0x30);",
        "    out.push(0x65);",
        "    out.push(0x39);",
        "  } else if (sp === 4) {",
        "    out.push(0xc3);",
        "    out.push(0xa9);",
        "  } else if (sp === 5) {",
        "    out.push(0xe2);",
        "    out.push(0x82);",
        "    out.push(0xac);",
        "  } else if (sp === 6) {",
        "    out.push(0xf0);",
        "    out.push(0x9f);",
        "    out.push(0x98);",
        "    out.push(0x80);",
        "  } else if (sp === 7) {",
        "    out.push(0x01);",
        "  } else if (sp === 8) {",
        "    out.push(0xff);",
        "  } else if (sp === 9) {",
        "    out.push(0x1f);",
        "  } else if (sp === 10) {",
        "    out.push(0x20);",
        "  } else if (sp === 11) {",
        "    out.push(0x7f);",
        "  } else {",
        "    out.push(0x22);",
        "  }",
        "};",
        "",
        "/** Prints one line for `doc` read through a window of its first `end` bytes. */",
        "const emit = (doc: u8[], end: i32, scratch: u8[]): void => {",
        "  const t = new JsonTokenizer(doc, 0, end, new JsonLimits());",
        "  const words: string[] = [];",
        "  let steps: i32 = 0;",
        "  let k: i32 = t.next();",
        "  while (k > 0 && steps <= end + 2) {",
        "    words.push(jtWord(t, k, scratch, true));",
        "    steps += 1;",
        "    k = t.next();",
        "  }",
        '  words.push(k === JSON_TOK_END ? "END" : `${jtCodeName(k)}@${t.errorAt}`);',
        '  console.log(`${jtHex(doc, toI32(doc.length))} ${end} ${words.join(" ")}`);',
        "};",
        "",
        "export const main = (): i32 => {",
        "  const scratch = new Array<u8>(256);",
        "  let lines: i32 = 0;",
        "  for (let shape: i32 = 0; shape < 4; shape += 1) {",
        "    for (let len: i32 = 0; len <= 36; len += 1) {",
        "      for (let at: i32 = 0; at <= len; at += 1) {",
        "        for (let s: i32 = 0; s < 13; s += 1) {",
        "          const doc: u8[] = [];",
        "          // 0: an array element after a blank; 1: the whole document; 2: the",
        "          // document cut short before its closing quote, with a quote past the",
        "          // window; 3: a key, unaligned by three blanks.",
        "          if (shape === 0) {",
        "            doc.push(0x5b);",
        "            doc.push(0x20);",
        "          } else if (shape === 3) {",
        "            doc.push(0x7b);",
        "            doc.push(0x20);",
        "            doc.push(0x20);",
        "            doc.push(0x20);",
        "          }",
        "          doc.push(0x22);",
        "          for (let j: i32 = 0; j < at; j += 1) {",
        "            doc.push(0x61);",
        "          }",
        "          putSpecial(doc, s);",
        "          for (let j: i32 = at; j < len; j += 1) {",
        "            doc.push(0x62);",
        "          }",
        "          let end: i32 = toI32(doc.length);",
        "          if (shape === 2) {",
        "            end = toI32(doc.length);",
        "            for (let j: i32 = 0; j < (len % 3 === 0 ? 20 : len % 8); j += 1) {",
        "              doc.push(0x63);",
        "            }",
        "            doc.push(0x22);",
        "          } else {",
        "            doc.push(0x22);",
        "            if (shape === 0) {",
        "              doc.push(0x2c);",
        "              doc.push(0x22);",
        "              doc.push(0x7a);",
        "              doc.push(0x22);",
        "              doc.push(0x5d);",
        "            } else if (shape === 3) {",
        "              doc.push(0x3a);",
        "              doc.push(0x30);",
        "              doc.push(0x7d);",
        "            }",
        "            end = toI32(doc.length);",
        "          }",
        "          emit(doc, end, scratch);",
        "          lines += 1;",
        "        }",
        "      }",
        "    }",
        "  }",
        "  console.log(`lines ${lines}`);",
        "  return 0;",
        "};",
      ]
      fs.writeFileSync(
        src,
        `${program.map((l) => l.replace("${tok}", tok).replace("${common}", common)).join("\n")}\n`
      )
      const built = spawnNish([src, "--allow-panics", "-o", dir + path.sep, "--link", exe], {
        cwd: root,
        encoding: "utf8",
        timeout: 300000,
      })
      const ran =
        built.status === 0
          ? spawnSync(exe, [], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...NATIVE_RUN_LIMIT })
          : built
      check("json_tok_lanes: the lane program builds and runs", ran.status === 0, shown(ran))
      const out = ran.status === 0 ? ran.stdout.trimEnd().split("\n") : []
      check(
        "json_tok_lanes: the program wrote all 36556 lines",
        out.at(-1) === "lines 36556" && out.length === 36557,
        out.at(-1)
      )
      const bits = (x) => {
        const view = new DataView(new ArrayBuffer(8))
        view.setFloat64(0, x)
        return String(view.getBigInt64(0))
      }
      const hex = (s) => Buffer.from(s, "utf8").toString("hex")
      const walk = (v, words) => {
        if (Array.isArray(v)) {
          words.push("[")
          for (const e of v) {
            walk(e, words)
          }
          words.push("]")
        } else if (v === null) {
          words.push("z")
        } else if (typeof v === "object") {
          words.push("{")
          for (const k of Object.keys(v)) {
            words.push(`k:${hex(k)}`)
            walk(v[k], words)
          }
          words.push("}")
        } else if (typeof v === "string") {
          words.push(`s:${hex(v)}`)
        } else if (typeof v === "number") {
          words.push(`n:${bits(v)}`)
        } else {
          words.push(v ? "t" : "f")
        }
        return words
      }
      const fatal = new TextDecoder("utf-8", { fatal: true })
      // The whole line for a document JSON.parse takes; otherwise the verdict the
      // string's first bad byte gives, or null where the string closes early and
      // only some refusal is owed (the bare quote).
      const expected = (window) => {
        try {
          return `${walk(JSON.parse(fatal.decode(window)), []).join(" ")} END`
        } catch {
          // The walk below says where it stops being JSON.
        }
        let p = window.indexOf(0x22) + 1
        while (p < window.length) {
          const b = window[p]
          if (b === 0x22) {
            return null
          }
          if (b === 0x5c) {
            p += window[p + 1] === 0x75 ? 6 : 2
          } else if (b < 0x20) {
            return `CONTROL@${p}`
          } else if (b >= 0x80) {
            const n = [0xf0, 0xe0].filter((lead) => b >= lead).length + 2
            try {
              fatal.decode(window.subarray(p, p + n))
            } catch {
              return `UTF8@${p}`
            }
            p += n
          } else {
            p += 1
          }
        }
        return `TRUNCATED@${window.length}`
      }
      let wrong = 0
      let first = ""
      let refused = 0
      for (const line of out.slice(0, -1)) {
        const [docHex, endText, ...words] = line.split(" ")
        const want = expected(Buffer.from(docHex, "hex").subarray(0, Number(endText)))
        const got = words.join(" ")
        const lastWord = words.at(-1)
        const lastOk = want === null ? lastWord !== "END" : lastWord === want
        const ok = want?.endsWith(" END") ? got === want : lastOk
        if (want === null || !want.endsWith(" END")) {
          refused += 1
        }
        if (!ok) {
          wrong += 1
          first ||= `${line} (want ${want ?? "a refusal"})`
        }
      }
      check(
        "json_tok_lanes: every stop byte at every lane around the 16-byte probe tokenizes as JSON.parse reads it, and each refusal names the first bad byte",
        out.length === 36557 && wrong === 0 && refused > 10000,
        `${wrong} wrong, ${refused} refused; first: ${first}`
      )
    }
  }
}
