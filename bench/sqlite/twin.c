/* The C twin of bench/sqlite/main.ts, and the seed that makes the database
 * both read. `bench/sqlite/run.mjs` builds it against the vendored
 * runtime/sqlite/sqlite3.c with the flags scripts/build.sh compiles SQLite
 * with for a `--link` build, so the two sides run the same SQLite.
 *
 *   twin seed <db> <schema.sql>    the challenge's 50,000 users, 500,000 posts
 *                                  and 2,000,000 likes, in WAL mode
 *   twin seed <db> <schema.sql> <seed> <users> <posts> <likes>
 *                                  the same generator from another seed and at
 *                                  other sizes: run.mjs trains a --variant pgo
 *                                  build on such a database, not the timed one
 *   twin notes-seed <db> <shape>   the record walk's notes table, one shape a
 *                                  database: small, kb or overflow rows
 *   twin <workload> <db> <count>   lookup | feed | insert | insert-txn | notes
 *   twin options <db>              SQLite's compile options, one a line, which
 *                                  run.mjs holds twin.rs's against
 *
 * A workload prints `rows R checksum S failed F count N ns T`, the same line
 * main.ts prints for the same arguments; T is the timed loop alone. Each call
 * is what main.ts does through nish/sqlite, written against SQLite's own API:
 * bind, step, every column read (text copied into one reused buffer), reset.
 *
 * The seed is a port of the twelve-dollar server challenge's
 * seed/generate.mjs (https://github.com/arjaythedev/twelve-dollar-server-challenge):
 * its mulberry32 generator and seed 42, its table sizes, its users, posts
 * and bodies, and its ADJECTIVES and NOUNS lists verbatim; WORDS is part of
 * its word list with "sqlite" added, and the likes are this file's own. The
 * workloads' SQL is the challenge's SPEC.md queries; the loops are this
 * file's own. bench/sqlite/LICENSE.md says what is ported in full.
 * Copyright (c) 2026 arjaythedev and the challenge contributors. MIT License;
 * see bench/sqlite/LICENSE.md. */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#include "sqlite3.h"

#define USERS 50000
#define POSTS 500000
#define LIKES 2000000

#define POST_SQL                                                                                   \
  "SELECT p.id, p.body, p.created_at, u.username,"                                                 \
  " (SELECT count(*) FROM likes l WHERE l.post_id = p.id)"                                         \
  " FROM posts p JOIN users u ON u.id = p.user_id"
#define INSERT_SQL "INSERT INTO posts (user_id, body) VALUES (?, ?) RETURNING id, created_at"

static void die(sqlite3 *db, const char *what) {
  fprintf(stderr, "twin: %s: %s\n", what, db ? sqlite3_errmsg(db) : "out of memory");
  exit(2);
}

static void exec(sqlite3 *db, const char *sql) {
  if (sqlite3_exec(db, sql, NULL, NULL, NULL) != SQLITE_OK) die(db, sql);
}

static sqlite3_stmt *prepare(sqlite3 *db, const char *sql) {
  sqlite3_stmt *st = NULL;
  if (sqlite3_prepare_v3(db, sql, -1, SQLITE_PREPARE_PERSISTENT, &st, NULL) != SQLITE_OK) die(db, sql);
  return st;
}

/* ---- The seed ----------------------------------------------------------- */

/* mulberry32, the challenge's generator, seeded with its 42 unless `twin seed`
 * is given another: a value in [0, 1). */
static uint32_t mul_state = 42;
static double rnd(void) {
  uint32_t t = mul_state += 0x6d2b79f5u;
  t = (t ^ (t >> 15)) * (t | 1u);
  t ^= t + (t ^ (t >> 7)) * (t | 61u);
  return (double)(t ^ (t >> 14)) / 4294967296.0;
}
static int pick(int n) { return (int)(rnd() * n); }

/* `ms` since the epoch in the schema's wire format, 2025-01-01T00:00:00.000Z. */
static void iso(int64_t ms, char out[32]) {
  time_t s = (time_t)(ms / 1000);
  struct tm tm;
  gmtime_r(&s, &tm);
  snprintf(out, 32, "%04d-%02d-%02dT%02d:%02d:%02d.%03dZ", tm.tm_year + 1900, tm.tm_mon + 1,
           tm.tm_mday, tm.tm_hour, tm.tm_min, tm.tm_sec, (int)(ms % 1000));
}

