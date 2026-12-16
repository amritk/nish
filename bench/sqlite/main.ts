// The challenge's three queries through `nish/sqlite`, `count` calls each:
//
//   main <lookup|lookup-cached|feed|feed-cursor-walk|feed-cursor-count|feed-cursor-record|feed-cursor-row|feed-cursor|open-close-read|open-close|walk-*[-wide]|walk-seek-random|seek-near|count-near|count-random|notes|notesview|insert|insert-txn> <db> <count>
//
// `bench/sqlite/run.mjs` builds it with `--link` (the speed profile) and runs
// it beside `twin.c`, the same loop written against SQLite's own API. Each
// call binds, steps, reads every column (text copied into one reused buffer
// with `columnInto`) and resets, on a statement prepared once:
//
// - lookup: one post by a random id, its author and its like count.
// - lookup-cached: lookup with a 64 MiB page cache (`PRAGMA cache_size=
//   -65536`) and ids over the first CACHED_POSTS posts, after `count`
//   untimed calls of the same sequence fill the cache: a server's reads of a
//   working set that fits its cache and spans thousands of pages, far past
//   what a 4 KiB-page TLB reaches. Only the timed calls are folded, so it
//   prints a line of its own. twin.c has no such mode.
// - feed: the 20 newest posts, every row read.
// - feed-cursor: the same 20 rows, read through B-tree cursors and no SQL, as
//   tests/link/std_sqlite_cursor_feed walks them: the (created_at DESC, id
//   DESC) index from its first entry, each post and its author by rowid, and
//   its likes counted by seeking the likes index on the post's id. A call is
//   what a request would do: `beginRead`, open the four cursors (each open
//   checks its schema), walk, `endRead`, which closes them. It folds what
//   `feed` folds in the same order, so the two print the same line; twin.c
//   has no cursor path.
// - feed-cursor-walk: the same walk on one read transaction and four cursors
//   opened once, before the timed loop, and closed after it, so a call is the
//   seeks and steps alone. feed-cursor less it is what the per-call opens cost.
// - open-close-read: a request's read, as a server that reads in one read
//   transaction a request runs it: `beginRead`, a table cursor on `users`
//   and an index cursor on `likes_post_id_idx` opened (`reopenCursor`, into
//   two `Cursor`s made once), one seek on each (a user by an id drawn over 1
//   to USERS, and the likes index at a post id drawn over 1 to POSTS), both
//   closed, `endRead`. A hit folds the user's id and username and the first
//   like's post id.
// - open-close: the two opens and closes alone, on one read transaction
//   opened before the timed loop: a call reopens `users` and
//   `likes_post_id_idx` and closes both, with no seek, so it times the two
//   open + close pairs and nothing else.
// - feed-cursor-count: feed-cursor-walk with the 20 posts' likes counted in
//   one call, `Cursor.countRange(minId, maxId, out)`: one seek and one walk of
//   the likes index inside the adapter, instead of a seek and a `next` per
//   like from Nish. It reads the 20 ids from the posts index first, then each
//   post's count at `out[id - minId]`. The 20 newest posts are consecutive
//   ids on this seed; a span wider than COUNT_SPAN falls back to one
//   `countRange(id, id, out)` per post.
// - feed-cursor-record: the feed as a server that keeps its cursors across
//   requests reads it, by records: the posts table walked newest first from
//   its last row (`last`, then `previousRowid`), each post copied whole by
//   `Cursor.record` into a RowRecord of its own; the likes of all 20 counted
//   by one `countRange` over their id span; then each author by `seekRowid`
//   on a users cursor of the post's feed position, and copied by `record`.
//   The 22 cursors are opened once, on one read transaction, before the
//   timed loop, so from the second call on each author cursor is already on
//   its row. The 20 newest posts by created_at are the 20 highest ids on
//   this seed, so it folds what `feed` folds.
// - feed-cursor-row: feed-cursor-walk with each post's and each author's
//   columns read by one `Cursor.readRow` call instead of one call a column,
//   the column lists chosen by `selectRow` once, before the timed loop; the
//   likes count still reads its key with `columnI64`.
// - walk-*: N consecutive posts read by rowid on one cursor over `posts`,
//   opened once on one read transaction before the timed loop. N is FEED
//   (20), or WIDE (5,000) for each `-wide` form; call i starts 7,919 rows on
//   from call i - 1's start, so the calls spread over the table. The six ways:
//   walk-next (one `seekRowid` to the first row, then `next` and `rowid` a
//   row), walk-next-rowid (the seek, then `nextRowid` a row), walk-previous
//   and walk-previous-rowid (the same from the last row back), walk-seek-up
//   (`seekRowid` each id, ascending) and walk-seek-down (descending). Each
//   adds the rowids it reads to the checksum, an order-free sum, so the six of
//   a width print one line (docs/sqlite-cursor.md, "Reading consecutive
//   rows"). Neither twin has a cursor path, and SQL's `WHERE id >= ? LIMIT N`
//   is a statement step a row, not any of these, so twin.c has no walk-*.
// - walk-seek-random: SEEKS `seekRowid` calls a call on one cursor over
//   `users`, opened once on one read transaction before the timed loop, each
//   id from one fixed-seed xorshift generator over 1 to 2 * USERS: the
//   table's ids are 1 to USERS with no gap, so half land on a row, spread
//   over the whole table, and half miss past its last row. A hit folds the
//   rowid and the username; a miss folds nothing. users is 50,000 rows of
//   about 45 bytes in three levels on 4 KiB pages (a root of two children, an
//   interior level, the leaves: read off the seeded file's page headers), so
//   a seek from the root walks three pages. twin-cursor.c runs the same
//   seeks with sqlite3BtreeTableMoveto, the call the adapter makes.
// - seek-near: SEEKS `seekRowid` calls a call on the same users cursor, the
//   first to an id the xorshift generator draws over 1 to USERS and each
//   after it within 8 ids of the one before (a step of -8 to +8, drawn by
//   the same generator, kept inside 1 to USERS), so most land on the leaf
//   the cursor is already on, some on the row it is on. A hit folds as
//   walk-seek-random's do.
// - count-near and count-random: COUNTS `countRange(id, id, out)` calls a
//   call on one cursor over likes_post_id_idx (2,000,000 entries), opened
//   once on one read transaction before the timed loop, each count folded.
//   count-near counts 20 consecutive post ids downwards from one the
//   generator draws among the newest NEAR posts, as a page of the feed
//   reads its posts' likes one post at a time, so each range sits next to
//   the one before and near the index's end; count-random draws each id
//   over 1 to POSTS, so the counts spread over the whole index.
// - notes: the record walk, on a database `twin notes-seed` makes (small,
//   KB-sized or overflowing rows): one cursor on the notes table, opened
//   before the timed loop; a call seeks a random id and reads 20 consecutive
//   rows, each with one `Cursor.record` call, decoding the fields it folds
//   with its own walk of the record header (NoteRecord). std/sqlite.ts's
//   RowRecord.read reads its record with the same `Cursor.record` call, grown
//   and retried the same way, so where this walk's instructions go is where
//   RowRecord's go. twin.c's `notes` reads the same rows with
//   `id >= ? ORDER BY id LIMIT 20`, inside one read transaction as this side's
//   beginRead.
// - notesview: the notes walk with one `Cursor.withRecord` call a row in
//   place of `Cursor.record`: the same header walk reads the record SQLite
//   holds, with no copy into the walk's buffer. twin.c runs it as `notes`.
// - insert: `INSERT … RETURNING id, created_at` in autocommit, WAL with
//   `synchronous=NORMAL`; `insert-txn` the same calls inside one transaction,
//   which tells a call's cost from its commit's.
//
// Every value read is folded into a checksum, so the optimiser can drop no
// read; the fold is inside the timed loop on both sides. It prints
// `rows R checksum S failed F count N ns T`, the line `twin.c` prints for the
// same arguments, T the timed loop alone.
//
// <db> is opened with OPEN_URI, so a path opens as it always has and a
// `file:<path>?vfs=unix-excl` URI opens the same file on SQLite's unix-excl
// VFS: run.mjs's `--variant unix-excl` (docs/sqlite-vfs.md).
//
// USERS and POSTS are the sizes of the twelve-dollar server challenge's
// seed/generate.mjs (https://github.com/arjaythedev/twelve-dollar-server-challenge),
// which twin.c's seed ports; POST_SQL and INSERT_SQL are the queries of its
// SPEC.md.
// Copyright (c) 2026 arjaythedev and the challenge contributors. MIT License;
// see bench/sqlite/LICENSE.md.
import {
  OPEN_READWRITE,
  OPEN_URI,
  SEEK_GE,
  SQLITE_DONE,
  Cursor,
  Database,
  RowRecord,
  Statement,
  openDatabase,
} from "nish/sqlite"

