/* The C twin of bench/sqlite/main.ts's feed-cursor-walk and
 * walk-seek-random: the same walk of the feed through SQLite's B-tree
 * cursors, written against the B-tree's own functions instead of through
 * nish/sqlite's cursor adapter
 * (runtime/sqlite/nish-sqlite.c). SQLite's B-tree functions are static in
 * the amalgamation, so this file includes runtime/sqlite/sqlite3.c and is
 * built as one unit with it, as the adapter is. `bench/sqlite/run.mjs`
 * builds it with the flags it builds twin.c with.
 *
 *   twin-cursor feed-cursor-walk|walk-seek-random <db> <count>
 *
 * It prints `rows R checksum S failed F count N ns T`, the line main.ts
 * prints for the same arguments and the line `feed` prints on both sides: a
 * call is main.ts's walkFeed, the 20 newest posts from the (created_at DESC,
 * id DESC) index's first entry, each post and its author found by rowid, its
 * body, created_at and author's username copied into one reused buffer, and
 * its likes counted by a GE seek of the likes index on its id and a step per
 * like. The read transaction and the four cursors are opened once, before
 * the timed loop, as main.ts opens them. A walk-seek-random call is main.ts's
 * seekRandom: 20 ids from the same xorshift state, each sought on users by
 * sqlite3BtreeTableMoveto, a hit's rowid and username folded; it opens only
 * the users cursor.
 *
 * Each move is the B-tree call the adapter makes for it (sqlite3BtreeFirst,
 * sqlite3BtreeNext, sqlite3BtreeTableMoveto, sqlite3BtreeIndexMoveto), and
 * drops the header read for the last entry, as the adapter's `moved` does.
 * A row's header is read once, on its first column read, as the adapter's
 * `row_of` reads it: sqlite3BtreeCursorHasMoved, the payload in place
 * (sqlite3BtreePayloadFetch, or a copy by sqlite3BtreePayload when it
 * overflows its page), the header walked with getVarint32 and
 * sqlite3VdbeSerialTypeLen to the cursor's key columns and one more. A
 * column is then read as `column_value` reads it, with its range, alias and
 * field-count checks; an index entry's rowid as `cursor_rowid` reads it, off
 * the record's end. The seek key's Mem is cleared and set as keyReset and
 * keyI64 do. What it leaves out is the adapter's own work around those
 * calls: the handle-table lookup and the db mutex each exported call takes,
 * its NULL-handle and no-row checks on a move, and Nish's Result around each
 * answer. Root pages come from sqlite_schema through the public API. The
 * KeyInfos, the seek key's record and its Mem are made by SQLite's
 * functions; the fields set by hand are the ones of the UnpackedRecord a
 * seek passes in, as the adapter's `seek_key` and SQLite's own VDBE set
 * them. Nothing here writes any other field of SQLite's structures. */
#include "../../runtime/sqlite/sqlite3.c"

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#ifndef SQLITE_OMIT_SHARED_CACHE
#error "twin-cursor.c is built with SQLITE_OMIT_SHARED_CACHE, as the adapter is"
#endif

#define FEED 20

/* Bytes past a copied record kept zeroed, as the adapter keeps them. */
#define SLACK 18

static void die(sqlite3 *db, const char *what) {
  fprintf(stderr, "twin-cursor: %s: %s\n", what, db ? sqlite3_errmsg(db) : "out of memory");
  exit(2);
}

static void exec(sqlite3 *db, const char *sql) {
  if (sqlite3_exec(db, sql, NULL, NULL, NULL) != SQLITE_OK) die(db, sql);
}

static int64_t nanos(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (int64_t)t.tv_sec * 1000000000 + t.tv_nsec;
}

/* The most fields a cursor here reads a header for: the posts table's four
 * columns and one past them, as the adapter sizes `ftype` (nkeyfields + 1). */
#define MAXF 5

/* One B-tree cursor, its current entry's record and, once read, that record's
 * header: the state the adapter's cursor keeps for the same reads. */
typedef struct {
  BtCursor *bt;
  int has_row;   /* the last move landed on an entry */
  int unpacked;  /* `ftype` and `foff` hold the current entry's header */
  int nfields;   /* the fields the header walk found */
  int nkeyfields; /* an index's key columns, a table's columns */
  int ncol;      /* the columns the cursor was opened with */
  sqlite3 *db;
  u32 ftype[MAXF];
  u32 foff[MAXF];
  const u8 *rec; /* the current entry's record, on its page or in `buf` */
  u8 *buf;       /* a record that is not all on its page, copied */
  u32 cap;
} cursor;

