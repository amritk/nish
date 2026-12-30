// The live checks of nish/net/postgres's PgPool, against a real server:
//
//   live <scenario> <port | url> <user> <password> <database> [sql ...]
//
// A port is TCP to 127.0.0.1; a `postgres://` URL names its own host, which
// may be a socket directory, as `%2Ftmp`.
//
// Every connection sets `search_path=nish_live`, the schema `exec` builds.
// `run.mjs` runs each scenario and compares its output with `expected/`.
//
//   exec        runs each `sql` argument, one group each, in order
//   auth        a query as the user; then a wrong password, 28P01
//   groups      100 groups through a pool of 4, 16 in flight a connection;
//               a 23505 fails only its own group
//   terminate   pg_terminate_backend on a pooled connection from another
//               pool; the slot is built again on its next request
//   pipeline    an error in the middle of five pipelined groups
//   arrays      text[], int8[] and int4[] parameters, unnested by the server
//   intarrays   int4[] and int8[] parameters in text and in binary, read back
//               alike; a refusal under maxOutput; an element OID the
//               statement does not take fails its request only
//   binary      one statement's rows in binary and in text, read alike; two
//               batches of creation times, binary and text, read alike
//   conduit     the Conduit article list, prepared once and run pipelined
//   unix        over a socket, with a wrong password the server never asks
//               for (peer or trust): the user, `select 1`, and 100 rows
//   batch       keyed reads through PgBatcher: users by id, articles by slug,
//               tags by article; duplicate and missing keys, two takes; users
//               by id again under `sorted` false
//   explain     each batcher's plan, sorted and not: whether it has a Sort
//   batchscale  PgBatcher takes of 1, 1024, 1025, 4096 and 65536 requests,
//               each one execution: duplicate, missing and multi-row keys;
//               keys that collide in its table; a failed and an empty run
//
// The `conduit` statement is the multicore server challenge's SPEC.md
// `ARTICLE_LIST_SELECT ORDER_PAGE`,
// https://github.com/arjaythedev/multicore-server-challenge/blob/c301225/SPEC.md.
// Copyright (c) 2026 arjaythedev and the challenge contributors. MIT License;
// see tests/postgres/live/LICENSE.md.
import { connectResult, netAddress, netClose, netRead, netWrite, pollAdd, pollCreate, pollModify, pollRemove, pollWait, tcpConnect, unixConnect } from "nish:net"
import { secret, wipe } from "nish:secret"
import {
  PG_ARRAY_ELEMENT,
  PG_BATCH_DONE,
  PG_BATCH_FAILED,
  PG_BATCH_INT,
  PG_BATCH_MISSING,
  PG_BATCH_NONE,
  PG_BATCH_ROW,
  PG_BATCH_TEXT,
  PG_COMPLETE,
  PG_ARRAY_BAD,
  PG_ARRAY_END,
  PG_ARRAY_NULL,
  PG_ERROR,
  PG_FAILED,
  PG_GROUP_DONE,
  PG_LOST,
  PG_NEED_MORE,
  PG_POOL_NONE,
  PG_ROW,
  PgArrayWalker,
  PgBinaryArray,
  PgBatchConfig,
  PgBatcher,
  PgConfig,
  PgConnection,
  PgPool,
  PG_TARGET_OK,
  PgTarget,
  pgTarget,
  pgTargetUrl,
} from "nish/net/postgres"

const WANT_READ: i32 = 1
const WANT_WRITE: i32 = 2
/** `pollWait`'s readable and hangup bits. */
const READABLE: i32 = 5
/** `netRead` and `netWrite`: nothing to do now. */
const AGAIN: i32 = -11
/** A statement whose parameters, if any, the server infers. */
const noTypes = (): i32[] => new Array<i32>(0)
/** How long one `pump` waits for the server, in milliseconds. */
const PATIENCE: i32 = 10000

/** A pool slot's socket: live from `connect` until its `PG_FAILED`. */
class Socket {
  fd: i32 = -1
  live: boolean = false
  connected: boolean = false
}

const bytesOf = (s: string): u8[] => {
  const out: u8[] = new Array<u8>(s.length)
  for (let k: i32 = 0; k < toI32(s.length) && k < toI32(out.length); k++) {
    out[k] = toU8(s.charCodeAt(k))
  }
  return out
}

/** Writes what `conn` queued; false when the socket is gone. */
const flush = (conn: PgConnection, fd: i32): boolean => {
  while (conn.outputEnd() > conn.outputStart()) {
    const n: i32 = netWrite(fd, conn.outputBuffer(), conn.outputStart(), conn.outputEnd() - conn.outputStart())
    if (n === AGAIN) {
      return true
    }
    if (n <= 0) {
      return false
    }
    conn.sent(n)
  }
  return true
}

/** One pool and its sockets on a poll loop of their own. */
class Driver {
  readonly pool: PgPool
  private readonly sockets: Socket[]
  private readonly addr: u8[]
  private readonly ready: i32[]
  /** The slot the last `next()` event came from. */
  slot: i32 = -1
  /** How many connections `pump` has made. */
  made: i32 = 0
  private readonly loop: i32
  private cursor: i32 = 0

  private readonly target: PgTarget

  constructor(pool: PgPool, target: PgTarget) {
    this.pool = pool
    this.sockets = []
    for (let s: i32 = 0; s < pool.size; s++) {
      this.sockets.push(new Socket())
    }
    this.loop = pollCreate()
    this.target = target
    this.addr = new Array<u8>(18)
    if (!target.unix) {
      netAddress(this.addr, target.host, target.port)
    }
    this.ready = new Array<i32>(64)
  }

  /** Makes the wanted connections, sends what is queued, and reads what arrives within `ms`; false when nothing did. */
  pump(ms: i32): boolean {
    let want: i32 = this.pool.wanted()
    while (want >= 0 && want < toI32(this.sockets.length)) {
      const socket = this.sockets[want]
      const nonce = new Array<u8>(18)
      if (crypto.getRandomValues(nonce).isErr()) {
        console.log("no randomness for a SCRAM nonce")
        return false
      }
      this.pool.connect(want, nonce)
      this.made += 1
      socket.fd = this.target.unix ? unixConnect(this.target.path) : tcpConnect(this.addr)
      socket.live = true
      socket.connected = false
      if (socket.fd < 0 || pollAdd(this.loop, socket.fd, WANT_WRITE, want) < 0) {
        this.pool.connection(want).closed()
      }
      want = this.pool.wanted()
    }
    for (let s: i32 = 0; s < toI32(this.sockets.length); s++) {
      const socket = this.sockets[s]
      if (socket.fd >= 0 && socket.connected) {
        const conn = this.pool.connection(s)
        if (!flush(conn, socket.fd)) {
          conn.closed()
        }
        pollModify(this.loop, socket.fd, conn.outputEnd() > conn.outputStart() ? WANT_READ | WANT_WRITE : WANT_READ, s)
      }
    }
    const n: i32 = pollWait(this.loop, this.ready, ms)
    for (let k: i32 = 0; k < n; k++) {
      const s: i32 = this.ready[2 * k]
      if (s >= 0 && s < toI32(this.sockets.length)) {
        const socket = this.sockets[s]
        const conn = this.pool.connection(s)
        if (!socket.connected) {
          // The socket is writable once its connect finished, or failed.
          if (connectResult(socket.fd) === 0) {
            socket.connected = true
          } else {
            conn.closed()
          }
        } else if ((this.ready[2 * k + 1] & READABLE) !== 0) {
          const got: i32 = netRead(socket.fd, conn.inputBuffer(), conn.inputEnd(), conn.inputRoom())
          // A read error ends the connection as a close does. No server here
          // resets a socket; run.mjs's `reset` check pins the same branch in
          // the carrier.
          if (got === 0 || (got < 0 && got !== AGAIN)) {
            conn.closed()
          } else if (got > 0) {
            conn.received(got)
          }
        }
      }
    }
    return n > 0
  }

  /** The next event from any live slot, `slot` naming it; `PG_NEED_MORE` once all are drained. A `PG_FAILED` slot's socket is closed. */
  next(): i32 {
    while (this.cursor >= 0 && this.cursor < toI32(this.sockets.length)) {
      const s: i32 = this.cursor
      const socket = this.sockets[s]
      if (socket.live) {
        const event: i32 = this.pool.next(s)
        if (event !== PG_NEED_MORE) {
          this.slot = s
          if (event === PG_FAILED) {
            if (socket.fd >= 0) {
              pollRemove(this.loop, socket.fd)
              netClose(socket.fd)
            }
            socket.fd = -1
            socket.live = false
          }
          return event
        }
      }
      this.cursor += 1
    }
    this.cursor = 0
    return PG_NEED_MORE
  }