static const char *const ADJECTIVES[] = {"quiet", "brave", "clever", "sunny",  "rusty",   "swift", "lazy",
                                         "mellow", "sharp", "wild",  "cosmic", "tiny",    "golden", "silver",
                                         "happy", "grumpy", "curious", "lucky", "salty", "zesty"};
static const char *const NOUNS[] = {"otter",   "falcon",  "badger",  "comet",  "river",  "maple",  "pixel",
                                    "walrus",  "ember",   "glacier", "lantern", "meadow", "nebula", "orchid",
                                    "pebble",  "quartz",  "raven",   "sparrow", "thistle", "willow"};
static const char *const WORDS[] = {
    "the",     "a",        "and",       "but",      "because", "just",     "really",  "maybe",
    "server",  "database", "request",   "latency",  "cache",   "index",    "query",   "benchmark",
    "cpu",     "memory",   "disk",      "network",  "users",   "coffee",   "deploy",  "release",
    "bug",     "feature",  "rewrite",   "refactor", "commit",  "review",   "shipping", "measuring",
    "fast",    "slow",     "cheap",     "simple",   "boring",  "weird",    "honest",  "tired",
    "today",   "tonight",  "again",     "finally",  "never",   "always",   "nginx",   "sqlite"};
#define COUNT(a) ((int)(sizeof(a) / sizeof((a)[0])))

/* One to three sentences of four to fourteen words, at most 500 bytes. */
static int body(char *out) {
  int n = 0;
  int sentences = 1 + pick(3);
  for (int s = 0; s < sentences; s++) {
    int words = 4 + pick(11);
    for (int w = 0; w < words; w++) {
      const char *word = WORDS[pick(COUNT(WORDS))];
      n += snprintf(out + n, (size_t)(600 - n), "%s%s", n > 0 ? " " : "", word);
    }
    out[n++] = ".!?"[pick(3)];
  }
  if (out[0] >= 'a' && out[0] <= 'z') out[0] = (char)(out[0] - 32);
  if (n > 500) n = 500;
  out[n] = 0;
  return n;
}

static int seed(const char *path, const char *schema_path, int users, int posts, int likes) {
  remove(path);
  FILE *f = fopen(schema_path, "rb");
  if (f == NULL) {
    fprintf(stderr, "twin: cannot read %s\n", schema_path);
    return 2;
  }
  static char schema[1 << 16];
  size_t len = fread(schema, 1, sizeof schema - 1, f);
  fclose(f);
  schema[len] = 0;

  sqlite3 *db = NULL;
  if (sqlite3_open_v2(path, &db, SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE, NULL) != SQLITE_OK) die(db, path);
  exec(db, "PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF");
  exec(db, schema);
  exec(db, "BEGIN");
  const int64_t end = 1767225600000; /* 2026-01-01T00:00:00Z */
  const int64_t day = 86400000;
  char ts[32], text[640];

  sqlite3_stmt *u = prepare(db, "INSERT INTO users (id, username, created_at) VALUES (?, ?, ?)");
  for (int i = 1; i <= users; i++) {
    /* Drawn in two statements: C leaves the order of a call's arguments open. */
    const char *adjective = ADJECTIVES[pick(COUNT(ADJECTIVES))];
    const char *noun = NOUNS[pick(COUNT(NOUNS))];
    int n = snprintf(text, sizeof text, "%s_%s_%d", adjective, noun, i);
    iso(end - 730 * day + (int64_t)(rnd() * 365 * day), ts);
    sqlite3_bind_int(u, 1, i);
    sqlite3_bind_text(u, 2, text, n, SQLITE_STATIC);
    sqlite3_bind_text(u, 3, ts, -1, SQLITE_STATIC);
    if (sqlite3_step(u) != SQLITE_DONE) die(db, "users");
    sqlite3_reset(u);
  }
  sqlite3_finalize(u);

  /* Posts spread evenly over 2025 in id order, authorship skewed toward low
   * user ids, as the challenge's generator spreads them. */
  sqlite3_stmt *p = prepare(db, "INSERT INTO posts (id, user_id, body, created_at) VALUES (?, ?, ?, ?)");
  const double step = 365.0 * day / posts;
  for (int i = 0; i < posts; i++) {
    int user = 1 + (int)(users * rnd() * rnd());
    int n = body(text);
    iso(end - 365 * day + (int64_t)(i * step + rnd() * step * 0.9), ts);
    sqlite3_bind_int(p, 1, i + 1);
    sqlite3_bind_int(p, 2, user);
    sqlite3_bind_text(p, 3, text, n, SQLITE_STATIC);
    sqlite3_bind_text(p, 4, ts, -1, SQLITE_STATIC);
    if (sqlite3_step(p) != SQLITE_DONE) die(db, "posts");
    sqlite3_reset(p);
  }
  sqlite3_finalize(p);

  /* Likes on uniformly random posts by uniformly random users, one per pair,
   * until there are `likes` of them: four a post on average. */
  sqlite3_stmt *l = prepare(db, "INSERT OR IGNORE INTO likes (user_id, post_id, created_at) VALUES (?, ?, ?)");
  for (int have = 0; have < likes;) {
    int user = 1 + pick(users);
    int post = 1 + pick(posts);
    iso(end - 365 * day + (int64_t)((post - 1) * step + rnd() * 7 * day), ts);
    sqlite3_bind_int(l, 1, user);
    sqlite3_bind_int(l, 2, post);
    sqlite3_bind_text(l, 3, ts, -1, SQLITE_STATIC);
    if (sqlite3_step(l) != SQLITE_DONE) die(db, "likes");
    have += sqlite3_changes(db);
    sqlite3_reset(l);
  }
  sqlite3_finalize(l);
  exec(db, "COMMIT");
  exec(db, "ANALYZE");
  exec(db, "PRAGMA journal_mode=WAL");
  if (sqlite3_close(db) != SQLITE_OK) die(db, "close");
  printf("seeded %s: %d users, %d posts, %d likes\n", path, users, posts, likes);
  return 0;
}

