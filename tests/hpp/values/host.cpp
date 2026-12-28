// WP99 S18: text, buffers, enums, structs and results across lib.hpp. Reads a
// result only through what std::expected and nish::result both have.
#include "lib.hpp"

#include <array>
#include <cstdio>
#include <optional>
#include <string>
#include <string_view>
#include <type_traits>
#include <vector>

static void show(const char *what, std::string_view text) {
  std::printf("%s %zu", what, text.size());
  for (char c : text) {
    if (c == '\0') {
      std::printf(" \\0");
    } else {
      std::printf(" %c", c);
    }
  }
  std::printf("\n");
}

// A buffer the library may write to is no span of const, nullable or not.
static_assert(std::is_same_v<decltype(std::declval<nish::result<void, int> &>().error()), int &>);
static_assert(std::is_same_v<decltype(std::declval<nish::result<void, int>>().error()), int &&>);
static_assert(std::is_same_v<decltype(&lib::twiceIfAny), void (*)(std::optional<nish::span<double>>)>);

int main() {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);

  // No NUL after the view: the byte there is 'X', which strlen would count.
  const char bytes[] = {'a', 'b', 'c', 'X', 'Y'};
  show("cut", lib::same(std::string_view(bytes, 3)));
  // A NUL inside it: strlen would stop there.
  const std::string_view holed("a\0b", 3);
  show("nul", lib::same(holed));
  std::printf("sum %d %d\n", lib::byteSum(std::string_view(bytes, 3)), lib::byteSum(holed));
  show("empty", lib::same(std::string_view()));
  show("literal", lib::joined("ab", std::string("cd")));
  std::printf("maybe %d\n", lib::maybeText(std::nullopt).has_value());
  show("maybe", *lib::maybeText(holed));

  const std::vector<std::int32_t> many = {1, 2, 3};
  const std::int32_t plain[] = {4, 5};
  std::printf("total %lld %lld %lld\n", static_cast<long long>(lib::total(many)),
              static_cast<long long>(lib::total(plain)),
              static_cast<long long>(lib::total(std::array<std::int32_t, 1>{{6}})));
  std::printf("total none %lld\n", static_cast<long long>(lib::total({})));
  // Lent, not copied: the library writes the caller's elements.
  std::vector<double> halves = {0.5, 1.5};
  lib::twice(halves);
  std::printf("twice %g %g\n", halves[0], halves[1]);
  lib::twiceIfAny(nish::span<double>(halves));
  lib::twiceIfAny(std::nullopt);
  std::printf("twice %g %g\n", halves[0], halves[1]);
  nish::span<std::int32_t> up = lib::countUp(4);
  std::printf("up %zu:", up.size());
  for (std::int32_t n : up) {
    std::printf(" %d", n);
  }
  std::printf("\n");
  const std::vector<std::uint8_t> raw(7);
  std::printf("length %d %d\n", lib::lengthOr(nish::span<const std::uint8_t>(raw), -1), lib::lengthOr(std::nullopt, -1));

  std::printf("flip %d\n", lib::flip(Shade_Dark) == Shade_Light);
  std::printf("negate %d %d\n", lib::negate(true), lib::negate(false));
  std::printf("point %g\n", lib::lengthSquared(lib::makePoint(3, 4)));

  auto half = lib::half(8);
  std::printf("half %d %d %d\n", static_cast<bool>(half), *half, half.value_or(-1));
  auto odd = lib::half(7);
  std::printf("odd %d %d\n", odd.has_value(), odd.value_or(-1));
  show("odd", odd.error());
  show("word", lib::firstWord("two words").value());
  std::printf("word %d\n", lib::firstWord("single").error());
  std::printf("positive %d\n", lib::checkPositive(1).has_value());
  show("positive", lib::checkPositive(0).error());
  std::printf("evens %d\n", (*lib::evens(3))[2]);
  std::printf("evens %d\n", lib::evens(-1).error() == Shade_Light);
  return 0;
}
