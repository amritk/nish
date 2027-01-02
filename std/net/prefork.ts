/**
 * `nish/net/prefork` — run a server on every core: a supervisor process that
 * starts one worker process per core, restarts one that dies, and stops them
 * all on SIGTERM or SIGINT (`docs/wp42-multicore-server.md` §2.3).
 *
 *     import { tcpListenFlags } from "nish:net";
 *     import { preforkWorkers } from "nish/net/prefork";
 *
 *     export const main = (): i32 => {
 *       const worker: i32 = preforkWorkers(process.argv);
 *       if (worker < 0) { return worker === -1 ? 0 : 1; } // the supervisor, done
 *       const listener = tcpListenFlags("0.0.0.0", 8080, 1024, 1); // SO_REUSEPORT
 *       // ... the single-threaded readiness loop, unchanged ...
 *     };
 *
 * **One program, two roles.** `preforkWorkers(process.argv)` answers in two kinds of
 * process. In a worker it answers the worker's index, `0` to `N - 1`, at once,
 * and the program goes on to bind its listener and serve. In the process the
 * user started it supervises, and answers only once every worker has exited:
 * `-1` after a shutdown, `-2` when the workers could not be started or the
 * supervisor could not listen for signals. Each worker binds its own listener
 * with `tcpListenFlags`' flag 1 (`SO_REUSEPORT`), so on Linux the kernel
 * spreads new connections across them and no state is shared:
 * a worker is the single-threaded server it was before, `Arena.used()` flat
 * per worker.
 *
 * **How a worker is told.** The supervisor runs the program again with
 * `--nish-prefork-worker=<index>` appended to its arguments, through `spawn`;
 * on Linux it runs `/proc/self/exe`, so a program started through `PATH` or a
 * relative path finds itself. `preforkArgs(process.argv)` answers the
 * arguments without that flag, for a worker that reads its own; the module
 * takes `process.argv` from its caller because only a program with a `main`
 * has one. The environment is inherited whole, and every descriptor the
 * supervisor holds is close-on-exec, so a worker starts with none of them
 * but the channel ends below (`docs/security/runtime.md`, RT-17, RT-19).
 *
 * **Channels.** With `supervisorChannels` on, each worker is started with one
 * end of a fresh `unixSocketPair` (`channelKind`: stream by default, since a
 * seqpacket pair needs Linux and the supervisor panics on one elsewhere) and
 * the supervisor keeps the other; `preforkSupervise` hands each readable end to
 * a callback. With `serviceWorker` set, every other worker gets a pair to that
 * worker. The ends go through `spawnWithFds`, from descriptor 3 in a fixed
 * order: the supervisor channel, then a worker's service channel, or in the
 * service worker its end to each other worker by index, skipping its own.
 *
 *  Where they landed rides in `--nish-prefork-channels=` just before the worker
 *  flag, and `preforkSupervisorChannel`, `preforkServiceChannel` and
 *  `preforkServiceChannelOf` read it back. A pair cannot be handed to a worker
 *  already running, so service channels make the workers one group: when any of
 *  them exits, the supervisor sends the rest SIGTERM (SIGKILL after `graceMs`),
 *  and once none is left, starts them all again on fresh pairs, after the
 *  backoff of the one that exited first. No worker keeps an end whose peer is
 *  gone longer than that. With `restart` off nothing is signalled; a worker sees
 *  its peer's exit as a hang-up.
 *
 * **Listeners and pinning.** With `listenPort` set (0 or above), the supervisor
 * binds one `SO_REUSEPORT` listener per worker itself, in index order, keeps
 * them for its whole run and hands listener `k` to every start of worker `k`
 * after the channel ends; `preforkListener(args)` answers it in the worker
 * (`--nish-prefork-listener=`, before the channels flag), so a worker serves
 * that descriptor instead of binding its own. Port 0 binds the first listener
 * anywhere and the rest to its port.
 *
 *  With `pin` on as well, and `steer` left on, each listener steers by CPU
 *  (`tcpListenFlags`' flag 4): the kernel hands a connection that arrived on CPU `k` to listener `k`,
 *  and a worker that is restarted takes the same listener, so the order holds
 *  across restarts, which it would not if each worker bound its own. `pin` alone
 *  makes each worker call `setCpuAffinity(k)` before `preforkWith` answers it,
 *  so worker `k` runs on CPU `k` only; a worker the kernel refuses (CPU `k`
 *  outside the process's mask) says so on stderr and runs unpinned.
 *
 *  Steering follows the CPUs the packets arrive on, not the load: when they
 *  all arrive on a few CPUs, as from a load generator or a network card with
 *  few receive queues, the other workers are handed nothing. `steer = false`
 *  keeps the workers pinned and lets the kernel's hash of each connection's
 *  addresses pick the listener, which spreads many connections over them all.
 *
 *  More workers than `availableParallelism()` is refused, said on stderr and
 *  answered as `PREFORK_SPAWN_FAILED` before any worker starts, since a
 *  worker past the last CPU would be pinned nowhere and, steered, handed
 *  nothing. Pinning and steering are Linux's: elsewhere the supervisor says once
 *  that the workers run unpinned, and the listeners are plain `SO_REUSEPORT`
 *  ones. Both are off by default: `steer` does nothing without `pin`.
 *
 * **QUIC.** `listenUdp`, with `listenPort`, binds one UDP socket per worker
 * on the same port before the TCP listeners, held like them, as a group the
 * kernel steers by connection ID (`udpBind` flag 4): a datagram whose
 * destination ID starts with byte k reaches worker k. Worker k reads its
 * socket with `preforkUdpListener(args)` and the group's size N with
 * `preforkUdpCount(args)` (`--nish-prefork-udp=<fd>,<N>`, before the listener
 * flag), and sets `QuicServerConfig.workerIndex` to k and `.workerCount` to N
 * so every ID it issues starts with k. A connection then stays with its
 * worker when the client's address or port changes. Port 0 is a port no UDP
 * or TCP socket holds when the group binds, never another reuseport group's,
 * which a port-0 bind with `SO_REUSEPORT` can be given on Linux. More than
 * 255 workers panics; where the kernel refuses the steering (off Linux, or
 * under a seccomp profile that refuses it) the supervisor says so on stderr
 * and runs one worker.
 *
 * **How many.** `NISH_WORKERS` when it is a positive whole number, else
 * `PreforkConfig.workers` when that is positive, else
 * `availableParallelism()` on Linux and 1 elsewhere: Darwin shares a
 * `SO_REUSEPORT` port without spreading connections across it. The count has
 * no upper bound, so `NISH_WORKERS` is the operator's to set, not a client's.
 *
 * **Restarts.** A worker that exits, by a signal or with any code, is started
 * again at the same index while the supervisor is not stopping. One that dies
 * within `quickExitMs` of starting waits before its restart: `backoffMs` the
 * first time, twice the last wait after that, up to `backoffCapMs`; one that
 * ran longer starts again at once and clears its wait, so a crash loop costs a
 * spawn every `backoffCapMs`, not a core. A restart `spawn` refuses waits on
 * the same backoff and is tried again; only the first start of a worker that
 * fails ends the supervisor, with `PREFORK_SPAWN_FAILED`.
 *
 * **Shutdown.** The supervisor listens through `signalFd()`, made before the
 * first spawn so no signal falls between. On SIGTERM or SIGINT it stops
 * restarting, sends every worker SIGTERM, reaps them for `graceMs`, sends what
 * is left SIGKILL and reaps that. A second signal during the grace period sends
 * SIGKILL at once. The workers get the default dispositions back from `exec`,
 * so a worker that never asked for `signalFd()` ends on the SIGTERM. A
 * supervisor that dies any other way (SIGKILL, the OOM killer, or the default
 * action of SIGHUP or SIGQUIT, which `signalFd()` does not catch) leaves its
 * workers running, reparented to init.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
import {
  NET_TCP_JOINABLE,
  NET_UNIX_SEQPACKET,
  NET_UNIX_STREAM,
  netClose,
  netLocalPort,
  netRead,
  netSetOption,
  pollAdd,
  pollCreate,
  pollWait,
  tcpListenFlags,
  udpBind,
  unixSocketPair,
} from "nish:net"
import {
  availableParallelism,
  getenv,
  kill,
  monotonicNanos,
  platform,
  readSignal,
  setCpuAffinity,
  signalFd,
  spawn,
  spawnWithFds,
  waitPid,
} from "nish:process"

/** The argument a worker is started with, its index after the `=`. */
export const PREFORK_WORKER_FLAG: string = "--nish-prefork-worker="
/**
 * The argument just before the worker flag when the worker has channels: the
 * descriptor of its supervisor channel, of its service channel, then in the
 * service worker of its end to each worker by index, comma-separated, `-1`
 * for none.
 */
