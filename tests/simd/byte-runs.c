/* The agreement test for runtime/runtime-bytes.c's byte-class runs (WP38 S6a):
 * `nish_bytes_skip_blank`, `nish_bytes_skip_digits`, `nish_bytes_skip_json_text`
 * and `nish_bytes_skip_json_plain`. Every path the file has for this machine --
 * scalar, base and, when the CPU has it, AVX2 for the first three classes; the
 * plain class has a scalar and a base path only -- answers every class boundary
 * at every block offset, every UTF-8 lead cut short at every byte by `to`, every
 * well-formed and malformed UTF-8 form at every block offset of text that is
 * multi-byte UTF-8 around it (where the x86 paths check a block's UTF-8 whole),
 * and seeded, fuzzed corpora exactly as a plain reference loop does, and the
 * resolver picks the path `NISH_SIMD` and the CPU say it should.
 *
 * It holds `nish_json_put_string`'s walks to the same standard (JSON feed
 * S2): the entry under each pin and each walk called directly -- the
 * two-pass one, the tiny, short, base and AVX2 ones and the AVX2 one's
 * general walk -- write every length up
 * to 96 bytes plain and with each escape class at every position, the long
 * lengths plain and with spread escapes, dense escapes and fuzzed strings
 * exactly as a plain reference writer does, and answer -1 for a destination
 * one byte short and for one shorter still, with the destination's end at an
 * unmapped page so a store past it faults.
 *
 * The reference is written apart from the kernel: it decodes a sequence's code
 * point and rejects an overlong form, a surrogate and anything past U+10FFFF
 * by value, where the kernel narrows the second byte's range (RFC 3629 §4).
 * The two agreeing is the evidence that the table is the definition.
 *
 * Built and run the way tests/simd/index-of-any.c is: the runtime file is
 * included, natively, for wasm32-wasi with and without `-msimd128`, and as a
 * static AArch64 binary when the host can run one.
 *
 *   byte-runs [seed]   prints one summary line and exits 0, or names the first
 *                      case a path got wrong and exits 1
 */
#define _DEFAULT_SOURCE /* setenv and MAP_ANONYMOUS under -std=c11 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "../../runtime/runtime-bytes.c"

#if !defined(__wasi__)
#include <sys/mman.h>
#include <unistd.h>
#endif

static uint64_t rng_state;

/* xorshift64*, as index-of-any.c: a failure printed with its seed reruns. */
static uint64_t rnd(void) {
  rng_state ^= rng_state >> 12;
  rng_state ^= rng_state << 25;
  rng_state ^= rng_state >> 27;
  return rng_state * 2685821657736338717ull;
}

#define NCLASSES 4
static const char *class_name[NCLASSES] = {"blank", "digits", "json-text", "json-plain"};

/* The length of the well-formed sequence at `p[i]` that ends by `to`, or 0,
   from the code point it decodes to. */
