// nish/net/postgres's PgBatcher past 1024 requests, offline: keys chosen to
// share one hash cost each request at most 32 probes, the key whose probe
// stops is bound again under its own ordinal and routed there, and a
// batcher's arrays grow with the requests it takes, up to its cap, and are
// reused by later, smaller ones. That a long queue does not grow them is
// tests/link/std_postgres_batch_sizing. The live round trip at each size is
// tests/postgres/live's `batchscale` scenario.
import {
  PgBatchConfig,
  PgBatcher,
  PgConfig,
  PgConnection,
  PG_BATCH_DONE,
  PG_BATCH_FAILED,
  PG_BATCH_MISSING,
  PG_BATCH_NONE,
  PG_BATCH_ROW,
  PG_COMPLETE,
  PG_ERROR,
  PG_FAILED,
  PG_NEED_MORE,
  PG_ROW,
  pgLifecycle,
} from "nish/net/postgres";
import { secret, wipe } from "nish:secret";
import { Suite } from "nish/testing";

/** `text`'s bytes, each `|` a NUL. */
const z = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    const c: i32 = toI32(text.charCodeAt(i));
    out.push(toU8(c === 124 ? 0 : c));
  }
  return out;
};

const pushI32 = (out: u8[], v: i32): void => {
  out.push(toU8((v >> 24) & 255));
  out.push(toU8((v >> 16) & 255));
  out.push(toU8((v >> 8) & 255));
  out.push(toU8(v & 255));
};

const pushI16 = (out: u8[], v: i32): void => {
  out.push(toU8((v >> 8) & 255));
  out.push(toU8(v & 255));
};

/** A backend message: `type`, its length, `body`. */
const msg = (type: string, body: u8[]): u8[] => {
  const out: u8[] = [toU8(type.charCodeAt(0))];
  pushI32(out, toI32(body.length) + 4);
  for (const b of body) {
    out.push(b);
  }
  return out;
};

const cat = (a: u8[], b: u8[]): u8[] => {
  const out: u8[] = [];
  for (const x of a) {
    out.push(x);
  }
  for (const x of b) {
    out.push(x);
  }
  return out;
};

/** A DataRow of `values`, each `nulls[i]` written as a NULL column. */
const dataRow = (values: string[], nulls: boolean[]): u8[] => {
  const body: u8[] = [];
  pushI16(body, toI32(values.length));
  for (let i: i32 = 0; i < toI32(values.length); i++) {
    if (i < toI32(nulls.length) && nulls[i]) {
      pushI32(body, -1);
    } else {
      pushI32(body, toI32(values[i].length));
      for (const b of z(values[i])) {
        body.push(b);
      }
    }
  }
  return msg("D", body);
};

/** A row of the batch statement: the query's one column, then the ordinal. */
const row = (value: string, ordinal: string): u8[] => {
  return dataRow([value, ordinal], []);
};

/** The server's answer to a batch execution: BindComplete, `rows`, its tag, ReadyForQuery. */
const answer = (rows: u8[]): u8[] => {
  return cat(cat(cat(msg("2", []), rows), msg("C", z("SELECT 1|"))), msg("Z", z("I")));
};

/** The server's answer to a batch execution that fails after `rows`. */
const failure = (rows: u8[]): u8[] => {
  return cat(cat(cat(msg("2", []), rows), msg("E", z("SERROR|VERROR|C57014|Mcanceled||"))), msg("Z", z("I")));
};

/** The queued output as text, NULs as `|`, and marks it sent. */
const drain = (conn: PgConnection): string => {
  const out: u8[] = conn.outputBuffer();
  const parts: string[] = [];
  for (let i: i32 = conn.outputStart(); i < conn.outputEnd(); i++) {
    const c: i32 = toI32(out[i]);
    parts.push(c === 0 ? "|" : c < 32 || c > 126 ? `<${c}>` : String.fromCharCode(c));
  }
  conn.sent(conn.outputEnd() - conn.outputStart());
  return parts.join("");
};