export const PREFORK_CHANNELS_FLAG: string = "--nish-prefork-channels="
/**
 * The argument before the channels flag, or before the worker flag when there
 * is none, when the supervisor holds the listeners: the worker's listener's
 * descriptor, with a 0 before it when `listenFlags` was left unset. Read it with
 * `preforkListener`.
 */
export const PREFORK_LISTENER_FLAG: string = "--nish-prefork-listener="
/**
 * `PreforkConfig.listenFlags` until the program sets it: a bit above every
 * listen flag. With any other bit beside it, the program did choose.
 */
const LISTEN_FLAGS_UNSET: i32 = 65536
/**
 * The flag that hands a worker its UDP socket and the size of the steered
 * group, `<fd>,<N>`, before the listener flag, when `listenUdp` is on: read
 * it with `preforkUdpListener` and `preforkUdpCount`.
 */
export const PREFORK_UDP_FLAG: string = "--nish-prefork-udp="

/** What `preforkWith` answers in the supervisor once its workers are gone. */
export const PREFORK_STOPPED: i32 = -1
/**
 * What `preforkWith` answers when a worker could not be started, or when the
 * supervisor could not listen for SIGTERM, or was asked for a worker count it
 * cannot run with, and so starts none.
 */
export const PREFORK_SPAWN_FAILED: i32 = -2
/**
 * What `preforkWith` answers in the supervisor when `restart` is off and every
 * worker has exited.
 */
export const PREFORK_WORKERS_EXITED: i32 = -3

/** The supervisor's numbers; every one is checked by `preforkWith`. */
export class PreforkConfig {
  /** The address the listeners of `listenPort` bind. */
  listenHost: string = "0.0.0.0"
  /** Workers to start; 0 takes `NISH_WORKERS` or the platform's default. */
  workers: i32 = 0
  /** How often, in milliseconds, the supervisor reaps when nothing wakes it. */
  tickMs: i32 = 100
  /** The first wait before restarting a worker that died young. */
  backoffMs: i32 = 100
  /** The longest wait before a restart. */
  backoffCapMs: i32 = 5000
  /** A worker that exits within this many milliseconds of starting died young. */
  quickExitMs: i32 = 1000
  /** How long the workers get to exit after SIGTERM before SIGKILL. */
  graceMs: i32 = 5000
  /** The worker every other worker gets a socketpair to; -1 for none. */
  serviceWorker: i32 = -1
  /**
   * What every channel is: `NET_UNIX_STREAM` (1), or `NET_UNIX_SEQPACKET` (2),
   * which keeps each write one message but only Linux has. Stream is the
   * default because it works on Darwin too.
   */
  channelKind: i32 = 1
  /**
   * The port the supervisor binds one listener per worker on, 0 for any; -1,
   * the default, leaves each worker to bind its own.
   */
  listenPort: i32 = -1
  /** Their backlog. */
  listenBacklog: i32 = 1024
  /**
   * Their `tcpListenFlags` beyond `SO_REUSEPORT`, which is always set: 2 for
   * `TCP_NODELAY`, or 0 without it. Setting either is the program's own choice,
   * and nothing changes it afterwards. Left alone, small writes go as
   * `tcpListen` has them, so an `HttpHandler` may send the later writes of an
   * answer without waiting for the client. The default says so with a bit,
   * 65536, that no listen flag uses: `listenFlags |= 2` still asks for
   * `TCP_NODELAY`, and `listenFlags & 2` is 0 until something does. To turn
   * it off assign 0: `listenFlags &= ~2` leaves the default in place.
   * `tcpListenFlags` refuses that bit, so give it flags of your own.
   */
  listenFlags: i32 = LISTEN_FLAGS_UNSET
  /**
   * Start a worker that exited again. Off, a worker that exits stays gone,
   * and the supervisor returns once none is left.
   */
  restart: boolean = true
  /** Give each worker a socketpair to the supervisor (`preforkSupervise`). */
  supervisorChannels: boolean = false
  /**
   * Pin worker `k` to CPU `k` (`setCpuAffinity`), and with `listenPort`, steer
   * each connection to the listener of the CPU that received it, unless
   * `steer` is false. Linux only;
   * elsewhere the workers run unpinned. `k` is the CPU number, not the `k`-th
   * allowed CPU: under a mask that skips CPU `k`, worker `k` runs unpinned and
   * a connection received past the listeners falls back to the kernel's hash.
   */
  pin: boolean = false
  /**
   * With `pin` and `listenPort`, steer connections by CPU. False keeps the
   * workers pinned and leaves the choice of listener to the kernel's hash of
   * the connection's addresses: choose it when the clients' packets arrive on
   * fewer CPUs than there are workers, which steering would leave idle. Does
   * nothing without `pin`.
   */
  steer: boolean = true
  /**
   * With `listenPort`, also bind one UDP socket per worker on the same port,
   * before the TCP listeners, as a group the kernel steers by QUIC
   * connection ID (`udpBind` flag 4): a datagram goes to worker k when byte 0
   * of its destination connection ID is k, so a QUIC connection stays with
   * the worker that issued its IDs when the client's address changes. Linux
   * only, and at most 255 workers (more panics). Where the kernel refuses
   * the steering, the supervisor says so on stderr and runs one worker.
   */
  listenUdp: boolean = false
}

/** True when `s` is one or more ASCII digits and nothing else. */
const preforkDigits = (s: string): boolean => {
  if (s.length === 0 || s.length > 9) {
    return false
  }
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    const c: i32 = toI32(s.charCodeAt(i))
    if (c < 48 || c > 57) {
      return false
    }
  }
  return true
}

/**
 * How many workers to start: `env` (`NISH_WORKERS`, `null` when unset) when it
 * is a positive whole number, else `requested` when positive, else the
 * platform's default.
 *
 * @param requested the program's own choice, `PreforkConfig.workers`; 0 or
 *   less leaves it to the environment or the platform
 * @param env the raw `NISH_WORKERS` text, or `null` when it is unset; text
 *   that is not a positive whole number is ignored
 * @returns how many worker processes the supervisor starts, always 1 or more
 */
export const preforkWorkerCount = (requested: i32, env: string | null): i32 => {
  if (env !== null && preforkDigits(env)) {
    const n: i32 = parseInt(env)
    if (n > 0) {
      return n
    }
  }
  if (requested > 0) {
    return requested
  }
  if (platform !== "linux") {
    return 1
  }
  const cores: i32 = availableParallelism()
  return cores > 0 ? cores : 1
}

/**
 * The worker index `args` carries in its last element, or -1 when none.
 *
 * @param args the process's arguments, `process.argv`
 * @returns this worker's index, 0 to `N - 1`, or -1 in the supervisor (or any
 *   process not started by one)
 */
