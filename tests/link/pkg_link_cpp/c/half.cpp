#include <stdexcept>

static int half(int n) {
  if (n % 2 != 0) throw std::invalid_argument("odd");
  return n / 2;
}

extern "C" int pkg_link_half(int n) noexcept {
  try {
    return half(n);
  } catch (const std::exception &) {
    return -1;
  }
}
