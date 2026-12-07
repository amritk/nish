---
name: Batched UDP — udpSendBatch and udpRecvBatch (sendmmsg / recvmmsg)
overview: udpSendTo and udpRecvFrom pay one sendmsg/recvmsg each. A game server sends to tens of thousands of clients every 50 ms tick, about 400,000 sends a second. Two nish:net builtins move n datagrams in one sendmmsg/recvmmsg, with per-message GSO on send, every range checked before the system call, a sendmsg/recvmsg loop on Darwin, and a loopback bench of 64-message batches against single sends.
priority: 0
stages:
  - id: s1-batch-builtins
    title: udpSendBatch and udpRecvBatch in nish:net
    goal: nish:net exports udpSendBatch and udpRecvBatch, lowered to new runtime-net.c functions that answer Result<i32, i32> (Err of a positive errno, Err(22) for any refused argument), check every range before one sendmmsg (per-message UDP_SEGMENT) or recvmmsg (MSG_DONTWAIT), at most 1,024 messages a call, with a sendmsg/recvmsg loop on Darwin; declared and documented in runtime/nish.d.ts, docs/LANGUAGE.md, the regenerated reference and the networking guide; pinned by golden .ll cases and native round trips (a mixed-destination, mixed-GSO batch read back one by one; a 200-datagram batch receive; every refused argument); recorded in the runtime security record and the runtime .text budget
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/run.js net_udp && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/self/goldens.js --check && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    todos:
      - id: b-runtime
        content: Add nish_udp_send_batch and nish_udp_recv_batch to runtime/runtime-net.c and runtime/nish.h — mmsghdr, iovec, sockaddr and cmsg arrays in a fixed per-call chunk on the C stack (or a reused thread-local buffer), at most 1,024 messages a call, every argument validated before the first system call; Darwin loops sendmsg/recvmsg and answers -95 for a segment above 0 — see The runtime
        status: pending
      - id: b-compiler
        content: Wire both into nish:net — the export list and signatures in src/nish-modules.ts (a new letter for a read-only i32[] if needed), the declarations and attributes in src/runtime.ts, the call lowering and callee table in src/emit-builtins.ts and src/emit-util.ts, src/c-symbols.ts for sendmmsg and recvmmsg, the wasm32 and emit-ts paths that make udpSendTo fail loudly by name (runtime/nish.mjs and the emit-ts net list) — see The compiler
        status: pending
      - id: b-tests
        content: Add tests/cases/net_udp_batch (golden .ll, llvm-as, native round trip) with tests/run.js checks mirroring net_udp_calls and net_udp_offload — a send batch to two receivers with mixed GSO sizes read back one by one, a 200-datagram batch receive with every length and sender checked, Err(11) with none waiting, each refused argument answering Err(22) and sending nothing, the Darwin Err(95), a dropped Result refused — plus at least one negative case — see Tests
        status: pending
      - id: b-docs
        content: Doc comments with @param and @returns in runtime/nish.d.ts; the rule and the UDP table rows in docs/LANGUAGE.md; regenerate docs/reference with node scripts/gen-reference.mjs; a cookbook entry and regen; the batch section of docs/guide/using-nish/networking.md and the name lists in docs/RUN_UNDER_NODE.md — see Docs
        status: pending
      - id: b-record
        content: Record the new code in docs/security/runtime.md (scope, the validation as a bound citing the check that fails without it) and its index row in docs/security/README.md; move NET_TEXT_BUDGET in tests/runtime-budgets.js and its docs/wp7-runtime.md row with the measurement; regenerate tests/self/goldens and run nish-cmp, adding DECLARED entries for any corpus program whose IR moves — see Records and pins
        status: pending
  - id: s2-batch-bench
    title: A loopback bench of 64-message batches against single sends
    goal: bench/udp-batch measures, on loopback, sending the same datagrams as 64-message udpSendBatch calls against single udpSendTo calls (and receiving them with udpRecvBatch against udpRecvFrom), interleaved, with a noise band, and bench/README.md records the result with the commit that produced it
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js --check && node bench/udp-batch/run.mjs --runs 3
    todos:
      - id: bb-bench
        content: Write bench/udp-batch (a Nish program and a run.mjs driver) that sends N datagrams of a fixed size to a loopback receiver as 64-message udpSendBatch calls and as single udpSendTo calls, and receives them with udpRecvBatch and udpRecvFrom, printing datagrams per second and system calls per datagram for each side, sides interleaved over at least 5 runs — see The bench
        status: pending
      - id: bb-record
        content: Add a bench/README.md section with the measured table, its noise band, the hardware and the main-reachable commit whose bench code produced it; regenerate tests/self/goldens for the new bench program — see The bench
        status: pending