export const preforkIndex = (args: string[]): i32 => {
  const n: i32 = toI32(args.length)
  if (n < 2) {
    return -1
  }
  const last: string = args[n - 1]
  if (!last.startsWith(PREFORK_WORKER_FLAG)) {
    return -1
  }
  const digits: string = last.substring(PREFORK_WORKER_FLAG.length)
  return preforkDigits(digits) ? parseInt(digits) : -1
}

/**
 * `args` (`process.argv`) without the worker flag and the channels,
 * listener and UDP flags before it, the same in every process.
 *
 * @param args the process's arguments, `process.argv`
 * @returns a new list of the arguments the user gave, without the flags the
 *   supervisor appended, so a worker reads the same ones the supervisor did
 */
export const preforkArgs = (args: string[]): string[] => {
  // Unsigned: the count only falls while a flag is found below it, so it
  // never passes 0, and a wrapped `keep - 1` would only fail the range test.
  const n: u32 = toU32(args.length)
  let keep: u32 = n
  if (preforkIndex(args) >= 0) {
    keep = n - 1
    if (preforkArgIs(args, keep - 1, PREFORK_CHANNELS_FLAG)) {
      keep = keep - 1
    }
    if (preforkArgIs(args, keep - 1, PREFORK_LISTENER_FLAG)) {
      keep = keep - 1
    }
    if (preforkArgIs(args, keep - 1, PREFORK_UDP_FLAG)) {
      keep = keep - 1
    }
  }
  const out: string[] = []
  for (let i: u32 = 0; i < keep && i < toU32(args.length); i++) {
    out.push(args[i])
  }
  return out
}

/**
 * Whether `args[at]` is a flag the supervisor appended, starting with
 * `flag`. Index 0 is the program, which is never one, so it answers `false`
 * there as for an index outside `args`.
 */
const preforkArgIs = (args: string[], at: u32, flag: string): boolean =>
  at > 0 && at < toU32(args.length) && args[at].startsWith(flag)

/** Field `at` of the channels flag in a worker's `args`, or -1. */
const preforkChannel = (args: string[], at: i32): i32 => {
  const n: i32 = toI32(args.length)
  if (preforkIndex(args) < 0 || n < 3) {
    return -1
  }
  const flag: string = args[n - 2]
  if (!flag.startsWith(PREFORK_CHANNELS_FLAG)) {
    return -1
  }
  let rest: string = flag.substring(PREFORK_CHANNELS_FLAG.length)
  for (let k: i32 = 0; k < at; k++) {
    const comma: i32 = toI32(rest.indexOf(","))
    if (comma < 0) {
      return -1
    }
    rest = rest.substring(toI64(comma) + 1)
  }
  const comma = rest.indexOf(",")
  const field: string = comma < 0 ? rest : rest.substring(0, comma)
  return preforkDigits(field) ? parseInt(field) : -1
}

/**
 * In a worker, its end of its supervisor channel; -1 when it has none.
 *
 * @param args the worker's arguments, `process.argv`
 * @returns the descriptor the worker talks to the supervisor through, or -1
 *   without `supervisorChannels` or outside a worker
 */
export const preforkSupervisorChannel = (args: string[]): i32 => preforkChannel(args, 0)

/**
 * In a worker, its end of its channel to the service worker; -1 in the service worker or when none.
 *
 * @param args the worker's arguments, `process.argv`
 * @returns the descriptor this worker reaches the service worker through, or -1
 */
export const preforkServiceChannel = (args: string[]): i32 => preforkChannel(args, 1)

/**
 * In the service worker, its end of the channel to worker `index`; -1 for itself or elsewhere.
 *
 * @param args the service worker's arguments, `process.argv`
 * @param index the other worker whose channel to look up, 0 to `N - 1`
 * @returns the descriptor the service worker reaches worker `index` through,
 *   or -1 for its own index, an index out of range, or any other process
 */
export const preforkServiceChannelOf = (args: string[], index: i32): i32 =>
  index < 0 || index > 2147483645 ? -1 : preforkChannel(args, 2 + index)

/**
 * What comes before the descriptor in the listener flag when `listenFlags` was
 * left unset. A plain number never starts with it, and a worker built before
 * it existed still reads the descriptor.
 */
const PREFORK_LISTENER_DEFAULT: string = "0"

/**
 * In a worker, the listener the supervisor bound for it (`listenPort`); -1 when none.
 *
 * With `listenFlags` unset it also marks the listener as one `tcpListen`
 * opened (`NET_TCP_JOINABLE`): that mark belongs to a process, so it does not
 * cross with the descriptor. Call it before setting `NET_TCP_NODELAY` on the
 * listener; a later call does not undo that choice.
 *
 * @param args the worker's arguments, `process.argv`
 * @returns the listening socket's descriptor to serve instead of binding one,
 *   or -1 when the worker should bind its own
 */
export const preforkListener = (args: string[]): i32 => {
  if (preforkIndex(args) < 0) {
    return -1
  }
  // From the second-last argument back to the fourth-last, stopping before
  // the program at 0; unsigned, so a short list wraps `at` out of range.
  const n: u32 = toU32(args.length)
  for (let at: u32 = n - 2; at + 3 >= n && at > 0 && at < toU32(args.length); at--) {
    const flag: string = args[at]
    if (flag.startsWith(PREFORK_LISTENER_FLAG)) {
      const value: string = flag.substring(PREFORK_LISTENER_FLAG.length)
      if (!preforkDigits(value)) {
        return -1
      }
      const fd: i32 = parseInt(value)
      if (value.length > 1 && value.startsWith(PREFORK_LISTENER_DEFAULT)) {
        // A refusal leaves the listener unmarked, which only keeps the writes
        // of its connections as the kernel's defaults have them.
        netSetOption(fd, NET_TCP_JOINABLE, 1)
      }
      return fd
    }
  }
  return -1
}

/** The most workers a steered UDP group may have: the steering reads one byte. */
const PREFORK_UDP_MAX: i32 = 255

/**
 * Field `at` (0 the descriptor, 1 the count) of a worker's well-formed UDP
 * flag, `<fd>,<N>` with N from 1 to `PREFORK_UDP_MAX`; -1 without one.
 */
const preforkUdpField = (args: string[], at: i32): i32 => {
  if (preforkIndex(args) < 0) {
    return -1
  }
  // As in `preforkListener`, one argument further back.
  const n: u32 = toU32(args.length)
  for (let i: u32 = n - 2; i + 4 >= n && i > 0 && i < toU32(args.length); i--) {
    const flag: string = args[i]
    if (flag.startsWith(PREFORK_UDP_FLAG)) {
      const value: string = flag.substring(PREFORK_UDP_FLAG.length)
      const comma: i32 = toI32(value.indexOf(","))
      if (comma < 0 || comma > toI32(value.length)) {
        return -1
      }
      const fd: string = value.substring(0, comma)
      const size: string = value.substring(toI64(comma) + 1)
      if (!preforkDigits(fd) || !preforkDigits(size)) {
        return -1
      }
      const count: i32 = parseInt(size)
      if (count < 1 || count > PREFORK_UDP_MAX) {
        return -1
      }
      return at === 0 ? parseInt(fd) : count
    }
  }
  return -1
}

/**
 * In a worker, the UDP socket the supervisor bound for it (`listenUdp`); -1
 * when none, or when the flag is not the supervisor's `<fd>,<N>`.
 *
 * @param args the worker's arguments, `process.argv`
 * @returns the bound UDP socket's descriptor to serve QUIC on, or -1
 */
export const preforkUdpListener = (args: string[]): i32 => preforkUdpField(args, 0)

/**
 * In a worker, how many workers share its steered UDP port (`listenUdp`): the
 * `QuicServerConfig.workerCount` to pair with `preforkIndex` as its
 * `workerIndex`. 0 exactly when `preforkUdpListener` answers -1.
 *
 * @param args the worker's arguments, `process.argv`
 * @returns the group's size, 1 to 255, or 0 without a UDP socket
 */
