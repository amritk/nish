// `args` writes the header as `nish.h`, alone in its directory: the header's
// own `#include "nish.h"` then names itself, so it compiles with no `-I` for
// the runtime's header. `NISH_SYMBOL` is the one macro of that header its
// prototypes use.
#include <stdlib.h>
#define NISH_STRINGIFY_(x) #x
#define NISH_STRINGIFY(x) NISH_STRINGIFY_(x)
#define NISH_SYMBOL(name) __asm__(NISH_STRINGIFY(__USER_LABEL_PREFIX__) name)
#include "../../../../build/test/link/named_files_type_only-h/nish.h"

// Not in the header, so this file may use the name for something else.
static const int shift = 30;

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

int probe(void) {
  struct Point p = {7, 4};
  struct Point *q = swap(&p);
  struct Token *t = openToken(shift);
  int sum = (int)(q->x * 10 + q->y) + value(t);
  Token_free(t);
  return sum + 100 * closed;
}
