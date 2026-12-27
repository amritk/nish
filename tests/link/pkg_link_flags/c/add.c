// WP99 S11: SCALE and NOTE are `defines`, and scale.h is in an `includeDirs` entry.
#include <scale.h>
int pkg_link_add(int a, int b) { return (a + b) * SCALE + BIAS + (int)sizeof(NOTE); }
