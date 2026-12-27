// WP89 S5a, WP99 S15: includes the header `nish --emit-header` wrote for this
// program and calls the library module's handle functions through it, then
// closes the handle with the `Stack_free` the header offers.
//
// `args` writes the header as `nish.h`, alone in its directory: the header's
// own `#include "nish.h"` then names itself, which its include guard has
// already closed, so it compiles with no `-I` for the runtime's header, which
// a package's C sources are not given. `NISH_SYMBOL` is the one macro of that
// header the prototypes of a class's members use, so it is defined here.
#include <stdlib.h>
#define NISH_STRINGIFY_(x) #x
#define NISH_STRINGIFY(x) NISH_STRINGIFY_(x)
#define NISH_SYMBOL(name) __asm__(NISH_STRINGIFY(__USER_LABEL_PREFIX__) name)
#include "../../../../build/test/link/ffi_handle_sidecar-h/nish.h"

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

// `twice(n)`, and one more only when the free closed the cell it opened.
int probe(int n) {
  int before = closed;
  struct Stack *s = openStack(twice(n));
  int deep = depth(s);
  Stack_free(s);
  return deep + (closed - before);
}