  /** Ends every live connection and wipes the pool. */
  close(): void {
    for (let s: i32 = 0; s < toI32(this.sockets.length); s++) {
      const socket = this.sockets[s]
      if (socket.fd >= 0) {
        const conn = this.pool.connection(s)
        conn.terminate()
        flush(conn, socket.fd)
        netClose(socket.fd)
        socket.fd = -1
      }
    }
    this.pool.dispose()
  }
}

/** The connection settings the arguments name. */
const liveConfig = (): PgConfig => {
  const config = new PgConfig()
  config.user = process.argv[3]
  config.database = process.argv[5]
  config.options = "-c search_path=nish_live"
  config.applicationName = "nish-live"
  return config
}

/** A pool of `size` connections as the arguments say, `extra` appended to the password. */
const makePool = (size: i32, queue: i32, extra: string): PgPool => poolOf(liveConfig(), size, queue, extra)

/** A pool of `size` connections with `config`, `extra` appended to the password. */
const poolOf = (config: PgConfig, size: i32, queue: i32, extra: string): PgPool => {
  const password = secret(bytesOf(process.argv[4] + extra))
  const pool = new PgPool(config, password, size, queue)
  wipe(password)
  return pool
}

/** Queues an unnamed statement and opens its bind: the caller adds parameters, then `bindEnd()`. */
const adhoc = (conn: PgConnection, sql: string, types: i32[]): void => {
  conn.prepare("", sql, types)
  conn.bindStart("")
}

/** The server's last error on `conn` as `code severity: message`, or `none`. */
const errorOf = (conn: PgConnection): string => {
  const e = conn.lastError
  return e !== null ? `${e.code} ${e.severity}: ${e.message}` : "none"
}

/** The SQLSTATE of the server's last error on `conn`, or "". */
const codeOf = (conn: PgConnection): string => {
  const e = conn.lastError
  return e !== null ? e.code : ""
}

/** A group's error, as a line. */
const failed = (ticket: i32, conn: PgConnection): string => `request ${ticket} failed: ${errorOf(conn)}`

/** `exec`: each SQL argument in its own group, in order on one connection. */
const exec = (target: PgTarget): i32 => {
  const pool = makePool(toI32(1), toI32(256), "")
  const d = new Driver(pool, target)
  const count: i32 = toI32(process.argv.length) - 6
  for (let k: i32 = 0; k < count; k++) {
    pool.request()
  }
  let done: i32 = 0
  let code: i32 = 0
  while (done < count && code === 0) {
    let slot: i32 = pool.dispatch()
    while (slot >= 0) {
      const conn = pool.connection(slot)
      adhoc(conn, process.argv[6 + pool.ticket], noTypes())
      conn.bindEnd()
      pool.send()
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
        code = 1
      } else if (event === PG_GROUP_DONE) {
        done += 1
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      event = d.next()
    }
  }
  d.close()
  console.log(`${done} statements`)
  return code
}

/** Runs `select current_user` through a pool with the password plus `extra`, printing what came back. */
const login = (target: PgTarget, extra: string, label: string): i32 => {
  const pool = makePool(toI32(1), toI32(4), extra)
  const d = new Driver(pool, target)
  pool.request()
  let over: boolean = false
  while (!over) {
    let slot: i32 = pool.dispatch()
    while (slot >= 0) {
      const conn = pool.connection(slot)
      adhoc(conn, "select current_user", noTypes())
      conn.bindEnd()
      pool.send()
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW) {
        console.log(`${label}: ${conn.columnText(toI32(0)) === process.argv[3] ? "the row names the user" : "a row naming someone else"}`)
      } else if (event === PG_GROUP_DONE) {
        console.log(`${label}: request ${pool.ticket} answered`)
        over = true
      } else if (event === PG_LOST) {
        console.log(`${label}: request ${pool.ticket} lost`)
      } else if (event === PG_FAILED) {
        console.log(`${label}: connection failed: ${conn.failure} ${errorOf(conn)}`)
        over = true
      }
      event = d.next()
    }
  }
  d.close()
  console.log(`${label}: password wiped: ${pool.passwordWiped()}`)
  return 0
}

const auth = (target: PgTarget): i32 => login(target, "", "right password") + login(target, "!", "wrong password")

/** The first column of the first row `sql` answers, on a connection of its own; "" for none. */
const one = (target: PgTarget, sql: string): string => {
  const pool = makePool(toI32(1), toI32(1), "")
  const d = new Driver(pool, target)
  pool.request()
  let text: string = ""
  let over: boolean = false
  while (!over) {
    const slot: i32 = pool.dispatch()
    if (slot >= 0) {
      const conn = pool.connection(slot)
      adhoc(conn, sql, noTypes())
      conn.bindEnd()
      pool.send()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      over = true
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW && text === "") {
        text = conn.columnText(toI32(0))
      } else if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
      } else if (event === PG_GROUP_DONE || event === PG_FAILED) {
        over = true
      }
      event = d.next()
    }
  }
  d.close()
  return text
}

/**
 * `groups`: 100 groups through 4 connections, once all 4 are ready. Each
 * inserts its ticket into `live_rows` and doubles it; every 25th from the 7th
 * inserts a duplicate key into `live_uniq` first, so its own insert and probe
 * are skipped and the groups beside it on the connection commit.
 */
const groups = (target: PgTarget): i32 => {
  const total: i32 = 100
  const size: i32 = 4
  const pool = makePool(size, toI32(128), "")
  pool.register("probe", "select $1::int4 * 2", [toI32(23)])
  pool.register("dup", "insert into live_uniq values (1)", noTypes())
  pool.register("put", "insert into live_rows values ($1::int4)", [toI32(23)])
  const d = new Driver(pool, target)
  const rows: i32[] = new Array<i32>(total)
  const dones: i32[] = new Array<i32>(total)
  const carried: i32[] = new Array<i32>(size)
  const codes: string[] = []
  for (let t: i32 = 0; t < total; t++) {
    codes.push("")
    pool.request()
  }
  let done: i32 = 0
  let peak: i32 = 0
  let bad: i32 = 0
  // With no connection ready, each dispatch wants one more: all four start at once.
  for (let s: i32 = 0; s < size; s++) {
    pool.dispatch()
  }
  while (done < total && bad === 0) {
    // Hold the requests until every connection is ready, so each carries some.
    let warm: boolean = d.made === size
    for (let s: i32 = 0; s < size && warm; s++) {
      warm = pool.connection(s).txStatus !== 0
    }
    let slot: i32 = warm ? pool.dispatch() : PG_POOL_NONE
    while (slot >= 0) {
      const conn = pool.connection(slot)
      if (slot < toI32(carried.length)) {
        carried[slot] += 1
      }
      if (pool.ticket % 25 === 7) {
        conn.bindStart("dup")
        conn.bindEnd()
      }
      conn.bindStart("put")
      conn.paramInt(toI64(pool.ticket))
      conn.bindEnd()
      conn.bindStart("probe")
      conn.paramInt(toI64(pool.ticket))
      conn.bindEnd()
      pool.send()
      peak = conn.inFlight > peak ? conn.inFlight : peak
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      const t: i32 = pool.ticket
      if (t >= 0 && t < total && t < toI32(rows.length) && t < toI32(dones.length) && t < toI32(codes.length)) {
        if (event === PG_ROW) {
          rows[t] = conn.int(toI32(0)) === toI64(t) * toI64(2) ? rows[t] + 1 : rows[t] + 1000
        } else if (event === PG_ERROR) {
          codes[t] = codeOf(conn)
        } else if (event === PG_GROUP_DONE) {
          dones[t] += 1
          done += 1
        }
      }
      if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        bad = 1
      }
      event = d.next()
    }
  }
  d.close()
  let answered: i32 = 0
  let once: i32 = 0
  for (let t: i32 = 0; t < total && t < toI32(rows.length) && t < toI32(dones.length) && t < toI32(codes.length); t++) {
    once += dones[t] === 1 ? 1 : 0
    if (codes[t] !== "") {
      console.log(`group ${t}: ${codes[t]}, ${rows[t]} rows`)
    } else {
      answered += rows[t] === 1 ? 1 : 0
    }
  }
  let used: i32 = 0
  for (let s: i32 = 0; s < size && s < toI32(carried.length); s++) {
    used += carried[s] > 0 ? 1 : 0
  }
  console.log(`${once} of ${total} groups done exactly once`)
  console.log(`${answered} groups answered their probe`)
  console.log(`${d.made} connections, ${used} of them carried groups, at most ${peak} in flight on one`)
  console.log(
    `committed: ${one(target, "select count(*) || ' rows, ' || count(*) filter (where k % 25 = 7) || ' from the failed groups, ' || coalesce(sum(k), 0) || ' summed' from live_rows")}`,
  )
  return bad
}

