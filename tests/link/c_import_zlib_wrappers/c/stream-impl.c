#include "stream.h"

static int closed = 0;

int stream_closed(void) { return closed; }

void stream_free(z_stream *zs) {
  if (zs != NULL) {
    deflateEnd(zs);
    free(zs);
    closed++;
  }
}