const USERS: i32 = 50000
const POSTS: i32 = 500000
/** The posts lookup-cached draws its ids from: its pages, those of their authors and of their likes fit in 64 MiB. */
const CACHED_POSTS: i32 = 200000
/** The rows a feed answers: POST_SQL's LIMIT. */
const FEED: i32 = 20
/** The widest id span feed-cursor-count counts in one call: its buffer's length. */
const COUNT_SPAN: i32 = 1024
const POST_SQL: string =
  "SELECT p.id, p.body, p.created_at, u.username, (SELECT count(*) FROM likes l WHERE l.post_id = p.id) FROM posts p JOIN users u ON u.id = p.user_id"
const INSERT_SQL: string = "INSERT INTO posts (user_id, body) VALUES (?, ?) RETURNING id, created_at"

/** The checksum every value read is folded into, and the buffer text is copied into. */
class Fold {
  sum: u32 = 0
  buf: u8[]

  constructor() {
    this.buf = new Array<u8>(1024)
  }

  add(v: u32): void {
    this.sum = this.sum * 31 + v
  }

  /** Column `c` of a statement copied into `buf` and folded; false when the read failed. */
  text(st: Statement, c: i32): boolean {
    const r = st.columnInto(c, this.buf, 0)
    if (r.isErr()) {
      return false
    }
    this.bytes(r.value)
    return true
  }

  /** Column `c` of a cursor copied into `buf` and folded, as `text` folds a statement's. */
  cursorText(cur: Cursor, c: i32): boolean {
    const r = cur.columnInto(c, this.buf, 0)
    if (r.isErr()) {
      return false
    }
    this.bytes(r.value)
    return true
  }

  /** A text value's length `n` and its bytes in `buf` folded. */
  bytes(n: i32): void {
    // The sum is kept in a local across the loop, as twin.c's stays in a
    // register: a store to `this.sum` each byte would make the optimiser
    // reload `this.buf` each byte too, and time the fold, not the module.
    const buf: u8[] = this.buf
    let sum: u32 = this.sum * 31 + toU32(n)
    for (let k: i32 = 0; k < n && k < toI32(buf.length); k += 1) {
      sum = sum * 31 + toU32(buf[k])
    }
    this.sum = sum
  }

  /**
   * The `n` bytes of `text` at `at` folded, as `bytes` folds `buf`'s: the
   * span's end is checked once, so the loop tests one bound per byte, as
   * `bytes`'s does.
   */
  span(text: readonly u8[], at: i32, n: i32): void {
    const len: i32 = toI32(text.length)
    const start: i32 = at < 0 ? 0 : at
    const end: i32 = at >= 0 && n >= 0 && n <= len - at ? at + n : start
    let sum: u32 = this.sum * 31 + toU32(n)
    for (let k: i32 = start; k < end && k < len; k += 1) {
      sum = sum * 31 + toU32(text[k])
    }
    this.sum = sum
  }

  /** One row of POST_SQL: id, body, created_at, username, like count. */
  post(st: Statement): boolean {
    this.add(toU32(st.columnI64(0)))
    const ok: boolean = this.text(st, 1) && this.text(st, 2) && this.text(st, 3)
    this.add(toU32(st.columnI64(4)))
    return ok
  }
}

/**
 * The 20 newest posts read through the four cursors, each folded as
 * `Fold.post` folds a row of POST_SQL. Answers the rows read, or -1 when a
 * read failed.
 */