export const preforkUdpCount = (args: string[]): i32 => {
  const count: i32 = preforkUdpField(args, 1)
  return count > 0 ? count : 0
}

/**
 * A port on `host` that no UDP or TCP socket holds, for a group asked for port
 * 0; a negative errno when a plain UDP socket cannot bind, -98 (`EADDRINUSE`)
 * after 16 ports whose TCP side was taken. The port of a plain UDP bind,
 * closed again: Linux gives a port-0 bind with `SO_REUSEPORT` a port another
 * reuseport socket of the same user may hold, and the two groups would become
 * one, each handed the other's datagrams. Between this close and the group's
 * bind another process can still take the port; a plain bind there makes the
 * group's fail, and only a reuseport bind at that instant to that one port
 * joins it.
 */
const preforkFreePort = (host: string): i32 => {
  for (let k: i32 = 0; k < 16; k++) {
    const probe: i32 = udpBind(host, 0, 0)
    if (probe < 0) {
      return probe
    }
    const port: i32 = netLocalPort(probe)
    // Flags 0, not SO_REUSEPORT, which would succeed beside a same-user listener.
    const listener: i32 = port > 0 ? tcpListenFlags(host, port, 1, 0) : -1
    if (listener >= 0) {
      netClose(listener)
    }
    netClose(probe)
    if (port <= 0) {
      return port < 0 ? port : -22
    }
    if (listener >= 0) {
      return port
    }
  }
  return -98
}

/**
 * The UDP group of `listenUdp`, socket i for worker i, bound before anything
 * else on the port: steered by connection ID (`udpBind` flag 4 with the count
 * in bits 8 to 15) for more than one worker. When the kernel refuses the
 * steering, one plain socket and a line on stderr, so the supervisor runs one
 * worker; empty, with a line on stderr and nothing left bound, when even that
 * cannot bind.
 */
const preforkBindUdp = (config: PreforkConfig, count: i32): i32[] => {
  const host: string = config.listenHost
  const out: i32[] = []
  // Flag 1 (SO_REUSEPORT) and 4 (steer), the group's size in bits 8 to 15.
  const steered: i32 = (count << 8) | 4 | 1
  const asked: i32 = config.listenPort === 0 ? preforkFreePort(host) : config.listenPort
  if (asked < 0) {
    console.error(`nish/net/prefork: cannot find a free UDP and TCP port on ${host} (${asked})`)
    return out
  }
  const first: i32 = udpBind(host, asked, count > 1 ? steered : 1)
  if (first < 0 && count > 1) {
    const plain: i32 = udpBind(host, asked, 1)
    if (plain >= 0) {
      console.error(`nish/net/prefork: QUIC steering refused (${first}), running one worker`)
      out.push(plain)
      return out
    }
  }
  if (first < 0) {
    console.error(`nish/net/prefork: cannot bind UDP ${host}:${asked} (${first})`)
    return out
  }
  out.push(first)
  const port: i32 = asked
  for (let i: i32 = 1; i < count; i++) {
    const fd: i32 = udpBind(host, port, steered)
    if (fd < 0) {
      console.error(`nish/net/prefork: cannot bind UDP ${host}:${port} (${fd})`)
      for (const x of out) {
        netClose(x)
      }
      return []
    }
    out.push(fd)
  }
  return out
}

/** Milliseconds on the monotonic clock. */
const preforkNowMs = (): i64 => monotonicNanos() / 1000000

// The clock in milliseconds lies within 2^63 / 10^6 of 0, about 9.2 * 10^12,
// so a sum or difference of two such times, or of one and an i32, is far
// inside the i64 range. The helpers below still hold a result at the range's
// ends rather than overflow, so that the bounds prover sees no sum that can:
// two values whose sum or difference cannot leave the range are worked in
// `i64`, and two that could are worked as magnitudes in `u64`, where they are
// below 2^64 and so exact, and held below 2^63 before they are read back.

/** `now` plus `ms` milliseconds. */
const preforkAfter = (now: i64, ms: i32): i64 => {
  const n: i64 = toI64(ms)
  if (now >= 0) {
    if (n < 0) {
      return now + n
    }
    const sum: u64 = toU64(now) + toU64(n)
    return toI64(preforkBelow2p63(sum))
  }
  if (n >= 0) {
    return now + n
  }
  // `now + n` is `-1 - ((-1 - now) + (-1 - n) + 1)`.
  const past: u64 = toU64(-1 - now) + toU64(-1 - n) + toU64(1)
  const k: i64 = toI64(preforkBelow2p63(past))
  if (k < 0) {
    // Not taken: `k` is below 2^63. The test is what proves `-1 - k` fits.
    return -1
  }
  return -1 - k
}

/** The milliseconds from `then` to `now`. */
const preforkSince = (now: i64, then: i64): i64 => {
  if (now >= 0) {
    if (then >= 0) {
      return now - then
    }
    const sum: u64 = toU64(now) + toU64(-1 - then) + toU64(1)
    return toI64(preforkBelow2p63(sum))
  }
  if (then < 0) {
    return now - then
  }
  // `now - then` is `-1 - ((-1 - now) + then)`.
  const past: u64 = toU64(-1 - now) + toU64(then)
  const k: i64 = toI64(preforkBelow2p63(past))
  if (k < 0) {
    // Not taken: `k` is below 2^63. The test is what proves `-1 - k` fits.
    return -1
  }
  return -1 - k
}

/** `x`, or 2^63 - 1 where `x` is larger: the most an `i64` holds. */
const preforkBelow2p63 = (x: u64): u64 => {
  const most: u64 = (toU64(1) << toU64(63)) - toU64(1)
  if (x > most) {
    return most
  }
  return x
}

/** The signals the supervisor stops its workers with. */
const PREFORK_SIGTERM: i32 = 15
const PREFORK_SIGKILL: i32 = 9

/** One worker's slot in the supervisor. */
class PreforkSlot {
  /**
   * When the running worker started, or when the waiting one may start.
   *
   * @internal Read and set by `PreforkSupervisor`'s start, backoff and restart to time a worker's restart.
   */
  at: i64 = 0
  /**
   * The running worker's pid, 0 while it waits to be started again.
   *
   * @internal Read by `PreforkSupervisor` to match a reaped child to its slot and to signal it.
   */
  pid: i32 = 0
  /**
   * The wait before the last restart, 0 after a worker that ran long.
   *
   * @internal Read and set by `PreforkSupervisor.backoff` to double the wait after a quick exit.
   */
  delay: i32 = 0
  /**
   * The worker exited with `restart` off, and is never started again.
   *
   * @internal Read by `PreforkSupervisor`'s restarts so a worker that exited with `restart` off stays gone.
   */
  gone: boolean = false
  /**
   * The supervisor's end of the worker's channel, -1 when it has none.
   *
   * @internal Read by `preforkSupervise` to hand the end to the program's callback, and closed by `PreforkSupervisor.closeChannel`.
   */
  channel: i32 = -1
}

/** The supervisor's state while it runs. */
class PreforkSupervisor {
  private config: PreforkConfig
  /**
   * The executable each worker is spawned from: `/proc/self/exe` resolved on
   * Linux, else the program's first argument.
   *
   * @internal Read by `preforkSupervise` to name the program when its first
   *   start fails.
   */
  program: string
  private args: string[]
  /**
   * One slot per worker, by index.
   *
   * @internal Read by `preforkSupervise` to find a worker's channel from the
   *   token its readiness event carries.
   */
  slots: PreforkSlot[]
  /** While the group starts: each worker's end to the service worker, -1 for none. */
  private toService: i32[]
  /** While the group starts: the service worker's end to each worker, -1 for none. */
  private fromWorkers: i32[]
  /** When a group still running gets SIGKILL. */
  private cascadeAt: i64 = 0
  /**
   * How many workers are running now, started and not yet reaped.
   *
   * @internal Read by `preforkSupervise` to see when, with `restart` off,
   *   every worker has exited.
   */
  running: u32 = 0
  /** The readiness loop each supervisor channel is added to. */
  private loop: i32
  /** `config.serviceWorker`: with it at 0 or above, the workers are one group. */
  private service: i32
  /** The group is being stopped, to be started again once none of it is left. */
  private cascading: boolean = false
  /** Worker i's listener at i, held for the whole run; empty without `listenPort`. */
  private listeners: i32[]
  /**
   * Worker i's UDP socket at i, held for the whole run so its index in the
   * steered group never moves; empty without `listenUdp`.
   */
  private udp: i32[]

