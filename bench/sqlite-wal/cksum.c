/*
** The WAL checksum, upstream's against the prototype (proto.h).
** bench/sqlite-wal/run.mjs builds it with scripts/build.sh's SQLite options,
** -O3 and -march=x86-64-v3, and -I runtime/sqlite, so the include below is
** the vendored amalgamation as shipped: its static walChecksumBytes is called
** as is, with no copy.
**
**   cksum validate <seed>          every case below, upstream against the
**                                  prototype; prints "ok <cases>" or the
**                                  first difference, and exits 1 on one
**   cksum time <impl> <bytes> <n>  n chained calls of upstream or proto on
**                                  <bytes> bytes; prints "ns <total ns>" and
**                                  "sum <checksum>"
**
** A timed call takes the last call's checksum as aIn, as walEncodeFrame
** chains the header into the page and each frame into the next, so the
** calls are timed back to back as the WAL makes them. Each implementation
** is reached through a volatile function pointer, so neither is inlined
** into the loop: a call costs what a call from walEncodeFrame costs.
*/
#include "sqlite3.c"
#include "proto.h"

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

typedef void (*CksumFn)(int, u8 *, int, const u32 *, u32 *);

/* xorshift64*: the inputs and seeds of validate, the bytes timed. */
static uint64_t rngState;
static uint64_t rng(void){
  rngState ^= rngState >> 12;
  rngState ^= rngState << 25;
  rngState ^= rngState >> 27;
  return rngState * 0x2545F4914F6CDD1DULL;
}

static u8 buf[65536 + 32];

/* One case: both functions on buf at offset off, nByte bytes, from aIn. */
static int check(int native, int off, int nByte, const u32 *aIn){
  u32 up[2], pr[2];
  walChecksumBytes(native, buf + off, nByte, aIn, up);
  walChecksumProto(native, buf + off, nByte, aIn, pr);
  if( up[0] != pr[0] || up[1] != pr[1] ){
    printf("differ native=%d off=%d nByte=%d aIn=%s%08x,%08x upstream=%08x,%08x proto=%08x,%08x\n",
           native, off, nByte, aIn ? "" : "null:", aIn ? aIn[0] : 0, aIn ? aIn[1] : 0,
           up[0], up[1], pr[0], pr[1]);
    return 1;
  }
  return 0;
}

static void fill(void){
  for(size_t i = 0; i < sizeof(buf); i += 8){
    uint64_t r = rng();
    memcpy(buf + i, &r, 8);
  }
}

/*
** The cases: every length from 8 to 4096 and the real call shapes (the
** 24-byte WAL header with no aIn, the 32-byte checkpoint header, the 8-byte
** frame header and the page sizes 512 to 65536, chained from a random aIn),
** then random lengths from 8 to 65536 with random aIn and offsets, to
** 100,000 cases in each byte order. The fixed cases each fill the buffer
** with fresh random bytes; the random ones refill it every 16 cases.
*/
static int validate(uint64_t seed){
  rngState = seed ? seed : 1;
  long cases = 0;
  for(int native = 0; native <= 1; native++){
    long n = 0;
    for(int nByte = 8; nByte <= 4096; nByte += 8, n++){
      fill();
      u32 aIn[2] = { (u32)rng(), (u32)rng() };
      if( check(native, 0, nByte, aIn) ) return 1;
    }
    static const int shapes[] = { 24, 32, 8, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536 };
    for(size_t k = 0; k < sizeof(shapes) / sizeof(shapes[0]); k++, n++){
      fill();
      u32 aIn[2] = { (u32)rng(), (u32)rng() };
      if( check(native, 0, shapes[k], shapes[k] == 24 ? 0 : aIn) ) return 1;
    }
    for(; n < 100000; n++){
      if( (n & 15) == 0 ) fill();
      int nByte = 8 * (1 + (int)(rng() % 8192));
      int off = 4 * (int)(rng() % 8);
      u32 aIn[2] = { (u32)rng(), (u32)rng() };
      if( check(native, off, nByte, (rng() & 7) == 0 ? 0 : aIn) ) return 1;
      /* Mostly short inputs, where the head, the part block and whole blocks meet. */
      nByte = 8 * (1 + (int)(rng() % 160));
      if( check(native, off, nByte, aIn) ) return 1;
      n++;
    }
    cases += n;
  }
  printf("ok %ld\n", cases);
  return 0;
}

static int timeit(const char *impl, int nByte, long iters){
  static CksumFn volatile fns[2] = { walChecksumBytes, walChecksumProto };
  CksumFn fn = fns[strcmp(impl, "proto") == 0];
  if( strcmp(impl, "proto") && strcmp(impl, "upstream") ) return 2;
  if( nByte < 8 || nByte > 65536 || nByte % 8 ) return 2;
  rngState = 7;
  fill();
  u32 s[2] = { 0, 0 };
  struct timespec t0, t1;
  clock_gettime(CLOCK_MONOTONIC, &t0);
  for(long i = 0; i < iters; i++) fn(1, buf, nByte, s, s);
  clock_gettime(CLOCK_MONOTONIC, &t1);
  long long ns = (long long)(t1.tv_sec - t0.tv_sec) * 1000000000LL + (t1.tv_nsec - t0.tv_nsec);
  printf("ns %lld\nsum %08x%08x\n", ns, s[0], s[1]);
  return 0;
}

int main(int argc, char **argv){
  if( argc == 3 && strcmp(argv[1], "validate") == 0 ) return validate(strtoull(argv[2], 0, 10));
  if( argc == 5 && strcmp(argv[1], "time") == 0 ) return timeit(argv[2], atoi(argv[3]), atol(argv[4]));
  fprintf(stderr, "usage: cksum validate <seed> | cksum time upstream|proto <bytes> <iterations>\n");
  return 2;
}