/** The key array `take` bound, `{` to `}`; ends the group and marks it sent. */
const keys = (conn: PgConnection): string => {
  conn.sync();
  const text: string = drain(conn);
  const from: i32 = toI32(text.indexOf("{"));
  // The array ends where the Bind's result format count, two NULs, begins.
  const to: i32 = toI32(text.indexOf("}||"));
  return from < 0 || to < from ? `none in ${text}` : text.slice(from, to + 1);
};

const STARTUP_DONE = (): u8[] => {
  const key: u8[] = [];
  pushI32(key, 4242);
  pushI32(key, 7);
  const authOk: u8[] = [];
  pushI32(authOk, 0);
  return cat(cat(cat(msg("R", authOk), msg("S", z("client_encoding|UTF8|"))), msg("K", key)), msg("Z", z("I")));
};

/** A ready connection of `c` with `b.sql` prepared and answered. */
const prepared = (b: PgBatcher, c: PgConfig): PgConnection => {
  const lifecycle = pgLifecycle();
  if (!lifecycle.ok) {
    panic("the postgres lifecycle does not build");
  }
  const password = secret(z("pw"));
  const conn = new PgConnection(c, password, z("nish-postgres-test"), lifecycle.value);
  wipe(password);
  drain(conn);
  route(b, -1, conn, STARTUP_DONE());
  const none: i32[] = [];
  conn.prepare(b.name, b.sql, none);
  conn.sync();
  drain(conn);
  route(b, -1, conn, cat(cat(msg("1", []), msg("t", z("||"))), msg("Z", z("I"))));
  return conn;
};

const config = (): PgConfig => {
  const c = new PgConfig();
  c.user = "app";
  c.database = "db";
  return c;
};

/** Run `r`'s events until `PG_BATCH_NONE`: `tag=value` a row, `tag.` done, `tag?` missing, `tag!` failed. */
const events = (b: PgBatcher, r: i32, conn: PgConnection, out: string[]): void => {
  while (true) {
    const e: i32 = b.next(r);
    if (e === PG_BATCH_NONE) {
      if (b.tag !== -1) {
        out.push("tag set on none");
      }
      return;
    }
    if (e === PG_BATCH_ROW) {
      out.push(`${b.tag}=${conn.columnText(0)}`);
    } else if (e === PG_BATCH_DONE) {
      out.push(`${b.tag}.`);
    } else if (e === PG_BATCH_MISSING) {
      out.push(`${b.tag}?`);
    } else if (e === PG_BATCH_FAILED) {
      out.push(`${b.tag}!`);
    } else {
      out.push(`event ${e}`);
    }
  }
};

/**
 * Feeds `bytes` to `conn`, run `r`'s answer: each row goes to `row` (`no`
 * when it answers false), the tag to `end` and an error to `fail`, each
 * followed by the events it owes. `r` -1 routes nothing.
 */
const route = (b: PgBatcher, r: i32, conn: PgConnection, bytes: u8[]): string => {
  const out: string[] = [];
  let fed: i32 = 0;
  while (true) {
    fed += conn.receive(bytes, fed, toI32(bytes.length) - fed);
    const event: i32 = conn.next();
    if (event === PG_FAILED) {
      out.push(`failed:${conn.failure}`);
      break;
    }
    if (event === PG_NEED_MORE) {
      if (fed === toI32(bytes.length)) {
        break;
      }
    } else if (r < 0) {
      continue;
    } else if (event === PG_ROW) {
      if (b.row(r, conn)) {
        events(b, r, conn, out);
      } else {
        out.push("no");
      }
    } else if (event === PG_COMPLETE) {
      b.end(r);
      events(b, r, conn, out);
    } else if (event === PG_ERROR) {
      b.fail(r);
      events(b, r, conn, out);
    }
  }
  return out.join(",");
};

const ints = (most: i32): PgBatchConfig => {
  const c = new PgBatchConfig();
  c.name = "titles";
  c.select = "select title from articles where id = q.key";
  c.maxRequests = most;
  c.maxBytes = 1048576;
  c.queueSize = 70000;
  return c;
};

const GOLDEN: i64 = 2654435769;
const LOW32: i64 = 4294967295;