/** `terminate`: one pool's backend is ended from another; the next request builds the slot again. */
const terminate = (target: PgTarget): i32 => {
  const victim = makePool(toI32(1), toI32(4), "")
  const killer = makePool(toI32(1), toI32(4), "")
  const v = new Driver(victim, target)
  const k = new Driver(killer, target)
  // 0: ask the victim its pid; 1: end it from the killer; 2: wait for the victim to fail; 3: ask again; 4: done.
  let phase: i32 = 0
  let pid: string = ""
  // The victim's failure can be read before the killer's answer: it is printed once both are in.
  let lost: string = ""
  victim.request()
  let rounds: i32 = 0
  while (phase < 4) {
    rounds += 1
    if (rounds > 1000) {
      console.log(`stuck in phase ${phase}`)
      return 1
    }
    let slot: i32 = victim.dispatch()
    while (slot >= 0) {
      const conn = victim.connection(slot)
      adhoc(conn, "select pg_backend_pid()::text", noTypes())
      conn.bindEnd()
      victim.send()
      slot = victim.dispatch()
    }
    slot = killer.dispatch()
    while (slot >= 0) {
      const conn = killer.connection(slot)
      adhoc(conn, "select pg_terminate_backend($1::int4)", [toI32(25)])
      conn.paramText(pid)
      conn.bindEnd()
      killer.send()
      slot = killer.dispatch()
    }
    v.pump(toI32(20))
    k.pump(toI32(20))
    let event: i32 = v.next()
    while (event !== PG_NEED_MORE) {
      const conn = victim.connection(v.slot)
      if (event === PG_ROW && phase === 0) {
        pid = conn.columnText(toI32(0))
        console.log("victim: answered with its pid")
      } else if (event === PG_GROUP_DONE && phase === 0) {
        phase = 1
        killer.request()
      } else if (event === PG_ROW && phase === 3) {
        console.log(`victim: answered again, ${conn.columnText(toI32(0)) === pid ? "the same backend" : "a new backend"}`)
      } else if (event === PG_GROUP_DONE && phase === 3) {
        phase = 4
      } else if (event === PG_LOST) {
        console.log(`victim: request ${victim.ticket} lost`)
      } else if (event === PG_FAILED) {
        lost = `victim: connection failed: ${conn.failure} ${errorOf(conn)}`
      }
      event = v.next()
    }
    event = k.next()
    while (event !== PG_NEED_MORE) {
      const conn = killer.connection(k.slot)
      if (event === PG_ROW) {
        console.log(`killer: pg_terminate_backend answered ${conn.columnText(toI32(0))}`)
      } else if (event === PG_GROUP_DONE) {
        phase = 2
      } else if (event === PG_ERROR) {
        console.log(failed(killer.ticket, conn))
      }
      event = k.next()
    }
    if (phase === 2 && lost !== "") {
      console.log(lost)
      phase = 3
      victim.request()
    }
  }
  v.close()
  k.close()
  console.log(`victim: ${v.made} connections made`)
  return 0
}

/** `pipeline`: five groups in flight on one connection, the third dividing by zero before a second statement. */
const pipeline = (target: PgTarget): i32 => {
  const pool = makePool(toI32(1), toI32(8), "")
  pool.register("div", "select 60 / $1::int4", [toI32(23)])
  const d = new Driver(pool, target)
  const divisors: i64[] = [toI64(1), toI64(2), toI64(0), toI64(5), toI64(6)]
  for (let t: i32 = 0; t < toI32(divisors.length); t++) {
    pool.request()
  }
  let done: i32 = 0
  while (done < toI32(divisors.length)) {
    let slot: i32 = pool.dispatch()
    while (slot >= 0) {
      const conn = pool.connection(slot)
      const t: i32 = pool.ticket
      if (t >= 0 && t < toI32(divisors.length)) {
        const divisor: i64 = divisors[t]
        conn.bindStart("div")
        conn.paramInt(divisor)
        conn.bindEnd()
        conn.bindStart("div")
        conn.paramInt(toI64(t + 1))
        conn.bindEnd()
      }
      pool.send()
      console.log(`request ${t} sent, ${conn.inFlight} in flight`)
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW) {
        console.log(`request ${pool.ticket}: ${conn.int(toI32(0))}`)
      } else if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
      } else if (event === PG_GROUP_DONE) {
        console.log(`request ${pool.ticket} done${conn.groupFailed ? ", failed" : ""}`)
        done += 1
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      event = d.next()
    }
  }
  d.close()
  return 0
}

/** The text elements `arrays` binds, NULL among them where `ARRAY_NULL` stands. */
const ARRAY_NULL: string = "<null>"
const awkward = (): string[] => [ARRAY_NULL, "\"", "\\", ",", "{", "}", " x y ", "NULL", "", "é€", ARRAY_NULL]

/** Builds request `t` of `arrays`: one Bind, its array built the way that request names. */
const bindArray = (conn: PgConnection, t: i32): void => {
  if (t === 0 || t === 1) {
    conn.bindStart("texts")
    conn.arrayStart()
    if (t === 0) {
      for (const item of awkward()) {
        if (item === ARRAY_NULL) {
          conn.arrayNull()
        } else {
          const b: u8[] = bytesOf(item)
          conn.arrayElement(b, toI32(0), toI32(b.length))
        }
      }
    }
    conn.arrayEnd()
  } else if (t === 2 || t === 3) {
    const min: i64 = (toI64(-922337203) * toI64(1000000000) - toI64(685477580)) * toI64(10) - toI64(8)
    const values: i64[] = [toI64(7), toI64(-1), toI64(0), min, -(min + toI64(1))]
    conn.bindStart("ints")
    conn.paramIntArray(values, toI32(0), t === 2 ? toI32(values.length) : toI32(0))
  } else {
    // The literal is text, so the server reads it as the type it inferred: int4 here.
    conn.bindStart("int4s")
    conn.arrayStart()
    const digits: u8[] = bytesOf("-42")
    conn.arrayElement(digits, toI32(0), toI32(3))
    conn.arrayElement(digits, toI32(1), toI32(2))
    conn.arrayEnd()
  }
  conn.bindEnd()
}

/**
 * `arrays`: array parameters built element by element and from an `i64[]`,
 * unnested by the server; awkward text, NULLs, the empty array, the extreme
 * int8s, and a text literal the server reads as `int4[]`.
 */
const arrays = (target: PgTarget): i32 => {
  const pool = makePool(toI32(1), toI32(8), "")
  pool.register("texts", "select x, ord from unnest($1::text[]) with ordinality as u(x, ord)", noTypes())
  pool.register("ints", "select x, ord from unnest($1::int8[]) with ordinality as u(x, ord)", noTypes())
  pool.register("int4s", "select x + 1, pg_typeof(x)::text from unnest($1::int4[]) as u(x)", noTypes())
  const d = new Driver(pool, target)
  const requests: i32 = 5
  for (let t: i32 = 0; t < requests; t++) {
    pool.request()
  }
  let done: i32 = 0
  while (done < requests) {
    let slot: i32 = pool.dispatch()
    while (slot >= 0) {
      const t: i32 = pool.ticket
      if (t >= 0 && t < requests) {
        bindArray(pool.connection(slot), t)
      }
      pool.send()
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW) {
        const x: string = conn.isNull(toI32(0)) ? "NULL" : `[${conn.columnText(toI32(0))}]`
        console.log(`request ${pool.ticket}: ${conn.columnText(toI32(1))} ${x}`)
      } else if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
      } else if (event === PG_GROUP_DONE) {
        console.log(`request ${pool.ticket} done${conn.groupFailed ? ", failed" : ""}`)
        done += 1
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      event = d.next()
    }
  }
  d.close()
  return 0
}

/** `intarrays`' cap on queued output: a 2,000-element array fits under it, a 10,000-element one does not. */
const INT_OUTPUT: i32 = 65536

/** One `intarrays` case: an `int4[]` or `int8[]` parameter, sent once in text and once in binary. */
class IntCase {
  readonly name: string
  readonly int4: boolean
  readonly values: i64[]
  /** Built element by element, with a NULL where `nulls` holds true; otherwise from the `i64[]` window. */
  readonly nulls: boolean[]

  constructor(name: string, int4: boolean, values: i64[], nulls: boolean[]) {
    this.name = name
    this.int4 = int4
    this.values = values
    this.nulls = nulls
  }
}

/** `count` values from `first`, `step` apart. */
const intRun = (first: i64, step: i64, count: i32): i64[] => {
  const out: i64[] = []
  for (let i: i32 = 0; i < count; i++) {
    out.push(first + step * toI64(i))
  }
  return out
}