  /**
   * A supervisor with one empty slot per worker and no worker started yet.
   *
   * @param config the checked settings it runs by, kept and read throughout
   * @param args the supervisor's own arguments, `process.argv`, which every
   *   worker is started with
   * @param count how many workers to keep running
   * @param loop the readiness loop each supervisor channel is added to; the
   *   caller owns and closes it
   * @param udp the UDP group `preforkBindUdp` bound, one per worker, kept and
   *   closed with the listeners; empty without `listenUdp`
   */
  constructor(config: PreforkConfig, args: string[], count: i32, loop: i32, udp: i32[]) {
    this.config = config
    this.loop = loop
    this.udp = udp
    this.service = config.serviceWorker
    this.toService = []
    this.fromWorkers = []
    this.listeners = []
    this.args = preforkArgs(args)
    const self: string = platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr("") : ""
    // With no arguments there is no program to name, and `spawn` refuses the
    // empty one, so the first start fails as `PREFORK_SPAWN_FAILED`.
    const own: string[] = this.args
    let program: string = ""
    if (self.length > 0) {
      program = self
    } else if (own.length > 0) {
      program = own[0]
    }
    this.program = program
    this.slots = []
    // No end yet; typed so an f64 build still pushes an i32.
    const none: i32 = -1
    for (let i: i32 = 0; i < count; i++) {
      this.slots.push(new PreforkSlot())
      this.toService.push(none)
      this.fromWorkers.push(none)
    }
  }

  /**
   * Start worker `index` with its channel ends, the service ones from
   * `pairs`; false when a socketpair, the loop or the spawn refused it.
   */
  private start(index: i32): boolean {
    // Every caller passes a slot's index, and the per-worker arrays are made
    // one entry per slot, so this refuses nothing; it is what lets the
    // prover see each lookup below is in range.
    const slots: PreforkSlot[] = this.slots
    const toService: i32[] = this.toService
    const udp: i32[] = this.udp
    const listeners: i32[] = this.listeners
    if (index < 0 || index >= toI32(slots.length) || index >= toI32(toService.length)) {
      return false
    }
    if (
      (udp.length > 0 && index >= toI32(udp.length)) ||
      (listeners.length > 0 && index >= toI32(listeners.length))
    ) {
      return false
    }
    // Read before any call, while the test above still covers each index.
    // The UDP and listener descriptors are lists of none or one, so an empty
    // array passes nothing on rather than a stand-in descriptor.
    const slot: PreforkSlot = slots[index]
    const serviceEnd: i32 = toService[index]
    const udpFd: i32[] = []
    if (index < toI32(udp.length)) {
      udpFd.push(udp[index])
    }
    const listenerFd: i32[] = []
    if (index < toI32(listeners.length)) {
      listenerFd.push(listeners[index])
    }
    const fds: i32[] = []
    let own: i32 = -1
    if (this.config.supervisorChannels) {
      const pair: i32[] = [-1, -1]
      if (unixSocketPair(this.config.channelKind, pair) !== 0 || pair.length < 2) {
        return false
      }
      // On the loop before the worker starts, so a refusal is a failed start.
      if (pollAdd(this.loop, pair[0], 1, toI32(toI64(index) + 1)) < 0) {
        netClose(pair[0])
        netClose(pair[1])
        return false
      }
      own = pair[0]
      fds.push(pair[1])
    }
    // Entry i of `fds` is the child's descriptor 3 + i.
    const fields: string[] = [own >= 0 ? "3" : "-1"]
    if (this.service >= 0 && index !== this.service) {
      fds.push(serviceEnd)
      fields.push(`${toU32(fds.length) + 2}`)
    } else if (this.service >= 0) {
      fields.push("-1")
      for (let i: i32 = 0; i < toI32(this.fromWorkers.length); i++) {
        if (i === index) {
          fields.push("-1")
        } else {
          fds.push(this.fromWorkers[i])
          fields.push(`${toU32(fds.length) + 2}`)
        }
      }
    }
    const argv: string[] = [this.program]
    for (let i: i32 = 1; i < toI32(this.args.length); i++) {
      argv.push(this.args[i])
    }
    const channels: boolean = fds.length > 0
    for (const fd of udpFd) {
      fds.push(fd)
      argv.push(`${PREFORK_UDP_FLAG}${toU32(fds.length) + 2},${udp.length}`)
    }
    for (const fd of listenerFd) {
      fds.push(fd)
      const mark: string = this.config.listenFlags === LISTEN_FLAGS_UNSET ? PREFORK_LISTENER_DEFAULT : ""
      argv.push(`${PREFORK_LISTENER_FLAG}${mark}${toU32(fds.length) + 2}`)
    }
    if (channels) {
      argv.push(`${PREFORK_CHANNELS_FLAG}${fields.join(",")}`)
    }
    argv.push(`${PREFORK_WORKER_FLAG}${index}`)
    const pid: i32 = fds.length > 0 ? spawnWithFds(argv, fds) : spawn(argv)
    if (own >= 0 && fds.length > 0) {
      netClose(fds[0])
    }
    if (pid <= 0) {
      if (own >= 0) {
        netClose(own)
      }
      return false
    }
    if (own >= 0) {
      slot.channel = own
    }
    slot.pid = pid
    slot.at = preforkNowMs()
    this.running = this.running + 1
    return true
  }

  /** The slot `pid` ran in, or -1. */
  private find(pid: i32): i32 {
    for (let i: i32 = 0; i < toI32(this.slots.length); i++) {
      if (this.slots[i].pid === pid) {
        return i
      }
    }
    return -1
  }

  /**
   * Give `slot` the time it may start again: at once after a worker that ran
   * at least `quickExitMs`, else, or when `failed` (`spawn` refused it), after
   * a wait that starts at `backoffMs` and doubles up to `backoffCapMs`.
   */
  private backoff(slot: PreforkSlot, now: i64, failed: boolean): void {
    if (failed || preforkSince(now, slot.at) < toI64(this.config.quickExitMs)) {
      const cap: i32 = this.config.backoffCapMs
      if (slot.delay === 0) {
        slot.delay = this.config.backoffMs
      } else {
        // Compared before doubling, so a cap near the i32 limit cannot overflow.
        // In 64 bits, which the prover can see holds any doubled i32; the
        // test above keeps the result within `cap`.
        const delay: i32 = slot.delay
        slot.delay = delay > cap / 2 ? cap : toI32(toI64(delay) * 2)
      }
    } else {
      slot.delay = 0
    }
    slot.at = preforkAfter(now, slot.delay)
  }