/**
 * The int8 key `j * 2^32 + (j * 2654435769 mod 2^32)`: its low half is its
 * high half times the multiplier the batcher's int hash xors in, so the two
 * cancel and every such key hashes alike.
 */
const colliding = (j: i32): i64 => {
  return (toI64(j) << toI64(32)) + ((toI64(j) * GOLDEN) & LOW32);
};

/** The elements of an array `{...}`, by its commas. */
const count = (array: string): i32 => {
  if (array === "{}") {
    return 0;
  }
  let n: i32 = 1;
  for (let i: i32 = 0; i < toI32(array.length); i++) {
    if (toI32(array.charCodeAt(i)) === 44) {
      n += 1;
    }
  }
  return n;
};

/** `route`'s events, each missing request counted rather than listed. */
const brief = (events: string): string => {
  const kept: string[] = [];
  let missing: i32 = 0;
  let from: i32 = 0;
  while (from <= toI32(events.length)) {
    let to: i32 = toI32(events.indexOf(",", from));
    if (to < 0) {
      to = toI32(events.length);
    }
    const e: string = events.slice(from, to);
    if (e.endsWith("?")) {
      missing += 1;
    } else {
      kept.push(e);
    }
    from = to + 1;
  }
  return `${kept.join(",")} and ${missing} missing`;
};

const collisions = (t: Suite): void => {
  const b = new PgBatcher(ints(2048));
  const conn = prepared(b, config());
  // 32 keys of one hash, then the last again: its probe passes the other 31 and finds it.
  for (let j: i32 = 0; j < 32; j++) {
    b.addInt(colliding(j), j);
  }
  b.addInt(colliding(31), 32);
  const r: i32 = b.take(conn);
  t.eqI32("33 requests of one hash, one run", r, 0);
  t.eqI32("32 keys of one hash are each found: none is bound twice", count(keys(conn)), 32);
  t.eqStr(
    "the last key's two requests share its rows",
    brief(route(b, r, conn, answer(row("last", "32")))),
    "31=last,32=last,31.,32. and 31 missing",
  );

  // 40 keys of one hash: from the 33rd on, a probe stops after 32 slots.
  for (let j: i32 = 0; j < 40; j++) {
    b.addInt(colliding(j), j);
  }
  b.addInt(colliding(5), 40);
  b.addInt(colliding(35), 41);
  const again: i32 = b.take(conn);
  const array: string = keys(conn);
  t.eqI32("42 requests, one execution", b.waiting(), 0);
  t.eqI32("a key in the table is found, one past it is bound again", count(array), 41);
  t.ok("the key bound again is the last element", array.endsWith(`,${colliding(39)},${colliding(35)}}`));
  t.eqStr(
    "each copy routes by its own ordinal, to its own request",
    brief(route(b, again, conn, answer(cat(cat(row("five", "6"), row("first", "36")), row("second", "41"))))),
    "5=five,40=five,5.,40.,35=first,35.,41=second,41. and 38 missing",
  );
  t.eqI32("nothing refused", b.refused, 0);

  // A failed execution of 1100 colliding keys fails every request once.
  for (let j: i32 = 0; j < 1100; j++) {
    b.addInt(colliding(j), j);
  }
  const lost: i32 = b.take(conn);
  keys(conn);
  const failed: string = route(b, lost, conn, failure(row("only", "1")));
  // The one row routed, then every request failed once, in tag order.
  const want: string[] = ["0=only"];
  for (let j: i32 = 0; j < 1100; j++) {
    want.push(`${j}!`);
  }
  t.eqStr("a failed run of 1100 keys answers each request PG_BATCH_FAILED", failed, want.join(","));
  b.addInt(toI64(1), 0);
  t.ok("and the next take answers a run", b.take(conn) >= 0);
};

/**
 * A copy of the batcher's private `pgIntHash`, so the test can show that the
 * keys `colliding` builds do share one table hash. If the copy drifts from
 * the real hash, the keys-array check in `collidingRows` fails.
 */
const intHash = (key: i64): i32 => {
  const lo: u32 = toU32(key & LOW32);
  const hi: u32 = toU32((key >> toI64(32)) & LOW32);
  let h: u32 = lo ^ (hi * 2654435769);
  h = (h ^ (h >> 16)) * 2246822507;
  h = (h ^ (h >> 13)) * 3266489909;
  h = h ^ (h >> 16);
  return toI32(h >> 1);
};

