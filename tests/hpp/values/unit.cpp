// WP99 S18: one program from two standards. Compiled twice, once as C++17 and
// once as C++23 with UNIT_MAIN: where the library has std::expected the two
// lay a result out differently, so each has to keep its own `lib::half`.
#include "lib.hpp"

#include <cstdio>

int fresh(int n);
int old(int n);

// Built at -O0: the calls stay calls, and the linker keeps one of each name.
int UNIT(int n) {
  auto half = lib::half(n);
  return half.has_value() ? *half : -static_cast<int>(half.error().size());
}

#ifdef UNIT_MAIN
int main() {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  std::printf("%d %d %d %d\n", old(8), fresh(8), old(7), fresh(7));
  return 0;
}
#endif
