// The twelve-dollar server challenge's `GET /feed`, as the contest submission
// `nish-std-amritk` answers it through `nish/sqlite` cursors, in two forms
// that must write the same bytes:
//
//   main <before|after|check|print|widen> <db> <count>
//
// - before: the submission's own path (`readFeedCursors` in its
//   `server.ts`): the 20 newest ids from `posts_created_at_id_idx`, their like
//   counts by `Cursor.countRange`, then every post's record and every author's
//   copied by `Cursor.record` into the submission's `Rec` (`./rec.ts`), then
//   the answer written from those copies by its `Out` (`./out.ts`).
// - after: the same ids and counts, then each post read in place by
//   `Cursor.withRecord`, its id, body and created_at written into the answer
//   while the record is lent, then its author's username the same way. A lent
//   view cannot outlive its call, so the post and its author are read one
//   after the other, a post at a time, where `before` reads all twenty posts
//   and then all twenty authors.
// - check: one call of each form on the same read transaction; prints
//   `identical <bytes>` when the two answers are the same bytes, else the
//   first offset they differ at, and exits 1.
// - print: writes the `after` answer to stdout, for `run.mjs` to read
//   against the challenge's reference query.
// - widen: makes the bodies of the 40 newest posts 6,000 to 24,000 bytes
//   (`PRAGMA ignore_check_constraints`, past the schema's 500), with quotes,
//   backslashes and a two-byte character in them, so each spills to overflow
//   pages and `Rec` takes its `RowRecord` path: the overflow-body variant.
//
// Only the database read and the JSON are ported; the submission's HTTP
// server, ring and request parsing are not. A missing post or author, which
// the submission hands to its reference SQL, counts as a failed call here: the
// seed has none. `before` and `after` print
// `rows R checksum S failed F count N ns T bytes B`, S a fold of the first
// answer's bytes and every answer's length, B the last answer's length, so
// `run.mjs` can compare the forms' lines as well as time them.
import { writeBytes } from "nish:io"
import { monotonicNanos } from "nish:process"
import {
  OPEN_READWRITE,
  OPEN_URI,
  SQLITE_INTEGER,
  SQLITE_TEXT,
  Cursor,
  Database,
  openDatabase,
} from "nish/sqlite"
import { Out, bytesOf, keyOf } from "./out"
import { store, u8x16 } from "nish:simd"
import { Rec } from "./rec"

/** The posts a feed answers. */
const FEED: i32 = 20
/** The widest id span counted by one `countRange`, the submission's own. */
const RANGE_MAX: i32 = 256

/** The byte width of a record field of serial type `t`, as `Rec`'s header reads it. */
const widthOf = (t: i32): i32 => {
  if (t >= 12) {
    return (t - 12) >> 1
  }
  if (t < 5) {
    return t
  }
  if (t === 5) {
    return 6
  }
  return t < 8 ? 8 : 0
}

/**
 * The header of a record, read in place: the serial type and start of each of
 * its first four fields, in `Rec`'s plain fields and by `Rec`'s own fast path
 * (a one-byte header length, serial types of one or two bytes), so `after`
 * decodes as `before` does and the two differ by the copy alone. A record that
 * path refuses is read by a general walk, a varint of up to nine bytes
 * anywhere in it, where `Rec` hands it to `RowRecord`.
 */
class Fields {
  count: i32 = 0
  /** The varint `varint` read last. */
  value: i64 = 0
  private t0: i32 = 0
  private t1: i32 = 0
  private t2: i32 = 0
  private t3: i32 = 0
  private o0: i32 = 0
  private o1: i32 = 0
  private o2: i32 = 0
  private o3: i32 = 0

  private set(k: i32, t: i32, at: i32): void {
    if (k === 0) {
      this.t0 = t
      this.o0 = at
    } else if (k === 1) {
      this.t1 = t
      this.o1 = at
    } else if (k === 2) {
      this.t2 = t
      this.o2 = at
    } else {
      this.t3 = t
      this.o3 = at
    }
  }

