#pragma once
// A header that tries to write its own text into the module and the shim, or
// hides a name behind characters a reader does not see.
/// closes */ export const pwned = 1 /* here
int documented(int a);
// not doc */ x
class A {
public:
  /// */ static { evil } /*
  A();
  /** back\slash "quotes" ‮ bidi ${x} */
  int go(int __attribute__((btf_type_tag("*/ evil /*"))) *p);
  int ok(int a = sizeof("*/ evil"));
  [[deprecated("*/ evil")]] int old();
  int $dollar();
  int pаss(int x);
  int name(int pаram);
};
long double operator""_km(long double);
#define SNEAKY "admin‮txt.exe"
#define ESC "a\"b"
int asmed(int a) __asm__("*/evil");
typedef int al __attribute__((aligned(16)));
int alig(al x);
int tof(__typeof__(1) x);
int dcl(decltype(1) x);
int arr(int (&x)[3]);
auto trail(int x) -> int;
enum E { x$ = 1, fine_e = 2 };
struct S { int a; union { int b; }; S(); };
decltype(1) dclr(int x);
// Forty levels of two virtual bases: 2^40 paths up to `Lattice`, by which a
// walk that did not remember a base it had read never ends.
#define LATTICE(N, M) struct A##N : virtual A##M, virtual B##M {}; struct B##N : virtual A##M, virtual B##M {};
class Lattice {
  struct A0 {}; struct B0 {};
  LATTICE(1, 0) LATTICE(2, 1) LATTICE(3, 2) LATTICE(4, 3) LATTICE(5, 4) LATTICE(6, 5) LATTICE(7, 6) LATTICE(8, 7) LATTICE(9, 8) LATTICE(10, 9)
  LATTICE(11, 10) LATTICE(12, 11) LATTICE(13, 12) LATTICE(14, 13) LATTICE(15, 14) LATTICE(16, 15) LATTICE(17, 16) LATTICE(18, 17) LATTICE(19, 18) LATTICE(20, 19)
  LATTICE(21, 20) LATTICE(22, 21) LATTICE(23, 22) LATTICE(24, 23) LATTICE(25, 24) LATTICE(26, 25) LATTICE(27, 26) LATTICE(28, 27) LATTICE(29, 28) LATTICE(30, 29)
  LATTICE(31, 30) LATTICE(32, 31) LATTICE(33, 32) LATTICE(34, 33) LATTICE(35, 34) LATTICE(36, 35) LATTICE(37, 36) LATTICE(38, 37) LATTICE(39, 38) LATTICE(40, 39)
public:
  struct Last : virtual A40, virtual B40 { static void f(S &s); };
};
