#include <string>

extern "C" int pkg_link_length(int n) noexcept {
  return static_cast<int>(std::string(static_cast<std::size_t>(n * SCALE), 'x').size());
}
