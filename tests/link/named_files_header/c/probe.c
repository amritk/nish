// `args` writes the header as `nish.h`, alone in its directory: the header's
// own `#include "nish.h"` then names itself, so it compiles with no `-I` for
// the runtime's header. `NISH_SYMBOL` is the one macro of that header its
// prototypes use.
#include <stdlib.h>
#define NISH_STRINGIFY_(x) #x
#define NISH_STRINGIFY(x) NISH_STRINGIFY_(x)
#define NISH_SYMBOL(name) __asm__(NISH_STRINGIFY(__USER_LABEL_PREFIX__) name)
#include "../../../../build/test/link/named_files_header-h/nish.h"

// Each of these is a compile error if the header declares the name.
struct Packet {
  double own;
};
struct Lease {
  double own;
};
static int packetOf = 10;
static int Lease_free = 20;

static int closed;

typedef struct { int n; } Cell;

Cell *cell_open(int n) {
  Cell *c = malloc(sizeof *c);
  if (c != NULL) {
    c->n = n;
  }
  return c;
}

int cell_read(Cell *c) { return c->n; }

void cell_close(Cell *c) {
  closed++;
  free(c);
}

int probe(int n) {
  struct Packet p = {1};
  struct Lease l = {2};
  return plus(n) + packetOf + Lease_free + (int)(p.own + l.own);
}
