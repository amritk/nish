#pragma once
// A C++ header whose every declaration binds (WP99 S19).
#define CXX_VERSION 3
#define CXX_NAME "cxx"

/** Adds one, or throws. */
int bump(int by);
extern "C" int plain_c(int by);
enum { ANON_A = 3, ANON_B };
using Real = double;

namespace geo {
enum class Mode : unsigned char { Fast, Exact = 4 };
enum Colour { Red, Green = 7 };
const char *name_of(Mode mode);
const char *name_of(Colour colour);
bool near(const Real &a, const Real &b);
void reset();

/** A named count. */
class Counter {
public:
  /** Counts from nothing. */
  Counter();
  explicit Counter(int start, const char *label = nullptr);
  Counter(const Counter &other);
  virtual ~Counter();

  /** The count so far. */
  int count() const;
  /** Moves the count and gives the counter back. */
  Counter &add(int by);
  Counter &add(double by);
  virtual const char *label() const;
  void rename(const char *label);
  Mode mode() const;
  void setMode(Mode mode);
  bool operator==(const Counter &other) const;
  static int live();
  /** Both forms read, so the `const` one binds. */
  int peek() const;
  int peek();

private:
  int count_;
};
bool operator<(const Counter &a, const Counter &b);
int total(const Counter &a, const Counter *b);
void merge(Counter &into, const Counter &from);

inline namespace v1 {
struct Derived : Counter {
  Derived();
  int count() const;
  int extra(long wide, unsigned long long wider, signed char small, short half, float f);
};
}
struct Outer {
  Outer();
  struct Inner {
    explicit Inner(int value);
    int get() const;
  };
};
}
