# Security audit: the constant-time checks

Part of the repository security audit (#363). The other crypto stages lean on
two tools to say their code is constant time: `tests/ct-asm.js`, which reads
the machine code `clang -O2` writes for x86-64 and aarch64, and
`tests/ct-timing.js`, which times the same functions. A check that has never
been shown to fail proves nothing, so this record says what each one claims,
whether it was shown to catch each thing it claims, what it missed, and which
test now pins each property.

## Scope

- `tests/ct-asm.js`: `ctSpecs` (the `// ct-check:` lines), `functionBody`, the
  `Taint` model (registers, flags, the stack byte by byte, followed calls),
  `stepX86` and `stepArm`, `ctViolations`, and the corner lists that run when
  the module loads.
- `tests/cases/ct_asm_refused`: the functions written to fail.
- `tests/ct-timing.js` and `tests/ct-timing/dudect.c` / `dudect.h`: the driver
  it generates, the classes, the t-tests, the threshold and the exit codes.
- Since WP38 S5 (at `ea34c4e`): `tests/ct-asm-runtime.js`, its reading of
  `runtime/runtime-aes.c`, and the negative case `tests/simd/aes-leaky.c`.
- Since CT-23 (names, not lines, at the commit that adds the row):
  `moduleForReading` and `moduleViolations` in `tests/ct-asm.js`, and
  `MODULE_UNITS` in `tests/ct-asm-runtime.js`, which read four modules of
  `std/crypto` rather than copies of them.
- Read, not changed (outside this stage): the `ct_asm` block of
  `tests/run.js` (lines 3346–3530 at the base), `.github/workflows/ci.yml` and
  `.github/workflows/ct-timing.yml`, and every other `tests/cases/ct_asm_*`
  fixture, each owned by its module's stage. (`ct-timing.yml` has since been
  changed for CT-24, which added its `p256_runs` input.)

## Threat model

The attacker is the one every constant-time claim is about: they choose
public inputs, observe the running time of a secret-handling function (over
the network or from a neighbouring process sharing caches and predictors) and
want the secret. The function leaks if its control flow, the addresses it
touches, or the latency of an instruction it runs depends on a secret.

The adversary *of this stage* is the checker's own blind spot: an instruction
sequence a secret-dependent function compiles to that the checker reads as
clean. A false alarm costs a fixture author an afternoon; a false negative is
a pass nobody earned, so the model is held to err towards refusing.

## Method

- **Read `tests/ct-asm.js` line by line against what it claims** in its
  header: no conditional branch, no call it cannot follow (and so no jump out
  of the function), no load or store at a secret address. For each step table
  (`X86_*`, `ARM_*`) the question was which instructions it would read as
  something they are not — a prefix as a mnemonic, a write as a read, a load
  as an arithmetic op — and each suspicion was written as a hand-built
  snippet and run through `ctViolations` on the base checker. Every one that
  passed there is a finding below; each is now an `AUDIT_CORNERS` row.
- **Compiled real seeds.** Each rule got a Nish function written to break it,
  compiled with `build/nish-test` and `clang -O2 -S` for both triples, and
  the listing read by hand to confirm the seed compiles to the violation and
  only by that route (for example, that `leakyRow` stays a separate function
  on both targets, so the leak in `callsLeak` is found only by following the
  call).
- **Ran the base checker on the new fixture** to show what it missed, and the
  branch's checker on every existing fixture to show no fixture regressed.
- **Read the timing harness** against the dudect paper (Reparaz, Balasch,
  Verbauwhede, DATE 2017) and its reference implementation's cropping and
  second-order schedule; ran `node tests/ct-timing.js --quick` and
  `--samples 300000` on this machine (Intel Xeon @ 2.80 GHz, a VM), with
  repeated seeds and with hand-rebuilt drivers to separate a function's own
  timing from the harness's.
- **Read CI**: `ci.yml` runs `npm test` on `ubuntu-latest` with Debian's
  `clang-18`, which carries both targets (`clang -print-targets`), so both
  architectures' assembly is read on every pull request — cross-compiled on
  the x86-64 runner, not on aarch64 hardware. `ct-timing.yml` runs the timing
  harness weekly on `ubuntu-latest` and `ubuntu-24.04-arm`.

## Findings