  /**
   * Reap every worker that has exited. Unless `stopping`, each one's slot is
   * given the time it may start again. A child that is not a worker (one the
   * program spawned itself before calling `preforkWith`) is reaped too, and
   * its status is discarded. Answers false when `waitPid` fails, which means
   * no child is left to wait for.
   *
   * @internal Called by `preforkSupervise` on every tick, and by `stop`.
   */
  reap(stopping: boolean): boolean {
    while (this.running > 0) {
      const done: i32[] = waitPid(-1, 1)
      // `waitPid` answers two entries; an answer with none is a failure.
      let pid: i32 = 0
      if (done.length > 0) {
        pid = done[0]
      } else {
        return false
      }
      if (pid === -4) {
        continue
      }
      if (pid <= 0) {
        return pid === 0
      }
      const index: i32 = this.find(pid)
      if (index < 0 || index >= toI32(this.slots.length)) {
        continue
      }
      const slot: PreforkSlot = this.slots[index]
      this.running = this.running - 1
      slot.pid = 0
      this.closeChannel(slot)
      if (!this.config.restart) {
        slot.gone = true
      } else if (!stopping) {
        const now: i64 = preforkNowMs()
        if (this.cascading) {
          // Stopped with its group, so it waits only on the group.
          slot.at = now
        } else {
          this.backoff(slot, now, false)
          if (this.service >= 0) {
            this.cascade(now)
          }
        }
      }
    }
    return true
  }

  /**
   * Close the supervisor's end of `slot`'s channel, which takes it off the loop.
   *
   * @internal Called by `preforkSupervise` after a channel hangs up.
   */
  closeChannel(slot: PreforkSlot): void {
    if (slot.channel >= 0) {
      netClose(slot.channel)
      slot.channel = -1
    }
  }

  /** Stop the group so it starts again whole: SIGTERM now, SIGKILL after `graceMs`. */
  private cascade(now: i64): void {
    this.cascading = true
    this.cascadeAt = preforkAfter(now, this.config.graceMs)
    this.signal(PREFORK_SIGTERM)
  }

  /**
   * SIGKILL a stopping group that outlived `graceMs`, again each `graceMs`.
   *
   * @internal Called by `preforkSupervise` on every tick.
   */
  escalate(): void {
    if (!this.cascading || this.running <= 0) {
      return
    }
    const now: i64 = preforkNowMs()
    if (now >= this.cascadeAt) {
      this.cascadeAt = preforkAfter(now, this.config.graceMs)
      this.signal(PREFORK_SIGKILL)
    }
  }

  /** A pair from each worker to the service worker; false when one failed. */
  private pairs(): boolean {
    // Made afresh by push, one entry per slot: a failure leaves the ends made
    // so far in place for `closePairs`, and `start` refuses a worker past them.
    const toService: i32[] = []
    const fromWorkers: i32[] = []
    this.toService = toService
    this.fromWorkers = fromWorkers
    // No end; typed so an f64 build still pushes an i32.
    const none: i32 = -1
    for (let i: i32 = 0; i < toI32(this.slots.length); i++) {
      if (i === this.service) {
        toService.push(none)
        fromWorkers.push(none)
      } else {
        const pair: i32[] = [-1, -1]
        if (unixSocketPair(this.config.channelKind, pair) !== 0 || pair.length < 2) {
          return false
        }
        const toEnd: i32 = pair[0]
        const fromEnd: i32 = pair[1]
        toService.push(toEnd)
        fromWorkers.push(fromEnd)
      }
    }
    return true
  }

  /** Close every end `pairs` made: the workers hold their copies now. */
  private closePairs(): void {
    for (let i: i32 = 0; i < toI32(this.toService.length); i++) {
      if (this.toService[i] >= 0) {
        netClose(this.toService[i])
        this.toService[i] = -1
      }
    }
    for (let i: i32 = 0; i < toI32(this.fromWorkers.length); i++) {
      if (this.fromWorkers[i] >= 0) {
        netClose(this.fromWorkers[i])
        this.fromWorkers[i] = -1
      }
    }
  }

  /**
   * With a service worker: once no worker of the group runs and the latest
   * slot's time has come, start them all on fresh pairs. A failure answers
   * false when `first`; otherwise it backs off the slot that failed and stops
   * the workers it started, to be tried again whole.
   */
  private restartGroup(first: boolean): boolean {
    if (this.running > 0) {
      return true
    }
    const now: i64 = preforkNowMs()
    let due: i64 = 0
    let waiting = false
    for (const v of this.slots) {
      if (!v.gone) {
        waiting = true
        due = v.at > due ? v.at : due
      }
    }
    if (!waiting || due > now) {
      return true
    }
    this.cascading = false
    let failed: i32 = this.pairs() ? -1 : this.service
    for (let i: i32 = 0; i < toI32(this.slots.length) && failed < 0; i++) {
      if (!this.start(i)) {
        failed = i
      }
    }
    this.closePairs()
    if (failed < 0) {
      return true
    }
    if (first) {
      return false
    }
    console.error(`nish/net/prefork: cannot restart the workers at worker ${failed}`)
    if (failed < toI32(this.slots.length)) {
      this.backoff(this.slots[failed], now, true)
    }
    this.cascade(now)
    return true
  }

  /**
   * Start every waiting worker whose time has come. When `first`, answer false
   * at the first `spawn` that fails; otherwise a failed start waits on the
   * same backoff as a worker that exited at once, and the answer is true.
   *
   * @internal Called by `preforkSupervise` for the first start and on every tick.
   */
  restart(first: boolean): boolean {
    if (this.service >= 0) {
      return this.restartGroup(first)
    }
    const now: i64 = preforkNowMs()
    for (let i: i32 = 0; i < toI32(this.slots.length); i++) {
      const slot: PreforkSlot = this.slots[i]
      if (slot.pid === 0 && !slot.gone && slot.at <= now && !this.start(i)) {
        if (first) {
          return false
        }
        console.error(`nish/net/prefork: cannot restart worker ${i}`)
        this.backoff(slot, now, true)
      }
    }
    return true
  }

  /**
   * One listener per worker, in index order, which is the order steering
   * counts CPUs in; false, with the ones made closed, when one cannot bind.
   *
   * @internal Called by `preforkSupervise` before the first start when `listenPort` is set.
   */
  listen(steer: boolean): boolean {
    const config: PreforkConfig = this.config
    const flags: i32 = (config.listenFlags & 2) | 1 | (steer ? 4 : 0)
    // With `listenUdp`, port 0 was chosen by the UDP group, bound first.
    let port: i32 =
      config.listenPort === 0 && this.udp.length > 0 ? netLocalPort(this.udp[0]) : config.listenPort
    if (config.listenPort === 0 && this.udp.length > 0 && port <= 0) {
      console.error(`nish/net/prefork: cannot read the UDP port bound (${port})`)
      this.closeListeners()
      return false
    }
    for (let i: i32 = 0; i < toI32(this.slots.length); i++) {
      const fd: i32 = tcpListenFlags(config.listenHost, port, config.listenBacklog, flags)
      if (fd < 0) {
        console.error(`nish/net/prefork: cannot listen on ${config.listenHost}:${port} (${fd})`)
        this.closeListeners()
        return false
      }
      this.listeners.push(fd)
      if (port === 0) {
        port = netLocalPort(fd)
      }
    }
    return true
  }

  /**
   * Close the listeners `listen` made.
   *
   * @internal Called by `preforkSupervise` once the workers are stopped.
   */
  closeListeners(): void {
    for (const listener of this.listeners) {
      netClose(listener)
    }
    this.listeners = []
    for (const item of this.udp) {
      netClose(item)
    }
    this.udp = []
  }

  /** Send `sig` to every running worker. */
  private signal(sig: i32): void {
    for (const el of this.slots) {
      if (el.pid > 0) {
        kill(el.pid, sig)
      }
    }
  }

