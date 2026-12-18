# Security record: the io_uring ring layer

The record of `runtime/runtime-uring.c`, the io_uring rings that WP63 puts
under `nish:net`, and of the slot layer in `runtime/runtime-net.c` that gives
them to a program: one accepting job spread over a set of rings, each ring
holding up to `slots` connections as direct descriptors, a provided-buffer
ring for receives, and queued sends. Every byte a connection carries comes
from a remote peer, and every completion the layer reads comes from the
kernel's shared rings, so both are attacker-facing.

It says what is checked, what each failure answers, and the test that pins
each answer. The design is
[`wp63-iouring-net.md`](https://github.com/amritk/nish/blob/main/docs/wp63-iouring-net.md).
It was written on top of `main` at `307dcca`, in the change that adds the
layer (WP63 S1), and extended in WP63 S2, which makes the layer reachable from
a program: a listener made with `tcpListenFlags(..., NET_LISTEN_RING)` accepts
into ring slots, and `tcpAccept`, `netRead`, `netWrite`, `netClose`,
`pollAdd`, `pollModify` and `pollWait` take the slot handles it answers. It
names functions rather than lines, so it has no `file:line` anchors to move.

**Result.** No completion the kernel writes and no byte or reset a peer
sends can make the layer index outside its tables: an accepted slot, a
buffer id and a receive's slot are each checked against the size the set was
made with, and a completion for a slot closed since is recognised by its
generation and only gives back its buffer. A slot handle a caller passes is
checked before use and answers `-EBADF` until its slot has been reused as
many times as the generation field can count, never fewer than 64; past that
it aliases the newer connection (NURING-29). A double free a peer could cause by
resetting a connection during a send (NURING-1) was found in review and
fixed before landing, and so was a wait that could return with a ring's new
accepts still queued in user space, so a caller sleeping on the set's
descriptor left new peers in the backlog (NURING-7), and a sleep on that
descriptor while the kernel held a ring's accept as task work it never
signalled (NURING-8, on CI's 7.0 kernel). S2 closes the two findings S1 left
for it: a slot's queued sends are bounded at 256 KiB, past which `netWrite`
answers -11 (NURING-2), and a full set answers -23 from `tcpAccept` (NURING-6).
S2's review found that the multishot receive went on taking a peer's bytes
into the slot's queue while the program read none of them, so a peer could
grow the queue without bound (NURING-9); the slot's receive is now held at
256 KiB and the peer stalls in the kernel's buffers. The same review found a
close after the peer's FIN that dropped the slot's queued sends (NURING-10)
and a closed loop whose slots stayed registered to it (NURING-11), both fixed
before landing, and left two bounds open: a lingering close has no deadline
(NURING-12), and accepting at once takes peers out of the listener's backlog
(NURING-13). A second round found that a wait whose batch the ready slots
filled never asked the epoll set, so a descriptor beside them, `signalFd()`
among them, was never reported (NURING-18), fixed before landing. A fourth round found that
a later ring listener whose set's open failed answered the failure instead of
falling back (NURING-22) and that a slot its peer reset still took writes
(NURING-23), both fixed before landing. A fifth round found that a ring
listener whose set's open failed after a probe that passed still kept rings
as decided (NURING-26) and that a slot a reset had hung up was armed again
once a hold let it go (NURING-27), both fixed before landing. A sixth round
found that a transient accept error such as `-ENOMEM` stopped a ring listener
for good (NURING-28), fixed before landing: memory pressure now pauses
accepting with a back-off, and recorded that a stale handle aliases once its
slot's generation wraps (NURING-29, decided). S3 makes the layer
reachable under `--sandbox`: with `net` granted and `process.spawn` withheld,
the rings a ring listener takes are made before the seccomp filter loads,
restricted to six operations and three submission flags, and the filter
then kills `io_uring_setup` and `io_uring_register` and lets
`io_uring_enter` take only those rings' descriptor numbers (`sandbox.md`
holds that rule). Its review found that a restricted ring, which drops
`SINGLE_ISSUER` and `DEFER_TASKRUN`, took a kernel below the probe's floor
(NURING-33), and that the filter let `io_uring_enter` take any descriptor,
so a ring made outside the sandbox and inherited across `exec` ran every
operation (NURING-35), both fixed before landing; fixed after landing that
the filter matched numbers, not files, so a foreign ring could be put at a
premade ring's number (NURING-36); and decided the spent pool's
counter guard, which no test reaches (NURING-34), the pool's latch on a
transient failure (NURING-37) and three costs of making the rings at start
(NURING-30 to NURING-32). Fixed after landing that an idle slot kept its
receive queue (NURING-38). WP63's ring gaps give `netShutdown` a slot path:
the restriction takes `SHUTDOWN` as a seventh operation, and a close waits
for a shutdown in flight, which the kernel resolves late (NURING-39,
decided). The send pool (issue #2247) defers a slot's SEND to the ring's
next submit and appends later writes to the unsubmitted record, from a
per-ring pool of 8 KiB buffers (16 KiB until #2957): a close that dropped the deferred head was
fixed before landing (NURING-40), the pool keeps one free buffer a live
connection, 32 to 512 a ring (NURING-41, decided), a buffer the kernel holds is reused only after its
completion (NURING-42, decided), and writes between repeated shutdowns each
held a buffer until a shutdown of a side already queued queued nothing
(NURING-43, fixed before landing); what bounds the rest of a slot's memory
is read from the code only (NURING-44, open, untested). The direct ring wait
lets a loop of ring slots sleep in `io_uring_enter` rather than
`epoll_wait` for `pollWait` and for `pollWaitBatch`'s first wait (the
batch's second wait sleeps in `poll(2)` slices), watching `signalFd()` by a `POLL_ADD` in its ring, which a restricted ring is refused (NURING-45,
decided), and a batch's second wait reads no epoll set, so an ordinary
descriptor waits for the next call (NURING-46, decided), which waits its own
window when its batch is short, so a loop of batches reports it up to twice
the program's `maxWaitMs` after it came (NURING-66, open). A batch is filled
from at most 256 events, so a `minEvents` above 256 runs as 256 (NURING-67,
decided). On Darwin, `pollWaitBatch` is `pollWait` by its code, but no CI
run has executed that branch (NURING-68, decided, untested).
Fixed before landing: a batch on a loop no ring source had joined waited out
its `maxWaitMs` (NURING-47), and a socket that took a closed `signalFd()`'s
number was taken for the ring's watch and never reported (NURING-48), after
`netClose` and again after `fileClose`, which the first fix missed
(NURING-49), and a signal whose poll an earlier pump had reaped waited out
one whole enter (NURING-50).
A write past its slot's last pool buffer took one exact allocation of its
whole length, and a shutdown a `calloc` of its own, so steady large responses
allocated a record each; both now take pool buffers, chained behind the
slot's last (NURING-51, fixed).
Ubuntu 6.8's inverted check on a buffer ring's reserved words is retried
(NURING-52, fixed), and a set keeps a bounded cache of drained receive
queues (NURING-53, decided). A listener may ask for rings of up to 65,536
slots, whose handles take a wider share of the set's (NURING-54, decided),
and a busy set of several rings sleeps in its first ring for at most a
millisecond (NURING-55, decided). A ring's handles are laid out by shift and
mask, a slot field of a power of two wide, so a decode divides by nothing, and a
wait services only a ring with completions, flags or queued work (NURING-54). A close cancels its slot's requests by
their tags (NURING-56, fixed), and a listener may spread its accepts over
eight listening sockets of its port (NURING-57, decided). The free list's
1 MiB a ring is read from the code and untested (NURING-58, open).
A PSS rise the owner read at 90,000 connections on 0.46.0 is not
reproduced, and the send pool explains at most about 6 MB of its 20
(NURING-59, open, untested). A batch window's slice summed in `int`
overflowed at a `maxWaitMs` near `INT32_MAX` into a negative, unbounded
`poll(2)` timeout (NURING-60, fixed). A wait re-armed every recv the
buffers had run out on at once, and past saturation most ended with
-ENOBUFS again; each wait now wakes the oldest on a FIFO, one single-shot
recv each, up to the ring's free buffers (NURING-61, fixed). A listener
may reserve its rings at startup, made and written before the first
accept (NURING-62, decided). A receive of at least 256 bytes is
read in place, its buffer kept out of the ring until the program reads it or
its next `pollWait`, at most half a ring's buffers at once (NURING-63,
decided). A watched batch window whose one-enter step did not end at the
signal's poll was fixed before landing (NURING-64, fixed). A TASKRUN flag the
kernel left up with no task work behind it held a wait at an enter a pass
until real work came; an enter that finds it stale now retries it after the
NURING-8 bound (NURING-65, fixed). A ring's receive buffers, its per-slot
block and a set's connection tables of 2 MiB or more are mapped for 2 MiB
transparent huge pages and committed whole when made, before they are
advised unless the program asked for them up front, so no page fault in an
advised range, which compacts memory synchronously under THP defrag
`madvise`, comes while the server serves (NURING-69, decided).
Sixty-nine findings (NURING-1 to NURING-69): thirty-three fixed, six open
(NURING-12, NURING-13, NURING-44, NURING-58, NURING-59, NURING-66),
thirty decided. The
kernel's own io_uring flaws that S1's operations reach, and the kernels that
fix them, are under "The kernel's record" below.

## Scope

| File | What |
| --- | --- |
| `runtime/runtime-uring.c` | the probe (`nish_uring_probe`, `ur_probe_once`, `ur_setup_flags`); the set and its rings (`nish_uring_open` and its option checks, `ur_add_ring`, `ur_free_ring`, `nish_uring_destroy`); the accepting job (`ur_top_up`); completions (`ur_complete`, `ur_reap`, `ur_service`, `ur_catch_up`, `nish_uring_wait`, `nish_uring_poll`, `nish_uring_drain_efd`); receives and buffers (`ur_arm`, `ur_recycle`); sends (`nish_uring_send`, `ur_send_head`, `ur_drop_sends`, `ur_unlink_all`; the pool's additions are the row below); slots (`ur_open_slot`, `nish_uring_close`); the tables of 2 MiB or more on transparent huge pages (`nish_huge_alloc`, `nish_huge_free`); and the stubs a native build off Linux links (a wasm build compiles none of the file) |
| `runtime/runtime-uring.c`, for the send pool | the deferred submit (`ur_mark`, `ur_send_marked`, called at the start of `ur_service` and in `ur_submit_queued`), the append to a slot's last record and the pool buffers chained behind it (`nish_uring_send`), the pool (`ur_record`, `ur_release`, and `ur_free_ring` freeing what a ring caches), `nish_uring_close`'s submit of an unsubmitted head, and the counters `nish_uring_stats` reports (`sends`, `pool_new`, `pool_held`, `pool_cached`); `nish_net_write2`'s two `nr_send` calls now leave as one SEND through the append, with no change to `runtime-net.c` |
| `runtime/runtime-uring.c`, for S2 | what S2 adds for the slot layer: the bytes a slot has queued (`nish_uring_queued`), whether the set can take no more (`nish_uring_full`), and holding a slot's receive (`nish_uring_hold`, with `ur_complete`'s and `ur_catch_up`'s handling of a held slot) |
| `runtime/runtime-net.c` | the slot layer: the handle encoding and its checks (`nr_encode`, `nr_decode`, `nr_listener`, `nr_vent_for` and the routing in each `nish_net_*` entry), a ring listener's set (`nr_open`, `nr_close_listener`), accepting (`nr_accept`), the events a wait takes in (`nr_pump`, `nr_pump_all`, `nr_dispatch`), a slot's receive and send queues (`nr_read`, `nr_send`), its close and its lingering sends (`nr_close`, `nr_finish`), readiness in a poll loop (`nr_ctl`, `nr_collect`, `nr_poll_wait` and the readiness list, `nr_append`, `nr_unlist`, `nr_touch`, `nr_unregister`, `nr_bits`), and `nish_net_ring_state` |
| `runtime/runtime-uring.c`, for S3 | the rings made before the filter: `nish_uring_premake` and the pool it fills, a restricted ring's setup in `ur_make_ring` (`ur_ops_ok`, then `ur_restrict`, then enabling it last), `ur_add_ring` taking a premade ring, the pool's answers to the probe (`nish_uring_probe`) and to a set's open (`nish_uring_pooled`, and `nish_uring_open`'s defaults), and `nish_uring_test_submit`, the test-only hook compiled only with `-DNISH_URING_TEST_HOOKS`, which `scripts/build.sh` never passes |
| `runtime/runtime-uring.c`, for the direct wait | `nish_uring_wait_direct` (its refusals, the `POLL_ADD` it arms on a watched descriptor, the `IORING_ENTER_EXT_ARG` timeout and the minimum it waits for), `nish_uring_poll_events`, and `ur_complete`'s handling of `UR_POLL` |
| `runtime/runtime-net.c`, for the direct wait | `nr_direct` (which loops may sleep on their ring) and the descriptor notes it reads (`nr_fd_note`, `nr_fd_forget`, `nr_fds` and its `NR_FDS` overflow), `nr_poll_wait`'s direct path, the ring sets it collects (`nr_collect_from`, `nr_epoch` against each set's `seen`), `nish_net_close`'s call of `nish_signal_fd_closing`, and `pollWaitBatch`: `nish_poll_wait_batch`, which bounds a batch by `ready`'s room, and its second wait, `nr_batch` |
| `runtime/runtime-host.c` and `runtime/runtime-os.c`, for the direct wait | `nish_signal_fd_made`, which names the descriptor a ring may watch and names none once it is closed, `nish_signal_fd_closing`, which records that close, and `nish_file_close`'s call of it |
| `runtime/runtime-net.c`, for S3 | `nish_net_ring_premake`, which `nish_sandbox` calls with the soft descriptor limit as each ring's slots (`nr_slots`), and `nr_open`'s use of the pool: the pool's slots, and a failure that latches for good |
| `tests/link/net_ring_*` | the S2 tests: Nish programs on ring listeners, each judged by its own exit status, and `client.mjs`, the node client that drives them from outside their descriptor limit |
| `tests/runtime/uring-test.c` | the test: an echo server on the layer in a forked child, driven by plain-socket clients, one mode a check; and the `UR_SYS_SETUP` and `UR_SYS_REGISTER` hooks it compiles the layer with, which stand in for the two syscalls to force the answers a seccomp filter cannot |

Out of scope: `runtime/runtime-net.c`'s descriptor and epoll paths, which a
slot handle never reaches (`runtime.md` holds them), and `bench/fd-limit/`, the
prototype the design measured. Whether `--sandbox` makes rings at all, how
many, and the filter's rows for the three io_uring calls are `sandbox.md`'s;
this record holds the rings themselves.

## Threat model

**Who is trusted.** The program's own code, the person who runs it, and the
kernel. The layer reads the kernel's completion queue as input and checks the
indices in it, but a kernel that lies about which buffer it filled is not an
adversary this record defends against.

**Who is the adversary.** A remote peer, or many of them. A peer can open
connections at any rate, up to and past the process's descriptor limit; send
any bytes in any split; stop reading; and close or reset at any moment,
including while a receive or a send for its connection is in the kernel. Its
aim is to make the layer read or write outside its tables or buffers, free a
record twice, hand one connection's bytes to another, or stop it accepting.

