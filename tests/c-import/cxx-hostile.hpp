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