const walkFeed = (ix: Cursor, post: Cursor, user: Cursor, like: Cursor, f: Fold): i32 => {
  let rows: i32 = 0
  let ok: boolean = true
  let r = ix.first()
  while (ok && r.isOk() && r.value && rows < FEED) {
    const id: i64 = ix.rowid()
    const p = post.seekRowid(id)
    ok = p.isOk() && p.value
    if (ok) {
      const u = user.seekRowid(post.columnI64(1))
      ok = u.isOk() && u.value
    }
    // The fold order is POST_SQL's: id, body, created_at, username, likes.
    f.add(toU32(id))
    ok = ok && f.cursorText(post, 2) && f.cursorText(post, 3) && f.cursorText(user, 1)
    let n: i64 = 0
    ok = ok && like.keyReset().isOk() && like.keyI64(id).isOk()
    if (ok) {
      let l = like.seek(SEEK_GE)
      while (l.isOk() && l.value && like.columnI64(0) === id) {
        n += 1
        l = like.next()
      }
      ok = l.isOk()
    }
    f.add(toU32(n))
    rows += 1
    r = ix.next()
  }
  return ok && r.isOk() ? rows : -1
}

/** What `walkFeedRows` reads a row into: the column lists `Cursor.selectRow` chooses and the buffers `Cursor.readRow` fills. */
class RowReads {
  /** posts' user_id, body and created_at. */
  post: i32[]
  /** users' username. */
  user: i32[]
  ints: i64[]
  spans: i32[]
  text: u8[]

  constructor() {
    this.post = [1, 2, 3]
    this.user = [1]
    this.ints = new Array<i64>(3)
    this.spans = new Array<i32>(9)
    this.text = new Array<u8>(1024)
  }
}

/** Whether a `readRow` answer read the row: `Ok` with its text bytes all in `text`. */
const fits = (r: Result<i32, i32>, text: u8[]): boolean => r.isOk() && r.value <= toI32(text.length)

/**
 * `walkFeed` with each post's and each author's columns read by one
 * `readRow` call, the lists chosen by `selectRow` before the walk; it folds
 * the same values in the same order.
 */
const walkFeedRows = (ix: Cursor, post: Cursor, user: Cursor, like: Cursor, f: Fold, rr: RowReads): i32 => {
  let rows: i32 = 0
  let ok: boolean = true
  const sp: i32[] = rr.spans
  let r = ix.first()
  while (ok && r.isOk() && r.value && rows < FEED) {
    const id: i64 = ix.rowid()
    const p = post.seekRowid(id)
    ok = p.isOk() && p.value && fits(post.readRow(rr.ints, sp, rr.text), rr.text)
    f.add(toU32(id))
    if (ok && sp.length >= 9) {
      f.span(rr.text, sp[4], sp[5])
      f.span(rr.text, sp[7], sp[8])
      const u = user.seekRowid(rr.ints[0])
      ok = u.isOk() && u.value && fits(user.readRow(rr.ints, sp, rr.text), rr.text)
      if (ok) {
        f.span(rr.text, sp[1], sp[2])
      }
    }
    let n: i64 = 0
    ok = ok && like.keyReset().isOk() && like.keyI64(id).isOk()
    if (ok) {
      let l = like.seek(SEEK_GE)
      while (l.isOk() && l.value && like.columnI64(0) === id) {
        n += 1
        l = like.next()
      }
      ok = l.isOk()
    }
    f.add(toU32(n))
    rows += 1
    r = ix.next()
  }
  return ok && r.isOk() ? rows : -1
}

/**
 * The 20 newest posts as `walkFeed` reads them, their likes counted in one
 * `Cursor.countRange` over the posts' [min, max] id span into `counts` (one
 * call per post when the span is wider than `counts`, which the bench
 * database, its ids contiguous, never makes: that fallback is unexercised).
 * `ids` holds the posts' ids, read from `ix` first. Answers the rows read,
 * or -1 when a read failed.
 */
const walkFeedCounted = (
  ix: Cursor,
  post: Cursor,
  user: Cursor,
  like: Cursor,
  ids: i64[],
  counts: i64[],
  f: Fold
): i32 => {
  let rows: i32 = 0
  let r = ix.first()
  while (r.isOk() && r.value && rows < FEED) {
    ids[rows] = ix.rowid()
    rows += 1
    r = ix.next()
  }
  let ok: boolean = r.isOk()
  let lo: i64 = 0
  let hi: i64 = -1
  for (let i: i32 = 0; i < rows; i += 1) {
    if (i === 0 || ids[i] < lo) {
      lo = ids[i]
    }
    if (i === 0 || ids[i] > hi) {
      hi = ids[i]
    }
  }
  // One seek and one walk in C, post id k's count left in `counts[k - lo]`.
  const one: boolean = rows > 0 && hi - lo < toI64(counts.length)
  if (ok && one) {
    ok = like.countRange(lo, hi, counts).isOk()
  }
  for (let i: i32 = 0; ok && i < rows; i += 1) {
    const id: i64 = ids[i]
    const p = post.seekRowid(id)
    ok = p.isOk() && p.value
    if (ok) {
      const u = user.seekRowid(post.columnI64(1))
      ok = u.isOk() && u.value
    }
    // The fold order is POST_SQL's: id, body, created_at, username, likes.
    f.add(toU32(id))
    ok = ok && f.cursorText(post, 2) && f.cursorText(post, 3) && f.cursorText(user, 1)
    let n: i64 = 0
    if (one) {
      n = counts[toI32(id - lo)]
    } else {
      ok = ok && like.countRange(id, id, counts).isOk()
      n = counts[0]
    }
    f.add(toU32(n))
  }
  return ok ? rows : -1
}

/**
 * The feed read by records, as `feed-cursor-record` (above) describes:
 * `prs[k]` and `urs[k]` receive post k's record and its author's, `users[k]`
 * is feed position k's users cursor. Answers the rows read, or -1 when a
 * read failed.
 */
