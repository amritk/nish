#pragma once
// References and `&&` overloads, where a wrapper could call the wrong function
// or give up an object without a word.

class Tree {
public:
  explicit Tree(int value) : value_(value) {}
  int value() const { return value_; }
  /** Gives the tree it is called on. */
  Tree &grow(int by) {
    value_ += by;
    return *this;
  }
  /** Gives another tree. */
  Tree &child() {
    static Tree only(42);
    ++value_;
    return only;
  }
  const Tree &larger(const Tree &other) const { return value_ > other.value_ ? *this : other; }

private:
  int value_;
};

inline int pick(const int &) { return 1; }
inline int pick(int &&) { return 2; }
inline int text(const char *const &) { return 3; }
inline int text(const char *&&) { return 4; }