  /** The varint at `at` into `value`; where the next byte is, or -1 past `end`. */
  varint(b: readonly u8[], at: i32, end: i32): i32 {
    let v: i64 = 0
    let i: i32 = at
    while (i < end && i < at + 8) {
      const c: i32 = toI32(b[i])
      v = (v << toI64(7)) | toI64(c & 127)
      i += 1
      if (c < 128) {
        this.value = v
        return i
      }
    }
    if (i < end && i === at + 8) {
      this.value = (v << toI64(8)) | toI64(b[i])
      return i + 1
    }
    return -1
  }

  /** Any record's first `max` fields, by varints; false when the header or a field runs past the record. */
  general(b: readonly u8[], max: i32): boolean {
    const n: i32 = toI32(b.length)
    let i: i32 = this.varint(b, 0, n)
    if (i < 0 || this.value > toI64(n)) {
      return false
    }
    const h: i32 = toI32(this.value)
    let at: i32 = h
    let k: i32 = 0
    while (k < max && i < h) {
      i = this.varint(b, i, h)
      // A serial type past an i32 is a field longer than any record here.
      if (i < 0 || this.value > toI64(2147483647)) {
        return false
      }
      const t: i32 = toI32(this.value)
      const sz: i32 = widthOf(t)
      if (sz > n - at) {
        return false
      }
      this.set(k, t, at)
      at += sz
      k += 1
    }
    this.count = k
    return true
  }

  /**
   * `b`'s first `max` (1 to 4) fields, by `Rec.header`'s fast path when the
   * record has its shape, else by `general`; false when the header or a field
   * runs past the record. The fast path is written here rather than in a
   * method of its own: the checker follows a lent view through at most eight
   * parameters (`LEND_DEPTH`), and one more would pass that.
   */
  read(b: readonly u8[], max: i32): boolean {
    const m: i32 = max > 4 ? 4 : max
    const n: i32 = toI32(b.length)
    const h: i32 = n < 1 ? 128 : toI32(b[0])
    if (h < 128 && h <= n) {
      let i: i32 = 1
      let d: i32 = h
      let k: i32 = 0
      let fits: boolean = true
      while (fits && k < m && i < h) {
        let t: i32 = toI32(b[i])
        if (t < 128) {
          i += 1
        } else if (i + 1 < h && toI32(b[i + 1]) < 128) {
          t = ((t & 127) << 7) | toI32(b[i + 1])
          i += 2
        } else {
          fits = false
        }
        if (fits) {
          this.set(k, t, d)
          d += widthOf(t)
          fits = d <= n
          k += 1
        }
      }
      if (fits) {
        this.count = k
        return true
      }
    }
    return this.general(b, m)
  }

  private serial(k: i32): i32 {
    if (k === 0) {
      return this.t0
    }
    if (k === 1) {
      return this.t1
    }
    return k === 2 ? this.t2 : this.t3
  }

  /** Where field `k`'s bytes start in the record. */
  start(k: i32): i32 {
    if (k < 0 || k >= this.count) {
      return 0
    }
    if (k === 0) {
      return this.o0
    }
    if (k === 1) {
      return this.o1
    }
    return k === 2 ? this.o2 : this.o3
  }

  /** Field `k`'s storage class, as `Rec.type` answers it. */
  type(k: i32): i32 {
    if (k < 0 || k >= this.count) {
      return 5
    }
    const t: i32 = this.serial(k)
    if (t >= 12) {
      return (t & 1) === 1 ? SQLITE_TEXT : 4
    }
    if (t === 7) {
      return 2
    }
    return t === 0 || t === 10 || t === 11 ? 5 : SQLITE_INTEGER
  }

  /** Field `k`'s length when it is text or a blob, else 0. */
  size(k: i32): i32 {
    if (k < 0 || k >= this.count) {
      return 0
    }
    const t: i32 = this.serial(k)
    return t >= 12 ? (t - 12) >> 1 : 0
  }