const intCases = (): IntCase[] => {
  const min8: i64 = (toI64(-922337203) * toI64(1000000000) - toI64(685477580)) * toI64(10) - toI64(8)
  const none: boolean[] = []
  return [
    new IntCase("int4 empty", true, [], none),
    new IntCase("int4 one", true, [toI64(42)], none),
    new IntCase("int4 nulls", true, [toI64(0), toI64(5), toI64(0)], [true, false, true]),
    new IntCase("int4 edges", true, [toI64(-2147483648), toI64(2147483647)], none),
    new IntCase("int4 2000", true, intRun(toI64(-1000000000), toI64(1000003), toI32(2000)), none),
    new IntCase("int8 empty", false, [], none),
    new IntCase("int8 one", false, [toI64(-1)], none),
    new IntCase("int8 nulls", false, [min8, toI64(0), toI64(7)], [false, true, false]),
    new IntCase("int8 edges", false, [min8, -(min8 + toI64(1))], none),
    new IntCase("int8 2000", false, intRun(min8, toI64(4611686) * toI64(1000000000) + toI64(18427387), toI32(2000)), none),
    new IntCase("int8 10000", false, intRun(min8, toI64(922337) * toI64(1000000000) + toI64(203685477), toI32(10000)), none),
  ]
}

/** Binds `c`'s array in text or binary: from the window, or element by element when it has NULLs; false when refused for room. */
const intArray = (conn: PgConnection, c: IntCase, binary: boolean): boolean => {
  const n: i32 = toI32(c.values.length)
  if (c.nulls.length === 0) {
    if (!binary) {
      return conn.paramIntArray(c.values, toI32(0), n)
    }
    return c.int4 ? conn.paramInt4Array(c.values, toI32(0), n) : conn.paramInt8Array(c.values, toI32(0), n)
  }
  if (binary ? !conn.binaryArrayStart(c.int4 ? toI32(23) : toI32(20)) : !conn.arrayStart()) {
    return false
  }
  for (let i: i32 = 0; i < n; i++) {
    const ok: boolean = c.nulls[i] ? (binary ? conn.binaryArrayNull() : conn.arrayNull()) : binary ? conn.binaryArrayInt(c.values[i]) : conn.arrayInt(c.values[i])
    if (!ok) {
      return false
    }
  }
  conn.arrayEnd()
  return true
}

/**
 * What `intarrays` reads back of every array: its length, its non-NULL
 * elements, their least, greatest and sum, each element weighted by its
 * position (so an array sent out of order differs), and the elements of a
 * short one.
 */
const INT_SUMMARY: string =
  "count(*), count(x), min(x), max(x), sum(x), sum(x::numeric * ord), case when count(*) <= 4 then string_agg(coalesce(x::text, 'NULL'), ' ' order by ord) else '...' end"

/** The request `t` of `intarrays` names: a case in text or binary, the mismatch, or the request after it. */
const intLabel = (cases: IntCase[], t: i32): string => {
  const paired: i32 = 2 * toI32(cases.length)
  if (t < 0 || t > paired + 1) {
    return `request ${t}`
  }
  if (t === paired) {
    return "int4[] binary to int8[]"
  }
  if (t > paired) {
    return "int8[] binary after it"
  }
  const k: i32 = t >> 1
  return `${cases[k].name} ${(t & 1) === 1 ? "binary" : "text"}`
}

/**
 * `intarrays`: `int4[]` and `int8[]` parameters in text and in binary, read
 * back alike: empty, one element, NULLs, the type's extremes, arrays that grow
 * the output buffer and one past `maxOutput`, refused in both formats and
 * sent empty instead. Then a binary `int4[]` sent where the statement takes
 * `int8[]`: the server's error fails that request only, and the next one on
 * the connection succeeds.
 */