const walkFeedRecords = (
  post: Cursor,
  users: Cursor[],
  like: Cursor,
  ids: i64[],
  counts: i64[],
  prs: RowRecord[],
  urs: RowRecord[],
  f: Fold
): i32 => {
  let rows: i32 = 0
  const last = post.last()
  let ok: boolean = last.isOk()
  if (last.isOk() && last.value) {
    ids[0] = post.rowid()
    ok = prs[0].read(post).isOk()
    rows = 1
  }
  while (ok && rows > 0 && rows < FEED) {
    const p = post.previousRowid()
    if (p.isErr()) {
      ok = p.error === SQLITE_DONE
      break
    }
    ids[rows] = p.value
    ok = prs[rows].read(post).isOk()
    rows += 1
  }
  const lo: i64 = rows > 0 ? ids[rows - 1] : 0
  const hi: i64 = rows > 0 ? ids[0] : -1
  ok = ok && rows > 0 && hi - lo < toI64(counts.length) && like.countRange(lo, hi, counts).isOk()
  for (let i: i32 = 0; ok && i < rows; i += 1) {
    const pr: RowRecord = prs[i]
    const ur: RowRecord = urs[i]
    const u = users[i].seekRowid(pr.int(1))
    ok = u.isOk() && u.value && ur.read(users[i]).isOk()
    // The fold order is POST_SQL's: id, body, created_at, username, likes.
    f.add(toU32(ids[i]))
    if (ok) {
      f.span(pr.buf, pr.start(2), pr.size(2))
      f.span(pr.buf, pr.start(3), pr.size(3))
      f.span(ur.buf, ur.start(1), ur.size(1))
      f.add(toU32(counts[toI32(ids[i] - lo)]))
    }
  }
  return ok ? rows : -1
}

/** The rows a notes walk reads from its random start: twin.c's NOTES_RUN. */
const NOTES_RUN: i32 = 20
/** The notes table's fields, in its record: id (NULL), user_id, score, title, body, created_at. */
const NOTE_FIELDS: i32 = 6

/**
 * One notes row read with `Cursor.record` and decoded here, by a walk of
 * SQLite's record header (https://sqlite.org/fileformat2.html#record_format):
 * the header's length, then a serial type per field, each a varint; the
 * fields' bytes follow the header in order. The id is the row's key and
 * reads as NULL in the record, so it is `rowid()`.
 */
class NoteRecord {
  buf: u8[]
  /** The next byte the varint reader reads. */
  at: i32 = 0
  /** Set when a varint runs past the header or a field past the record. */
  bad: boolean = false
  /** Each field's serial type and offset in `buf`. */
  types: u64[]
  offsets: i32[]

  constructor() {
    this.buf = new Array<u8>(256)
    this.types = new Array<u64>(NOTE_FIELDS)
    this.offsets = new Array<i32>(NOTE_FIELDS)
  }

  /** The varint of `buf` at `at`, whose bytes end before `end`; `at` moves past it. */
  varint(buf: readonly u8[], end: i32): u64 {
    let v: u64 = 0
    for (let k: i32 = 0; k < 9; k += 1) {
      const at: i32 = this.at
      if (at < 0 || at >= end || at >= toI32(buf.length)) {
        this.bad = true
        return 0
      }
      const b: u64 = toU64(buf[at])
      this.at = at + 1
      if (k === 8) {
        // The ninth byte gives all eight of its bits.
        return (v << 8) | b
      }
      v = (v << 7) | (b & 0x7f)
      if (b < 0x80) {
        return v
      }
    }
    return v
  }

  /**
   * The current row read and folded as twin.c's fold_note folds it: id,
   * user_id, the score's eight bytes as two big-endian words, title,
   * created_at, then body's length, its first 16 bytes and its last 16.
   *
   * @returns false when the read failed or the record is not a note's.
   */
  read(cur: Cursor, f: Fold): boolean {
    let r = cur.record(this.buf)
    if (r.isOk() && r.value > toI32(this.buf.length)) {
      this.buf = new Array<u8>(r.value)
      r = cur.record(this.buf)
    }
    if (r.isErr() || r.value > toI32(this.buf.length)) {
      return false
    }
    return this.decode(this.buf, r.value, cur.rowid(), f)
  }

  /**
   * The `n` bytes of a note's record in `buf`, its row's id `id`, folded.
   *
   * @returns false when the record is not a note's.
   */
  decode(buf: readonly u8[], n: i32, id: i64, f: Fold): boolean {
    this.bad = false
    this.at = 0
    const header: u64 = this.varint(buf, n)
    if (this.bad || header > toU64(n)) {
      return false
    }
    const end: i32 = toI32(header)
    // A field's offset is the header's end plus every earlier field's size.
    let off: i64 = toI64(end)
    for (let c: i32 = 0; c < NOTE_FIELDS; c += 1) {
      const t: u64 = this.varint(buf, end)
      if (this.bad || t === 10 || t === 11) {
        return false
      }
      this.types[c] = t
      this.offsets[c] = toI32(off)
      off += serialSize(t)
      if (off > toI64(n)) {
        return false
      }
    }
    const types: u64[] = this.types
    const offsets: i32[] = this.offsets
    f.add(toU32(id))
    // user_id: an integer of 1 to 8 bytes, or the constant 0 or 1.
    f.add(toU32(intAt(buf, offsets[1], types[1])))
    // score: a float, its eight bytes big-endian.
    if (types[2] !== 7) {
      return false
    }
    f.add(be32(buf, offsets[2]))
    f.add(be32(buf, offsets[2] + 4))
    if (!isText(types[3]) || !isText(types[4]) || !isText(types[5])) {
      return false
    }
    f.span(buf, offsets[3], toI32(serialSize(types[3])))
    f.span(buf, offsets[5], toI32(serialSize(types[5])))
    const body: i32 = toI32(serialSize(types[4]))
    f.add(toU32(body))
    f.span(buf, offsets[4], body < 16 ? body : 16)
    // The last 16 bytes too, which an overflow record keeps on its last page.
    f.span(buf, body < 16 ? offsets[4] : offsets[4] + body - 16, body < 16 ? body : 16)
    return true
  }

  /**
   * The current row folded as `read` folds it, from the record SQLite holds,
   * lent by `Cursor.withRecord` and read in place: no copy. The rowid is read
   * first, since every other cursor call answers MISUSE while the record is lent.
   * It sits after `decode`: the checker follows the view into a method only
   * through calls it has already bound, so `decode`'s body must be checked first.
   *
   * @returns false when the read failed or the record is not a note's.
   */
  readView(cur: Cursor, f: Fold): boolean {
    const id: i64 = cur.rowid()
    const rec: NoteRecord = this
    const r = cur.withRecord((view: readonly u8[]): boolean => rec.decode(view, toI32(view.length), id, f))
    return r.isOk() && r.value
  }
}

/** A serial type's size in bytes: 0 to 9 by the table, then a BLOB's or TEXT's length. */
const serialSize = (t: u64): i64 => {
  if (t >= 12) {
    // Even N is a BLOB of (N - 12) / 2 bytes, odd N TEXT of (N - 13) / 2.
    return toI64((t - 12) >> 1)
  }
  if (t === 5) {
    return 6
  }
  if (t === 6 || t === 7) {
    return 8
  }
  if (t >= 1 && t <= 4) {
    return toI64(t)
  }
  return 0
}

