#pragma once
// Names a Nish module cannot spell as C++ does, or that its own code uses.
class Lent {
public:
  explicit Lent(char c);
  int with(const Lent &other);
};
namespace n {
struct Lent {
  Lent();
  int with(const n::Lent &other);
};
struct Result {
  Result();
  void dispose();
  int self(int self);
  int ptr();
  int class_(int function, int let);
};
void await(int await_);
int constructor();
int main(int count);
}
using n::constructor;
int read(const Lent &self);
int delete_all(const char *error, const char *self, int made, bool result);
int newLent(int a);
int Ok(int a);
int _low(int a);
class Function {
public:
  Function();
};