  /**
   * SIGTERM, reap until `graceMs` or a second signal, SIGKILL, reap until no
   * worker is left. Two signals that arrive before the supervisor reads the
   * first count as the second here too. Every reap goes through `reap`, so a
   * child that is not a worker is skipped in both phases, and the SIGKILL
   * phase ends only when the last worker is reaped or no child is left. The
   * supervisor's channel ends are closed first, so only `signals` wakes it.
   *
   * @internal Called by `preforkSupervise` once, on shutdown.
   */
  stop(loop: i32, signals: i32, ready: i32[]): void {
    for (const x of this.slots) {
      this.closeChannel(x)
    }
    this.signal(PREFORK_SIGTERM)
    const deadline: i64 = preforkNowMs() + toI64(this.config.graceMs)
    this.reap(true)
    let forced = false
    while (this.running > 0 && !forced && preforkNowMs() < deadline) {
      const n: i32 = pollWait(loop, ready, this.config.tickMs)
      if (n > 0) {
        readSignal(signals)
        forced = true
      }
      this.reap(true)
    }
    if (this.running > 0) {
      this.signal(PREFORK_SIGKILL)
      while (this.reap(true) && this.running > 0) {
        if (pollWait(loop, ready, this.config.tickMs) > 0) {
          readSignal(signals)
        }
      }
    }
  }
}

/** The first field of `config` the supervisor cannot run with, or "" when none. */
const preforkInvalid = (config: PreforkConfig): string => {
  if (config.workers < 0) {
    return "workers below 0"
  }
  if (config.tickMs <= 0) {
    return "tickMs not above 0"
  }
  if (config.backoffMs <= 0 || config.backoffCapMs < config.backoffMs) {
    return "backoffMs not above 0 or above backoffCapMs"
  }
  if (config.quickExitMs < 0 || config.graceMs < 0) {
    return "quickExitMs or graceMs below 0"
  }
  if (config.channelKind !== NET_UNIX_STREAM && config.channelKind !== NET_UNIX_SEQPACKET) {
    return "channelKind not NET_UNIX_STREAM or NET_UNIX_SEQPACKET"
  }
  const channels = config.supervisorChannels || config.serviceWorker >= 0
  if (channels && config.channelKind === NET_UNIX_SEQPACKET && platform !== "linux") {
    return "channelKind NET_UNIX_SEQPACKET: seqpacket channels need Linux"
  }
  if (config.serviceWorker < -1) {
    return "serviceWorker below -1"
  }
  if (config.listenPort < -1 || config.listenPort > 65535) {
    return "listenPort not -1 or 0..65535"
  }
  if (config.listenBacklog <= 0) {
    return "listenBacklog not above 0"
  }
  // Every bit but `TCP_NODELAY` and the one that says nobody chose.
  if ((config.listenFlags & ~(LISTEN_FLAGS_UNSET | 2)) !== 0) {
    return "listenFlags not 0 or 2"
  }
  if (config.listenUdp && config.listenPort < 0) {
    return "listenUdp without listenPort"
  }
  return ""
}

/** Read and drop what a channel holds: `preforkWith`'s callback. */
const preforkDiscard = (buf: u8[], _index: i32, fd: i32, _events: i32): void => {
  while (netRead(fd, buf, 0, toI32(buf.length)) > 0) {
    // Dropped.
  }
}

/**
 * In a worker, its index. In the supervisor, run the workers until SIGTERM or
 * SIGINT and answer `PREFORK_STOPPED`; with `restart` off, also until every
 * worker has exited, answering `PREFORK_WORKERS_EXITED`; or
 * `PREFORK_SPAWN_FAILED` when a worker's
 * first start failed (those already started are stopped first) or no signal
 * listener could be made (no worker is started). Panics on a config
 * `preforkInvalid` names a field of. A worker count it cannot run with, a
 * `serviceWorker` not below it, `pin` past the CPUs or `listenUdp` past 255,
 * is no panic: `NISH_WORKERS` replaces `workers`, so it answers
 * `PREFORK_SPAWN_FAILED` as `preforkSupervise` does. Supervisor channels are
 * read and dropped; `preforkSupervise` hands them to the program.
 *
 * @param args the process's arguments, `process.argv`
 * @param config the supervisor's settings, every field checked (a bad one
 *   panics) in the supervisor and each worker alike; past that check a
 *   worker reads only `pin`
 * @returns in a worker, its index at once; in the supervisor, once it is done,
 *   `PREFORK_STOPPED`, `PREFORK_WORKERS_EXITED` or `PREFORK_SPAWN_FAILED`
 */
export const preforkWith = (args: string[], config: PreforkConfig): i32 => {
  const buf: u8[] = new Array<u8>(512)
  return preforkSupervise(args, config, buf, preforkDiscard)
}

/**
 * `preforkWith` for a caller built without `--allow-panics`: a config that
 * breaks `preforkSupervise`'s contract is answered as `Err`, naming the field
 * and the limit it passed, before any worker starts, rather than a panic.
 * A worker count it cannot run with is no `Err`, since `NISH_WORKERS`
 * replaces `workers`: it answers `Ok(PREFORK_SPAWN_FAILED)`, as `preforkWith`
 * does.
 *
 * @param args the process's arguments, `process.argv`
 * @param config the supervisor's settings, checked in the supervisor and
 *   each worker alike as `preforkWith` checks them
 * @returns `Ok` with what `preforkWith` answers (a worker's index, or the
 *   supervisor's `PREFORK_STOPPED`, `PREFORK_WORKERS_EXITED` or
 *   `PREFORK_SPAWN_FAILED`), or `Err` with why the config was refused
 */
export const tryPreforkWith = (args: string[], config: PreforkConfig): Result<i32, string> => {
  const buf: u8[] = new Array<u8>(512)
  return preforkRun(args, config, buf, preforkDiscard)
}

/** Says on stderr why the worker count cannot run, and answers `PREFORK_SPAWN_FAILED`. */
const preforkRefuseCount = (why: string): Result<i32, string> => {
  console.error(`nish/net/prefork: ${why}`)
  return Ok(PREFORK_SPAWN_FAILED)
}

/**
 * `preforkSupervise`, answering a config that breaks its contract as `Err`
 * with the reason, before any worker starts, where `preforkSupervise` panics,
 * and a worker count it cannot run with as `PREFORK_SPAWN_FAILED`.
 */
