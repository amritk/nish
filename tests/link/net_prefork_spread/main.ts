// The HttpArena entry (bench/httparena/server.ts) under `nish/net/prefork`:
// its workers are neither pinned nor steered, so the scheduler places them and
// every worker gets a share of the connections, even when all of them come from
// one CPU. With no arguments this
// program is the driver; it runs itself again as `serve <udp>` followed by
// `arenaMain`'s arguments, once for each of the image's two processes, and
// prefork runs that once more per worker. `client <port> <h2>` is the load, a
// process of its own because pinning cannot be undone and the next supervisor
// needs every CPU. For each process the driver checks:
//
//   1. every worker reports ready, once, on one port;
//   2. each worker's `Cpus_allowed_list` is the driver's: no worker is pinned;
//   3. a client pinned to CPU 0 has `CONNECTIONS` connections, one after the
//      other, each answered. Steered by CPU they would all be worker 0's,
//      since a loopback SYN is handled on the CPU that sent it
//      (tests/link/net_prefork_pin pins that default);
//   4. SIGTERM stops the workers, and the counts they then report add up to
//      `CONNECTIONS` with none at 0.
//
// A watcher in the supervisor's own process group stops that group once the
// driver or the supervisor is gone, so a killed run leaves no worker serving.
//
// The first process serves HTTP/1.1 (and h2c by preface) on its main port, the
// second h2c alone. The kernel's hash misses one of 4 workers in 128 tries
// about once in 10^15 runs. Off Linux nothing is spread, and on one CPU a
// pinned worker looks like any other, so there the driver answers `true` for each check.
import {
  connectResult,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollAdd,
  pollCreate,
  pollModify,
  pollWait,
  tcpConnect,
  udpBind,
  udpRecvFrom,
  udpSendTo,
} from "nish:net";
import { availableParallelism, kill, platform, setCpuAffinity, spawn, waitPid } from "nish:process";
import { ArenaServer, arenaMain } from "../../../bench/httparena/server";
import { preforkArgs } from "nish/net/prefork";

const WOULD_BLOCK: i32 = -11;
const CONNECTIONS: i32 = 128;
const DATASET: string = "tests/link/httparena_entry/dataset.json";

/** At most four workers, one a CPU. */
const workers = (): i32 => (availableParallelism() > 4 ? 4 : availableParallelism());

/** `text`'s bytes. */
const bytes = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < text.length; i++) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

/** Wait `ms` milliseconds. */
const pause = (ms: i32): void => {
  const loop = pollCreate();
  const ready: i32[] = new Array<i32>(2);
  pollWait(loop, ready, ms);
  netClose(loop);
};

/** Shell that prints the CPUs its process may run on, a mask it inherits from the process that started it. */
const ALLOWED: string = "awk '/^Cpus_allowed_list:/ {print $2}' /proc/self/status";

/** True when this process may run on exactly the CPUs the driver may, which `WATCHED` left in `DRIVER_CPUS`. */
const keepsDriverCpus = (): boolean =>
  spawnSync(["sh", "-c", `test -n "$DRIVER_CPUS" && test "$(${ALLOWED})" = "$DRIVER_CPUS"`]) === 0;

/** Send `text` to the driver's UDP `port`. */
const tell = (port: i32, text: string): void => {
  const fd = udpBind("127.0.0.1", 0, 0);
  const to: u8[] = new Array<u8>(18);
  netAddress(to, "127.0.0.1", port);
  const out: u8[] = bytes(text);
  udpSendTo(fd, out, 0, toI32(out.length), to, 0, 0);
  netClose(fd);
};

/** The entry, telling the driver `ready <worker> <port> <unpinned>`, then `done <worker> <answered>` once stopped. */
const serve = (args: string[]): i32 => {
  const driver: i32 = parseInt(preforkArgs(args)[2]);
  return arenaMain(
    args,
    3,
    (worker: i32, port: i32, h2cPort: i32, tlsPort: i32, securePort: i32): void => {
      tell(driver, `ready ${worker} ${port >= 0 ? port : h2cPort} ${keepsDriverCpus() ? 1 : 0}`);
    },
    (worker: i32, server: ArenaServer): void => {
      tell(driver, `done ${worker} ${server.answered} 0`);
    }
  );
};

