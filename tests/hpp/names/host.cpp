// WP99 S18: calls lib.ts's awkwardly named exports. What the C header spells
// with a `_` keeps it here; a method the class's own member hides gets one.
#include "lib.hpp"

#include <cstdio>

extern "C" void *raw_open(void) { return new int(0); }
extern "C" void raw_close(void *p) {
  std::printf("close\n");
  delete static_cast<int *>(p);
}

int main() {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  lib::Box box = lib::makeBox(1);
  std::printf("methods %d %d %d %d %d\n", box.delete_(), box.get__(), box.get_(), box.release_(), box.Box_());
  lib::nish_struct_size_t size = lib::makeSize();
  std::printf("size %d\n", static_cast<bool>(size));
  std::printf("keywords %d %d %d\n", lib::template_(1), lib::concept_(2), lib::co_await_(3, 4));
  std::printf("parameters %d\n", lib::parameters(1, "ab", 3, 4, 5));
  std::printf("box %d\n", lib::box(box, 6));
  std::printf("wide %d\n", lib::wcsIndexOf(6));
  std::int32_t cells[] = {7, 8};
  std::uint8_t bytes[] = {9};
  std::printf("widths %d %d\n", lib::widths(true, 0.5, bytes, cells)[0], lib::heights(true, cells));
  std::printf("helpers %c %c %d %d %c\n", lib::str("a")[0], (*lib::text("b"))[0], lib::array(cells)[0],
              (*lib::view(nish::span<std::int32_t>(cells)))[1], lib::panic("c").error()[0]);
  return 0;
}
