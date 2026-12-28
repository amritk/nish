#include "shapes.hpp"

#include <cstdlib>

namespace shapes {

static std::int64_t alive_count = 0;

static int checked(int side) {
  if (side < 0) {
    throw std::invalid_argument("a side is negative: " + std::to_string(side));
  }
  return side;
}

static int parsed(const char *text) {
  if (*text < '0' || *text > '9') {
    throw std::invalid_argument(std::string("not a number: ") + text);
  }
  return std::atoi(text);
}

Box::Box(int width, int height) : width_(checked(width)), height_(checked(height)) { ++alive_count; }
Box::Box(const char *square) : Box(parsed(square), parsed(square)) {}
Box::Box(const Box &other) : width_(other.width_), height_(other.height_), label_(other.label_) { ++alive_count; }
Box::~Box() { --alive_count; }

double Box::area() const { return static_cast<double>(width_) * height_; }

void Box::grow(int by) {
  const int width = checked(width_ + by);
  height_ = checked(height_ + by);
  width_ = width;
}

void Box::grow(int by, Unit unit) { grow(unit == Unit::Inch ? by * 96 : by); }
void Box::fail() const { throw 7; }
void Box::ramble() const {
  std::string text;
  while (text.size() < 5000) {
    text += "\xc3\xa9"; // é, so that a cut can fall inside a character
  }
  throw std::runtime_error("x" + text);
}
const char *Box::label() const { return label_.empty() ? nullptr : label_.c_str(); }
void Box::rename(const char *label) { label_ = label; }
Box &Box::reset() {
  width_ = height_ = 0;
  return *this;
}
bool Box::operator==(const Box &other) const { return width_ == other.width_ && height_ == other.height_; }
bool Box::operator<(const Box &other) const { return area() < other.area(); }
std::int64_t Box::alive() { return alive_count; }
int Box::across(const Box &a, const Box &b) { return checked(a.width_) + b.width_; }

int wider(const Box &a, const Box *b) { return a.width() - b->width(); }

std::uint32_t corners(std::uint32_t sides) {
  if (sides != SHAPE_SIDES) {
    throw std::out_of_range("not a box");
  }
  return sides;
}

} // namespace shapes