/* The root page of table or index `name`, read from sqlite_schema. */
static Pgno root_of(sqlite3 *db, const char *name) {
  sqlite3_stmt *st = NULL;
  if (sqlite3_prepare_v2(db, "SELECT rootpage FROM main.sqlite_schema WHERE name = ?", -1, &st, NULL) != SQLITE_OK)
    die(db, "root page");
  sqlite3_bind_text(st, 1, name, -1, SQLITE_STATIC);
  if (sqlite3_step(st) != SQLITE_ROW) die(db, name);
  Pgno root = (Pgno)sqlite3_column_int64(st, 0);
  sqlite3_finalize(st);
  return root;
}

/* A read cursor on `name`: an index's under `ki`, a table's with none, with
 * the column counts main.ts's column list gives the adapter. */
static void cursor_open(sqlite3 *db, Btree *btree, const char *name, KeyInfo *ki, int nkeyfields, int ncol, cursor *c) {
  memset(c, 0, sizeof *c);
  if (nkeyfields + 1 > MAXF) die(NULL, "fields");
  c->nkeyfields = nkeyfields;
  c->ncol = ncol;
  c->db = db;
  c->bt = sqlite3_malloc64(sqlite3BtreeCursorSize());
  if (c->bt == NULL) die(NULL, "cursor");
  sqlite3BtreeCursorZero(c->bt);
  if (sqlite3BtreeCursor(btree, root_of(db, name), 0, ki, c->bt) != SQLITE_OK) die(db, name);
}

/* What every move does to the cursor, as the adapter's `moved`: the header
 * read for the last entry is dropped. 1 on an entry, 0 past the end. */
static int moved(cursor *c, int rc, int row) {
  c->unpacked = 0;
  c->has_row = rc == SQLITE_OK && row;
  return c->has_row;
}

/* A step, SQLITE_DONE read as no entry, as the adapter's `stepped`. */
static int stepped(cursor *c, int rc) {
  if (rc == SQLITE_DONE) return moved(c, SQLITE_OK, 0);
  return moved(c, rc, 1);
}

/* The current entry's record, in place or copied, as the adapter's
 * `record_of` reads it. */
static int record(cursor *c, u32 *sz) {
  *sz = sqlite3BtreePayloadSize(c->bt);
  if (*sz > SQLITE_MAX_LENGTH) return SQLITE_CORRUPT;
  u32 amt = 0;
  c->rec = sqlite3BtreePayloadFetch(c->bt, &amt);
  if (amt >= *sz) return SQLITE_OK;
  if (c->cap < *sz + SLACK) {
    u64 cap = (u64)c->cap * 2;
    if (cap < (u64)*sz + SLACK) cap = (u64)*sz + SLACK;
    u8 *buf = sqlite3_realloc64(c->buf, cap);
    if (buf == NULL) return SQLITE_NOMEM;
    c->buf = buf;
    c->cap = (u32)cap;
  }
  int rc = sqlite3BtreePayload(c->bt, 0, *sz, c->buf);
  if (rc != SQLITE_OK) return rc;
  memset(c->buf + *sz, 0, SLACK);
  c->rec = c->buf;
  return SQLITE_OK;
}

/* The current entry's header read into `ftype` and `foff` once per entry, as
 * the adapter's `row_of` reads it: the same moved-cursor check, the same walk
 * to `nkeyfields + 1` fields, and a last field that runs past the record's
 * end read as NULL. */
static int unpack(cursor *c) {
  if (!c->has_row) return SQLITE_MISUSE;
  if (c->unpacked) return SQLITE_OK;
  if (sqlite3BtreeCursorHasMoved(c->bt)) return SQLITE_ABORT;
  u32 sz = 0;
  int rc = record(c, &sz);
  if (rc != SQLITE_OK) return rc;
  c->nfields = 0;
  if (sz > 0) {
    const u8 *a = c->rec;
    u32 hdr, idx, d, u = 0, nfield = (u32)c->nkeyfields + 1;
    idx = getVarint32(a, hdr);
    d = hdr;
    while (idx < hdr && d <= sz) {
      u32 t;
      idx += getVarint32(&a[idx], t);
      c->ftype[u] = t;
      c->foff[u] = d;
      d += sqlite3VdbeSerialTypeLen(t);
      if (++u >= nfield) break;
    }
    if (d > sz && u) c->ftype[u - 1] = 0;
    c->nfields = (int)u;
  }
  c->unpacked = 1;
  return SQLITE_OK;
}