/**
 * 2048 keys of one hash, each requested twice, in one execution: every
 * request gets its own key's row and nothing else. The first 32 keys are
 * found when asked again; the 2016 past the probe bound are each bound a
 * second time, and both copies route to their own requests.
 */
const collidingRows = (t: Suite): void => {
  const same: i32 = intHash(colliding(0));
  let shared: i32 = 0;
  for (let j: i32 = 0; j < 2048; j++) {
    if (intHash(colliding(j)) === same) {
      shared += 1;
    }
  }
  t.eqI32("the 2048 colliding keys share one hash", shared, 2048);
  t.ok("a key of another high half does not", intHash(toI64(7)) !== same);

  const b = new PgBatcher(ints(4096));
  const conn = prepared(b, config());
  for (let pass: i32 = 0; pass < 2; pass++) {
    for (let j: i32 = 0; j < 2048; j++) {
      b.addInt(colliding(j), pass * 2048 + j);
    }
  }
  const r: i32 = b.take(conn);
  t.eqI32("4096 requests of one hash, one execution", b.waiting(), 0);
  const want: string[] = [];
  for (let j: i32 = 0; j < 2048; j++) {
    want.push(`${colliding(j)}`);
  }
  for (let j: i32 = 32; j < 2048; j++) {
    want.push(`${colliding(j)}`);
  }
  t.eqStr("each key once, then the 2016 past the probe bound again", keys(conn), `{${want.join(",")}}`);

  // One row per ordinal, naming the key bound there.
  const rows: u8[] = [];
  for (let ord: i32 = 1; ord <= 4064; ord++) {
    const j: i32 = ord <= 2048 ? ord - 1 : ord - 2017;
    for (const x of row(`k${j}`, `${ord}`)) {
      rows.push(x);
    }
  }
  const got: string = route(b, r, conn, answer(rows));
  // Each request's events: one row naming its own key, then its end.
  const seen: i32[] = [];
  const ended: i32[] = [];
  for (let i: i32 = 0; i < 4096; i++) {
    seen.push(0);
    ended.push(0);
  }
  let wrong: i32 = 0;
  let from: i32 = 0;
  while (from < toI32(got.length)) {
    let to: i32 = toI32(got.indexOf(",", from));
    if (to < 0) {
      to = toI32(got.length);
    }
    const e: string = got.slice(from, to);
    const eq: i32 = toI32(e.indexOf("="));
    if (eq > 0) {
      const tag: i32 = toI32(Number(e.slice(0, eq)));
      if (e.slice(eq + 1) === `k${tag % 2048}`) {
        seen[tag] += 1;
      } else {
        wrong += 1;
      }
    } else if (e.endsWith(".")) {
      ended[toI32(Number(e.slice(0, toI32(e.length) - 1)))] += 1;
    } else {
      wrong += 1;
    }
    from = to + 1;
  }
  let exact: i32 = 0;
  for (let i: i32 = 0; i < 4096; i++) {
    if (seen[i] === 1 && ended[i] === 1) {
      exact += 1;
    }
  }
  t.eqI32("no request gets another key's row, a miss or a failure", wrong, 0);
  t.eqI32("each of the 4096 gets its own key's one row, then its end", exact, 4096);
  t.eqI32("and the next take finds nothing waiting", b.take(conn), -1);
};