/** True for a TEXT serial type: odd and at least 13. */
const isText = (t: u64): boolean => t >= 13 && (t & 1) === 1

/** The four bytes at `at` as a big-endian word. */
const be32 = (buf: readonly u8[], at: i32): u32 =>
  (toU32(buf[at]) << 24) | (toU32(buf[at + 1]) << 16) | (toU32(buf[at + 2]) << 8) | toU32(buf[at + 3])

/**
 * An integer field of serial type `t` at `at`: 1 to 6 a big-endian two's
 * complement integer of 1, 2, 3, 4, 6 or 8 bytes, 8 and 9 the constants 0
 * and 1, anything else 0.
 */
const intAt = (buf: readonly u8[], at: i32, t: u64): i64 => {
  if (t === 9) {
    return 1
  }
  if (t < 1 || t > 6) {
    return 0
  }
  const width: i32 = toI32(serialSize(t))
  let v: u64 = 0
  for (let k: i32 = 0; k < width; k += 1) {
    v = (v << 8) | toU64(buf[at + k])
  }
  if (width < 8 && v >> toU64(width * 8 - 1) === 1) {
    // Negative: the bits above the field's width are ones.
    v = v | (~toU64(0) << toU64(width * 8))
  }
  return toI64(v)
}

/**
 * One feed call through cursors, as a request makes it: `beginRead`, open the
 * four cursors, walk them, `endRead`, which closes them. Answers the rows
 * read, or -1 when any step failed.
 */
const feedByCursors = (db: Database, f: Fold): i32 => {
  if (db.beginRead().isErr()) {
    return -1
  }
  const recent = db.openCursor("posts_created_at_id_idx", "created_at DESC,id DESC,rowid")
  const posts = db.openCursor("posts", "id,user_id,body,created_at")
  const users = db.openCursor("users", "id,username,created_at")
  const likes = db.openCursor("likes_post_id_idx", "post_id,rowid")
  let rows: i32 = -1
  if (recent.isOk() && posts.isOk() && users.isOk() && likes.isOk()) {
    rows = walkFeed(recent.value, posts.value, users.value, likes.value, f)
  }
  if (db.endRead().isErr()) {
    return -1
  }
  return rows
}

/**
 * One open-close-read call: `beginRead`, `users` and `likes` reopened, one
 * seek on each from the xorshift state `x0`, both closed, `endRead`. Answers
 * the next state; the rows found are added to `found[0]`, and a call that
 * failed sets `found[1]`.
 */
const openCloseRead = (db: Database, users: Cursor, likes: Cursor, x0: u32, f: Fold, found: i32[]): u32 => {
  let x: u32 = xorshift(x0)
  const uid: i64 = toI64(x % toU32(USERS)) + 1
  x = xorshift(x)
  const pid: i64 = toI64(x % toU32(POSTS)) + 1
  let ok: boolean =
    db.beginRead().isOk() &&
    db.reopenCursor(users, "users", "id,username,created_at").isOk() &&
    db.reopenCursor(likes, "likes_post_id_idx", "post_id,rowid").isOk()
  if (ok) {
    const at = users.seekRowid(uid)
    if (at.isOk() && at.value) {
      found[0] += 1
      f.add(toU32(uid))
      ok = f.cursorText(users, 1)
    } else {
      ok = at.isOk()
    }
  }
  ok = ok && likes.keyReset().isOk() && likes.keyI64(pid).isOk()
  if (ok) {
    const l = likes.seek(SEEK_GE)
    if (l.isOk() && l.value) {
      found[0] += 1
      f.add(toU32(likes.columnI64(0)))
    } else {
      ok = l.isOk()
    }
  }
  ok = users.close().isOk() && ok
  ok = likes.close().isOk() && ok
  ok = db.endRead().isOk() && ok
  if (!ok) {
    found[1] = 1
  }
  return x
}

/** The seeks a walk-seek-random call makes. */
const SEEKS: i32 = 20

/**
 * One walk-seek-random call: SEEKS ids from the xorshift state `x` (each in
 * 1 to 2 * USERS) sought on `users`, each hit's rowid and username folded.
 * Answers the next state; the rows found are added to `found[0]`, and a seek
 * or read that failed sets `found[1]`.
 */
const seekRandom = (users: Cursor, x0: u32, f: Fold, found: i32[]): u32 => {
  let x: u32 = x0
  for (let j: i32 = 0; j < SEEKS; j += 1) {
    x = x ^ (x << 13)
    x = x ^ (x >> 17)
    x = x ^ (x << 5)
    const id: i64 = toI64(x % toU32(2 * USERS)) + 1
    const at = users.seekRowid(id)
    if (at.isErr()) {
      found[1] = 1
    } else if (at.value) {
      found[0] += 1
      f.add(toU32(id))
      if (!f.cursorText(users, 1)) {
        found[1] = 1
      }
    }
  }
  return x
}

/** The xorshift step every drawn id here takes. */
const xorshift = (x0: u32): u32 => {
  let x: u32 = x0 ^ (x0 << 13)
  x = x ^ (x >> 17)
  return x ^ (x << 5)
}

/**
 * One seek-near call: SEEKS ids on `users`, the first drawn over 1 to USERS
 * and each after it within 8 of the one before, each hit's rowid and
 * username folded as `seekRandom` folds them. Answers the next state.
 */
const seekNear = (users: Cursor, x0: u32, f: Fold, found: i32[]): u32 => {
  let x: u32 = xorshift(x0)
  let id: i64 = toI64(x % toU32(USERS)) + 1
  for (let j: i32 = 0; j < SEEKS; j += 1) {
    if (j > 0) {
      x = xorshift(x)
      id += toI64(x % 17) - 8
      if (id < 1) {
        id = 1
      } else if (id > toI64(USERS)) {
        id = toI64(USERS)
      }
    }
    const at = users.seekRowid(id)
    if (at.isErr()) {
      found[1] = 1
    } else if (at.value) {
      found[0] += 1
      f.add(toU32(id))
      if (!f.cursorText(users, 1)) {
        found[1] = 1
      }
    }
  }
  return x
}