/* ---- The workloads ------------------------------------------------------ */

static int64_t nanos(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (int64_t)t.tv_sec * 1000000000 + t.tv_nsec;
}

static uint8_t buf[1024];

/* The checksum is a local of main's, passed in and handed back, so it stays
 * in a register as main.ts's stays in a local. */
static uint32_t fold(uint32_t sum, uint32_t v) { return sum * 31u + v; }

/* Column `c` copied into `buf` as nishsqlite_column_into copies it, its
 * length and every byte folded into the checksum. */
static uint32_t fold_text(uint32_t sum, sqlite3_stmt *st, int c) {
  const unsigned char *p = sqlite3_column_text(st, c);
  int n = sqlite3_column_bytes(st, c);
  if (p != NULL && (size_t)n <= sizeof buf) memcpy(buf, p, (size_t)n);
  sum = fold(sum, (uint32_t)n);
  for (int k = 0; k < n && k < (int)sizeof buf; k++) sum = fold(sum, buf[k]);
  return sum;
}

/* One row of POST_SQL: id, body, created_at, username, like count. */
static uint32_t fold_post(uint32_t sum, sqlite3_stmt *st) {
  sum = fold(sum, (uint32_t)sqlite3_column_int64(st, 0));
  sum = fold_text(sum, st, 1);
  sum = fold_text(sum, st, 2);
  sum = fold_text(sum, st, 3);
  return fold(sum, (uint32_t)sqlite3_column_int64(st, 4));
}

/* The 64 bodies the inserts cycle through, body k at k * 256, built as
 * main.ts builds them. */
static uint8_t bodies[64 * 256];
static int body_len(int k) { return 40 + (k * 37) % 200; }
static void make_bodies(void) {
  for (int k = 0; k < 64; k++)
    for (int j = 0; j < body_len(k); j++) bodies[k * 256 + j] = j % 6 == 5 ? ' ' : (uint8_t)('a' + (j * 7 + k) % 26);
}

/* ---- The notes: one table at three row sizes ---------------------------- */

/* The record walk (`notes`) reads a table of its own, not the challenge's:
 * posts.body is at most 500 bytes, and the walk needs rows of several KB and
 * rows that spill onto overflow pages. Each shape is its own database, made
 * by `twin notes-seed <db> <shape>` with the default 4096-byte page, on which
 * a table row keeps up to 4061 bytes of its record on the page. */
#define NOTES_SQL                                                                                  \
  "CREATE TABLE notes (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, score REAL NOT NULL,"      \
  " title TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL)"
/* A walk reads NOTES_RUN consecutive rows from a random id. */
#define NOTES_RUN 20

struct shape {
  const char *name;
  int rows, body_min, body_max;
};
/* small: posts' sizes; kb: 2,000 to 3,500 bytes, every record on its page;
 * overflow: 6,000 to 24,000 bytes, every record on one to six overflow pages. */
