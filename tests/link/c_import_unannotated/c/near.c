#include "near.h"
#include "../vendor/tally.h"
unsigned near_sum(const unsigned char *data, size_t len) { return tally_sum(data, len); }