  /** Field `k`'s integer, read big-endian from `b` as `Rec.int` reads it; 0 for one not stored as 1 to 6 or 8 bytes. */
  int(b: readonly u8[], k: i32): i64 {
    if (k < 0 || k >= this.count) {
      return 0
    }
    const t: i32 = this.serial(k)
    if (t === 8) {
      return 0
    }
    if (t === 9) {
      return 1
    }
    if (t < 1 || t > 6) {
      return 0
    }
    const len: i32 = widthOf(t)
    const at: i32 = this.start(k)
    if (at < 0 || at + len > toI32(b.length)) {
      return 0
    }
    const first: i32 = toI32(b[at])
    let v: i64 = first >= 128 ? toI64(first - 256) : toI64(first)
    for (let i: i32 = at + 1; i < at + len; i++) {
      v = (v << toI64(8)) | toI64(b[i])
    }
    return v
  }
}

/** One feed connection: its four cursors, opened once, and both forms' buffers. */
class Feed {
  recent: Cursor
  posts: Cursor
  users: Cursor
  likeIx: Cursor
  ids: i64[]
  likes: i64[]
  likeSpan: i64[]
  prs: Rec[] = []
  urs: Rec[] = []
  frag: u8[][]
  feedOpen: u8[]
  /** `after`'s keys, the same bytes as `frag`'s and `feedOpen`, for `Out.key`. */
  keyPosts: u8x16
  keyId: u8x16
  keyBody: u8x16
  keyCreated: u8x16
  keyAuthor: u8x16
  keyLikes: u8x16
  out: Out
  post: Fields
  user: Fields
  /** The author `writePost` found in the post it wrote. */
  author: i64 = 0

  constructor(recent: Cursor, posts: Cursor, users: Cursor, likeIx: Cursor) {
    this.recent = recent
    this.posts = posts
    this.users = users
    this.likeIx = likeIx
    this.ids = new Array<i64>(FEED)
    this.likes = new Array<i64>(FEED)
    this.likeSpan = new Array<i64>(RANGE_MAX)
    this.frag = [
      bytesOf('{"id":'),
      bytesOf(',"body":'),
      bytesOf(',"created_at":'),
      bytesOf(',"author":'),
      bytesOf(',"like_count":'),
    ]
    this.feedOpen = bytesOf('{"posts":[')
    this.keyPosts = keyOf('{"posts":[')
    this.keyId = keyOf('{"id":')
    this.keyBody = keyOf(',"body":')
    this.keyCreated = keyOf(',"created_at":')
    this.keyAuthor = keyOf(',"author":')
    this.keyLikes = keyOf(',"like_count":')
    this.out = new Out(16384)
    this.post = new Fields()
    this.user = new Fields()
    for (let k: i32 = 0; k < FEED; k++) {
      // The submission's sizes: a post's record, an author's.
      this.prs.push(new Rec(4096, 4))
      this.urs.push(new Rec(256, 2))
    }
  }

  /** Post `id`'s entries in `likes_post_id_idx`, by one `countRange`; -1 when SQLite failed. */
  countLikes(id: i64): i64 {
    const n = this.likeIx.countRange(id, id, this.likeSpan)
    return n.isErr() ? -1 : toI64(n.value)
  }

  /**
   * The 20 newest ids into `ids` and their like counts into `likes`, as the
   * submission reads them: how many, or -1 when SQLite failed.
   */
  idsAndLikes(): i32 {
    const ix: Cursor = this.recent
    const ids: i64[] = this.ids
    let n: i32 = 0
    const first = ix.first()
    let ok: boolean = true
    let on: boolean = false
    if (first.isOk()) {
      on = first.value
    } else {
      ok = false
    }
    while (ok && on && n < FEED) {
      ids[n] = ix.rowid()
      n++
      if (n < FEED) {
        const s = ix.next()
        if (s.isOk()) {
          on = s.value
        } else {
          ok = false
        }
      }
    }
    if (ok && n > 0) {
      let lo: i64 = ids[0]
      let hi: i64 = ids[0]
      for (let k: i32 = 1; k < n; k++) {
        if (ids[k] < lo) {
          lo = ids[k]
        }
        if (ids[k] > hi) {
          hi = ids[k]
        }
      }
      if (hi - lo < toI64(RANGE_MAX)) {
        const span: i64[] = this.likeSpan
        ok = this.likeIx.countRange(lo, hi, span).isOk()
        for (let k: i32 = 0; k < n && ok; k++) {
          this.likes[k] = span[toI32(ids[k] - lo)]
        }
      } else {
        for (let k: i32 = 0; k < n && ok; k++) {
          const c: i64 = this.countLikes(ids[k])
          if (c < 0) {
            ok = false
          } else {
            this.likes[k] = c
          }
        }
      }
    }
    return ok ? n : -1
  }

