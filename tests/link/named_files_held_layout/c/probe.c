// See `named_files_type_only/c/probe.c` for why the header is `nish.h` and why
// this file defines `NISH_SYMBOL`. `<sys/time.h>` declares the `struct timeval`
// the header leaves out.
#include <stddef.h>
#include <sys/time.h>
#define NISH_STRINGIFY_(x) #x
#define NISH_STRINGIFY(x) NISH_STRINGIFY_(x)
#define NISH_SYMBOL(name) __asm__(NISH_STRINGIFY(__USER_LABEL_PREFIX__) name)
#include "../../../../build/test/link/named_files_held_layout-h/nish.h"

int probe(void) {
  struct Box *b = make(42);
  return b->n + 100 * b->p->tag + 10000 * b->p->size;
}