static const struct shape SHAPES[] = {
    {"small", 100000, 40, 400}, {"kb", 20000, 2000, 3500}, {"overflow", 5000, 6000, 24000}};

static int notes_seed(const char *path, const char *name) {
  const struct shape *sh = NULL;
  for (int k = 0; k < COUNT(SHAPES); k++)
    if (strcmp(SHAPES[k].name, name) == 0) sh = &SHAPES[k];
  if (sh == NULL) {
    fprintf(stderr, "twin notes-seed: no shape %s (small, kb or overflow)\n", name);
    return 2;
  }
  /* Each shape keeps every record on its page or spills every one: a record
   * is its body plus at most NOTE_REST bytes, and a page keeps up to
   * NOTE_LOCAL of it. A change to SHAPES that puts a shape across the line
   * stops here. */
  enum { NOTE_LOCAL = 4061, NOTE_REST = 128 };
  if (!(sh->body_max + NOTE_REST <= NOTE_LOCAL || sh->body_min > NOTE_LOCAL)) {
    fprintf(stderr, "twin notes-seed: shape %s straddles the %d-byte local maximum\n", name, NOTE_LOCAL);
    return 2;
  }
  remove(path);
  sqlite3 *db = NULL;
  if (sqlite3_open_v2(path, &db, SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE, NULL) != SQLITE_OK) die(db, path);
  exec(db, "PRAGMA page_size=4096; PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF");
  exec(db, NOTES_SQL);
  exec(db, "BEGIN");
  const int64_t start = 1735689600000; /* 2025-01-01T00:00:00Z */
  static char text[24064];
  char title[64], ts[32];
  sqlite3_stmt *st =
      prepare(db, "INSERT INTO notes (id, user_id, score, title, body, created_at) VALUES (?, ?, ?, ?, ?, ?)");
  for (int i = 1; i <= sh->rows; i++) {
    int user = 1 + pick(USERS);
    /* A quarter past a whole number, so the REAL is stored as a float. */
    double score = pick(100000) + 0.25;
    const char *adjective = ADJECTIVES[pick(COUNT(ADJECTIVES))];
    const char *noun = NOUNS[pick(COUNT(NOUNS))];
    int tn = snprintf(title, sizeof title, "%s %s %d", adjective, noun, i);
    int want = sh->body_min + pick(sh->body_max - sh->body_min + 1), n = 0;
    while (n < want) {
      const char *word = WORDS[pick(COUNT(WORDS))];
      n += snprintf(text + n, sizeof text - (size_t)n, "%s%s", n > 0 ? " " : "", word);
    }
    iso(start + (int64_t)i * 6113, ts);
    sqlite3_bind_int(st, 1, i);
    sqlite3_bind_int(st, 2, user);
    sqlite3_bind_double(st, 3, score);
    sqlite3_bind_text(st, 4, title, tn, SQLITE_STATIC);
    sqlite3_bind_text(st, 5, text, want, SQLITE_STATIC);
    sqlite3_bind_text(st, 6, ts, -1, SQLITE_STATIC);
    if (sqlite3_step(st) != SQLITE_DONE) die(db, "notes");
    sqlite3_reset(st);
  }
  sqlite3_finalize(st);
  exec(db, "COMMIT");
  if (sqlite3_close(db) != SQLITE_OK) die(db, "close");
  printf("seeded %s: %d notes of %d to %d bytes\n", path, sh->rows, sh->body_min, sh->body_max);
  return 0;
}

/* `n` bytes at `p` folded with their length first, as main.ts's Fold.span
 * folds them. */
static uint32_t fold_span(uint32_t sum, const unsigned char *p, int n) {
  sum = fold(sum, (uint32_t)n);
  for (int k = 0; k < n; k++) sum = fold(sum, p[k]);
  return sum;
}

/* One note as the record walk folds it: id, user_id, the score's bits high
 * word first, title, created_at, then body's length, its first 16 bytes and
 * its last 16.
 * Text is folded where SQLite answers it, with no copy: what a C reader of
 * the API does. */
