/* Driver for ffi_handle_lent: hands out numbered handles (pointers into a
 * table), prints each open with the parent it was given, each close and each
 * use, and calls each export. A handle still open after an export returns is
 * printed, so the expected output pins one close per open, the order of the
 * closes, and that each child was opened from its parent's pointer. */
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>

#define SLOTS 8
static int numbers[SLOTS];
static int opened;

static int *take(void) {
  for (int i = 0; i < SLOTS; i++) {
    if (numbers[i] == 0) {
      numbers[i] = ++opened;
      printf(" o%d", numbers[i]);
      return &numbers[i];
    }
  }
  return NULL;
}

static int32_t give(void *p) {
  int *n = p;
  printf(" c%d", *n);
  *n = 0;
  return 0;
}

static void *child(void *parent) {
  int *n = take();
  printf(" p%d", *(int *)parent);
  return n;
}

void *slot_open(void) { return take(); }
void *slot_child(void *parent) { return child(parent); }
int32_t slot_close(void *p) { return give(p); }
int32_t slot_use(void *parent, void *p) {
  printf(" x%d", *(int *)p);
  return *(int *)parent * 10 + *(int *)p;
}

void *inst_open(int32_t fail) { return fail ? NULL : take(); }
int32_t inst_close(void *p) { return give(p); }
void *dev_open(void *inst) { return child(inst); }
int32_t dev_close(void *p) { return give(p); }
void *buf_open(void *dev, int32_t n) {
  (void)n;
  return child(dev);
}
int32_t buf_close(void *p) { return give(p); }
int32_t buf_size(void *dev, void *b) {
  printf(" x%d", *(int *)b);
  return *(int *)dev * 10 + *(int *)b;
}

static void settle(const char *name, int32_t result) {
  int left = 0;
  for (int i = 0; i < SLOTS; i++) {
    if (numbers[i] != 0) {
      left++;
      numbers[i] = 0;
    }
  }
  printf(" | %s %d%s\n", name, result, left > 0 ? " left-open" : "");
  opened = 0;
}

int32_t chain(void);
int32_t buffer(int32_t fail);
int32_t twice(void);

int main(void) {
  settle("chain", chain());
  settle("buffer 0", buffer(0));
  settle("buffer 1", buffer(1));
  settle("twice", twice());
  return 0;
}