/** The counts a count-near or count-random call makes. */
const COUNTS: i32 = 20
/** The newest posts a count-near call's first id is drawn from. */
const NEAR: i32 = 20000

/**
 * One count-near (`near`) or count-random call: COUNTS one-id `countRange`
 * calls on `likes` into `counts`, each count folded; ids from the xorshift
 * state `x0`. Answers the next state; a count that failed sets `found[1]`.
 */
const countIds = (likes: Cursor, near: boolean, x0: u32, f: Fold, counts: i64[], found: i32[]): u32 => {
  let x: u32 = x0
  let id: i64 = 0
  if (near) {
    x = xorshift(x)
    id = toI64(POSTS) - toI64(x % toU32(NEAR))
  }
  for (let j: i32 = 0; j < COUNTS; j += 1) {
    if (!near) {
      x = xorshift(x)
      id = toI64(x % toU32(POSTS)) + 1
    }
    const n = likes.countRange(id, id, counts)
    if (n.isErr()) {
      found[1] = 1
    } else {
      found[0] += 1
      f.add(toU32(id))
      f.add(toU32(counts[0]))
    }
    id -= 1
  }
  return x
}

/** The rows a walk-*-wide call reads. */
const WIDE: i32 = 5000
/** The walks, each also run `-wide`. */
const WALK_COUNT: i32 = 6

/**
 * `mode`'s walk, in the order `walkOnce` numbers them (walk-next,
 * walk-next-rowid, walk-previous, walk-previous-rowid, walk-seek-up,
 * walk-seek-down), plus WALK_COUNT for its -wide form; -1 for no walk.
 */
const walkMode = (mode: string): i32 => {
  const names: string[] = [
    "walk-next",
    "walk-next-rowid",
    "walk-previous",
    "walk-previous-rowid",
    "walk-seek-up",
    "walk-seek-down",
  ]
  for (let k: i32 = 0; k < names.length; k += 1) {
    if (mode === names[k]) {
      return k
    }
    if (mode === `${names[k]}-wide`) {
      return k + WALK_COUNT
    }
  }
  return -1
}

/**
 * The first rowid of call `i`'s walk of `n` posts: calls start 7,919 rows
 * apart, wrapping in POSTS, so consecutive calls do not reread one page.
 */
const walkStart = (i: i32, n: i32): i64 => ((toI64(i) * 7919) % toI64(POSTS - n)) + 1

/**
 * One walk call: posts `s` to `s + n - 1` read by walk `k` (`walkMode`'s
 * number), each rowid added to `f.sum`. Every walk reads the same rowids, and
 * addition does not care about their order, so every walk of a width prints
 * one line. Answers the rows read, or -1 when a step or seek misses.
 */
const walkOnce = (k: i32, posts: Cursor, s: i64, n: i32, f: Fold): i32 => {
  // Each walk is its own loop: no row branches on k.
  const e: i64 = s + toI64(n) - 1
  let sum: u32 = f.sum
  if (k < 4) {
    // A step walk: one seek to its first row, then n - 1 steps.
    const at = posts.seekRowid(k < 2 ? s : e)
    if (at.isErr() || !at.value) {
      return -1
    }
    sum = sum + toU32(k < 2 ? s : e)
  }
  if (k === 0) {
    for (let j: i32 = 1; j < n; j += 1) {
      const r = posts.next()
      if (r.isErr() || !r.value) {
        return -1
      }
      sum = sum + toU32(posts.rowid())
    }
  } else if (k === 1) {
    for (let j: i32 = 1; j < n; j += 1) {
      const r = posts.nextRowid()
      if (r.isErr()) {
        return -1
      }
      sum = sum + toU32(r.value)
    }
  } else if (k === 2) {
    for (let j: i32 = 1; j < n; j += 1) {
      const r = posts.previous()
      if (r.isErr() || !r.value) {
        return -1
      }
      sum = sum + toU32(posts.rowid())
    }
  } else if (k === 3) {
    for (let j: i32 = 1; j < n; j += 1) {
      const r = posts.previousRowid()
      if (r.isErr()) {
        return -1
      }
      sum = sum + toU32(r.value)
    }
  } else if (k === 4) {
    for (let id: i64 = s; id <= e; id += 1) {
      const at = posts.seekRowid(id)
      if (at.isErr() || !at.value) {
        return -1
      }
      sum = sum + toU32(id)
    }
  } else {
    for (let id: i64 = e; id >= s; id -= 1) {
      const at = posts.seekRowid(id)
      if (at.isErr() || !at.value) {
        return -1
      }
      sum = sum + toU32(id)
    }
  }
  f.sum = sum
  return n
}