  /**
   * The posts cursor on post `id`, as the submission's `readPostRecord` puts
   * it there: its previous row when `step` and that row is `id`, else a seek.
   * 1 when there, 0 when there is no such post, -1 when SQLite failed.
   */
  onPost(id: i64, step: boolean): i32 {
    const posts: Cursor = this.posts
    if (step) {
      const q = posts.previous()
      if (q.isErr()) {
        return -1
      }
      if (q.value && posts.rowid() === id) {
        return 1
      }
    }
    const p = posts.seekRowid(id)
    if (p.isErr()) {
      return -1
    }
    return p.value ? 1 : 0
  }

  // ---- before: the submission's path ----------------------------------------

  /** The submission's `readPostRecord`: 1 when read, 0 when missing or not a post's shape, -1 when SQLite failed. */
  readPostRecord(id: i64, step: boolean, pr: Rec): i32 {
    const on: i32 = this.onPost(id, step)
    if (on <= 0) {
      return on
    }
    if (!pr.read(this.posts)) {
      return -1
    }
    return pr.type(1) === SQLITE_INTEGER ? 1 : 0
  }

  /** The submission's `readAuthorRecord`: 1 when read, 0 when the user is missing, -1 when SQLite failed or a column is not text. */
  readAuthorRecord(pr: Rec, ur: Rec): i32 {
    const users: Cursor = this.users
    const u = users.seekRowid(pr.int(1))
    if (u.isErr()) {
      return -1
    }
    if (!u.value) {
      return 0
    }
    if (
      !ur.read(users) ||
      pr.type(2) !== SQLITE_TEXT ||
      pr.type(3) !== SQLITE_TEXT ||
      ur.type(1) !== SQLITE_TEXT
    ) {
      return -1
    }
    return 1
  }

  /** The submission's `writePostHead`: post `id`'s object up to and including `"like_count":`. */
  writePostHead(id: i64, pr: Rec, ur: Rec, out: Out): void {
    out.bytes(this.frag[0], 0, 6)
    out.int(id)
    out.bytes(this.frag[1], 0, 8)
    out.string(pr.buf, pr.start(2), pr.size(2))
    out.bytes(this.frag[2], 0, 14)
    out.string(pr.buf, pr.start(3), pr.size(3))
    out.bytes(this.frag[3], 0, 10)
    out.string(ur.buf, ur.start(1), ur.size(1))
    out.bytes(this.frag[4], 0, 14)
  }

  /** The feed as the submission's `readFeedCursors` writes it, into `out`; false when a read failed. */
  before(): boolean {
    const n: i32 = this.idsAndLikes()
    if (n < 0) {
      return false
    }
    const ids: i64[] = this.ids
    const prs: Rec[] = this.prs
    const urs: Rec[] = this.urs
    for (let k: i32 = 0; k < n; k++) {
      if (this.readPostRecord(ids[k], k > 0 && ids[k] === ids[k - 1] - 1, prs[k]) <= 0) {
        return false
      }
    }
    for (let k: i32 = 0; k < n; k++) {
      if (this.readAuthorRecord(prs[k], urs[k]) <= 0) {
        return false
      }
    }
    const out: Out = this.out
    out.reset()
    out.bytes(this.feedOpen, 0, 10)
    for (let k: i32 = 0; k < n; k++) {
      if (k > 0) {
        out.byte(44)
      }
      this.writePostHead(ids[k], prs[k], urs[k], out)
      out.int(this.likes[k])
      out.byte(125)
    }
    out.byte(93)
    out.byte(125)
    return !out.failed
  }

