// The C twin of `gzipInto` (std/compress/gzip.ts), written for this bench: a
// loop of the same scheme, not a shipped kernel. One final fixed-Huffman
// block (BTYPE=01) in a gzip member, with fixedDeflateRun's hash (13 bits,
// the 0x9E3779B1 multiply of the low four bytes), its 32 KB window, one probe
// a position, an eight-byte compare then a byte compare up to 258, the last
// two positions of each match put in the table, a 64-bit bit buffer flushed
// eight bytes at a time, and a table kept between calls whose keys count from
// a base each call moves past its input and a window, so it is never cleared.
// The CRC is zlib's `crc32`. Next to it, in the same process, zlib at level 1
// through a reused z_stream (deflateReset, windowBits 31), as gzip.c does.
//
//   fixed <calls> <file>...
//
// For each file prints `ctwin <n> <size> <ns> <calls>` and
// `zlib1 <n> <size> <ns> <calls>`, and writes the twin's member to
// `<file>.ctwin.gz`; small.mjs gunzips it and compares it with Nish's.
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <zlib.h>

#define HASH_BITS 13
#define HASH_SIZE (1 << HASH_BITS)
#define WINDOW 32768
#define MAX_MATCH 258

static long long now(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (long long)t.tv_sec * 1000000000LL + t.tv_nsec;
}

static uint64_t load64(const uint8_t *p) {
  uint64_t w;
  memcpy(&w, p, 8);
  return w;
}

static uint32_t load32(const uint8_t *p) {
  uint32_t w;
  memcpy(&w, p, 4);
  return w;
}

static uint32_t hash(uint32_t w) { return (w * 0x9E3779B1u) >> (32 - HASH_BITS); }

static uint32_t reverse(uint32_t code, int len) {
  uint32_t r = 0;
  for (int i = 0; i < len; i++) r |= ((code >> i) & 1) << (len - 1 - i);
  return r;
}

static const int len_base[29] = {3,  4,  5,  6,  7,  8,  9,  10, 11,  13,  15,  17,  19,  23, 27,
                                 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258};
static const int len_extra[29] = {0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0};
static const int dist_base[30] = {1,    2,    3,    4,    5,    7,     9,     13,    17,  25,
                                  33,   49,   65,   97,   129,  193,   257,   385,   513, 769,
                                  1025, 1537, 2049, 3073, 4097, 6145,  8193,  12289, 16385, 24577};
static const int dist_extra[30] = {0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13};

// The fixed literal/length code of `sym` (§3.2.6), bit-reversed, with its
// length above bit 16.
static uint32_t lit_code(int sym) {
  if (sym < 144) return reverse(0x30 + sym, 8) | (8u << 16);
  if (sym < 256) return reverse(0x190 + sym - 144, 9) | (9u << 16);
  if (sym < 280) return reverse(sym - 256, 7) | (7u << 16);
  return reverse(0xC0 + sym - 280, 8) | (8u << 16);
}

// lit[b]: a byte's code. len[l]: length l's code with its extra bits, and the
// bits they take above bit 16. dnear[dist - 1] for dist up to 256, dfar[(dist
// - 1) >> 7] above: the distance symbol. dsym[d]: its five-bit code, extra
// bit count and base, as fixedDeflateTables packs them.
static uint32_t lit[256], len_tab[259], dsym[30];
static uint8_t dnear[256], dfar[256];
static int32_t head[HASH_SIZE];
static int32_t base_key;

static void tables(void) {
  for (int b = 0; b < 256; b++) lit[b] = lit_code(b);
  for (int s = 0; s < 29; s++) {
    uint32_t c = lit_code(257 + s);
    int n = c >> 16;
    int top = s < 28 ? len_base[s + 1] : 259;
    for (int l = len_base[s]; l < top; l++)
      len_tab[l] = (c & 0xffff) | ((uint32_t)(l - len_base[s]) << n) | ((uint32_t)(n + len_extra[s]) << 16);
  }
  for (int d = 0; d < 30; d++) {
    dsym[d] = reverse(d, 5) | ((uint32_t)dist_extra[d] << 5) | ((uint32_t)dist_base[d] << 10);
    int hi = d < 29 ? dist_base[d + 1] : 32769;
    for (int dist = dist_base[d]; dist < hi; dist++) {
      if (dist <= 256) dnear[dist - 1] = d;
      else dfar[(dist - 1) >> 7] = d;
    }
  }
}

// The compare past the first eight bytes, up to `max`.
static int match_length(const uint8_t *a, const uint8_t *b, int max) {
  int k = 0;
  while (k + 8 <= max) {
    uint64_t x = load64(a + k) ^ load64(b + k);
    if (x) return k + (__builtin_ctzll(x) >> 3);
    k += 8;
  }
  while (k < max && a[k] == b[k]) k++;
  return k;
}