static int64_t ref_utf8(const uint8_t *p, int64_t i, int64_t to) {
  uint8_t lead = p[i];
  int64_t n;
  uint32_t cp, least;
  if (lead >= 0xc0 && lead < 0xe0) {
    n = 2, cp = lead & 0x1f, least = 0x80;
  } else if (lead >= 0xe0 && lead < 0xf0) {
    n = 3, cp = lead & 0x0f, least = 0x800;
  } else if (lead >= 0xf0 && lead < 0xf8) {
    n = 4, cp = lead & 0x07, least = 0x10000;
  } else {
    return 0;
  }
  if (to - i < n) return 0;
  for (int64_t k = 1; k < n; k++) {
    if ((p[i + k] & 0xc0) != 0x80) return 0;
    cp = (cp << 6) | (p[i + k] & 0x3f);
  }
  if (cp < least || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return 0;
  return n;
}

static int64_t reference(int cls, const uint8_t *p, int64_t from, int64_t to) {
  int64_t i = from;
  while (i < to) {
    uint8_t b = p[i];
    int in = cls == NISH_RUN_BLANK   ? (b == ' ' || b == '\t' || b == '\n' || b == '\r')
             : cls == NISH_RUN_DIGIT ? (b >= '0' && b <= '9')
             : cls == NISH_RUN_PLAIN ? (b >= 0x20 && b != '"' && b != '\\')
                                     : (b >= 0x20 && b <= 0x7f && b != '"' && b != '\\');
    if (in) {
      i++;
      continue;
    }
    if (cls == NISH_RUN_TEXT && b >= 0x80) {
      int64_t n = ref_utf8(p, i, to);
      if (n == 0) return i;
      i += n;
      continue;
    }
    return i;
  }
  return to;
}

/* The bytes are placed so that `p + to` is the first byte of an unmapped
   page: a path that loads a vector past `to` faults here rather than reading
   what follows and passing. WASI has no mmap, so there it is a plain buffer. */
#define RUN_MAX 320
#if !defined(__wasi__)
static uint8_t *page_end;
#endif

static const uint8_t *place(const uint8_t *bytes, int64_t to) {
#if !defined(__wasi__)
  uint8_t *p = page_end - to;
#else
  static _Alignas(64) uint8_t buf[RUN_MAX];
  uint8_t *p = buf;
#endif
  memcpy(p, bytes, (size_t)to);
  return p;
}

typedef struct {
  const char *name;
  nish_run_path fn, plain; /* the class path, and the plain kernel's beside it */
} path_t;

static path_t paths[3];
static int npaths;
static long cases;

/* Every path against the reference on `bytes[from, to)`. */
static int check(int cls, const uint8_t *bytes, int64_t from, int64_t to, uint64_t seed) {
  const uint8_t *p = place(bytes, to);
  int64_t want = reference(cls, p, from, to);
  for (int k = 0; k < npaths; k++) {
    int64_t got = (cls == NISH_RUN_PLAIN ? paths[k].plain : paths[k].fn)(cls, p, from, to);
    if (got != want) {
      printf("FAIL seed %llu: %s path %s answered %lld, the reference %lld (from %lld, to %lld)\n  bytes:",
             (unsigned long long)seed, class_name[cls], paths[k].name, (long long)got, (long long)want,
             (long long)from, (long long)to);
      for (int64_t j = from; j < to && j < from + 48; j++) printf(" %02x", p[j]);
      printf("\n");
      return 0;
    }
  }
  cases++;
  return 1;
}

/* A byte inside the class, varied so a path cannot pass on one value. */
static uint8_t member(int cls, uint64_t j) {
  if (cls == NISH_RUN_BLANK) return (const uint8_t[]){' ', '\t', '\n', '\r'}[j % 4];
  if (cls == NISH_RUN_DIGIT) return (uint8_t)('0' + j % 10);
  uint8_t b = (uint8_t)(0x20 + j % (cls == NISH_RUN_PLAIN ? 224 : 96));
  return b == '"' || b == '\\' ? 'a' : b;
}

/* The bytes on either side of each class's edges, every one a stop for it. */
static const uint8_t blank_stops[] = {0x00, 0x08, 0x0b, 0x0c, 0x0e, 0x1f, 0x21, 0x2c, 0x80, 0xa0, 0xff};
static const uint8_t digit_stops[] = {0x00, 0x2e, 0x2f, 0x3a, 0x45, 0x65, 0xb0, 0xb9, 0xff};
static const uint8_t text_stops[] = {0x00, 0x09, 0x1f, '"', '\\', 0x80, 0xbf, 0xc0, 0xc1, 0xf5, 0xff};
static const uint8_t plain_stops[] = {0x00, 0x09, 0x0a, 0x1f, '"', '\\'};

/* The plain class's edges, inside it and out: each is planted at every offset
   of a run of the class on its own, so a path that misplaces one of them --
   a signed compare at 0x7f/0x80, a lost 0x5c beside 0x5b and 0x5d -- answers
   wrong at some offset of some block. */
static const uint8_t plain_edges[] = {0x1f, 0x20, 0x21, 0x22, 0x5b, 0x5c, 0x5d, 0x7f, 0x80, 0xff};

/* Byte sequences for the text class: well formed at every length and at each
   narrowed edge, and malformed just past it. */
static const struct {
  uint8_t len, bytes[4];
} sequences[] = {
    {2, {0xc2, 0x80}}, {2, {0xdf, 0xbf}}, {2, {0xc3, 0xa9}}, {2, {0xc2, 0x7f}}, {2, {0xc2, 0xc0}},
    {3, {0xe0, 0xa0, 0x80}}, {3, {0xe0, 0x9f, 0xbf}}, {3, {0xed, 0x9f, 0xbf}}, {3, {0xed, 0xa0, 0x80}},
    {3, {0xef, 0xbf, 0xbf}}, {3, {0xe2, 0x82, 0xac}}, {3, {0xe4, 0xb8, 0x7f}},
    {4, {0xf0, 0x90, 0x80, 0x80}}, {4, {0xf0, 0x8f, 0xbf, 0xbf}}, {4, {0xf4, 0x8f, 0xbf, 0xbf}},
    {4, {0xf4, 0x90, 0x80, 0x80}}, {4, {0xf1, 0x80, 0x80, 0xc0}}, {4, {0xf3, 0xbf, 0xbf, 0xbf}},
};

/* The forms the x86 paths' block check meets in text that is UTF-8 all the
   way through, where no ASCII stop stands between one sequence and the next:
   each class of sequence well formed and at its edges, and each way one breaks
   -- overlong (C0, C1, E0 below A0, F0 below 90), a surrogate (ED above 9F),
   past U+10FFFF (F4 above 8F, F5 and up), cut short by a byte that cannot
   continue it (ASCII, `"`, a lead), a stray or extra continuation. */
static const struct {
  uint8_t len, bytes[5];
} dense_forms[] = {
    {1, {0x61}}, {2, {0xc2, 0x80}}, {2, {0xdf, 0xbf}}, {3, {0xe0, 0xa0, 0x80}}, {3, {0xed, 0x9f, 0xbf}},
    {3, {0xee, 0x80, 0x80}}, {3, {0xef, 0xbf, 0xbf}}, {4, {0xf0, 0x90, 0x80, 0x80}}, {4, {0xf4, 0x8f, 0xbf, 0xbf}},
    {4, {0xf3, 0xbf, 0xbf, 0xbf}},
    {2, {0xc0, 0x80}}, {2, {0xc1, 0xbf}}, {3, {0xe0, 0x9f, 0xbf}}, {3, {0xe0, 0x80, 0x80}},
    {4, {0xf0, 0x8f, 0xbf, 0xbf}}, {4, {0xf0, 0x80, 0x80, 0x80}},
    {3, {0xed, 0xa0, 0x80}}, {3, {0xed, 0xbf, 0xbf}},
    {4, {0xf4, 0x90, 0x80, 0x80}}, {4, {0xf5, 0x80, 0x80, 0x80}}, {4, {0xf7, 0xbf, 0xbf, 0xbf}}, {1, {0xff}},
    {2, {0xc3, 0x61}}, {3, {0xe4, 0xb8, 0x61}}, {4, {0xf0, 0x9f, 0x98, 0x61}}, {2, {0xe4, 0x22}},
    {3, {0xf0, 0x9f, 0x22}}, {3, {0xe4, 0xb8, 0xc3}}, {4, {0xf0, 0x9f, 0x98, 0xf0}}, {2, {0xc3, 0xe4}},
    {1, {0x80}}, {1, {0xbf}}, {3, {0xc3, 0xa9, 0xa9}}, {5, {0xe2, 0x82, 0xac, 0x80, 0x80}},
};

/* Well-formed sequences to build dense text from, one of each length and of
   each lead byte that narrows its second byte. */
static const struct {
  uint8_t len, bytes[4];
} dense_fill[] = {
    {2, {0xc3, 0xa9}}, {3, {0xe4, 0xb8, 0xad}}, {4, {0xf0, 0x9f, 0x98, 0x80}}, {3, {0xe2, 0x82, 0xac}},
    {3, {0xe0, 0xa4, 0x85}}, {3, {0xed, 0x95, 0x9c}}, {4, {0xf4, 0x80, 0x80, 0x80}}, {2, {0xd0, 0xb6}},
};

/* Dense text from `j` to exactly `end`: whole sequences drawn from `rnd`,
   the last chosen to fit, so no sequence is cut by `end`. */
static int64_t dense(uint8_t *bytes, int64_t j, int64_t end) {
  static const uint8_t fit[4][3] = {{0}, {0x61}, {0xc3, 0xa9}, {0xe4, 0xb8, 0xad}};
  while (end - j >= 4) {
    size_t f = (size_t)(rnd() % (sizeof dense_fill / sizeof dense_fill[0]));
    memcpy(bytes + j, dense_fill[f].bytes, dense_fill[f].len);
    j += dense_fill[f].len;
  }
  memcpy(bytes + j, fit[end - j], (size_t)(end - j));
  return end;
}

/* The JSON writer: a reference written apart from the runtime's, and the
   walks of `nish_json_put_string` beside it. */

/* `s[from, to)` as a JSON string into `out`: the length written. */
static int64_t json_reference(uint8_t *out, const uint8_t *s, int64_t from, int64_t to) {
  static const char hex[] = "0123456789abcdef";
  int64_t o = 0;
  out[o++] = '"';
  for (int64_t i = from; i < to; i++) {
    uint8_t c = s[i];
    const char *short_form = c == '"'    ? "\\\""
                             : c == '\\' ? "\\\\"
                             : c == '\n' ? "\\n"
                             : c == '\t' ? "\\t"
                             : c == '\r' ? "\\r"
                             : c == '\b' ? "\\b"
                             : c == '\f' ? "\\f"
                                         : NULL;
    if (short_form != NULL) {
      out[o++] = (uint8_t)short_form[0];
      out[o++] = (uint8_t)short_form[1];
    } else if (c < 0x20) {
      out[o++] = '\\';
      out[o++] = 'u';
      out[o++] = '0';
      out[o++] = '0';
      out[o++] = (uint8_t)hex[c >> 4];
      out[o++] = (uint8_t)hex[c & 15];
    } else {
      out[o++] = c;
    }
  }
  out[o++] = '"';
  return o;
}

/* One of the writer's walks, called as the entry calls it: the opening quote
   written, `o` past it. `min` and `max` bound the lengths it is called for. */
typedef int32_t (*json_walk)(uint8_t *buf, int64_t o, int64_t cap, const uint8_t *s, int64_t i, int64_t to);
typedef struct {
  const char *name;
  json_walk fn;   /* NULL: the entry itself */
  json_walk long_walk; /* for the entry, the walk it finds stored for a long string */
  int64_t min, max;
} json_path_t;

static int32_t json_two_pass(uint8_t *buf, int64_t o, int64_t cap, const uint8_t *s, int64_t i, int64_t to) {
  return nish_json_put_rest(buf, o, (int32_t)cap, s, i, to);
}

#define JSON_MAX 8200
#define JSON_OUT (JSON_MAX * 6 + 8)
static json_path_t json_paths[10];
static int njson_paths;
static long json_cases;
static uint8_t *json_src_end, *json_dst_end;
static uint8_t json_want[JSON_OUT];

/* The destination of `cap` bytes, ending where a store past it faults, or,
   on WASI, where a canary after it says whether one was made. */
static uint8_t *json_dst(int64_t cap) {
#if !defined(__wasi__)
  return json_dst_end - cap;
#else
  memset(json_dst_end, 0xa5, 64);
  return json_dst_end - cap;
#endif
}

static int json_overran(void) {
#if defined(__wasi__)
  for (int k = 0; k < 64; k++)
    if (json_dst_end[k] != 0xa5) return 1;
#endif
  return 0;
}

static int32_t json_call(const json_path_t *w, uint8_t *buf, int64_t cap, int64_t at, const uint8_t *s, int64_t from, int64_t to) {
  if (w->fn == NULL) {
#if defined(NISH_SIMD_SSE2)
    __atomic_store_n(&nish_json_long, w->long_walk, __ATOMIC_RELAXED);
#endif
    return nish_json_put_string(buf, (int32_t)cap, (int32_t)at, s, from, to);
  }
  if (at < 0 || at >= cap) return -1;
  buf[at] = '"';
  return w->fn(buf, at + 1, cap, s, from, to);
}

static int json_fail(const json_path_t *w, const char *what, const uint8_t *s, int64_t from, int64_t to, int64_t cap,
                     int32_t got, int64_t want, uint64_t seed) {
  printf("FAIL seed %llu: json writer %s %s: answered %d, want %lld (from %lld, to %lld, len %lld)\n  bytes:",
         (unsigned long long)seed, w->name, what, got, (long long)want, (long long)from, (long long)to, (long long)cap);
  for (int64_t j = from; j < to && j < from + 48; j++) printf(" %02x", s[j]);
  printf("\n");
  return 0;
}

/* Every walk against the reference on `bytes[from, to)`, written from `at`:
   with room to the byte, one byte short, and `short_by` bytes short. The
   destination is placed afresh for each, so its end is the end of the room. */
static int json_check(const uint8_t *bytes, int64_t from, int64_t to, int64_t at, int64_t short_by, uint64_t seed) {
  uint8_t *s = json_src_end - to;
  memcpy(s, bytes, (size_t)to);
  int64_t need = at + json_reference(json_want + at, s, from, to);
  for (int k = 0; k < njson_paths; k++) {
    const json_path_t *w = &json_paths[k];
    if (to - from < w->min || to - from > w->max) continue;
    uint8_t *buf = json_dst(need);
    int32_t got = json_call(w, buf, need, at, s, from, to);
    if (got != need || memcmp(buf + at, json_want + at, (size_t)(need - at)) != 0 || json_overran())
      return json_fail(w, got != need ? "with room" : "with room, its bytes", s, from, to, need, got, need, seed);
    for (int64_t cut = 1; cut <= short_by && cut <= need; cut = cut == 1 && short_by > 1 ? short_by : cut + 1) {
      int64_t cap = need - cut;
      buf = json_dst(cap);
      got = json_call(w, buf, cap, at, s, from, to);
      if (got != -1 || json_overran()) return json_fail(w, "short of room", s, from, to, cap, got, -1, seed);
    }
  }
  json_cases++;
  return 1;
}

/* The bytes a string is made of when nothing is planted: plain, varied, a
   high byte now and then. */
static uint8_t json_plain(uint64_t j) {
  if (j % 11 == 10) return (uint8_t)(0x80 + j % 0x7f);
  uint8_t c = (uint8_t)(0x20 + (j * 7 + 1) % 0x5f);
  return c == '"' || c == '\\' ? (uint8_t)'q' : c;
}

static int json_writer(uint64_t seed) {
  static uint8_t bytes[JSON_MAX];
#if !defined(__wasi__)
  size_t page = (size_t)sysconf(_SC_PAGESIZE);
  size_t src_len = (JSON_MAX + page - 1) / page * page, dst_len = (JSON_OUT + page - 1) / page * page;
  uint8_t *map = mmap(NULL, src_len + dst_len + 2 * page, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  if (map == MAP_FAILED || mprotect(map + src_len, page, PROT_NONE) != 0 ||
      mprotect(map + src_len + page + dst_len, page, PROT_NONE) != 0) {
    perror("byte-runs: mmap");
    return 0;
  }
  json_src_end = map + src_len;
  json_dst_end = map + src_len + page + dst_len;
#else
  static uint8_t src[JSON_MAX], dst[JSON_OUT + 64];
  json_src_end = src + JSON_MAX;
  json_dst_end = dst + JSON_OUT;
#endif

  /* The kinds of byte planted: each escape, and the plain bytes beside them. */
  uint8_t kinds[0x20 + 6];
  int nkinds = 0;
  for (int c = 0; c < 0x20; c++) kinds[nkinds++] = (uint8_t)c;
  kinds[nkinds++] = '"';
  kinds[nkinds++] = '\\';
  kinds[nkinds++] = 0x7f;
  kinds[nkinds++] = 0x80;
  kinds[nkinds++] = 0xff;
  kinds[nkinds++] = 0x21;

  /* Every length to 96 bytes, plain and with each kind at every position;
     from a later start and written from an offset, with a quote, a control
     byte and a high byte at every position. */
  static const uint8_t few[] = {'"', 0x01, 0x80};
  for (int64_t n = 0; n <= 96; n++) {
    for (int64_t from = 0; from < 3; from++) {
      int64_t at = (n + from) & 1;
      for (int64_t j = 0; j < from + n; j++) bytes[j] = json_plain((uint64_t)j);
      if (!json_check(bytes, from, from + n, at, 3, seed)) return 0;
      for (int64_t p = 0; p < n; p++) {
        for (int e = 0; e < (from == 0 ? nkinds : (int)sizeof few); e++) {
          for (int64_t j = 0; j < from + n; j++) bytes[j] = json_plain((uint64_t)j);
          bytes[from + p] = from == 0 ? kinds[e] : few[e];
          if (!json_check(bytes, from, from + n, at, 1 + (p + e) % 7, seed)) return 0;
        }
      }
    }
  }

  /* The long lengths: plain, and with escapes spread at every gap from 1 to
     70 bytes, each kind in turn. */
  static const int64_t longs[] = {97, 127, 128, 129, 200, 255, 256, 1024, 1025, 4096, 8192};
  for (size_t l = 0; l < sizeof longs / sizeof longs[0]; l++) {
    int64_t n = longs[l];
    for (int64_t j = 0; j < n; j++) bytes[j] = json_plain((uint64_t)j);
    if (!json_check(bytes, 0, n, 0, 40, seed) || !json_check(bytes, 1, n, 1, 3, seed)) return 0;
    for (int64_t gap = 1; gap <= 70; gap += gap < 40 ? 1 : 7) {
      for (int64_t j = 0; j < n; j++) bytes[j] = json_plain((uint64_t)j);
      for (int64_t j = gap - 1, e = 0; j < n; j += gap, e++) bytes[j] = kinds[e % 34];
      if (!json_check(bytes, 0, n, 0, 13, seed)) return 0;
    }
    for (int64_t p = 0; p < n; p += n / 31 + 1) {
      for (int64_t j = 0; j < n; j++) bytes[j] = json_plain((uint64_t)j);
      bytes[p] = '"';
      bytes[n - 1 - p] = 0x01;
      if (!json_check(bytes, 0, n, 0, 3, seed)) return 0;
    }
  }

  /* Fuzzed: random lengths, starts and escape rates, and room cut short by
     a random amount. */
  for (int trial = 0; trial < 20000; trial++) {
    int64_t n = (int64_t)(rnd() % (trial % 8 == 0 ? 2000 : 300));
    uint64_t rate = 1 + rnd() % 64;
    for (int64_t j = 0; j < n + 2; j++) {
      uint64_t r = rnd();
      bytes[j] = r % rate != 0 ? json_plain(r >> 8) : (uint8_t)(r >> 16);
    }
    int64_t from = (int64_t)(rnd() % 3);
    if (!json_check(bytes, from, from + n, (int64_t)(rnd() % 4), 1 + (int64_t)(rnd() % 64), seed)) return 0;
  }
  return 1;
}

/* The resolver, once per pin, as index-of-any.c checks `nish_any`'s: the first
   call, made through the plain kernel, sets both pointers. */
static int resolves(const char *pin, nish_run_path want, nish_run_path want_plain, const char *want_name, int want_avx2_json) {
  if (pin == NULL) {
    unsetenv("NISH_SIMD");
  } else {
    setenv("NISH_SIMD", pin, 1);
  }
  __atomic_store_n(&nish_run, nish_run_resolve, __ATOMIC_RELAXED);
  __atomic_store_n(&nish_plain, nish_run_resolve, __ATOMIC_RELAXED);
#if defined(NISH_SIMD_SSE2)
  /* The writer's long walk, chosen on the first string over 32 bytes. */
  __atomic_store_n(&nish_json_long, nish_json_long_first, __ATOMIC_RELAXED);
  static const uint8_t long_text[] = "0123456789012345678901234567890123456789";
  uint8_t out[48];
  int32_t wrote = nish_json_put_string(out, (int32_t)sizeof out, 0, long_text, 0, 40);
  json_walk long_walk = __atomic_load_n(&nish_json_long, __ATOMIC_RELAXED);
  if (wrote != 42 || long_walk != (want_avx2_json ? nish_json_put_avx2 : nish_json_put_base)) {
    printf("FAIL resolver: NISH_SIMD=%s did not store the %s JSON walk\n", pin ? pin : "<unset>", want_avx2_json ? "avx2" : "base");
    return 0;
  }
#else
  (void)want_avx2_json;
#endif
  static const uint8_t text[] = "  \t 1234567890123456789012345678901234567890x";
  int64_t plain = nish_bytes_skip_json_plain(text, 0, 44);
  nish_run_path got = __atomic_load_n(&nish_run, __ATOMIC_RELAXED);
  nish_run_path got_plain = __atomic_load_n(&nish_plain, __ATOMIC_RELAXED);
  int64_t blank = nish_bytes_skip_blank(text, 0, 44);
  if (got != want || got_plain != want_plain || plain != 2 || blank != 4 || nish_bytes_skip_digits(text, 4, 44) != 44 ||
      nish_bytes_skip_json_text(text, 0, 44) != 2 || nish_bytes_skip_json_text(text, 3, 44) != 44 ||
      nish_bytes_skip_json_plain(text, 0, 44) != 2 || nish_bytes_skip_json_plain(text, 3, 44) != 44) {
    printf("FAIL resolver: NISH_SIMD=%s did not pick %s\n", pin ? pin : "<unset>", want_name);
    return 0;
  }
  return 1;
}

int main(int argc, char **argv) {
  uint64_t seed = argc > 1 ? strtoull(argv[1], NULL, 10) : 20261023;
  rng_state = seed | 1;

#if !defined(__wasi__)
  size_t page = (size_t)sysconf(_SC_PAGESIZE);
  uint8_t *map = mmap(NULL, page * 2, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  if (map == MAP_FAILED || mprotect(map + page, page, PROT_NONE) != 0) {
    perror("byte-runs: mmap");
    return 1;
  }
  page_end = map + page;
#endif

  paths[npaths++] = (path_t){"scalar", nish_run_scalar, nish_plain_scalar};
#if defined(NISH_SIMD_SSE2) || defined(NISH_SIMD_NEON) || defined(NISH_SIMD_WASM)
  paths[npaths++] = (path_t){"base", nish_run_base, nish_plain_base};
  const char *base_name = "base";
#else
  const char *base_name = "base (the scalar path on this target)";
#endif
  const char *avx2_note;
  nish_run_path best = nish_run_base;
#if defined(NISH_SIMD_SSE2)
  if (nish_cpu_has_avx2()) {
    paths[npaths++] = (path_t){"avx2", nish_run_avx2, nish_plain_base};
    best = nish_run_avx2;
    avx2_note = NULL;
  } else {
    avx2_note = "avx2 SKIPPED: this CPU has no AVX2";
  }
#else
  avx2_note = "avx2 not built: not an x86 target";
#endif

  /* The JSON writer's walks: the entry with each long walk stored (the
     resolver below checks which one each pin stores), and each walk alone
     over the lengths it takes. */
  json_paths[njson_paths++] = (json_path_t){"two-pass", json_two_pass, NULL, 0, JSON_MAX};
#if defined(NISH_SIMD_SSE2)
  json_paths[njson_paths++] = (json_path_t){"entry, base walk", NULL, nish_json_put_base, 0, JSON_MAX};
  json_paths[njson_paths++] = (json_path_t){"tiny", nish_json_put_tiny, NULL, 0, JSON_MAX};
  json_paths[njson_paths++] = (json_path_t){"short", nish_json_put_short, NULL, 4, 32};
  json_paths[njson_paths++] = (json_path_t){"base", nish_json_put_base, NULL, 0, JSON_MAX};
  if (nish_cpu_has_avx2()) {
    json_paths[njson_paths++] = (json_path_t){"entry, avx2 walk", NULL, nish_json_put_avx2, 0, JSON_MAX};
    json_paths[njson_paths++] = (json_path_t){"avx2", nish_json_put_avx2, NULL, 0, JSON_MAX};
    json_paths[njson_paths++] = (json_path_t){"avx2 walk", nish_json_put_avx2_walk, NULL, 0, JSON_MAX};
  }
#else
  json_paths[njson_paths++] = (json_path_t){"entry", NULL, NULL, 0, JSON_MAX};
#endif
  if (!json_writer(seed)) return 1;

  uint8_t bytes[RUN_MAX];
  const uint8_t *stops[NCLASSES] = {blank_stops, digit_stops, text_stops, plain_stops};
  const size_t nstops[NCLASSES] = {sizeof blank_stops, sizeof digit_stops, sizeof text_stops, sizeof plain_stops};

  /* Every class's edge bytes planted at every position of every length, run
     from every start up to two AVX2 blocks before it and one past it, and cut
     at the stop and after it: the exhaustive half. */
  for (int cls = 0; cls < NCLASSES; cls++) {
    for (int64_t len = 0; len <= 160; len++) {
      for (int64_t at = 0; at <= len; at++) {
        for (int64_t j = 0; j < len; j++) bytes[j] = member(cls, (uint64_t)j);
        if (at < len) bytes[at] = stops[cls][(uint64_t)(at + len) % nstops[cls]];
        int64_t first = at > 64 ? at - 64 : 0;
        for (int64_t from = first; from <= len && from <= at + 1; from++) {
          if (!check(cls, bytes, from, len, seed)) return 1;
          if (at < len && from <= at && !check(cls, bytes, from, at, seed)) return 1;
        }
      }
    }
  }

  /* Each plain-class edge at every offset of every length up to two AVX2
     blocks and a half, from every start before it and the one after, with
     `to` at the run's end, at the edge and just past it: shorter than a
     block, a block exactly, and every tail. */
  for (size_t e = 0; e < sizeof plain_edges; e++) {
    for (int64_t len = 1; len <= 80; len++) {
      for (int64_t at = 0; at < len; at++) {
        for (int64_t j = 0; j < len; j++) bytes[j] = member(NISH_RUN_PLAIN, (uint64_t)j * 5);
        bytes[at] = plain_edges[e];
        for (int64_t from = 0; from <= at + 1 && from <= len; from++) {
          if (!check(NISH_RUN_PLAIN, bytes, from, len, seed)) return 1;
          if (from <= at && !check(NISH_RUN_PLAIN, bytes, from, at + 1, seed)) return 1;
          if (from <= at && !check(NISH_RUN_PLAIN, bytes, from, at, seed)) return 1;
        }
      }
    }
  }

  /* Each UTF-8 sequence planted at every offset of two AVX2 blocks of ASCII,
     with `to` at every byte of it and past it, and followed by more text, by
     a second sequence or by a stop. */
  for (size_t s = 0; s < sizeof sequences / sizeof sequences[0]; s++) {
    for (int64_t at = 0; at < 64; at++) {
      for (int after = 0; after < 3; after++) {
        int64_t len = at + sequences[s].len + 40;
        for (int64_t j = 0; j < len; j++) bytes[j] = member(NISH_RUN_TEXT, (uint64_t)j * 7);
        memcpy(bytes + at, sequences[s].bytes, sequences[s].len);
        int64_t next = at + sequences[s].len;
        if (after == 1) memcpy(bytes + next, sequences[(s + 1) % (sizeof sequences / sizeof sequences[0])].bytes, 4);
        if (after == 2) bytes[next] = '"';
        for (int64_t to = at; to <= next + 1; to++) {
          if (!check(NISH_RUN_TEXT, bytes, 0, to, seed) || !check(NISH_RUN_TEXT, bytes, at, to, seed)) return 1;
        }
        if (!check(NISH_RUN_TEXT, bytes, 0, len, seed)) return 1;
      }
    }
  }

  /* Each form of `dense_forms` planted at every offset of two AVX2 blocks and
     a third's start in text that is multi-byte UTF-8 before and after it, so
     a block's first stop is a high byte and the x86 paths check the block
     whole: the planted form meets every block edge, `to` cuts it at every
     byte, and the run is started at the text's start, at the form and just
     before it. Each placement is drawn three times over different fill. */
  for (size_t s = 0; s < sizeof dense_forms / sizeof dense_forms[0]; s++) {
    for (int64_t at = 0; at < 72; at++) {
      for (int draw = 0; draw < 3; draw++) {
        int64_t next = dense(bytes, 0, at) + dense_forms[s].len;
        memcpy(bytes + at, dense_forms[s].bytes, dense_forms[s].len);
        int64_t len = dense(bytes, next, next + 70 + draw * 9);
        if (draw == 1) bytes[len++] = '"';
        for (int64_t to = at; to <= next + 1 && to <= len; to++) {
          if (!check(NISH_RUN_TEXT, bytes, 0, to, seed)) return 1;
        }
        for (int64_t from = at > 2 ? at - 2 : 0; from <= at; from++) {
          if (!check(NISH_RUN_TEXT, bytes, from, len, seed)) return 1;
        }
        if (!check(NISH_RUN_TEXT, bytes, 0, len, seed)) return 1;
      }
    }
  }

  /* Dense UTF-8 fuzzed: whole sequences with a form of `dense_forms` or a
     random byte in place of one now and then, over random ranges. */
  for (int trial = 0; trial < 60000; trial++) {
    int64_t len = (int64_t)(rnd() % (RUN_MAX - 8));
    uint64_t rate = 1 + rnd() % 48;
    int64_t j = 0;
    while (j < len) {
      uint64_t r = rnd();
      if (r % rate != 0) {
        j = dense(bytes, j, j + 4 < len ? j + 4 : len);
      } else if (r & 0x100) {
        size_t s = (size_t)(r >> 16) % (sizeof dense_forms / sizeof dense_forms[0]);
        memcpy(bytes + j, dense_forms[s].bytes, dense_forms[s].len);
        j += dense_forms[s].len;
      } else {
        bytes[j++] = (uint8_t)(r >> 16);
      }
    }
    len = j;
    int64_t to = len == 0 ? 0 : (int64_t)(rnd() % (uint64_t)(len + 1));
    int64_t from = (int64_t)(rnd() % (uint64_t)(to + 1));
    if (!check(NISH_RUN_TEXT, bytes, from, to, seed) || !check(NISH_RUN_TEXT, bytes, 0, len, seed)) return 1;
  }

  /* The fuzzed half: random lengths and ranges over bytes drawn mostly from
     the class, with its edge bytes and UTF-8 lead and continuation bytes mixed
     in at a rate that leaves runs of every length. */
  for (int trial = 0; trial < 150000; trial++) {
    int cls = (int)(rnd() % NCLASSES);
    int64_t len = (int64_t)(rnd() % RUN_MAX);
    uint64_t rate = 1 + rnd() % 64;
    for (int64_t j = 0; j < len; j++) {
      uint64_t r = rnd();
      if (r % rate != 0) {
        bytes[j] = member(cls, r >> 8);
      } else if (cls >= NISH_RUN_TEXT && (r & 0x100)) {
        size_t s = (size_t)(r >> 16) % (sizeof sequences / sizeof sequences[0]);
        for (int k = 0; k < sequences[s].len && j < len; k++) bytes[j++] = sequences[s].bytes[k];
        j--;
      } else if (r & 0x200) {
        bytes[j] = stops[cls][(r >> 16) % nstops[cls]];
      } else {
        bytes[j] = (uint8_t)(r >> 16);
      }
    }
    int64_t to = len == 0 ? 0 : (int64_t)(rnd() % (uint64_t)(len + 1));
    int64_t from = (int64_t)(rnd() % (uint64_t)(to + 1));
    if (!check(cls, bytes, from, to, seed) || !check(cls, bytes, 0, len, seed)) return 1;
  }

  /* The resolver: each pin, and the best path for no pin, `avx2` and a value
     it does not know. */
  int avx2_json = best != nish_run_base;
  if (!resolves("scalar", nish_run_scalar, nish_plain_scalar, "scalar", 0) ||
      !resolves("base", nish_run_base, nish_plain_base, base_name, 0) ||
      !resolves(NULL, best, nish_plain_base, "the best path", avx2_json) ||
      !resolves("avx2", best, nish_plain_base, "the best path", avx2_json) ||
      !resolves("sse9", best, nish_plain_base, "the best path", avx2_json))
    return 1;

  printf("byte-runs: %ld cases agree across", cases);
  for (int k = 0; k < npaths; k++) printf(" %s", paths[k].name);
  printf(" (plain: scalar base); %ld JSON writer cases agree across", json_cases);
  for (int k = 0; k < njson_paths; k++) printf(" %s%s", json_paths[k].name, k + 1 < njson_paths ? "," : "");
  printf("%s%s; the resolver picks every pin\n", avx2_note ? "; " : "", avx2_note ? avx2_note : "");
  return 0;
}