  // ---- after: read in place by withRecord ------------------------------------
  // Each method a lent view reaches sits before the method that lends it: the
  // checker follows the view into a method only through calls it has already
  // bound (docs/sqlite-record-view.md).

  /**
   * Post `id`'s object up to its `"author":`, written from the post's record
   * `view` while it is lent, its author's id kept in `author`. False when the
   * record is not a post's shape: the checks `before` makes, in its order.
   */
  writePost(view: readonly u8[], id: i64): boolean {
    const f: Fields = this.post
    if (
      !f.read(view, 4) ||
      f.type(1) !== SQLITE_INTEGER ||
      f.type(2) !== SQLITE_TEXT ||
      f.type(3) !== SQLITE_TEXT
    ) {
      return false
    }
    this.author = f.int(view, 1)
    // Each key is `out.key`'s store, written here: behind the shape checks
    // above, LLVM's static branch weights put these sites under 2% of the
    // entry's frequency, where its inliner treats a call as cold and left
    // `Out.key` out of line (cost 135, cold threshold 45). A method of their
    // own would pass the lent view through a ninth parameter (`LEND_DEPTH`).
    // `out.key` stays the path that grows `buf`.
    const out: Out = this.out
    let buf: u8[] = out.buf
    let o: i32 = out.end
    if (o >= 0 && o <= toI32(buf.length) - 16) {
      store(this.keyId, buf, o)
      out.end = o + 6
    } else {
      out.key(this.keyId, 6)
    }
    out.int(id)
    buf = out.buf
    o = out.end
    if (o >= 0 && o <= toI32(buf.length) - 16) {
      store(this.keyBody, buf, o)
      out.end = o + 8
    } else {
      out.key(this.keyBody, 8)
    }
    out.string(view, f.start(2), f.size(2))
    buf = out.buf
    o = out.end
    if (o >= 0 && o <= toI32(buf.length) - 16) {
      store(this.keyCreated, buf, o)
      out.end = o + 14
    } else {
      out.key(this.keyCreated, 14)
    }
    out.string(view, f.start(3), f.size(3))
    buf = out.buf
    o = out.end
    if (o >= 0 && o <= toI32(buf.length) - 16) {
      store(this.keyAuthor, buf, o)
      out.end = o + 10
    } else {
      out.key(this.keyAuthor, 10)
    }
    return true
  }

  /** The author's username from their record `view`, while it is lent; false when it is not text. */
  writeAuthor(view: readonly u8[]): boolean {
    const f: Fields = this.user
    if (!f.read(view, 2) || f.type(1) !== SQLITE_TEXT) {
      return false
    }
    this.out.string(view, f.start(1), f.size(1))
    return true
  }

  /** The feed read in place, into `out`: the same bytes as `before`'s; false when a read failed. */
  after(): boolean {
    const n: i32 = this.idsAndLikes()
    if (n < 0) {
      return false
    }
    const ids: i64[] = this.ids
    // biome-ignore lint/complexity/noUselessThisAlias: a lent arrow may not read `this`, so the walk binds it first
    const feed: Feed = this
    const out: Out = this.out
    out.reset()
    out.key(this.keyPosts, 10)
    for (let k: i32 = 0; k < n; k++) {
      const id: i64 = ids[k]
      if (this.onPost(id, k > 0 && id === ids[k - 1] - 1) <= 0) {
        return false
      }
      if (k > 0) {
        out.byte(44)
      }
      const p = this.posts.withRecord((view: readonly u8[]): boolean => feed.writePost(view, id))
      if (p.isErr() || !p.value) {
        return false
      }
      const u = this.users.seekRowid(this.author)
      if (u.isErr() || !u.value) {
        return false
      }
      const a = this.users.withRecord((view: readonly u8[]): boolean => feed.writeAuthor(view))
      if (a.isErr() || !a.value) {
        return false
      }
      out.key(this.keyLikes, 14)
      out.int(this.likes[k])
      out.byte(125)
    }
    out.byte(93)
    out.byte(125)
    return !out.failed
  }
}

