/* Driver for ffi_address: the arrays the Nish side names, and functions that
 * read and write them from C, so a value cached on either side shows. */
#include <stdbool.h>
#include <stdint.h>

int32_t run(void);

const char version[] = "3.1.4";
int32_t table[4] = {1, 20, 300, 4000};
unsigned char line[3] = {'a', 'b', 'c'};

void setLine(uint8_t first) { line[0] = first; }

int32_t sumOf(void *xs, int32_t n) {
  const int32_t *at = xs;
  int32_t sum = 0;
  for (int32_t i = 0; i < n; i++) {
    sum += at[i];
  }
  return sum;
}

bool sameAsTable(void *p) { return p == (void *)table; }

int main(void) { return run(); }
