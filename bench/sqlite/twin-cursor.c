/* The C twin of bench/sqlite/main.ts's feed-cursor-walk: the same walk of
 * the feed through SQLite's B-tree cursors, written against the B-tree's own
 * functions instead of through nish/sqlite's cursor adapter
 * (runtime/sqlite/nish-sqlite.c). SQLite's B-tree functions are static in
 * the amalgamation, so this file includes runtime/sqlite/sqlite3.c and is
 * built as one unit with it, as the adapter is. `bench/sqlite/run.mjs`
 * builds it with the flags it builds twin.c with.
 *
 *   twin-cursor feed-cursor-walk <db> <count>
 *
 * It prints `rows R checksum S failed F count N ns T`, the line main.ts
 * prints for the same arguments and the line `feed` prints on both sides: a
 * call is main.ts's walkFeed, the 20 newest posts from the (created_at DESC,
 * id DESC) index's first entry, each post and its author found by rowid, its
 * body, created_at and author's username copied into one reused buffer, and
 * its likes counted by a GE seek of the likes index on its id and a step per
 * like. The read transaction and the four cursors are opened once, before
 * the timed loop, as main.ts opens them.
 *
 * Each move is the B-tree call the adapter makes for it (sqlite3BtreeFirst,
 * sqlite3BtreeNext, sqlite3BtreeTableMoveto, sqlite3BtreeIndexMoveto), and a
 * column is read from the record as the adapter reads it: the payload in
 * place (sqlite3BtreePayloadFetch, or a copy by sqlite3BtreePayload when it
 * overflows its page), the header walked with getVarint32 and
 * sqlite3VdbeSerialTypeLen, an integer decoded as sqlite3VdbeSerialGet
 * decodes it. What it leaves out is the adapter's own work: the handle
 * table, the mutex, the per-call checks and the cached header. Root pages
 * come from sqlite_schema through the public API. The KeyInfos, the seek
 * key's record and its Mem are made by SQLite's functions; the fields set by
 * hand are the ones of the UnpackedRecord a seek passes in, as the adapter's
 * `seek_key` and SQLite's own VDBE set them. Nothing here writes any other
 * field of SQLite's structures. */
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