const growth = (t: Suite): void => {
  const c = ints(65536);
  c.runs = 1;
  const b = new PgBatcher(c);
  const conn = prepared(b, config());
  b.addInt(toI64(7), 0);
  const one: i32 = b.take(conn);
  t.eqStr("a batch of one", keys(conn), "{7}");
  t.eqStr("routes", route(b, one, conn, answer(row("seven", "1"))), "0=seven,0.");

  for (let i: i32 = 0; i < 40; i++) {
    b.addInt(toI64(i % 20), i);
  }
  const forty: i32 = b.take(conn);
  t.eqI32("forty requests, the one run under its next handle", forty, 1);
  t.eqI32("twenty keys, the arrays grown past their first size", count(keys(conn)), 20);
  t.eqStr("each key's two requests share its rows", brief(route(b, forty, conn, answer(row("nineteen", "20")))), "19=nineteen,39=nineteen,19.,39. and 38 missing");

  for (let i: i32 = 0; i < 65537; i++) {
    b.addInt(toI64(i), i);
  }
  const full: i32 = b.take(conn);
  t.eqI32("65537 waiting: one execution takes 65536", b.waiting(), 1);
  const array: string = keys(conn);
  t.eqI32("each key once", count(array), 65536);
  t.ok("from 0 to 65535", array.startsWith("{0,1,2,") && array.endsWith(",65534,65535}"));
  t.eqStr(
    "the first and last route",
    brief(route(b, full, conn, answer(cat(row("first", "1"), row("last", "65536"))))),
    "0=first,0.,65535=last,65535. and 65534 missing",
  );

  b.addInt(toI64(3), 1);
  b.addInt(toI64(3), 2);
  const small: i32 = b.take(conn);
  t.eqStr("a small batch after it reuses the grown arrays", keys(conn), "{65536,3}");
  t.eqStr("and routes", route(b, small, conn, answer(row("three", "2"))), "65536?,1=three,2=three,1.,2.");
};

/**
 * Two runs of 16384 consecutive keys, from `a` and from `b`, each key
 * requested twice: 65536 requests in one take. Answers the keys bound, and
 * closes the run with no rows.
 */
const ranges = (b: PgBatcher, conn: PgConnection, a: i64, c: i64): i32 => {
  for (let i: i32 = 0; i < 65536; i++) {
    const k: i64 = toI64(i % 16384);
    b.addInt(i % 32768 < 16384 ? a + k : c + k, i);
  }
  const r: i32 = b.take(conn);
  const bound: i32 = count(keys(conn));
  route(b, r, conn, answer([]));
  return bound;
};

/**
 * A take whose table is close to its fullest, 60000 keys in 131072 slots, and
 * then 5536 of them again. The keys start at 3400000 because a probe that went
 * slot by slot would pass 32 occupied slots for one of these, and bind it twice.
 */
const full = (t: Suite): void => {
  const c = ints(65536);
  c.runs = 1;
  const b = new PgBatcher(c);
  const conn = prepared(b, config());
  for (let i: i32 = 0; i < 65536; i++) {
    // The repeats are the last keys added, whose probes are the longest.
    b.addInt(toI64(3400000 + (i < 60000 ? i : i - 5536)), i);
  }
  b.take(conn);
  t.eqI32("60000 keys in one take, 5536 asked again: each bound once", count(keys(conn)), 60000);
};

/**
 * Dense key ranges keep their dedupe: two runs whose slots would overlap
 * under a hash near the identity, then two at offsets drawn from a fixed
 * seed. Each key is bound once.
 */
const dense = (t: Suite): void => {
  const c = ints(65536);
  c.runs = 1;
  const b = new PgBatcher(c);
  const conn = prepared(b, config());
  t.eqI32("two dense ranges 131072 apart: each key bound once", ranges(b, conn, toI64(1), toI64(131073)), 32768);
  t.eqI32("and nothing waits", b.waiting(), 0);
  let seed: i64 = toI64(12345);
  let once: i32 = 0;
  for (let trial: i32 = 0; trial < 8; trial++) {
    seed = (seed * toI64(1103515245) + toI64(12345)) & toI64(2147483647);
    const a: i64 = seed & toI64(1048575);
    seed = (seed * toI64(1103515245) + toI64(12345)) & toI64(2147483647);
    // The second range starts past the first's end, so the two never share a key.
    const from: i64 = a + toI64(16384) + (seed & toI64(1048575));
    if (ranges(b, conn, a, from) === 32768) {
      once += 1;
    }
  }
  t.eqI32("eight pairs at seeded offsets: each key bound once in every one", once, 8);
};

export const main = (): number => {
  const t = new Suite("postgres batch scale");
  collisions(t);
  collidingRows(t);
  growth(t);
  dense(t);
  full(t);
  return t.done();
};