/* The integer of serial type `t` at `b`, as sqlite3VdbeSerialGet reads it. */
static int64_t serial_int(u32 t, const u8 *b) {
  switch (t) {
    case 1: return ONE_BYTE_INT(b);
    case 2: return TWO_BYTE_INT(b);
    case 3: return THREE_BYTE_INT(b);
    case 4: return FOUR_BYTE_INT(b);
    case 5: return SIX_BYTE_INT(b);
    case 6: return (int64_t)sqlite3Get8byte(b);
    case 9: return 1;
    default: return 0;
  }
}

static int field(cursor *c, int n, uint64_t *v, int bytes, uint8_t *out, uint64_t room);

/* Field `n` of the current entry, read as the adapter's `column_field` and
 * `field_value` read it: `*v` a TEXT or BLOB field's length (its bytes copied
 * to `out` when they fit `room`) with `bytes` set, else the integer
 * `sqlite3_column_int64` would give. Answers the SQLITE_ type, or the negated
 * code. Column `alias` is the table's INTEGER PRIMARY KEY, read from the key. */
static int value(cursor *c, int n, int alias, uint64_t *v, int bytes, uint8_t *out, uint64_t room) {
  if (!c->has_row) return -SQLITE_MISUSE;
  if (n < 0 || n >= c->ncol) return -SQLITE_RANGE;
  if (n == alias) {
    if (sqlite3BtreeCursorHasMoved(c->bt)) return -SQLITE_ABORT;
    *v = (uint64_t)sqlite3BtreeIntegerKey(c->bt);
    return SQLITE_INTEGER;
  }
  int rc = unpack(c);
  if (rc != SQLITE_OK) return -rc;
  if (n >= c->nfields) return -SQLITE_SCHEMA;
  return field(c, n, v, bytes, out, room);
}

/* Field `n` of the unpacked row, as the adapter's `field_value` reads it:
 * the caller has checked the row is unpacked and `n` below `nfields`. */
static int field(cursor *c, int n, uint64_t *v, int bytes, uint8_t *out, uint64_t room) {
  u32 t = c->ftype[n];
  const u8 *b = c->rec + c->foff[n];
  if (t >= 12 && bytes) {
    *v = (t - 12) / 2;
    if (*v > 0 && *v <= room) memcpy(out, b, (size_t)*v);
    return (t & 1) ? SQLITE_TEXT : SQLITE_BLOB;
  }
  if (t == 0 || t == 10 || t == 11) {
    *v = 0;
    return SQLITE_NULL;
  }
  if (t <= 9 && t != 7) {
    *v = (uint64_t)serial_int(t, b);
    return SQLITE_INTEGER;
  }
  Mem m;
  memset(&m, 0, sizeof m);
  m.enc = ENC(c->db);
  m.db = c->db;
  sqlite3VdbeSerialGet(b, t, &m);
  *v = (uint64_t)sqlite3_value_int64((sqlite3_value *)&m);
  return sqlite3_value_type((sqlite3_value *)&m);
}

/* Column `n` as an integer, as the adapter's `cursor_column_i64`; 0 when it
 * cannot be read. */
static int64_t column_i64(cursor *c, int n, int alias) {
  uint64_t v;
  return value(c, n, alias, &v, 0, NULL, 0) < 0 ? 0 : (int64_t)v;
}

/* An index entry's rowid, as the adapter's `cursor_rowid` reads it: off the
 * record's end when the header's last byte is a one-byte integer type and no
 * header has been read for the entry, else its last column. */
static int64_t index_rowid(cursor *c) {
  if (!c->has_row) return 0;
  if (!c->unpacked) {
    if (sqlite3BtreeCursorHasMoved(c->bt)) return 0;
    u32 sz = 0;
    if (record(c, &sz) != SQLITE_OK) return 0;
    const u8 *a = c->rec;
    u32 hdr = 0;
    if (sz >= 3) getVarint32NR(a, hdr);
    if (hdr >= 3 && hdr <= sz) {
      u32 t = a[hdr - 1];
      if (t >= 1 && t <= 9 && t != 7 && sz >= hdr + sqlite3SmallTypeSizes[t])
        return serial_int(t, a + sz - sqlite3SmallTypeSizes[t]);
    }
  }
  if (unpack(c) != SQLITE_OK || c->nfields < c->ncol) return 0;
  uint64_t v;
  return field(c, c->ncol - 1, &v, 0, NULL, 0) < 0 ? 0 : (int64_t)v;
}

static uint8_t buf[1024];

