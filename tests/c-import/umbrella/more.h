#include "base.h"

/** The most a filter takes. */
#define MORE_FILTERS (BASE_CHECK_MAX / 16)

/** What more_fill writes. */
struct more_info {
  int kind;
  double ratio;
};

/** Fills `info`. */
base_code more_fill(struct more_info *info);

/** Twice `n`. */
int base_twice(int n);

void more_callback(void (*fn)(int));