// One final fixed-Huffman block of src[0 .. n) into out[0 .. room); answers
// its length, or -1 when it does not fit.
static long deflate_fixed(const uint8_t *src, int n, uint8_t *out, long room) {
  int64_t span = (int64_t)n + WINDOW + 1;
  if (base_key < 0 || (int64_t)base_key + span > INT32_MAX) {
    memset(head, 0, sizeof head);
    base_key = 0;
  }
  int64_t kb = (int64_t)base_key + 1;
  base_key = (int64_t)base_key + span > INT32_MAX ? -1 : (int32_t)(base_key + span);
  int last = n - 8;
  long oe = room - 8;
  uint64_t bb = 3;
  int bc = 3;
  long o = 0;
  int p = 0;
  while (p < n) {
    int matched = 0, dist = 0;
    if (p <= last) {
      uint64_t w = load64(src + p);
      uint32_t h = hash((uint32_t)w);
      int32_t seen = head[h];
      int64_t key = kb + p;
      head[h] = (int32_t)key;
      int64_t dd = key - seen;
      if (dd >= 1 && dd <= WINDOW && p - dd >= 0) {
        int cand = p - (int)dd;
        uint64_t x = load64(src + cand) ^ w;
        if ((uint32_t)x == 0) {
          dist = (int)dd;
          int max = n - p < MAX_MATCH ? n - p : MAX_MATCH;
          matched = x ? __builtin_ctzll(x) >> 3 : 8 + match_length(src + cand + 8, src + p + 8, max - 8);
        }
      }
    }
    if (matched == 0) {
      uint32_t lc = lit[src[p]];
      bb |= (uint64_t)(lc & 0xffff) << bc;
      bc += lc >> 16;
      p++;
    } else {
      uint32_t lc = len_tab[matched];
      int d = dist <= 256 ? dnear[dist - 1] : dfar[(dist - 1) >> 7];
      uint32_t de = dsym[d];
      bb |= (uint64_t)(lc & 0xffff) << bc;
      bc += lc >> 16;
      bb |= (uint64_t)((de & 31) | ((dist - (de >> 10)) << 5)) << bc;
      bc += 5 + ((de >> 5) & 31);
      int next = p + matched;
      for (int q = next - 2; q < next; q++) {
        if (q <= last) head[hash(load32(src + q))] = (int32_t)(kb + q);
      }
      p = next;
    }
    if (bc >= 32) {
      int k = bc >> 3;
      if (o <= oe) {
        memcpy(out + o, &bb, 8);
      } else {
        if (o > room - k) return -1;
        for (int i = 0; i < k; i++) out[o + i] = (uint8_t)(bb >> (8 * i));
      }
      bb >>= 8 * k;
      bc &= 7;
      o += k;
    }
  }
  // The end-of-block code, 256: seven zero bits.
  int k = (bc + 14) >> 3;
  if (o > room - k) return -1;
  for (int i = 0; i < k; i++) out[o + i] = (uint8_t)(bb >> (8 * i));
  return o + k;
}

// A gzip member of src[0 .. n) into out[0 .. cap): gzipInto's header (XFL 4,
// OS 255), the block, then CRC-32 and ISIZE. Answers its length or -1.
static long gzip_fixed(const uint8_t *src, int n, uint8_t *out, long cap) {
  static const uint8_t header[10] = {0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 4, 255};
  if (cap < 18) return -1;
  memcpy(out, header, 10);
  long body = deflate_fixed(src, n, out + 10, cap - 18);
  if (body < 0) return -1;
  uint32_t crc = (uint32_t)crc32(0, src, n);
  uint8_t *t = out + 10 + body;
  for (int i = 0; i < 4; i++) t[i] = (uint8_t)(crc >> (8 * i));
  for (int i = 0; i < 4; i++) t[4 + i] = (uint8_t)((uint32_t)n >> (8 * i));
  return 10 + body + 8;
}

static long zlib_gzip(z_stream *s, const uint8_t *in, size_t n, uint8_t *out, size_t cap) {
  deflateReset(s);
  s->next_in = (uint8_t *)in;
  s->avail_in = (uInt)n;
  s->next_out = out;
  s->avail_out = (uInt)cap;
  if (deflate(s, Z_FINISH) != Z_STREAM_END) abort();
  return (long)(cap - s->avail_out);
}

static uint8_t body[1 << 20];
static uint8_t out[(1 << 20) + (1 << 17) + 64];

int main(int argc, char **argv) {
  if (argc < 3) {
    fprintf(stderr, "usage: fixed <calls> <file>...\n");
    return 2;
  }
  int calls = atoi(argv[1]);
  tables();
  z_stream z;
  memset(&z, 0, sizeof z);
  if (deflateInit2(&z, 1, Z_DEFLATED, 31, 8, Z_DEFAULT_STRATEGY) != Z_OK) abort();
  for (int f = 2; f < argc; f++) {
    FILE *g = fopen(argv[f], "rb");
    if (!g) {
      fprintf(stderr, "cannot read %s\n", argv[f]);
      return 1;
    }
    int n = (int)fread(body, 1, sizeof body, g);
    fclose(g);
    // gzipFixedBound: nine bits a byte, the block's ends, the slack of the
    // eight-byte flush, and the gzip header and trailer.
    long cap = (long)n + (n >> 3) + 16 + 18;
    long end = 0;
    for (int i = 0; i < 200; i++) end = gzip_fixed(body, n, out, cap);
    long long t = now();
    for (int i = 0; i < calls; i++) end = gzip_fixed(body, n, out, cap);
    long long ns = now() - t;
    if (end < 0) abort();
    printf("ctwin %d %ld %lld %d\n", n, end, ns, calls);
    char path[4096];
    snprintf(path, sizeof path, "%s.ctwin.gz", argv[f]);
    FILE *w = fopen(path, "wb");
    if (!w || fwrite(out, 1, end, w) != (size_t)end || fclose(w) != 0) {
      fprintf(stderr, "cannot write %s\n", path);
      return 1;
    }
    for (int i = 0; i < 200; i++) end = zlib_gzip(&z, body, n, out, sizeof out);
    t = now();
    for (int i = 0; i < calls; i++) end = zlib_gzip(&z, body, n, out, sizeof out);
    printf("zlib1 %d %ld %lld %d\n", n, end, now() - t, calls);
  }
  deflateEnd(&z);
  return 0;
}