/* One B-tree cursor and the record of its current entry. */
typedef struct {
  BtCursor *bt;
  const u8 *rec; /* the current entry's record, on its page or in `buf` */
  u32 sz;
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

/* A read cursor on `name`: an index's under `ki`, a table's with none. */
static void cursor_open(sqlite3 *db, Btree *btree, const char *name, KeyInfo *ki, cursor *c) {
  memset(c, 0, sizeof *c);
  c->bt = sqlite3_malloc64(sqlite3BtreeCursorSize());
  if (c->bt == NULL) die(NULL, "cursor");
  sqlite3BtreeCursorZero(c->bt);
  if (sqlite3BtreeCursor(btree, root_of(db, name), 0, ki, c->bt) != SQLITE_OK) die(db, name);
}

/* The current entry's record, in place or copied, as the adapter's
 * `record_of` reads it. */
static int record(cursor *c) {
  c->sz = sqlite3BtreePayloadSize(c->bt);
  if (c->sz > SQLITE_MAX_LENGTH) return SQLITE_CORRUPT;
  u32 amt = 0;
  c->rec = sqlite3BtreePayloadFetch(c->bt, &amt);
  if (amt >= c->sz) return SQLITE_OK;
  if (c->cap < c->sz + SLACK) {
    u8 *buf = sqlite3_realloc64(c->buf, (u64)c->sz + SLACK);
    if (buf == NULL) return SQLITE_NOMEM;
    c->buf = buf;
    c->cap = c->sz + SLACK;
  }
  int rc = sqlite3BtreePayload(c->bt, 0, c->sz, c->buf);
  if (rc != SQLITE_OK) return rc;
  memset(c->buf + c->sz, 0, SLACK);
  c->rec = c->buf;
  return SQLITE_OK;
}

/* Field `n` of the current record: its serial type, and where its bytes
 * start in `c->rec`. 0 when the record holds no such field. */
static int field(cursor *c, int n, u32 *type, u32 *off) {
  if (record(c) != SQLITE_OK || c->sz == 0) return 0;
  const u8 *a = c->rec;
  u32 hdr, idx, d, t;
  idx = getVarint32(a, hdr);
  d = hdr;
  for (int u = 0; idx < hdr && d <= c->sz; u++) {
    idx += getVarint32(&a[idx], t);
    if (u == n) {
      if (d + sqlite3VdbeSerialTypeLen(t) > c->sz) return 0;
      *type = t;
      *off = d;
      return 1;
    }
    d += sqlite3VdbeSerialTypeLen(t);
  }
  return 0;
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

/* Field `n` as an integer; 0 when it is not one. */
static int64_t column_i64(cursor *c, int n) {
  u32 t, off;
  if (!field(c, n, &t, &off) || t > 9 || t == 7) return 0;
  return serial_int(t, c->rec + off);
}

/* An index entry's rowid: its record's last field, read off the record's end
 * when the header's last byte is a one-byte integer type, as the adapter's
 * `nishsqlite_cursor_rowid` reads it. */
static int64_t index_rowid(cursor *c) {
  if (record(c) != SQLITE_OK || c->sz < 3) return 0;
  const u8 *a = c->rec;
  u32 hdr = 0;
  getVarint32NR(a, hdr);
  if (hdr < 3 || hdr > c->sz) return 0;
  u32 t = a[hdr - 1];
  if (t < 1 || t > 9 || t == 7 || c->sz < hdr + sqlite3SmallTypeSizes[t]) return 0;
  return serial_int(t, a + c->sz - sqlite3SmallTypeSizes[t]);
}

static uint8_t buf[1024];

static uint32_t fold(uint32_t sum, uint32_t v) { return sum * 31u + v; }

/* Text field `n` copied into `buf` as the adapter's `columnInto` copies it,
 * its length and every byte folded, as main.ts's `cursorText` folds them.
 * -1 when it is not text. */
static int fold_text(uint32_t *sum, cursor *c, int n) {
  u32 t, off;
  if (!field(c, n, &t, &off) || t < 12 || !(t & 1)) return -1;
  u32 len = (t - 12) / 2;
  if (len > 0 && len <= sizeof buf) memcpy(buf, c->rec + off, len);
  uint32_t s = fold(*sum, len);
  for (u32 k = 0; k < len && k < sizeof buf; k++) s = fold(s, buf[k]);
  *sum = s;
  return 0;
}

/* main.ts's walkFeed: the rows walked, or -1 when a move or read failed. */
static int walk_feed(cursor *ix, cursor *post, cursor *user, cursor *like, UnpackedRecord *key, uint32_t *sum) {
  int rows = 0, empty = 1;
  int rc = sqlite3BtreeFirst(ix->bt, &empty);
  int ok = 1, row = rc == SQLITE_OK && !empty;
  while (ok && row && rows < FEED) {
    int64_t id = index_rowid(ix);
    int res = -1;
    ok = sqlite3BtreeTableMoveto(post->bt, id, 0, &res) == SQLITE_OK && res == 0;
    if (ok) {
      res = -1;
      ok = sqlite3BtreeTableMoveto(user->bt, column_i64(post, 1), 0, &res) == SQLITE_OK && res == 0;
    }
    *sum = fold(*sum, (uint32_t)id);
    ok = ok && fold_text(sum, post, 2) == 0 && fold_text(sum, post, 3) == 0 && fold_text(sum, user, 1) == 0;
    int64_t n = 0;
    if (ok) {
      /* The adapter's SEEK_GE: the key's one value, compared with default_rc
       * +1 so the B-tree lands before the run of equal entries, then one step
       * when it landed short. */
      sqlite3VdbeMemSetInt64(&key->aMem[0], id);
      key->nField = 1;
      key->default_rc = 1;
      key->errCode = 0;
      key->eqSeen = 0;
      res = 0;
      rc = sqlite3BtreeIndexMoveto(like->bt, key, &res);
      int at = rc == SQLITE_OK;
      if (at && res < 0) {
        rc = sqlite3BtreeNext(like->bt, 0);
        at = rc == SQLITE_OK;
        if (rc == SQLITE_DONE) rc = SQLITE_OK;
      }
      while (at && column_i64(like, 0) == id) {
        n += 1;
        rc = sqlite3BtreeNext(like->bt, 0);
        at = rc == SQLITE_OK;
        if (rc == SQLITE_DONE) rc = SQLITE_OK;
      }
      ok = rc == SQLITE_OK;
    }
    *sum = fold(*sum, (uint32_t)n);
    rows += 1;
    rc = sqlite3BtreeNext(ix->bt, 0);
    row = rc == SQLITE_OK;
    if (rc == SQLITE_DONE) rc = SQLITE_OK;
  }
  return ok && rc == SQLITE_OK ? rows : -1;
}

int main(int argc, char **argv) {
  if (argc != 4 || strcmp(argv[1], "feed-cursor-walk") != 0) {
    fprintf(stderr, "usage: twin-cursor feed-cursor-walk <db> <count>\n");
    return 2;
  }
  int count = atoi(argv[3]);
  sqlite3 *db = NULL;
  if (sqlite3_open_v2(argv[2], &db, SQLITE_OPEN_READWRITE | SQLITE_OPEN_EXRESCODE, NULL) != SQLITE_OK) die(db, argv[2]);
  exec(db, "PRAGMA synchronous=NORMAL");
  /* The adapter's beginRead: BEGIN, then a read of the schema table, which
   * takes the read lock. */
  exec(db, "BEGIN; SELECT 1 FROM main.sqlite_schema LIMIT 1");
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
  cursor_open(db, btree, "posts_created_at_id_idx", ixki, &ix);
  cursor_open(db, btree, "posts", NULL, &post);
  cursor_open(db, btree, "users", NULL, &user);
  cursor_open(db, btree, "likes_post_id_idx", likeki, &like);

  int rows = 0, failed = 0;
  uint32_t sum = 0;
  int64_t t0 = nanos();
  for (int i = 0; i < count; i++) {
    int n = walk_feed(&ix, &post, &user, &like, key, &sum);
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
