// The soak's relay: `examples/relay/relay.ts`'s `Relay` alone in a process,
// so that its arena and its resident memory are its own. It serves until
// `total` sessions have been closed by their clients, and writes a line to
// `report` every `every` of them and at the end: the arena's bump position and its offset
// in the current chunk (`Arena.mark`, `Arena.used`), and the resident set
// from /proc/<pid>/statm, its anonymous and its file-backed parts apart (`ps`'s
// whole set where there is no /proc, Darwin).
import { appendFileSync, readFileSync, writeFileSync } from "nish:fs";
import { netLocalPort } from "nish:net";
import { monotonicNanos, spawnSyncTo } from "nish:process";
import { Secret, secret, wipe } from "nish:secret";
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener";
import { Relay, RelayConfig } from "../../../examples/relay/relay";
import { n32, n64 } from "../net_quic_frame/typed";
import { leafPrivate } from "../net_tls_common/server";
import { RIG_WALL, rigRelay, rigRelaySocket } from "../net_relay/rig";
import { SECRET } from "../net_relay/grants";
import { bytesOf } from "../crypto_x509/hex";

/** The soak relay's caps: a pool of 64 sessions and 8 spare slots, every one from the loopback. */
export const SOAK_SESSIONS: i32 = 64;

/** How long the relay serves on with no session accepted or closed, in milliseconds, before it gives up on a driver that has gone. */
const SOAK_STALL_MS: i64 = 30000;

/**
 * The shell that prints this process's resident set as /proc/<pid>/statm's
 * first three fields, in pages of 4 KiB: `size`, `resident`, then `shared`,
 * the resident pages a file backs. Run with this process as its parent. Where
 * there is no /proc (Darwin), `ps`'s resident set in KiB, as 4 KiB pages, with
 * a size and a `shared` of 0: Darwin does not split the set by what backs it,
 * so the checks there read the whole of it, the stricter figure.
 */
export const SOAK_STATM: string =
  'if [ -r /proc/$PPID/statm ]; then cat /proc/$PPID/statm; else echo "0 $(( $(ps -o rss= -p $PPID) / 4 )) 0 "; fi';

/**
 * Reads this process's resident set into `pages` (`SOAK_STATM`), one field
 * each, as many as `pages` holds. Answers whether it read them all. Read
 * through a shell whose parent is this process: procfs reports a size of 0,
 * which a read sized by `stat` takes at its word. `argv` runs `SOAK_STATM` and
 * `pages` is the caller's, both made once, so that a checkpoint can release
 * all it allocates.
 */
export const residentPages = (argv: string[], scratch: string, pages: i64[]): boolean => {
  if (spawnSyncTo(argv, scratch, "") !== 0) {
    return false;
  }
  const textRead = readFileSync(scratch);
  const text: string | null = textRead.isErr() ? null : textRead.value;
  if (text === null) {
    return false;
  }
  let field: i32 = 0;
  let value: i64 = 0;
  for (let k: i32 = 0; k < toI32(text.length) && field < toI32(pages.length); k++) {
    const c: i32 = toI32(text.charCodeAt(k));
    if (c === 32) {
      pages[field] = value;
      field++;
      value = 0;
    } else if (c >= 48 && c <= 57) {
      value = value * 10 + toI64(c - 48);
    }
  }
  return field === toI32(pages.length);
};

/**
 * One checkpoint line. The arena is read before anything is formatted, and
 * the line, the shell's output and its parse are released before the relay
 * runs again, so what the report measures is the relay's and not its own:
 * an unreleased line kept 776 bytes a checkpoint. `anon` is the resident set
 * no file backs, which holds everything the relay and its C runtime allocate;
 * `file` is the rest, the pages of its code and its libraries, which the
 * kernel faults in when a path first runs and may drop and fault in again.
 */
const checkpoint = (report: string, statm: string, argv: string[], pages: i64[], closed: i32, relay: Relay): void => {
  const mark: i64 = Arena.mark();
  const used: i64 = Arena.used();
  using a = arena();
  const read: boolean = residentPages(argv, statm, pages);
  const anon: i64 = read ? (pages[1] - pages[2]) * 4096 : n64(-1);
  const file: i64 = read ? pages[2] * 4096 : n64(-1);
  const appended = appendFileSync(report, `at ${closed} mark ${mark} used ${used} anon ${anon} file ${file} live ${relay.live}\n`);
  if (appended.isErr()) {
    writeError(`serve: the checkpoint at ${closed} was not written: errno ${appended.error}\n`);
  }
};

/**
 * The relay on a loopback port of its own, which it writes to `portFile`,
 * until `total` sessions are closed or `SOAK_STALL_MS` pass with none accepted or closed.
 */
export const serve = (portFile: string, report: string, total: i32, every: i32): i32 => {
  const fd: i32 = rigRelaySocket();
  const config = new RelayConfig();
  config.maxSessions = SOAK_SESSIONS;
  config.maxPerPeer = SOAK_SESSIONS;
  config.spareSlots = 8;
  // Verbose, as the relay's own default is: its log goes to /dev/null, and what a session's lines cost is measured.
  config.verbose = true;
  const entropy: u8[] = new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE);
  crypto.getRandomValues(entropy).expect("no entropy");
  const relay: Relay = rigRelay(config, fd, entropy);
  if (writeFileSync(report, "").isErr()) {
    return 1;
  }
  // Made before the first checkpoint, so that none of them allocates what outlives it.
  const statm: string = `${report}.statm`;
  const argv: string[] = ["sh", "-c", SOAK_STATM];
  const pages: i64[] = [n64(0), n64(0), n64(0)];
  if (writeFileSync(portFile, `${netLocalPort(fd)}\n`).isErr()) {
    return 1;
  }
  const key: Secret<u8[]> = secret(leafPrivate());
  const grantKey: Secret<u8[]> = secret(bytesOf(SECRET));
  const start: i64 = monotonicNanos() / 1000000;
  let next: i32 = every;
  checkpoint(report, statm, argv, pages, n32(0), relay);
  let closed: i32 = 0;
  let progress: i64 = start;
  let seen: i32 = 0;
  while (closed < total) {
    const now: i64 = monotonicNanos() / 1000000;
    if (now - progress > SOAK_STALL_MS) {
      break;
    }
    const wait: i32 = relay.timeout(now);
    relay.step(now, RIG_WALL + (now - start), key, grantKey, wait < 0 || wait > 20 ? n32(20) : wait);
    closed = relay.clientClosed;
    if (relay.accepted + closed !== seen) {
      seen = relay.accepted + closed;
      progress = now;
    }
    while (closed >= next) {
      checkpoint(report, statm, argv, pages, next, relay);
      next = next + every;
    }
  }
  if (closed >= total && total % every !== 0) {
    checkpoint(report, statm, argv, pages, total, relay);
  }
  wipe(key);
  wipe(grantKey);
  if (appendFileSync(report, `done ${closed} accepted ${relay.accepted} refused ${relay.refusedFull + relay.refusedPeer} up ${relay.forwardedUp} down ${relay.forwardedDown}\n`).isErr()) {
    return 1;
  }
  return 0;
};