static uint32_t fold(uint32_t sum, uint32_t v) { return sum * 31u + v; }

/* Column `n` copied into `buf` as the adapter's `cursor_column_into` copies
 * it, its length and every byte folded, as main.ts's `cursorText` folds them:
 * NULL is length 0, an INTEGER or FLOAT is -1, as is a read that failed. */
static int fold_text(uint32_t *sum, cursor *c, int n, int alias) {
  uint64_t len;
  int type = value(c, n, alias, &len, 1, buf, sizeof buf);
  if (type < 0) return -1;
  if (type == SQLITE_NULL) len = 0;
  else if (type != SQLITE_TEXT && type != SQLITE_BLOB) return -1;
  uint32_t s = fold(*sum, (uint32_t)len);
  for (u32 k = 0; k < len && k < sizeof buf; k++) s = fold(s, buf[k]);
  *sum = s;
  return 0;
}

/* posts' and users' INTEGER PRIMARY KEY is their column 0; the indexes have none. */
#define ROWID_ALIAS 0
#define NO_ALIAS -1

/* main.ts's walkFeed: the rows walked, or -1 when a move or read failed. */
static int walk_feed(cursor *ix, cursor *post, cursor *user, cursor *like, UnpackedRecord *key, uint32_t *sum) {
  int rows = 0, empty = 1;
  int rc = sqlite3BtreeFirst(ix->bt, &empty);
  int ok = 1, row = moved(ix, rc, !empty);
  while (ok && row && rows < FEED) {
    int64_t id = index_rowid(ix);
    int res = -1;
    rc = sqlite3BtreeTableMoveto(post->bt, id, 0, &res);
    ok = moved(post, rc, res == 0) && rc == SQLITE_OK;
    if (ok) {
      res = -1;
      rc = sqlite3BtreeTableMoveto(user->bt, column_i64(post, 1, ROWID_ALIAS), 0, &res);
      ok = moved(user, rc, res == 0) && rc == SQLITE_OK;
    }
    *sum = fold(*sum, (uint32_t)id);
    ok = ok && fold_text(sum, post, 2, ROWID_ALIAS) == 0 && fold_text(sum, post, 3, ROWID_ALIAS) == 0 &&
         fold_text(sum, user, 1, ROWID_ALIAS) == 0;
    int64_t n = 0;
    if (ok) {
      /* The adapter's keyReset, keyI64 and SEEK_GE: the key's Mem cleared and
       * set, compared with default_rc +1 so the B-tree lands before the run
       * of equal entries, then one step when it landed short. */
      sqlite3VdbeMemSetNull(&key->aMem[0]);
      sqlite3VdbeMemSetInt64(&key->aMem[0], id);
      key->nField = 1;
      key->default_rc = 1;
      key->errCode = 0;
      key->eqSeen = 0;
      res = 0;
      rc = sqlite3BtreeIndexMoveto(like->bt, key, &res);
      int at;
      if (rc != SQLITE_OK) at = moved(like, rc, 0);
      else if (res < 0) at = stepped(like, rc = sqlite3BtreeNext(like->bt, 0));
      else at = moved(like, rc, 1);
      if (rc == SQLITE_DONE) rc = SQLITE_OK;
      while (at && column_i64(like, 0, NO_ALIAS) == id) {
        n += 1;
        rc = sqlite3BtreeNext(like->bt, 0);
        at = stepped(like, rc);
        if (rc == SQLITE_DONE) rc = SQLITE_OK;
      }
      ok = rc == SQLITE_OK;
    }
    *sum = fold(*sum, (uint32_t)n);
    rows += 1;
    rc = sqlite3BtreeNext(ix->bt, 0);
    row = stepped(ix, rc);
    if (rc == SQLITE_DONE) rc = SQLITE_OK;
  }
  return ok && rc == SQLITE_OK ? rows : -1;
}

/* The seeks a walk-seek-random call makes, and the users it draws ids over
 * (twice the table's 50,000, so half the seeks miss). */
#define SEEKS 20
#define USERS 50000

/* main.ts's seekRandom: SEEKS ids from the xorshift state *x sought on users,
 * a hit's rowid and username folded. The rows found, or -1 when a seek or
 * read failed. */