static uint32_t fold_note(uint32_t sum, sqlite3_stmt *st) {
  sum = fold(sum, (uint32_t)sqlite3_column_int64(st, 0));
  sum = fold(sum, (uint32_t)sqlite3_column_int64(st, 1));
  double score = sqlite3_column_double(st, 2);
  uint64_t bits;
  memcpy(&bits, &score, sizeof bits);
  sum = fold(sum, (uint32_t)(bits >> 32));
  sum = fold(sum, (uint32_t)bits);
  sum = fold_span(sum, sqlite3_column_text(st, 3), sqlite3_column_bytes(st, 3));
  sum = fold_span(sum, sqlite3_column_text(st, 5), sqlite3_column_bytes(st, 5));
  const unsigned char *body = sqlite3_column_text(st, 4);
  int n = sqlite3_column_bytes(st, 4);
  sum = fold(sum, (uint32_t)n);
  sum = fold_span(sum, body, n < 16 ? n : 16);
  /* The last 16 bytes too, which an overflow record keeps on its last page. */
  return fold_span(sum, n < 16 ? body : body + n - 16, n < 16 ? n : 16);
}

static int options(const char *path) {
  sqlite3 *db = NULL;
  if (sqlite3_open_v2(path, &db, SQLITE_OPEN_READONLY, NULL) != SQLITE_OK) die(db, path);
  sqlite3_stmt *st = prepare(db, "PRAGMA compile_options");
  while (sqlite3_step(st) == SQLITE_ROW) printf("%s\n", (const char *)sqlite3_column_text(st, 0));
  sqlite3_finalize(st);
  if (sqlite3_close(db) != SQLITE_OK) die(db, "close");
  return 0;
}

/* A decimal argument of `twin seed` in [0, max], or exits with a message. */
static int64_t seed_arg(const char *s, int64_t max) {
  char *end = NULL;
  unsigned long long v = strtoull(s, &end, 10);
  if (s[0] < '0' || s[0] > '9' || *end != '\0' || v > (unsigned long long)max) {
    fprintf(stderr, "twin seed: %s is not a number from 0 to %lld\n", s, (long long)max);
    exit(2);
  }
  return (int64_t)v;
}

