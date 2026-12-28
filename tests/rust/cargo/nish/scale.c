#include <stdint.h>

int factor(void);

int32_t scale(int32_t n) {
  return n * factor();
}
