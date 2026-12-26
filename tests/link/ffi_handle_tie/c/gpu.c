// WP99 D10: the C library `ffi_handle_lent` has: every object records the
// parent it was opened from, a write checks it, and each close appends one code
// to `events`: 100 + id for a device, 200 + id for an instance and 300 + size
// for a buffer.
#include <stdlib.h>

typedef struct { int id; } Instance;
typedef struct { int id; Instance *instance; } Device;
typedef struct { int size; Device *device; } Buffer;

static int events[64];
static int count;
static int live;

static void note(int code) {
  if (count < 64) {
    events[count] = code;
  }
  count++;
}

Instance *instance_open(int id) {
  if (id < 0) {
    return NULL;
  }
  Instance *i = malloc(sizeof *i);
  if (i != NULL) {
    i->id = id;
    live++;
  }
  return i;
}

void instance_close(Instance *i) {
  note(200 + i->id);
  live--;
  free(i);
}

Device *device_open(Instance *i) {
  Device *d = malloc(sizeof *d);
  if (d != NULL) {
    d->id = i->id;
    d->instance = i;
    live++;
  }
  return d;
}

void device_close(Device *d) {
  note(100 + d->id);
  live--;
  free(d);
}

Buffer *buffer_open(Device *d, int size) {
  Buffer *b = malloc(sizeof *b);
  if (b != NULL) {
    b->size = size;
    b->device = d;
    live++;
  }
  return b;
}

typedef struct { Device *device; int size; } BufferDesc;

void desc_fill(BufferDesc *desc, Device *d) { desc->device = d; }

Buffer *buffer_open_desc(BufferDesc *desc) {
  return buffer_open(desc->device, desc->size);
}

int buffer_write(Device *d, Buffer *b, int v) {
  if (b->device != d) {
    return -2;
  }
  return d->id * 1000 + b->size * 10 + v;
}

void buffer_close(Buffer *b) {
  note(300 + b->size);
  live--;
  free(b);
}

int closed_count(void) { return count; }

int closed_at(int i) { return i >= 0 && i < count && i < 64 ? events[i] : -1; }

int live_count(void) { return live; }