---

# Batched UDP — udpSendBatch and udpRecvBatch

## The surface

```ts
// Sends n messages in one sendmmsg. Message i is buf[offs[i], offs[i] + lens[i]) to the
// 18-byte address at addrs[addrOffs[i]], cut into segs[i]-byte datagrams by GSO when
// segs[i] > 0 (per-message UDP_SEGMENT cmsg). Answers how many messages the kernel took
// (a short count means the send buffer filled: the caller retries the rest) as Ok,
// or Err of a positive errno.
udpSendBatch(fd: i32, buf: readonly u8[], offs: readonly i32[], lens: readonly i32[],
             addrs: readonly u8[], addrOffs: readonly i32[], segs: readonly i32[],
             n: i32): Result<i32, i32>

// Receives up to n datagrams in one recvmmsg (MSG_DONTWAIT), datagram i into
// buf[i * stride, i * stride + stride), its length in lens[i] and its sender's 18-byte
// address at from[i * 18]. Answers Ok of the count, Err(11) when none is waiting, or Err
// of another positive errno.
udpRecvBatch(fd: i32, buf: u8[], stride: i32, n: i32, lens: i32[], from: u8[]): Result<i32, i32>
```

Taking each address from an offset into one shared array removes the 18-byte
copy into a scratch array that `udpSendTo` forces today.

**A `Result`, decided at sign-off.** Both answer `Result<i32, i32>`, `Err` of a
positive errno, as `readFileSync` does: a dropped result is refused, so a
caller cannot add an error to a running count. Both payloads are `i32`, so the
`Result` is passed and returned as one `i64` by value and never allocated
(docs/LANGUAGE.md, `Result<T, E>`). The runtime functions keep the
`nish:net` convention (an `int32_t`, a negative errno on failure) and the
lowering turns that into the `Result`: a compare and a select per call. These
are the first `nish:net` calls to answer a `Result`; the others are
unchanged.

**Refused arguments** (decided at sign-off): `Err(22)`, never a panic. Every
check runs in the runtime before the first system call, and a refused call
sends or takes nothing. Send: `n < 0`; `offs`,
`lens`, `addrOffs` or `segs` shorter than `n`; any `offs[i] < 0`, `lens[i] < 0`
or `offs[i] + lens[i] > buf.length`; any `addrOffs[i] < 0` or
`addrOffs[i] + 18 > addrs.length`; any `segs[i]` outside 0..65535. Receive:
`n < 0`, `stride < 0`, `n * stride > buf.length` (in 64 bits), `lens` shorter
than `n`, `from` shorter than `n * 18`. `n == 0` answers `Ok(0)` with no system call.
An `n` above 1,024 is clamped to 1,024: the answer is then a short count,
which the send contract already tells the caller to handle.

## The runtime

Owns (both stages are sequential; s1 owns): `runtime/runtime-net.c`,
`runtime/nish.h`, `runtime/nish.d.ts`, `runtime/nish.mjs`.

Linux: build the `mmsghdr`, `iovec`, `sockaddr` and cmsg arrays per chunk —
on the C stack in a fixed chunk (for example 64 messages, looping
`sendmmsg` over chunks and stopping at the first short chunk), or in a reused
thread-local buffer sized for 1,024 — never a heap allocation per call. A
message with `segs[i] > 0` carries its own `UDP_SEGMENT` cmsg; one with 0
carries no control data. An IPv4-mapped address is sent as `AF_INET` as
`udpSendTo` does (`nish_net_sockaddr`). A first-message error is the negative
errno; a later one ends the batch with the count so far, as `sendmmsg` does.
Receive: one `recvmmsg(..., MSG_DONTWAIT, NULL)` per chunk, each sender
written with `nish_net_put`, each length into `lens`, `MSG_TRUNC` cut to
`stride` as `udpRecvFrom` cuts to `len`.