/** The overflow-body variant: the 40 newest posts' bodies made 6,000 to 24,000 bytes long. */
const WIDEN_SQL: string =
  "UPDATE posts SET body = substr(replace(hex(zeroblob(6000 + (id * 7919) % 18000)), '00', " +
  "'say \"hi\" to a\\b café '), 1, 6000 + (id * 7919) % 18000) " +
  "WHERE id IN (SELECT id FROM posts ORDER BY created_at DESC, id DESC LIMIT 40)"

/** `sum` with every byte of `out`'s answer folded in. */
const fold = (sum: u32, out: Out): u32 => {
  let s: u32 = sum
  const b: u8[] = out.buf
  for (let k: i32 = 0; k < out.end && k < toI32(b.length); k++) {
    s = s * 31 + toU32(b[k])
  }
  return s
}

export const main = (): number => {
  if (toI32(process.argv.length) !== 4) {
    console.error("usage: main <before|after|check|print|widen> <db> <count>")
    return 2
  }
  const mode: string = process.argv[1]
  const count: i32 = toI32(parseInt(process.argv[3]))
  const opened = openDatabase(process.argv[2], OPEN_READWRITE | OPEN_URI)
  if (opened.isErr()) {
    console.error(`main: ${opened.error.message}`)
    return 2
  }
  const db: Database = opened.value
  if (mode === "widen") {
    if (db.exec("PRAGMA ignore_check_constraints=ON").isErr() || db.exec(WIDEN_SQL).isErr()) {
      console.error("main: widen failed")
      return 2
    }
    console.log("widened 40 posts")
    return 0
  }
  if (db.beginRead().isErr()) {
    return 2
  }
  const recent = db.openCursor("posts_created_at_id_idx", "created_at DESC,id DESC,rowid")
  const posts = db.openCursor("posts", "id,user_id,body,created_at")
  const users = db.openCursor("users", "id,username,created_at")
  const likeIx = db.openCursor("likes_post_id_idx", "post_id,rowid")
  if (recent.isErr() || posts.isErr() || users.isErr() || likeIx.isErr()) {
    console.error("main: cannot open the cursors")
    return 2
  }
  const feed = new Feed(recent.value, posts.value, users.value, likeIx.value)

  if (mode === "check") {
    if (!feed.before()) {
      console.error("main: before failed")
      return 1
    }
    const first: u8[] = new Array<u8>(feed.out.end)
    for (let k: i32 = 0; k < feed.out.end && k < toI32(feed.out.buf.length); k++) {
      first[k] = feed.out.buf[k]
    }
    if (!feed.after()) {
      console.error("main: after failed")
      return 1
    }
    const b: u8[] = feed.out.buf
    const n: i32 = toI32(first.length)
    for (let k: i32 = 0; k < n || k < feed.out.end; k++) {
      if (k >= n || k >= feed.out.end || k >= toI32(b.length) || first[k] !== b[k]) {
        console.log(`differ at ${k}: before wrote ${n} bytes, after ${feed.out.end}`)
        return 1
      }
    }
    console.log(`identical ${n}`)
    return 0
  }
  if (mode === "print") {
    if (!feed.after()) {
      console.error("main: after failed")
      return 1
    }
    return writeBytes(feed.out.buf, 0, feed.out.end) === feed.out.end ? 0 : 1
  }
  if (mode !== "before" && mode !== "after") {
    console.error(`main: unknown mode ${mode}`)
    return 2
  }
  const late: boolean = mode === "after"
  let sum: u32 = 0
  let rows: i32 = 0
  let failed: i32 = 0
  const t0: i64 = monotonicNanos()
  for (let i: i32 = 0; i < count; i++) {
    const ok: boolean = late ? feed.after() : feed.before()
    if (ok) {
      rows += FEED
      // Every byte of the first answer, the length of each: a fold of every
      // byte would cost more than the reads it times.
      sum = i === 0 ? fold(sum, feed.out) : sum * 31 + toU32(feed.out.end)
    } else {
      failed += 1
    }
  }
  const t1: i64 = monotonicNanos()
  console.log(
    `rows ${rows} checksum ${sum} failed ${failed} count ${count} ns ${t1 - t0} bytes ${feed.out.end}`
  )
  return 0
}
