// nish/net/postgres's PgBatcher sizes a take's arrays from the requests the
// take binds, not from the ones waiting: with 65536 requests queued and a
// `maxBytes` that stops each take after a few, the resident set stays flat.
// The arena is not metered, so this reads the resident set from /proc; off
// Linux it says so on stderr and prints the same line.
import { platform } from "nish:process";
import {
  PgBatchConfig,
  PgBatcher,
  PgConfig,
  PgConnection,
  PG_BATCH_NONE,
  PG_COMPLETE,
  PG_FAILED,
  PG_NEED_MORE,
  pgLifecycle,
} from "nish/net/postgres";
import { secret, wipe } from "nish:secret";

declare function open(path: string, flags: i32): i32;
declare function read(fd: i32, buf: u8[], n: u64): i64;
declare function close(fd: i32): i32;

/** Batchers taken from. Arrays the size of the backlog are over 1.5 MiB in each, so 12 MiB in all. */
const BATCHERS: i32 = 8;

const QUEUED: i32 = 65536;

/** What the takes may add to the resident set, in KiB: page noise, not one backlog's arrays. */
const LIMIT_KIB: i64 = 1024;

/** This process's resident set in KiB, the `VmRSS` line of /proc/self/status; 0 off Linux, -1 unread. */
const rssKib = (): i64 => {
  if (platform !== "linux") {
    return 0;
  }
  const fd: i32 = open("/proc/self/status", 0);
  if (fd < 0) {
    return -1;
  }
  const buf: u8[] = new Array<u8>(8192);
  const n: i32 = toI32(read(fd, buf, toU64(buf.length)));
  close(fd);
  if (n <= 0) {
    return -1;
  }
  const status: string = String.fromBytes(buf, 0, n);
  const at: i32 = status.indexOf("VmRSS:");
  if (at < 0) {
    return -1;
  }
  let from: i32 = at + 6;
  while (from < status.length && (status.charCodeAt(from) === 32 || status.charCodeAt(from) === 9)) {
    from += 1;
  }
  return toI64(parseInt(status.substring(from, status.indexOf(" kB", at))));
};

/** `text`'s bytes, each `|` a NUL. */
const z = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    const c: i32 = toI32(text.charCodeAt(i));
    out.push(toU8(c === 124 ? 0 : c));
  }
  return out;
};

/** A backend message: `type`, its length, `body`. */
const msg = (type: string, body: u8[]): u8[] => {
  const n: i32 = toI32(body.length) + 4;
  const out: u8[] = [toU8(type.charCodeAt(0)), 0, 0, toU8((n >> 8) & 255), toU8(n & 255)];
  for (const b of body) {
    out.push(b);
  }
  return out;
};

/** Feeds `bytes` to `conn`, and run `r` its end when `r` is not -1; answers the events the run gave. */
const feed = (b: PgBatcher, r: i32, conn: PgConnection, bytes: u8[]): i32 => {
  let fed: i32 = 0;
  let events: i32 = 0;
  while (true) {
    fed += conn.receive(bytes, fed, toI32(bytes.length) - fed);
    const event: i32 = conn.next();
    if (event === PG_FAILED) {
      panic("the connection failed");
    }
    if (event === PG_NEED_MORE) {
      if (fed === toI32(bytes.length)) {
        return events;
      }
    } else if (event === PG_COMPLETE && r >= 0) {
      b.end(r);
      while (b.next(r) !== PG_BATCH_NONE) {
        events += 1;
      }
    }
  }
};

/** `conn`'s output, marked sent. */
const drain = (conn: PgConnection): void => {
  conn.sent(conn.outputEnd() - conn.outputStart());
};

/** A ready connection with `b.sql` prepared and answered. */
const prepared = (b: PgBatcher): PgConnection => {
  const c = new PgConfig();
  c.user = "app";
  c.database = "db";
  const lifecycle = pgLifecycle();
  if (!lifecycle.ok) {
    panic("the postgres lifecycle does not build");
  }
  const password = secret(z("pw"));
  const conn = new PgConnection(c, password, z("nish-postgres-test"), lifecycle.value);
  wipe(password);
  drain(conn);
  feed(b, -1, conn, msg("R", z("||||")));
  feed(b, -1, conn, msg("S", z("client_encoding|UTF8|")));
  feed(b, -1, conn, msg("K", z("||||||||")));
  feed(b, -1, conn, msg("Z", z("I")));
  const none: i32[] = [];
  conn.prepare(b.name, b.sql, none);
  conn.sync();
  drain(conn);
  feed(b, -1, conn, msg("1", []));
  feed(b, -1, conn, msg("t", z("||")));
  feed(b, -1, conn, msg("Z", z("I")));
  return conn;
};

/** Takes once and answers the run with no rows; the requests it bound. */
const takeOnce = (b: PgBatcher, conn: PgConnection): i32 => {
  const before: i32 = b.waiting();
  const r: i32 = b.take(conn);
  if (r < 0) {
    panic("nothing was taken");
  }
  conn.sync();
  drain(conn);
  const ended: i32 = feed(b, r, conn, msg("2", [])) + feed(b, r, conn, msg("C", z("SELECT 0|"))) + feed(b, r, conn, msg("Z", z("I")));
  const taken: i32 = before - b.waiting();
  if (ended !== taken) {
    panic("a request was not answered");
  }
  return taken;
};

export const main = (): number => {
  const batchers: PgBatcher[] = [];
  const conns: PgConnection[] = [];
  for (let i: i32 = 0; i < BATCHERS; i++) {
    const c = new PgBatchConfig();
    c.name = "titles";
    c.select = "select title from articles where id = q.key";
    c.maxRequests = QUEUED;
    c.queueSize = QUEUED;
    c.maxBytes = 64;
    c.runs = 1;
    const b = new PgBatcher(c);
    for (let k: i32 = 0; k < QUEUED; k++) {
      b.addInt(toI64(100000 + k), k);
    }
    batchers.push(b);
    conns.push(prepared(b));
  }
  // The first read's own buffers are not the takes'.
  rssKib();
  const before: i64 = rssKib();
  let most: i32 = 0;
  for (let i: i32 = 0; i < BATCHERS; i++) {
    for (let n: i32 = 0; n < 3; n++) {
      const taken: i32 = takeOnce(batchers[i], conns[i]);
      most = taken > most ? taken : most;
    }
  }
  const after: i64 = rssKib();
  console.log(`${QUEUED} waiting, the largest take bound ${most}`);
  if (platform !== "linux") {
    console.error(`resident set: skipped, not measured on ${platform} (no VmRSS)`);
  } else if (before <= 0 || after <= 0) {
    console.error("resident set: not read");
  } else {
    console.error(`resident set: ${before} KiB before, ${after} KiB after`);
  }
  const flat: boolean = platform !== "linux" || (before > 0 && after - before <= LIMIT_KIB);
  console.log(`takes of a long queue keep the resident set flat: ${flat}`);
  return flat ? 0 : 1;
};