const intarrays = (target: PgTarget): i32 => {
  const config = liveConfig()
  config.maxOutput = INT_OUTPUT
  const cases = intCases()
  const paired: i32 = 2 * toI32(cases.length)
  // Then the mismatch, and a request after it.
  const requests: i32 = paired + 2
  const pool = poolOf(config, toI32(1), requests, "")
  pool.register("int4s", `select ${INT_SUMMARY} from unnest($1::int4[]) with ordinality as u(x, ord)`, noTypes())
  pool.register("int8s", `select ${INT_SUMMARY} from unnest($1::int8[]) with ordinality as u(x, ord)`, noTypes())
  const seen: string[] = []
  for (let t: i32 = 0; t < requests; t++) {
    pool.request()
    seen.push("")
  }
  const d = new Driver(pool, target)
  let done: i32 = 0
  let sent: i32 = 0
  while (done < requests) {
    // One request in flight at a time, so a bind meets an empty output buffer
    // and only the case past `maxOutput` is refused.
    const slot: i32 = sent === done ? pool.dispatch() : toI32(-1)
    if (slot >= 0) {
      sent += 1
      const t: i32 = pool.ticket
      const conn = pool.connection(slot)
      if (t < paired) {
        const k: i32 = t >> 1
        const c = cases[k]
        const binary: boolean = (t & 1) === 1
        conn.bindStart(c.int4 ? "int4s" : "int8s")
        if (!intArray(conn, c, binary)) {
          console.log(`${c.name} ${binary ? "binary" : "text"}: refused under maxOutput, sent empty`)
          conn.bindCancel()
          conn.bindStart(c.int4 ? "int4s" : "int8s")
          conn.paramIntArray(c.values, toI32(0), toI32(0))
        }
      } else {
        conn.bindStart("int8s")
        const values: i64[] = [toI64(1), toI64(2)]
        if (t === paired) {
          conn.paramInt4Array(values, toI32(0), toI32(2))
        } else {
          conn.paramInt8Array(values, toI32(0), toI32(2))
        }
      }
      conn.bindEnd()
      pool.send()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      const t: i32 = pool.ticket
      if (event === PG_ROW) {
        const label: string = intLabel(cases, t)
        const cols: string[] = []
        for (let c: i32 = 0; c < 7; c++) {
          cols.push(conn.isNull(c) ? "NULL" : conn.columnText(c))
        }
        const row: string = cols.join(" ")
        seen[t] = row
        console.log(`${label}: ${row}`)
      } else if (event === PG_ERROR) {
        console.log(`${intLabel(cases, t)}: ${codeOf(conn)}`)
      } else if (event === PG_GROUP_DONE) {
        done += 1
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      event = d.next()
    }
  }
  d.close()
  let agree: i32 = 0
  for (let k: i32 = 0; k < toI32(cases.length); k++) {
    if (seen[2 * k] !== "" && seen[2 * k] === seen[2 * k + 1]) {
      agree += 1
    } else {
      console.log(`${cases[k].name}: text and binary differ`)
    }
  }
  console.log(`text and binary agree on ${agree} of ${cases.length} cases`)
  return 0
}

/**
 * The statement `binary` runs: every column kind the binary decoders read, at
 * its edges, then an `int4[]` and an `int8[]` column, each empty, one element
 * or 1000 elements across the rows.
 */
const KINDS: string =
  "select x.n::int2, x.n::int4, x.big, x.ok, x.f, x.label, x.at, x.at::timestamp, x.ia, x.la from (values " +
  "(-7, '-9223372036854775808'::int8, true, -1.5::float8, 'é€ text', '2025-12-31 23:59:19.409876+00'::timestamptz, '{}'::int4[], '{-9223372036854775808}'::int8[]), " +
  "(32767, 9223372036854775807, false, 0.1, '', '1999-12-31 23:59:59.999999+00', '{2147483647}'::int4[], '{}'::int8[]), " +
  "(-32768, 9007199254740993, null, null, null, '2024-02-29 23:59:59.9995+00', array(select g from generate_series(-500, 499) g), array(select g::int8 * 4294967296 from generate_series(-500, 499) g)), " +
  "(0, -1, true, 0, 'x', '0001-01-01 00:00:00+00', '{}'::int4[], '{0}'::int8[]), " +
  "(1, 1, false, 1e300, 'y', 'infinity', '{-1,1}'::int4[], '{}'::int8[])) as x(n, big, ok, f, label, at, ia, la)"

/** The time a decoder wrote to `out` when it answered `n`, or `?` when it refused it. */
const timeOf = (n: i32, out: u8[]): string => (n < 0 ? "?" : String.fromBytes(out, 0, n))

/**
 * An int array column in binary as `[count first last]`, `[0]` when it is
 * empty, or `?` when `PgBinaryArray` refuses it.
 */
const arrayOfBinary = (conn: PgConnection, c: i32): string => {
  const w: PgBinaryArray = new PgBinaryArray(conn.binary)
  w.begin(conn.inputBuffer(), conn.colStart(c), conn.colLength(c))
  let first: string = ""
  let last: string = ""
  let r: i32 = w.next()
  while (r === PG_ARRAY_ELEMENT) {
    last = `${w.int()}`
    if (first === "") {
      first = last
    }
    r = w.next()
  }
  if (r !== PG_ARRAY_END) {
    return "?"
  }
  return w.count === 0 ? "[0]" : `[${w.count} ${first} ${last}]`
}

/** The same array column in text, in the same form as `arrayOfBinary`. */
const arrayOfText = (conn: PgConnection, c: i32): string => {
  const w: PgArrayWalker = new PgArrayWalker()
  const b: u8[] = conn.inputBuffer()
  w.begin(b, conn.colStart(c), conn.colLength(c))
  let count: i32 = 0
  let first: string = ""
  let last: string = ""
  let r: i32 = w.next()
  while (r === PG_ARRAY_ELEMENT) {
    last = String.fromBytes(b, w.start, w.start + w.length)
    if (count === 0) {
      first = last
    }
    count += 1
    r = w.next()
  }
  if (r !== PG_ARRAY_END) {
    return "?"
  }
  return count === 0 ? "[0]" : `[${count} ${first} ${last}]`
}

/** A row of `KINDS`, each column read with the binary or the text decoder for its type, NULL as `NULL`. */
const kindsRow = (conn: PgConnection, binary: boolean, out: u8[]): string => {
  const parts: string[] = []
  const b: u8[] = conn.inputBuffer()
  for (let c: i32 = 0; c < conn.columns; c++) {
    if (conn.isNull(c)) {
      parts.push("NULL")
    } else if (c <= 2) {
      parts.push(`${binary ? conn.binaryInt(c) : conn.int(c)}`)
    } else if (c === 3) {
      parts.push(`${binary ? conn.binaryBool(c) : conn.bool(c)}`)
    } else if (c === 4) {
      parts.push(binary ? `${conn.binaryFloat(c)}` : conn.columnText(c))
    } else if (c === 5) {
      parts.push(`[${conn.columnText(c)}]`)
    } else if (c >= 8) {
      parts.push(binary ? arrayOfBinary(conn, c) : arrayOfText(conn, c))
    } else if (binary) {
      parts.push(timeOf(conn.binary.timestamp(b, conn.colStart(c), conn.colLength(c), out, toI32(0)), out))
    } else {
      parts.push(timeOf(conn.text.timestamp(b, conn.colStart(c), conn.colLength(c), out, toI32(0)), out))
    }
  }
  return parts.join(" ")
}

/** `binary`'s batched statement: each article's creation time, read by a batch in binary or in text. */
const STAMPS: string = "select a.created_at from articles a where a.id = q.key"

/** A batcher named `name` for `STAMPS`, its rows in binary when `binary`. */
const stamps = (name: string, binary: boolean): PgBatcher => {
  const config = new PgBatchConfig()
  config.name = name
  config.keyType = PG_BATCH_INT
  config.select = STAMPS
  config.binary = binary
  return new PgBatcher(config)
}

/** Logs the events `row`, `end` or `fail` left on batcher `b`'s run `r`, each row's creation time read in binary when `binary`. */
const stampEvents = (b: PgBatcher, r: i32, binary: boolean, conn: PgConnection, out: u8[]): void => {
  let event: i32 = b.next(r)
  while (event !== PG_BATCH_NONE) {
    if (event === PG_BATCH_ROW) {
      const buf: u8[] = conn.inputBuffer()
      const n: i32 = binary
        ? conn.binary.timestamp(buf, conn.colStart(toI32(0)), conn.colLength(toI32(0)), out, toI32(0))
        : conn.text.timestamp(buf, conn.colStart(toI32(0)), conn.colLength(toI32(0)), out, toI32(0))
      console.log(`${b.name} ${b.tag}: ${timeOf(n, out)}`)
    } else if (event === PG_BATCH_DONE) {
      console.log(`${b.name} ${b.tag} done`)
    } else if (event === PG_BATCH_MISSING) {
      console.log(`${b.name} ${b.tag} missing`)
    } else if (event === PG_BATCH_FAILED) {
      console.log(`${b.name} ${b.tag} failed`)
    }
    event = b.next(r)
  }
}

/**
 * `binary`: one statement bound twice in one group, its rows asked for in
 * binary, then in text; ints at their edges, a bool, a float8, UTF-8 text,
 * times before and after 2000 cut to milliseconds, and infinity refused.
 * int4[] and int8[] columns, empty, one element and many, read as
 * `PgBinaryArray` reads them in binary and as `PgArrayWalker` in text.
 * Then the same group takes two batches of `STAMPS`, one binary and one
 * text: each routes by its ordinal, binary's read with `binaryInt`, and the
 * two print the same creation times.
 */
const binary = (target: PgTarget): i32 => {
  const pool = makePool(toI32(1), toI32(8), "")
  pool.register("kinds", KINDS, noTypes())
  const stampers: PgBatcher[] = [stamps("stamps_binary", true), stamps("stamps_text", false)]
  for (const s of stampers) {
    pool.register(s.name, s.sql, noTypes())
  }
  const articleIds: i64[] = [toI64(2), toI64(1), toI64(9), toI64(2)]
  for (let t: i32 = 0; t < toI32(articleIds.length); t++) {
    for (const s of stampers) {
      s.addInt(articleIds[t], t)
    }
  }
  const runs: i32[] = [-1, -1]
  const d = new Driver(pool, target)
  const out: u8[] = new Array<u8>(24)
  pool.request()
  let done: boolean = false
  let executions: i32 = 0
  while (!done) {
    let slot: i32 = pool.dispatch()
    while (slot >= 0) {
      const conn = pool.connection(slot)
      conn.bindStartBinary("kinds")
      conn.bindEnd()
      conn.bindStart("kinds")
      conn.bindEnd()
      for (let k: i32 = 0; k < toI32(stampers.length) && k < toI32(runs.length); k++) {
        runs[k] = stampers[k].take(conn)
      }
      pool.send()
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW && executions >= 2) {
        const k: i32 = executions - 2
        stampers[k].row(runs[k], conn)
        stampEvents(stampers[k], runs[k], k === 0, conn, out)
      } else if (event === PG_ROW) {
        const isBinary: boolean = executions === 0
        conn.text.reset()
        conn.binary.reset()
        const line: string = kindsRow(conn, isBinary, out)
        const failed: boolean = isBinary ? conn.binary.failed : conn.text.failed
        console.log(`${isBinary ? "binary" : "text"}: ${line}${failed ? " (failed)" : ""}`)
      } else if (event === PG_COMPLETE) {
        if (executions >= 2) {
          const k: i32 = executions - 2
          stampers[k].end(runs[k])
          stampEvents(stampers[k], runs[k], k === 0, conn, out)
        }
        executions += 1
      } else if (event === PG_ERROR && executions >= 2) {
        const k: i32 = executions - 2
        stampers[k].fail(runs[k])
        stampEvents(stampers[k], runs[k], k === 0, conn, out)
      } else if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
      } else if (event === PG_GROUP_DONE) {
        console.log(`request ${pool.ticket} done${conn.groupFailed ? ", failed" : ""}`)
        done = true
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      event = d.next()
    }
  }
  d.close()
  return 0
}

const HEX: string = "0123456789abcdef"

/** `s` as a JSON string. */
const jsonString = (s: string): string => {
  const out: string[] = ["\""]
  for (let k: i32 = 0; k < toI32(s.length); k++) {
    const c: i32 = toI32(s.charCodeAt(k))
    if (c === 34) {
      out.push("\\\"")
    } else if (c === 92) {
      out.push("\\\\")
    } else if (c < 32) {
      out.push(`\\u00${HEX.slice(c >> 4, (c >> 4) + 1)}${HEX.slice(c & 15, (c & 15) + 1)}`)
    } else {
      out.push(String.fromCharCode(c))
    }
  }
  out.push("\"")
  return out.join("")
}

/** Column `c` as a JSON string, or `null`. */
const jsonText = (conn: PgConnection, c: i32): string => (conn.isNull(c) ? "null" : jsonString(conn.columnText(c)))

/** Column `c`, a `timestamptz`, as RFC 3339 in UTC with milliseconds. */
const jsonTime = (conn: PgConnection, c: i32, out: u8[]): string => {
  const n: i32 = conn.text.timestamp(conn.inputBuffer(), conn.colStart(c), conn.colLength(c), out, toI32(0))
  return n < 0 ? "\"?\"" : `"${String.fromBytes(out, 0, n)}"`
}

