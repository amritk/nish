#include "shapes.hpp"
#include <cmath>
#include <stdexcept>
int area(int width, int height) { return width * height; }
int side(int area) {
  if (area < 0) throw std::runtime_error("no side");
  return static_cast<int>(std::sqrt(area));
}