int main(int argc, char **argv) {
  if (argc == 4 && strcmp(argv[1], "seed") == 0) return seed(argv[2], argv[3], USERS, POSTS, LIKES);
  if (argc == 8 && strcmp(argv[1], "seed") == 0) {
    uint32_t state = (uint32_t)seed_arg(argv[4], UINT32_MAX);
    int users = (int)seed_arg(argv[5], INT32_MAX), posts = (int)seed_arg(argv[6], INT32_MAX),
        likes = (int)seed_arg(argv[7], INT32_MAX);
    /* At most half of the user-post pairs, so the draw of distinct pairs ends soon. */
    if (users < 1 || posts < 1 || likes < 0 || (int64_t)likes > (int64_t)users * posts / 2) {
      fprintf(stderr, "twin seed: sizes out of range\n");
      return 2;
    }
    mul_state = state;
    return seed(argv[2], argv[3], users, posts, likes);
  }
  if (argc == 3 && strcmp(argv[1], "options") == 0) return options(argv[2]);
  if (argc == 4 && strcmp(argv[1], "notes-seed") == 0) return notes_seed(argv[2], argv[3]);
  if (argc != 4) {
    fprintf(stderr, "usage: twin seed <db> <schema.sql> [<seed> <users> <posts> <likes>] | twin notes-seed <db> <small|kb|overflow> | twin options <db> | twin <lookup|feed|insert|insert-txn|notes|notesview> <db> <count>\n");
    return 2;
  }
  const char *mode = argv[1];
  int count = atoi(argv[3]);
  sqlite3 *db = NULL;
  if (sqlite3_open_v2(argv[2], &db, SQLITE_OPEN_READWRITE | SQLITE_OPEN_EXRESCODE, NULL) != SQLITE_OK) die(db, argv[2]);
  exec(db, "PRAGMA synchronous=NORMAL");
  int rows = 0, failed = 0;
  uint32_t sum = 0;
  int64_t t0 = 0, t1 = 0;

  if (strcmp(mode, "lookup") == 0) {
    sqlite3_stmt *st = prepare(db, POST_SQL " WHERE p.id = ?");
    uint32_t x = 2463534242u;
    t0 = nanos();
    for (int i = 0; i < count; i++) {
      x ^= x << 13;
      x ^= x >> 17;
      x ^= x << 5;
      if (sqlite3_bind_int64(st, 1, (int64_t)(x % POSTS) + 1) != SQLITE_OK) failed++;
      if (sqlite3_step(st) == SQLITE_ROW) {
        rows++;
        sum = fold_post(sum, st);
      } else {
        failed++;
      }
      sqlite3_reset(st);
    }
    t1 = nanos();
    sqlite3_finalize(st);
  } else if (strcmp(mode, "feed") == 0) {
    sqlite3_stmt *st = prepare(db, POST_SQL " ORDER BY p.created_at DESC, p.id DESC LIMIT 20");
    t0 = nanos();
    for (int i = 0; i < count; i++) {
      int rc;
      while ((rc = sqlite3_step(st)) == SQLITE_ROW) {
        rows++;
        sum = fold_post(sum, st);
      }
      if (rc != SQLITE_DONE) failed++;
      sqlite3_reset(st);
    }
    t1 = nanos();
    sqlite3_finalize(st);
  } else if (strcmp(mode, "insert") == 0 || strcmp(mode, "insert-txn") == 0) {
    int txn = mode[6] == '-';
    make_bodies();
    /* The rows a run adds go again before and after it, untimed, so every
     * run starts from the seed and RETURNING answers the same ids. */
    exec(db, "DELETE FROM posts WHERE id > 500000");
    sqlite3_stmt *st = prepare(db, INSERT_SQL);
    t0 = nanos();
    if (txn) exec(db, "BEGIN");
    for (int i = 0; i < count; i++) {
      int k = i % 64;
      if (sqlite3_bind_int64(st, 1, 1 + i % USERS) != SQLITE_OK) failed++;
      if (sqlite3_bind_text(st, 2, (const char *)bodies + k * 256, body_len(k), SQLITE_TRANSIENT) != SQLITE_OK)
        failed++;
      if (sqlite3_step(st) == SQLITE_ROW) {
        rows++;
        sum = fold(sum, (uint32_t)sqlite3_column_int64(st, 0));
        /* created_at is the clock's: its length is folded, not its bytes. */
        const unsigned char *p = sqlite3_column_text(st, 1);
        int n = sqlite3_column_bytes(st, 1);
        if (p != NULL && (size_t)n <= sizeof buf) memcpy(buf, p, (size_t)n);
        sum = fold(sum, (uint32_t)n);
      } else {
        failed++;
      }
      sqlite3_reset(st);
    }
    if (txn) exec(db, "COMMIT");
    t1 = nanos();
    sqlite3_finalize(st);
    exec(db, "DELETE FROM posts WHERE id > 500000");
    exec(db, "PRAGMA wal_checkpoint(TRUNCATE)");
  } else if (strcmp(mode, "notes") == 0 || strcmp(mode, "notesview") == 0) {
    /* notesview: main.ts reads each row in place with Cursor.withRecord; C has
       one read path, so it runs notes. */
    /* Untimed: the table's last id, which bounds the walks' starts. */
    sqlite3_stmt *last = prepare(db, "SELECT max(id) FROM notes");
    int rows_in = sqlite3_step(last) == SQLITE_ROW ? sqlite3_column_int(last, 0) : 0;
    sqlite3_finalize(last);
    if (rows_in < NOTES_RUN) die(db, "notes: too few rows");
    sqlite3_stmt *st = prepare(db, "SELECT id, user_id, score, title, body, created_at FROM notes"
                                   " WHERE id >= ? ORDER BY id LIMIT 20");
    uint32_t x = 2463534242u;
    /* One read transaction across the timed loop, untimed, as main.ts's
     * beginRead: without it each call would take and drop the file's lock and
     * check for a hot journal, which the Nish side does not. */
    exec(db, "BEGIN; SELECT 1 FROM notes LIMIT 1");
    t0 = nanos();
    for (int i = 0; i < count; i++) {
      x ^= x << 13;
      x ^= x >> 17;
      x ^= x << 5;
      if (sqlite3_bind_int64(st, 1, (int64_t)(x % (uint32_t)(rows_in - NOTES_RUN + 1)) + 1) != SQLITE_OK) failed++;
      int rc;
      while ((rc = sqlite3_step(st)) == SQLITE_ROW) {
        rows++;
        sum = fold_note(sum, st);
      }
      if (rc != SQLITE_DONE) failed++;
      sqlite3_reset(st);
    }
    t1 = nanos();
    sqlite3_finalize(st);
    exec(db, "COMMIT");
  } else {
    fprintf(stderr, "twin: unknown workload %s\n", mode);
    return 2;
  }
  if (sqlite3_close(db) != SQLITE_OK) die(db, "close");
  printf("rows %d checksum %u failed %d count %d ns %lld\n", rows, sum, failed, count, (long long)(t1 - t0));
  return 0;
}
