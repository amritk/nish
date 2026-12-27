/* WP99 S15: opens, lends and frees lib.ts's handles, and counts what each free closes. */
#include "lib.h"
#include <stdio.h>
#include <stdlib.h>

static int *opened(int id) {
  int *p = malloc(sizeof *p);
  if (p == NULL) abort();
  *p = id;
  return p;
}
void *slot_open(int id) { return opened(id); }
int slot_read(void *p) { return *(int *)p; }
void slot_close(void *p) { printf("close slot %d\n", *(int *)p); free(p); }
void *gate_open(int id) { return id == 0 ? NULL : opened(id); }
void gate_close(void *g) { printf("close gate %d\n", *(int *)g); free(g); }
void *hidden_open(void) { return opened(0); }
void hidden_close(void *p) { free(p); }

/* No export names lib.ts's `Hidden`, so the header leaves its free's name alone. */
void Hidden_free(int mine) { printf("mine %d\n", mine); }

int main(void) {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  struct Pair *both = makePair(10, 11);
  printf("pair %d %d\n", isOpen(both), isThere(both));
  Pair_free(both);
  struct Pair *half = makePair(0, 1);
  printf("half %d\n", isOpen(half));
  Pair_free(half);
  Pair_free(NULL);
  printf("none %d %d\n", maybePair(-1, 0) == NULL, isThere(NULL));
  Pair_free(maybePair(20, 21));
  printf("err %d\n", tryPair(-3, 0)->error);
  Pair_free(tryPair(30, 31)->value);
  struct Slot *slot = makeSlot(40);
  printf("slot %d %d\n", readSlot(slot), Slot_read(slot));
  Slot_free(slot);
  Hidden_free(hidden());
  nish_struct_size_t *size = makeSize();
  printf("size %d\n", size != NULL);
  size_t_free(size);
  return 0;
}