/** Column `c`, a `text[]`, as a JSON array of strings. */
const jsonTags = (conn: PgConnection, c: i32, walker: PgArrayWalker, out: u8[]): string => {
  walker.begin(conn.inputBuffer(), conn.colStart(c), conn.colLength(c))
  const items: string[] = []
  let event: i32 = walker.next()
  while (event === PG_ARRAY_ELEMENT || event === PG_ARRAY_NULL) {
    const n: i32 = event === PG_ARRAY_NULL ? -1 : walker.copy(out, toI32(0))
    items.push(event === PG_ARRAY_NULL ? "null" : n < 0 ? "\"?\"" : jsonString(String.fromBytes(out, 0, n)))
    event = walker.next()
  }
  return event === PG_ARRAY_END ? `[${items.join(",")}]` : "\"?\""
}

/** `conduit`: the article list for three viewers and pages, the statement prepared once on one connection. */
const conduit = (target: PgTarget): i32 => {
  const pool = makePool(toI32(1), toI32(8), "")
  pool.register(
    "article_list",
    "SELECT a.id, a.slug, a.title, a.description, a.created_at, a.updated_at, " +
      "ARRAY(SELECT t.name FROM article_tags at JOIN tags t ON t.id = at.tag_id " +
      "WHERE at.article_id = a.id ORDER BY t.name) AS tag_list, " +
      "(SELECT count(*) FROM favorites f WHERE f.article_id = a.id) AS favorites_count, " +
      "EXISTS (SELECT 1 FROM favorites f WHERE f.article_id = a.id AND f.user_id = $1) AS favorited, " +
      "u.username, u.bio, u.image, " +
      "EXISTS (SELECT 1 FROM follows fo WHERE fo.follower_id = $1 AND fo.followee_id = a.author_id) AS following " +
      "FROM articles a JOIN users u ON u.id = a.author_id " +
      "ORDER BY a.id DESC LIMIT $2 OFFSET $3",
    [toI32(20), toI32(20), toI32(20)]
  )
  const d = new Driver(pool, target)
  // viewer, limit, offset: anonymous (0), then two signed-in viewers paging.
  const viewers: i64[] = [toI64(0), toI64(1), toI64(2)]
  const limits: i64[] = [toI64(20), toI64(2), toI64(2)]
  const offsets: i64[] = [toI64(0), toI64(0), toI64(2)]
  for (let t: i32 = 0; t < toI32(viewers.length); t++) {
    pool.request()
  }
  const walker = new PgArrayWalker()
  const scratch = new Array<u8>(256)
  let done: i32 = 0
  let code: i32 = 0
  while (done < toI32(viewers.length)) {
    let slot: i32 = pool.dispatch()
    while (slot >= 0) {
      const conn = pool.connection(slot)
      const t: i32 = pool.ticket
      if (t >= 0 && t < toI32(viewers.length) && t < toI32(limits.length) && t < toI32(offsets.length)) {
        const viewer: i64 = viewers[t]
        const limit: i64 = limits[t]
        const offset: i64 = offsets[t]
        conn.bindStart("article_list")
        conn.paramInt(viewer)
        conn.paramInt(limit)
        conn.paramInt(offset)
        conn.bindEnd()
      }
      pool.send()
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW) {
        conn.text.reset()
        const author: string =
          `{"username":${jsonText(conn, toI32(9))},"bio":${jsonText(conn, toI32(10))},` +
          `"image":${jsonText(conn, toI32(11))},"following":${conn.bool(toI32(12))}}`
        console.log(
          `request ${pool.ticket}: {"slug":${jsonText(conn, toI32(1))},"title":${jsonText(conn, toI32(2))},` +
            `"description":${jsonText(conn, toI32(3))},"tagList":${jsonTags(conn, toI32(6), walker, scratch)},` +
            `"createdAt":${jsonTime(conn, toI32(4), scratch)},"updatedAt":${jsonTime(conn, toI32(5), scratch)},` +
            `"favorited":${conn.bool(toI32(8))},"favoritesCount":${conn.int(toI32(7))},"author":${author}}`
        )
        if (conn.text.failed) {
          console.log(`request ${pool.ticket}: a column did not decode`)
          code = 1
        }
      } else if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
        code = 1
      } else if (event === PG_GROUP_DONE) {
        console.log(`request ${pool.ticket} done`)
        done += 1
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      event = d.next()
    }
  }
  d.close()
  console.log(`${d.made} connection, the statement prepared once`)
  return code
}

/** A batcher of `keyType` named `name`, `select` its query for one key `q.key`, taking at most `most` requests at once. */
const batcher = (name: string, keyType: i32, select: string, orderBy: string, most: i32): PgBatcher => sortedBatcher(name, keyType, select, orderBy, most, true)

/** `batcher`, its statement ordered by ordinal only if `sorted`. */
const sortedBatcher = (name: string, keyType: i32, select: string, orderBy: string, most: i32, sorted: boolean): PgBatcher => {
  const config = new PgBatchConfig()
  config.name = name
  config.keyType = keyType
  config.select = select
  config.orderBy = orderBy
  config.maxRequests = most
  config.sorted = sorted
  return new PgBatcher(config)
}

/** Appends `line` to `log`, a newline between lines. */
const logLine = (log: string, line: string): string => (log === "" ? line : `${log}\n${line}`)

/** Logs the events `row`, `end` or `fail` left on batcher `b`'s run `r` onto `log`; the row's first column for each `PG_BATCH_ROW`. */
const routeBatch = (b: PgBatcher, r: i32, conn: PgConnection, log: string): string => {
  let out: string = log
  let event: i32 = b.next(r)
  while (event !== PG_BATCH_NONE) {
    if (event === PG_BATCH_ROW) {
      out = logLine(out, `${b.name} ${b.tag}: ${conn.isNull(toI32(0)) ? "NULL" : conn.columnText(toI32(0))}`)
    } else if (event === PG_BATCH_DONE) {
      out = logLine(out, `${b.name} ${b.tag} done`)
    } else if (event === PG_BATCH_MISSING) {
      out = logLine(out, `${b.name} ${b.tag} missing`)
    } else if (event === PG_BATCH_FAILED) {
      out = logLine(out, `${b.name} ${b.tag} failed`)
    }
    event = b.next(r)
  }
  return out
}

/**
 * `batch`: keyed reads through three `PgBatcher`s on one pooled connection,
 * each take one group. Users by id, four requests a take, so six take two;
 * articles by slug; and tags by article, several rows a key in name order;
 * then users by id unsorted, every request's last event after the execution's
 * end. Each has a duplicate key and a key with no row. A take's line and its
 * events are logged under its request and printed batcher by batcher at the
 * end, so the output does not depend on when the server's answers arrive;
 * the take line leaves out its run handle, which does (a second take may come
 * before or after the first run is answered).
 */
const batch = (target: PgTarget): i32 => {
  const batchers: PgBatcher[] = [
    batcher("users_by_id", PG_BATCH_INT, "select u.username from users u where u.id = q.key", "", toI32(4)),
    batcher("article_by_slug", PG_BATCH_TEXT, "select a.title from articles a where a.slug = q.key", "", toI32(32)),
    batcher(
      "tags_by_article",
      PG_BATCH_INT,
      "select tg.name from article_tags at join tags tg on tg.id = at.tag_id where at.article_id = q.key",
      "t.name",
      toI32(32)
    ),
    sortedBatcher("users_unsorted", PG_BATCH_INT, "select u.username from users u where u.id = q.key", "", toI32(32), false),
  ]
  const pool = makePool(toI32(1), toI32(8), "")
  for (const b of batchers) {
    pool.register(b.name, b.sql, noTypes())
  }
  const userIds: i64[] = [toI64(3), toI64(1), toI64(3), toI64(9), toI64(2), toI64(1)]
  for (let t: i32 = 0; t < toI32(userIds.length); t++) {
    batchers[0].addInt(userIds[t], t)
    batchers[3].addInt(userIds[t], t)
  }
  const slugs: string[] = ["quotes-2", "nope", "notes-1", "quotes-2"]
  for (let t: i32 = 0; t < toI32(slugs.length); t++) {
    const b: u8[] = bytesOf(slugs[t])
    batchers[1].addText(b, toI32(0), toI32(b.length), t)
  }
  const articleIds: i64[] = [toI64(2), toI64(1), toI64(3), toI64(2)]
  for (let t: i32 = 0; t < toI32(articleIds.length); t++) {
    batchers[2].addInt(articleIds[t], t)
  }
  const d = new Driver(pool, target)
  // Each pool request is one take of one batcher: which, the run it got, and
  // its log. The scenario makes far fewer than `ring` requests, so a slot's
  // index is its ticket and the slots are in take order.
  const ring: i32 = 64
  const whose: i32[] = new Array<i32>(ring)
  const runs: i32[] = new Array<i32>(ring)
  const logs: string[] = []
  for (let at: i32 = 0; at < ring; at++) {
    whose[at] = -1
    logs.push("")
  }
  const asked: boolean[] = new Array<boolean>(batchers.length)
  let open: i32 = 0
  let code: i32 = 0
  while (true) {
    for (let k: i32 = 0; k < toI32(batchers.length) && k < toI32(asked.length); k++) {
      if (!asked[k] && batchers[k].waiting() > 0) {
        const ticket: i32 = pool.request()
        if (ticket >= 0) {
          whose[ticket % ring] = k
          runs[ticket % ring] = -1
          asked[k] = true
          open += 1
        }
      }
    }
    if (open === 0) {
      break
    }
    let slot: i32 = pool.dispatch()
    while (slot >= 0) {
      const t: i32 = pool.ticket
      const k: i32 = whose[t % ring]
      if (k >= 0 && k < toI32(batchers.length) && k < toI32(asked.length)) {
        asked[k] = false
        const b: PgBatcher = batchers[k]
        const r: i32 = b.take(pool.connection(slot))
        runs[t % ring] = r
        logs[t % ring] = logLine(logs[t % ring], `${b.name} take, ${b.waiting()} waiting`)
      }
      if (!pool.send()) {
        open -= 1
      }
      slot = pool.dispatch()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      // The pool's own events, a prepare's, name no request.
      const at: i32 = pool.ticket >= 0 ? pool.ticket % ring : -1
      const k: i32 = at >= 0 ? whose[at] : -1
      const r: i32 = at >= 0 ? runs[at] : -1
      if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
        code = 1
      }
      if ((event === PG_ROW || event === PG_COMPLETE || event === PG_ERROR) && r >= 0 && k >= 0 && k < toI32(batchers.length)) {
        const b: PgBatcher = batchers[k]
        if (event === PG_COMPLETE) {
          b.end(r)
        } else if (event === PG_ERROR) {
          b.fail(r)
        } else if (!b.row(r, conn)) {
          console.log(`${b.name}: a row refused`)
          code = 1
        }
        logs[at] = routeBatch(b, r, conn, logs[at])
      }
      if (event === PG_GROUP_DONE) {
        open -= 1
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      event = d.next()
    }
  }
  d.close()
  for (let k: i32 = 0; k < toI32(batchers.length); k++) {
    for (let at: i32 = 0; at < ring; at++) {
      if (whose[at] === k && logs[at] !== "") {
        console.log(logs[at])
      }
    }
  }
  return code
}

