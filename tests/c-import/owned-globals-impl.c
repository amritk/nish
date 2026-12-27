/* The C behind owned-globals.h, for the round trip in the suite: each answer
   needs its argument and its result at the declared width and sign. */
#include "owned-globals.h"
#include <stdio.h>
struct meter meter_zero;
static struct meter shared = {-300};
struct meter *meter_default = &shared;
struct meter *_Nonnull const meter_fixed = &shared;
int meter;
short narrow_inline = -2;
signed char HALF_macro = -3;
struct meter *meter_new(signed char low) {
  setvbuf(stdout, NULL, _IONBF, 0);
  struct meter *m = malloc(sizeof *m);
  m->level = low;
  return m;
}
void meter_free(struct meter *m) {
  printf("free %d\n", m->level);
  free(m);
}
short meter_add(struct meter *m, signed char by, short more) { return m->level = (short)(m->level + by + more); }
signed char meter_low(const struct meter *m) { return (signed char)m->level; }
_Bool meter_above(const struct meter *m, short than, _Bool or_equal) {
  return m->level > than || (or_equal && m->level == than);
}
char meter_letter(const struct meter *m, char base) { return (char)(base + (m->level < 0)); }
int meter_read(const struct meter *m, short *level) { return *level = m->level; }
void meter_scrap(struct meter *m) { free(m); }
void meter_keep(struct meter *m) { free(m); }