| id | severity | file:line | description | disposition |
| --- | --- | --- | --- | --- |
| CT-1 | Low | `tests/cases/ct_asm_refused.ts`, `tests/run.js:3528` | The fixture written to fail seeded two rules (a branch, a secret-indexed load). A store at a secret address, a call to code the checker does not read, a tail call out of the function, and a leak inside a followed call had never been shown refused in real compiler output, and the suite's coverage check asked only for `branch` and `load`. | Fixed: eight seeds, each checked on both targets; `SEEDED` (`tests/ct-asm.js:1314`) fails the suite at load if one is deleted or its `expect=` loosened. |
| CT-2 | Low | `tests/ct-asm.js:655`, `:838` | No rule for an instruction whose latency follows its operands: `a / (secret \| 1)` compiles to a bare `divl` / `udiv` and passed. Integer divide latency is data-dependent on the processors both targets cover (the KyberSlash class). No current fixture divides a secret. | Fixed: new `latency` kind for `div`/`idiv`, `udiv`/`sdiv` and floating divide and square root of a secret; seed `secretDivide`; corners. |
| CT-3 | Low | `tests/ct-asm.js:661` | An x86 prefix on the instruction's line hid it: `notrack jmpq *%rax` (what `-fcf-protection` gives a jump table) read as a data move and passed; `lock xaddl` likewise. | Fixed: prefixes are stripped and the instruction behind read; corners `notrack jmpq`, `lock xaddl`. |
| CT-4 | Low | `tests/ct-asm.js:730` | `xchg`, `xadd` and `cmpxchg` with memory write their register with what memory held; the model kept the register's own taint, so a secret read this way came out public. | Fixed: refused as `unmodelled`; corner. |
| CT-5 | Low | `tests/ct-asm.js:735` | `mulx` multiplies by `%rdx`, which it does not name, and writes both registers it does; the model read neither, so a secret multiplier gave a public product. BMI2 is not in the baseline target, so CI never sees it. | Fixed: modelled; two corners. |
| CT-6 | Low | `tests/ct-asm.js:647`, `:663` | AVX-512 merge masking (`{%k1}` without `{z}`) and instructions that read their destination (`vpternlog`, `vpermt2`/`vpermi2`, `vpdp*`, `vpmadd52*`, `vpsh[lr]dv`) were read as overwriting it, dropping its taint. Not in the baseline target. | Fixed: read as merges; two corners. |
| CT-7 | Low | `tests/ct-asm.js:828`, `:830` | aarch64 pointer-authenticated calls and jumps (`blraa`, `blraaz`, `braa`, …) were not calls; `blraaz x8` passed. Emitted under `-mbranch-protection`. | Fixed; corners. |
| CT-8 | Low | `tests/ct-asm.js:826` | aarch64 `bc.<cond>` (FEAT_HBC) is a conditional branch and passed. | Fixed; corner. |
| CT-9 | Low | `tests/ct-asm.js:832`, `:925` | aarch64 acquire and exclusive loads (`ldaxr`, `ldapr`) were not loads, so the register took its address's taint and a secret element came out public; atomics and exclusive stores (`ldadd`, `swp`, `cas`, `stxr`) were read as arithmetic. | Fixed: the plain ones are loads; any other memory instruction but a prefetch is `unmodelled`; corners. |
| CT-10 | Low | `tests/ct-asm.js:835` | aarch64 `fccmpe` was not a compare: it was read as writing its first operand and left the flags clean, so a `csetm` after a secret float compare was public. | Fixed; corner. |
| CT-11 | Low | `tests/ct-asm.js:142` | A `ct-check` whose `secret=contents` names a function with no array argument taints nothing and passes whatever the function does. | Fixed: refused as a spec problem, checked at load. |
| CT-12 | Low | `tests/ct-timing.js:73`, `:440` | The timing harness had no positive control: every `expect=` function was left out, so a harness that timed nothing (a call the optimiser dropped, a timer that does not tick) would print "none above". | Fixed: the `expect=branch` functions are timed as the control and must differ, or the run fails with exit 2; a filtered run still times them. Measured: `naiveEqual` \|t\| = 162 at `--quick`, 1114–1301 at 300,000 samples. |
| CT-13 | High if real; an artefact | `tests/cases/ct_asm_x25519.ts:157` (at `c8a00d6`; `ladderStep`), `std/crypto/x25519.ts`, `tests/ct-timing.js` | `ladderStep` measured \|t\| = 35–42 at 300,000 samples, every run, on this machine when the driver held all seven x25519 functions — and 1.4–2.9 when it was linked alone or twice, on the same inputs and seeds, and `fieldSub` once read 11. The verdict followed the link layout of the driver, not only the function. It might have been a microarchitectural effect of out-of-domain inputs (the harness handed it unreduced 64-bit limbs and a 64-bit `swap`) that some layouts expose, or a harness artefact. | Closed as an artefact, not a leak (#378); not counted. 20 runs at 1,000,000 samples with the committed harness (at `c90d8fa`), five seeds each in the module's domain and out of it, in the full driver and with `--function ladderStep`, read 1.34–3.10, where an effect the size of the 35–42 would read some 64–77 at that count; with the 34 earlier runs at 300,000 and three weekly CI runs on two architectures, none has reproduced it. Its code, inventoried for x86-64 and aarch64 at `-O2`, has no branch, no divide and no instruction whose time follows its operands ([the readings](#ct-13-the-readings)). The 35–42 was never re-run on the host that produced it, nor in the driver layout it was read in, and its cause is not measured. `tests/ct-timing.js` times the fixture on the inputs the module gives each function, with controls of its own that fail the run if the narrowing erases a leak (`DOMAINS`). |
| CT-14 | Low | `tests/run.js:3418` | The check's name says "refused for a conditional branch" for every `expect=` other than `load`, so the new `call` and `latency` seeds are named as branches in the output (the assertion itself is right). | Fixed after this stage: each check is named by the `promise` `ctSpecs` gives its spec in `tests/ct-asm.js`: the kind it expects, and the `via=` callee where there is one, both from the `EXPECT_KINDS` table `ctSpecs` also reads its kinds from, so a kind it accepts always has a name. |
| CT-15 | Low | `tests/run.js:3376` | A clang without the aarch64 target turns that half of the check into counted skips; `npm test` then exits 0 with a "Note", not the DEGRADED banner, since every tool is present. CI's clang has both targets today, but nothing requires it. | Fixed after this stage: `ct_asm: clang targets <target>` is a check for each of the two targets, and fails with clang's answer when one is missing; the target's fixtures are not tried again. Shown with a `clang` that refuses `--target=aarch64*`: 9 skips and exit 0 before, one failure and exit 1 after. The wasm32 compile, which reads no branches, is still a counted skip. |
| CT-16 | Low | `tests/run.js:6488`; narrowed at `tests/run.js:6441`, `:9970`, `tests/ct-asm-runtime.js:214` (at `37566813`) | The checker reads `clang -O2` for the baseline CPU only. A program built with another profile or `-march` is not what was read, and the ISA extensions behind CT-5 and CT-6 never reach it. | Narrowed (WP38 S2): `--cpu x86-64-v3` is the one level a build may take besides the baseline (`docs/LANGUAGE.md`, "The CPU level"; every other value is refused), and x86-64 is now read at that level too, both the `tests/cases/ct_asm_*` fixtures and the runtime's kernels, so the AVX2, BMI2 and FMA encodings it permits reach the checker. CI's check reads no other level, and no profile other than `clang -O2`. `x86-64-v4`, `armv8.2-a` and `armv8.4-a+crypto` were measured for the flag and none is built or accepted (#1432; [wp38-simd.md](https://github.com/amritk/nish/blob/main/docs/wp38-simd.md) §7). `native` is refused (`compile: --cpu native is refused: under clang 18 the constant-time check (CT-16) refuses ...`, provoked in `tests/run.js`'s `cpu level` section, and the same from `scripts/build.sh`) on a one-off reading CI does not repeat: `node tests/ct-asm-runtime.js --fixtures <cpu>...` reads every committed `tests/cases/ct_asm_*.ll` golden (not a fresh compile of the fixture) at `-march=<cpu>` with the checks the `ct_asm` section makes at `x86-64-v3`. At the commit that added it, with clang 18.1.3, it failed `ct_asm_chacha20poly1305` at `znver2`, `znver3`, `znver4` and `sapphirerapids`, and whether that was a leak or the model was left open. It was the model (at the commit that adds CT-23): it took BMI2's `rorx`, `shlx`, `shrx`, `sarx` and `mulx` as writing the flags, which they leave alone, so a public loop counter's comparison came out secret when clang put one between it and its `jne`; it lost a public byte's mark where two paths that had pushed it met; and it kept an old address in a register `sbb` had subtracted from itself. Each is fixed with a corner that must pass beside one that must be refused. `--fixtures` now passes every fixture (107 checks) at each of `x86-64-v3`, `x86-64-v4`, `haswell`, `skylake-avx512`, `icelake-server`, `sapphirerapids`, `znver2`, `znver3` and `znver4`, and `--modules-at <cpu>...`, which reads the modules of CT-23 the same way, passes all 41 checks (35 functions, 6 leaks refused) at the same CPUs but `x86-64-v3`, which every run reads. `native` is still refused. A native build's CPU is the builder's, while CI reads only the levels its `ct_asm` section names on its own runner. |
| CT-17 | Low | `tests/ct-asm.js:653`, `:659`, `:666`, `:859` (at `e3d4da1`) | Found reading vector code for WP38 S5 ([below](#the-runtimes-aes-kernels)). Five instructions that read their destination were read as overwriting it, so a secret in the destination came out public: `pshufb`, which the `v?pshuf` overwrite pattern took with `pshufd`; the SSE forms of `shufps` and `palignr`, in the three-operand overwrite list; `movhlps` and `movlhps`, taken as moves; and aarch64's `aese` and `aesd`, which XOR their destination with the key before SubBytes. A `pshufb` by a public mask, the byte reversal every GHASH implementation runs, laundered the block it reversed. No Nish fixture compiles to any of them. | Fixed: each is read as reading its destination; a corner each in `AUDIT_CORNERS`, which fail on the base. |
| CT-18 | Low | `tests/ct-asm.js:790`, `:870` (at `ea34c4e`) | Found in review of WP38 S5. The SSE4.2 string compares (`pcmpistri`, `pcmpestri`, `pcmpistrm`, `pcmpestrm` and their `v` forms) write CF, ZF, SF and OF from their operands, and a register they do not name: an index into `%ecx` (the `i` forms) or a mask into `%xmm0` (the `m` forms). `preciseFlags`' list of instructions that leave the flags alone took them in with every other `p…` instruction, so a `jc` or `setc` after one on a secret read as public; and in either mode the implicit `%ecx` or `%xmm0` kept the taint it had before. The kernels compile to none of them. | Fixed: they are left out of the keep list, and the step writes `%ecx` or `%xmm0` and the flags with their operands' taint (with `%eax` and `%edx` for the `e` forms); six `AUDIT_CORNERS` rows that each fail before the fix -- the flags under `preciseFlags`, the `%ecx` and `%xmm0` writes, an `e` form whose only secret is the length in `%eax`, and a secret block read from memory -- each also shown to fail with its own arm of the step deleted where another row does not cover it, and a seventh, a compare on public operands, that must pass. |
| CT-19 | Low | `tests/ct-timing.js:431` (at `c8a00d6`: `const differs = r.max > THRESHOLD`, one seed); `tests/cases/ct_asm_mac.ts:14` (`macEqual`) | The weekly run [38205978049](https://github.com/amritk/nish/actions/runs/38205978049) failed on `macEqual`: \|t\| = 5.64 at cropped percentile 89 on `ubuntu-latest` (an AMD EPYC 7763, seed 781192836), with its uncropped test at -0.92, and 1.71 on the aarch64 runner in the same run (#599). The next weekly run, [39201550804](https://github.com/amritk/nish/actions/runs/39201550804), read 3.35 at cropped percentile 76 on an AMD EPYC 9V74, and passed. The harness compared the largest of 102 correlated tests, taken once on one seed, with 4.5, so one excursion in one percentile's tail failed the run with no leak behind it. | Fixed: a function above 4.5 is timed again, by itself in the same linked driver, on a fresh seed, and is a finding only when it crosses on both; the controls must still differ on their first measurement ([the re-measure rule](#the-re-measure-rule)). `macEqual` itself is not changed: on 20 seeds at 1,000,000 samples on this VM it read 0.79–2.89, inside the spread of the quiet functions beside it, and its x86-64 code has no branch and no instruction whose time follows its operands. |
| CT-20 | Low | `tests/ct-asm.js:1865` (`armReadsDestination`; before the fix it was a list of accumulating forms that ended `…\|aese\|aesd)$`) | Found reading the SHA-256 kernel for WP38 ([crypto-sha256-hw.md](crypto-sha256-hw.md)). aarch64's `sha256h`, `sha256h2`, `sha256su0` and `sha256su1` accumulate into their destination, and the model read each as overwriting it, so a secret in the destination came out public and a load at its address passed: CT-17's gap, for the four SHA-256 instructions. The runtime check (`tests/ct-asm-runtime.js`) reads them as reading their destination already, and `contents: true` makes every word the kernel touches secret, so its verdict on `nish_sha256_compress` did not depend on it; no Nish fixture compiles to any of them. | Fixed (#1055): each is read as reading its destination; a corner in `AUDIT_CORNERS` (`sha256su0` into a load address), which fails before the fix. x86-64's `sha256msg1`, `sha256msg2` and `sha256rnds2` were already read as reading theirs; three more corners pin that. |
| CT-23 | Low | `docs/security/ct-verification.md:574` (at `67fab246`) | The loops, key schedules, inversions, encodings and drivers of `chacha20poly1305.ts`, `aes.ts`, `x25519.ts` and `p256.ts` were constant-time by review only: no fixture held them, and the model could not have read them, since it did not follow an allocation or place a store at a counted index. A copy that is read can also drift from the module it was taken from. | Fixed: the check now reads the modules themselves, compiled from `std/crypto` on each run, and follows every call inside them ([below](#the-modules-read-themselves)). It found no leak in the 35 functions it starts from or in what they reach. Eleven functions of `p256.ts` and `x25519.ts` that handle a secret are still not read, each with its reason under [held by discipline only](#functions-still-held-by-discipline-only). |
| CT-24 | Low | `tests/cases/ct_asm_p256.ts`: `p256FiatMul`, `p256TableMove`, `p256TableSelect`, `p256PointDouble`, `p256PointAdd`, `p256WindowStep`, `p256PointAddMixed`; `tests/ct-timing.js` (at `67fab24`: class 0 is always zero) | The dispatched run [39733198500](https://github.com/amritk/nish/actions/runs/39733198500) read these seven above 4.5 twice on an `Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz` (Ice Lake), at \|t\| 5.66 to 56.27 (#807). `tests/ct-asm.js` passes all seven, so an effect behind the reading is outside its instruction model. The harness could not tell a cause that follows the value of the secret from others, because its fixed class was only ever zero. | **Open, no verdict.** No reading has been taken on an 8370C since, so whether it repeats there, whether the input class causes it and what that CPU's own null is are all unknown. The harness can now ask: class 0 is a word with half its bits set, a digit, flag or mask holds only values a caller passes, `--fixed-class zero` keeps class 0 at zero, and `ct-timing.yml`'s `p256_runs` times both ([the readings](#ct-24-the-readings)). |
| CT-25 | Medium | `std/net/tls/record.ts` by name: `innerEnd`; `std/crypto/base64url.ts`: `base64urlRangeMask`; `std/crypto/mlkem.ts`: `mlkemCsub`, `mlkemCompress`, `addMessage`; of the same shape, `std/crypto/bcrypt.ts`: `bcryptRangeMask` and the key position in `bcryptKeySchedule`; `std/crypto/x25519.ts`: `f25519Swap`, `f25519Swap51`; `std/crypto/ed25519.ts`: `ed25519Blend`, `ed25519Reduce`, `ed25519Select`; `std/crypto/p256.ts`: `p256SignMask`, `mask2` | **A mask the optimizer can see through may become a branch on the secret.** LLVM recognises a mask made from a sign bit or a negated bit as a yes-or-no value and rewrites its use as a `select`. Whether that `select` is a conditional move or a jump is a question of cost, and a profile (`--pgo-use`) answers it. With profiles trained on ordinary server traffic, `innerEnd`'s test of the last byte of a word of decrypted record became a jump in a linked server, and so did base64url's encoding of a secret sextet in a small program. With every `select` weighted to one side, `mlkemCsub` and the functions that call it branched too, and so did the step of encapsulation that multiplies 1665 by a bit of the message: a product with a secret bit is a yes-or-no choice as much as a mask is. Without a profile, one of these masks was a jump already: `ed25519Reduce` at `-O3`, which gave away the signing key and is ECC-17, High, in [crypto-ecc.md](crypto-ecc.md). The others had no such jump where they were read, but that was the choice of one compiler version, and nothing held it. | **Fixed in the source.** Each mask goes through `ctSelect` or `ctEq`, whose result the optimizer cannot see through, so it does not know that the value is one of two. That covers a build without a profile as well as one with. Held by [the weighted reading](#the-weighted-reading), which fails on x86-64 and x86-64-v3 when any one of `innerEnd`, `base64urlRangeMask`, `mlkemCsub`, `addMessage`, `bcryptRangeMask`, the bcrypt key position or `ed25519Reduce` is undone. No jump was seen in X25519, P-256, `mlkemCompress`, `ed25519Blend` or `ed25519Select`: they had the same shape and were changed for it. No reading of machine code tells their change from its absence, so undoing it is caught by `scripts/secret-masks.mjs` or by the check that the fixture's text is the module's; each has at least one of the two. |

No fixture failed the stricter checker: every function in every
`tests/cases/ct_asm_*` passes on both targets after CT-2 to CT-11, so none of
those gaps was hiding a leak in code checked today.

## Seeded violations

`tests/cases/ct_asm_refused` now holds one function for each rule, and
`tests/run.js` checks each on x86-64, on x86-64 at `x86-64-v3` and on aarch64 (30 checks):

| function | rule | expected kind | what it compiles to |
| --- | --- | --- | --- |
| `naiveEqual` | conditional branch | `branch` | the early-exit loop's `jne` / `b.ne` |
| `indexedLookup` | load at a secret address | `load` | `movl (%rax,%rsi,4), %eax` / `ldr w0, [x8, w9, uxtw #2]` |
| `indexedStore` | store at a secret address | `load` (the kind covers both) | `movl $1, (%rax,%rsi,4)` / `str w10, [x8, w9, uxtw #2]` |
| `unreadCall` | call to code not read | `call` | `callq nish_arena_mark`, `nish_str_from_u64` / `bl` |
| `secretText` | tail call out of the function | `call` | `jmp nish_str_from_u64@PLT` / `b nish_str_from_u64` |
| `callsLeak` | leak inside a followed call | `load` via `leakyRow` | four `callq leakyRow` / `bl leakyRow` |
| `tailLeak` | leak inside a followed tail call | `load` via `leakyRow` | `jmp leakyRow@PLT` / `b leakyRow` |
| `secretDivide` | variable-latency instruction | `latency` | `divl %esi` / `udiv w0, w0, w8` |
| `leakyBaseRead` | P-256 comb entry read at the digit's offset | `load` | `movl (%rcx,%rsi,4), %esi` / `ldr w11, [x9, w11, sxtw #2]` |
| `leakyDivstep` | P-256 safegcd divstep that tests g's low bit with an `if` | `branch` | `testb $1, %dl` then `je` / `tbz w2, #0` |

`via=leakyRow` is new: a violation found outside the named callee is reported
as `load outside leakyRow`, so if LLVM ever inlines `leakyRow` the two checks
fail instead of passing without following anything.

`escape` (a stack address stored off the stack) and `unmodelled` have no seed,
because no Nish source reliably compiles to either; they are held by the
hand-written corners in `tests/ct-asm.js` (`STACK_CORNERS`, `AUDIT_CORNERS`,
`MODULE_CORNERS`). The leaks written into the modules themselves are listed
[with that reading](#the-modules-read-themselves).

## The weighted reading

Each `ct_asm_*` fixture is compiled again for each target with every `select`
and conditional branch weighted to one side, then to the other, and must keep
the promises it keeps without weights (CT-25). So is each function of
[the modules, read themselves](#the-modules-read-themselves). A seeded pair
shows that the weights bite: one choice without the barrier branches on x86-64
at both levels, and with it does not.

The weights are as lopsided as a profile's can be, but they are not a profile.
They are put on after `opt -O3` and before the code generator, where a
`select` becomes a jump or a move. A real profile is also read earlier: it
changes what is inlined, unrolled and laid out, and `opt` can then make a
choice these readings never see. All the choices of one reading lean the same
way too, and a profile can mix them.

The reading of the modules costs the suite time, in a 4-core container:
`p256.ts` from 73 s to 190 s, `x25519.ts` from 4.9 s to 8.6 s, `aes.ts` from
2.5 s to 5.3 s and `chacha20poly1305.ts` from 2.3 s to 4.1 s, one run each.

On generic AArch64 clang 18 keeps many choices a conditional select whatever
the weight, so the reading finds less there than on x86-64: undoing the fix in
`base64urlRangeMask`, `bcryptRangeMask` or the bcrypt key position passes it.
It is not blind there: it fails with the fix undone in `ed25519Reduce`, in
`innerEnd` (leaning one way) and in `mlkemCsub` (the jump is in `addMessage`).

Linked servers were also read by hand, before the fix (`aae119eea`) and after
it, since the weights only stand in for a profile. Each was
`tests/link/net_interop_server` at `speed` with LTO, at baseline x86-64 and at
x86-64-v3. Its profile came from 300 handshakes with X25519MLKEM768, each
followed by one HTTP/2 request, and was merged once plainly and once by
`llvm-profdata merge --sparse`: four servers before and four after. The jumps
were listed by the source line they came from, inlined lines included:

| Code | before, all four | after, all four |
| --- | --- | --- |
| `innerEnd` | a jump on a decrypted byte in `TlsRecordProtection.open`: the leak of CT-25 | jumps on the length and on loop counters only |
| the message loop of ML-KEM | jumps on loop counters only | jumps on loop counters only |
| `mlkemCsub` | no jump, but 135 to 142 conditional moves, which another profile could turn into jumps | no jump, conditional move or blend |

So with this traffic only `innerEnd` was seen to branch. ML-KEM was exposed,
not caught: what stood between it and a jump was the code generator's choice.
Servers trained on other traffic were read earlier, before the message loop was
changed, and showed the same for `innerEnd` and no jump on a secret in
the ML-KEM functions. The run-time count of `nish_wipe` calls was the same
there, 159 a handshake, without a profile and with one at each CPU level.

No test repeats this reading. A test would have to find the functions by name
in the linked program. With a profile, `innerEnd` and both base64url functions
are inlined into their callers and leave no symbol, and which ML-KEM functions
keep one changes with the profile. Their callers also branch on public lengths
and states, which a scan for jumps cannot tell from a branch on a secret.
Such a test could pass having read nothing, so the gap is stated here instead.

`scripts/secret-masks.mjs` refuses the source shapes these masks had. It reads
shapes and not types, so a mask made some other way passes it: a multiply by a
secret bit, a mask whose parts are in two statements (`d = 26 - b`, then
`d >> 8`), a shift by an expression, or a helper in another directory. Only a
fixture or a module reading reads the machine code. `addMessage` was such a multiply, and neither found it: a
search of the optimized IR did.

### What the masks cost

Instructions a call without a profile, from `aae119eea` to the change, both
built with `--profile speed --allow-panics --link`. `valgrind
--tool=cachegrind --cache-sim=no` (3.22.0) counted each program whole at *n*
and at 2*n* calls, and a row is the difference over *n*, which leaves the
start-up out. The programs are `bench/crypto/curves/main.ts` and
`bench/crypto/kem/main.ts` (each run as `<kernel> <size> <n>`), and
`bench/std-net-tls-record.ts` and `bench/std-crypto-bcrypt.ts` with their
iteration count edited. The base64url program is not in the repository: it
encodes or decodes the same 83 bytes *n* times.

| One call | baseline x86-64 | `--cpu x86-64-v3` |
| --- | --- | --- |
| X25519 agreement | 687,871 → 687,871 (+0.00%) | 543,160 → 543,160 (+0.00%) |
| P-256 signing | 5,277,775 → 5,279,443 (+0.03%) | 4,441,984 → 4,443,060 (+0.02%) |
| P-256 verification | 4,472,784 → 4,473,618 (+0.02%) | 3,737,188 → 3,737,726 (+0.01%) |
| Ed25519 signing | 3,715,465 → 3,756,271 (+1.10%) | 3,653,557 → 3,695,772 (+1.16%) |
| Ed25519 verification | 3,629,608 → 3,649,164 (+0.54%) | 3,569,048 → 3,592,065 (+0.64%) |
| ML-KEM-768 key generation | 709,284 → 771,668 (+8.80%) | 498,003 → 699,514 (+40.46%) |
| ML-KEM-768 encapsulation, and one decapsulation that checks it | 2,756,277 → 3,132,698 (+13.66%) | 1,880,386 → 2,891,291 (+53.76%) |
| ML-KEM-768 decapsulation | 1,095,858 → 1,248,246 (+13.91%) | 735,459 → 1,153,722 (+56.87%) |
| one pass of the TLS record bench | 12,956 → 13,034 (+0.60%) | 12,195 → 12,269 (+0.61%) |
| one pass of the bcrypt bench | 12,169,996 → 12,171,240 (+0.01%) | 12,161,347 → 12,162,237 (+0.01%) |
| base64url, 83 bytes encoded | 7,981 → 9,320 (+16.78%) | 7,929 → 9,268 (+16.89%) |
| base64url, 83 bytes decoded | 7,407 → 7,404 (-0.04%) | 7,407 → 7,404 (-0.04%) |

ML-KEM pays most at x86-64-v3, where the optimizer had turned the reduction
into vector code and the barrier stops it: the linked kem bench holds 1,422
lines of disassembly that name a `ymm` register before the change and 358
after.

A whole handshake does not show it. The CPU time of
`tests/link/net_interop_server`, pinned to one core, for a full TLS 1.3 handshake with
X25519MLKEM768 and no profile, over 11 interleaved rounds of 1,500 on an Intel
Xeon at 2.10 GHz, as median (lowest to highest):

| Server | baseline x86-64 | `--cpu x86-64-v3` |
| --- | --- | --- |
| before | 933 µs (860 to 1,027) | 947 µs (833 to 1,053) |
| a copy of before | 933 µs (847 to 1,127) | 927 µs (813 to 1,033) |
| after | 933 µs (847 to 1,093) | 960 µs (913 to 1,127) |

The band is wide, so this rules out a large cost and not a small one.

### The search of the optimized IR

Every `select` and conditional branch left in the optimized IR of `std/crypto`
and of the TLS record, handshake and ticket modules was listed once, by hand,
at `-O3`, `-O3` for x86-64-v3 and `-Oz`, when its condition could be traced to
an element of an array. The one on a secret was the message bit in
`mlkemEncrypt`, now fixed: the same listing of `mlkem.ts` after the fix no
longer holds it. The rest, and why each is public:

- **AES-GCM and ChaCha20-Poly1305**: the verdict of the tag check of an open,
  which the caller is told, and the length of the key.
- **ML-KEM**: the rejection sampling of the matrix, whose seed is in the public
  key, and the range and hash checks of a public key.
- **P-256 and P-384**: points and scalars of a verification, the retry when `r`
  or `s` is zero, and the verdict that an agreement is the point at infinity.
  The digest a signature is over is public at each of its callers.
- **Ed25519 and ML-DSA**: decoding and verification only.
- **RSA signing**: the lengths in the key's DER, the bits of the public
  exponent, the padded message against the public modulus, and the verdict of
  the check of a signature just made.
- **bcrypt**: lane numbers, counts, whether the version is `$2a$`, the public salt
  and the verdict.
- **base64url**: padding and length. **JWT**: parsing the token's text.
- **TLS**: lengths, types, groups, and the lookup of a ticket's name.

Choices on a plain number parameter were looked at in part, not one by one:
those seen were lengths, offsets, counts and widths. `codec.ts` and
`verify.ts`, which read what is on the wire, were not listed. No test repeats
this search.

## CT-13: the readings

[#378](https://github.com/amritk/nish/issues/378) asked for `ladderStep` to be
timed on the inputs `std/crypto/x25519.ts` really gives it, in the full
seven-function driver and linked alone. Every reading below is max |t| over
the harness's tests at 300,000 samples a function, one run a seed, on an
`Intel(R) Xeon(R) Processor @ 2.80GHz` (`/proc/cpuinfo`), a 4-vCPU shared
cloud VM, with nothing else running. "Signed domain" is the one the harness
now holds the fixture to (below); "non-negative" is a first, narrower mask
(limbs in `[0, 2^26)` or `[0, 2^25)`) that the review of #537 found
under-stated the module's real inputs, and is kept here as a reading.

| fixture and compiler | inputs | driver | `ladderStep` max \|t\| |
| --- | --- | --- | --- |
| this one, `build/nish` at 69e5fe8 | signed domain | all seven | 1.90, 1.77, 2.24, 1.47 |
| this one, `build/nish` at 69e5fe8 | signed domain | `ladderStep` alone | 2.39, 2.12, 3.13, 2.52 |
| this one, `build/nish` at 69e5fe8 | non-negative | all seven | 1.66, 2.36, 2.33, 1.72 |
| this one, `build/nish` at 69e5fe8 | non-negative | `ladderStep` alone | 2.85, 1.74, 2.74, 1.99 |
| this one, `build/nish` at 69e5fe8 | out of domain | all seven | 2.09, 1.99, 1.46, 2.46, 2.27, 2.33, 3.22 |
| this one, `build/nish` at 69e5fe8 | out of domain | `ladderStep` alone | 2.18, 2.16, 1.56, 2.10 |
| the one CT-13 was read on (0d362c59), the 0.16.0 seed | out of domain | all seven | 2.26, 2.14, 2.36 |
| this one, plus two leaks of the fixture's own (below) | non-negative | all seven and the leaks | 2.07, 1.60 |
| this one, plus two leaks of the fixture's own (below) | out of domain | all seven and the leaks | 1.97, 2.31 |

How each row was taken. Only the "signed domain, all seven" row is a run of
the committed `tests/ct-timing.js`. Every other row was taken with a harness
that is not committed, and cannot be repeated with the one that is:

- "out of domain, all seven": three runs with `tests/ct-timing.js` as it is
  on `main` at 69e5fe8, before `DOMAINS` existed, and four with a scratch copy
  of this harness whose `DOMAINS` lookup was switched off.
- "non-negative": the first version of #537 (a commit squashed into f2fd9ab), whose single
  `ct_field25519` mask is no longer in the tree.
- "`ladderStep` alone", in every domain: a scratch copy of the harness that
  filtered the fixture's specs (and its `DOMAINS` entry) to `ladderStep`
  before it wrote the driver.
- the fixture CT-13 was read on: `tests/ct-timing.js` from a worktree at
  0d362c59, with `--nish` naming the 0.16.0 seed.
- the two rows with leaks: the first version of #537's harness, and the scratch copy without
  `DOMAINS`, on the fixture with the two leaks added and then reverted.

The weekly `ct-timing.yml` run of 2026-10-05 (9552a94, 1,000,000 samples,
out of domain) is the second machine: 1.17 on an `INTEL(R) XEON(R) PLATINUM
8573C` and 2.09 on the aarch64 runner. In the signed-domain runs the other six
functions read at most 3.74 (`fieldSub`, once), and `fieldSub`'s 11 did not
recur in any run.

**What this establishes.** On this VM, on today's fixture, `ladderStep` does
not differ between the classes, in its domain or out of it, in either link
layout. On the fixture CT-13 was read on, it did not differ in the one
configuration measured there: out of domain, in the full driver. On the two
CI runners it did not differ in the one reading each has: out of domain, in
the full driver, on today's fixture.

`clang -O2` compiles `ladderStep` and the field functions it calls, for x86-64,
to `mov`, `lea`, `add`, `sub`, `neg`, `and`, `xor`, `sar`, SSE moves, `paddq`,
`psubq` and `imulq`, and calls to `condSwap` and `fieldMul`: no divide and no
branch, which `tests/ct-asm.js` already pins on both targets, and none of those
is documented as taking an operand-dependent time on current x86-64 cores.

**What it did not, at 300,000.** The 35–42 was never re-run on the host that
produced it. The harness has not changed since #377, but the fixture has (#426
rewrote its arithmetic in `u64`, which moves its code and the driver's
layout), and a layout effect on that host is an explanation, not a
measurement. The aarch64 code was not inventoried, and the CI runner's 2.09
was its only reading. So CT-13 stayed open at its severity.

**At 1,000,000 samples, with the committed harness.** Twenty runs of the
committed `tests/ct-timing.js` at `c90d8fa`, `--samples 1000000`, on the same
VM with nothing else running, one run a cell. "Alone" is `--function
ladderStep`, which links `ladderStep` with the controls only; "out of domain"
is `--out-of-domain`, the whole range of the fixture's types, as CT-13 was
read.

| inputs | driver | seed 101 | seed 202 | seed 303 | seed 404 | seed 505 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| the module's domain | all seven | 1.57 | 2.35 | 1.73 | 1.92 | 2.49 |
| the module's domain | `ladderStep` alone | 1.71 | 1.53 | 3.10 | 2.75 | 2.34 |
| out of domain | all seven | 1.59 | 1.78 | 1.84 | 2.13 | 2.22 |
| out of domain | `ladderStep` alone | 1.34 | 1.87 | 2.04 | 1.70 | 2.19 |

Every run exited 0, no function crossed 4.5 even once, and every control
differed: at seed 101 in the domain, `naiveEqual` read 2,590 and the three
domain controls 22,780, 25,733 and 699. The weekly runs since read 1.22
(`ubuntu-latest`, 39201550804) and the readings above it. A difference
between the classes the size of the 35–42 at 300,000 samples grows with the
square root of the sample count, to some 64–77 at 1,000,000; the largest of
these twenty is 3.10.

The aarch64 code is now inventoried too: `clang-18 -O2
--target=aarch64-unknown-linux-gnu` compiles `ladderStep` and the six functions
it calls to `ldr`, `ldp`, `str`, `stp`, `add`, `sub`, `neg`, `and`, `eor`,
`asr`, `lsl`, `mov`, `movk`, `movi`, `dup`, `mul` and `madd`, `bl` to the
field functions, and one unconditional `b` (`fieldSquare`'s tail call into
`fieldMul`): no divide and no conditional branch, and every one of them is in
Arm's list of instructions whose timing does not depend on their data under
FEAT_DIT. `x25519` and `x25519Base` set PSTATE.DIT around the ladder on Linux
where the kernel reports FEAT_DIT, so there that is the architecture's
guarantee; on macOS and on a core without FEAT_DIT it is the cores' behaviour
([The bit around std/crypto](#the-bit-around-stdcrypto)).

**The verdict: an artefact, not a leak.** In 54 runs on this VM since (a VM
of the same class as the one that read 35–42, not that host),
on two versions of the fixture, in both link layouts and on both input ranges,
`ladderStep` has not read above 3.22, nor above 4.5 on the CI runners of
either architecture in three weekly runs; and its code
on both targets is made only of instructions whose time does not follow their
operands.

The 35–42 is not a property of the function. Its cause on the host
that produced it is not measured, and cannot be now: the fixture and the
driver it was read in are not the ones in the tree. CT-13 is closed as an
artefact and is not counted as a finding. The re-measure rule (below) is not
what closes it: the 35–42 repeated on every run, and would have repeated on a
fresh seed too, so a reading like it still fails the run.

**The harness's domain.** A reading on 64-bit limbs is about a function the
module never runs, so `DOMAINS` in `tests/ct-timing.js` gives each function
the fixture times the inputs the module gives it, from the bounds
`std/crypto/x25519.ts` states: `f25519Mul` and `f25519MulA24` are handed the
sum or difference of two reduced elements, signed and below 2^27 in magnitude
(`fieldMul`, `fieldSquare`, `fieldMulA24`); the other functions are handed
reduced elements, below 2^26 in magnitude, limb 1's final carry out of limb 0
included (`f25519Carry`); and the swap bit is 0 or 1. The five-limb functions
are timed on unsigned words the same way: `f25519Mul51`, `f25519Square51` and
`f25519MulSmall51` on limbs below 2^53, the sum or difference they accept, and
the others on limbs below 2^51.

`ct_signed_limbs` in `tests/ct-timing/dudect.c` makes each secret limb signed
with a magnitude below the bound, after `ct_fill`, in both classes, so a fixed
word stays one fixed limb (and zero stays zero) and the class is still only in
`ct_fill`'s mask. The run fails with
exit 2 when a fixture in `DOMAINS` is gone, when its entry names a function it
does not time or misses one it does, and when an entry narrows a secret its
function does not take or leaves one unnarrowed.

**The domain's own controls.** For each limb bound and scalar mask a domain
uses, the driver also times a leak written in C (`ct_first_nonzero`, which
stops at the first non-zero limb, and `ct_work_if`, which does extra work
when the scalar is non-zero) on a buffer or scalar of its own. Each must
differ like any `expect=branch` function. What they cover is the narrowing
itself: their `prepare` lines come from the same emitters as the fixture's
(`fillArray`, `fillScalar`), with the same bound or mask from `DOMAINS`, and
call the same `ct_signed_limbs`, so a narrowing that erases the secret fails
them. Their class 0 is zero whatever `--fixed-class` says, since zero is the
value both leaks turn on.

They do not read the fixture's own lines back; that each of those
narrows the buffer it fills holds by construction, since the emitter is given
one name for both. They are also not the run's control: CT-12's
`expect=branch` functions are still required, and a run without them fails
with exit 2 whatever the domain controls read. In the signed-domain runs they
read |t| = 4,934–25,611 (limbs) and 380–430 (scalar). With `ct_signed_limbs`
changed to erase every limb, both limb controls read about 1.7, and with the
`swap` mask set to 0 the scalar control read 1.52; both runs failed with exit
2.

Two leaks added to the fixture for the first measurement, and not kept, read
the same way through the first mask: `limbLeak`, which returns at the first
non-zero limb, read |t| = 1,297 and 2,105 narrowed and 1,383 and 656 not;
`highBitLeak`, which does 200 extra multiplies when bit 40 of limb 0 is set,
read 791 and 1,088 unnarrowed and 1.77 and 0.98 narrowed, which failed the run
with exit 2 as a control that did not differ.

## The re-measure rule

CT-19's 5.64 was one excursion in the tail of one percentile, on one seed.
Each function is timed 102 ways (uncropped, 100 cropped percentiles and a
second-order test), and the harness compares the largest |t| of the 102 with
4.5. The tests share their samples and the cycle counts are quantized, so only
10 to 76 of the 102 are distinct in a run, but that is still the largest of
dozens of correlated statistics, on a machine that other tenants share.

**The null rate, measured.** `--null` prepares both classes as class 1, so no
class differs and every |t| it prints is noise. Twenty A/A runs on this VM at
1,000,000 samples (seeds 104,729 × 1 to 20) each printed "0 of 50 functions
above |t| = 4.5, 0 of them again". Leaving out the three domain controls, which
time a C leak rather than the fixture, that is 940 function-runs. Their max
|t| had a median of 1.91, a 90th percentile of 2.70, a 95th of 2.96 and a 99th
of 3.46; six were above 3.5, one above 4.0, the largest 4.08 (`tableLookup`).
None crossing in 940 bounds the rate on this VM below 0.32% a function-run (95%
upper bound); a Gaussian fit to the tail puts it near 0.012%, or about 1% of
weekly runs of some 92 function-runs on two runners.

On the runners themselves, dispatch run 39733213208 of `ct-timing.yml`
(`aa_runs: 10`, head `6717ff9`) found 0 of 540 function-runs above 4.5 on the
x86-64 runner, an AMD EPYC 9V74, and 0 of 540 on the arm64 runner. None in 540
bounds each runner's rate below 0.55% a function-run (95% upper bound); it does
not make it zero, and CT-19's one crossing in the weekly runs before it stands.
Each timing run now measures its own runner's null as well ([the CPU
fingerprint and the same-runner
null](#the-cpu-fingerprint-and-the-same-runner-null)).

**`macEqual` beside its neighbours.** The 102 tests of each function, dumped
from six runs at 1,000,000 samples (seeds 11 to 66), on this VM:

| function | mean \|t\| | sd of t | runs' max \|t\| | tests above 2 |
| --- | ---: | ---: | --- | ---: |
| `macEqual` | 0.76 | 0.90 | 1.42–2.55 | 1.8% |
| `tableLookup` | 0.50 | 0.64 | | 0.2% |
| `timingSafeEqual32` | 0.47 | 0.66 | | 0.5% |
| `timingSafeEqual48` | 0.90 | 1.12 | | 5.1% |
| `timingSafeEqualAt16` | 0.90 | 1.03 | | 9.0% |

`macEqual` sits inside the spread of the K1 comparisons, which nothing has
read as leaking, and on 20 more seeds (7,919 × 1 to 20) its max |t| was
0.79–2.89. The two classes hand it different answers (both arrays the same
fixed word, zero when these were taken, so `0xFFFFFFFF`; random, so 0), but it
computes the answer with the same instructions either way. Its 5.64 and 3.35 were both at upper cropped
percentiles (89 and 76) with the uncropped test near zero (-0.92 and 0.35):
the tail of the distribution moved, not its body, which is what an interrupt
or a frequency change on a shared host does.

**The rule.** A function above 4.5 is timed again, by itself, on a fresh seed:
the same linked driver run with the function's name as a filter, so the layout
it was read in is kept, rather than a driver linked for it alone. The seed is
derived from the run's (`seed × 0x9e3779b97f4a7c15 mod 2^64`, named on the
table's first line as "re-measured on seed").

The function is a finding, exit 1, only when it crosses on both. One that
crosses once and not again stays in the table with its second |t|, as "crossed
once, did not repeat", and is named in the summary line; the run passes, and
the report job comments on the open `ct-timing` issue, or opens one when none
is open, so that a function that crosses once every week is seen.

A re-measure seconds later on the same shared runner is not independent of the
first, so the rule's own false-positive rate is not claimed beyond what the A/A
runs above measured. A large leak is not hidden by it: every control and every
leak this record has timed read |t| in the hundreds or thousands, and crosses
on any seed. That shows the rule's power for large effects only: a weak leak
near the threshold, |t| about 4 to 6, can cross once and not again by chance,
which is why a crossed-once row is put in front of a person rather than
dropped. The controls are never re-measured: each must differ on its first
measurement, or the run fails with exit 2, so a harness that cannot see a leak
cannot pass by asking twice. A reading like CT-13's, which repeated on every
run, still fails it.

Both branches were shown with a scratch copy of the harness whose threshold
was 1.5, at `--quick`, seed 7: 21 of 46 functions crossed, 9 read "crossed
once, did not repeat" and were named as such, 12 crossed again and were
named as found on two seeds, the controls differed, and the run exited 1.

## The CPU fingerprint and the same-runner null

A |t| means something only beside the machine it was read on and that
machine's noise, so each timing run now carries both (anchors at `1fab4c8`,
the parent of the change that adds them; the names are in
`tests/ct-timing.js`).

**The fingerprint.** `cpuFingerprint` prints one line before the table,
`ct-timing: CPU (cpu0, from /proc/cpuinfo and sysfs): …`, read from the kernel
and never guessed. On x86-64 it names `vendor_id`, `cpu family`, `model`,
`stepping`, `microcode` and `model name`; on aarch64 `CPU implementer`, `CPU
part`, `CPU variant` and `CPU revision`, and `MIDR_EL1` from
`/sys/devices/system/cpu/cpu0/regs/identification/midr_el1` when it is
readable. A part is named only where it can be cited (`ARM_PARTS`: implementer
0x41 with 0xd0c Neoverse N1, 0xd40 V1, 0xd49 N2, 0xd4f V2, from each core's
TRM and Linux's `cputype.h`); any other prints its raw values.

The line also gives the `hypervisor` flag, the cpufreq `boost` and intel_pstate
`no_turbo` state and the kernel release. A field the kernel does not give
prints "unreadable", never a default. On a host with no `/proc/cpuinfo` the
line reads `ct-timing: CPU from os.cpus() only (…)` and says what it fell back
to. On this VM it reads:

```log
ct-timing: CPU (cpu0, from /proc/cpuinfo and sysfs): x64 GenuineIntel family 6 model 85 stepping 7 microcode 0x1 "Intel(R) Xeon(R) Processor @ 2.80GHz"; hypervisor flag set; cpufreq boost unreadable; intel_pstate no_turbo unreadable; kernel 6.18.44-fc-v140; 4 logical CPUs
```

**The same-runner A/A pass.** After the timing pass, every driver it linked is
run again with `--null`, on a seed derived from the run's (`seed ×
0xbf58476d1ce4e5b9 mod 2^64`, named on the table's first line as "same-runner
A/A pass on seed"), and a function above 4.5 there is re-measured as the
timing pass's are.

The table gains an `A/A |t|` column, and a line beside it
reads `ct-timing: the same-runner A/A pass: K of N functions above |t| = 4.5
(…), M of them again on a fresh seed`. It is printed before the controls are
judged, so a run that fails on a control still says what its null read.
`--no-aa` leaves the pass out; `--null` runs never take it, since they are
the null.

It reports and never decides. The exit code is the timing pass's alone: a
quiet null does not clear a finding, a noisy one does not excuse it, and the
controls must still differ on their first measurement (exit 2).

When the A/A pass crosses on a function the timing pass flagged, once or twice,
the summary line says so: `the same-runner A/A pass crossed on … too, so this
machine's noise reaches the same function: re-run before reading it as a leak`.
The report job of `ct-timing.yml` puts each runner's fingerprint line and A/A
line above its table in the issue comment, and files a run whose A/A pass
crossed as it files a function that crossed once.

Shown with a scratch copy of the harness whose threshold was 1.5, at
`--quick`: 38 of 54 functions crossed in the A/A pass and were named, 25 of
the timing pass's flagged functions were named as crossing in it too, and the
run exited 1 on the timing pass's 30 findings, as it would have without the
pass.

**What this does not do.** The test stays statistical. A same-machine null
bounds the rate of false alarms on that machine, on that day; it never makes
it zero, and a run with a quiet null can still cross on noise. It does not
make a weak leak, |t| near the threshold, visible: such a leak and a noisy
null look alike, which is why both are put in front of a person. It says
nothing about a CPU the runners never drew (the fingerprint says which ones
were), nor about inputs the fixtures never use. One of those is an operand of
all zeros, which only `--fixed-class zero` times: a path taken for that value
alone does not show against the half-weight word. A public scalar the harness
is not told a value for is zero, so a loop it bounds may do no turns.

## CT-24: the readings

**What was read on the 8370C.** One run,
[39733198500](https://github.com/amritk/nish/actions/runs/39733198500), at
1,000,000 samples a function on seed 650019092, re-measured on seed
3548136485484906148, with class 0 zero. The two right-hand columns are one run
each of `node tests/ct-timing.js --samples 1000000 ct_asm_p256` on another CPU,
an `Intel(R) Xeon(R) Processor @ 2.30GHz` (family 6 model 167, a 4-vCPU cloud
VM), on seeds 897597669 (zero) and 897697547 (half). They are not evidence
about the 8370C, and they time `p256TableMove`, `p256TableSelect` and
`p256WindowStep` on narrower inputs than the 8370C run did ("What is not
known", below). Each cell is max |t|.

| function | 8370C, zero | 8370C, zero, again | model 167, zero | model 167, half |
| --- | --- | --- | --- | --- |
| `p256FiatMul` | 56.27 | 54.17 | 2.56 | 1.44 |
| `p256TableMove` | 11.98 | 50.29 | 1.97 | 1.57 |
| `p256TableSelect` | 33.48 | 54.72 | 1.15 | 1.60 |
| `p256PointDouble` | 21.46 | 20.18 | 2.59 | 2.16 |
| `p256PointAdd` | 5.66 | 6.07 | 2.48 | 2.93 |
| `p256WindowStep` | 24.18 | 24.55 | 3.36 | 2.05 |
| `p256PointAddMixed` | 13.11 | 11.73 | 1.72 | 2.21 |

On model 167 none of the 24 functions timed crossed 4.5 in either run, none of
the 26 in either A/A pass did, and both controls differed (`naiveEqual` 783.62
and 1000.62, `leakyDivstep` 443.45 and 878.52).

**What the weekly runs read since.** Nine more, all with class 0 zero, and
none drew an 8370C on x86-64. P-256 functions above
4.5 there (a finding is one that crossed again on the fresh seed too):

| run | x86-64 CPU | P-256 functions that crossed (then again) |
| --- | --- | --- |
| [40271340354](https://github.com/amritk/nish/actions/runs/40271340354) | AMD EPYC 7763 | `p256PointDouble` 5.55 (5.28); `p256WindowStep` 6.08 (1.98) |
| [41389864971](https://github.com/amritk/nish/actions/runs/41389864971) | AMD EPYC 7763 | `p256BaseStep` 8.24 (10.53) |
| [42563166694](https://github.com/amritk/nish/actions/runs/42563166694) | AMD EPYC 7763 | none |
| [43806329809](https://github.com/amritk/nish/actions/runs/43806329809) | AMD EPYC 9V74 | none |
| [45113368539](https://github.com/amritk/nish/actions/runs/45113368539) | Intel Xeon 6975P-C | none |
| [46355019265](https://github.com/amritk/nish/actions/runs/46355019265) | AMD EPYC 9V74 | `p256TableSelect` 4.88 (2.69) |
| [47751167638](https://github.com/amritk/nish/actions/runs/47751167638) | AMD EPYC 7763 | none |
| [49214792709](https://github.com/amritk/nish/actions/runs/49214792709) | AMD EPYC 9V45 | `p256WindowStep` 4.56 (6.50); `p256PointDouble` 4.56 (4.16); `p256BaseStep` 5.76 (2.89) |
| [50729827186](https://github.com/amritk/nish/actions/runs/50729827186) | AMD EPYC 9V74 | none |

The last two also exited 2, because the control `sha3XorBlockBranching` did not
differ: the harness left its public `rate` at zero, so its loop did no turns. It
is given SHA3-256's 136 now (`INPUTS`).

So a P-256 function crossing twice is not peculiar to Ice Lake, and does not
happen in every run on one CPU model. The readings of 20 and more have been
seen only in the one 8370C run.

**What is not known.** Whether the seven repeat on an 8370C; whether they
still differ there when class 0 is not zero; and how often that CPU's A/A pass
crosses. The A/A runs in [the same-runner null](#the-cpu-fingerprint-and-the-same-runner-null)
drew other CPUs. A Hertzbleed-class effect (power, and so frequency, that
follows the operands' bits) and an effect of the Ice Lake core itself are both
possible, and neither is measured.

For three of the seven the 8370C run did not compare operands alone. Its class
0 gave `p256TableMove` a `hit` of zero, so one class moved nothing and the
other moved. It gave `p256TableSelect` and `p256WindowStep` the digit 0, which
selects entry 0, against a random 32-bit digit, which almost never names one of
the 16 entries, so the other class selected nothing. Those random digits are
values no caller passes, and the harness's 256-element arrays were shorter than
the 384 elements the two functions index. Their readings on that run may come
from any of this, and `p256TableMove` and `p256TableSelect` are masked moves
with no multiply in them that read among the largest.

**What the harness can now ask.** Class 0 is `0x9c5a3369c5a6964b`, repeated:
four bits set in every byte, so about the weight a random secret has on
average. For a secret that is only an operand, a difference that is there
against zeros and goes against this word points at the operands' weight; one
that stays does not. **That rule does not hold for a digit, a flag or a mask**,
where the class also changes which entry is selected or whether a move
happens. Each of those now holds only values its callers pass, in both classes
(`INPUTS`, `secrets`): class 1 is random over that range, and class 0 is one
value in it, under `half` the P-256 digit 11, a flag of 1 or a mask of all ones, and
under `zero` the digit 0, a flag of 0 or a mask of zero. So a leak in which
path is taken can show under either, and no conclusion about weight follows
from comparing the two. For `p256TableMove`, `p256TableSelect` and
`p256WindowStep` the two classes ask whether the reading repeats, not why. The
arrays a table function takes are as long as it indexes (`elements`). A control
that stops at the first zero keeps a zero class, or its loop would run to the
end in both classes. The readings in this record from before this change
(CT-13, CT-19 and the seven above) were taken with zeros; `--null` runs are
unaffected, since both their classes are random.

**To close it.** Dispatch `ct-timing.yml` with `p256_runs` until the
fingerprint names an 8370C, and read the seven under both classes beside that
runner's A/A pass. That has not been done: the one dispatch this change tried
was refused (HTTP 403, the token may not dispatch), so no `p256_runs` run has
been made in CI.

## The reading with DIT on

PSTATE.DIT is a bit of an AArch64 thread's state. While it is set, a core with
FEAT_DIT runs the instructions on Arm's list in a time that does not depend on
their data; while it is clear, which is how Linux starts a program, the
architecture promises nothing.

### The bit around std/crypto

An exported function or public method of the eleven files `aes`,
`chacha20poly1305`, `ct`, `ed25519`, `hkdf`, `hmac`, `mlkem`, `p256`, `p384`,
`rsa-sign` and `x25519` that takes a secret runs its work between `ditEnter()`
and `ditLeave(entered)` of `std/crypto/ct.ts`, or hands it to one that does.
Two kinds do neither: the pieces below, and the ten the check lists as
`DIT_MOVES` (`aesKeyWipe`, `f25519Copy` and the like), which only allocate,
store, copy or wipe, and compute nothing from a secret.
The two compile to `nish_dit_enter` and `nish_dit_leave` in
`runtime/runtime-chacha20.c`. The first reads the bit, sets it if it was clear
and answers whether it did; the second clears it only for that answer. So a
pair inside another leaves the outer one's bit on, and a caller that had set
the bit finds it still set.

| platform | what the pair does | what the aarch64 or x86-64 reading rests on |
| --- | --- | --- |
| Linux aarch64, `HWCAP_DIT` reported | sets the bit and puts it back | the architecture's guarantee, for the instructions on Arm's list |
| Linux aarch64 without it | asks the kernel once a process, and sets nothing | the cores' behaviour |
| macOS arm64 | nothing: `nish_dit_enter` answers 0 | the cores' behaviour (open, below) |
| x86-64 | nothing: `nish_dit_enter` answers 0 | the cores' behaviour, or the operating system's DOITM setting |
| wasm32 | no call is emitted | nothing: an engine's code is outside this record |

What the guarantee does not reach:

- **Other modules.** The rest of `std/crypto` (`sha256`, `sha3`, `sha512`,
  `base64url`, `scram`, `bcrypt` and `jwt` among them) and `std/net` hold no
  pair of their own. Their code runs with the bit on when a function above
  calls it, and as the caller left it otherwise.
- **Exported pieces.** The field and round functions the check lists as
  `DIT_PIECES` (`f25519Mul64`, `aesBitslicedRound` and the like) rely on their
  caller's pair. No other exported function that takes a secret calls one
  outside a pair; `ed25519Verify`, which takes none, reaches the `f25519`
  pieces with no pair. A program that calls one sets its own.
- **Operators and branches the check does not report.** It reads names, not
  types. Before a pair, or anywhere in a function without one, it reports a
  loop, a bitwise operator, an element access (`[]`) and a call outside its
  lists. It reports no other operator (arithmetic, `*`, `/` and `%` included,
  comparison or logical) and no branch, because the length tests there use
  them. One of those on a secret would pass it.
- **Functions the check does not search.** It reports nothing in the body of a
  function its lists name, a loop, a bitwise operator and an element access
  included: `DIT_PUBLIC` (exported, and given no secret), `DIT_MOVES` and
  `DIT_PIECES` (above), and `DIT_PLAIN` (nine private helpers for lengths,
  labels, counters and copies). `f25519Copy`, for one, loops with no pair.
  `DIT_KNOWN` accepts two pieces of public work in functions it does search:
  the hash of the message in `p256SignSha256`, and the base point `x25519Base`
  writes. Each entry was read by hand, and no test shows an entry is right.
- **Helpers the check follows.** A call of `gcmSealInto` or `polySealInto`
  (`DIT_HELPERS`), which hold the pair for both forms of a seal, is followed to
  the helper's enter instead of reported. The exports that call one are
  searched in full.
- **Arithmetic the compiler moves.** Neither form of the pair holds arithmetic
  on a value already in a register, which the compiler may schedule on either
  side of it: a comparison's last `diff === 0`, or any other step on a secret
  loaded inside. What each form does order is memory. As calls, the
  declarations carry no `memory(...)` attribute, so LLVM may not move a load or
  a store of memory the call could reach across either one. Under `-flto`,
  which the speed, size and napi profiles of `scripts/build.sh` use, the calls
  are inlined to assembly that clobbers memory, which orders the same accesses.
  Neither orders a load or a store of a local whose address never leaves the
  function. So the pairs are written to read a secret after the enter, as
  `aesGcmOpen` does its hash key, and the machine code of a linked program is
  not checked for arithmetic outside one. Open.
- **macOS arm64.** Apple's cores have FEAT_DIT, and the runtime does not ask
  for it there. Open.
- **The cost on aarch64 hardware**, which has not been measured.

### Reading it in the timing harness

The harness times fixtures that import nothing from `std/crypto`, so no pair
runs in them and the harness alone decides the bit. It reads both states. The
timing pass and the A/A pass run with DIT explicitly cleared. Where the kernel reports `HWCAP_DIT`, a
third pass then runs every driver again with DIT set, on the timing pass's own
seed and in the same linked binaries, so the two readings of a function differ
by the bit and by the moment they were taken. Its largest |t| is the table's
`DIT on |t|` column, a function that crosses is re-measured on the fresh seed
as in [the re-measure rule](#the-re-measure-rule), and a summary line counts
the crossings and says whether the controls still differed. `--no-dit` leaves
the pass out, and `--null` never runs it.

The setting is checked. `DIT_C` in `tests/ct-timing.js`, linked into every
driver, sets or clears the bit before `main` and reads it back when the driver
exits; a driver whose bit is not the one asked for stops the run with exit 2.
The output's `ct-timing: PSTATE.DIT: …` line says which of four things
happened: both states were read, the core has DIT but the pass was left out
(`--no-dit`, `--null`), the core has no `HWCAP_DIT`, or the platform is not
aarch64 Linux.

Like the A/A pass it reports and does not decide: the exit code is the timing
pass's. A function that crosses with DIT off and is quiet with it on is a
reason to look at a data-dependent instruction on that core, not a proof of
one.

**What was run.** The pass has been run under `qemu-aarch64` only, which
shows that the bit is set, held and read back, and says nothing about timing.
No reading with DIT on has been taken on aarch64 hardware yet; the weekly
`ct-timing.yml` run on `ubuntu-24.04-arm` takes one if that runner's core has
FEAT_DIT, and its PSTATE.DIT line says if it has not.

**What it does not cover.** x86-64 has the same kind of control, Intel's
data operand independent timing mode (DOITM), but it is a bit of a
model-specific register that only the kernel can write. A program cannot turn
it on for itself, so on an Intel core that needs it the constant-time claims
rest on the operating system's setting: a platform limit, which this harness
neither changes nor reports. Neither mode covers power use or frequency.

## Checked arithmetic and the fixtures

Signed `+ - *` became a checked panic after this record was written
(`docs/LANGUAGE.md`, "Semantics decisions"), and the check is a conditional
branch, on a secret when the operands are secret.

So the constant-time code does its arithmetic where no check is emitted, in
one of three ways. The base64 character maps in `std/crypto/base64url.ts`
(both alphabets, and `base64urlRangeMask` they share; x509's own copy,
`x509RangeMask`, went when its padded base64 moved there) stay plain `i32`:
each masks its input, a sextet to 6 bits and a character code to 16, and the
range bounds are `integer<0, 255>`, so `src/analysis/bounds.ts` proves every sum and
no check is emitted; the `ct_asm_k1_base64url` rows, "no branch, call,
secret-indexed access or secret-dependent latency", fail if one is. x25519's
limbs go through `f25519Add64`, `f25519Sub64` and `f25519Mul64`, which are
`wrappingAdd`, `wrappingSub` and `wrappingMul` from `nish:unsafe`: they wrap
and carry no check, and their bounds are the ones the module proves in its
comments. Values that are `u32` or `u64` all the way through, P-256's Fiat
limbs among them, wrap by their type. The public offsets of the loads and
stores the fixtures read (`at + k`) go through `wrappingAdd` in the AES,
ChaCha and base64url fixtures; elsewhere a check left on one branches on a
public value, which the "branches on public values only" rows allow.

Every fixture's copy changed with its module, and each still passes its link
test against the module. A check the compiler proves away — a loop counter, a
masked value — is no branch at all, and the fixtures rely on that too.

## Loops read whole (WP34 ct-asm)

Until this stage the check refused every conditional branch, so a function
with a loop, even one whose trip count is public, could never pass it, and
every loop in K2, K3 and K4 was held by review. A fixture can now mark a spec
`loops` (`// ct-check: ladderLoopScratch secret=contents loops`), and the function
is read with its labels:

- **The walk settles.** Each label's taint is the join of every edge into
  it, the back edge included, and the walk repeats until no label's state
  grows (`settle` in `tests/ct-asm.js`). A secret carried round the loop
  reaches the top of the next pass, so a load it indexes on the second pass
  is refused like one on the first. Followed callees are read the same way.
- **A branch is refused only on secret flags.** A loop on a public counter
  passes; one that stops on a secret byte is refused as `branch`.
- **`noloop`.** A `loops` spec must reach a back edge: a branch or jump to a
  label at or above it, in the function or in a callee the check follows (a
  callee's back edges count for its caller, so `fieldInvert`, whose loops
  are its callees', is read as a loop). One that reaches none is refused: a check
  that read no loop would pass whatever the loop did, so a spec cannot keep
  passing after clang unrolls its loop away. A forward branch is not a loop,
  so the bounds check or length guard an unrolled body keeps does not make
  one. A function clang does unroll whole is marked `branches` instead of
  `loops`: read the same way, its branches judged by their flags, no loop
  claimed for it.
- **A panic does not return.** A call to a `nish_panic_*` function ends its
  path, since the branch that reaches it has already been judged; a bounds
  check on a public index passes, and one on a secret index is refused as
  `branch`. Any other call out is still `call`. The model knows a panic by
  its symbol's name alone, not by a `noreturn` it reads, so a corner calls
  one unconditionally ahead of a loop and requires `noloop`: the loop after
  it is never reached, and its back edge is not counted.

Two rules of the model changed with it, each a false refusal the new targets
met, and each pinned by a `STACK_CORNERS` row that fails when the rule is
reverted:

- **`set<cc>` writes one byte.** It carries no size suffix, and the model
  took the width from the operand it could not size: `seto 7(%rsp)`, the
  spill of `chacha20XorInto`'s overflow check, smeared secret over the slots
  beside it. A secret byte it does write is still secret (`seto` byte, refused
  as `load`).
- **A narrow read at an index the model cannot place is an element.** Such a
  read from the stack was taken to be possibly the frame's own pointer to a
  stack array, so storing it off the stack was an `escape`. Only an
  eight-byte read can be that pointer; a narrower one is an element of the
  array and may be stored anywhere. On aarch64 the width is the register's:
  `ldr w9` is a four-byte element and passes, `ldr x9` at the same index may
  be the pointer and is refused as `escape` (a pair of corners).

The back-edge rule has its own corners, each made to fail by reverting it:
an unrolled body with only a forward bounds check (`noloop`); a loop on a
public counter (passes); and a secret carried round the back edge to index a
load on the next pass, through a stack slot and through a register (`load`).

The functions now read this way, on x86-64, aarch64 and x86-64 at
`x86-64-v3`, each beside a variant written to leak that must fail:

| module | read with `loops` (or `branches`) | written to fail |
| --- | --- | --- |
| `std/crypto/chacha20poly1305.ts` | `chacha20Core` (the twenty rounds), `chacha20XorInto`, `poly1305Absorb`'s whole-block loop (`ctPoly1305AbsorbWhole`), and the block loop of each representation, `poly1305Blocks64` and `poly1305Blocks26`; as `branches`, since only the length guards are left once clang unrolls them, `poly1305Clamp64` and `poly1305Finish64` | `ctChacha20XorIntoToZero` (stops at a zero byte: `branch`), `ctChacha20SboxStream` (a table lookup: `load`) |
| `std/crypto/aes.ts` | `aesEncryptBatch` (the bitsliced block loop, every round); as `branches`, since clang unrolls them whole and leaves only the length guard, `aesPack`, `aesUnpack` and `aesSubWord`, and `gcmHashKeySet`, whose one branch is on the length of H's array | `aesPackToZeroByte` (`branch`), `aesSubWordsByTable` (`load`) |
| `std/crypto/x25519.ts` | `x25519LadderLoop`, the 255-step ladder (`ladderLoopScratch`), `f25519SquareTimes`, `f25519Pow250`, `f25519Invert`, `f25519DecodeInto`, `f25519EncodeInto`; with no branch at all, since clang unrolls them whole, `x25519LadderStep` (`ladderStepScratch`), `f25519Mul` (its ten rows written out as `f25519MulRow` calls, which keeps `wide` at stack offsets the model places; a rolled row loop stores to it at a counted index, which the model cannot place, and so taints every spill slot) and `f25519Square`; and the five-limb field of x86-64 and AArch64: `f25519LadderLoop51`, `f25519Invert51` (each through a wrapper that holds its scratch) and `f25519SquareTimes51` with loops, and `f25519LadderStep51`, `f25519Mul51`, `f25519Square51`, `f25519MulSmall51`, `f25519Add51`, `f25519Sub51`, `f25519Swap51`, `f25519Decode51` and `f25519Encode51` with no branch at all | `ladderLoopToTopBit` (`branch`), `indexAfterMul`, `indexAfterMul51` and `decodeThroughTable` (`load`), `fieldAddUnrolled` (`noloop`) |

The ChaCha20 and AES functions are copies of the module's text, differing
only in `export` and, for ChaCha20, a `ct` prefix on each name, and
`tests/run.js` compares each with its function in the module ("ct_asm's
loop copies match std/crypto/chacha20poly1305.ts", "… std/crypto/aes.ts"),
so an edit to the module that the copy does not take fails the run. The
Absorb copy is the module's function up to its padded tail; it takes the
64-bit limbs on both architectures the check reads, so the 26-bit loop, which
wasm32 and Node run, is read on its own. The X25519
copies are the module's text through a fixed set of rewrites, each named in
the fixture's header (the module's names mapped to the fixture's, the
short-array early returns, comments and blank lines dropped, and `a[i]`
written as `uncheckedGet` or `uncheckedSet`), and `tests/run.js` applies them
to the module and requires every copy ("ct_asm_x25519's copies match
std/crypto/x25519.ts"); `main` also runs X25519 on them against RFC 7748's
vectors. For that, `x25519Ladder`'s loop and step are their own functions in
the module, `x25519LadderLoop` and `x25519LadderStep`, and its decode and
encode are split from their allocations (`f25519DecodeInto`,
`f25519EncodeInto`). The step and loop take their scratch as ten arrays, past
the six parameters the check places in registers, so the fixture reads them
through `ladderStepScratch` and `ladderLoopScratch`, which allocate that
scratch on their own stack as `x25519Ladder` does. And `f25519Mul` calls
`f25519MulRow` once per row rather than looping over the rows: rolled, the
row loop stores into `wide` on the stack at a counted index, which the model
cannot place, so every spill slot after it (the `out` pointer among them)
would read as secret. Written out, clang unrolls each row and every store has
its offset.

What this reading leaves out:

- **What allocates.** A fixture's model does not follow the arena, so
  Poly1305's padded tail, the AES key schedule, the CTR and GCM loops and the
  seal and open drivers are read [in the modules](#the-modules-read-themselves)
  instead.
- **The `wipe` calls.** A wipe is a volatile store the model does not need to
  read for constant time; that it survives `-O2` is pinned by
  `tests/wipes/crypto.js`.
- AEAD-4 ([crypto-aead.md](crypto-aead.md)): what the AES kernels leave in
  registers is a wipe question, not a timing one. tests/run.js's "the AES
  kernels clear their registers" reads the same `-O2` assembly for it: the
  clear before every `ret`, and no vector spill outside a wiped buffer.

## The modules, read themselves

`tests/ct-asm-runtime.js` compiles `chacha20poly1305.ts`, `aes.ts`,
`x25519.ts` and `p256.ts` from `std/crypto`, asks clang for the assembly on
x86-64, x86-64 at `x86-64-v3` and aarch64, and reads the functions
`MODULE_UNITS` lists: 35 of them, each followed into every function it calls,
its own loops and theirs settled as above. `node tests/ct-asm-runtime.js
--modules [file.ts]...` runs this part alone.

**What is secret.** Every element of every array a function is given, and the
scalars its entry names (`hHi` and `hLo` of `ghashMultiply`, the digit of
`p256TableSelect`). Lengths, the other scalars and which object a pointer is
are public. A listed function that is given nothing secret is refused
(`nosecret`), since its reading would pass whatever it did: one that handles
only public data is named in `apart` instead. One branch is allowed where a function's entry has a `verdict`,
which says what it is there for: the tag check of the two opens, and the range
check of the key in `p256PublicKeyExposed$`. The check holds the number of
branches at one. It does not hold which branch it is.

**What is changed before clang sees it** (`moduleForReading`). Every function
gets external linkage and `noinline`; the arena's inline fast path becomes a
call; and a stack array or object becomes an allocation. So what is read is the
module's own code function by function, not the inlined code a program ships.
A branch clang adds only after inlining is outside this check, and the
fixtures' copies, which clang inlines, are kept for that reason.

**How memory is read.** Each allocation, and each object an argument points to,
is a region of its own, and an address is a region and an offset. A byte
nobody has written is secret unless the allocation zeroed it. A store at an
index the model cannot place may be to any byte of its region and to no other
region, which is what reads Poly1305's padded tail. An argument's elements stay
secret whatever is stored over them. A callee's store through a frame address
the model cannot place may be to any byte its callers left in their frames, the
caller's caller among them. After a call, every register the callee may change
is read as secret, its result aside, and the result is joined over each of its
returns, a tail call's included. What the model cannot follow it refuses,
as `unmodelled` or `escape`: a second object of one allocation site while the
first can still be reached, an address stored where it could come back as
anything, a secret stored to a global, a parameter that is neither a pointer
nor an integer, and on x86-64 `leave`, a `pop` into memory, `maskmovdqu` and
every x87 instruction.

**The DIT pair.** `nish_dit_enter` and `nish_dit_leave` are defined in the
runtime and not in the module, so the reading does not follow them. It takes
each as a call that answers in public and may change every register a call may,
and it refuses a secret given to `nish_dit_leave` as a `call`. Three rows of
`MODULE_CORNERS` pin that: enter's answer branched on, that answer handed to
leave, and a secret handed to leave.

An instruction the model has no rule for is read by the operands it prints. One
that also uses a register it does not print, as `cpuid` and `lahf` do, is
misread and not refused: nothing checks that a listing holds none. An aarch64
instruction that writes a vector register is read as keeping what the register
held unless `ARM_VECTOR_OVERWRITE` lists it, so a form nobody has listed is a
false alarm and not a missed leak.

Two arguments are read as two objects. A caller that passes one array twice is
outside the reading: a secret stored through the one parameter is not seen
through the other, where that is a length or another field of the object. Its
elements are secret either way.

**What stops a function going unread.** A function of one of the four modules
must be one of the 35, be reached from one, or be named in `apart` with a
reason; a new one that is none of these fails the check. Each module is also
read with a leak written into it, six in all, which must be refused: an early
return on a keystream word, a store at an index taken from a key word, a swap
skipped when the scalar's bit is clear, a table entry skipped unless it is the
digit's, a reduction skipped when the value is below the modulus, and an HMAC
key block cut short at a zero byte.

Each module is then read twice more with its choices weighted, as
[the fixtures are](#the-weighted-reading). One leak is written for that
reading: `chacha20poly1305.ts` with its last
reduction choosing by `?:`, which the weighted reading must refuse on x86-64.
arm64 keeps that choice a `csel` under either weight.

## Functions still held by discipline only

The assembly check reads a function if a fixture copies it, or if it is in one
of the four modules [read themselves](#the-modules-read-themselves) or called
from one that is read. Without
`loops` a fixture refuses every branch, so most are *copies* of each
module's straight-line cores (each kept honest by its `.out` or link test
against the module's own vectors); the `loops` copies above are held to the
module's text. What follows is every secret-handling function in `std/crypto`
that is read neither way. Their constant time rests on review.

- **`std/crypto/ct.ts`**: `timingSafeEqual`, `timingSafeEqualAt`, whose
  loops run for a length. (`ct_asm_k1_ct` reads copies of their cores:
  `timingSafeEqual`'s loop unrolled at 32 and 48 bytes, and
  `timingSafeEqualAt`'s at a 16-byte window.)
- **`std/crypto/base64url.ts`**: `base64urlEncode`, `base64urlDecode`,
  `base64StdPadEncodeRange`, `base64StdPadDecodeRange`: their length-driven
  loops, the decoders' store guards and the encoder's string building.
  (`ct_asm_k1_base64url` reads `base64urlCharOf` and `base64urlSextetOf`
  verbatim, and one encode group and one decode group, as copies.)
- **`std/crypto/hmac.ts`**: `hmacPadInto`, `hmacPadBlock`, `hmacCheckKey`,
  `hmacPadsSha256`/`384`/`512`, `hmacKeySha256`/`384`/`512`, `hmacSha256`,
  `hmacSha384`, `hmacSha512`, their `*Secret` forms, `hmacSha256Verify`,
  `hmacSha384Verify`, `hmacSha512Verify`, `hmacCopySha256`, `hmacCopySha384`,
  the classes `HmacSha256`, `HmacSha384`, `HmacSha512`, `HmacSha256Scratch`
  and `HmacSha384Scratch`, and PBKDF2: `pbkdf2HmacSha256`,
  `pbkdf2HmacSha256Exposed`, `pbkdf2Finish` ([crypto-k1.md](crypto-k1.md),
  K1-8).
- **`std/crypto/hkdf.ts`**: `hkdfSalt`, `hkdfAppend`, `hkdfExtractSha256`,
  `hkdfExtractSha384`, `hkdfExpandSha256`, `hkdfExpandSha384`.
- **`std/crypto/scram.ts`**: `scramSha256SaltedPassword`,
  `scramSha256ClientProof`, `scramSha256ServerSignature` and their helpers
  `scramSha256Wiped`, `scramClientProofExposed` and
  `scramServerSignatureExposed`: HMACs over SaltedPassword and ClientKey, and
  the proof's XOR, all of fixed length ([postgres.md](postgres.md), PG-12).
- **`std/crypto/sha256.ts`**: `sha256`, and `Sha256`'s `update`, `tryUpdate`,
  `updateAll`, `tryUpdateAll`, `absorbWhole` and `copy` (secret whenever they
  hash a key, as in HMAC). The rest of the module, `sha256Compress` included,
  is read where `p256Mac` calls it.
- **`std/crypto/sha512.ts`**: `loadWord`, `storeWord`, the round helpers,
  `sha512`, `sha384`.
- **`std/crypto/x25519.ts`**: `x25519Base`, which calls `nish.exposeWith` as
  `x25519` does, over the public base point. Everything else in the module is
  read.
- **`std/crypto/p256.ts`**: the drivers around what is read.
  - `p256SignScalar`: its retry loop allocates again at a site whose last
    object is still live, which the model refuses. Each step it calls is read.
  - `p256SignExposed$`: the range check, `p256DigestScalar` and
    `p256SignScalar` in turn.
  - `p256SignSha256Into`: a retry loop over the caller's scratch. Each step it
    calls is read.
  - `p256SignMac`: one call of `p256HmacInto`, which is read. Its two pointers
    are copied as one vector.
  - `p256SignNonceKey`: takes one of two arrays by a pointer the model cannot
    place. Its steps are read.
  - `p256EcdhExposed$`: the peer's point comes back as a pointer or null. The
    arithmetic it calls is read.
  - `p256PublicKey`, `p256Ecdh` and `p256Sign`, which call `expose` over the
    `Exposed$` functions, and `p256SignSha256`, which hashes the public message
    and calls `p256Sign`.

  The point decoding and the verification (`p256DecodePoint`, `p256Verify`,
  `p256VerifySha256` and the five functions only they call) handle only public
  data. Nothing in `std/crypto/chacha20poly1305.ts` or `std/crypto/aes.ts` is
  left to review.
- **`std/crypto/rsa-sign.ts`**: the loops and drivers around the arithmetic:
  `rsaSignPow`'s table build and nibble loop, `rsaSignHalf`,
  `rsaSignPrivateOp`, `rsaSignFullOp`, the check of a signature before it is
  released (`rsaSignOpens`), the conversions (`rsaSignLimbs`,
  `rsaSignBytes`, `rsaSignStore`), `rsaSignMontInverse`, the salt
  (`rsaSignSaltInto`, `rsaSignExponentCopy`), the load (`rsaSignR2`,
  `rsaSignPrecompute`, `rsaSignCrtSound`, `rsaSignKeySound`,
  `rsaSignFullOpens` and the DER readers) and the
  exports ([crypto-rsa.md](crypto-rsa.md), RSA-S2). (`rsaSignReduce`,
  `rsaSignMontMul`, `montMul64`, `montSqr`, `montSqr64`, `montInverse64`,
  `columnCarry`, `rsaSignWindowStep`, `rsaSignModAdd`, `rsaSignModSub`,
  `rsaSignLess` and `rsaSignMul` are read as copies in `ct_asm_rsa`, held to
  the module's text by "ct_asm: ct_asm_rsa's copies match
  std/crypto/rsa-sign.ts".) `montMul64` and `montSqr64` multiply secret 64-bit
  digits (`mulq`, `mulxq`, `umulh`), so they rest on a multiplier whose time
  does not follow its operands, as `p256.ts` and `x25519.ts` do; `umulh` runs
  under the DIT pair on AArch64.
- **`std/crypto/mlkem.ts`**: `mlkemNtt`, `mlkemInvNtt`, `mlkemMulAcc`,
  `mlkemCbd`, `mlkemCopy`, `mlkemEncrypt`, `mlkemDecrypt`, `mlkemKeyGen`,
  `mlkemEncapsulationKeyExposed`, `mlkemEncaps`,
  `mlkemEncapsCiphertextExposed`, `mlkemEncapsSharedSecretExposed`,
  `mlkemDecapsExposed` and the five exports, whose loops run for constant
  counts (MLKEM-4 in [crypto-mlkem.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mlkem.md)). (`mlkemCsub`,
  `mlkemReduce`, `mlkemMul`, `mlkemAdd`, `mlkemSub`, `mlkemCompress`,
  `mlkemDecompress`, `mlkemEncode`, `mlkemDecode` and `mlkemSelectKey` are
  read as copies in `ct_asm_mlkem`, held to the module's text by "ct_asm:
  ct_asm_mlkem's copies match std/crypto/mlkem.ts".) `mlkemSampleNtt` reads
  only the public seed ρ.
- **`std/crypto/sha3.ts`**: `sha3Absorb`, `sha3AbsorbWhole`, `sha3Extract`,
  `sha3Finish`, `sha3Squeeze`, `sha3Clear`, `sha3OneShot`, `sha3_256`,
  `sha3_512` and the `Shake128` and `Shake256` classes, which hold secrets
  when ML-KEM hashes its seed, its keys and its message. (`sha3Permute`,
  `sha3XorBlock` and `sha3RoundConstant` are read as copies in
  `ct_asm_mlkem_sha3`, held to the module's text by "ct_asm:
  ct_asm_mlkem_sha3's copies match std/crypto/sha3.ts".)

`std/crypto/x509.ts` handles public data and is not constant-time code.

## The runtime's AES kernels

WP38 S5 adds C to the constant-time surface: `runtime/runtime-aes.c` (anchors
below at `ea34c4e`), AES-GCM on AES-NI and PCLMULQDQ or on the ARMv8 AES and
PMULL instructions, which the compiler calls in place of four functions of
`std/crypto/aes.ts` (the lowering, below, since `7890aee`). It loops over `length`, and is C, so no
`tests/cases/ct_asm_*` fixture reads it.
`tests/ct-asm-runtime.js` does, on the same taint model: the `Taint` state and
the per-instruction steps are ct-asm.js's own, so a corner one learns the other
knows.

It compiles the file with `clang -O2 -S -ffreestanding` for x86-64 and
aarch64 and reads each of `nish_aes_schedule` (`:288`), `nish_aes_block`
(`:323`), `nish_aes_ctr` (`:327`) and `nish_aes_ghash` (`:361`), with every
array's elements secret and, for GHASH, `hHi` and `hLo`; `rounds`, `length`
and the array headers are public. It refuses a conditional branch whose flags
or tested register a secret reaches, and, as ct-asm.js does, a load or store at
a secret address, a call, and a divide of a secret. Two things are added for
code with loops:

- **Control flow.** Each label keeps the join of every state that reaches it
  (a register secret on any edge is secret; a stack place the edges disagree
  on is unplaced), and the body is walked until no label changes, so what a
  back edge carries to a loop's head is seen there. The violations are the
  last walk's.
- **The flags per instruction.** ct-asm.js's flags only gain a secret, which
  would refuse every loop once a block had been XORed. Here `cmp`, `test`,
  `add`, `sub`, `and`, `or`, `xor`, `neg`, `adc`, `sbb`, `ptest` and
  `(u)comis` set the flags to their own taint, moves and the SSE, AES-NI and
  PCLMULQDQ instructions but `ptest` and the string compares
  (`pcmp[ei]str[im]`, CT-18) leave them, and everything else, the string
  compares among them, still only adds.

  On aarch64 only compares and `s`-suffixed instructions write the
  flags, all four at once. The carry flag is followed apart from the rest
  (WP38 S10, [crypto-chacha20-hw.md](crypto-chacha20-hw.md)): x86-64's `inc`
  and `dec` write ZF, SF, OF and PF and leave CF, so a round counter's
  `decl; jne` after a secret add reads public, while a `jb`, `setb`, `adc` or
  any condition that tests CF after it still sees the add's taint. Every other
  instruction that writes or adds to the flags does so to CF as well.

Each kernel must also show at least one conditional branch, all public, so a
listing with the loops gone cannot pass vacuously, and the functions the unit
exports (its `.globl` symbols) must be exactly the four kernels and
`nish_aes_hw`, so a fifth kernel cannot be added unread.

The model's corners for these additions (a public loop bound; a data byte as
the bound; a secret the back edge brings to an index; a forward jump past the
code that cleared a secret; a vector instruction between a compare and its
branch; a shift of a secret before a branch; `cbz` on a secret; GHASH's H as a
bound) run when the module loads.

A call into a function in the same listing is followed and read with its
labels too, as a `loops` fixture's callees are, so a callee's loop on a public
counter passes as the kernel's own does. `runtime-sha256.c`'s AVX2 block is
such a callee: it is `noinline` so that `nish_sha256_compress`, whose SHA-NI
body must run on CPUs with SHA and no AVX, is not compiled with AVX enabled.

`tests/simd/aes-leaky.c` is the negative case in real compiler
output: `nish_aes_leaky_table` indexes an S-box by a data byte,
`nish_aes_leaky_branch` stops at the first zero byte, and
`nish_aes_leaky_callee` runs that loop in a `noinline` callee, and each must
be refused for its kind on both targets. Mutating `runtime-aes.c` itself showed the same:
a loop bound on a keystream byte in `nish_aes_ctr` was refused as a branch,
and a load from `rk` at an offset a schedule word picked as a load, on both
targets.

**The one dispatch.** `nish_aes_hw` (`:446`) is not read, and is the one
branch in the unit on anything but a loop bound: on its stored answer, then,
on the first call only, on `NISH_AES` (`getenv`, `:451`) and on the CPU's
feature bits (`nish_aes_cpu`: CPUID leaf 1's AES, PCLMULQDQ and SSSE3 bits at
`:412`, AT_HWCAP's AES and PMULL at `:423`).

Neither depends on a key or data, and the answer is fixed for the life of the
process, so whether a key's operations run the kernel or the bitsliced Nish
code is a property of the machine and its environment, not of the key.
`NISH_AES=soft` pins the bitsliced path, whose constant time is the Nish code's
own (above).

**The lowering** (anchors at `7890aee`). The compiler asks `nish_aes_hw` again
in front of each of the four seam calls (`src/codegen/emit.ts:1443`,
`emitKernelArm` at `:3002` today; the seams are recognised by `isAesSeam`,
`src/features/simd/kernels.ts:89`), and branches on its answer: the kernel on one arm, the
bitsliced walker's own call on the other. It asks before it loads the call's
arguments, so the GHASH key is in no register while `nish_aes_hw` runs. The branch is the dispatch above,
asked once per call rather than once per process, and its answer is the
stored one after the first call, so it is a branch on the machine and the
environment, never on a key or data.

Every key a process makes is scheduled and used under that one answer, which is
what keeps the kernel's round-key layout and the bitsliced one from meeting in
one array. A wasm32 build (`--target wasm32…` or `--profile wasi`) emits the
call as written and references no `nish_aes_` symbol. What the branch does not
change: which of the two bodies a call runs is read here (the kernel) or in
`std/crypto/aes.ts` itself and by `ct_asm_aes` (the walker),
and the lowering adds no secret-dependent instruction of its own, only the
call, a compare of its answer with zero and the branch.

**What it does not model.** The instructions' own timing: AESENC,
AESENCLAST, AESKEYGENASSIST and PCLMULQDQ, and AESE, AESMC and PMULL, are
taken as data-independent. Intel lists them among the instructions whose
latency does not depend on their data (its data operand independent timing
list), and Arm among those FEAT_DIT makes so. The kernels do not set
PSTATE.DIT themselves: the functions of `std/crypto/aes.ts` that reach them do,
on Linux where the kernel reports FEAT_DIT, and elsewhere on aarch64 it is the
cores' behaviour rather than a guarantee
([The bit around std/crypto](#the-bit-around-stdcrypto)). A core where it does
not hold is outside this check.

Microcode, frequency effects of the AES units, and the cost of the resolver's
first call, which reads the environment and the CPU but nothing secret.

A build
other than `clang -O2` for the baseline CPU or `x86-64-v3` (CT-16): the `speed`
profile's `-O3` with LTO and the `debug` profile's `-O0` are not what the check
reads, with a profile or without. The fixtures are read one unit at a time, so
what a link inlines across units was read by hand only
([the weighted reading](#the-weighted-reading)),
and `-O0` keeps every value on the stack.

And what the register allocator
spills: the stack model follows a spill and its reload, but whether a spill
leaves a secret behind is a wipe question. The AES kernels spill no vector
register, and clear the ones they use before they return, which tests/run.js's
"the AES kernels clear their registers" reads in this same assembly
([crypto-aead.md](crypto-aead.md), AEAD-4).

## Properties verified

| property | pinned by |
| --- | --- |
| Every rule the assembly check enforces refuses a real violation, on both targets | `ct_asm: ct_asm_refused <fn> on x86-64 / x86-64 at x86-64-v3 / aarch64` (30 checks in `npm test`) |
| No seed can be deleted, or its `expect=`/`via=` loosened, silently | `SEEDED` in `tests/ct-asm.js`, checked when the module loads |
| A followed call's leak is found inside the callee, not in inlined code | `via=leakyRow` on `callsLeak` and `tailLeak`; `CALL_CORNERS` `leakVia` / `leakElsewhere` |
| A chain of calls deeper than `CALL_DEPTH` (24, twice the deepest chain a reading follows: 12, in `x25519.ts`) is refused, not followed for ever | `CALL_CORNERS`: `link24` passes, `link25` is refused, and `deep`, which calls itself, is refused |
| Each gap in CT-2 to CT-10, CT-17, CT-18 and CT-20 is refused, and the shapes beside it still pass | `AUDIT_CORNERS` (140 rows: 19 for CT-2 to CT-10, 5 for CT-17, 7 for CT-18, 4 for CT-20, 2 for the carry flag `dec` leaves, a `sete` that must pass and a `setb` that must be refused, and 103 added with CT-23: lane inserts and lane loads, a register combined with itself, a public low byte of a secret register, the flags after BMI and BMI2 instructions, how many bytes a rotate, a conversion and `ldpsw` read, the aarch64 instructions that keep what their destination held and the vector forms that overwrite it, and a base moved by a post-index register), checked when the module loads |
| A loop is read whole: a secret carried round the back edge, a loop that stops on a secret and a secret table index on any pass are refused, a loop on a public counter passes, and a `loops` spec that reaches no back edge, in it or a callee, is refused (`noloop`) | `ct_asm: ${name} ${spec.name} on ${at}: ${spec.promise}` for every `loops` and `branches` spec in `ct_asm_chacha20poly1305`, `ct_asm_aes` and `ct_asm_x25519`, those written to fail among them; the `loops` rows of `STACK_CORNERS` (a public and a secret bounds-check panic, an unconditional panic ahead of a loop, an unrolled body with only a bounds check, a public counter loop, a secret carried round the back edge through the stack and through a register, the same unrolled body under `branches`, and `nish_abort` still refused as `call`) |
| `set<cc>` writes one byte, and a narrow read at an unplaceable stack index is an element, not the frame's pointer | `STACK_CORNERS` in `tests/ct-asm.js`, each rule with a row that passes and one that is refused, checked when the module loads |
| The ChaCha20, AES, X25519, ML-KEM, SHA-3 and TLS record fixtures read with labels are the module's text | `ct_asm: ct_asm_chacha20poly1305's loop copies match std/crypto/chacha20poly1305.ts`, `ct_asm: ct_asm_aes's loop copies match std/crypto/aes.ts`, `ct_asm: ct_asm_x25519's copies match std/crypto/x25519.ts`, `ct_asm: ct_asm_mlkem's copies match std/crypto/mlkem.ts`, `ct_asm: ct_asm_mlkem_sha3's copies match std/crypto/sha3.ts`, `ct_asm: ct_asm_tls_record's innerEnd matches std/net/tls/record.ts` |
| No fixture branches on a secret when every choice left after `opt -O3` is weighted to one side, then to the other (CT-25) | `ct_asm: <fixture> on <target> keeps its promises when a profile weights every choice, each way (<n> selects, <m> branches)`, and the seeded "ct_asm: a weighted select branches in pickU32 on … without the barrier, and not with it" |
| The bcrypt, Ed25519 and base64url masks a fixture holds are the modules' text, and the blend's one store uses its mask (CT-25, ECC-17) | "ct_asm: ct_asm_bcrypt's, ct_asm_ed25519's and ct_asm_k1_base64url's masks match std/crypto/bcrypt.ts, ed25519.ts and base64url.ts" |
| A mask made by hand in `std/crypto` or `std/net/tls` is refused, unless `ctSelect` or `ctEq` hides it or its line is listed, for the function it is in and as many times as it stands there, with why it is no mask on a secret (CT-25). The shapes: a shift right by 31 or 63, a right shift of a subtraction (`(26 - b) >> 8`), a negation (`0 - b`, `wrappingSub(0, b)`, `-b`, `~b + 1`), and `(b & 1) - 1` | `npm run lint` (`scripts/secret-masks.mjs`), and "std-panics: scripts/secret-masks.mjs --root fails on each shape of mask planted in std/net/tls/ or std/crypto/, and passes the unplanted copy" |
| No branch on a secret, call out, secret-indexed access or secret-dependent latency in the modules themselves, in a listed function or anything it calls (CT-23) | `` ct_asm: std/crypto/${r.file} ${r.fn} on ${r.target}: ${promises[r.kind]} ``, the `read` promise "no branch on a secret${allowed}, call, secret-indexed access or secret-dependent latency, in it or a callee" (105 checks: 35 functions on three targets) |
| A function of those modules cannot go unread without a reason (CT-23) | the same, the `covers` promise "each is read, reached by one that is, or named with why not" (4 checks, one a module) |
| The module reading refuses a leak written into the module (CT-23) | the same, the `mutant` promise "refused with ${r.what} written into the module" (22 checks: seven leaks on three targets, and one on x86-64 only) |
| The module reading's memory model and its rewrite of the IR do what [the section](#the-modules-read-themselves) says | `MODULE_CORNERS` (238 rows, 109 of them one register each that a call may change) and `REWRITE_CORNER` in `tests/ct-asm.js`, checked when the module loads |
| A spec that makes nothing secret is refused, and so is a listed module function that is given nothing secret | `seedMisses` in `tests/ct-asm.js`; the `nosecret` row of `MODULE_CORNERS` |
| No existing fixture leaks by the stricter rules | every `ct_asm: … no branch, call, secret-indexed access or secret-dependent latency` check |
| Each refusal check is named for the kind it expects (CT-14) | `EXPECT_KINDS` and each spec's `promise` in `tests/ct-asm.js` |
| Both targets are read, or the run fails (CT-15) | `ct_asm: clang targets x86-64 / aarch64` |
| The timing harness can see a leak it is shown | the control in `tests/ct-timing.js`; a quiet control is exit 2 |
| Class 0 of an operand is one word with four bits set in every byte, zero for the three controls that stop at a zero and for a domain's own controls, and zero under `--fixed-class zero`; `sha3XorBlock` and its branching control are timed at a rate of 136; `innerEnd` is timed over the whole of its array; a digit, a flag and a mask hold only values their callers pass, and a table function's arrays are as long as it indexes; both classes make the same draws (CT-24) | `ct_asm: tests/ct-timing.js fixes class 0 to one word with four bits set in every byte, and to zero under --fixed-class zero`, `ct_asm: tests/ct-timing.js keeps class 0 zero for the three controls that stop at a zero and for a domain's own controls`, `ct_asm: tests/ct-timing.js times sha3XorBlock and its branching control at SHA3-256's rate`, `ct_asm: tests/ct-timing.js times innerEnd over the whole of its array`, `ct_asm: tests/ct-timing.js gives a digit, a flag and a mask only values their callers pass, and arrays as long as they index` and `ct_asm: tests/ct-timing/dudect.c fills class 0 with the fixed word it is given, and draws the same for both classes` |
| A reading above 4.5 is a finding only when it repeats on a fresh seed, and one that does not is still shown (CT-19) | the verdicts "crossed once, did not repeat" and "**differs**, and again on a fresh seed", the summary's "crossed once and not again: …", and the header's "re-measured on seed" in `tests/ct-timing.js`; `--null`'s "the A/A run: X of N functions above \|t\| = 4.5, Y of them again on a fresh seed". Not in `npm test`: shown by the threshold-1.5 run in [the re-measure rule](#the-re-measure-rule), and run weekly by `ct-timing.yml` |
| Each timing run names the CPU it ran on and its own runner's null, and the null never changes the verdict | `cpuFingerprint`'s "ct-timing: CPU (cpu0, from /proc/cpuinfo and sysfs)" and "ct-timing: CPU from os.cpus() only", "unreadable" for a field the kernel does not give; the A/A pass's "same-runner A/A pass on seed", "the same-runner A/A pass: " and "the same-runner A/A pass crossed on", and `--no-aa`, in `tests/ct-timing.js`; `grep '^ct-timing: CPU'` and `grep 'same-runner A/A pass: '` in `ct-timing.yml`'s report job. Not in `npm test`: shown by the threshold-1.5 run in [the CPU fingerprint and the same-runner null](#the-cpu-fingerprint-and-the-same-runner-null), and run weekly by `ct-timing.yml` |
| Each timing run says whether PSTATE.DIT was on, from the bit read back, and a run whose bit is not the one asked for is refused | `crypto_dit: a timing run says whether this machine's DIT was on`, `crypto_dit: a core with FEAT_DIT is timed with it off, then on`, `crypto_dit: a run asked for DIT on that reads it back off is refused` and `crypto_dit: a run asked for DIT off that reads it back on is refused`; `crypto_dit: --no-dit leaves the pass with it on out` and `crypto_dit: --null leaves the pass with it on out` for the two ways to leave it out. All but the first run AArch64 drivers under `qemu-aarch64 -cpu max`, and skip without an AArch64 libc and qemu-user |
| In the eleven `std/crypto` files, no exported function or public method has a loop, a bitwise operator, an element access or an unlisted call outside a pair, but for the functions the lists named here hold, whose bodies are not checked for any of these, and no path leaves between a pair's two halves | `crypto_dit: but for the functions its lists name, no exported function or public method of std/crypto's eleven files has a loop, bitwise operator, element access or unlisted call outside a ditEnter/ditLeave pair` and `crypto_dit: no path of a function of std/crypto leaves between its ditEnter and its ditLeave`; `crypto_dit: the reading of a pair refuses a return inside it, a lost leave and work after it` shows the second can fail. The first follows each function's calls and reports what runs before the enter, or anywhere in a function without one. `crypto_dit: the search for work outside a pair finds a piece, a loop, a bitwise operator, an element, an import and a hash's method` shows it can fail. `crypto_dit: a pair whose enter is moved down to its leave is refused, in every function that has one` and `crypto_dit: a pair taken out is refused, in every function that has one` make each edit to every pair in turn. An exported function with no pair may call one that has a pair only when `DIT_HANDS` names it, as 29 functions that only hand the secret on are; `crypto_dit: a function with no pair that calls one with a pair is refused, itself or through a helper, unless it is one that only hands the secret on` shows any other fails. A `DIT_HANDS` function is still searched for work of its own. The functions whose bodies the first does not search are named in `tests/run.js`: `DIT_PUBLIC`, `DIT_MOVES` and `DIT_PIECES` for exported names and `DIT_PLAIN` for private ones. It accepts the calls out of the eleven files that `DIT_IMPORTED` names, and the two pieces of public work in `DIT_KNOWN`. No other operator (arithmetic, `*`, `/` and `%` included, comparison or logical) and no branch outside a pair is reported ([above](#the-bit-around-stdcrypto)) |
| In a program that calls `timingSafeEqual` twice, `opt -O2` neither drops its pair, nor merges the two, nor moves its reads of the bytes outside one | `crypto_dit: opt -O2 keeps a call of nish_dit_enter before the bytes are read and one of nish_dit_leave after, for each of two calls`, which skips without `opt` and `llvm-link`. It compiles that function's pair and no other: the rest call the same two declarations, and their optimised code is not checked |
| A pair puts back what it found, off or on, and an inner pair leaves an outer one's bit on; a core without FEAT_DIT is asked for nothing; off AArch64 the answer is 0 | `crypto_dit: a pair turns the bit on and puts back what it found, off or on, and an inner pair leaves an outer one's on`, `crypto_dit: a core without FEAT_DIT is asked for nothing, and the pair answers 0` and `crypto_dit: off AArch64 nish_dit_enter answers 0, nested too`; the first two need an AArch64 libc and qemu-user, and skip without them |
| A wasm32 build holds no call of the pair | `crypto_dit: a wasm32 build holds no call of the pair, which has nothing to set there` |
| A core without FEAT_DIT is not asked for it by the harness, where touching the bit is an illegal instruction | `crypto_dit: a core without FEAT_DIT is never asked for it`, on `qemu-aarch64 -cpu cortex-a57`, which skips without an AArch64 libc and qemu-user |
| `runtime/runtime-chacha20.c`'s `nish_chacha20_xor`, read the same way, branches only on public values and loads and stores only at public addresses, and the unit exports only it, `nish_chacha20_hw` and the DIT pair, which take no secret (WP38 S10) | `ct_asm: runtime-chacha20.c nish_chacha20_xor on ${target}: no branch on a secret, call, secret-indexed access or secret-dependent latency` and `ct_asm: runtime-chacha20.c exports on ${target}: exports exactly the kernels read here and nish_chacha20_hw` (3 checks each) |
| Each `runtime/runtime-aes.c` kernel, read from `clang -O2` for both targets, branches only on public values and loads and stores only at public addresses (WP38 S5) | `ct_asm: ${r.file} ${r.fn} on ${r.target}: ${promises[r.kind]}`, the `kernel` promise "no branch on a secret, call, secret-indexed access or secret-dependent latency" (12 checks: both targets, and x86-64 at `x86-64-v3`) |
| The unit exports no function the reading leaves out, so a fifth kernel cannot go unread | the same, the `exports` promise "exports exactly the kernels read here and nish_aes_hw" (3 checks); and `exportMisses` in `tests/ct-asm-runtime.js`, which runs at load and requires a sixth `.globl` to be named unread and a missing kernel to be named missing |
| The runtime check refuses a table lookup and a branch on data in real compiler output | the same, the `leak` promise `refused for ${r.expect}` (6 checks, `tests/simd/aes-leaky.c`) |
| The runtime check's joins and per-instruction flags read loops as they run | `CORNERS` in `tests/ct-asm-runtime.js`, checked when the module loads |
| A destination-reading vector instruction keeps its destination's taint (CT-17, CT-20), and on aarch64 so does every vector form `ARM_VECTOR_OVERWRITE` does not list | `AUDIT_CORNERS` in `tests/ct-asm.js` |
| The lowered branch runs the kernel and the walker to the same bytes, end to end, and the kernel where the CPU has it (WP38 S5, at `7890aee`) | `aes kernel: ${program} prints the same bytes with NISH_AES unset and with NISH_AES=soft, and they are its expected.out`, `aes kernel: ${program} under NISH_AES=soft calls no kernel` and `aes kernel: ${program} with NISH_AES unset calls all four kernels, which /proc/cpuinfo says this CPU runs`, each for `crypto_aes` and `crypto_aes_agree` |
| x86-64 is read at the one `--cpu` level as well as the baseline, or the run fails (CT-16) | `ct_asm: clang targets ${ctTargetName(target)} (${target.triple}), so that ${…} of the check runs`, here `ct_asm: clang targets x86-64 at x86-64-v3 (x86_64-unknown-linux-gnu), so that level of the check runs`; `ct_asm: ${name} ${spec.name} on ${at}: ${spec.promise}` and `ct_asm: ${r.file} ${r.fn} on ${r.target}: ${promises[r.kind]}` with `x86-64 at x86-64-v3` for the target |
| A wasm32 build references no kernel | `aes kernel: --profile wasi compiles crypto_aes_agree to IR and a .wasm that reference no nish_aes_ symbol, and it prints its expected.out` |

## Doc corrections for the security-policy stage

- `std/README.md`, wherever it describes the constant-time check: it also
  refuses a divide or square root of a secret (`latency`), and the functions
  listed above under "held by discipline only" are not read by it (since CT-23
  the list no longer holds the ChaCha20-Poly1305 or AES functions).
- `docs/LANGUAGE.md`, "Constant time": the same addition, and that the check
  reads `clang -O2` for the baseline CPU only (CT-16). *Since narrowed: it reads x86-64 at `x86-64-v3` too, and `docs/LANGUAGE.md` says so.*
- `tests/run.js:3418` (CT-14) and `:3376` (CT-15) want a fix by whoever owns
  the harness: name the kind each `expect=` checks, and fail rather than skip
  when clang cannot target aarch64. *Since made: see CT-14 and CT-15 above.*
