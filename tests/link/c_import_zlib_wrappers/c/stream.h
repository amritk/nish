/* A deflate stream over the system's zlib (WP99 S9). `z_stream` is the caller's
 * to allocate and `deflateInit` is a macro, so zlib itself exports neither an
 * owner nor a symbol: the marks below say who frees a stream and how long a
 * buffer is, and stream.json gives the macro its C signature. */
#ifndef STREAM_H
#define STREAM_H
#include <stdlib.h>
#include <zlib.h>

static inline z_stream *stream_new(void) __attribute__((ownership_returns(stream)));
static inline z_stream *stream_new(void) { return calloc(1, sizeof(z_stream)); }

/* How many streams `stream_free` has closed. */
int stream_closed(void);
void stream_free(z_stream *zs) __attribute__((ownership_takes(stream, 1)));

/* What a buffer's type does not say: how many bytes it holds. */
#define BYTES(n) __attribute__((annotate("nish:size(" #n ")")))

/* Deflates all of `in` into `out`: the bytes written, or -1 when they do not fit. */
static inline int stream_deflate(z_stream *zs, const unsigned char *in BYTES(in_len), unsigned in_len,
                                 unsigned char *out BYTES(out_len), unsigned out_len) {
  zs->next_in = (Bytef *)in;
  zs->avail_in = in_len;
  zs->next_out = out;
  zs->avail_out = out_len;
  int done = deflate(zs, Z_FINISH) == Z_STREAM_END;
  /* zlib keeps no pointer into either buffer past this call. */
  zs->next_in = NULL;
  zs->avail_in = 0;
  zs->next_out = NULL;
  zs->avail_out = 0;
  return done ? (int)zs->total_out : -1;
}

/* Inflates `in` into `out`: the bytes written, or -1 when `in` is not a whole stream. */
static inline int stream_inflate(const unsigned char *in BYTES(in_len), unsigned in_len,
                                 unsigned char *out BYTES(out_len), unsigned out_len) {
  uLongf got = out_len;
  return uncompress(out, &got, in, in_len) == Z_OK ? (int)got : -1;
}

#endif
