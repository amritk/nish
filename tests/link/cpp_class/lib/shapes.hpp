#pragma once
#include <cstdint>
#include <stdexcept>
#include <string>

#define SHAPE_SIDES 4

namespace shapes {

enum class Unit { Pixel, Inch = 96 };

/// Anything with an area.
class Shape {
public:
  virtual ~Shape() = default;
  /// The area, in square pixels.
  virtual double area() const = 0;
};

/** A box that is `width` pixels by `height`. */
class Box : public Shape {
public:
  /** Throws `std::invalid_argument` when a side is negative. */
  Box(int width, int height);
  explicit Box(const char *square);
  /** Makes a second box like `other`. */
  Box(const Box &other);
  ~Box() override;

  double area() const override;
  int width() const { return width_; }
  /** Adds `by` to both sides. Throws when a side would be negative. */
  void grow(int by);
  void grow(int by, Unit unit);
  /** Throws an `int`, which no `std::exception` is. */
  void fail() const;
  /** Throws an exception whose message is longer than the shim keeps. */
  void ramble() const;
  const char *label() const;
  void rename(const char *label);
  Box &reset();
  bool operator==(const Box &other) const;
  bool operator<(const Box &other) const;

  static std::int64_t alive();
  /** The width of `a` and `b` side by side. */
  static int across(const Box &a, const Box &b);

  int padding = 0;

private:
  int width_;
  int height_;
  std::string label_;
};

/** How much wider `a` is than `b`. */
int wider(const Box &a, const Box *b);
/** Throws `std::out_of_range` for a `sides` that is not `SHAPE_SIDES`. */
std::uint32_t corners(std::uint32_t sides);

template <typename T> T twice(T value) { return value + value; }

} // namespace shapes
