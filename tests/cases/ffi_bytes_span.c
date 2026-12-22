/* Driver for ffi_bytes_span: five bytes C owns, handed over as a pointer and
   a length in a struct. */
#include <stdint.h>

typedef struct {
  void *data;
  int32_t len;
} Span;

int32_t run(void);

static uint8_t slab[5] = {5, 5, 5, 5, 5};

void fillSpan(Span *s) {
  s->data = slab;
  s->len = 5;
}

int32_t spanSum(void) {
  int32_t total = 0;
  for (int i = 0; i < 5; i++) {
    total += slab[i];
  }
  return total;
}

int main(void) {
  return run();
}
