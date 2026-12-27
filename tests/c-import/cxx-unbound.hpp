#pragma once
// What c-import does not bind in a C++ header, each with its reason.
extern int glob;
int (*pick(int which))(int);
int fn(int (*callback)(int));
int sum(const int *values, int count);
int fill(int values[4]);
void bump(int &value);
int variadic(const char *format, ...);
long double wide();
__int128 big();
volatile int *shared();
template <class T> T twice(T value);
template <class T> struct Box { T value; };
int unbox(const Box<int> &box);
typedef struct { int x; } Anon;
struct Forward;
int take(Forward *forward);

namespace n {
struct Whole {
  Whole();
  Whole copy() const;
  Whole *next();
  Whole &operator=(const Whole &other);
  int operator()(int by);
  operator int() const;
  template <class T> T cast() const;
  int moved() &&;
  static int count;
  int field;
  union { int either; float other; };
  template <class T> friend int befriended(const T &value);
protected:
  void prot();
private:
  void priv();
};
int store(Whole *whole);
int by_value(Whole whole);
struct Derived : Whole { using Whole::Whole; using Whole::prot; int extra(); };
struct Virtual : virtual Whole { Virtual(); };
struct Abstract { virtual ~Abstract(); virtual int area() const = 0; };
struct NoDestructor { NoDestructor(); ~NoDestructor() = delete; };
struct PrivateDestructor { PrivateDestructor(); private: ~PrivateDestructor(); };
struct ThrowingDestructor { ThrowingDestructor(); ~ThrowingDestructor() noexcept(false); };
class NoConstructor { NoConstructor(); public: int z(); };
namespace detail {
int hidden();
extern int gauge;
struct Known { Known(); };
struct Status { Status(); };
int Status(int code);
int Status(long code);
enum class Level { low, high };
enum class Shade { dark, light };
}
using detail::hidden;
using detail::gauge;
using detail::Known;
using detail::Status;
using enum detail::Level;
struct Leveled { Leveled(); using enum detail::Shade; };
static union { int first; float second; };
Whole operator+(const Whole &a, const Whole &b);
}

// A reference to an object that is not the one the call was made on.
struct Tree {
  Tree();
  const Tree &larger(const Tree &other) const;
  Tree &root() const;
  const Tree &frozen();
  Tree &grow(int by);
};

// Comparisons whose left side is copied, moved from or no class.
struct ByValue { ByValue(); };
bool operator==(ByValue a, ByValue b);
bool operator<(ByValue *a, const ByValue &b);
struct Moved { Moved(); };
bool operator==(Moved &&a, const Moved &b);
struct FriendByValue { FriendByValue(); friend bool operator==(FriendByValue a, FriendByValue b); };
struct Twice { Twice(); friend bool operator==(const Twice &a, const Twice &b); };
bool operator==(const Twice &a, const Twice &b);

// A friend that only shares its name with a function of the namespace.
struct Friendly { Friendly(); friend int dist(const Friendly &a); friend int early(int x); };
struct Friendlier { Friendlier(); friend int dist(const Friendly &a); };
int dist(int x);
int early(int x);

// Inside a class and those that inherit it, its own name is the class.
using Count = signed char;
namespace lib {
struct Count { Count(long value); enum Kind { One }; };
}
struct Counted : lib::Count {
  static long take(Count count);
  static long kind(Count::Kind kind);
};
long count(Count count);

int gone(int x) = delete;

// Two bases have the method, so clang refuses the call for `Both` alone.
struct Left { Left(); int side(); };
struct Right { Right(); int side(); };
struct Both : Left, Right { Both(); };

struct Node { Node(); const Node &next() const; Node &next(); };

// clang refuses the method for the class whose own member hides it.
struct Hid { Hid(); int size() const; };
struct Sub : Hid { Sub(); enum { size }; };