/** The next `<kind> <worker> <a> <b>` message's numbers, the worker below `count`; empty when none comes in 10 s. */
const report = (udp: i32, loop: i32, kind: string, count: i32): i32[] => {
  const buf: u8[] = new Array<u8>(64);
  const from: u8[] = new Array<u8>(18);
  const meta: i32[] = new Array<i32>(2);
  const ready: i32[] = new Array<i32>(2);
  let n = udpRecvFrom(udp, buf, 0, 64, from, meta);
  if (n <= 0 && pollWait(loop, ready, 10000) > 0) {
    n = udpRecvFrom(udp, buf, 0, 64, from, meta);
  }
  if (n <= 0) {
    return [];
  }
  const text: string = String.fromBytes(buf, 0, n);
  if (!text.startsWith(`${kind} `)) {
    return [];
  }
  const first: i32 = toI32(text.indexOf(" ")) + 1;
  const second: i32 = first + toI32(text.substring(first).indexOf(" ")) + 1;
  const third: i32 = second + toI32(text.substring(second).indexOf(" ")) + 1;
  const worker: i32 = parseInt(text.substring(first));
  return worker >= 0 && worker < count
    ? [worker, parseInt(text.substring(second)), parseInt(text.substring(third))]
    : [];
};

/** Where in the `got` bytes of `buf` a HEADERS frame starts, walking whole frames; -1 when none has come. */
const headersAt = (buf: u8[], got: i32): i32 => {
  let at: i32 = 0;
  while (at >= 0 && at + 9 <= got && at + 3 < buf.length) {
    if (toI32(buf[at + 3]) === 1) {
      return at;
    }
    at = at + 9 + toI32(buf[at + 1]) * 256 + toI32(buf[at + 2]);
  }
  return -1;
};

/** Send `sent` on a new connection to `port`; true once an answer's head came back within 5 s of quiet. */
const answered = (port: i32, sent: u8[], h2: boolean): boolean => {
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  const fd = tcpConnect(addr);
  const loop = pollCreate();
  pollAdd(loop, fd, 2, 0);
  const ready: i32[] = new Array<i32>(2);
  let done = false;
  if (pollWait(loop, ready, 5000) > 0 && connectResult(fd) === 0) {
    const size: i32 = toI32(sent.length);
    let open: boolean = netWrite(fd, sent, 0, size) === size;
    const buf: u8[] = new Array<u8>(1024);
    let got: i32 = 0;
    pollModify(loop, fd, 1, 0);
    while (open && !done && got < 1024) {
      const n = netRead(fd, buf, got, 1024 - got);
      if (n > 0) {
        got = got + n;
        done = h2 ? headersAt(buf, got) >= 0 : got >= 12 && String.fromBytes(buf, 0, 12) === "HTTP/1.1 200";
      } else {
        open = n === WOULD_BLOCK && pollWait(loop, ready, 5000) > 0;
      }
    }
  }
  netClose(fd);
  netClose(loop);
  return done;
};

/** `GET /baseline11?a=1&b=2`, as HTTP/1.1 or as h2c with prior knowledge: the preface, empty SETTINGS, one HEADERS. */
const requestBytes = (h2: boolean): u8[] => {
  const path = "/baseline11?a=1&b=2";
  if (!h2) {
    return bytes(`GET ${path} HTTP/1.1\r\nHost: x\r\n\r\n`);
  }
  const out: u8[] = bytes("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");
  // SETTINGS, then HEADERS on stream 1 with END_STREAM and END_HEADERS: :method
  // GET and :scheme http by index, :path and :authority as literals.
  const block: i32 = 2 + 2 + toI32(path.length) + 3;
  const frames: i32[] = [0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, block, 1, 5, 0, 0, 0, 1, 0x82, 0x86, 0x04, toI32(path.length)];
  for (const b of frames) {
    out.push(toU8(b));
  }
  for (const b of bytes(path)) {
    out.push(b);
  }
  for (const b of [0x01, 1, 0x78]) {
    out.push(toU8(b));
  }
  return out;
};

/** The load: `CONNECTIONS` connections from CPU 0, one after the other; 0 when each was answered. */
const client = (port: i32, h2: boolean): i32 => {
  const sent = requestBytes(h2);
  let all: boolean = setCpuAffinity(0) === 0;
  for (let k: i32 = 0; k < CONNECTIONS && all; k++) {
    all = answered(port, sent, h2);
  }
  return all ? 0 : 1;
};