/** The rows `batchscale`'s statement gives key `k`: its low 31 bits mod 3, numbered from 1, so none when they divide by 3. */
const rowsOf = (k: i64): i32 => toI32((k & toI64(2147483647)) % toI64(3))

const LOW32: i64 = 4294967295
const GOLDEN: i64 = 2654435769

/** The int8 key `j * 2^32 + (j * 2654435769 mod 2^32)`: its low half is its high half times the multiplier the batcher's int hash xors in, so every such key hashes to the same slot. */
const collidingKey = (j: i32): i64 => (toI64(j) << toI64(32)) + ((toI64(j) * GOLDEN) & LOW32)

/**
 * One `batchscale` case: a batcher taking at most `n` requests, `n` of them
 * queued, request `t`'s key `keyOf(t)`, the first `distinct` of them different
 * and the rest repeats, one take on one pooled connection.
 * Checks every request was answered as `rowsOf` says, each row naming the
 * request's own key, rows in order and `done` after them; or `failed`, when
 * `fails`. Checks too that one execution answered them all and none waits,
 * and, by the rows the server sent, whether each key was bound once: it was
 * unless the case `collides`, when repeats must have been bound again. A key
 * with no row bound twice sends nothing more, so that check says nothing of
 * such a key, nor of a case where the server sends no row at all.
 * Prints a line of counts.
 */
const scaleCase = (target: PgTarget, label: string, n: i32, distinct: i32, select: string, fails: boolean, collides: boolean, keyOf: (t: i32) => i64): i32 => {
  const config = new PgBatchConfig()
  config.name = "scale"
  config.keyType = PG_BATCH_INT
  config.select = select
  config.maxRequests = n
  config.maxBytes = toI32(4194304)
  config.queueSize = n
  const b = new PgBatcher(config)
  const pgConfig = liveConfig()
  pgConfig.maxOutput = toI32(8388608)
  const pool = poolOf(pgConfig, toI32(1), toI32(1), "")
  pool.register(b.name, b.sql, noTypes())
  const keys: i64[] = new Array<i64>(n)
  for (let t: i32 = 0; t < n; t++) {
    keys[t] = keyOf(t)
    if (!b.addInt(keys[t], t)) {
      console.log(`${label}: request ${t} refused`)
      return 1
    }
  }
  // Per request: rows seen, and its outcome, 0 open, 1 done, 2 missing, 3 failed.
  const seen: i32[] = new Array<i32>(n)
  const outcome: i32[] = new Array<i32>(n)
  let wrong: i32 = 0
  let rows: i32 = 0
  // Rows the server sent, and executions it ended, complete or failed.
  let sent: i32 = 0
  let executions: i32 = 0
  const d = new Driver(pool, target)
  pool.request()
  let r: i32 = -1
  let over: boolean = false
  let code: i32 = 0
  while (!over) {
    const slot: i32 = pool.dispatch()
    if (slot >= 0) {
      r = b.take(pool.connection(slot))
      pool.send()
    }
    if (!d.pump(PATIENCE)) {
      console.log(`${label}: timed out`)
      return 1
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW) {
        sent += 1
      } else if (event === PG_COMPLETE || event === PG_ERROR) {
        executions += 1
      }
      if (r >= 0 && event === PG_COMPLETE) {
        b.end(r)
      } else if (r >= 0 && event === PG_ERROR) {
        if (!fails) {
          console.log(failed(pool.ticket, conn))
          code = 1
        } else {
          // The run fails for the reason the statement gives, division by zero, and no other.
          const error = conn.lastError
          const sqlstate: string = error === null ? "no error" : error.code
          if (sqlstate !== "22012") {
            console.log(`${label}: failed with ${sqlstate}, not 22012`)
            code = 1
          }
        }
        b.fail(r)
      } else if (r >= 0 && event === PG_ROW && !b.row(r, conn)) {
        console.log(`${label}: a row refused`)
        code = 1
      } else if (event === PG_GROUP_DONE) {
        over = true
      } else if (event === PG_LOST || event === PG_FAILED) {
        console.log(`${label}: connection failed: ${conn.failure} ${errorOf(conn)}`)
        return 1
      }
      if (r >= 0 && (event === PG_ROW || event === PG_COMPLETE || event === PG_ERROR)) {
        let e: i32 = b.next(r)
        while (e !== PG_BATCH_NONE) {
          const t: i32 = b.tag
          if (t < 0 || t >= n || outcome[t] !== 0) {
            wrong += 1
          } else if (e === PG_BATCH_ROW) {
            seen[t] += 1
            rows += 1
            if (conn.columnText(toI32(0)) !== `${keys[t]}` || parseInt(conn.columnText(toI32(1))) !== seen[t]) {
              wrong += 1
            }
          } else if (e === PG_BATCH_DONE) {
            outcome[t] = 1
          } else if (e === PG_BATCH_MISSING) {
            outcome[t] = 2
          } else if (e === PG_BATCH_FAILED) {
            outcome[t] = 3
          }
          e = b.next(r)
        }
      }
      event = d.next()
    }
  }
  d.close()
  let done: i32 = 0
  let missing: i32 = 0
  let failures: i32 = 0
  // The rows of the distinct keys: what the server sends when each is bound once.
  let once: i32 = 0
  for (let t: i32 = 0; t < n; t++) {
    const want: i32 = fails ? 0 : rowsOf(keys[t])
    if (t < distinct) {
      once += want
    }
    if (outcome[t] === 1) {
      done += 1
    } else if (outcome[t] === 2) {
      missing += 1
    } else if (outcome[t] === 3) {
      failures += 1
    }
    const ok: boolean = fails ? outcome[t] === 3 : want === 0 ? outcome[t] === 2 && seen[t] === 0 : outcome[t] === 1 && seen[t] === want
    if (!ok) {
      wrong += 1
    }
  }
  console.log(`${label}: ${n} requests, ${executions} execution, ${b.waiting()} waiting; ${sent} rows sent, ${once} with each key bound once; ${rows} rows, ${done} done, ${missing} missing, ${failures} failed, ${wrong} wrong`)
  if (executions !== 1 || b.waiting() !== 0) {
    console.log(`${label}: not one execution for every request`)
    code = 1
  }
  if (collides ? sent <= once : sent !== once) {
    console.log(`${label}: ${collides ? "no key was bound again, so its keys did not collide" : "a key was bound again"}`)
    code = 1
  }
  return wrong === 0 ? code : 1
}