const preforkRun = <S>(
  args: string[],
  config: PreforkConfig,
  state: S,
  onChannel: (state: S, index: i32, fd: i32, events: i32) => void
): Result<i32, string> => {
  const invalid: string = preforkInvalid(config)
  if (invalid !== "") {
    return Err(invalid)
  }
  const pin: boolean = config.pin && platform === "linux"
  const index: i32 = preforkIndex(args)
  if (index >= 0) {
    const pinned: i32 = pin ? setCpuAffinity(index) : 0
    if (pinned < 0) {
      console.error(`nish/net/prefork: worker ${index} runs unpinned (${pinned})`)
    }
    return Ok(index)
  }
  // Past `preforkInvalid` the count can come from NISH_WORKERS or the cores
  // the machine has, so a count the config cannot run with is the
  // environment's, not the program's: it is said on stderr and answered as
  // `PREFORK_SPAWN_FAILED`, before anything is opened, rather than an `Err`.
  let count: i32 = preforkWorkerCount(config.workers, getenv("NISH_WORKERS"))
  if (config.listenUdp && count > PREFORK_UDP_MAX) {
    return preforkRefuseCount(`listenUdp with ${count} workers, above ${PREFORK_UDP_MAX}`)
  }
  // A held listener is one more descriptor for every worker, the service one
  // too, and a held UDP socket one more again.
  let fdMax: i32 = 64
  if (config.listenPort >= 0 && config.listenUdp) {
    fdMax = 62
  } else if (config.listenPort >= 0 || config.listenUdp) {
    fdMax = 63
  }
  if (config.serviceWorker >= count || (config.serviceWorker >= 0 && count > fdMax)) {
    return preforkRefuseCount(`serviceWorker not below ${count} workers, or above ${fdMax} workers`)
  }
  const cpus: i32 = pin ? availableParallelism() : 0
  if (pin && count > cpus) {
    return preforkRefuseCount(`pin with ${count} workers on ${cpus} CPUs`)
  }
  if (config.pin && !pin) {
    console.error("nish/net/prefork: pinning needs Linux; the workers run unpinned")
  }
  const signals: i32 = signalFd()
  const loop: i32 = pollCreate()
  if (signals < 0 || loop < 0 || pollAdd(loop, signals, 1, 0) < 0) {
    // `signals` is the process's one signal pipe, which every later
    // `signalFd()` answers, so only the loop is closed.
    console.error("nish/net/prefork: cannot listen for SIGTERM")
    if (loop >= 0) {
      netClose(loop)
    }
    return Ok(PREFORK_SPAWN_FAILED)
  }
  // The UDP group first: a refused steering runs one worker, so it decides
  // the count everything after it is made for.
  const udp: i32[] = config.listenUdp ? preforkBindUdp(config, count) : []
  if (config.listenUdp && udp.length === 0) {
    netClose(loop)
    return Ok(PREFORK_SPAWN_FAILED)
  }
  if (config.listenUdp) {
    count = toI32(udp.length)
  }
  // The one-worker fallback has no slot for a service worker past worker 0.
  if (config.serviceWorker >= count) {
    console.error(`nish/net/prefork: serviceWorker ${config.serviceWorker} with one worker, steering refused`)
    for (const x of udp) {
      netClose(x)
    }
    netClose(loop)
    return Ok(PREFORK_SPAWN_FAILED)
  }
  const supervisor = new PreforkSupervisor(config, args, count, loop, udp)
  if (config.listenPort >= 0 && !supervisor.listen(pin && config.steer)) {
    netClose(loop)
    return Ok(PREFORK_SPAWN_FAILED)
  }
  // Token 0 is the signal pipe, token i + 1 worker i's channel.
  // Pushed, not sized, so the length is never a product the prover must check.
  const ready: i32[] = []
  ready.push(0)
  ready.push(0)
  for (let i: i32 = 0; i < count; i++) {
    ready.push(0)
    ready.push(0)
  }
  let result: i32 = PREFORK_STOPPED
  if (!supervisor.restart(true)) {
    console.error(`nish/net/prefork: cannot start ${supervisor.program}`)
    result = PREFORK_SPAWN_FAILED
  } else {
    let running = true
    while (running) {
      const n: i32 = pollWait(loop, ready, config.tickMs)
      for (let k: i32 = 0; k < n; k++) {
        // Pair k is token and events; `pollWait` answers no more pairs than
        // `ready` holds, so the test only lets the prover see it.
        const at: u32 = toU32(k) * 2
        const next: u32 = at + 1
        if (at >= toU32(ready.length)) {
          break
        }
        const token: i32 = ready[at]
        if (next >= toU32(ready.length)) {
          break
        }
        const events: i32 = ready[next]
        if (token === 0) {
          readSignal(signals)
          running = false
        } else if (token > 0 && token <= toI32(supervisor.slots.length)) {
          // Worker i's channel carries token i + 1; a token past the slots is
          // none of the supervisor's, so it is skipped.
          const worker: i32 = token - 1
          const slot: PreforkSlot = supervisor.slots[worker]
          if (slot.channel >= 0) {
            onChannel(state, worker, slot.channel, events)
            if ((events & 4) !== 0) {
              supervisor.closeChannel(slot)
            }
          }
        }
      }
      if (running) {
        supervisor.reap(false)
        if (!config.restart && supervisor.running === 0) {
          result = PREFORK_WORKERS_EXITED
          running = false
        }
        supervisor.escalate()
        supervisor.restart(false)
      }
    }
  }
  supervisor.stop(loop, signals, ready)
  supervisor.closeListeners()
  netClose(loop)
  return Ok(result)
}

/**
 * `preforkWith`, calling `onChannel(state, index, fd, events)` in the
 * supervisor whenever worker `index`'s supervisor channel `fd` is readable or
 * hung up: `events` is `pollWait`'s, 1 readable and 4 added on a hang-up or
 * error. The callback reads what is waiting, since an end left readable wakes
 * the loop again at once, and may write back, but never closes `fd`: the
 * supervisor closes it after a hang-up, when the worker is reaped and when it
 * stops, and a restarted worker comes with a new one.
 *
 * Panics, besides, through `preforkInvalid`, on seqpacket channels off
 * Linux. A worker count the supervisor cannot run with answers
 * `PREFORK_SPAWN_FAILED` before anything opens, saying why on stderr, since
 * NISH_WORKERS or the machine's cores can set it: a `serviceWorker` not below
 * the count, or a count above 64 with a service worker (63 with
 * `listenPort`), the most `spawnWithFds` hands one child; `pin`, on Linux,
 * with more workers than `availableParallelism()`; and `listenUdp` with more
 * than 255 workers (62 with a service worker). A listener or UDP socket that
 * cannot bind, or a refused steering that leaves one worker beside a
 * `serviceWorker` past 0, answers `PREFORK_SPAWN_FAILED` the same way.
 *
 * @param args the process's arguments, `process.argv`
 * @param config the supervisor's settings, every field checked (a bad one
 *   panics) in the supervisor and each worker alike; past that check a
 *   worker reads only `pin`
 * @param state the program's own value, passed to every `onChannel` call
 * @param onChannel what the supervisor runs when worker `index`'s channel
 *   `fd` wakes it, with `pollWait`'s `events`
 * @returns in a worker, its index at once; in the supervisor, once it is done,
 *   `PREFORK_STOPPED`, `PREFORK_WORKERS_EXITED` or `PREFORK_SPAWN_FAILED`
 */
export const preforkSupervise = <S>(
  args: string[],
  config: PreforkConfig,
  state: S,
  onChannel: (state: S, index: i32, fd: i32, events: i32) => void
): i32 => {
  const ran = preforkRun(args, config, state, onChannel)
  if (ran.isErr()) {
    panic(`nish/net/prefork: ${ran.error}`)
  }
  return ran.value
}

/**
 * `preforkSupervise` for a caller built without `--allow-panics`: a config
 * that breaks its contract is an `Err` with the reason, before any worker
 * starts, where `preforkSupervise` panics. A worker count it cannot run with
 * is no `Err`, since `NISH_WORKERS` replaces `workers`: it answers
 * `Ok(PREFORK_SPAWN_FAILED)`, as `preforkSupervise` does.
 *
 * @param args the process's arguments, `process.argv`
 * @param config the supervisor's settings, checked in the supervisor and
 *   each worker alike
 * @param state the program's own value, passed to every `onChannel` call
 * @param onChannel what the supervisor runs when worker `index`'s channel
 *   `fd` wakes it, with `pollWait`'s `events`
 * @returns `Ok` with what `preforkSupervise` answers, or `Err` with why the config was refused
 */
export const tryPreforkSupervise = <S>(
  args: string[],
  config: PreforkConfig,
  state: S,
  onChannel: (state: S, index: i32, fd: i32, events: i32) => void
): Result<i32, string> => preforkRun(args, config, state, onChannel)

/**
 * `preforkWith` with the default `PreforkConfig`.
 *
 * @param args the process's arguments, `process.argv`
 * @returns in a worker, its index at once; in the supervisor, once it is done,
 *   `PREFORK_STOPPED` or `PREFORK_SPAWN_FAILED`
 */
export const preforkWorkers = (args: string[]): i32 => preforkWith(args, new PreforkConfig())

/**
 * `preforkWorkers` for a caller built without `--allow-panics`: the
 * supervisor's refusal of its config is an `Err` here, where
 * `preforkWorkers` panics.
 *
 * @param args the process's arguments, `process.argv`
 * @returns `Ok` with what `preforkWorkers` answers, or `Err` with why the config was refused
 */
export const tryPreforkWorkers = (args: string[]): Result<i32, string> =>
  tryPreforkWith(args, new PreforkConfig())