/** Child `pid`'s exit code within 10 s, or -1 after a SIGKILL. */
const exitCode = (pid: i32): i32 => {
  for (let k: i32 = 0; k < 1100 && pid > 0; k++) {
    const status = waitPid(pid, 1);
    if (status[0] !== 0) {
      return status[0] === pid && k < 1000 ? status[1] : -1;
    }
    if (k === 1000) {
      kill(pid, 9);
    }
    pause(10);
  }
  return -1;
};

/** Marks `worker` in `seen`; false when it was there already, as a restarted worker's second report is. */
const firstFrom = (seen: boolean[], worker: i32): boolean => {
  if (worker < 0 || worker >= seen.length || seen[worker]) {
    return false;
  }
  seen[worker] = true;
  return true;
};

/** `count` workers, none heard from yet. */
const unheard = (count: i32): boolean[] => {
  const seen: boolean[] = [];
  for (let k: i32 = 0; k < count; k++) {
    seen.push(false);
  }
  return seen;
};

/** Run "$@" with stdout on stderr and this shell's CPUs, the driver's, in `DRIVER_CPUS`; once it or its parent is gone, SIGTERM what is left of its process group. */
const WATCHED: string =
  "DRIVER_CPUS=$(awk '/^Cpus_allowed_list:/ {print $2}' /proc/self/status); export DRIVER_CPUS; " +
  '(while kill -0 $PPID && kill -0 $$; do sleep 1; done; kill 0) >/dev/null 2>&1 & exec "$@" >&2';

/** The four checks against one of the image's processes, `h2` the one that serves h2c alone. */
const spread = (self: string, count: i32, h2: boolean): void => {
  const udp = udpBind("127.0.0.1", 0, 0);
  const loop = pollCreate();
  pollAdd(loop, udp, 1, 0);
  // Each worker prints that it has no certificate, so their stdout goes to stderr.
  const sup = spawn([
    "setsid", "sh", "-c", WATCHED, "sh", self, "serve", `${netLocalPort(udp)}`, h2 ? "-1" : "0", h2 ? "0" : "-1", "127.0.0.1", "64", `${count}`,
    DATASET, "-1", "none", "none", "-1", "none",
  ]);
  let port: i32 = 0;
  let up = sup > 0;
  let unpinned = true;
  const started = unheard(count);
  for (let k: i32 = 0; k < count && up; k++) {
    const got = report(udp, loop, "ready", count);
    up = got.length === 3 && firstFrom(started, got[0]) && got[1] > 0 && (port === 0 || got[1] === port);
    if (up) {
      port = got[1];
      unpinned = unpinned && got[2] === 1;
    }
  }
  console.log(up);
  console.log(up && unpinned);

  console.log(up && exitCode(spawn([self, "client", `${port}`, h2 ? "1" : "0"])) === 0);

  if (sup > 0) {
    kill(sup, 15);
  }
  let total: i32 = 0;
  let idle: i32 = 0;
  let heard: i32 = 0;
  const shares: string[] = [];
  const ended = unheard(count);
  while (up && heard < count) {
    const got = report(udp, loop, "done", count);
    if (got.length !== 3 || !firstFrom(ended, got[0])) {
      break;
    }
    heard++;
    shares.push(`worker ${got[0]}: ${got[1]}`);
    total = total + got[1];
    idle = idle + (got[1] === 0 ? 1 : 0);
  }
  const stopped = exitCode(sup) === 0;
  const shared: boolean = heard === count && idle === 0 && total === CONNECTIONS && stopped;
  if (!shared) {
    console.log(`shares: ${shares.join(", ")}; supervisor stopped: ${stopped}`);
  }
  console.log(shared);
  netClose(loop);
  netClose(udp);
};

export const main = (): i32 => {
  const args: string[] = preforkArgs(process.argv);
  if (args.length > 2 && args[1] === "serve") {
    return serve(process.argv);
  }
  if (args.length > 3 && args[1] === "client") {
    return client(parseInt(args[2]), args[3] === "1");
  }
  const count = workers();
  if (platform !== "linux" || count < 2) {
    for (let k: i32 = 0; k < 8; k++) {
      console.log(true);
    }
    return 0;
  }
  const self: string = realpathSync("/proc/self/exe").unwrapOr(process.argv[0]);
  spread(self, count, false);
  spread(self, count, true);
  return 0;
};
