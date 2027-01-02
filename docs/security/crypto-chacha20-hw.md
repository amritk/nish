# Security audit: the ChaCha20 keystream kernel (AVX2 and NEON)

Part of the repository security audit (#363). This record covers
`runtime/runtime-chacha20.c`, the C kernel that computes ChaCha20's keystream
eight or four blocks at a time in vector registers, and what is left a block at a time. It also covers the branch
the compiler puts in front of `std/crypto/chacha20poly1305.ts`'s
`chacha20XorInto` to reach that kernel (WP38 S10,
[wp38-simd.md](https://github.com/amritk/nish/blob/main/docs/wp38-simd.md#31-a-runtime-kernels-chosen-at-run-time)). For each, it
says what was checked, how, what was found, and which test pins each property.
Anchors are at the change that adds the kernel.

## Scope

| File | What |
| --- | --- |
| `runtime/runtime-chacha20.c` | the kernel `nish_chacha20_xor`, its loops, its tail, its wipe and the CPU questions; not `nish_dit_enter` and `nish_dit_leave`, which are [ct-verification.md](ct-verification.md#the-bit-around-stdcrypto)'s |

- **`runtime/runtime-chacha20.c`**:
  - the kernel `nish_chacha20_xor` (`:428`) and its guard (`:430` to `:439`);
  - the four blocks the vector loops take at a time (`NISH_CHACHA20_WIDE`, `:100`), the volatile wipe (`:120`), the stack burn (`:130`, its two sizes at `:109` and `:110`) and the register clear (`:171`);
  - the one-block tail (`:252`), which is all that runs for a buffer under four blocks;
  - the AVX2 eight-block and 128-bit four-block loop (`NISH_CHACHA20_LOOP`, `:315`, run at `:351`);
  - the NEON four-block loop (`:373`);
  - the CPU question (`:455`, CPUID and XGETBV), and the AArch64 verdict `NISH_CHACHA20_ARM_ON` (`:471`);
  - the resolver `nish_chacha20_hw` (`:482`, which reads `NISH_CHACHA20` at `:487`);
  - the stubs for wasm32 and other targets (`:500`, `:504`).
  - Its contract in `runtime/nish.h`.
  - Not covered here: `nish_dit_enter` and `nish_dit_leave`, last in the unit, which set PSTATE.DIT around `std/crypto`. They are [ct-verification.md](ct-verification.md#the-bit-around-stdcrypto)'s.
- **The lowering**:
  - `isChacha20Seam` (`src/features/simd/kernels.ts:227`) picks out `chacha20XorInto` by its module and signature.
  - `emitKernelArm` (`src/codegen/emit.ts:1864`, called at `:1807`) emits `if (nish_chacha20_hw() && nish_chacha20_xor(...)) {} else <the Nish body>`.
  - When the guard fails the kernel answers 0, so the Nish body runs as it would have: it either panics or writes in its own order.
- **The link**: `scripts/build.sh` names the unit among the runtime halves (`:248`). It adds the unit only to a link whose IR calls `nish_chacha20_hw` (`:696` to `:706`), so a program that never uses ChaCha20 links none of it.
- **The tests**:
  - `tests/simd/chacha20.c` and `tests/simd/chacha20-calls.c`;
  - `tests/ct-asm-runtime.js`'s `runtime-chacha20.c` entry;
  - the end-to-end program `tests/link/chacha20_hw_agree`;
  - the wipe check and the `chacha20 kernel` section in `tests/run.js`;
  - the `.text*` budget in `tests/runtime-budgets.js`.

Out of scope:
- The AEAD itself, Poly1305, and the Nish `chacha20XorInto` that the kernel replaces. Those are [crypto-aead.md](crypto-aead.md)'s. S10 timed Poly1305 in C and found it within the noise of the Nish code, so it has no kernel. WP41 S3 has since given that Nish code 64-bit limbs on x86-64 and AArch64, in the module and not here (AEAD-7).
- The vector instructions' own timing (see below).

## Threat model

These are secret:
- the key;
- the sixteen state words built from it;
- every round's working words;
- the keystream;
- the plaintext.

The ciphertext is public once it is sent. So are the array headers (`len`, `cap`, `data`), the offsets `srcAt` and `dstAt`, the length, and the counter. The protocols send the message length in the clear, and RFC 8439 §2.8 does not make the counter secret.

The attacker can:
- time the process;
- share its core or cache (a co-tenant);
- choose the plaintext it seals and the ciphertext it opens.

The attacker cannot read the process's memory while it runs. A memory disclosure after it runs is in the model (a core dump, a swapped page, a read past an array in other code), and that is what a wipe is for.

## Method

1. **Read the kernel against the RFC.** Read the kernel against RFC 8439 §2.1 to §2.4. Read the guard against `chacha20XorInto`'s own bounds and its i32 arithmetic (`std/crypto/chacha20poly1305.ts:277`, the loop guard that bounds its three cursors, a line read at the commit that lands WP41 S3, #2049). Read the counter's increment against the Nish function's u32 wrap (`docs/LANGUAGE.md`: u32 arithmetic wraps). Callers bound the counter with `chacha20CounterFits`, and the kernel adds to it with the same wrap.
2. **Ran `tests/simd/chacha20.c`.** It includes the unit and holds the kernel to a portable RFC 8439 block. It covers:
   - seeded keys, nonces, counters (including counters near 2^32, where the increment wraps) and lengths, in place and out of place;
   - the RFC's §2.4.2 vector;
   - each refused shape, each of which must leave every array untouched and answer 0;
   - the resolver under each pin.

   It ran natively on x86-64, and on AArch64 through qemu-user where binfmt is registered.
3. **Read the assembly with `tests/ct-asm-runtime.js`.** Read the `clang -O2` assembly of the unit for x86-64 at the baseline and at `x86-64-v3`, and for aarch64. The contents of the kernel's arguments are taken as secret, and the headers, offsets and length as public. Every branch, call, load and store address and variable-latency instruction was checked.
4. **Compiled the unit twice and counted the wipes' stores.** Compiled the unit at `clang -O2` for both targets, once as written and once with the wipe's `volatile` removed. Counted the zero stores each leaves in `nish_chacha20_blocks` and `nish_chacha20_tail`. The one as written must keep a volatile zero vector for each of its wipes. The twin shows what the optimiser deletes without `volatile`.
5. **Ran `chacha20_hw_agree` with the kernel wrapped by a counter.** Linked it with `-Wl,--wrap`, then ran it with `NISH_CHACHA20` unset and set to `soft`. The program seals, opens and refuses one message of every length from 0 to 1,024 bytes, runs `chacha20` over each up to the last block counter there is, and derives each Poly1305 key, as well as its longer messages. Compared the two stdouts with each other and with `expected.out`, which Node's OpenSSL wrote, and the call counts with what `/proc/cpuinfo` says the CPU has.
6. **Checked the wasm32 builds.** Linked a ChaCha20 module for wasm32 under `--profile wasi` and read its IR and link for `nish_chacha20_` references. Linked it under the freestanding `--profile wasm` and compared its keystream with Node's `chacha20` cipher.
7. **Measured the unit's size.** Measured the unit's `.text*` at `-Oz` against its 4096-byte budget.
8. **Read the dead stack after the kernel returned.** Ran `tests/simd/chacha20-dead-stack.c` with two different keys and buffers of 14 lengths from 1 byte to 4,351, and counted the bytes of the dead stack that differ. It was built at `-Oz`, `-O2` and `-O3` with `-flto`, for baseline x86-64, `x86-64-v3`, `x86-64-v4`, `haswell` and `znver3`. Two controls ran beside it:
   - without the burn, bytes must differ on baseline x86-64. At `x86-64-v4` with `-O2` and `-O3` none do, so a clean run there proves nothing about the burn;
   - with the stack painted before the burn, no painted byte of the area may remain and some must remain past it, at every level and for both sizes of the area.
9. **Read the frame and the returns in the assembly.** Compared each frame (its pushes, its stack adjustment and its return address), `nish_chacha20_blocks`'s with the 4,096 bytes burned after it and `nish_chacha20_tail`'s with the 512 burned when it ran alone, and read each `ret` for a cleared register file, for the same x86-64 levels and for aarch64.
10. **Looked for the key in a whole program.** Sealed and opened a 2,100-byte message in a Nish program built with `--profile size` and with `--profile speed`, with `NISH_CHACHA20` unset and set to `soft`, and searched the dead stack and every register for each of the eight key words, the Poly1305 key and the last keystream block when each ChaCha20 and Poly1305 function returned (gdb, by hand; not in the suite).

## Findings

| Id | Severity | Where (before the fix) | Description | Disposition |
| --- | --- | --- | --- | --- |
| CHACHAHW-1 | Low | `runtime/runtime-chacha20.c:431` to `:432` (before the fix, a window was checked only against its array's length) | The Nish function sums `srcAt + i` and `dstAt + i` as i32, so on an array longer than 2^31 bytes a window ending past `INT32_MAX - 64` panics on the overflow. The kernel computed the same window in 64 bits and ran it. The two paths disagreed, which the seam's contract forbids, and the edge cases segfaulted (exit 139) in the test harness. No caller in `std/` reaches it: the AEAD passes offset 0 and a length below 2^31. | **Fixed**: the guard refuses a window ending past `INT32_MAX - 64` (`:441`), so the Nish function runs and panics as it would have. *Since changed (CHACHAHW-3): the Nish function no longer panics on such a window; its loop stops at the first byte whose source or destination cursor reaches `toI32` of its array's length (2^31 − 1 for a longer array), so on a window the guard refuses the Nish function writes the bytes before that point and returns. No test drives the Nish function on an array past 2^31 bytes; this is read from the code.* Pinned by `tests/simd/chacha20.c`'s refusal rows "a source window past INT32_MAX - 64 in an array past 2^31 bytes, where the Nish sums overflow" and "a destination window past INT32_MAX - 64 in an array past 2^31 bytes". Both faulted before the fix. |
| CHACHAHW-2 | Low | `runtime/runtime-chacha20.c` (`nish_chacha20_xor`, the inlined loops) | **What the kernel leaves behind.** *Stack:* the state words, every round's working words and the keystream pass through vector registers, and the compiler spills some of them. For a message of 256 bytes or more the kernel used to return with them in its dead frame: all eight key words at `-O2` and `-O3`, and keystream words and other working words at `-Oz`. A later memory disclosure on that thread could read them until other code overwrote them. An earlier version of this row said that no store reaches a spill slot, which was wrong: a function called from the same frame after the kernel has returned covers the same bytes. `nish_chacha20_burn` now zeroes the 4,096 bytes below the kernel's return address after a buffer of 256 bytes or more, and 512 after a shorter one. It is naked assembly, so the area starts at that address whatever frame the compiler picks. *Registers:* `nish_chacha20_forget` zeroes every vector register and the caller-saved general registers before `nish_chacha20_xor` returns. | **Fixed** for the compilers the suite runs. `tests/simd/chacha20-dead-stack.c` and the four "chacha20's" checks under "Properties verified" fail on the kernel as it was. The cost and the limits are under "What a wipe cannot reach". |
| CHACHAHW-3 | None (a change after this audit, recorded) | `std/crypto/chacha20poly1305.ts` (`chacha20XorInto`, the function the kernel replaces) | **`chacha20XorInto` walks three cursors under guards** (WP83 S5). Its keystream loop counts bytes done and the source and destination positions in three cursors, each moved under a test that bounds it, where it summed `srcAt + i` and `dstAt + i`; the range prover discharges every index and sum in it, in the open-world and the `--link` builds `node tests/run.js std-panics` counts (AEAD-5 in [crypto-aead.md](crypto-aead.md)), and a window that runs short ends the loop there. The signature, which `isChacha20Seam` in `src/features/simd/kernels.ts` matches and the kernel shares, is unchanged, and so is the kernel. On a window the caller checked, both paths write the same bytes. | **Recorded.** `chacha20_hw_agree`, which holds the kernel's output to the Nish function's, and `crypto_chacha20poly1305` and `crypto_chacha20poly1305_f64` pass unchanged; `tests/simd/chacha20.c` is unchanged and passes. The cursors' sites are counted by "std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)", which fails when a guard is removed, and under `--link` by "std-panics: under --link, no std/ module gains its first panic site" ([crypto-aead.md](crypto-aead.md), AEAD-5). |
| CHACHAHW-4 | Low | `src/codegen/emit.ts` (`emitKernelArm`), `runtime/runtime-chacha20.c` (`nish_chacha20_xor`) | **A buffer under 256 bytes left the key behind on a CPU with the kernel.** The kernel refused such a buffer, so the Nish code ran for it, and that code leaves key words in its dead stack and in registers (CHACHAHW-5). Every AEAD call was affected, whatever the length of its message, because the Poly1305 key is 32 bytes of keystream. All eight key words were readable when `chacha20Poly1305Setup` returned, at `-Oz` and at `-O3`. The kernel now takes a buffer of any length from 1 byte up, runs its one-block loop in a frame of its own (`nish_chacha20_tail`), and burns and clears after it as CHACHAHW-2 describes. | **Fixed.** After the change step 10 finds no key word, no part of the Poly1305 key and no last keystream block on the kernel path. `tests/simd/chacha20-dead-stack.c` runs the short lengths too. |
| CHACHAHW-5 | Low | `std/crypto/chacha20poly1305.ts` (`chacha20Core`, `chacha20XorInto`) | **The Nish code leaves the key behind where there is no kernel.** That is an x86-64 CPU without AVX2, a process run with `NISH_CHACHA20=soft`, and wasm32. `chacha20Core` loads the state into locals, and the compiler keeps some of them in stack slots and registers that no `wipe` reaches. All eight key words, `state[4]` to `state[11]`, are still there when `chacha20XorInto` and `chacha20Poly1305Setup` return: in step 10's run under `soft`, each at least once across the dead stack and the registers, at `-Oz` and at `-O3`. wasm32 was not searched; it runs the same code. A later memory disclosure on that thread could read them until other code overwrote them. | **Open.** Nish has no way to clear a stack slot the compiler chose. |

The kernel's round counter is a `decl; jne` after a secret add. The constant-time checker gave CF and the other flags one taint, so it read that `jne` as a branch on a secret. The checker now follows CF on its own, because `inc` and `dec` leave it (described in [ct-verification.md](ct-verification.md#the-runtimes-aes-kernels)). That change made the checker more precise without opening a gap: two `AUDIT_CORNERS` rows pin both sides, a `sete` that must pass and a `setb` that must be refused.

No Critical, High or Medium finding. CHACHAHW-2 and CHACHAHW-4 are fixed. CHACHAHW-5 is open.

## Constant time

**The kernel.** ChaCha20 is 32-bit additions, xors and rotations by constants: no table and no data-dependent branch.
- The kernel branches only in its guard and loops, on the array headers, the offsets and the length.
- Its loads and stores are at addresses those fix.
- Every block runs the same instructions in the same order.
- The rotations are shifts and ors, `vpshufb` with a constant mask, or `vrev32`, `vshl` and `vsri` on NEON. None has a latency that depends on its data.

**The resolver.** It branches only on the CPU's feature bits and `NISH_CHACHA20`, never on data, and its answer is cached once per process.

**What the reading holds.** `tests/ct-asm-runtime.js` holds the assembly to the rules above on x86-64 at both CPU levels and on aarch64. It also holds the unit to exporting only the kernel and the resolver, so a second kernel cannot go unread. [ct-verification.md](ct-verification.md#the-runtimes-aes-kernels) gives the model, which this unit shares with `runtime-aes.c`.

**The lowered branch** adds no instruction that depends on a secret. It is:
- a call to the resolver and a compare of its answer with zero;
- the call to the kernel with the six operands the Nish function takes;
- a compare of that answer, and the branch.

All of these are on public values. Which body runs depends on the CPU, the pin and whether the length is zero, never on the data. Both bodies are held to constant time: the Nish function by [crypto-aead.md](crypto-aead.md) and the `ct_asm_chacha20poly1305` fixture.

**What it does not model.** The vector instructions' own timing is taken as data-independent: AVX2's `vpaddd`, `vpxor`, `vpslld`, `vpsrld`, `vpor` and `vpshufb`, and NEON's `add`, `eor`, `shl`, `sri` and `rev32`. The kernel does not set PSTATE.DIT itself. On Linux aarch64 where the kernel reports FEAT_DIT, the functions of `std/crypto/chacha20poly1305.ts` that reach it do, which makes that the architecture's guarantee for the NEON path; elsewhere it is the cores' behaviour ([ct-verification.md](ct-verification.md#the-bit-around-stdcrypto)). Also outside this check:
- a build other than `clang -O2` at the levels read (CT-16);
- what the register allocator spills, which CHACHAHW-2 covers.

## What a wipe cannot reach

**What the kernel wipes.** On the stack, the kernel names three buffers:
- the vector loops' working words `x`;
- their input block copy `in`;
- the keystream `ks`, which the one-block tail has only for a last part of a block: its state stays in registers.

On NEON there are also the row vectors. Before it returns, each loop and the tail zeroes every one of these with volatile stores as wide as a vector register, the mechanism `nish:secret`'s `wipe` and `runtime-aes.c` use. A check in `tests/run.js` holds this under `clang -O2`.

**What the caller wipes.** The kernel writes the counter word into the caller's `state` and the output into `dst`. The state is the caller's to wipe, as on the Nish path ([crypto-aead.md](crypto-aead.md)). The Nish function's own keystream array, which it wipes, is never allocated on the kernel path.

**Spill slots and registers.** After the loops return, the kernel zeroes the stack they ran in and clears the registers (CHACHAHW-2): 4,096 bytes when the vector loops ran, 512 when only the one-block loop did. This is the kernel's alone. The Nish code that runs without it has no such step (CHACHAHW-5). The resolver holds no secret.

**What that rests on.** The 4,096 and 512 bytes are measured bounds, not a guarantee from the C language, which promises nothing about the size of a frame. With clang 18.1.3 the largest frame of the vector loops is four saved registers and 2,624 bytes, at `-O3`, and the one-block loop's is about 90 bytes on x86-64 and 64 on aarch64. The suite reads both frames with the clang it runs with and fails when one is larger than its area. A build made with another clang is not covered by that reading, which is a stated limit.

On aarch64 the frame and the returns are read from the assembly on every host, and the dead stack is read only where the suite runs on an arm64 machine. No such run has been made for this finding, so nothing is claimed for aarch64 beyond that static reading.

**What it costs.** Zeroing and clearing take about 20 to 30 ns a call, which shows only on short messages. In nanoseconds a call, medians of 25 interleaved rounds with clang 18.1.3 on linux-x64, with the middle half of the paired ratios in brackets:

| build | length | before | after | ratio |
| --- | --- | --- | --- | --- |
| `-O3` | 256 | 248.4 | 266.8 | 1.07 (1.06 to 1.08) |
| `-O3` | 1,200 | 897.5 | 886.3 | 0.99 |
| `-O3` | 16,384 | 8,202.5 | 8,156.0 | 0.99 |
| `-O2` | 256 | 265.3 | 283.1 | 1.07 (1.06 to 1.07) |
| `-Oz` | 256 | 350.5 | 335.3 | 0.96 (0.95 to 0.96) |

The same build against itself stayed within 0.996 to 1.003. The worst run seen was 1.12 (1.07 to 1.16) at `-O3` and 256 bytes, over 31 rounds of an earlier form of the burn, so 1.12 is the figure to plan with. In those builds the kernel did not run below 256 bytes.

Taking short buffers as well (CHACHAHW-4) costs little on short messages and saves time from 64 to 255 bytes. In nanoseconds a call of the whole AEAD, medians of 15 interleaved rounds on the same machine, before either fix and after both:

| profile | call | length | before | after | ratio |
| --- | --- | --- | --- | --- | --- |
| `size` | seal | 1 | 280.3 | 274.5 | 0.979 (0.950 to 0.987) |
| `size` | open | 1 | 272.1 | 266.0 | 0.985 (0.925 to 1.005) |
| `size` | seal | 32 | 278.8 | 288.0 | 1.033 (1.006 to 1.046) |
| `size` | open | 32 | 273.6 | 280.3 | 1.022 (1.007 to 1.029) |
| `size` | seal | 64 | 293.3 | 282.1 | 0.954 (0.948 to 0.972) |
| `size` | open | 64 | 290.9 | 272.5 | 0.934 (0.901 to 0.946) |
| `size` | seal | 128 | 442.3 | 378.2 | 0.859 (0.836 to 0.864) |
| `size` | open | 128 | 458.3 | 368.7 | 0.807 (0.800 to 0.810) |
| `size` | seal | 255 | 715.0 | 613.9 | 0.861 (0.853 to 0.867) |
| `size` | open | 255 | 733.3 | 599.6 | 0.819 (0.805 to 0.824) |
| `size` | seal | 256 | 482.4 | 492.6 | 1.022 (1.004 to 1.026) |
| `size` | open | 256 | 481.2 | 481.4 | 1.002 (0.992 to 1.006) |
| `size` | seal | 1,400 | 1596.9 | 1552.8 | 0.970 (0.967 to 0.977) |
| `size` | open | 1,400 | 1599.1 | 1555.0 | 0.972 (0.967 to 0.999) |
| `size` | seal | 16,384 | 12198.6 | 13001.9 | 1.065 (1.061 to 1.070) |
| `size` | open | 16,384 | 12183.2 | 12966.2 | 1.065 (1.061 to 1.071) |
| `speed` | seal | 1 | 280.7 | 264.8 | 0.940 (0.935 to 0.945) |
| `speed` | open | 1 | 275.9 | 255.2 | 0.928 (0.920 to 0.936) |
| `speed` | seal | 32 | 279.7 | 269.8 | 0.965 (0.953 to 0.971) |
| `speed` | open | 32 | 274.4 | 256.9 | 0.938 (0.932 to 0.947) |
| `speed` | seal | 64 | 313.8 | 271.8 | 0.868 (0.860 to 0.885) |
| `speed` | open | 64 | 295.1 | 261.3 | 0.882 (0.860 to 0.897) |
| `speed` | seal | 128 | 460.2 | 369.1 | 0.805 (0.801 to 0.806) |
| `speed` | open | 128 | 472.2 | 360.4 | 0.763 (0.759 to 0.768) |
| `speed` | seal | 255 | 738.9 | 584.6 | 0.792 (0.783 to 0.795) |
| `speed` | open | 255 | 743.5 | 566.8 | 0.764 (0.760 to 0.774) |
| `speed` | seal | 256 | 413.3 | 437.7 | 1.058 (1.053 to 1.062) |
| `speed` | open | 256 | 413.2 | 427.0 | 1.032 (1.026 to 1.050) |
| `speed` | seal | 1,400 | 1322.4 | 1314.8 | 0.996 (0.988 to 1.007) |
| `speed` | open | 1,400 | 1330.3 | 1308.4 | 0.984 (0.979 to 0.985) |
| `speed` | seal | 16,384 | 10953.6 | 10889.8 | 0.999 (0.985 to 1.003) |
| `speed` | open | 16,384 | 10899.6 | 10878.1 | 0.999 (0.992 to 1.007) |

The same build against itself had a median ratio within 1% of 1 on every row. Zeroing the stack after the 32-byte Poly1305 key block, and again after the message, cost 3 to 6 ns a call up to 64 bytes and 20 to 43 ns from 256 to 1,400 bytes, where the larger area is zeroed (timed on the first form of the loop, with and without it). The one-block loop holds its state in four vector registers and pays most of that back; that first form, one word at a time, cost 15 to 43 ns on 1 to 64 bytes in the size build.

The 16,384-byte rows of the size build are where the linker put the loop, not the change: with the function's start moved in steps of 8 bytes, the code before CHACHAHW-4 sealed 16,384 bytes in 12,009 to 12,923 ns and the code after it in 12,032 to 12,944 ns, each pair at the same offset within 0.4%. That sweep was of the first form, and the vector loop it times is the same in both.

## Properties verified

| property | pinned by |
| --- | --- |
| The kernel computes RFC 8439's keystream on every path the CPU runs, against a portable block, on seeded inputs including counters that wrap past 2^32 - 1 | `simd: ${label}: ${said}` with label `chacha20 native ${process.arch}` ("chacha20: … cases agree across avx2; the resolver picks every pin" on an x86-64 with AVX2) |
| The NEON path is run, not only compiled, on an x86-64 host with qemu-user | `simd: chacha20 aarch64 through binfmt, the NEON path` |
| A CPU that has AVX2 runs it | `simd: chacha20 ran the avx2 path, which /proc/cpuinfo says this CPU has` |
| Each refused shape, CHACHAHW-1's included, leaves every array untouched and answers 0 | `tests/simd/chacha20.c`'s `refuses(...)` rows, in the same `simd:` check |
| The kernel branches only on public values and loads and stores only at public addresses, on both targets and both x86-64 levels | `ct_asm: runtime-chacha20.c nish_chacha20_xor on ${target}: no branch on a secret, call, secret-indexed access or secret-dependent latency` |
| The unit exports nothing the reading leaves out | `ct_asm: runtime-chacha20.c exports on ${target}: exports exactly the kernels read here and nish_chacha20_hw` |
| The stack buffers' wipes survive the optimiser | `runtime-chacha20.c on ${target.name}: the wipes survive clang -O2 (a volatile zero vector for each of the kernel's ${want} wipes), where a twin without volatile keeps fewer zero stores` |
| The kernel and the Nish function print the same bytes, end to end and at every length from 0 to 1,024, and those are the expected ones | `chacha20 kernel: ${program} prints the same bytes with NISH_CHACHA20 unset and with NISH_CHACHA20=soft, and they are its expected.out` |
| `NISH_CHACHA20=soft` pins the Nish path | `chacha20 kernel: ${program} under NISH_CHACHA20=soft calls no kernel` |
| Unset, the kernel runs where the CPU has the vectors | `chacha20 kernel: ${program} with NISH_CHACHA20 unset calls the kernel, whose vectors this CPU has` |
| A program that never uses ChaCha20 links none of the unit; one that does keeps it | `simd: --profile ${profile} links hello with runtime-chacha20.c to the same bytes as without it, and a program that calls the kernel runs it` |
| A wasm32 build references no kernel and runs the Nish path | `chacha20 kernel: --profile wasi compiles ${program} to IR and a .wasm that reference no nish_chacha20_ symbol, and it prints its expected.out`; `simd: --profile wasi links runtime-chacha20.c, and nish_chacha20_hw answers 0 there`; `chacha20 kernel: the freestanding --profile wasm link of a ChaCha20 module compiled for the host adds runtime-chacha20.c once, and its keystream is Node's` |
| The unit stays small | `${label}: .text* at -Oz fits the ${budget} byte budget` with label `runtime-chacha20.c` (4096-byte budget) |
| Nothing of the key or the keystream is in the dead stack after the kernel returns, at each level of step 8 | `simd: chacha20's kernel leaves nothing of the key or keystream in the dead stack ${at}`, where the kernel without its burn leaves some on baseline x86-64 |
| The burn reaches every byte of its area, from the return address down | `simd: chacha20's burn after ${length} bytes reaches every one of the ${area} bytes below the kernel's return address ${at}`, with `simd: the stain check after ${length} bytes sees bytes the burn does not reach ${at}` as its control |
| The area is larger than the kernel's frame | `simd: chacha20's burn is larger than the kernel's frame at ${where}, where a twin with 512 bytes is refused`; `simd: chacha20's burn after a short buffer is larger than the one-block loop's frame at ${where}, where a twin with 64 bytes is refused` |
| The kernel returns with its registers cleared | `simd: chacha20's kernel returns with its registers cleared at ${where}, where a twin without the clear is refused` |
| `dec` and `inc` leave CF's taint, and a condition that reads CF still sees it | `AUDIT_CORNERS` in `tests/ct-asm.js` (the two carry-flag rows) |