static int seek_random(cursor *user, uint32_t *x, uint32_t *sum) {
  int rows = 0, ok = 1;
  for (int j = 0; j < SEEKS; j++) {
    *x ^= *x << 13;
    *x ^= *x >> 17;
    *x ^= *x << 5;
    int64_t id = (int64_t)(*x % (uint32_t)(2 * USERS)) + 1;
    int res = -1;
    int rc = sqlite3BtreeTableMoveto(user->bt, id, 0, &res);
    if (rc != SQLITE_OK) {
      moved(user, rc, 0);
      ok = 0;
    } else if (moved(user, rc, res == 0)) {
      rows += 1;
      *sum = fold(*sum, (uint32_t)id);
      if (fold_text(sum, user, 1, ROWID_ALIAS) != 0) ok = 0;
    }
  }
  return ok ? rows : -1;
}

int main(int argc, char **argv) {
  int seek = argc == 4 && strcmp(argv[1], "walk-seek-random") == 0;
  if (argc != 4 || (!seek && strcmp(argv[1], "feed-cursor-walk") != 0)) {
    fprintf(stderr, "usage: twin-cursor feed-cursor-walk|walk-seek-random <db> <count>\n");
    return 2;
  }
  int count = atoi(argv[3]);
  sqlite3 *db = NULL;
  if (sqlite3_open_v2(argv[2], &db, SQLITE_OPEN_READWRITE | SQLITE_OPEN_EXRESCODE, NULL) != SQLITE_OK) die(db, argv[2]);
  exec(db, "PRAGMA synchronous=NORMAL");
  /* The adapter's beginRead: BEGIN, then a read of the schema table, which
   * takes the read lock; the twin stops if it did not. */
  exec(db, "BEGIN; SELECT 1 FROM main.sqlite_schema LIMIT 1");
  if (sqlite3_txn_state(db, "main") != SQLITE_TXN_READ) die(db, "read lock");
  Btree *btree = sqlite3DbNameToBtree(db, "main");
  if (btree == NULL) die(db, "main");
  /* The KeyInfos the adapter makes: an index's key columns and its rowid,
   * BINARY and ASC. The posts index is only stepped, never compared, so its
   * DESC columns need no sort flags; the likes index's one key column is ASC. */
  KeyInfo *ixki = sqlite3KeyInfoAlloc(db, 2, 1);
  KeyInfo *likeki = sqlite3KeyInfoAlloc(db, 1, 1);
  if (ixki == NULL || likeki == NULL) die(db, "key info");
  UnpackedRecord *key = sqlite3VdbeAllocUnpackedRecord(likeki);
  if (key == NULL) die(db, "seek key");
  for (int i = 0; i < key->nField; i++) sqlite3VdbeMemInit(&key->aMem[i], db, MEM_Null);
  cursor ix, post, user, like;
  sqlite3_mutex_enter(sqlite3_db_mutex(db));
  sqlite3BtreeEnter(btree);
  /* main.ts's column lists: "created_at DESC,id DESC,rowid" (two key
   * columns), "id,user_id,body,created_at", "id,username,created_at" and
   * "post_id,rowid" (one). */
  cursor_open(db, btree, "posts_created_at_id_idx", ixki, 2, 3, &ix);
  cursor_open(db, btree, "posts", NULL, 4, 4, &post);
  cursor_open(db, btree, "users", NULL, 3, 3, &user);
  cursor_open(db, btree, "likes_post_id_idx", likeki, 1, 2, &like);

  int rows = 0, failed = 0;
  uint32_t sum = 0, x = 2463534242u;
  int64_t t0 = nanos();
  for (int i = 0; i < count; i++) {
    int n = seek ? seek_random(&user, &x, &sum) : walk_feed(&ix, &post, &user, &like, key, &sum);
    if (n < 0)
      failed++;
    else
      rows += n;
  }
  int64_t t1 = nanos();

  cursor *all[] = {&ix, &post, &user, &like};
  for (int i = 0; i < 4; i++) {
    sqlite3BtreeCloseCursor(all[i]->bt);
    sqlite3_free(all[i]->bt);
    sqlite3_free(all[i]->buf);
  }
  sqlite3BtreeLeave(btree);
  sqlite3_mutex_leave(sqlite3_db_mutex(db));
  sqlite3VdbeMemRelease(&key->aMem[0]);
  sqlite3DbFree(db, key);
  sqlite3KeyInfoUnref(ixki);
  sqlite3KeyInfoUnref(likeki);
  if (sqlite3_exec(db, "COMMIT", NULL, NULL, NULL) != SQLITE_OK) failed++;
  if (sqlite3_close(db) != SQLITE_OK) die(db, "close");
  printf("rows %d checksum %u failed %d count %d ns %lld\n", rows, sum, failed, count, (long long)(t1 - t0));
  return 0;
}
