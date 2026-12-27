/* Driver for ffi_global: the variables the Nish side declares, and functions
   that read and write them from C, so a value cached on either side shows. */
#include <stdint.h>

int32_t run(void);

int32_t counter = 40;
uint8_t flags = 0x0f;
int64_t big = 9000000000;
double ratio = 1.5;
const int32_t limit = 12;
static int cell = 77;
void *handle = &cell;
void *none = 0;
void *held = 0;
_Bool ready = 1;

struct Origin {
  int32_t x;
  int64_t y;
} origin = {3, 4};

void bump(void) {
  counter += 100;
  origin.x += 1;
}

int32_t counterInC(void) {
  return counter;
}

void *cellOf(void) {
  return &cell;
}

int32_t readyInC(void) {
  return ready;
}

int32_t cellAt(void *p) {
  return *(int *)p;
}

int main(void) {
  return run();
}