**What is not claimed.** How many connections a peer may hold, and for how
long, is the server's policy, not the layer's: the layer holds what fits in
its slots and stops accepting while they are full. The bytes are not
authenticated or encrypted; that is TLS's job, above this.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| NURING-1 | High | `runtime/runtime-uring.c` (`ur_complete`) | A send that failed for good (a peer's reset answers `-ECONNRESET` or `-EPIPE`) cleared the record's in-flight mark and then called `ur_drop_sends`, which frees every queued record that is not in flight, the failed one included, and then freed the record a second time with `ur_unlink_all`. A peer could cause it by resetting while a large send was in the kernel: heap corruption from the network. | **Fixed before landing**: the second free is gone, and `ur_drop_sends` frees the record with the rest of the slot's queue. Before: the "reset" mode's server died of a signal (glibc's double-free abort) on every run. After: "uring: runtime-uring.c reset: a send the peer resets fails once as SEND_FAILED, and its record is freed once". |
| NURING-2 | Low | `runtime/runtime-uring.c` (`nish_uring_send`), `runtime/runtime-net.c` (`nr_send`) | Each send copies its bytes into a record that is queued until the kernel takes them (since the send pool, appended to the slot's unsubmitted last record where it has room, and counted into the slot's queued bytes either way). A peer that never reads leaves every later send for its slot queued, so a server that keeps answering it grows without bound. | **Fixed in S2.** `nr_send` reads the slot's queued bytes (`nish_uring_queued`) and copies at most what fits under `NR_AREA`, 256 KiB; a full area answers -11, and the slot is reported writable again once the kernel has taken enough, the descriptor contract. Before: S1's layer reported nothing, and with the bound mutated out the sink program's netWrite took all 64 MiB and never answered -11 ("netWrite took all 67108864 bytes and never answered -11"). After: "net_ring: writes to a peer that does not read answer -11 within the kernel's buffers and the send area, and every byte arrives", the first -11 after 4,172,800 bytes on 6.18.44. Tracked in #1648. |
| NURING-3 | Low | `runtime/runtime-uring.c` (`ur_complete`, `nish_uring_wait`) | A DATA event's bytes are the provided buffer the kernel filled, lent, not copied: they are given back to the kernel at the start of the next `nish_uring_wait`, and a caller that keeps the pointer past it reads bytes another connection's receive may have written. | **Decided.** The copy would cost every receive; the contract is in the header comment ("valid until the next wait"), and S2's surface copies the bytes into the program's array before the next wait, or keeps the buffer out of the ring with `nish_uring_keep` until it has (NURING-63). |
| NURING-4 | Low | `runtime/runtime-uring.c` (`ur_tag`, `nish_uring_close`) | A slot's generation is 24 bits, so a recv's completion that arrives after 2^24 closes of the same slot would match a newer connection's generation. | **Decided.** `nish_uring_close` cancels the slot's recv before it closes it, in the same submission, so no recv of the slot outlives the close by more than one completion; 2^24 closes and re-accepts of one slot in that window cannot happen. |
| NURING-5 | Low | `runtime/runtime-uring.c` (`ur_complete`) | A send the kernel answers with 0 bytes, for a record with bytes left, is taken as complete, and the bytes left are not sent. | **Decided.** A stream socket's send does not answer 0 for a non-empty buffer; re-arming on 0 would spin on a kernel that did. The connection's next send or recv reports any real failure. |
| NURING-6 | Low | `runtime/runtime-uring.c` (`ur_top_up`, `nish_uring_full`), `runtime/runtime-net.c` (`nr_accept`) | A set whose every ring is full and that cannot open another (`ur_add_ring` answers `-ENOSPC` at `rings_max`, or its setup fails for want of memory or descriptors) stops queuing accepts and says nothing: no event tells the caller, so new peers wait in the listener's backlog until the kernel drops them there. No connection already accepted is lost. | **Fixed in S2.** `nish_uring_full` answers whether the set can take no more, and `tcpAccept` on a ring listener with nothing accepted answers -23 (`ENFILE`) then, not -11, without dropping or closing an accepted connection; a close frees the slot and accepting goes on. Before: S1 had no answer to give. After: "net_ring: a full set answers -23, a closed handle -9, and the freed slot is taken again", under a descriptor limit of 32, where the set's rings cannot grow. Tracked in #1648. |
| NURING-7 | Medium | `runtime/runtime-uring.c` (`nish_uring_wait`, `ur_top_up`) | A wait serviced each ring and submitted that ring's own queue, but an accept or a close on one ring can move the accepting job to a ring the wait already passed (or will not reach: `cap` full, or not ready). That ring's new accepts sat in user space while the caller slept on `nish_uring_fd`, which nothing would signal: new peers waited in the backlog until some other event woke the caller. A peer cannot cause it alone, but any server whose set grows past one ring could stop accepting. | **Fixed before landing**: `nish_uring_wait` hands every ring's queued submissions to the kernel before it returns or sleeps (`ur_submit_queued`), so a wait returns with nothing queued unless the kernel refuses the submission (-EBUSY while completions overflow, which leaves completions for the eventfd to signal, or a transient -EAGAIN or -ENOMEM); the next wait submits it again. Before: "uring: runtime-uring.c move" failed on every run (5 of 5 on 6.18.44) with "a wait returned 1 events with 1 submissions still queued on ring 0". After: "uring: runtime-uring.c move: an accept or a close that moves the accepting job to a ring the wait passed leaves nothing queued in user space when the wait returns". |
| NURING-8 | Medium | `runtime/runtime-uring.c` (`nish_uring_wait`, `nish_uring_fd`, `nish_uring_sleep_ms`) | The layer and its callers slept on the set's epoll descriptor and trusted each ring's eventfd to say the kernel had queued work. On CI's kernel (7.0.0-1019-azure) a client's accept completed in the kernel and waited as deferred task work, with IORING_SQ_TASKRUN up, while the eventfd was never signalled: the caller slept with a peer accepted but not reaped. The mechanism, at v7.0: `io_req_local_work_add` signals the eventfd only when the task-work list was empty (`io_uring/tw.c:223-236`), and a signal raised in a nested context is deferred by `__io_eventfd_signal`, which first sets `IO_EVENTFD_OP_SIGNAL_BIT` with `atomic_fetch_or` (`io_uring/eventfd.c:53-64`, line 59) and skips the signal if the bit was already set; `io_eventfd_do_signal` (`eventfd.c:42`) signals and never clears it, and only registering the eventfd again resets `ops` (`eventfd.c:153`). After the first deferred signal every later one is lost, for the life of the registration. 6.1 clears the bit (`atomic_xchg(&ev_fd->ops, 0)` in `io_eventfd_ops`, `io_uring/io_uring.c:495`) and signals and wakes on every first add (`io_uring.c:1108-1128`). No other kernel wake is sure: the submitter is woken only when `nr_tw >= cq_wait_nr`, and outside `io_uring_enter` that is `IO_CQ_WAKE_INIT` (`io_uring.c:250`); polling the ring's own descriptor sleeps on `poll_wq` (`io_uring_poll`, `io_uring.c:2240-2276`), which only `__io_commit_cqring_flush` wakes when completions post (`io_uring.c:478-485`), and under DEFER_TASKRUN they post only when the submitter runs the task work; re-registering the eventfd each wait would cost two syscalls a wait and still leaves no way to see the bit. A peer cannot cause it alone, but any server could stop accepting until another event woke it. | **Fixed before landing**: no sleep on a ring set is longer than `UR_SLEEP_MAX_MS` (10 ms), so the hrtimer is the wake the kernel guarantees, on every version. `nish_uring_wait` sleeps for `nish_uring_sleep_ms`, which answers 0 while a ring is flagged IORING_SQ_TASKRUN or IORING_SQ_CQ_OVERFLOW, has completions not reaped, or has parked recvs, stalled sends or lent buffers that a free submission queue could take, and otherwise the caller's timeout capped at 10 ms; a wait of -1 that wakes with nothing goes round again, and every wake services every flagged ring, ready or not. `nish_uring_fd`'s contract says a caller that sleeps on the descriptor, alone or beside other sources, sleeps no longer than `nish_uring_sleep_ms` answers and then waits with 0. S2's `pollWait` over rings must keep the rule. Cost, measured on 6.18.44 (one-ring set, idle, 3 runs of 5 s, 4-core container): 98.6 to 98.8 wakes a second, 0.348% to 0.365% of one core, 35 to 37 µs a wake; a busy set never reaches the bound. Before, on 7.0.0-1019-azure (CI shard 5, job 133074815366): "uring-test: ring 0: live 1 accepting 1 to_submit 0 sq_flags 0x4 sq head 3 tail 3 cq head 1 tail 1 efd readable 0", fdinfo showing the accept (op 13) in the poll list and no overflow. After: "uring: runtime-uring.c nowake: a client that connects while a wait of -1 sleeps on a ring whose eventfd is gone is accepted by the sleep's bound (NURING-8)", which unregisters the eventfd to stand for the lost signal; a mutant whose `nish_uring_sleep_ms` answers the caller's timeout hangs it to its 10 s alarm on 6.18.44. The "move" check sleeps on `nish_uring_fd` for as long as `nish_uring_sleep_ms` answers. |
| NURING-9 | Medium | `runtime/runtime-net.c` (`nr_dispatch`, `nr_read`), `runtime/runtime-uring.c` (`ur_complete`) | A slot's multishot receive goes on taking a peer's bytes whether the program reads them or not, and each wait copies them into the slot's receive queue so the ring's buffer can go back. A peer that writes faster than the program reads, or a program that reads one connection while another floods, grew that queue without bound: the kernel's socket buffers never filled, so TCP never told the peer to stop. Found in S2's review. | **Fixed in S2.** Once a slot has `NR_AREA` (256 KiB) queued, `nish_uring_hold` cancels its receive by the receive's tag, so the slot's sends in flight go on, and the kernel's buffers fill and stall the peer; a read that takes the queue below 128 KiB lets the hold go and arms the receive again. A queue past `NR_RECV_MAX` (16 MiB), which only bytes already in flight when the hold lands could reach, ends the connection with -105 (`ENOBUFS`) as a backstop. Before (the hold mutated out): "flood: 67108864 bytes before the stall", the peer's 64 MiB all taken in, and the backstop then ended the connection with "read 16777196 bytes of 67108864". After: "net_ring: a peer the program does not read stalls within the kernel's buffers, and every byte arrives once it reads", the peer stalling after 4,849,664 bytes on 6.18.44 and all 64 MiB read. |
| NURING-10 | Medium | `runtime/runtime-net.c` (`nr_dispatch`, `nr_pump`, `nr_close`) | A close with sends queued lingers until the kernel has taken them, but the linger also ended on any hang-up, and a peer's FIN is a hang-up with no error: it only says the peer has stopped sending. A client that sent its request and shut its writing side, as HTTP/1.0 clients and `shutdown(SHUT_WR)` do, got a response cut short by whatever was still queued, up to the 256 KiB send area. Found in S2's review. | **Fixed before landing**: only a hang-up with an error ends a linger; a FIN leaves it to finish the queue. Before (the check mutated back): "received 4005888" against "wrote 4268032" bytes, short by exactly the send area. After: "net_ring: a close after the peer's FIN still sends every queued byte, and a closed loop lets its slots go". |
| NURING-11 | Low | `runtime/runtime-net.c` (`nr_ctl`, `nish_net_close`) | A ring slot added to a loop is registered to that loop's number, and closing the loop's descriptor did not let the registration go: the slot answered `pollAdd` -17 (`EEXIST`) on any other loop, and a later loop given the same descriptor number would have been told of the slot's readiness without adding it. Found in S2's review. | **Fixed before landing**: the layer notes each loop a slot or listener is added to, and closing one of those descriptors drops every registration to it, as the kernel's epoll does for a closed epoll descriptor. Before (the forget mutated out): "a slot of a closed loop answered pollAdd -17". After: the same `net_ring_halfclose` check, whose program closes a loop holding the slot and adds the slot to a new one. |
| NURING-12 | Low | `runtime/runtime-net.c` (`nr_close`, `nr_pump`) | A lingering close has no deadline. A peer that keeps its receive window shut holds the slot and up to 256 KiB (`NR_AREA`) of unsent bytes after the program has closed it, for as long as the connection lives. The pool buffers carrying them come to at most 23, 368 KiB, by NURING-44's reading of the code, which no check measures. A ring whose slots all linger so holds up to its slot count times that: 11.5 GiB at the 32,768 slots a ring the handler-ring bench opens, a figure read, not run. | **Open.** It is bounded: one send area per slot, over the slots a set has, and a set that can open no more slots ends every lingering close to free them, so such peers cost memory but not new connections. A deadline would close the slot with its queue unsent, which is what a descriptor's close does when its `SO_LINGER` runs out; it is not done. |
| NURING-13 | Low | `runtime/runtime-uring.c` (`ur_top_up`), `runtime/runtime-net.c` (`nr_dispatch`) | The set keeps accepts queued whether or not the program calls `tcpAccept`, so peers leave the listener's backlog as soon as they connect and wait in the set, each with a slot and a receive that takes up to 256 KiB (NURING-9's hold) before the program has accepted it. The backlog `tcpListenFlags` was given no longer bounds the peers a slow program holds. | **Open.** It is bounded by the slots a set can open, and a full set stops accepting (NURING-6). Holding accepts to the number of `tcpAccept` calls outstanding would give the backlog back its meaning at a submission per accept; it is not done. |
| NURING-14 | Low | `runtime/runtime-net.c` (`nr_poll_wait`) | io_uring's task work interrupts `epoll_wait` with `EINTR` as a signal does, so once the process has opened a ring listener, for the rest of its life, `pollWait` cannot tell a signal from the rings' own work: it goes on waiting to its deadline, where without rings it answers 0. | **Decided.** Answering 0 on every task-work wake would end waits early for no cause. `pollWait`'s contract in `runtime/nish.d.ts` and `docs/LANGUAGE.md` says a process that has opened a ring listener sees a signal through `signalFd()`, which a server watches already. |
| NURING-15 | Low | `runtime/runtime-net.c` (`nr_open`) | A process opens at most 31 ring listeners in its life: a closed listener's set entry is not reused, so the 32nd `tcpListenFlags` with `NET_LISTEN_RING` answers -23 however many are open. A program that opens and closes ring listeners in a loop runs out. Found in S2's review. | **Decided.** A server opens its listeners once; reusing an entry would have to prove no handle of the old set is still held, since a handle names its set by index. The limit is in `tcpListenFlags`'s contract (`runtime/nish.d.ts`) and the networking guide. |
| NURING-16 | Low | `runtime/runtime-net.c` (`nish_net_raise_nofile`, the `NR_BASE` tests) | Slot handles start at 2^20, and the runtime raises the descriptor limit no higher than that, but a process that inherits a soft limit above 2^20 keeps it, and the kernel could then hand out a real descriptor at or above 2^20 that the network calls take for a slot handle. Found in S2's review. | **Decided.** The kernel hands out the lowest free descriptor, so it takes over a million open descriptors before one reaches 2^20; `fs.nr_open` defaults to 2^20 on Linux, so a limit above it needs a raised sysctl as well. Lowering an inherited limit would take descriptors from a program that asked for them. |
| NURING-17 | Low | `runtime/runtime-net.c` (`nr_note_loop`, `nr_forget_loop`) | The layer tracks up to 64 loops a slot or listener was added to; past that it marks the table spilled, and from then on, for the rest of the process's life, every descriptor close scans every set's slots for registrations to it. Found in S2's review. | **Decided.** A cost, not a fault: the scan is bounded by the slots the sets hold and finds the registrations a closed loop leaves, which NURING-11 requires. A program with more than 64 loops holding ring handles at once is not one S2 serves. |
| NURING-18 | Medium | `runtime/runtime-net.c` (`nr_poll_wait`) | A wait took the loop's ready slots first and called `epoll_wait` only with the room they left, so once a loop held as many slots ready as the wait could report, 64 or fewer when its array is smaller, it never asked the epoll set: a descriptor in the same loop, `signalFd()` among them, was never reported while the slots stayed ready, which a slot that can be written to always is. That broke what NURING-14 rests on. Found in S2's second review. | **Fixed before landing**: when the slots fill the batch, the epoll set still gets half of it, or every other wait when there is room for one entry, and the slots it displaces stay listed for the next wait. Before (the share mutated out): "with 80 slots ready, 4 waits with room for 64 never reported the descriptor". After: `net_ring_starve`, which holds 80 slots ready to write beside one connecting descriptor and requires the descriptor within four waits with room for 64, then for one, and a slot as well. |
| NURING-19 | Low | `runtime/runtime-net.c` (`nr_dispatch`) | When the table for a new ring, or the larger accept queue `nr_dispatch` grows into, cannot be allocated, the accepted slot is closed at once, and a close that finds the submission queue full after flushing it answers -11, which is dropped: the slot stays open in the ring, unreachable, until the listener is closed. Found in S2's second review. | **Decided.** It needs a failed allocation and a queue still full after `nish_uring_close` has submitted it, which leaves room as soon as the kernel takes the entries; one slot is held, and the set's close releases it. Queueing the close would need memory in the path that ran out of it. |
| NURING-20 | Low | `runtime/runtime-net.c` (`nr_open`, `nr_refused`) | The first ring listener's failure to open rings was latched as the process's answer whatever it was, both from the probe and from the first set's open, so a transient failure, such as -24 when the descriptor table was full or -12 when locked memory was short, left every later listener on descriptors and `netRingState()` at that answer for good. Found in S2's second review for the open, and in its third for the probe. | **Fixed before landing**: on both paths only a refusal is latched, -1, -38, -22 or -95, the answers `netRingState()` documents and `nish_uring_probe` keeps; any other failure leaves the state at 0, and a later listener asks again. Tested by `net_ring_transient`: under `ulimit -n 32` with one descriptor free, the probe answers -24, and `netRingState()` must stay 0 and the next ring listen open rings; before the fix the state stayed -24 and the check failed. |
| NURING-21 | Low | `runtime/runtime-net.c` (`nish_net_write2`) | `netWrite2` on a slot with an empty first range and a full send area answered 0, where a descriptor's `sendmsg` answers -11, so a program that waits on -11 took it for a written nothing and spun. Found in S2's third review. | **Fixed before landing**: with nothing of the first range sent, the second range's answer is the call's, -11 included. Tested by `net_ring_sink`, which at its first -11 calls `netWrite2` with an empty first range and requires -11; before the fix it answered 0 and the check failed. |
| NURING-22 | Low | `runtime/runtime-net.c` (`nr_open`) | Once rings were open, a later ring listener whose own set's open failed for any reason other than a refusal, such as -24 when the descriptor table was full or -12 when locked memory was short, failed `tcpListenFlags` with that errno, where §5.4 of the design and the probe's own path fall back to descriptors. Found in S2's fourth review. | **Fixed before landing**: every failure of a set's open falls back to descriptors, as the probe's does; only a refusal before any set has opened decides the process's state, and -23 past the 31st set stays the call's answer. Tested by `net_ring_transient`, which with rings open fills the descriptor table again but for one and requires a third ring listen to succeed with `netRingState()` still 1; before the fix it answered -24 and the check failed. |
| NURING-23 | Low | `runtime/runtime-net.c` (`nr_send`) | `netWrite` on a slot whose peer had reset it queued the bytes and answered their count, where a descriptor's `send` answers -104 or -32: only a failed send of the slot's own was checked, not a receive's error. A program that writes without reading took a gone peer for a live one until its send area filled. Found in S2's fourth review. | **Fixed before landing**: a failed slot, by a receive's error or a send's, answers `netWrite` and `netWrite2` with that errno. Tested by `net_ring_reset`: the client sends five bytes and resets, the program reads until `netRead` answers the reset, and `netWrite` must then answer an errno; before the fix it answered 64 and the check failed. |
| NURING-24 | Low | `runtime/runtime-net.c` (`nr_read`) | A slot's receive error is answered by every `netRead` once its queued bytes are read, `len` 0 included, where a descriptor's `recv` answers `ECONNRESET` once and then 0. Found in S2's fourth review. | **Decided.** The error stays the slot's answer: it is what `nr_failed` keeps for the poll loop's error bit, the lingering close and `netWrite` (NURING-23), and answering 0 after it would tell a second reader the peer ended cleanly. A program that stops at the first negative answer, as the readiness contract asks, sees the same on either. Documented in `docs/LANGUAGE.md` and the guide. |
| NURING-25 | Low | `runtime/runtime-net.c` (`nr_ctl`) | A slot handle is in one poll loop at a time: `pollAdd` of a slot another loop watches answers -17, where epoll lets one descriptor be watched by several loops. Found in S2's fourth review. | **Decided.** A slot's readiness lives in one registration, and a server watches each connection in one loop; the second loop's add is refused, not half kept. Documented in `runtime/nish.d.ts` (`pollAdd`, `NET_LISTEN_RING`), `docs/LANGUAGE.md` and the guide. |
| NURING-26 | Low | `runtime/runtime-net.c` (`nr_open`) | `netRingState()` went to 1 as soon as the probe passed, before the first set had opened, so a first set whose open then failed for want of a descriptor left rings decided with none open: every later ring listener tried rings again and none fell back for the life of the process. Found in S2's fifth review. | **Fixed before landing**: the state goes to 1 only once a set opens, and a set-open failure at state 0 that is a refusal latches that refusal's own errno (-1, -38, -22 or -95); any other leaves it 0. Before: `transient.ts`'s second step failed with "the listen answered 30 and netRingState() 1". After: "net_ring: a probe or first set that fails for want of a descriptor is not kept, the next ring listen opens rings, and a later set that fails for one falls back". |
| NURING-27 | Low | `runtime/runtime-uring.c` (`ur_arm`, `ur_complete`, `nish_uring_hold`), `runtime/runtime-net.c` (`nr_dispatch`) | A slot whose receive a reset ended was armed again when a hold let it go, and its next receive's completion reported a second hangup, `res` 0, over the first: the slot's `-104` became an end of stream, and a program that read on saw a reset peer close cleanly. Found in S2's fifth review. | **Fixed before landing**: the terminal hangup marks the slot `ST_HUP`, which only an accept into the slot clears, and `ur_arm` arms no slot that carries it. In `nr_dispatch` the first hangup's `res` is kept and data after a hangup is dropped; those two guards cover a kernel hangup after a local -105 or -12, which no test can force, and are not tested apart. Before: with both reverted, "uring: runtime-uring.c hupheld" failed with "after the hangup and a hold let go, an event of kind 3 res 0". After: "uring: runtime-uring.c hupheld: a slot whose recv a reset ended, held and let go, arms nothing and reports no second hangup (NURING-27)". The link-level program first written for it never failed with the fix reverted, since on 6.18.44 the hold's cancel always reaches the kernel before the reset's completion, and was dropped. |
| NURING-28 | Medium | `runtime/runtime-uring.c` (`ur_transient_accept`, `ur_complete`), `runtime/runtime-net.c` (`nr_dispatch`, `nr_accept`) | An accept completion with an error other than `EAGAIN`, `EINTR`, `ECONNABORTED` or `EPROTO` stops the set accepting for good: `tcpAccept` on that listener answers the errno from then on, where a descriptor listener's `accept` answers each error once and a later call may succeed. That set includes `-ENOMEM` and `-ENOBUFS`, which are transient memory pressure: a resubmit would succeed once memory frees, and a descriptor listener recovers from them. A remote peer that drives the host into memory pressure, for instance with many connections each holding unread receive bytes (NURING-13), can so stop the listener, which the threat model's "stop it accepting" names. Found in S2's fifth review; its first reason, that these errors mean the set is broken, was found false in the sixth. | **Fixed before landing.** `ur_pressure_accept` takes `-ENOMEM` and `-ENOBUFS` as memory pressure: the set reports a `NISH_URING_ACCEPT_PAUSED` event once, submits no accept until a back-off of 10 ms, doubling to 640 ms while the pressure recurs and reset by the next accept that succeeds, has passed, and `nish_uring_sleep_ms` wakes its caller when it ends. Accepts already in flight stay with the kernel. `tcpAccept` answers the errno once, as a descriptor's `accept` does, then `-11` while paused (`nish_uring_full` is 0), then connections again. `EBADF`, `EINVAL` and `ENFILE` past the registered table do mean the listener or the set is broken and stay terminal. Before/after: `uring: runtime-uring.c nomem` turns two accept completions into `-ENOMEM`; before, the first came as `ACCEPT_FAILED` and the set stopped (`client 1's -ENOMEM came as kind 5 res -12, not a pause with -12`); after, each pauses once, the second with twice the first's back-off, a paused set does not ask for a wait at once, and the next client is accepted. The net side's once-only answer has no test of its own: a program cannot make the kernel answer `-ENOMEM`. |
| NURING-29 | Low | `runtime/runtime-net.c` (`nr_encode`, `nr_decode`) | A slot handle carries its slot's generation in the bits the ring and slot indices leave, G = 2^(B−S) values for a ring of 2^B handles and a slot field of S bits (NURING-54), never fewer than 64. A stale handle answers `-EBADF` only until its slot has been reused G times; after that its generation matches again and it reaches the newer connection on that slot. Found in S2's sixth review. | **Decided.** A descriptor number is reused at the very next open, so a slot handle is already stricter than the descriptor a fallback listener hands out, and a program that uses a closed handle is in error either way. Widening the handle past 32 bits would change `tcpAccept`'s result type. The "Stale handles" checks below cover reuse within one generation. |
| NURING-30 | Low | `runtime/runtime-uring.c` (`ur_make_ring`) | A restricted ring is made with `R_DISABLED`, `COOP_TASKRUN`, `TASKRUN_FLAG`, `SUBMIT_ALL` and `CQSIZE`, without `SINGLE_ISSUER` or `DEFER_TASKRUN`: `--sandbox` makes it on the main thread before any other runs, and a listener may take it on another, which `SINGLE_ISSUER` would refuse. So the kernel no longer enforces one submitting thread (the design's D3); the layer alone holds it, by the set's owning thread. A completion's task work runs on the submitting thread at its next transition, as `COOP_TASKRUN` sends it there, not only inside `io_uring_enter`; behaviour 4's cap of 20 completions an enter, which is `DEFER_TASKRUN`'s, does not apply; and a wait can still answer `-EINTR`, which the layer retries. | **Decided.** The alternatives make the ring on the thread that will use it, which needs `io_uring_setup` after the filter, the call S3 exists to kill, or tie `--sandbox` to one listening thread. Every property below holds on a restricted ring: "sandbox: a sandboxed NET_LISTEN_RING listener serves a loopback connection through a premade ring" runs the layer's accept, receive, send and close on one, and the `destroy` note's premise is restated for it there. |
| NURING-31 | Low | `runtime/runtime-uring.c` (`nish_uring_premake`, `ur_add_ring`), `runtime/runtime-net.c` (`nish_net_ring_premake`, `nr_open`) | A sandboxed process holds a fixed capacity: `nish.netRings` rings (default 1, at most 64) of the soft `RLIMIT_NOFILE` slots read at preinit, before `nish_net_raise_nofile` raises it, capped at 16,384. A set that fills them stops growing and `tcpAccept` answers -23, as NURING-6's full set does; a ring a closed listener held is freed, not given back; and a ring listener opened once the pool is spent falls back to descriptors. A peer can fill the capacity as it can fill any set's. | **Decided** (the design's D2): the program names its capacity in `package.json`, and NL3058 refuses a count outside 1 to 64. Giving a ring back would need its registered table and buffer ring cleared under restrictions that refuse `io_uring_register` after enabling. Tests: "net_ring: under --sandbox a full set of premade rings answers -23 and makes no ring past them", and "sandbox: `nish.netRings` 3 premakes 3 rings". |
| NURING-32 | Low | `runtime/runtime-sandbox.c` (`nish_sandbox`), `runtime/runtime-uring.c` (`nish_uring_premake`) | The rings are made in `.preinit_array`, before `main`, and their memory (each ring's SQ and CQ, its file table and 1,024 buffers of 2,048 bytes) is held for the life of the process, used or not. A failure there prints nothing and does not stop the program: it leaves the pool at that step's errno. | **Decided.** A sandboxed program that cannot have rings runs on descriptors, which is §5.4's fallback for every ring listener, and `netRingState()` answers the errno, so the cause is visible without a message on every start. Test: "sandbox: on a kernel that refuses DEFER_TASKRUN no ring is premade and the probe answers EINVAL (NURING-33)" reads the answer of a premake that failed. |
| NURING-33 | Medium | `runtime/runtime-uring.c` (`nish_uring_premake`) | A premade ring is made by `ur_make_ring` without `SINGLE_ISSUER` and `DEFER_TASKRUN` (NURING-30), and `nish_uring_probe` answers the pool's count under `--sandbox` without calling `ur_probe_once`. So nothing held a sandboxed process to the probe's floor: a 5.19 or 6.0 kernel, which has `R_DISABLED`, `SUBMIT_ALL`, `COOP_TASKRUN`, sparse `FILES2` and `PBUF_RING` but not `DEFER_TASKRUN`, made restricted rings and served on them, and reached CVE-2023-0469 (fixed in 6.1, in `ACCEPT` and `CLOSE` on direct descriptors), which "The kernel's record" puts below the floor. Found in S3's review. | **Fixed before landing**: `nish_uring_premake` runs `ur_probe_once` before it makes a ring, and a probe that fails leaves the pool at its errno, so a sandboxed process takes the same kernels an unsandboxed one does. Before: with the probe call removed, a build whose `UR_SYS_SETUP` refuses `DEFER_TASKRUN` as 6.0 does premade its ring ("ring-count: 1"). After: "sandbox: on a kernel that refuses DEFER_TASKRUN no ring is premade and the probe answers EINVAL (NURING-33)". |
| NURING-34 | Medium | `runtime/runtime-uring.c` (`ur_add_ring`) | A set takes a premade ring by `__atomic_fetch_add` on the pool's `next`, and answered `-ENOSPC` once that passed the count, but still counted. `ur_top_up` asks for a ring each time a full set's accepting ring has no room, which a peer holding every slot makes happen on every wait and completion, so the counter grew without bound: past 2^31 asks it overflowed, a signed overflow, and a negative `next` indexed `rings[]` before its start and handed the set a pointer from outside the pool. Found in S3's review. | **Decided, untested.** `ur_add_ring` reads `next` first and answers `-ENOSPC` without counting once the pool is spent, so `next` passes the count by at most the threads that raced to it. No test makes 2^31 asks, and "net_ring: under --sandbox a full set of premade rings answers -23 and makes no ring past them", which pins the spent pool's answer, passes on the code before the guard too: the guard is read, not tested. A hook that set the counter near `INT32_MAX` would test it, at the cost of a test-only entry point in the runtime. |
| NURING-35 | High | `runtime/runtime-sandbox.c` (`nish_sb_seccomp`) | Under `--sandbox` with `net` and without `process.spawn`, the filter let `io_uring_enter` through on any descriptor, so the restrictions that hold the premade rings to six operations held only those rings. A ring made by an unconfined process, with no restriction, so every operation (`OPENAT`, `CONNECT`, `SENDMSG`, which seccomp's rows for the matching system calls never see; Landlock's rules still apply), entered the sandboxed process by inheritance across `exec`, since Linux 6.7 refuses to pass an io_uring descriptor over `SCM_RIGHTS`, and `io_uring_enter` drove it. A program granted `net` and withheld `process.spawn` with no ring listener got `io_uring_enter` as well, with no ring to use it on. Found in S3's review. | **Fixed before landing**: `nish_uring_premake` writes each ring's descriptor back, and the filter compares `io_uring_enter`'s first argument, the low word of `args[0]` (the kernel's `unsigned int fd`), with each and kills on any other; with no ring made, `io_uring_enter` kills like the other two calls. Before: with the filter letting `io_uring_enter` through by number alone, "sandbox: a ring a parent made unconfined and passed across exec cannot be entered: SIGSYS" answered `foreign-enter: ok` in both modes, and the two "io_uring_enter from ffi with net … dies of SIGSYS" checks answered `Bad file descriptor` from the kernel. After: all three die of SIGSYS, and the control, "sandbox: without --sandbox a ring inherited across exec is entered", shows the fixture enters the ring when no filter stands in the way. |
| NURING-36 | Medium | `runtime/runtime-sandbox.c` (`nish_sb_seccomp`, `nish_sb_fd_row`), `runtime/runtime-uring.c` (`ur_free_ring`, `ur_make_keeper`, `nish_uring_premake`) | The filter matches `io_uring_enter`'s descriptor number, not the file behind it. Code in the process that holds a foreign ring, inherited across `exec` as NURING-35 describes, can `dup2` or `dup3` it onto a premade ring's number, which closes the premade ring's descriptor and puts the foreign one there, or onto a number a closed ring listener freed, since `ur_free_ring` closes its ring's descriptor and the number stays on the filter's list. Plain `dup` and `fcntl(F_DUPFD)` reach the same freed number without naming it: each takes the lowest free descriptor, so closing a premade ring's descriptor, or a ring listener's, and duplicating the foreign ring puts it at that number. `io_uring_enter` on that number then drives an unrestricted ring. Found in S3's review, while fixing NURING-35; recorded open there, and closed by issue #1690's follow-up. | **Fixed** (2026-11-17). The filter cannot see the file behind a number, so it keeps each number on its ring. `nish_uring_premake` makes one ring more, the keeper, with `R_DISABLED`, restricted to `NOP`, then enabled, and never mapped or entered: the filter's `io_uring_enter` row does not list it. In the ring block (`net` without `process.spawn`, rings made), `close` with a ring's or the keeper's number as `args[0]` kills, as do `dup2` and `dup3` with one as `args[1]`, the number they replace; `dup3` whose source is the keeper is let through, and `ur_free_ring` drops a pooled ring with `dup3(keeper, fd, O_CLOEXEC)`, which replaces the ring with the keeper in one step, so a freed number still names a ring that takes only `NOP`. `close_range` answers `ENOSYS`, as a kernel before 5.9 does, so a range close cannot pass a ring's number by the `close` row. `dup`, `fcntl(F_DUPFD)`, `recvmsg` with `SCM_RIGHTS` and `pidfd_getfd` (killed in any case) take a free number, which a ring's never is, and `execve` and `execveat` are killed without `process.spawn`. `IORING_OP_CLOSE`, which the restriction allows, is refused by the kernel on an io_uring file (`io_uring/openclose.c`, `io_close`, EBADF). Descriptor-handling programs keep `dup2`, `dup3`, `close` and `F_DUPFD` on every other number. Before: with the rows removed and `ur_free_ring` closing its descriptor, each swap check answered, in both modes, `<op>: the foreign ring is at ring 0's number` and entered it (`dup3-ring: ok`, `dup2-ring: ok`, `close-dup: ok`), the freed-ring check answered `freed-dup: the duplicate took ring 0's number; the number holds the foreign ring` then `freed-dup: ok`, and `close_range` answered `ok`. After: "sandbox: dup3 of an inherited ring onto premade ring 0's number dies of SIGSYS (NURING-36, strict)", its `dup2` (x86-64) and `close` + `F_DUPFD` siblings, "sandbox: a ring a closed listener freed keeps its number on the keeper, and a duplicate takes another (NURING-36, strict)", "sandbox: close_range over a premade ring's number answers ENOSYS", "sandbox: io_uring_enter on the keeper's number dies of SIGSYS", and "sandbox: IORING_OP_CLOSE of a premade ring's own number answers EBADF" with the keeper's beside it, each in best-effort too. Controls: "sandbox: IORING_OP_CLOSE of a pipe's descriptor closes it (the control)" and "sandbox: dup2, dup3, close and F_DUPFD on descriptors that are no ring work (the control)". Costs: the keeper is one more descriptor and one small ring for the life of the process (`ring-count` reads 2 for one ring), and a program that calls `close_range` itself or closes every descriptor by number under a ring listener sees `ENOSYS` or dies; Nish's runtime does neither. The rings are made by `io_uring_setup`, which takes the lowest free number, and nothing reserves 0, 1 and 2 first, so a process started with one of them closed can have a premade ring or the keeper there, and a later `close`, `dup2` or `dup3` on that number, a redirection or a `netClose(n)` on a stale number (`nish_net_close` falls through to `close`), dies of SIGSYS. `ur_free_ring` tries its `dup3` again on `EINTR` and `EBUSY`; any other failure leaves the freed ring at its number, still restricted, with its kernel memory held for the life of the process. |
| NURING-37 | Low | `runtime/runtime-net.c` (`nr_open`), `runtime/runtime-uring.c` (`nish_uring_premake`) | Under `--sandbox` the first ring listener's failure is latched whatever it is: `nr_open` latches any failure when `pooled` is set, so a transient first-open failure, `epoll_create1` answering `-EMFILE` or `calloc` `-ENOMEM`, taken before any ring was used, leaves every later listener on descriptors for good, and `nish_uring_premake` latches a transient probe errno at start the same way. That is the reverse of NURING-20's rule, under which any failure but a refusal leaves the state at 0. A count of 0, a sandbox that made no ring because `main` cannot reach `NET_LISTEN_RING` or `net` was withheld, answers `-EPERM`, the same as a kernel whose seccomp refuses `io_uring_setup`. Found in S3's review. | **Decided.** Under the filter no ring can be made later, so a pool that failed has nothing to retry with: asking again could only repeat the answer. The premake runs once, in `.preinit_array`, before the program can have filled its descriptor table or its memory, so the transient answers it can meet are the host's, not the program's. `-EPERM` for a count of 0 is the documented "rings not permitted" answer, which is what the sandbox means there; `netRingState()` callers that need the cause read `--sandbox`'s grants. |
| NURING-38 | Low | `runtime/runtime-net.c` (`nr_read`, `nr_dispatch`'s receive) | A slot's receive queue was allocated at 4,096 bytes on its first receive and kept until the program closed the connection (`nr_close` frees it, so a reused slot starts with none). Every keep-alive connection that had sent one request and was waiting for the next held a queue with nothing in it: 4 KiB and malloc's overhead each, a total a peer sets by opening and idling connections, bounded only by the slots (16,384 a ring) times the largest queue each had grown to while it was open, up to `NR_RECV_MAX`. At 96,000 connections under the handler it was most of a ring process's 518 MB PSS against 129 MB for five epoll processes (WP63 S4). | **Fixed after landing**: `nr_read` frees a queue it drains (`roff == rlen`) and zeroes `rbuf`, `rcap`, `roff` and `rlen`, so `roff == rlen` holds only at 0 and the receive's own reset of a drained queue is gone; a first queue is 1,024 bytes (`NR_RECV_FIRST`), doubled as it fills, inside glibc's thread cache. #2998 lowered `NR_RECV_FIRST` to 128 bytes, which a typical small request fits, so a backlog queued across hundreds of thousands of connections holds an eighth of the heap it did; a larger request takes up to three more doublings to reach the old 1,024. #3015 raised it to 256 bytes, so a request a little over 128 bytes (a GET with a few headers, a small POST) takes no doubling; a backlog holds a quarter of the heap the 1,024-byte queue did. A read after the free finds nothing queued (`have` is 0) and answers -11, the hang-up or the write error without touching the buffer; a close or a listener's close after it calls `free(NULL)`; the next receive `realloc`s from NULL; the queue is compacted only when `roff` is past 0, which a freed queue's is not. The hold at `NR_AREA` and the `NR_RECV_MAX` backstop are unchanged, so a slot whose program does not read still grows as NURING-9 bounds it. The cost is an allocation and a free per drained read. Before: "idle: 4894 bytes per connection". After: "net_ring: an idle keep-alive slot holds no receive queue: under 1,536 bytes a connection at 3,000 (NURING-38)", about 800 bytes a connection on 6.18.44, all of it the ring's provided buffers and the slots' table. |
| NURING-39 | Medium | `runtime/runtime-uring.c` (`ur_restrict`, `ur_ops_ok`, `ur_send_head`, `ur_complete`, `nish_uring_shutdown`, `nish_uring_close`), `runtime/runtime-net.c` (`nr_shutdown`, `nish_net_shutdown`, `nish_net_mss`) | A slot had no half-close: `netShutdown` on a slot answered -9, so `Http1Server`'s lingering close, which shuts its writing side and drains the client's bytes before it closes, closed at once on a ring listener, and a client still sending got a reset in place of the refusal it had been sent. A slot path needs `IORING_OP_SHUTDOWN`, which the premade rings' restriction left out. Found while closing that gap, the kernel's handling of the new operation: `io_shutdown_prep` sets `REQ_F_FORCE_ASYNC`, so the request runs on an io-wq worker, which looks the fixed file up only when it runs (`io_wq_submit_work`, `io_assign_file`), and the close's `ASYNC_CANCEL` by `CANCEL_FD` compares the request's file, so it cannot match a shutdown that has none yet (`io_cancel_req_match`, Linux 6.18). A close with a shutdown in flight freed the slot to the accepting job, and a new connection accepted into it before the worker ran would have had its writing side shut. `SEND`, issued inline, resolves its file at submit and has no such window. | **Decided**: the restriction takes `SHUTDOWN` as a seventh operation, and the probe requires it (Linux 5.11, below the 6.1 floor). The restriction does not confine it to the table: its flags entry (`SQE_FLAGS_ALLOWED`) allows `FIXED_FILE` and requires nothing, and no `SQE_FLAGS_REQUIRED` entry is registered, so an SQE written into the ring by other means could name an ordinary descriptor, as it already could for `SEND`. What confines it is the layer: `nish_uring_shutdown` always sets `FIXED_FILE` and names only a slot of the ring's own registered table, a socket the program may already `CLOSE` through the same table; `how` past 2 answers -22 before anything is queued. The shutdown is queued on the slot's send list as a record of length 0, so the peer reads every byte written before it and then the end of the stream; `SHUT_WR` and `SHUT_RDWR` make a later `netWrite` answer -32, and `SHUT_RD` and `SHUT_RDWR` make `netRead` answer what is queued and then 0. The completion's result is not reported: a shutdown the kernel refuses, as on a peer already gone (`-ENOTCONN`), changes nothing a later read does not say, so a refused shutdown is silent. A stale handle answers -9 (`nr_decode`), and a record whose slot's generation has moved on is freed, not submitted. For the late file, **fixed before landing**: `nish_uring_close` answers `-EAGAIN` while any shutdown is at the head of the slot's queue, which `nr_close` already takes as a lingering close and retries each pump, so the slot is freed only after the worker has run. `netMss` on a slot answers -1, documented: io_uring's socket command reads only `SOL_SOCKET` options, so `TCP_MAXSEG` has no route through the ring; `Http1Server.accept` keeps an MSS only above 0, so a slot gets the compressor's own. The seccomp filter needs no row: it matches `io_uring_enter`'s descriptor number, which does not change, and the shutdown runs in the kernel's worker, not through the `shutdown` system call. Before: on the base runtime, `Http1Server`'s refusal on a ring listener reached the client as `ECONNRESET` after 103 bytes in 12 runs of 12, the client writing on after the end of the stream so that a server which closed rather than lingered answers with a reset whatever the timing; with `SHUTDOWN` left out of `ur_restrict`, the sandboxed client read no end of the stream within its 100 sends; with the close's guard removed, `uring: runtime-uring.c shutclose` answered "a close with the shutdown in flight was not refused". After: "net_ring: Http1Server's lingering close on a ring listener sends the whole refusal and then the end of the stream while the client still sends, not a reset (NURING-39)" and its `--sandbox` twin, the same program's checks that `netShutdown` with `how` 3 answers -22 and `netWrite` after the write side is shut answers -32, the `shutclose` mode, whose second client, accepted into the freed slot, reads no end of the stream, and "sandbox: a premade ring takes SHUTDOWN past its restriction". |
| NURING-40 | Medium | `runtime/runtime-uring.c` (`ur_mark`, `ur_send_marked`, `nish_uring_send`, `nish_uring_close`) | A slot's SEND is no longer written when `nish_uring_send` queues it: the slot is marked, and the ring writes the head's SEND, from its whole unsent length, at its next submit, so writes queued in between (a response's head and body, `netWrite2`'s two halves) join one record. Every record is a pool buffer of `UR_CHUNK_DATA` bytes. The append takes bytes into the slot's last record only while that record is not in the kernel (`in_flight`) and is not a shutdown, so no byte is written into memory the kernel is reading and bytes never pass a shutdown queued before them. It fills that record's room, first moving its unsent bytes to the front when the write does not fit; the rest goes into pool buffers chained behind it, each filled to at most `UR_CHUNK_DATA`, all of them taken before any byte is copied, so a write that cannot get them queues nothing and answers `-ENOMEM` (NURING-51). Each chained buffer is its own SEND. Found while building it: `nish_uring_close` cancels and closes the slot in the same submission and frees every record not in the kernel, so a slot closed right after a send, before the ring submitted, lost the deferred head that the S1 layer had already written. | **Fixed before landing**: `nish_uring_close` writes the slot's SEND first when its head is not in the kernel, asking room for three SQEs, so a close sends what the S1 layer sent before its cancel. Before: without that submit, "uring: runtime-uring.c bound" failed with "an echo never came back". After: the bound check passes; "uring: runtime-uring.c coalesce: a head+body response and three back-to-back writes each leave as one SEND (NURING-40)", which counts the ring's SENDs over 200 responses (2.00 a response before the send pool, 1.00 after), which a measured run repeats under load: `bench/handler-ring` counted 1.000 SENDs a response for `ring` and for its byte-identical copy at 18,000 connections and 30,000 requests a second, and 0.998 and 0.999 at 96,000, medians of 5 rounds whose two signals all fell inside loadgen's window, 2.43 to 2.53 and 4.94 to 5.05 seconds after it opened (`sends_rsp`, `docs/BENCHMARKS.md`, "SENDs per response under load"; a run, not a check); and "uring: runtime-uring.c inflight: writes behind a SEND in flight join one record and arrive in order across short sends (NURING-40)", which with the `in_flight` refusal removed from the append failed with "byte 3924720 arrived out of order"; and "uring: runtime-uring.c netwrite: netWrite2 through runtime-net.c's ring slots, and three back-to-back netWrites, each leave as one SEND (NURING-40)", which drives `nish_net_write2` itself over 200 responses and with a pump between its two halves failed with "a netWrite2 response took more than one SEND" (2.00 a response). With the shutdown refusal removed from the append, "uring: runtime-uring.c shutpool: 1,000 one-byte writes, each behind a repeated shutdown, hold at most five pool buffers (NURING-43)" failed with "the slot's queue did not drain"; with a chained buffer's copy not capped at `UR_CHUNK_DATA`, the `bigsend` mode (NURING-51) died of `SIGSEGV`. `NR_AREA` still bounds the queue: `nr_send` reads `nish_uring_queued`, which the append updates, and "net_ring: writes to a peer that does not read answer -11 within the kernel's buffers and the send area, and every byte arrives" passes. |
| NURING-41 | Low | `runtime/runtime-uring.c` (`ur_record`, `ur_release`, `ur_pool_cap`, the accept in `ur_service`, `nish_uring_close`, `ur_free_ring`) | Every send record is an 8 KiB pool buffer holding up to `UR_CHUNK_DATA` bytes (8,192 less the record's 48-byte header: 8,144), taken from its ring's free list or allocated; a write longer than one buffer's room takes as many as it fills (NURING-40, NURING-51), and a record is given back when the kernel has taken all of it, so a slot with nothing queued holds none. A free buffer is kept on the ring's list while it holds fewer than the ring's `pool_cap`: one buffer a live connection on the ring, never fewer than `UR_SENDPOOL_MIN`, 32, nor more than `UR_SENDPOOL_MAX`, 128. `ur_pool_cap` computes it from `live`, and the accept and `nish_uring_close`, the only two writes of `live`, each store it in `pool_cap` after they move `live`, so a release compares with one field. It is freed past that, and a close, which lowers the cap by at most one, frees what the list holds past the new cap. So a ring caches at most 1 MiB, and above 32 connections at most 8 KiB a live connection, freed with the ring. #2957 halved both the buffer (16 KiB) and the cap (1,024), from 16 MiB a ring, and #2998 lowered the cap from 512 (4 MiB) to 128; that bound is read from the code and untested (NURING-58). The cap was a fixed 32 (512 KiB) until the ring decode-fastpath stage (#2638), which tied it to the live connections so a ring answering many at once stops handing each response's buffer back to `malloc` and `free`. A buffer a slot holds is not cached and is bounded by the slot's queue (NURING-43): a peer that does not read pins its slot's buffers, at most `NR_AREA` of bytes in them. Each response that fills more buffers than a ring caches allocates the rest: a 64 KiB response with its head fills 9, so a ring of 32 or fewer connections with 4 or more in flight at once (36 buffers) allocates past the 32 it keeps, and frees them when they return. The list holds only buffers that were held at once before, so its mapped size is at most an earlier peak; what it costs over the fixed 32 is those buffers' resident pages, which `malloc` could otherwise hand to other allocations. That is read from the code and not measured: the PSS runs below are at the fixed 32. | **Decided.** The cap trades memory for allocations; what it may cost is the open NURING-58. It buys no allocation on a steady connection whose responses in flight fit the cache. "uring: runtime-uring.c pool: a burst leaves no buffer on an idle slot and one cached a live connection, 64, and steady responses allocate none (NURING-41)" reads the counters: 64 held in the burst, then 0 held and 64 cached, and no new buffer over the steady responses. It passes with `ur_release`'s cap test replaced by `if (1)`: every buffer it frees comes back while its connection is live, below the cap. "uring: four sends the kernel still holds at close complete afterwards and are freed past the cap, leaving the free list at its floor of 32, not 36" is the check that fails then ("the late completions leave 36 cached, not the floor of 32"): four clients that never read hold a SEND each in the kernel at close, the closes return the queued buffers to a list at its floor, and the four cancelled SENDs come back through `ur_complete` to `ur_release` afterwards. "uring: a ring's send-record free list keeps one record a live connection within 32 to 128: 100 after a burst on 100 connections, 40 once 60 close, 32 once 30 more close" fails with either clamp of `ur_pool_cap` removed ("ur_pool_cap at 0 live answers 0, not 32", "ur_pool_cap at 5000 live answers 5000, not 128"), with `ur_release` capped at a fixed 32 ("after a burst on 100 live connections: 0 held, 32 cached, not 0 and 100"), and with the close's trim removed ("closing 60 of 100 leaves 100 cached, not 40"). The list takes no lock, for the reason a ring's submission queue takes none: the layer holds a set to its owning thread (NURING-30), and the list is a field of one ring, read and written only by `ur_record`, `ur_release` and `nish_uring_close`, which also push that ring's submissions. That rule is the layer's, not a lock's: `nr_sets` is process state with no lock, and no check runs two threads on one set. A Nish server is one thread, and `nish/net/prefork` runs one copy per core, each in its own process with its own sets. |
| NURING-42 | Low | `runtime/runtime-uring.c` (`ur_release`, `ur_complete`, `ur_drop_sends`) | A pooled buffer reused while the kernel still read it would put one connection's bytes in another's SEND. A record goes back to the pool only through `ur_release`, which `ur_unlink_all` calls when the record leaves the set's list: on the completion that takes its last byte, on a failed send's completion, or from `ur_drop_sends`, which skips a record in flight; a closed slot's in-flight record is freed by its own completion, as NURING-1 left it. | **Decided**: the pool adds no path that frees a record in the kernel. "uring: runtime-uring.c reset: a send the peer resets fails once as SEND_FAILED, and its record is freed once" runs the failed send's path on a pooled record; no check reuses a buffer while a SEND in flight still names it, so the order is read, not tested, beyond that. |
| NURING-43 | Low | `runtime/runtime-uring.c` (`nish_uring_send`, `nish_uring_shutdown`), `runtime/runtime-net.c` (`nr_send`) | `NR_AREA` bounds a slot's unsent bytes, not its memory. A record holds its bytes until the kernel has taken all of them, so the head of a short send keeps the bytes already sent, and an append never passes a shutdown, so the last record before each shutdown in the queue can be a pool buffer with room left. Found in review: `nish_uring_shutdown` queued a record for every call, so a program alternating a one-byte write with a repeated `netShutdown` of the same side held a 16 KiB pool buffer for each byte, past any bound `NR_AREA` gives. | **Fixed before landing**: the slot's state keeps the sides a shutdown has queued (`ST_SHUT`), and a shutdown of a side already queued answers 0 and queues nothing, so a slot holds at most two shutdowns and the bytes between them at most three partly filled buffers. Before: "1000 pool buffers held", failing with "writes between repeated shutdowns each held a pool buffer"; after: "uring: runtime-uring.c shutpool: 1,000 one-byte writes, each behind a repeated shutdown, hold at most five pool buffers (NURING-43)" reads 5 held, the three byte records and, since NURING-51, the two shutdowns' own pool buffers, and the peer still reads every byte and then the end of the stream. What bounds the rest of a slot's memory is NURING-44, open. |
| NURING-44 | Low | `runtime/runtime-uring.c` (`nish_uring_send`, `ur_record`), `runtime/runtime-net.c` (`nr_send`) | Split from NURING-43: a slot's memory past its unsent bytes is bounded only by reading the code. Since NURING-51 every record is a pool buffer, 8 KiB since #2957, carrying up to 8,144 bytes, and a write fills the slot's last buffer before it chains new ones, so every buffer is full but the head (which keeps the bytes already sent until the kernel has taken the rest), one the kernel holds that a later write could not join, and the last before each of the at most two shutdowns and at the queue's end. With at most `NR_AREA` (256 KiB) unsent, that is at most 32 full buffers, five partly filled and the two shutdowns': 39 buffers, 312 KiB (23 buffers, 368 KiB, at 16 KiB before #2957). | **Open, untested.** No check measures a slot's memory under a peer that reads slowly; "net_ring: writes to a peer that does not read answer -11 within the kernel's buffers and the send area, and every byte arrives" bounds the bytes, not the buffers. The head's sent bytes are now at most one buffer, not up to `NR_AREA` as with the exact records before NURING-51. |
| NURING-45 | Low | `runtime/runtime-uring.c` (`nish_uring_wait_direct`, `nish_uring_poll_events`, `ur_complete`'s `UR_POLL`), `runtime/runtime-net.c` (`nr_direct`, `nr_poll_wait`) | A loop that holds only ring slots, and at most `signalFd()`, now sleeps in `io_uring_enter` on its ring with an `IORING_ENTER_EXT_ARG` timeout rather than in `epoll_wait` on the ring's eventfd, and watches `signalFd()` by a one-shot `IORING_OP_POLL_ADD` in that ring. That is a new operation in the ring, on a plain descriptor number, not a slot of the registered table, and a new path on which the NURING-8 bound and the signal's wake must still hold. | **Decided.** The poll goes only into an unrestricted ring: `nish_uring_wait_direct` answers `-EOPNOTSUPP` for a watched descriptor on a restricted (`--sandbox`) ring, and the loop sleeps on epoll as before, so the restriction's seven operations are not widened and the seccomp filter sees no new call; were the check gone, the kernel would refuse `POLL_ADD` there with `-EACCES`, which latches `poll_broken`. Only `nr_direct`'s loop watches anything, and only `nish_signal_fd_made()`, the signal pipe's read end, which the runtime never closes and which, once the program closes it with `netClose` or `fileClose`, no loop waits directly on again with it watched (NURING-48, NURING-49); the poll holds a reference to that file until it answers or the ring is destroyed, and a set watches one descriptor at a time (a second answers `-EOPNOTSUPP`). It is armed once and re-armed only after its events are taken, so at most one poll is in the kernel. Its completion carries `user_data` 6 (`UR_POLL`), which no slot's encoding can equal, since a slot's operation in the low byte is 1 to 5. A completion that fails other than by cancel stops the watch for good (`poll_broken`), and the loop falls back to epoll. The `EXT_ARG` argument and its timespec are on the stack for the one `io_uring_enter`, which copies them in. The sleep is `nish_uring_sleep_ms`'s, so NURING-8's bound holds: "uring: runtime-uring.c direct: …" requires an idle direct wait to sleep at least `UR_SLEEP_MAX_MS` less 1 ms and to fail only past 500 ms, to end early on its minimum and wait the bound out short of it, to answer a watched pipe by `POLL_ADD` and refuse a second descriptor, not to re-arm until the events are taken, and a ring without `EXT_ARG` (before 5.11) to be refused. That `pollWait` and `pollWaitBatch`'s first wait take this path, and never epoll, on a ring-only loop (the batch's second wait sleeps in `poll(2)` and enters no epoll set either) is "net_ring: pollWaitBatch on ring slots answers …, with every epoll wait refused", whose `noepoll.c` makes every epoll wait fail. Read, not tested: the restricted ring's refusal, the `poll_broken` latch, and the clamp of the minimum to the CQ's size; they are listed as untested under "What the batch wait adds" below. |
| NURING-46 | Low | `runtime/runtime-net.c` (`nr_batch`, `nish_poll_wait_batch`) | `pollWaitBatch`'s second wait, once the first event is in, waits on the one ring set for `minEvents` or `maxWaitMs` and reads no epoll set, so an ordinary descriptor in the same loop that becomes ready meanwhile is reported only by the next call. That call's first wait takes it at once, but a batch it leaves short waits its own window too, so a loop of batches reports it up to twice `maxWaitMs` after it came (NURING-66). A peer that sends nothing more holds every batch for its full `maxWaitMs`. | **Decided.** Both delays are bounded by the `maxWaitMs` the program chooses, the first by twice it (NURING-66: "net_ring: on a loop of ring slots, a UDP socket and signalFd(), a datagram and a SIGTERM reach a pollWaitBatch loop within twice maxWaitMs (NURING-46)"), and a batch is the program's choice to trade latency for fewer wakes; `pollWait` is unchanged. A loop with two live ring sets takes no second wait (`nr_batch` answers what the first wait took). The signal is not left to the bound on a direct loop: the second wait's ring enter watches `signalFd()` with a POLL_ADD and keeps `UR_SLEEP_MAX_MS` a step while it does (NURING-61), and a step that cannot enter sleeps in `poll(2)` on `signalFd()`; either ends the batch once it answers, and the next call reports it. "net_ring: a SIGTERM ends a pollWaitBatch for 256 events with a maxWaitMs of INT32_MAX in time, and its slices hand poll(2) no negative timeout" asks for 256 events with a `maxWaitMs` of 2,147,483,647, sends SIGTERM 300 ms in and requires the wait to end within 2,500 ms, with an interposed `poll` that exits 6 on any timeout below -1 (`tests/link/net_ring_batch/polltimeout.c`). `nr_batch` sums the slice in 64 bits: an `int` `maxWaitMs + 7` wrapped at that value to a slice of -268,435,455, which `poll(2)` takes as no bound, and the check exits 6 so (`poll(2) was handed a timeout of -268435455`). Where the loop does not wait directly, the signal waits as any other descriptor does, up to twice `maxWaitMs` (NURING-66): a loop that also holds other descriptors, and a `signalFd()` the program has closed (NURING-48, NURING-49). A listener grown past its first ring still watches the signal in the second wait, since `nr_direct` counts ring sets, not rings. The second wait reaps the ring only after each step, an enter that ends at the completions still missing or a slice of the window, so a window with a large `maxWaitMs` that its completions do not fill holds accepts and send completions for up to `maxWaitMs / 8` (625 ms at 5,000): "net_ring: a pollWaitBatch window that is never filled sleeps its maxWaitMs out in 6 to 8 slices" fails with one slice of `maxWaitMs`. `HttpHandler` caps `maxWaitMs` at 1,000, which bounds that at 125 ms: `tests/link/net_handler_batch_limits` opens a handler at 1,000 and is refused one at 1,001. |
| NURING-47 | Low | `runtime/runtime-net.c` (`nr_batch`) | `nr_batch` took its second wait whenever one ring set was live, whatever the loop held, so a batch on a loop of ordinary descriptors, while a ring listener lived in another loop or in none, answered its first event only after `maxWaitMs` of sleeping on a ring that could add nothing to it; `runtime/nish.d.ts` promises such a loop answers as `pollWait` does. | **Fixed before landing**: `nr_batch` answers what the first wait took unless the loop is one a virtual source has joined (`nr_loops`, or any once `nr_loops_spilled` is set). Before: "net_ring: pollWaitBatch on a loop no ring source joined answers as pollWait does, not at its maxWaitMs" failed, the `apart` mode answering its one datagram after 3,000 ms (`a wait for 8 on a loop with no ring source answered 1 after 3000 ms`). After: it passes, the datagram answered in under 1,500 ms. |
| NURING-48 | Low | `runtime/runtime-net.c` (`nr_direct`, `nish_net_close`) | After `netClose(signalFd())`, `nish_signal_fd_made()` still names the closed number and the ring's `POLL_ADD` stays armed on the old pipe, which it holds a reference to. A socket that took the number and joined the loop for reading was taken for the watch, and since the poll was armed on that number it was not re-armed: the loop slept on its ring and never reported the socket. | **Fixed before landing**: `nish_net_close` notes the close of the signal descriptor (`nish_signal_fd_closing`, which sets `nish_signal_closed` in `runtime-host.c`), and from then on `nr_direct` sends any loop with an ordinary descriptor to epoll; a loop of ring slots alone still waits directly. Before: "net_ring: a socket on a closed signalFd()'s number is reported, not taken for the ring's watch" failed, the `reuse` mode's `pollWait` answering 0 at its 2,000 ms timeout with a datagram due (`a wait on the reused number answered 0 after 2000 ms`). After: it passes, the datagram reported in under 1,000 ms. The fix as first written saw only `netClose`, so a close by `fileClose` still reached the bug (NURING-49). |
| NURING-49 | Low | `runtime/runtime-host.c` (`nish_signal_fd_made`, `nish_signal_fd_closing`), `runtime/runtime-os.c` (`nish_file_close`), `runtime/runtime-net.c` (`nish_net_close`, `nr_direct`) | NURING-48's fix noted only `netClose`. `fileClose(signalFd())` closed the pipe unseen, so a socket that took the number was taken for the watch exactly as before, and the record claimed no other route existed. | **Fixed before landing**: the close is recorded in `runtime-host.c` (`nish_signal_fd_closing`), which both `nish_net_close` and `nish_file_close` call before they close, and `nish_signal_fd_made` answers -1 from then on, so no loop watches the number again. An audit of the native runtime's 56 `close(` calls finds these two the only exported routes that close a number the program supplies; the rest close descriptors the runtime made (`nishshm_close` and `nish_uring_close` take a handle or a slot, not a number). Before: "net_ring: a socket on a signalFd() number fileClose freed is reported, not taken for the ring's watch" failed, the `reusefile` mode's `pollWait` answering 0 at its timeout with a datagram due (`a wait on the reused number answered 0 after 1999 ms`). After: it passes. |
| NURING-50 | Low | `runtime/runtime-uring.c` (`nish_uring_wait_direct`) | A reap of the set before the wait (any pump that drains its completions) could take the `signalFd()` poll's completion, leaving its events in `poll_revents` untaken. The next direct wait saw the poll armed-and-answered, did not re-arm it, and slept a whole enter (up to `UR_SLEEP_MAX_MS`) on a signal already in. | **Fixed before landing**: `nish_uring_wait_direct` answers 0 at once, without an enter, while a watched poll's events are untaken, and the loop reports them. Before: "uring: runtime-uring.c direct: a direct wait on the ring (IORING_ENTER_EXT_ARG) sleeps its bound idle, ends early on its minimum, waits the bound out short of it, ends at a bound of 300 microseconds, sleeps a caller's longer bound past UR_SLEEP_MAX_MS in one enter, answers a watched pipe by POLL_ADD, does not sleep while that answer is untaken, keeps UR_SLEEP_MAX_MS while it watches one, and a ring without EXT_ARG is refused it (NURING-45)" failed (`a direct wait entered the kernel to sleep with its poll already answered`) with the early answer removed. After: it passes. |
| NURING-51 | Low | `runtime/runtime-uring.c` (`nish_uring_send`, `nish_uring_shutdown`, `ur_record`) | A write that outgrew the slot's last pool buffer took one exact `malloc` of its whole length, and every shutdown a `calloc` of its own, so a server answering 64 KiB responses allocated and freed a record for each, and the pool (NURING-41) did nothing for them. | **Fixed**: a write fills the last buffer's room and goes on in pool buffers chained behind it, every one taken before any byte is copied, so a failed take queues nothing and answers `-ENOMEM`; a shutdown's record is a pool buffer. Each chained buffer is its own SEND: a head and a 64 KiB body leave as five, a head+body that fits one buffer still as one. Before: "64 KiB responses: sends per response 1.00, 100 records allocated after the warm-up", failing with "a steady 64 KiB response allocated a record after the warm-up", and with only the chain in place "a write and a shutdown: 1 held", failing with "a shutdown did not take its record from the pool". After: "uring: runtime-uring.c bigsend: steady 64 KiB responses leave as one SEND per chained pool buffer and allocate nothing after a warm-up, a shutdown's included (NURING-51)" reads "sends per response 5.00 (at least 5), 0 allocations after the warm-up, 0 held" and "a write and a shutdown: 2 held, 0 allocations". The Before figures came from the test's earlier hook, which counted only the records' own `malloc`. The test now defines `malloc`, `calloc` and `realloc` itself, forwarding to glibc's, and counts every call the process makes after the warm-up, so any allocation on the send path fails it: with a `free(malloc(32))` added to `nish_uring_send`, at `-O0` and `-O2`, it printed "200 allocations after the warm-up" and failed with "a steady 64 KiB response allocated after the warm-up". It also fails when a response takes fewer SENDs than the pool buffers it fills ("a 64 KiB response took fewer SENDs than the pool buffers it fills"). |
| NURING-52 | Medium | `runtime/runtime-uring.c` (`ur_register_pbuf`, `ur_probe_once`, `ur_make_ring`) | Ubuntu's 6.8.0-136 and later kernels, the kernel of Ubuntu 24.04, invert the check on `IORING_REGISTER_PBUF_RING`'s reserved words (Launchpad #2162843): all zeroes, which every correct kernel requires, is `-EINVAL`, and a nonzero `resv[0]` is taken. The probe read the refusal as a missing feature, so on those kernels every ring listener fell back to descriptors for the life of the process, silently: a server sized for ring slots past `RLIMIT_NOFILE` held only as many connections as it had descriptors. | **Fixed**: a registration refused with `-EINVAL` is made once more with `resv[0] = 1`, by the probe and by each ring, through one function; a correct kernel takes the first and never sees the second, and one that refuses both still falls back. Before: with the register hook answering as those kernels do, the probe answered `-EOPNOTSUPP`. After: "uring: runtime-uring.c fallback: … and a provided-buffer ring refused for zero reserved words (Ubuntu 6.8.0-136+) is retried with resv[0] set", which counts three refusals each retried once (the probe, the open's probe, the ring) and serves a client on the ring. |
| NURING-53 | Low | `runtime/runtime-net.c` (`nr_rbuf_take_sz`, `nr_rbuf_give`, `nr_close_listener`) | A ring set keeps up to 16,384 of the first-size receive queues its reads drain (`NR_RCACHE`, of `NR_RECV_FIRST` bytes, 256 since #3015; 4,096 before the ffi-call-overhead net call profile, whose 10,000-connection pass sent the queues past 4,096 to `malloc` and `free`), for the next receive to take rather than `malloc` one, and since #3015 up to 1,024 of the second size (`NR_RCACHE2`, of `NR_RECV_SECOND`, 512 bytes), the queue a first doubling makes: up to 4 MiB (and the cache's 128 KiB pointer array) and 512 KiB a listener stay allocated after a burst, until the listener closes. Queues of any other size are not kept, so a connection that grew its queue past 512 bytes frees it as before. No check fails with either cap removed: both bounds are read from the code, untested. | **Accepted**: the bound is fixed and of the order of the set's provided buffers (1,024 of 2,048 bytes, 2 MiB, a ring); the cache only ever holds queues that were live at once, so it keeps no more than the burst already allocated; and the kept queues are freed with the set. A queue is reused only after its read drained it and its slot's queue pointer was cleared, so no slot can read another's bytes; one taken is written by the receive before any read. |
| NURING-54 | Low | `runtime/runtime-net.c` (`nr_open`, `nr_slots`, `nr_encode`, `nr_decode`, `nish_tcp_listen_flags`), `runtime/runtime-uring.c` (`ur_has_work`, `nish_uring_wait`) | `NET_LISTEN_RING_WIDE` (flag 16, which needs 8) makes a set's rings hold up to 65,536 slots, `RLIMIT_NOFILE` the most io_uring lets one ring's table have, where a ring stopped at 16,384. A handle had 2^20 values a ring, and a slot's handles cycle through `2^20 / slots` generations, so a wider ring would have cycled through fewer than 64 and a closed handle could reach a later connection in its slot sooner. Each slot costs about 110 bytes a ring up front, so a wide ring is about 7 MB to a narrow one's 1.8 MB. | **Decided**: each set keeps its 2^26 handles but splits them into rings of 2^B, the least B of 20 or more that leaves 64 generations a slot: 64 rings of 2^20 up to 16,384 slots, as before, and 16 of 2^22 at 65,536, so a set still holds about 2^20 connections and a closed handle still answers -9 until its slot has been reused at least 64 times. The width is asked for, never the default, because of the memory; a sandboxed listener's premade rings stay narrow. "net_ring_calls" pins the bit (16), 24 and 31 listening and 16 without 8 and 32 refused; "net_ring: NET_LISTEN_RING_WIDE makes a ring as wide as the descriptor limit (20,000), where a ring without it stops at 16,384 (NURING-54)" serves 3,000 connections through a 2^21 split and reads the set's slots, 20,000 against 16,384. Measured on one vCPU at 250,000 connections: 3.5 points of CPU less, from fewer enters and eventfd reads. The ring field is a shift and the slot field a mask: S is the least width that holds `slots`, B the greater of 20 and S + 6, and G = 2^(B−S), so 1,000 slots take a 10-bit field and 1,024 generations, where a division by 1,000 gave 1,048; a slot value of `slots` to 2^S − 1 is refused as past the table, and a stale generation, a closed or lingering slot and a dead set are each refused on every decode. "uring: a ring of 1,000 slots lays its handles out by shift and mask: slot 999 round-trips, a slot field of 1,000 to 1,023 is refused, a stale generation is refused, a handle is refused once its slot is reused, closed or lingering or its set dies, and G is 1,024 (64 at 20,000 and 65,536 slots)" fails with any one of the five refusals (set dead, slot closed, lingering, generation, slot past `slots`) removed. A cache of the last decoded handle was tried and not shown to help: its two runs under `bench/http-server-ring/callgrind.sh` counted 43 and 61 runtime instructions a request more than the base run before each, from runs whose base spread from 924 to 1,000, and it was dropped (bench/README.md, "Ring runtime instructions per request"). A wait services a ring only when its CQ tail moved, the kernel flagged it or it holds queued submissions or marked sends (`ur_has_work`); "uring: 100 waits of timeout 0 on an idle set service no ring and leave its descriptor unreadable, and a byte a client sends is still taken by waits of timeout 0 alone" fails when the test services every ring. A wait of timeout 0 still reads the set's epoll: returning before it leaves the ring's eventfd readable, and a caller polling the descriptor would spin (the `move`, `listeners` and `pool` modes fail so). Since #3015 runtime-net.c's pump services its sets with `nish_uring_poll`, the same pass without that read, so the pump's rounds make no `epoll_wait` or `read`; the counts it leaves are read by `nr_poll_wait` before it sleeps in epoll, with `nish_uring_drain_efd` for each set, and it then asks `nish_uring_sleep_ms` again, because a signal that read took was raised with IORING_SQ_TASKRUN up and the bound must see it. "uring: runtime-uring.c idlesleep: a pollWait whose pump took bytes with nish_uring_poll, which reads no eventfd, and that then sleeps 300 ms idle in epoll, a pipe beside its slots, sleeps on little CPU and leaves nish_uring_fd unreadable after (NURING-54)" fails with the read removed. No check fails with the second `nish_uring_sleep_ms` removed: a wake the read takes between the pump and the sleep is a race no test provokes, and the 10 ms bound of NURING-8 caps what it costs, untested. That read is already rare on a ring server: under callgrind on `bench/http-server-ring` (64 connections, 22,000 less 2,000 requests) the server called `epoll_wait` 0.031 times a request (785 less 156 calls) and `read` 0.016 times (357 less 36), at 8 to 9 Ir a call, under 0.5 of the runtime's 908 Ir a request, because a busy set sleeps in `io_uring_enter` (`nish_uring_wait_direct`), not in its epoll. `nr_decode` makes no `ri >= NR_RINGS` test: the handle less the set's base is under 2^26 and B is at least 20, so the ring index is at most 63, which a `_Static_assert` on `NR_RINGS` pins at compile time. |
| NURING-55 | Low | `runtime/runtime-uring.c` (`nish_uring_wait_direct`, `nish_uring_wait`) | A set of several rings slept on its epoll set, each wake reading a ring's eventfd and entering it, because the direct wait, which sleeps inside a ring, cannot be woken by another ring's completions. Under load that was an `epoll_wait`, an eventfd read and an enter a ring a pass. | **Decided**: while its waits keep handing out events, a set of several rings sleeps in its first ring, for at most `UR_DIRECT_BUSY_MS` (1 ms), after handing the kernel every ring's queued submissions; the first sleep followed by no events answers -EOPNOTSUPP to the next call, and the caller sleeps on the set's descriptor, whose eventfds wake it for any ring, as before. A completion on another ring so waits at most 1 ms more, and only while the set is busy; idle, the set sleeps as long as it did. "uring: runtime-uring.c direct_rings: a set of several rings takes the direct wait only while busy, sleeps in its first ring for at most the busy bound, goes back to its descriptor once a sleep finds nothing, and still takes a byte that arrives on its second ring alone (NURING-55)" pins each step. Measured on one vCPU at 250,000 connections in 4 rings: CPU as with wide rings alone, and the 99th percentile from about 400 ms to 45 ms. |
| NURING-56 | Medium | `runtime/runtime-uring.c` (`nish_uring_close`) | A close cancelled its slot's requests with `ASYNC_CANCEL` by `CANCEL_FD \| CANCEL_FD_FIXED \| CANCEL_ALL`, and the kernel matches a cancel by descriptor by walking every request the ring holds (`io_cancel_req_match`, `__io_poll_cancel`, Linux 6.8): one armed multishot recv for each of up to 65,535 connections a wide ring holds. Each close cost that walk, so closes in a burst, as when a load test's clients leave together or a network drop takes many connections at once, were quadratic and stalled the loop: on one vCPU with 230,000 connections, 79% of the serving process's time in a 30 s ramp-down went to `io_cancel_req_match`, one pass took 1.9 s, and requests still being served waited up to 16 s. | **Fixed**: the close cancels each request the slot still has in the kernel by its own tag (`user_data`), which the kernel finds in its cancel hash, not by walking the ring: the recv by `ur_tag(UR_RECV, …)`, and only while `ST_ARMED` (a recv the peer's end, an error or `ENOBUFS` ended has nothing to cancel, which is most closes when clients leave), and the head send, which the close submits first if it was not (NURING-40), by its record's address, as a send's completion carries it. A slot has at most these two in the kernel: one send in flight (NURING-40), a shutdown makes the close answer `-EAGAIN` first (NURING-39), and the one poll a set arms is for `signalFd()`, not a slot (NURING-45). What the kernel does not find (a request that completed meanwhile) answers a cancel completion the layer ignores, as before. "uring: runtime-uring.c closesend" pins that the send is still cancelled: a client that does not read while 64 MiB is queued reaches the end of the stream after the close having read far less; with the send's cancel removed it reads on and the mode fails. Measured on the same box after: the ramp-down's 99th percentile 1.04 s, no pass over 25 ms. |
| NURING-57 | Medium | `runtime/runtime-net.c` (`nish_tcp_listen_flags`, flag 32), `runtime/runtime-uring.c` (`nish_uring_add_listener`, `ur_top_up`) | A ring listener accepted from one socket, whose accept queue the kernel caps at `net.core.somaxconn` (4,096 by default), with `ACCEPT_DEPTH` (32) accepts in flight. A burst of new connections faster than the loop's passes re-armed accepts filled that queue, and the kernel then dropped each handshake's last ACK: the client, which had its SYN-ACK, sent its request into a connection the server did not have yet, and waited out SYN-ACK and data retransmits, 1 to 3 s, inside its first request. On one vCPU with 250,000 connections ramped in over 60 s, 1,200 to 4,700 connections a run went that way. | **Decided**: `NET_LISTEN_RING_SPREAD` (flag 32, with flags 8 and 1) binds seven more `SO_REUSEPORT` sockets beside the listener and hands each to its set (`nish_uring_add_listener`, at most `UR_LISTENERS_MAX`, 8), which keeps 32 accepts in flight on each, each new one on the listener with the fewest, tagged with its index: eight queues, 32,768 connections before any is dropped, and 256 accepts in flight. Asked for, not the default: it costs seven descriptors, and with several listeners an accept left on a socket no client is reaching would otherwise hold a slot a waiting client needs. So a ring with no room for another accept hands the job on once any listener has nothing in flight, not only once the ring has nothing in flight; the accepts left behind stay inside that ring's free slots (behaviour 2) and complete into it, so with several listeners two rings can hold accepts at once. With one listener the rule is the old one. #2998 raised `ACCEPT_DEPTH` from 32 to 256 accepts in flight across a set's listeners, never fewer than 32 on each: one listener keeps 256 where it kept 32, and eight keep 256 between them as before. No check pins the depth. "uring: runtime-uring.c listeners" pins both: a set of rings of 16 slots whose first ring the open filled with the first listener's accepts gives the second listener accepts on a second ring and takes clients from each, and with the hand-off reduced to the old rule it fails with "a listener had no accept in flight"; with every accept on the first listener, a client of the second waits in the backlog and it fails. "net_ring: a NET_LISTEN_RING_SPREAD listener accepts from its eight listeners and serves 3,000 connections with fewer than 64 descriptors (NURING-57)" serves the echo through all eight under a limit of 1,024, three rings; before the hand-off rule it left 1 to 20 of the 3,000 unaccepted. Measured on the same box: 0 `ListenOverflows` a run, where one listener had 1,480 and 1,899. |
| NURING-58 | Low | `runtime/runtime-uring.c` (`ur_pool_cap`, `ur_release`, `nish_uring_close`) | NURING-41's send-record free list keeps at most `UR_SENDPOOL_MAX`, 128, pool buffers of 8 KiB a ring, so it caches at most 1 MiB a ring, and above 32 connections at most 8 KiB a live connection. That is read from the code: no check opens 128 connections on a ring or measures what its list maps. "uring: a ring's send-record free list keeps one record a live connection within 32 to 128: 100 after a burst on 100 connections, 40 once 60 close, 32 once 30 more close" pins the count `ur_pool_cap` answers, the upper clamp included, and fails with that clamp removed; it does not measure a size. | **Open, untested.** A check that holds 128 or more connections on one ring through a burst and reads the list's count and the process's mapped size would close it. |
| NURING-59 | Low | `runtime/runtime-uring.c` (`ur_record`, `ur_release`, the rings' `mlist`), `runtime/runtime-net.c` (the slot table) | The owner read a `ring` server's PSS rise from 55 to 75 MB at 90,000 connections on 0.46.0. The run at #2278's squash code (`1908baed4`) read 27.5 to 29.2 MB at its `SIGUSR1` `smaps` copy, taken warmup plus half the window after loadgen's launch, and 34.2 to 34.5 MB after the window, and did not reproduce the rise. The send pool lives in the malloc heap (6.0 MB median at that copy), so it explains at most about 6 MB of the 20 MB; the rest is unexplained ("The send pool's PSS at 90,000" under Notes). | **Open, untested.** No check measures a server's PSS; the figures are one bench run's. It stays open until a run reproduces the 0.46.0 figure or places the other 14 MB. |
| NURING-60 | Low | `runtime/runtime-net.c` (`nr_batch`) | `nr_batch` summed a slice as `(max_wait_ms + 7) / 8` in `int`, so a `maxWaitMs` within 7 of `INT32_MAX` overflowed, a signed overflow, and in practice wrapped to a slice of -268,435,455. `poll(2)` takes any negative timeout as no bound, so the window's first slice slept until an event, a signal or nothing: past `maxWaitMs` and with no bound at all. `pollWaitBatch` takes any positive `i32`, and `HttpHandler`'s cap of 1,000 kept its own callers off it. | **Fixed**: the sum and the end are taken in 64 bits, so a slice is at most ceil(`INT32_MAX` / 8) and `min(left, slice)` fits `poll(2)`'s `int`. Before: "net_ring: a SIGTERM ends a pollWaitBatch for 256 events with a maxWaitMs of INT32_MAX in time, and its slices hand poll(2) no negative timeout", which preloads `tests/link/net_ring_batch/polltimeout.c`, failed with exit 6 (`poll(2) was handed a timeout of -268435455`); the SIGTERM alone still ended that wait, so the check before it could not see the bug. After: it passes. |
| NURING-61 | Low | `runtime/runtime-uring.c` (`ur_catch_up`, `ur_unpark`, `ur_arm1`, `ur_free_bufs`, `ur_complete`, `nish_uring_close`) | A recv the kernel ends with -ENOBUFS (every provided buffer lent out) was parked, and the next wait re-armed every parked recv at once, each multishot. Past saturation, with more connections sending than the ring has buffers, the first re-armed recvs took the buffers back and each of the rest ended with -ENOBUFS again, a submission and a completion apiece, wait after wait. Peers that each send more than a buffer at once, an ordinary burst of uploads or a peer that wants to, so turned the ring's recovery into a storm of failed recvs. Measured on 6.18.44 with `bench/http-server-ring/run.sh`'s load at 4,096 connections each POSTing 192 KiB bodies to a ring of 1,024 buffers, offered 200,000 req/s: 5,835 to 14,748 -ENOBUFS completions a second over four 5 s windows. | **Fixed.** A parked slot goes on its ring's FIFO, a ring of one entry a slot that `ST_PARKED` keeps a slot on at most once. Each wait wakes the oldest, up to the ring's free buffers (`ur_free_bufs`: its buffer count less those that completions still in the CQ carry, and none while the CQ has overflowed), and leaves the rest on the FIFO in order. A wake is one recv flagged `MSG_DONTWAIT` (`ur_arm1`), which takes one buffer at most and answers at submit, with -EAGAIN and no buffer taken when the socket holds nothing; an -EAGAIN arms the multishot recv again. A multishot wake would take buffers for as long as its socket had bytes and run the ring dry. While a wait left a slot waiting for buffers, a recv that ends with bytes rejoins the back of the FIFO instead of going multishot, so the buffers go round the parked slots. A slot closed while on the FIFO keeps its mark and its place; the wait that reaches it drops it, or wakes the connection accepted into it since, once. A wake carries the multishot recv's tag (`ur_tag`, with the slot's generation), so a hold or a close cancels it the same way. `nish_uring_sleep_ms` answers 0 while a recv is parked: with the CQ empty and nothing lent every buffer is free, so the next wait wakes at least one (NURING-8). The ring stats count -ENOBUFS completions (`nobufs_rearms`), the FIFO's length now (`parked`), its longest (`parked_peak`) and the wakes (`parked_rearms`), and the `NISH_URING_STATS` line prints them as `nobufs`, `parked`, `parked_peak` and `parked_rearms`. "uring: runtime-uring.c parked: …" runs 32 clients against 4 buffers, each sending 8 KiB at once, twice, and requires every wait to wake at most 4, the FIFO's untaken entries to stay a suffix of it in order, the stats' `parked` to equal the FIFO's length, every client's bytes whole and in order, and a slot closed while parked to keep its mark and be woken once in its next connection. HEAD's layer has no FIFO or stats for the mode to read, so its before is mutants of the fix, each of which fails it: the budget unbounded ("one wait woke 32 parked recvs on a ring of 4 buffers"), the close dropping the mark ("a close took a parked slot off the FIFO's marks"), the FIFO taken newest first ("a wait left the parked FIFO out of order") and the wake multishot ("a wait took 1 off the parked FIFO but woke 4, the closed slot not among them"). After, on 6.18.44: "parked: peak 32 on the FIFO, 2104 woken, 65 -ENOBUFS, at most 4 woken by one wait". The same load after: 1,129 to 3,717 -ENOBUFS completions a second, from multishot recvs that meet an empty pool, which a wait cannot see coming; CPU per request (302 to 465 µs before, 314 to 402 after) and p99 (1.33 to 1.52 s before, 1.43 to 1.46 s after) did not move outside the runs' spread. Read, not tested: that the budget is the free count rather than the buffer count (the mode's bound is the buffer count), the overflow's zero, the re-park when the SQ has no room, that a sleep does not wait while a recv is parked, that a recv ending with bytes while others wait rejoins the back of the FIFO (the `parked` mode passes with it reverted to a multishot re-arm), and that a hold or a close cancels a woken recv through its tag. |
| NURING-62 | Low | `runtime/runtime-uring.c` (`nish_uring_reserve`, `ur_prefault`, the set's `nused`), `runtime/runtime-net.c` (`nr_reserve`, option 6 of `nish_net_set_option`) | A ring set made its rings as connections arrived, each with its SQ and CQ, a fixed-file table of one entry a slot, 2 MiB of provided receive buffers and its slot records, about 2.3 MiB at 1,024 slots: a server growing through a burst allocated and faulted in that memory at its busiest moment, and the next ring's accepts waited on it. | **Decided**: `NET_RING_RESERVE` (`netSetOption` id 6) on a ring listener makes the rings for `n` connections at once, `ceil(n / slots)`, and writes their pages: each ring's provided buffers, slot records, parked FIFO and send list with `MADV_POPULATE_WRITE`, and runtime-net.c's connection table for the ring a byte a page. It is asked for, not the default. Each property it states, and the check that fails without its guard: (1) the rings are made at once: "uring: runtime-uring.c reserve" answers 3 rings for 6 connections at 2 slots, and "uring: runtime-uring.c netreserve" 3 for 8,193 at 4,096; (2) their pages are resident: netreserve's `mincore` check of the buffers, slot records, parked FIFO and send list at 4,096 slots fails with any one of the four prefaults removed; (3) a kernel without `MADV_POPULATE_WRITE`, which answers `EINVAL`, is taken as done: reserve has the madvise answer `EINVAL` and fails with that fallback removed; (4) a connection table is made a ring and written, and a ring that has one is left: netreserve counts three callocs and fails with the touch removed, and found it missing each table's last page, as calloc's pointer is not page-aligned (fixed: the touch writes the last byte too); a second reserve of the same count counts none, and fails with the `continue` past a ring's table removed; (5) a table it cannot have answers -12 with the rings kept: netreserve refuses only the tables' calloc, after the reserve has made a third ring, and reads -12 with 3 rings, one refusal; it fails with that answer removed; (6) a prefault's other errno answers and keeps the rings made: reserve has madvise answer `ENOMEM` to a reserve of 4 connections, which makes a second ring first, and reads -12 with 2 rings; it fails when a failed prefault drops the rings; (7) under `--sandbox`, a count within `rings_max` past the premade pool answers -28 with the rings made so far kept: reserve gives a pool of one ring to a reserve wanting two more, and reads -28 with 3 rings, the pool's ring the third; it fails when a ring the reserve cannot have drops the rings it made, and when that answer is replaced by -12; (8) a ring it cannot have for want of descriptors answers -24 with the rings made before it kept: netreserve leaves two descriptors free, one ring's, to a reserve wanting two more rings, and reads -24 with 2; it fails when a ring the reserve cannot have drops the rings it made, and when that answer is replaced by -12; (9) a count past `rings_max` rings answers -28 with no ring made: reserve, and "net_ring: NET_RING_RESERVE makes a listener's rings before the first accept, and 3,000 connections make no ring past them (NURING-62)" (net_ring below), whose /proc/self/fd does not grow; both fail with the precheck removed; (10) the set fills rings in order and a wait visits only the `nused` rings in use: reserve's burst, and its direct wait, which fails when the wait counts `nrings`; net_ring serves 3,000 connections under a limit of 1,024 with no descriptor past the reserve's; (11) the answer order of `nish_net_set_option`: a descriptor at or above the slot handles' base is answered first, -95 for a live slot handle and -9 for a dead one, whatever the count; then a negative count, -22; then a descriptor that is not a ring listener, -95. net_ring reads -95 for a live slot handle asked for 16 and for -1, -9 once closed, -22 for a plain listener asked for -1 (runtime-net.c's own test; the ring listener's -22 is runtime-uring.c's too, which reserve pins as `-EINVAL`), and -95 for a plain listener and a closed descriptor. Eleven properties, each with its check. Read from the code and untested: the memory is held until the listener closes, as no path frees a reserved ring before `nish_uring_destroy`. |
| NURING-63 | Low | `runtime/runtime-uring.c` (`nish_uring_keep`, `nish_uring_give`, `ur_catch_up`), `runtime/runtime-net.c` (`nr_view_take`, `nr_view_receive`, `nr_read`, `nr_views_spill_all`, `nr_close`, `nr_close_listener`) | A ring slot's receive of at least `NR_VIEW_MIN` (256) bytes that finds the connection's queue empty is read in place, its provided buffer kept out of the ring past the wait that lent it, so `netRead` copies it once into the program's array rather than twice. A kept buffer the ring recycled would let a view read another connection's receive (NURING-3's hazard); kept buffers the ring never got back would leave its recvs none to receive into; and a view that outlived its connection or a `pollWait` would hold a buffer the program never reads. | **Decided**: a kept buffer is marked in the wait's lent list, which `ur_catch_up` skips; `nish_uring_keep` refuses a buffer kept already, a place the last wait did not lend, and any keep past half the ring's buffers, which the receive then copies as before; a set holds at most `NR_VIEWS` (512) views; a receive that finds views already queued copies them into the queue first, so bytes stay in order; a close, and a listener's close for each of its slots, gives the views back; and `pollWait` spills every view into its connection's queue before it waits, so a buffer is kept only between a program's wait and its next, save when the queue cannot be allocated: that view stays for its read (untested). Each guard's removal fails a check: "uring: runtime-uring.c keep: a ring refuses a keep of a place its wait did not lend, keeps at most half its buffers out past later waits, their bytes intact, and receives into all again once they are given back (NURING-63)" fails at the first keep without the place check ("a keep of a place the wait did not lend was not refused"), at the fifth keep without the half-ring cap, at the second keep of one buffer without the mark, and (with that keep's check taken out) at the kept bytes, which a later receive overwrote; "uring: runtime-uring.c netviews: runtime-net.c reads receives of 256 bytes or more in place, in order across 7-byte reads and behind a short receive, and a pollWait, a close, a listener's close and a 4 MiB stream leave no buffer kept past its due (NURING-63)" fails without `pollWait`'s spill ("a pollWait left a buffer kept"), without the receive's spill of queued views, when one write of 2,148 bytes arrives as a view and a 100-byte receive in one pump ("netRead's bytes were not those written, in order"), without the close's drop ("a close left its views' buffers kept"), without the listener's close's drop ("a listener's close left its views' buffers kept", which counts its gives against the buffers kept) and without `nr_view_receive`'s 256-byte floor, when the 100 bytes arrive behind the 2,048-byte view ("a short receive behind a view was read in place"; a lone 100-byte receive is checked too, "a 100-byte receive was read in place"); the dispatch's own floor only routes a receive to `nr_view_receive`, so taking it out alone changes no check's result; and "uring: runtime-net.c viewcap: a set built with NR_VIEWS 4 fills its four views, copies the receives after them, never keeps more than four buffers, and reads every byte in order (NURING-63)" fails without `nr_view_take`'s full-set check, whose removal writes before the views array: undefined behaviour, which the recorded run showed as "the bytes did not arrive". The floor was 1,024 bytes until a sweep of 0, 128, 256 and 1,024 in `bench/runtime-copies` ([README](../../bench/runtime-copies/README.md#the-floor-small-ring-receives-read-in-place)) put it at 256, the lowest that raised no case's instructions; below it a view costs more than the copy it saves. "uring: runtime-uring.c smallviews: runtime-net.c reads a receive in place exactly when it brings NR_VIEW_MIN (256) bytes or more and copies one below it, and holds receives of 256, 300 and 1,000 bytes as views at once, read back in order across 3-byte reads (NURING-63)" fails with the floor back at 1,024 ("a receive at the floor was copied"), and "uring: runtime-net.c smallviews: built with NR_VIEW_MIN 1, receives of 1 to 1,000 bytes are each read in place and come back in order (NURING-63)" runs it with every receive a view. A ring that runs dry while it holds views copies the receives that follow and keeps the views: "uring: runtime-uring.c viewsnobufs: a set of 8 provided buffers holding 4 as views copies the receives of 8 more connections that run the ring dry, wakes their parked recvs with every byte in order, and keeps the views held until their bytes are read (NURING-63, NURING-61)" fails without `nr_view_take`'s answer to a refused keep ("netRead's bytes were not those written, in order"). A peer's close behind views is read only after them: "uring: runtime-uring.c viewshup: receives of 1,000 and 300 bytes before a peer's close are held as views and read back in order before the read that answers 0, which every later read repeats, with no buffer left kept (NURING-63)" fails when `nr_read` answers the hangup before the views ("netRead failed or ended early"). The cap holds across connections: "uring: runtime-net.c viewsover: six connections' receives of 1,000 bytes on a set built with NR_VIEWS 4 take its four views, the two past them are copied, no more than four buffers are kept, and every connection's bytes read back in order (NURING-63)" fails without the full-set check ("six receives did not fill the set's four views"). |
| NURING-64 | Low | `runtime/runtime-uring.c` (`nish_uring_wait_direct`), `runtime/runtime-net.c` (`nr_batch`) | A batch window's step is one enter that waits for the completions still missing (`min_complete`), bounded by a slice of the window rather than `UR_SLEEP_MAX_MS`, so a window of 400 ms costs 8 enters, not 40. On a loop that watches `signalFd()`, the ring's POLL_ADD on it is one completion, which ends no enter waiting for more: a SIGTERM into a wait for 256 with a `maxWaitMs` of `INT32_MAX` was heard only at the slice's end, 268 s later. | **Fixed before landing**: `nish_uring_wait_direct` takes the longer bound only when it watches no descriptor (and the set has one ring and is not backing off its accepts), so a watched window keeps `UR_SLEEP_MAX_MS` a step and hears the signal within it. Before: "net_ring: a SIGTERM ends a pollWaitBatch for 256 events with a maxWaitMs of INT32_MAX in time, and its slices hand poll(2) no negative timeout" ran `batch.ts signal` until it was killed (the SIGTERM was not reported in 20 s), and the direct check above fails (`a watched direct wait slept a longer bound than UR_SLEEP_MAX_MS 5 times`) with the `watch_fd < 0` test removed. After: both pass, the SIGTERM reported 311 ms after the wait began. A batch window keeps the views its wait holds until it returns, bounded by NURING-63's half-ring cap, as main's `ms` window did: `nr_poll_wait` spills every view before it waits, and the views a window then holds belong to connections that wait already reported ready. |
| NURING-65 | Low | `runtime/runtime-uring.c` (`ur_due`, `ur_service`, `ur_reap`, `nish_uring_sleep_ms`), `runtime/runtime-net.c` (`nr_stats_print`) | The kernel sets `IORING_SQ_TASKRUN` after it queues task work for a `DEFER_TASKRUN` ring, and clears it before it runs that work. An enter that runs in between takes the work and leaves the flag up over an empty list, and an enter that finds no work does not clear it, so the flag stays up until the next task work comes and is run. The layer took the flag as work: `nish_uring_sleep_ms` answered 0 and every wait entered the ring, so a `pollWaitBatch` window that bytes trickled into spun on `io_uring_enter` until the next byte. Found as the flaky check "net_ring: a pollWaitBatch window that bytes trickle into …": on 6.18.44, beside six CPU burners, 9 runs of 3,600 entered 510,051 to 775,993 times where the rest entered 31 to 42. | **Fixed.** An enter for TASKRUN that reaps nothing, with the flag still up after it, marks the ring stale (`stale_ms`) and counts it in the ring stats' `taskrun_stale`, which the `NISH_URING_STATS` line prints. While the mark is under `UR_SLEEP_MAX_MS` old, `ur_due` does not count TASKRUN as work (a CQ overflow still is), and `nish_uring_sleep_ms` cuts its answer to what is left of that bound, so a stale ring is entered again within it: the NURING-8 bound, which a lost eventfd signal already relies on. Any completion reaped, or the flag seen down, clears the mark. "uring: runtime-uring.c stale: …" holds the flag up through a hook (`UR_SQ_FLAGS`) and requires an idle set to enter 5 to 60 times in 300 ms, and, with ring 0's eventfd unregistered, a client to be accepted within 1.1 s. Each guard has a mutant that fails it: the time gate removed, so TASKRUN is always work ("entered 842254 times in 300 ms"), and the gate never expiring ("entered 1 times in 300 ms", and no accept without the eventfd). After, on 6.18.44: "stale: 31 enters in 31 idle passes of 300 ms, 31 found the flag stale". The trickle check bounds `enters` less `taskrun_stale` under 50 and `taskrun_stale` under 100; 3,600 runs beside six CPU burners, on the code before NURING-64's one-enter batch step, entered at most 44 times less their stale ones, with at most 30 stale, and none failed; on the merged code the `net_ring` section passes. Read, not tested: that a completion clears the mark (the mode reaps none while the flag is forced). |
| NURING-66 | Low | `runtime/runtime-net.c` (`nr_batch`, `nish_poll_wait_batch`) | On a loop that holds an ordinary descriptor beside its ring slots, or a `signalFd()` the batch cannot watch, a descriptor that becomes ready during a batch's second wait is left to the next call (NURING-46). That call's first wait takes it at once, but when the call's batch is then short it waits out its own `maxWaitMs` before it returns, so a program that loops on `pollWaitBatch` and handles each call's answer after it returns sees the event up to twice `maxWaitMs` after it came, not up to `maxWaitMs` as NURING-46 first recorded. | **Open.** The bound holds and is pinned: "net_ring: on a loop of ring slots, a UDP socket and signalFd(), a datagram and a SIGTERM reach a pollWaitBatch loop within twice maxWaitMs (NURING-46)" runs `batch.ts mixed`, which sends a datagram 100 ms into a 400 ms window and a SIGTERM 300 ms into a 600 ms window and requires each to be reported after its first window and within twice `maxWaitMs` plus 150 ms (350 to 950 ms, 550 to 1,350 ms). Before/after: with `nr_batch`'s window ten times `maxWaitMs` it fails (`a datagram sent 100 ms into a 400 ms window was reported after 8000 ms, not in 350 to 950`); restored, it passes (the datagram reported after 800 ms and the SIGTERM after 1,200 ms, in each of 3 runs). Not fixed in this stage, which changes no behaviour: a fix would have the second wait end the batch when an ordinary descriptor in the loop is ready, by a `POLL_ADD` per descriptor in the ring (which a restricted ring refuses, NURING-45) or a `poll(2)` on the loop's descriptors in each slice, either of which costs every batch a wake the batch exists to save. A program that needs an ordinary descriptor within `maxWaitMs` keeps it on a loop of its own, or uses `pollWait`. |
| NURING-67 | Low | `runtime/runtime-net.c` (`nr_poll_wait_batch`, `NISH_POLL_CHUNK`) | `nr_poll_wait_batch` fills one batch from at most `NISH_POLL_CHUNK` (256) events, whatever `minEvents` and `ready`'s room ask: `int max = room < NISH_POLL_CHUNK ? (int)room : NISH_POLL_CHUNK`. A `minEvents` above 256 therefore runs as 256, so a wait for 320 with 256 or more ready answers 256 at once rather than waiting for the rest. | **Decided.** The cap was kept at 64 by the owner's decision on #2263 and is raised to 256 by #3001, the ring's own completion batch (`NR_EVENTS`, `EVENTS_MAX`). It is still the chunk `pollWait` reads its events in (`nish_poll_wait` answers at most that many pairs, and its epoll path reads them into a stack array of that many `epoll_event`s, 3 KiB on x86-64 and 4 KiB where the struct is not packed; the `kevent` path's array is 8 KiB). `pollWait`'s, `pollWaitBatch`'s and `pollWaitBatchUs`'s `@returns` in `runtime/nish.d.ts` ("at most 256"), the networking guide ("a `minEvents` above 256 waits as 256 does") and `HandlerLimits.minEvents` ("at most 256 events, whatever this says") state the cap. "uring: runtime-uring.c batchcap: pollWaitBatch fills one batch from at most 256 events (NISH_POLL_CHUNK): a wait for 320 with 300 ready and room for 350 answers 256 at once, not 300 at its maxWaitMs (NURING-67)" makes 300 events ready and asks for 320 with room for 350 and a `maxWaitMs` of 2,000, and requires 256 well inside the window. Before/after: with the cap raised to 512 it fails (`uring-test: a wait for 320 with 300 ready and room for 350 answered 300 after 2001 ms, not 256 at once`); restored, it passes (256 answered in 0 to 2 ms, in each of 3 runs). |
| NURING-68 | Low | `runtime/runtime-net.c` (`nr_poll_wait_batch`'s non-Linux branch, `nish_poll_wait`'s `kevent` path) | Off Linux, `nr_poll_wait_batch` discards `minEvents` and `maxWaitUs` (`(void)min_events; (void)max_wait_us;`) and answers with `nish_poll_wait`, whose Darwin branch reads `kevent`. No CI run has executed that branch: the `runtime-net (macos-latest, shard N/3)` job in `.github/workflows/ci.yml` carries `if: false` ("Disabled with macOS CI: it kept failing"), and every `pollWaitBatch` check in `tests/run.js` and `tests/runtime/uring-test.c` runs on Linux. So "on Darwin, `pollWaitBatch` answers as `pollWait` does", in `runtime/nish.d.ts` and the networking guide, is read from the code, not from a run. | **Decided, untested**, as #2263's decision asks ("record the Darwin `#else` branches as never run"), beside the 256-event cap (NURING-67). The branch adds no wait of its own: it is the two discarding casts and a call of `nish_poll_wait`, the same function `pollWait` calls, so whatever `pollWait` does on Darwin, `pollWaitBatch` does. That `pollWait`'s `kevent` path is itself right on Darwin is also unrun while the job is off. The user-facing text says so. It stays untested until the `runtime-net (macos-latest)` job runs again; a `pollWaitBatch` check in its `net_` sections would then close it. |
| NURING-69 | Low | `runtime/runtime-uring.c` (`nish_huge_alloc`, `nish_huge_mode`, `nish_huge_free`, `ur_make_ring`, `ur_add_ring`, `ur_free_ring`), `runtime/runtime-net.c` (`nr_dispatch`, `nr_reserve`, `nr_close_listener`) | A ring's receive buffers, its per-slot block (`sl`, `parked` and `mlist`, 32 bytes a slot) and each ring's connection table are allocated by `nish_huge_alloc`: under 2 MiB, `calloc` as before; at 2 MiB or more, an anonymous mapping aligned to 2 MiB, rounded up to whole 2 MiB pages, advised `MADV_HUGEPAGE`. As landed in 0.70.0 (#3289) the advice came first and each 2 MiB page was faulted in by its first write, as slots filled: under THP defrag `madvise` (Ubuntu 24.04's) or `always`, such a fault compacts memory synchronously for its huge page. On a 1 vCPU, 2 GB KVM guest (Ubuntu 24.04, THP `enabled=madvise`, `defrag=madvise`) holding 300,000 keep-alive connections, with most of its memory in socket buffers and 100 to 180 MB free, a server built with 0.70.0 showed, over each 5-minute run, 51 to 63 `compact_stall` against 0 on 0.69.0, `compact_fail` about equal (nearly every one failed), `thp_fault_alloc` 1 to 10 against `thp_fault_fallback` 15 to 18, and `allocstall_movable` 18 to 22 (deltas of `/proc/vmstat`, measured by the program's owner); its one event-loop thread stalled on each, and the run scored 270,000 users against 300,000 on 0.69.0. Now the mapping is committed whole in `nish_huge_alloc` (`MADV_POPULATE_WRITE`) and never faulted in later. A table made on demand (`now` 0: a ring `ur_top_up` adds for a burst, a ring's connection table at its first accept in `nr_dispatch`) is committed first, on 4 KiB pages under THP `madvise` or huge ones `always` finds free without compaction, and advised only after, so `khugepaged`, the kernel's own thread, collapses it later; one whose commit fails is never advised and faults in 4 KiB at a time as `calloc`'s did. A `now` table (a listener's first ring in `nish_uring_open`, the rings and tables of `NET_RING_RESERVE`, `--sandbox`'s premade rings) is advised first and committed after, so it is on huge pages at once and any compaction runs in that call, once. `NISH_HUGE_PAGES=0` makes every table `calloc`'s, as in 0.69.0; `NISH_HUGE_PAGES=eager` makes every table a `now` one. The cost is memory committed up front: a wide ring's buffers and per-slot block, 2 MiB each, at the ring's making, and its connection table's 6 MiB at the ring's first accept, where 0.70.0 committed them 2 MiB at a time as slots filled; never past the mapping, which is the table's size rounded up to 2 MiB. | **Decided.** The tables are read at random by slot, one connection's state among hundreds of thousands per completion, and at 4 KiB a page each read past the TLB's reach walks the page table; at 2 MiB, 10 MiB a ring is five TLB entries (docs/wp63-iouring-net.md, "Huge pages for the per-connection tables", has the measurement). Each property, and the check that fails without its guard, all in "uring: runtime-uring.c huge: nish_huge_alloc gives a table under 2 MiB from calloc, and a larger one as its own mapping aligned to 2 MiB, rounded up to whole 2 MiB pages and zeroed, committed whole before it is advised MADV_HUGEPAGE so no commit finds a page missing in an advised range, and never advised when its commit is refused; a now table and NISH_HUGE_PAGES=eager advise first and commit after, on huge pages at once where THP is on, and NISH_HUGE_PAGES=0 makes every table calloc's; with every advice refused or THP off for the process the table is the same and usable, a free leaves nothing mapped, an overflowing size is refused, and a wide ring's receive buffers and per-slot block are each one aligned 2 MiB page, committed before they are advised", whose `madvise` stand-in counts every `MADV_POPULATE_WRITE` that finds a page not resident in a range `/proc/self/smaps` shows advised (`hg`): (1) a table made on demand is resident whole when the call returns and no commit faulted in an advised range: with the advice moved before the commit it fails ("a table was faulted in after it was advised MADV_HUGEPAGE"); (2) a table whose commit is refused (`ENOMEM`) is not advised: with the advice made whatever the commit answered it fails ("a table whose commit was refused was advised MADV_HUGEPAGE"); (3) a `now` table is advised, then committed, one commit in an advised range: with `now` ignored it fails ("a `now` table was not advised, then committed"); (4) `NISH_HUGE_PAGES=0` gives `calloc`'s table even for a `now` one, and (5) `NISH_HUGE_PAGES=eager` gives an on-demand table the `now` order: with either value's test removed from `nish_huge_mode` its child fails; (6) a wide ring's receive buffers and per-slot block, made on demand, are resident with no fault in an advised range; (7) the mapping is aligned, of whole 2 MiB pages, zeroed, and a free leaves nothing mapped. With THP `never`, a kernel without it, a process that turned it off (`PR_SET_THP_DISABLE`) or every advice refused, the same mappings run on 4 KiB pages, and the same check runs a table under refused advice and in a process with THP off; it passes under `bench/http-server-ring/thp.c madvise` and `never` too. Read from the code and untested: which callers pass `now` (`nish_uring_open`'s and `nish_uring_reserve`'s `ur_add_ring` and `nish_uring_premake`'s `ur_make_ring` pass 1, `ur_top_up`'s `ur_add_ring` and `nr_dispatch` pass 0, `nr_reserve` passes 1), and that `khugepaged` collapses an on-demand table later, which is the kernel's: on an AMD Ryzen 9 9950X desktop (THP `always` for the system, the process set to `madvise` by `thp.c`) it had not within 120 s, and the tables stayed on 4 KiB pages through every bench window. No `sysctl`, `/sys` write or hugetlbfs reservation is made. |

## Properties verified

Each property below is pinned by a test that fails if it stops holding. The
tests are the modes of `tests/runtime/uring-test.c`, run by `tests/run.js`'s
`uring` section, each as one check: "uring: tests/runtime/uring-test.c
compiles with runtime-uring.c and runtime-net.c under -Werror", then "uring: runtime-uring.c
${mode}: ${what}". Each mode's server also requires that its set ends with no
live connection, no bound violation and no accept error, and that `destroy`
closes every descriptor the set opened. A mode that needs io_uring skips
where the probe says it is refused.

- **Past the descriptor limit.** "uring: runtime-uring.c beyond: 3,000
  connections held at once under RLIMIT_NOFILE 1,024, in three rings, fewer
  than 64 descriptors": the direct descriptors are not in the process's
  table, and a full ring opens the next one.
- **The accept bound.** "uring: runtime-uring.c bound: a full one-ring set
  of 8 slots serves 50 clients and drops none (the accept bound)": the layer
  never has more accepts in the kernel than free slots, so an accept never
  lands past the table, and a closed slot goes back to the accepting job.
  An accepted slot at or past `slots` is counted as a bound violation, never
  used.
- **The kernel's re-entry flags.** "uring: runtime-uring.c taskrun: a burst
  of 100 queued on one ring is taken by one wait, entering again while
  IORING_SQ_TASKRUN is up" and "uring: runtime-uring.c overflow: a CQ of 8
  under 256 clients overflows and is drained": completions the kernel held
  back are taken, not lost. The taskrun server holds 100 clients until all
  are accepted, so their sends are queued as task work together, then asks
  one `nish_uring_wait` with no timeout for every event: a DEFER_TASKRUN ring
  runs at most 20 queued completions per enter on 6.13 and later, so a layer
  that does not enter again takes 20 of the 100 (a mutant without the
  re-entry answered "one wait took 1280 of the burst's 6400 bytes" on
  6.18.44, on every run). On 6.18 and later the re-entry counter must also
  move. A kernel without the cap has nothing to re-enter for and passes
  either way.
- **Nothing is left queued.** "uring: runtime-uring.c move: an accept or a
  close that moves the accepting job to a ring the wait passed leaves nothing
  queued in user space when the wait returns" (NURING-7): a two-ring set of
  two slots each takes five clients one at a time, so accepts move the job
  from ring 0 to ring 1 and a close moves it back; after every wait no ring
  has a submission queued, and each client is accepted while the server
  sleeps on `nish_uring_fd` alone. The sleep alone would not catch the bug:
  the ring's eventfd is level-triggered and still readable after the wait
  that left the accept queued, so the next wait submits it (a mutant without
  the queued check passed 3 of 3). The invariant after every wait is the
  check. Each sleep lasts as long as `nish_uring_sleep_ms` answers, as
  the descriptor's contract says (NURING-8), and a client not accepted
  within 5 seconds, or a set that never goes idle in 100 waits, prints the
  kernel, each ring's flags, heads and fdinfo, and fails.
- **A lost eventfd signal.** "uring: runtime-uring.c nowake" (NURING-8):
  with ring 0's eventfd unregistered, a client that connects 200 ms into a
  wait of -1 is accepted within 1,200 ms, by the sleep's bound alone.
- **No second hangup.** "uring: runtime-uring.c hupheld" (NURING-27): a
  client writes five bytes and resets; once the parent has the data and the
  `-104` hangup, it holds the slot and lets it go, and 500 ms of waits must
  then report no event.
- **Memory short at accept.** "uring: runtime-uring.c nomem" (NURING-28):
  two accept completions are turned into `-ENOMEM`; each pauses accepting
  and is reported once, the second with twice the first's back-off, a paused
  set asks for no wait at once, and the next client is accepted.
- **Buffers run out.** "uring: runtime-uring.c nobufs: a recv that runs out
  of provided buffers is parked and woken again, not closed": a peer that
  fills every buffer delays the others' receives and closes nothing.
  "uring: runtime-uring.c parked: …" (NURING-61): each wait wakes at most
  as many parked recvs as the ring has buffers, oldest first, the rest stay
  on the FIFO in order, every connection's bytes arrive in order, and a
  slot closed while parked is woken once in its next connection.
- **Sends.** "uring: runtime-uring.c short: an 8 MiB send the kernel takes
  short arrives whole and in order", and NURING-1's "reset" check.
- **One SEND a pass.** "uring: runtime-uring.c coalesce: a head+body
  response and three back-to-back writes each leave as one SEND
  (NURING-40)": over 200 head+body responses the ring's SEND counter moves
  by one a response, and three writes queued in one pass leave as one.
  "uring: runtime-uring.c inflight: writes behind a SEND in flight join one
  record and arrive in order across short sends (NURING-40)": 16 MB in
  1,000-byte writes to a client that does not read yet, so a SEND stays in
  the kernel, arrive whole and in order once it reads. "uring:
  runtime-uring.c netwrite: netWrite2 through runtime-net.c's ring slots,
  and three back-to-back netWrites, each leave as one SEND (NURING-40)".
- **The send pool.** "uring: runtime-uring.c pool: a burst leaves no buffer
  on an idle slot and one cached a live connection, 64, and steady responses
  allocate none (NURING-41)". "uring: a ring's send-record free list keeps
  one record a live connection within 32 to 128: 100 after a burst on 100
  connections, 40 once 60 close, 32 once 30 more close". "uring: four sends the kernel still holds at close complete afterwards and are freed past the cap, leaving the free list at its floor of 32, not 36". "uring: runtime-uring.c shutpool: 1,000
  one-byte writes, each behind a repeated shutdown, hold at most five pool
  buffers (NURING-43)". "uring: runtime-uring.c bigsend: steady 64 KiB
  responses leave as one SEND per chained pool buffer and allocate nothing
  after a warm-up, a shutdown's included (NURING-51)".
- **Stale handles.** Every mode that closes a slot checks, once, that a send
  and a second close on the closed slot answer `-EBADF`. No check reuses a
  slot G times; past that a stale handle aliases (NURING-29).
- **Refused io_uring.** "uring: runtime-uring.c fallback: a refused setup
  or register (EPERM, ENOSYS, EINVAL on both tries) or a missing feature or
  opcode answers what sends a caller to epoll, with no descriptor left": the
  probe and `nish_uring_open` answer the refusal with no set, and the caller
  keeps the epoll path. A seccomp filter (native arch only) answers
  io_uring_setup with EPERM, ENOSYS or EINVAL and io_uring_register with
  EPERM or EINVAL; through the hooks, setup answers -EINVAL to both of
  `ur_setup_flags`'s attempts (the second must add COOP_TASKRUN, and the
  probe answers -EINVAL), FEAT_NODROP is hidden, or the SEND opcode is
  hidden (each -EOPNOTSUPP). A kernel that wants COOP_TASKRUN takes the
  second attempt, and the set opens on it. The refused-setup cases run on any
  Linux; the rest skip where the kernel has no io_uring. Each of five mutants
  of the probe (no COOP retry, no NODROP check, no EINVAL-to-EOPNOTSUPP
  mapping, no opcode check, an open that does not pass the probe's answer
  on) fails the mode.
- **The unit builds into every runtime.** "runtime.c, runtime-os.c,
  runtime-text.c, runtime-parallel.c, runtime-cross.c, runtime-host.c,
  runtime-net.c, runtime-uring.c, runtime-simd.c, runtime-aes.c,
  runtime-sha256.c, runtime-chacha20.c, runtime-checksum.c, runtime-term.c,
  runtime-bytes.c, runtime-sandbox.c, runtime-shm.c and runtime-region.c
  compile warning-free together and pass the runtime unit test", and its
  `.text` budget, "runtime-uring.c: .text* at -Oz fits the 7424 byte
  budget".

### What S2 adds

S2's tests are Nish programs in `tests/link/net_ring_*`, run by `tests/run.js`'s
`net_ring` section under `client.mjs`, each judged by its own exit status and
its last line. A program that finds rings refused exits 2, which the section
counts as a skip, never a pass.

- **Past the descriptor limit, from a program.** "net_ring: a ring listener
  serves 3,000 connections under a limit of 1,024 with fewer than 64
  descriptors": `echo.ts` echoes five bytes on each of 3,000 connections
  through `pollWait`, `netRead` and `netWrite`, counts `/proc/self/fd` with
  all of them open, and requires every handle to be at 2^20 or above, where
  no descriptor is.
- **A full set and a stale handle.** "net_ring: a full set answers -23, a
  closed handle -9, and the freed slot is taken again" (NURING-6).
- **Sends are bounded.** "net_ring: writes to a peer that does not read
  answer -11 within the kernel's buffers and the send area, and every byte
  arrives" (NURING-2): the first -11 must come before 32 MiB of the 64 MiB
  the program writes, and the peer must then receive exactly 64 MiB.
- **Receives are bounded.** "net_ring: a peer the program does not read
  stalls within the kernel's buffers, and every byte arrives once it reads"
  (NURING-9): the peer must stall before 32 MiB of its 64 MiB, and the
  program must then read all 64 MiB, so the held receive went again.
- **An empty first range answers -11 too.** In the same program, at the
  first -11, `netWrite2` with an empty first range must answer -11, not 0
  (NURING-21).
- **A close after the peer's FIN.** "net_ring: a close after the peer's FIN
  still sends every queued byte, and a closed loop lets its slots go":
  `halfclose.ts` closes a slot with 256 KiB queued after the client's end,
  and the client must receive every byte; a slot in a loop the program
  closed must join a new loop.
- **A descriptor beside ready slots.** "net_ring: a descriptor is reported
  beside more ready slots than one wait holds" (NURING-18): `starve.ts` holds
  80 always-writable slots beside one descriptor, and waits with room for 64
  and for one must each report it.
- **A reset slot refuses writes.** "net_ring: a slot whose peer reset it
  answers netWrite with an errno" (NURING-23): `reset.ts` reads until
  `netRead` answers the client's reset, and `netWrite` must then answer a
  negative errno.
- **A transient ring failure is not kept, nor fatal.** "net_ring: a probe
  or first set that fails for want of a descriptor is not kept, the next ring
  listen opens rings, and a later set that fails for one falls back"
  (NURING-20, NURING-22, NURING-26): `transient.ts`, under `ulimit -n 32`,
  fills the descriptor table so the probe answers -24, and then so the probe
  passes and the first set's open answers -24; `netRingState()` must stay 0
  after each, once descriptors are free the next ring listen must open rings
  and answer 1, and with the table full again a later ring listen must
  succeed on descriptors with the state still 1.
- **An idle slot holds no receive queue.** "net_ring: an idle keep-alive
  slot holds no receive queue: under 1,536 bytes a connection at 3,000
  (NURING-38)": `idle.ts`, under a limit of 4,096 so the 3,000 slots share
  one ring, reads each request to -11 and echoes it while the client keeps
  every connection open, and its anonymous resident set, read from
  `/proc/self/status` (`RssAnon`, in kB, so no page size is assumed) before
  the first accept and after the last echo, must have grown by under 1,536
  bytes a connection.
- **Refused io_uring, from a program.** "net_ring: with io_uring_setup
  refused, a ring listener serves descriptors and netRingState() is -1":
  under a seccomp filter that answers io_uring_setup with EPERM, the same
  listener accepts descriptors, and `netRingState()` says why.
- **The calls a ring handle takes.** `tests/cases/net_ring_calls` pins the IR
  of `NET_LISTEN_RING` and `netRingState()`, and `reject_net_ring_arity` and
  `reject_net_ring_wasm` the programs the checker refuses.

### What S3 adds

S3's tests are in `tests/run.js`'s `sandbox` section, which links
`tests/link/sandbox_fixtures/probe.c` beside Nish programs built with
`--sandbox` and the runtime compiled with `-DNISH_URING_TEST_HOOKS`; each
check that runs a ring runs under `--sandbox` and `--sandbox=best-effort`,
and they are skipped, by name, on a kernel that refuses `io_uring_setup`
unconfined. The filter's rows are `sandbox.md`'s; these are the rings'.

- **The restriction.** "sandbox: a premade ring refuses IORING_OP_SOCKET with
  EACCES", and the same for `CONNECT`, `OPENAT`, `READ`, `WRITE`, `SENDMSG`,
  `MSG_RING` and `URING_CMD`; "sandbox: a premade ring refuses IOSQE_IO_LINK
  with EACCES", and the same for `IO_DRAIN`, `IO_HARDLINK` and `ASYNC`. The
  controls: "sandbox: a premade ring completes a NOP", and "sandbox: a
  premade ring takes ACCEPT past its restriction", and the same for `RECV`,
  `SEND`, `CLOSE`, `ASYNC_CANCEL`, `SHUTDOWN` (NURING-39) and `RECV` with
  each allowed flag.
- **The layer on a restricted ring.** "sandbox: a sandboxed NET_LISTEN_RING
  listener serves a loopback connection through a premade ring".
- **The pool.** "sandbox: a main that reaches NET_LISTEN_RING holds 1 premade
  ring", "sandbox: `nish.netRings` 3 premakes 3 rings", "sandbox: without
  --sandbox a ring program premakes no ring (the control)", and in the
  `net_ring` section "net_ring: under --sandbox a full set of premade rings
  answers -23 and makes no ring past them" (NURING-31).
- **The floor.** "sandbox: on a kernel that refuses DEFER_TASKRUN no ring is
  premade and the probe answers EINVAL (NURING-33)".

### What the batch wait adds

The direct wait's tests are the `direct` mode of `tests/runtime/uring-test.c`
and the `net_ring_batch` link test, which `tests/run.js`'s `net_ring` section
runs under `tests/link/net_ring_batch/noepoll.c`, a wrapper whose seccomp
filter makes every epoll wait answer `EPERM`; the program's exit status is the
verdict, and a kernel that refuses rings, takes no filter or has no
`IORING_FEAT_EXT_ARG` is a counted skip.

- **The direct wait keeps NURING-8's bound and its minimum.** "uring:
  runtime-uring.c direct: a direct wait on the ring (IORING_ENTER_EXT_ARG)
  sleeps its bound idle, ends early on its minimum, waits the bound out short
  of it, ends at a bound of 300 microseconds, sleeps a caller's longer bound
  past UR_SLEEP_MAX_MS in one enter, answers a watched pipe by POLL_ADD, does
  not sleep while that answer is untaken, keeps UR_SLEEP_MAX_MS while it
  watches one, and a ring without EXT_ARG is refused it (NURING-45)".
  Its "does not sleep" part (NURING-50) lets a reap take the poll's answer
  on a readable pipe, leaves its events untaken, and requires the next direct
  wait, for 1,000 ms on an otherwise idle set, to answer 0 with no enter
  counted.
- **A ring-only loop never reaches epoll, and a batch is bounded by
  `ready`.** "net_ring: pollWaitBatch on ring slots answers a full batch at
  once, a short one at maxWaitMs, a short one at a pollWaitBatchUs window of
  300 us in under a millisecond, an idle one at its timeout and caps a batch
  at ready's room, and pollWait takes the rest, with every epoll wait refused". `nish_poll_wait_batch`
  writes at most `min(ready.length / 2, 64)` pairs, whatever `minEvents` asks;
  the check requires a `ready` of 8 asked for 16 to answer 4 (`batch: a ready
  of 8 capped a wait for 16 at 4`). Before/after: with
  `nish_poll_wait_batch`'s `max` set to 64 whatever `ready` holds, the check
  fails (the program exits 1 after its third line, `batch: an idle wait
  answered 0 at its timeout`); restored, it passes. Its accepts wait in
  `pollWait`, and its last step drains the 12 events the capped wait left
  with `pollWait` (`batch: pollWait took the other 12 in N waits`), so
  `pollWait`'s own sleep on the ring is the other half of the verdict.
  Before/after: with `pollWait`'s calls sent past `nr_direct` to epoll, the
  check fails (`a wait for the clients answered -1 with 0 accepted`, exit 1);
  restored, it passes.
- **An ordinary descriptor reaches a loop of batches within twice
  `maxWaitMs`** (NURING-46, NURING-66). "net_ring: on a loop of ring slots,
  a UDP socket and signalFd(), a datagram and a SIGTERM reach a
  pollWaitBatch loop within twice maxWaitMs (NURING-46)" runs `batch.ts
  mixed`: a child sends a datagram 100 ms into a 400 ms window, and another
  a SIGTERM 300 ms into a 600 ms window, and each must be reported after its
  first window and by twice `maxWaitMs` plus 150 ms. Before/after: with
  `nr_batch`'s window ten times `maxWaitMs`, it fails (`a datagram sent 100
  ms into a 400 ms window was reported after 8000 ms, not in 350 to 950`);
  restored, it passes (800 ms and 1,200 ms, in each of 3 runs).
- **A refused ring is a `pollWait`** (NURING-45). "net_ring: with
  io_uring_setup refused, pollWaitBatch on a ring listener answers as
  pollWait does, not at its maxWaitMs" runs `batch.ts refused` under
  `tests/link/net_ring_fallback/deny.c`, whose seccomp filter makes
  `io_uring_setup` answer `EPERM`, so the ring listener is a descriptor one:
  two waits for 8 with a `maxWaitMs` of 3,000 must answer an accept and a
  byte in under 1,500 ms together. What it pins is behaviour: with rings
  refused, `pollWaitBatch` answers at once, as `pollWait` does, rather than
  sleeping out `maxWaitMs`. It pins no one guard. Three guards in turn send a
  refused loop to that answer: `nr_poll_wait_batch`'s `nr_nsets > 0`, then
  `nr_batch`'s `if (!S) return n;` (no live set), then its `if (!held)
  return n;` (no virtual source has joined the loop, and with rings refused
  none has). Each stands in for the ones before it, so the check fails only
  when the path stops answering at once. With `nr_nsets > 0` dropped it
  still passes (`refused: two waits for 8 on a descriptor listener answered
  an accept and a byte in 0 ms`); with `nr_nsets > 0` and `!S` both dropped
  it passes on `!held`, printing the same line (`refused: two waits for 8 on
  a descriptor listener answered an accept and a byte in 0 ms`). Before/after: with `nr_nsets > 0`
  dropped and `nr_batch`'s `!S` return made to sleep out `maxWaitMs` first
  (`poll(NULL, 0, max_wait_us / 1000)`), which runs before `!held` is
  reached, it fails (`a wait for 8 with one byte due answered 1 after 6006
  ms`, exit 1); restored, it passes.
- **A ring without `EXT_ARG` waits in `poll(2)` slices** (NURING-45).
  "uring: runtime-uring.c batchnoext: pollWaitBatch on a ring listener whose
  ring has no EXT_ARG waits in poll(2) slices: a wait for 4 answers 4 well
  inside its window, and an unfilled one answers at its maxWaitMs
  (NURING-45)" opens a ring listener under the test's `HOOK_NO_EXT_ARG`,
  which clears `IORING_FEAT_EXT_ARG` from the kernel's setup answer, and
  requires a wait for 4 with 4 bytes sent to answer 4 well inside
  its 1,000 ms window, and an unfilled one to answer 1 at its 300 ms.
  Before/after: with `nr_batch` answering the first wait's events when the
  ring has no `EXT_ARG` (`} else return n;`), it fails (`uring-test: a wait
  for 4 answered 1 after 0 ms`, exit 1); restored, it passes (4 in 125 ms,
  and the unfilled wait 1 after 300 to 301 ms, in each of 3 runs).
- **A batch is at most 256 events** (NURING-67). "uring: runtime-uring.c
  batchcap: …" is in that finding's row.
- **A signal ends a batch on a direct loop** (NURING-46). "net_ring: a
  SIGTERM ends a pollWaitBatch for 256 events with a maxWaitMs of INT32_MAX
  in time, and its slices hand poll(2) no negative timeout".
  Before/after: with `nr_batch`'s break on the `signalFd()` poll removed, the
  check fails (the program outlives the check's 60 s timeout and is killed
  with `SIGKILL`: the SIGTERM no longer ends the INT32_MAX window); restored,
  it passes.
- **A batch window pumps at most eight times** (NURING-46). "net_ring: a
  pollWaitBatch window that bytes trickle into waits and pumps at most 8
  times and enters the ring fewer than 50 times" reads the stats line's
  `windows`, `window_waits` and `enters` around a window that a child's
  bytes trickle into. Before/after: on the window that slept on the ring
  for one completion at a time the check fails, 16 waits and 62 enters in
  each of 10 runs, and on steps whose enters were cut to `UR_SLEEP_MAX_MS`
  it fails, 16 waits and 72 enters; on enters for the bytes still missing,
  each bounded by a slice, it passes, 4 waits and 40 enters in each of 5
  runs (39 when the slices slept in `poll(2)` without entering). That window
  fills before its slices run out, so the cap itself is "net_ring: a
  pollWaitBatch window that is never filled sleeps its maxWaitMs out in 6 to
  8 slices", one byte into a wait for 16 with a `maxWaitMs` of 400.
  Before/after: with slices of `maxWaitMs / 16` it fails, 16 waits; with
  one slice of `maxWaitMs` it fails, 1 wait; with each enter cut to
  `UR_SLEEP_MAX_MS` it fails, 40 waits; restored, it passes, 8 waits in
  each of 5 runs.
- **A batch step's bound is the caller's, past `UR_SLEEP_MAX_MS`, only
  unwatched** (NURING-61). the direct check above requires an
  idle wait given a bound of 40 ms to sleep it in one enter (it fails,
  `returned after 10 ms`, with the longer bound ignored) and a wait that
  watches a pipe to be back before 30 ms though given the same bound (it
  fails, `slept a longer bound than UR_SLEEP_MAX_MS 5 times`, with the
  `watch_fd < 0` test removed).
- **A window in microseconds ends under a millisecond.** "net_ring:
  pollWaitBatch on ring slots answers a full batch at once, a short one at
  maxWaitMs, a short one at a pollWaitBatchUs window of 300 us in under a
  millisecond, an idle one at its timeout and caps a batch
  at ready's room, and pollWait takes the rest, with every epoll wait refused" includes
  one byte into a `pollWaitBatchUs` wait for 16 with a window of 300 us,
  which must answer the byte in under 1,000 us in one of 5 attempts; a
  window rounded up to whole milliseconds, or cut to `UR_SLEEP_MAX_MS`,
  takes 1 ms or more. the direct check above pins the 300 us
  enter itself.
- **A batch on a loop with no ring source is a `pollWait`** (NURING-47).
  "net_ring: pollWaitBatch on a loop no ring source joined answers as
  pollWait does, not at its maxWaitMs" runs `batch.ts apart`, a wait for 8
  with a `maxWaitMs` of 3,000 on a loop holding one UDP socket with a
  datagram due, while a ring listener is live outside it.
- **A closed signal descriptor's number is not the watch** (NURING-48).
  "net_ring: a socket on a closed signalFd()'s number is reported, not taken
  for the ring's watch" runs `batch.ts reuse`, and "net_ring: a socket on a
  signalFd() number fileClose freed is reported, not taken for the ring's
  watch" runs `batch.ts reusefile` (NURING-49); in each, exit 5, a socket
  that took another number, is a counted skip.
- **The calls.** `tests/cases/net_poll_batch` and `net_poll_batch_us` pin
  the IR of `pollWaitBatch` and `pollWaitBatchUs`, and
  `reject_net_poll_batch_arity`, `_readonly`, `_wasm` and `_wasi`, and their
  `reject_net_poll_batch_us_*` twins, the programs the checker refuses.

Read, not tested: `nish_uring_wait_direct`'s refusal of a watched descriptor
on a restricted ring (no `--sandbox` program has a direct loop that watches
one, since the refusal is what sends it to epoll, and the `sandbox` section
has no check that would see the poll), the `poll_broken` latch after a poll
that fails, and the clamp of a wait's minimum to the CQ's size, which a batch,
asking for at most 256 at a time, reaches only on a set whose CQ holds fewer
(the default is 8,192).

## The kernel's record

The layer's safety rests on the kernel's io_uring as much as on its own
checks, and io_uring has the longest CVE record of any kernel subsystem since
5.10. What follows is the part of that record S1's configuration can reach:
the setup flags `SINGLE_ISSUER`, `DEFER_TASKRUN`, `TASKRUN_FLAG`,
`SUBMIT_ALL`, `CQSIZE` (and `COOP_TASKRUN` on the retry); the operations
`ACCEPT` with `IORING_FILE_INDEX_ALLOC`, multishot `RECV` from a provided
buffer ring, `SEND`, `CLOSE` on a fixed file and `ASYNC_CANCEL`; and the
registrations `PROBE`, sparse `FILES2`, `PBUF_RING` (with memory the layer
maps itself) and `EVENTFD`.

**How this list was made.** Each row was checked on 2026-11-16 against its
CVE record in `cvelistV5` (`github.com/CVEProject/cvelistV5`, `cves/`), the
CNA's `affected` versions and the fix commit it cites. "Fixed in" is the
first mainline release outside the affected range; stable backports reach
older series. Two records give no clean range: CVE-2024-0582's CNA (Red Hat)
marks only kernels before 6.4 unaffected, and its fix (`c392cbecd8ec`)
landed in 6.7; CVE-2023-46862's (MITRE) says "through 6.5.9", and its fix
(`7644b1a1c9a7`) landed in 6.6. S2 makes the layer reachable from a program
through the same operations, so the list stands for it; a stage that reaches
a new operation looks again for newer flaws in the kernel CNA's record
(`git.kernel.org/pub/scm/linux/security/vulns.git`, `cve/published/`,
searched for `io_uring/`) and NVD. Since 2024 the CNA assigns a CVE to most
io_uring fixes, so the full record is far longer than this; these are the
memory-safety flaws in code S1 drives.

**What the table covers, and what it does not.** The rows above are the
records this review classified; each was read on 2026-11-16 in `cvelistV5`
(a clone at commit `f63b785f`), and its fix commit placed on a mainline tag
through `github.com/torvalds/linux`. The fixes for CVE-2021-3491,
CVE-2022-29582, CVE-2022-1116, CVE-2022-3910, CVE-2023-21400 and
CVE-2023-0240 also come from their CNAs and the Ubuntu, openEuler and Red Hat
patch threads; where a point release is inferred from an affected range
rather than read, the row says so. NVD, `git.kernel.org` and the kernel
CNA's `vulns.git` were not reachable from the review and were not consulted.
The list is not complete. The same `cvelistV5` clone holds 103 published
Linux-CNA records from 2021 to 2026 whose `programFiles` name `io_uring/`,
`fs/io_uring.c` or `fs/io-wq` (30 published in 2024, 37 in 2025 and 37 so far
in 2026), 145 Linux-CNA records that name io_uring anywhere, and about 35
from other CNAs (MITRE, Google, Canonical, Red Hat, Android), most from 2021
to 2023. **Unclassified**: every one of those records not named in this
section; they were counted, not read one by one, so whether one reaches the
layer's operations is unknown. A stage that reaches a new operation, flag or
registration reads them against it. They are not listed here by ID:
the count came from a clone that S3's review and its follow-up (issue
#1690) could not reach again, and an ID list with no verdict beside it
would read as a classification it is not; a stage that reads them adds each
as a row with its verdict.

**The floor the probe sets.** `ur_probe_once` accepts a kernel only if setup
takes `SINGLE_ISSUER` and `DEFER_TASKRUN` (6.0 and 6.1), sparse file
registration and `PBUF_RING` register (5.19), and the probe lists the five
operations. In practice that is 6.1 or later, or a vendor kernel that
backported these, so a flaw fixed in mainline before 6.1 is reachable only
on a vendor kernel that took the feature without the fix.

| CVE | What, in code S1 reaches | Fixed in | S1 |
| --- | --- | --- | --- |
| CVE-2023-0469 | a reference underflow installing a fixed file (`io_install_fixed_file`, an extra `fput`; Red Hat records it as a use after free): `ACCEPT` and `CLOSE` on direct descriptors | 6.1 (fix `9d94c04c0db0`, first in 6.1-rc7; introduced by `61c1b44a21d7` in 5.19, so 5.19 and 6.0 are affected, and no upstream stable backport to either was found) | reached by S1's operations; fixed before 6.1 was released, so below the floor |
| CVE-2023-1872 | `io_file_get_fixed` without the ring lock in io-wq: a use after free on fixed files | 5.18 | below the floor |
| CVE-2023-3389 | cancelling a poll request that has a linked timeout races the timeout: a use after free in an hrtimer | 6.4 (5.13 to 6.3 affected; 5.10.162 to 5.10.184 too) | not reached: above the floor, but it needs a linked timeout (`IOSQE_IO_LINK` with `LINK_TIMEOUT`), and the layer links no requests and submits no timeout |
| CVE-2022-2602 | registered files and the unix socket garbage collector: a use after free | 6.1 | not reached: it needs an io_uring descriptor passed over a unix socket, and a TCP peer cannot pass one; since CVE-2023-52654's fix (`705318a99a13`, 6.7; 6.6.7, 6.1.68, 5.15.143, 5.10.204, 5.4.264) `sendmsg` refuses one with `EINVAL` |
| CVE-2024-0582 | `PBUF_RING` with kernel-allocated memory (`IOU_PBUF_RING_MMAP`), unregistered while mapped: a use after free | 6.7 (6.4 to 6.6 affected) | not reached: the layer maps the buffer ring's memory itself and never passes the flag |
| CVE-2023-6560 | `IORING_SETUP_NO_MMAP`'s ring mapping: out of bounds | 6.7 | not reached: the layer maps its rings |
| CVE-2023-2598 | registered fixed buffers (`REGISTER_BUFFERS`): out of bounds | 6.4 | not reached: no fixed buffers |
| CVE-2023-46862 | `SQPOLL` and the fdinfo reader: a null dereference | 6.6 | not reached: no `SQPOLL` |
| CVE-2021-41073 | classic provided buffers (`IOSQE_BUFFER_SELECT`) on a read: type confusion | 5.15 | not reached: receives only, from a buffer ring |
| CVE-2021-3491 | `PROVIDE_BUFFERS` lengths past `MAX_RW_COUNT`: a heap overflow | 5.13 (`d1f82808877b`; 5.12.4, 5.11.21, 5.10.37) | not reached: below the floor, and the layer never submits `PROVIDE_BUFFERS` (its buffer ring is registered with `PBUF_RING`) |
| CVE-2022-29582 | a timeout racing its completion (`TIMEOUT`, `LINK_TIMEOUT`): a use after free | 5.18 (`e677edbcabee`; 5.17.3) | not reached: below the floor, and the layer submits no timeout |
| CVE-2022-1116 | 5.4 only: `req->fs` taken on async offload and never put, so `fs->users` overflows | 5.4.189 (`1a623d361ffe`, a 5.4-only patch) | not reached: the code exists only in 5.4, far below the floor |
| CVE-2022-3910 | `MSG_RING` on a fixed file puts the file wrongly | 6.0 (`fc7222c3a9f5`, first in 6.0-rc6; 5.18 to 5.19.10 affected) | not reached: below the floor, and the layer never submits `MSG_RING` |
| CVE-2023-21400 | `IOPOLL` rings: deferred work run without the lock, a double free | 5.18 (by a larger rework, no single commit); stable fixes `810e401b34c4` (5.10.188) and `fb348857e7b6` (5.15, point release not confirmed) | not reached: the layer never sets `IORING_SETUP_IOPOLL`, and the code is in 5.10 and 5.15 only |
| CVE-2023-0240 | 5.10 only: the `io_identity` reference count in `io_prep_async_work`: a use after free | 5.10.162 (`788d0824269b`; the CNA marks 5.10 to 5.10.161 affected; no mainline fix was confirmed) | not reached: the code exists only in 5.10, below the floor |

The rows marked "below the floor" are reachable only on a kernel older than
the probe accepts, or a vendor kernel that backported features without
fixes. Nothing here is a flaw in the layer; the decision it informs is which
kernels may run it, and the probe's feature floor is that decision for now.
A deployment that must pin a kernel should take a 6.1-or-later stable
release with the current stable fixes, since the CNA's record keeps adding
fixes to the multishot receive, provided-buffer and fixed-file code.

**S2's second look.** S2, which makes the layer reachable from a program,
looked again on 2026-11-16, by a web search of the CVE aggregators for 2026
io_uring records in the provided-buffer, receive, accept and fixed-file
code; these were not checked against `cvelistV5` as the rows above were. It
found three, none in code the layer reaches: CVE-2026-53191 (a bundle
receive's `BUF_MORE` flag carried across retries in incremental mode),
CVE-2026-99264 (a retried receive leaving buffers it mapped but did not
commit, with `IOU_PBUF_RING_INC`) and CVE-2026-97618 (a receive with
`MSG_TRUNC` advancing the buffer ring past the bytes written; rejected by its
CNA since). The layer's receive is a multishot `RECV` of one buffer at a
time: it sets no `IORING_RECVSEND_BUNDLE`, registers its buffer ring without
`IOU_PBUF_RING_INC` and passes no `msg_flags`. A use after free in
`io_ring_buffers_peek` posted to the io_uring list in July 2026 is in the
bundle path too.

**What S3 adds.** Under `--sandbox` each ring is created with
`IORING_SETUP_R_DISABLED`, given `IORING_REGISTER_RESTRICTIONS` (the five
operations above and `NOP`; the submission flags `FIXED_FILE`,
`BUFFER_SELECT` and `CQE_SKIP_SUCCESS`; no registration after enabling), its
table, buffer ring and eventfd registered, and enabled, all before the
filter loads; the filter then kills `io_uring_setup` and `io_uring_register`.
The setup flags drop `SINGLE_ISSUER` and `DEFER_TASKRUN` and add
`COOP_TASKRUN` (NURING-30), and the probe still sets the floor (NURING-33).
What that changes in the table above, row by row:

- **Still reached**, by the operations a restricted ring allows:
  CVE-2023-0469 and CVE-2023-1872 (fixed files, below the floor), and the
  multishot receive from a buffer ring that S2's second look covers. A
  restriction narrows what a program can submit, not the code these seven
  operations run.
- **Still not reached, now by the restriction too**: CVE-2023-3389
  (`IOSQE_IO_LINK` completes with `-EACCES`, and `LINK_TIMEOUT` is not an
  allowed operation), CVE-2021-41073 (`READ` is refused), CVE-2023-2598
  (`REGISTER_BUFFERS` needs `io_uring_register`, which the filter kills),
  CVE-2023-46862 and CVE-2023-6560 (setup flags, and setup is killed after
  the rings are made), CVE-2024-0582 (the layer's buffer ring is its own
  memory, and no registration can change it once enabled).
- **Not reached, by the peer**: CVE-2022-2602, as before.
- **The six rows read from their CNAs and patch threads**, each below the
  floor already. Not reached, now by the restriction too: CVE-2021-3491
  (`PROVIDE_BUFFERS` is not an allowed operation), CVE-2022-29582 (neither
  `TIMEOUT` nor `LINK_TIMEOUT` is), CVE-2022-3910 (`MSG_RING` is not) and
  CVE-2023-21400 (`IORING_SETUP_IOPOLL` is a setup flag the layer never
  sets, and setup is killed once the rings are made). Not reached, by the
  kernel alone, with no S3 verdict: CVE-2022-1116 and CVE-2023-0240, whose
  code exists only in 5.4 and 5.10; their rows say which code, not which
  operation reaches it, so the restriction's effect on them is not recorded.

The setup-time code (`R_DISABLED`, `REGISTER_RESTRICTIONS`,
`REGISTER_ENABLE_RINGS`) runs before the filter, on the program's own
arguments, so a remote peer reaches none of it. Its own record, both
published by the Linux CNA and read in `cvelistV5` on 2026-11-16:
CVE-2026-99096 (a ring created disabled while its task had task-level
restrictions, added by `ed82f35b926b`, took any registration before it was
enabled; 7.0 affected, fixed in 7.2.11 and 7.3; the record says per-ring
restrictions on a disabled ring work as before) and CVE-2026-80713 (`exec`
freed a task's task-level restrictions; 7.0 affected, fixed in 7.1.8 and
7.2). Neither is reached: the layer uses per-ring
restrictions, never the task-level ones, the filter kills
`io_uring_register`, and without `process.spawn` it kills `execve`.

## Notes

**The checks on the kernel's indices.** A receive's buffer id is checked
against `buf_count` before its buffer is touched, and a completion whose slot
is past `slots`, not open, or of an older generation only gives its buffer
back. These are cheap and keep a kernel bug from becoming a write outside
the buffer ring; they are not a defence against a hostile kernel.

**`destroy` with sends in flight.** `nish_uring_destroy` closes the rings
first, which cancels every request the kernel held, and then frees every
send record, in flight or not, and unmaps the buffers. Nothing can copy from
a freed record or into an unmapped buffer meanwhile: the rings are made with
`IORING_SETUP_DEFER_TASKRUN`, so a send or receive waiting on its socket is
retried only as task work on the thread that owns the ring, which is the one
running `destroy`. Under `--sandbox` a ring has no `DEFER_TASKRUN`
(NURING-30): there `COOP_TASKRUN` queues the same retries as task work on
the thread that submitted them, which is still the owning thread, but runs
them at that thread's next return from the kernel rather than only inside
`io_uring_enter`; the premise holds because `destroy` runs on that thread,
and is the layer's to keep, since no `SINGLE_ISSUER` checks it. This rests
on one assumption about the kernel: that
closing a ring cancels the task work still queued on it rather than running
it, from a fallback worker, after `close` returns. The code cannot show that
window closed on every kernel the probe accepts. S2 makes `destroy`
reachable from a program, as `netClose` of a ring listener
(`nr_close_listener`), and keeps the assumption's premise: the set has one
owning thread (the design's D3), the one that made it, and `nr_close_listener`
runs on it. It takes every slot out of the program's poll loops first, so no
later `pollWait` reaches a freed slot, and a handle of the closed set answers
-9, because the set's record stays, marked dead.

**Options.** `nish_uring_open` refuses a `buf_count` that is not a power of
two or is past 32,768, a `buf_size` past 1 MiB, a `rings_max` past 4,096
and `slots` past 2^20, with `-EINVAL`, before it maps anything.

**A wait interrupted by task work.** On a `DEFER_TASKRUN` ring, the kernel's
task work can end an `epoll_wait` on the program's poll loop with `EINTR` when
no signal was delivered. `nr_poll_wait` takes `EINTR` as a wake, takes in the
rings' events and waits again for what is left of its timeout, so a program's
`pollWait` does not answer -4 for an event of the layer's own. Found by
`echo.ts` while S2 was written.

**What the send pool costs a ring process (issue #2260).** The
handler-ring bench measured it with `BENCH_URING_STATS=1 bash
bench/handler-ring/run.sh --nodb --server-cpus 0 --compiler build/nish-test
--base-compiler <base>`, at `--conns 18000` and at `--conns 96000 --think 4
--warmup 4`. The runtime was this branch's at ebbeca4e. The base build was
b2c55694, the commit before the send pool. Over three rounds, the median PSS
of a `ring` server was 11.3 MB against 10.6 MB at 18,000 connections, and
34.1 MB against 31.7 MB at 96,000. For `h1-ring` it was 10.1 against 9.5,
and 32.9 against 30.6. The stats line printed mid-load read `pool_held=0`,
with `pool_cached` at 64 and at 187 to 192. `pool_new` read 504 to 1,746
over the warm-up and the first half of the run: the buffers in use at a
pass's peak are more than the cache keeps, and the rest go back to malloc.
At fb400a0d, one round at 96,000 connections saved each server's
`/proc/PID/smaps` at the same moment. Total PSS was 34,214 kB against
31,822 kB, a rise of 2,392 kB. Of that, 1,728 kB was the malloc heap
(`[heap]`, 5,344 kB against 3,616 kB), where the pool's 16 KiB buffers
live. A further 652 kB was in anonymous mappings outside the heap
(26,048 kB against 25,396 kB). The four mappings of 3,332 kB each grew by
128 KiB, 492 kB of PSS among them. That is the size of one ring's `mlist` at
32,768 slots, 4 bytes a slot, the one per-slot array the send pool added.
The mapped files differed by 8 kB and the stacks by 4 kB. At c2a60fe4, one
round at 18,000 connections did the same: 11,556 kB against 10,660 kB, a
rise of 896 kB. The heap was 772 kB of it (2,992 kB against 2,220 kB), the
other anonymous mappings 68 kB (6,560 kB against 6,492 kB, laid out in 7
mappings against 9, so no per-mapping pairing), the mapped files 48 kB and
the stacks 8 kB.

The heap's resident rise is less than the cached buffers' size; its
mapped size is not. At 96,000 connections the stats line read `pool_cached=192`, 3,072 KiB
of buffers; the heap's mapped size grew by 3,732 kB (7,868 kB against
4,136 kB), room for all of them, but its resident pages by 1,728 kB. At
18,000 it read `pool_cached=64`, 1,024 KiB; the mapped size grew by
1,356 kB (4,052 kB against 2,696 kB) and the resident pages by 772 kB. PSS
counts a page only once it is written, and a pool buffer is written only as
far as the bytes put in it: under `--nodb` this bench's response is a head and a
13-byte body (`bench/handler-ring/server.ts`, `lookup`), so most of each
16 KiB buffer's four pages are never touched. That a cached
buffer's tail stays unbacked is read from the code (`nish_uring_send`
copies only the write's bytes, and nothing clears a buffer); the smaps show
only the totals, not which pages of the heap are whose.

This is decided, as NURING-41's cap is: about 25 bytes a connection at 96,000,
for one SEND a response (NURING-40) and no allocation on a steady
connection (NURING-41).

**The send pool's PSS at 90,000** (NURING-59, open). The owner read a
`ring` server's PSS rise from 55 to 75 MB at 90,000 connections on 0.46.0.
The run at #2278's squash code (`1908baed4`) did not reproduce it. It is `docs/BENCHMARKS.md`'s "A
sliced batch window against a 1 ms nap" (`BENCH_URING_STATS=1`, SQLite,
`--think 4.5 --warmup 5`, five rounds, at the squash commit of the pull
request that added that section), and it reads PSS at two moments only.
At that code `run.sh` copied each server's `/proc/PID/smaps` when it sent
`SIGUSR1`, warmup plus half the window after loadgen's launch (it now copies
them at `poke.sh`'s second signal, inside the window, #2897); `bench/fd-limit/loadgen.c` reads `smaps_rollup`
after the window ends, for the summary's `PSS MB` column. At that copy, at
90,000 connections the median total PSS was 29.0 MB for `ring@1`, 29.2 MB
for `ring@64` and 27.5 MB for `ring-nap`; the malloc heap's medians were
5.8, 6.0 and 6.1 MB, and the anonymous mappings outside it 20.7, 20.7 and
18.4 MB. After the window the column read 34.4, 34.2 and 34.5 MB, the
highest either reading gave; no reading takes a peak. The first round of
`ring@64` and of `ring-nap` read 18.1 and 18.0 MB at that copy, which was
taken with 89,991 and 89,803 connections held and `pool_new=0`, so those
rounds are below the others; the medians include them. At 18,000
connections every design read 12.5 to 12.9 MB at that copy, the heap 4.0 to
4.5 MB. So "the batch carries no PSS the nap does not" holds for the
after-window column only: at the `SIGUSR1` copy `ring@64` read 1.7 MB more
than the nap.

The stats line's median `pool_cached` was 75, 116 and 96, 1.2, 1.8 and
1.5 MiB of 16 KiB buffers, and `ring@64` made up to 2,690 pool buffers
(`pool_new`, about 42 MiB if all were live at once) against at most 182 for
`ring@1` and up to 2,516 for the nap. `pool_new` counts every buffer ever
allocated, not those alive: `ur_release` keeps a returned buffer on its
ring's list while that holds fewer than `ur_pool_cap` and `free`s it past
that (NURING-41), so the 2,690 were not retained: what is live at a moment
is the cached buffers and those queued bytes hold (`pool_held`). That run's
code capped the list at 32 buffers a ring; `main` now keeps one a live
connection, from 32 to 512 a ring (NURING-58), so at 90,000 connections
in one ring its list may cache up to 4 MiB, which no run here has
measured. A pool buffer is
a 16 KiB `malloc` on that run's code (8 KiB since #2957), under glibc's 128 KiB mmap threshold, so every live one
is in the malloc heap, whose median was 6.0 MB at that copy. On that run's code the pool so
explains at most about 6 MB of the owner's 20 MB rise; at least 14 MB of it
must come from elsewhere: the anonymous mappings outside the heap (the slot
table, `mlist`, the rings' kernel-shared mappings), SQLite's cache, or the
moment the owner's figure was read at. Whether glibc hands the freed
buffers' pages back to the kernel is not measured. 96,000 connections was
not run. This stage's change is to `nr_batch`'s wait, not to the pool,
`mlist` or the slot table.

**Enters by descriptor (#3189).** Registered ring descriptors
(`IORING_REGISTER_RING_FDS`, then `IORING_ENTER_REGISTERED_RING`) were
measured and not kept: they did not beat the bench's noise
([`docs/BENCHMARKS.md`](../BENCHMARKS.md#the-rings-enters-and-setup-flags-3189)).
With the flag, `io_uring_enter`'s first argument is an index into the
thread's registered rings, not a descriptor, which the filter's row, a
compare of that argument with each premade ring's number, cannot tell apart.
So the layer registers no ring and sets no such flag, every enter names its
ring by descriptor, and the filter is as before; under the ring block
`io_uring_register` is killed ("sandbox:
io_uring_register from ffi with net and without process.spawn dies of
SIGSYS", strict and best-effort), so a sandboxed call to register one dies. `IORING_SETUP_NO_SQARRAY` was measured and not kept either.
The new `uring-enters` stats line reads only the rings' own counters, and
prints only under `NISH_URING_STATS`, to standard error ("net_ring: without
NISH_URING_STATS a ring server installs no SIGUSR1 handler: the signal ends it
and it prints no ring stats"). Its `overflow` counts a re-entry for
`IORING_SQ_CQ_OVERFLOW` only while `IORING_SQ_TASKRUN` is down: one with both
flags up counts as `taskrun`, though `overflow_drains` counts it too. The
`enters` mode of `tests/runtime/uring-test.c` pins each cause's label
("uring: runtime-uring.c enters: with a CQ of 8 under 256 clients, the
enters by cause sum to the enters, ..."), except that a swap of `submit`
and `wake` keeps every one of its sums: only the net_ring check's pin of
`wake` at 0 fails on it ("net_ring: NISH_URING_STATS=1 prints a
uring-enters line beside uring-stats whose submit, wait, taskrun, overflow
and wake enters sum to its enters, with a submit and a wait counted and no
wake").
