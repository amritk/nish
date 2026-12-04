// The Brotli side of bench/brotli/run.mjs: each json-comp body through the
// system's reference encoder (libbrotlienc 1.1.0, linked, not copied) with
// BrotliEncoderCompress at qualities 0 to 5, BROTLI_MODE_TEXT and a 22-bit
// window, into a reused output buffer. BrotliEncoderCompress builds and frees
// its encoder state inside each call, as a server that compresses one response
// per encoder pays; 1.1.0 has no call that resets an instance for reuse.
//
// Usage: brotli-c <calls> <out dir> <body>... Same row format as main.ts:
// `brotli q<quality> <body index> <input bytes> <output bytes> <ns> <calls>`,
// and the output goes to `<out dir>/brotli-q<quality>-<body index>.br`.
#include <brotli/encode.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

static long long now(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (long long)t.tv_sec * 1000000000LL + t.tv_nsec;
}

static size_t compress(int quality, const unsigned char *in, size_t n, unsigned char *out, size_t avail) {
  size_t size = avail;
  if (!BrotliEncoderCompress(quality, 22, BROTLI_MODE_TEXT, n, in, &size, out)) abort();
  return size;
}

int main(int argc, char **argv) {
  if (argc < 4) {
    fprintf(stderr, "usage: brotli-c <calls> <out dir> <body>...\n");
    return 2;
  }
  int calls = atoi(argv[1]);
  static unsigned char body[1 << 20], out[1 << 21];
  for (int f = 3; f < argc; f++) {
    FILE *in = fopen(argv[f], "rb");
    if (!in) return 1;
    size_t n = fread(body, 1, sizeof body, in);
    fclose(in);
    for (int quality = 0; quality <= 5; quality++) {
      size_t end = 0;
      for (int i = 0; i < 200; i++) end = compress(quality, body, n, out, sizeof out);
      long long t = now();
      for (int i = 0; i < calls; i++) end = compress(quality, body, n, out, sizeof out);
      long long ns = now() - t;
      char path[4096];
      snprintf(path, sizeof path, "%s/brotli-q%d-%d.br", argv[2], quality, f - 3);
      FILE *o = fopen(path, "wb");
      if (!o || fwrite(out, 1, end, o) != end || fclose(o) != 0) return 1;
      printf("brotli q%d %d %zu %zu %lld %d\n", quality, f - 3, n, end, ns, calls);
    }
  }
  return 0;
}