/**
 * `batchscale`: one execution answers a whole take at each size up to the
 * most, 65536. Keys repeat (a quarter of each batch asks again for an earlier
 * key), a third have no row and the rest one or two, which come in order;
 * and a batch of three requests, a key of two rows asked twice and a key
 * with none. At 4096 every key collides in the batcher's table, so past its probe bound
 * repeats go to the server as keys of their own, whose rows it sends again,
 * and are answered the same.
 * Then a run the server fails, and one with no row for any key, at 65536.
 */
const batchscale = (target: PgTarget): i32 => {
  const select: string = "select q.key as k, g from generate_series(1, (q.key & 2147483647) % 3) as g"
  let code: i32 = 0
  const sizes: i32[] = [toI32(1), toI32(1024), toI32(1025), toI32(4096), toI32(65536)]
  for (const n of sizes) {
    const distinct: i32 = n - n / toI32(4)
    code += scaleCase(target, `batch of ${n}`, n, distinct, select, false, false, (t: i32): i64 => toI64((t % distinct) + toI32(1)))
  }
  // Keys 2, 3 and 2: one key of two rows asked twice, and one with none.
  code += scaleCase(target, "batch of 3", toI32(3), toI32(2), select, false, false, (t: i32): i64 => toI64(t === toI32(1) ? toI32(3) : toI32(2)))
  code += scaleCase(target, "colliding batch of 4096", toI32(4096), toI32(3072), select, false, true, (t: i32): i64 => collidingKey((t % toI32(3072)) + toI32(1)))
  code += scaleCase(target, "failed batch of 65536", toI32(65536), toI32(65536), "select 1 / (q.key - q.key) as g", true, false, (t: i32): i64 => toI64(t + toI32(1)))
  code += scaleCase(target, "empty batch of 65536", toI32(65536), toI32(65536), select, false, false, (t: i32): i64 => toI64((t + toI32(1)) * toI32(3)))
  return code === 0 ? 0 : 1
}

/** The ticket's rows of `sql`, on a connection of its own: how many, and the sum of their first column; "" if it failed. */
const rows = (target: PgTarget, sql: string): string => {
  const pool = makePool(toI32(1), toI32(1), "")
  const d = new Driver(pool, target)
  pool.request()
  let count: i32 = 0
  let sum: i32 = 0
  let ok: boolean = false
  let over: boolean = false
  while (!over) {
    const slot: i32 = pool.dispatch()
    if (slot >= 0) {
      const conn = pool.connection(slot)
      adhoc(conn, sql, noTypes())
      conn.bindEnd()
      pool.send()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      over = true
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW) {
        count += 1
        sum += parseInt(conn.columnText(toI32(0)))
      } else if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
      } else if (event === PG_GROUP_DONE) {
        ok = true
        over = true
      } else if (event === PG_FAILED) {
        over = true
      }
      event = d.next()
    }
  }
  d.close()
  return ok ? `${count} rows, summing ${sum}` : ""
}

/** The first column of each row of `sql`, on a connection of its own, a line each; "" if it failed. */
const lines = (target: PgTarget, sql: string): string => {
  const pool = makePool(toI32(1), toI32(1), "")
  const d = new Driver(pool, target)
  pool.request()
  let out: string = ""
  let ok: boolean = false
  let over: boolean = false
  while (!over) {
    const slot: i32 = pool.dispatch()
    if (slot >= 0) {
      const conn = pool.connection(slot)
      adhoc(conn, sql, noTypes())
      conn.bindEnd()
      pool.send()
    }
    if (!d.pump(PATIENCE)) {
      console.log("timed out")
      over = true
    }
    let event: i32 = d.next()
    while (event !== PG_NEED_MORE) {
      const conn = pool.connection(d.slot)
      if (event === PG_ROW) {
        out = logLine(out, conn.columnText(toI32(0)))
      } else if (event === PG_ERROR) {
        console.log(failed(pool.ticket, conn))
      } else if (event === PG_GROUP_DONE) {
        ok = true
        over = true
      } else if (event === PG_FAILED) {
        over = true
      }
      event = d.next()
    }
  }
  d.close()
  return ok ? out : ""
}

/** Whether plan `plan` has a Sort or Incremental Sort node: a line that names one and is not a key. */
const hasSort = (plan: string): boolean => {
  let from: i32 = 0
  while (from < toI32(plan.length)) {
    let to: i32 = plan.indexOf("\n", from)
    if (to < 0) {
      to = toI32(plan.length)
    }
    const line: string = plan.substring(from, to)
    if (line.indexOf("Sort") >= 0 && line.indexOf("Sort Key") < 0 && line.indexOf("Presorted Key") < 0) {
      return true
    }
    from = to + 1
  }
  return false
}

/** `explain`'s line for batcher `b` over `keys`, an array literal for its one parameter: whether its plan sorts. */
const explainOne = (target: PgTarget, b: PgBatcher, keys: string): string => {
  const at: i32 = b.sql.indexOf("$1")
  if (at < 0) {
    return `${b.name}: no parameter`
  }
  const plan: string = lines(target, `explain (costs off) ${b.sql.substring(0, at)}'${keys}'${b.sql.substring(at + 2)}`)
  if (plan === "") {
    return `${b.name}: no plan`
  }
  return `${b.name}: ${hasSort(plan) ? "Sort" : "no Sort"}`
}

/**
 * `explain`: the plan of each `batch` statement, sorted and unsorted, over a
 * literal key array. Unsorted with no `orderBy`, the plan has no Sort node;
 * with one, the Sort it asks for stays. Only that verdict is printed, as a
 * plan's shape differs between server versions.
 */
const explain = (target: PgTarget): i32 => {
  const users: string = "select u.username from users u where u.id = q.key"
  const slugs: string = "select a.title from articles a where a.slug = q.key"
  const tags: string = "select tg.name from article_tags at join tags tg on tg.id = at.tag_id where at.article_id = q.key"
  const ints: string = "{3,1,9,2}"
  const texts: string = "{quotes-2,nope,notes-1}"
  const cases: string[] = [
    explainOne(target, sortedBatcher("users sorted", PG_BATCH_INT, users, "", toI32(32), true), ints),
    explainOne(target, sortedBatcher("users unsorted", PG_BATCH_INT, users, "", toI32(32), false), ints),
    explainOne(target, sortedBatcher("slugs sorted", PG_BATCH_TEXT, slugs, "", toI32(32), true), texts),
    explainOne(target, sortedBatcher("slugs unsorted", PG_BATCH_TEXT, slugs, "", toI32(32), false), texts),
    explainOne(target, sortedBatcher("tags by name sorted", PG_BATCH_INT, tags, "t.name", toI32(32), true), ints),
    explainOne(target, sortedBatcher("tags by name unsorted", PG_BATCH_INT, tags, "t.name", toI32(32), false), ints),
  ]
  let code: i32 = 0
  for (const line of cases) {
    console.log(line)
    if (line.endsWith("no plan") || line.endsWith("no parameter")) {
      code = 1
    }
  }
  return code
}

/** `unix`: a socket the server trusts, or maps by peer credentials, so a wrong password still logs in; then reads over it. */
const unix = (target: PgTarget): i32 => {
  if (!target.unix) {
    console.log("not a socket target")
    return 1
  }
  const code: i32 = login(target, "!", "a password never asked for")
  console.log(`select 1: ${one(target, "select 1")}`)
  console.log(`over a socket: ${one(target, "select inet_server_addr() is null")}`)
  console.log(`a multi-row read: ${rows(target, "select g from generate_series(1, 100) g")}`)
  return code
}

export const main = (): i32 => {
  if (process.argv.length < 6) {
    console.log("usage: live <scenario> <port | url> <user> <password> <database> [sql ...]")
    return 2
  }
  const scenario: string = process.argv[1]
  const where: string = process.argv[2]
  const target: PgTarget = where.startsWith("postgres") ? pgTargetUrl(where) : pgTarget("127.0.0.1", parseInt(where))
  if (target.failure !== PG_TARGET_OK) {
    console.log(`bad target ${where}: ${target.failure}`)
    return 2
  }
  if (scenario === "exec") {
    return exec(target)
  } else if (scenario === "auth") {
    return auth(target)
  } else if (scenario === "groups") {
    return groups(target)
  } else if (scenario === "terminate") {
    return terminate(target)
  } else if (scenario === "pipeline") {
    return pipeline(target)
  } else if (scenario === "arrays") {
    return arrays(target)
  } else if (scenario === "intarrays") {
    return intarrays(target)
  } else if (scenario === "binary") {
    return binary(target)
  } else if (scenario === "conduit") {
    return conduit(target)
  } else if (scenario === "batch") {
    return batch(target)
  } else if (scenario === "explain") {
    return explain(target)
  } else if (scenario === "batchscale") {
    return batchscale(target)
  } else if (scenario === "unix") {
    return unix(target)
  }
  console.log(`unknown scenario ${scenario}`)
  return 2
}