export const main = (): number => {
  const argc: i32 = toI32(process.argv.length)
  if (argc !== 4 && argc !== 5) {
    console.error(
      "usage: main <lookup|lookup-cached|feed|feed-cursor-walk|feed-cursor-count|feed-cursor-record|feed-cursor-row|feed-cursor|open-close-read|open-close|walk-*[-wide]|walk-seek-random|seek-near|count-near|count-random|notes|notesview|insert|insert-txn> <db> <count> [vfs]"
    )
    return 2
  }
  const mode: string = process.argv[1]
  const count: i32 = toI32(parseInt(process.argv[3]))
  // The VFS openDatabase opens the file on: the default unless named.
  const vfs: string = argc === 5 ? process.argv[4] : ""
  const opened = openDatabase(process.argv[2], OPEN_READWRITE | OPEN_URI, vfs)
  if (opened.isErr()) {
    console.error(`main: ${opened.error.message}`)
    return 2
  }
  const db = opened.value
  if (db.exec("PRAGMA synchronous=NORMAL").isErr()) {
    return 2
  }
  const f = new Fold()
  let rows: i32 = 0
  let failed: i32 = 0
  let t0: i64 = 0
  let t1: i64 = 0

  if (mode === "lookup" || mode === "lookup-cached") {
    const cached: boolean = mode === "lookup-cached"
    if (cached && db.exec("PRAGMA cache_size=-65536").isErr()) {
      return 2
    }
    const span: u32 = toU32(cached ? CACHED_POSTS : POSTS)
    const prepared = db.prepare(`${POST_SQL} WHERE p.id = ?`)
    if (prepared.isErr()) {
      console.error(`main: ${prepared.error.message}`)
      return 2
    }
    const st = prepared.value
    // lookup-cached's untimed pass, then the timed one: the same ids.
    for (let pass: i32 = cached ? 0 : 1; pass < 2; pass += 1) {
      let x: u32 = 2463534242
      const timed: boolean = pass === 1
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        x = x ^ (x << 13)
        x = x ^ (x >> 17)
        x = x ^ (x << 5)
        if (st.bindI64(1, toI64(x % span) + 1).isErr()) {
          failed += 1
        }
        const r = st.step()
        if (r.isOk() && r.value) {
          if (timed) {
            rows += 1
            if (!f.post(st)) {
              failed += 1
            }
          }
        } else {
          failed += 1
        }
        if (st.reset().isErr()) {
          failed += 1
        }
      }
      t1 = monotonicNanos()
    }
    if (st.finalize().isErr()) {
      failed += 1
    }
  } else if (mode === "feed") {
    const prepared = db.prepare(`${POST_SQL} ORDER BY p.created_at DESC, p.id DESC LIMIT ${FEED}`)
    if (prepared.isErr()) {
      console.error(`main: ${prepared.error.message}`)
      return 2
    }
    const st = prepared.value
    t0 = monotonicNanos()
    for (let i: i32 = 0; i < count; i += 1) {
      let more: boolean = true
      while (more) {
        const r = st.step()
        if (r.isErr()) {
          failed += 1
          more = false
        } else if (r.value) {
          rows += 1
          if (!f.post(st)) {
            failed += 1
          }
        } else {
          more = false
        }
      }
      if (st.reset().isErr()) {
        failed += 1
      }
    }
    t1 = monotonicNanos()
    if (st.finalize().isErr()) {
      failed += 1
    }
  } else if (mode === "feed-cursor") {
    t0 = monotonicNanos()
    for (let i: i32 = 0; i < count; i += 1) {
      const n: i32 = feedByCursors(db, f)
      if (n < 0) {
        failed += 1
      } else {
        rows += n
      }
    }
    t1 = monotonicNanos()
  } else if (mode === "open-close-read" || mode === "open-close") {
    // Two `Cursor`s made once and reopened every call, as a server keeps them:
    // with no garbage collector, `openCursor` a call would allocate for good.
    const users = new Cursor(0)
    const likes = new Cursor(0)
    const found: i32[] = [0, 0]
    if (mode === "open-close-read") {
      let x: u32 = 2463534242
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        found[1] = 0
        x = openCloseRead(db, users, likes, x, f, found)
        failed += found[1]
      }
      t1 = monotonicNanos()
    } else {
      if (db.beginRead().isErr()) {
        return 2
      }
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        const ok: boolean =
          db.reopenCursor(users, "users", "id,username,created_at").isOk() &&
          db.reopenCursor(likes, "likes_post_id_idx", "post_id,rowid").isOk() &&
          users.close().isOk() &&
          likes.close().isOk()
        if (ok) {
          found[0] += 2
        } else {
          failed += 1
        }
      }
      t1 = monotonicNanos()
      if (db.endRead().isErr()) {
        failed += 1
      }
      f.add(toU32(found[0]))
    }
    rows = found[0]
  } else if (mode === "feed-cursor-walk" || mode === "feed-cursor-row" || mode === "feed-cursor-count") {
    const counted: boolean = mode === "feed-cursor-count"
    const byRow: boolean = mode === "feed-cursor-row"
    const ids: i64[] = new Array<i64>(FEED)
    const counts: i64[] = new Array<i64>(COUNT_SPAN)
    if (db.beginRead().isErr()) {
      return 2
    }
    const recent = db.openCursor("posts_created_at_id_idx", "created_at DESC,id DESC,rowid")
    const posts = db.openCursor("posts", "id,user_id,body,created_at")
    const users = db.openCursor("users", "id,username,created_at")
    const likes = db.openCursor("likes_post_id_idx", "post_id,rowid")
    const rr = new RowReads()
    const chosen: boolean =
      !byRow ||
      (posts.isOk() &&
        users.isOk() &&
        posts.value.selectRow(rr.post).isOk() &&
        users.value.selectRow(rr.user).isOk())
    if (recent.isOk() && posts.isOk() && users.isOk() && likes.isOk() && chosen) {
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        let n: i32 = 0
        if (counted) {
          n = walkFeedCounted(recent.value, posts.value, users.value, likes.value, ids, counts, f)
        } else if (byRow) {
          n = walkFeedRows(recent.value, posts.value, users.value, likes.value, f, rr)
        } else {
          n = walkFeed(recent.value, posts.value, users.value, likes.value, f)
        }
        if (n < 0) {
          failed += 1
        } else {
          rows += n
        }
      }
      t1 = monotonicNanos()
    } else {
      failed = count
    }
    if (db.endRead().isErr()) {
      failed += 1
    }
  } else if (mode === "feed-cursor-record") {
    const ids: i64[] = new Array<i64>(FEED)
    const counts: i64[] = new Array<i64>(COUNT_SPAN)
    if (db.beginRead().isErr()) {
      return 2
    }
    const posts = db.openCursor("posts", "id,user_id,body,created_at")
    const likes = db.openCursor("likes_post_id_idx", "post_id,rowid")
    const users: Cursor[] = []
    const prs: RowRecord[] = []
    const urs: RowRecord[] = []
    let allOpen: boolean = posts.isOk() && likes.isOk()
    for (let k: i32 = 0; allOpen && k < FEED; k += 1) {
      const u = db.openCursor("users", "id,username,created_at")
      if (u.isOk()) {
        users.push(u.value)
      } else {
        allOpen = false
      }
      prs.push(new RowRecord(256, 4))
      urs.push(new RowRecord(128, 2))
    }
    if (allOpen && posts.isOk() && likes.isOk()) {
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        const n: i32 = walkFeedRecords(posts.value, users, likes.value, ids, counts, prs, urs, f)
        if (n < 0) {
          failed += 1
        } else {
          rows += n
        }
      }
      t1 = monotonicNanos()
    } else {
      failed = count
    }
    if (db.endRead().isErr()) {
      failed += 1
    }
  } else if (mode === "walk-seek-random") {
    if (db.beginRead().isErr()) {
      return 2
    }
    const users = db.openCursor("users", "id,username,created_at")
    if (users.isOk()) {
      const found: i32[] = [0, 0]
      let x: u32 = 2463534242
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        found[1] = 0
        x = seekRandom(users.value, x, f, found)
        failed += found[1]
      }
      t1 = monotonicNanos()
      rows = found[0]
    } else {
      failed = count
    }
    if (db.endRead().isErr()) {
      failed += 1
    }
  } else if (mode === "seek-near" || mode === "count-near" || mode === "count-random") {
    if (db.beginRead().isErr()) {
      return 2
    }
    const seeking: boolean = mode === "seek-near"
    const cur = seeking
      ? db.openCursor("users", "id,username,created_at")
      : db.openCursor("likes_post_id_idx", "post_id,rowid")
    if (cur.isOk()) {
      const found: i32[] = [0, 0]
      const counts: i64[] = new Array<i64>(1)
      let x: u32 = 2463534242
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        found[1] = 0
        if (seeking) {
          x = seekNear(cur.value, x, f, found)
        } else {
          x = countIds(cur.value, mode === "count-near", x, f, counts, found)
        }
        failed += found[1]
      }
      t1 = monotonicNanos()
      rows = found[0]
    } else {
      failed = count
    }
    if (db.endRead().isErr()) {
      failed += 1
    }
  } else if (walkMode(mode) >= 0) {
    const k: i32 = walkMode(mode)
    const n: i32 = k >= WALK_COUNT ? WIDE : FEED
    if (db.beginRead().isErr()) {
      return 2
    }
    const posts = db.openCursor("posts", "id,user_id,body,created_at")
    if (posts.isOk()) {
      const walk: i32 = k % WALK_COUNT
      t0 = monotonicNanos()
      for (let i: i32 = 0; i < count; i += 1) {
        const r = walkOnce(walk, posts.value, walkStart(i, n), n, f)
        if (r < 0) {
          failed += 1
        } else {
          rows += r
        }
      }
      t1 = monotonicNanos()
    } else {
      failed = count
    }
    if (db.endRead().isErr()) {
      failed += 1
    }
  } else if (mode === "notes" || mode === "notesview") {
    // One read transaction and one cursor, opened before the timed loop; a
    // call seeks a random id and reads NOTES_RUN consecutive rows, each with
    // one `record` call (`notesview`: one `withRecord` call) and the header
    // walk above.
    const view: boolean = mode === "notesview"
    if (db.beginRead().isErr()) {
      return 2
    }
    const notes = db.openCursor("notes", "id,user_id,score,title,body,created_at")
    if (notes.isOk()) {
      const cur = notes.value
      const rec = new NoteRecord()
      // Untimed: the last id, which bounds the walks' starts.
      const last = cur.last()
      const total: i64 = last.isOk() && last.value ? cur.rowid() : 0
      if (total >= toI64(NOTES_RUN)) {
        const starts: u32 = toU32(total - toI64(NOTES_RUN) + 1)
        let x: u32 = 2463534242
        t0 = monotonicNanos()
        for (let i: i32 = 0; i < count; i += 1) {
          x = x ^ (x << 13)
          x = x ^ (x >> 17)
          x = x ^ (x << 5)
          const s = cur.seekRowid(toI64(x % starts) + 1)
          let on: boolean = s.isOk() && s.value
          if (!on) {
            failed += 1
          }
          for (let k: i32 = 0; on && k < NOTES_RUN; k += 1) {
            rows += 1
            if (!(view ? rec.readView(cur, f) : rec.read(cur, f))) {
              failed += 1
            }
            if (k + 1 < NOTES_RUN) {
              const nx = cur.next()
              on = nx.isOk() && nx.value
              if (!on) {
                failed += 1
              }
            }
          }
        }
        t1 = monotonicNanos()
      } else {
        failed = count
      }
    } else {
      failed = count
    }
    if (db.endRead().isErr()) {
      failed += 1
    }
  } else if (mode === "insert" || mode === "insert-txn") {
    const txn: boolean = mode === "insert-txn"
    // The 64 bodies the inserts cycle through, body k at k * 256, built as
    // twin.c builds them.
    const bodies: u8[] = new Array<u8>(64 * 256)
    for (let k: i32 = 0; k < 64; k += 1) {
      const len: i32 = 40 + ((k * 37) % 200)
      for (let j: i32 = 0; j < len; j += 1) {
        bodies[k * 256 + j] = j % 6 === 5 ? 32 : toU8(97 + ((j * 7 + k) % 26))
      }
    }
    // The rows a run adds go again before and after it, untimed, so every run
    // starts from the seed and RETURNING answers the same ids.
    if (db.exec("DELETE FROM posts WHERE id > 500000").isErr()) {
      return 2
    }
    const prepared = db.prepare(INSERT_SQL)
    if (prepared.isErr()) {
      console.error(`main: ${prepared.error.message}`)
      return 2
    }
    const st = prepared.value
    t0 = monotonicNanos()
    if (txn && db.begin().isErr()) {
      failed += 1
    }
    for (let i: i32 = 0; i < count; i += 1) {
      const k: i32 = i % 64
      if (st.bindI64(1, toI64(1 + (i % USERS))).isErr()) {
        failed += 1
      }
      if (st.bindTextBytes(2, bodies, k * 256, 40 + ((k * 37) % 200)).isErr()) {
        failed += 1
      }
      const r = st.step()
      if (r.isOk() && r.value) {
        rows += 1
        f.add(toU32(st.columnI64(0)))
        // created_at is the clock's: its length is folded, not its bytes.
        const n = st.columnInto(1, f.buf, 0)
        if (n.isOk()) {
          f.add(toU32(n.value))
        } else {
          failed += 1
        }
      } else {
        failed += 1
      }
      if (st.reset().isErr()) {
        failed += 1
      }
    }
    if (txn && db.commit().isErr()) {
      failed += 1
    }
    t1 = monotonicNanos()
    if (st.finalize().isErr()) {
      failed += 1
    }
    if (db.exec("DELETE FROM posts WHERE id > 500000").isErr()) {
      return 2
    }
    if (db.exec("PRAGMA wal_checkpoint(TRUNCATE)").isErr()) {
      return 2
    }
  } else {
    console.error(`main: unknown workload ${mode}`)
    return 2
  }
  if (db.close().isErr()) {
    return 2
  }
  console.log(`rows ${rows} checksum ${f.sum} failed ${failed} count ${count} ns ${t1 - t0}`)
  return 0
}
