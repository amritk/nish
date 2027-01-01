#include "tally.h"
#include <stdlib.h>
void *tally_alloc(size_t size) { return malloc(size); }
void tally_free(void *memory) { free(memory); }
unsigned tally_sum(const void *data, size_t len) {
  const unsigned char *at = data;
  unsigned sum = 0;
  for (size_t i = 0; i < len; i++) sum += at[i];
  return sum;
}