Darwin: a loop of `sendmsg` / `recvmsg` with the same validation, `-95`
(`Err(95)`) for any segment above 0 before anything is sent, the
IPv4-on-IPv6-socket mapping of `nish_udp_send_to`, and stop at the first
`EAGAIN` with the count so far (a first-message `EAGAIN` is `-11`, `Err(11)`).

## The compiler

Owns: `src/nish-modules.ts`, `src/runtime.ts`, `src/emit-builtins.ts`,
`src/emit-util.ts`, `src/builtins.ts`, `src/c-symbols.ts`, and the emit-ts
file that lists the `nish:net` names (`src/emit-ts-*.ts`, only that list).

The signature letters describe each argument; a read-only `i32[]` may need a
new letter beside `m`. Neither call has a `(buf, off, len)` triple, so neither
goes through the IR range check or adds `nish_panic_slice` to its callees: the
runtime answers -22 instead. The lowering builds the by-value
`Result<i32, i32>` from the runtime's `i32` (negative `r` is `Err(-r)`,
otherwise `Ok(r)`), reusing however `readFileSync`'s `Result` is typed and
built; the checker's must-use rule for a dropped `Result` applies as it does
there. Under Node and `--emit-ts`, the calls fail loudly naming themselves,
as `udpSendTo` does. `src/` defines the builtins and does not use
them, so the rolling freeze is not touched.

## Tests

Owns: `tests/cases/net_udp_batch*` (new), `tests/run.js`,
`tests/differential/**` (registration of new positive cases),
`tests/link/**` (only a new negative if a diagnostic needs one).

Mirror `net_udp_calls` (golden `.ll`, the calls under the prelude failing
loudly) and `net_udp_offload` (native round trips against Node receivers):

- one `udpSendBatch` of at least six messages to two receivers on different
  ports, mixed `lens`, two with `segs` > 0 (different sizes) and the rest 0;
  each receiver reads back its datagrams one by one, byte for byte, with the
  GSO cut at the right boundaries; the answer is `Ok` of the message count;
- 200 datagrams from at least two senders queued on one socket, then one
  `udpRecvBatch(fd, buf, stride, 200, lens, from)` answering `Ok(200)`, each
  payload, length and sender checked; a second call answers `Err(11)`;
- each refused argument above answers `Err(22)` and a receiver sees nothing;
- a program that drops either call's `Result` is refused (a negative case);
- a datagram longer than `stride` is cut to it;
- on Darwin (the macOS shards), a segment above 0 answers `Err(95)` and sends
  nothing while a plain batch still arrives.

Checks prove behaviour by a helper's exit status and received bytes, never by
message text (`.claude/testing.md`, "Checks that spawn a process").

## Docs

Owns: `docs/LANGUAGE.md`, `docs/reference/**` and `scalar.config.json`
(generated), `docs/guide/using-nish/networking.md`, `docs/RUN_UNDER_NODE.md`,
`docs/cookbook/builtin-net-udp*.ts`, `docs/IR_COOKBOOK.md` (generated).

## Records and pins

Owns: `docs/security/runtime.md`, `docs/security/README.md`,
`tests/runtime-budgets.js`, `docs/wp7-runtime.md`,
`tests/self/goldens/**` (generated), `tests/nish-cmp.js`.

Every bound the record lists (the 1,024 clamp, each validation) cites the
`tests/run.js` check that fails without it.

## The bench

Owns (s2, after s1 merges): `bench/udp-batch/**` (new), `bench/README.md`,
`tests/self/goldens/**` (generated), `docs/BENCHMARKS.md` (only if a row is
added there).

A Nish program sends the same datagrams both ways to a loopback receiver:
64-message `udpSendBatch` calls, and one `udpSendTo` per datagram; the
receive side compares `udpRecvBatch` of 64 with `udpRecvFrom`. The driver
interleaves the sides over at least five runs and prints datagrams per second
and the spread. The record names the hardware, the noise band and a commit
`main` can reach. A loop the bench wrote says so; both sides call the shipped
builtins.
