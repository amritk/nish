/* Keeps the callback past the call that registered it. */
#include <stdint.h>

static void (*kept)(int32_t);

void cb_keep(void (*f)(int32_t)) {
  kept = f;
  kept(1);
}

void cb_fire_kept(void) { kept(2); }
