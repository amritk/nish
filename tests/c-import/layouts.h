#include <stdbool.h>
/* The layouts a declare class says with markers (WP99 S6), as clang lays them out. */

/** Bitfields that share a word, with padding and a unit of their own. */
struct bits {
  unsigned ready : 1;
  int level : 7;
  unsigned : 4;
  unsigned long long wide : 40;
  unsigned : 0;
  bool on : 1;
  unsigned char raw;
};
enum mode { MODE_OFF, MODE_ON, MODE_AUTO };
enum shift { SHIFT_DOWN = -1, SHIFT_UP = 1 };
/* clang reads the first as unsigned and the second as signed. */
struct enum_bits { enum mode m : 2; enum shift s : 2; };
/* A bitfield under a packed attribute may cross a byte. */
struct __attribute__((packed)) packed_bits { unsigned char tag; unsigned a : 5; unsigned b : 13; short s; };

/** A union: each member at offset 0, its size the largest's. */
union value { int i; double d; unsigned char raw[12]; };
/* A pointer in a union is left out, and so is a struct holding one. */
struct holds_pointer { const char *name; int length; };
union mixed { int i; void *p; struct holds_pointer h; };
/* Nothing of it can be read, so the struct around it goes without. */
union pointers { void *p; const char *name; };
struct around { int kind; union pointers u; int tail; };

/** Members of an anonymous struct and union are the outer struct's own. */
struct anonymous {
  int kind;
  union {
    int whole;
    struct { short low; short high; };
    float real;
  };
  struct { int x, y; };
  int last;
};
/** A nameless type is named after the field it is the type of. */
struct nameless {
  struct { int line, column; } start;
  union { int i; float f; struct { char c; } deep; } data;
  union { void *p; } left;
};

/* `outer_field` is taken by a tag, an enumerator, a macro and another nameless struct. */
struct clash_tag { int x; };
struct clash { struct { int a; } tag; struct { int b; } num; struct { int c; } mac; struct { int f; } a_b; };
enum { clash_num = 3 };
#define clash_mac 4
struct clash_a { struct { int d; } b; };

/* No class says these: over 4096 bytes of alignment, and no member at all. */
struct __attribute__((aligned(8192))) far { int x; };
struct only_padding { int : 3; };

/* The runtime's prefix, which no class takes: the names made from the struct's leave it. */
struct nish_owned { struct { int q; } inner; union { int a; float b; } data; };
struct holds_owned { struct nish_owned owned; };

/* By value: what crosses whole does, what a class leaves out or cannot say does not. */
union value value_twice(union value v);
struct bits bits_flip(struct bits b);
struct around around_make(void);
struct outer_around { struct around a; };
int outer_around_use(struct outer_around o);
struct field_aligned { int x __attribute__((aligned(16))); };
int field_aligned_use(struct field_aligned f);
/* The attribute on the whole struct raises both together, so it crosses; on a field of eight it says nothing new. */
struct __attribute__((aligned(16))) over_aligned { long long a, b; };
int over_aligned_use(struct over_aligned v);
struct field_aligned8 { int x __attribute__((aligned(8))); };
int field_aligned8_use(struct field_aligned8 v);
/* Two reasons not to cross, of which the first is told. */
struct two_reasons { union mixed m; struct around a; };
int two_reasons_use(struct two_reasons v);
/* A pointer to a record and to a function are pointers in a union too, however deep. */
struct holds_call { int (*call)(int); };
union pointed { int i; struct holds_pointer *h; int (*call)(int); struct holds_call c; };
/* The alignment of a field inside an anonymous struct is the outer struct's, whichever comes first. */
struct inner_aligned { struct { int a __attribute__((aligned(16))); }; int b; };
struct outer_aligned { int a __attribute__((aligned(16))); struct { int b; }; };
int inner_aligned_use(struct inner_aligned v);
int outer_aligned_use(struct outer_aligned v);
/* Two anonymous types deep, a pointer still shares its bytes. */
struct deep_pointer { int k; union { int a; struct { void *p; int n; }; }; };
struct deep_union { struct { union { int a; void *q; }; int after; }; };
/* A macro of a field's name, and of a tag's, which comes after them. */
struct late_macro { struct { int a; } inner; union { int i; float f; } data; };
#define late_macro broken(
#define inner broken(
/* An alignment the bitfield's type brings along. */
typedef unsigned aligned_word __attribute__((aligned(16)));
struct aligned_bits { aligned_word a : 3; int b; };
/* One byte past the most a class can say. */
struct huge { union { int a; float b; } head; char rest[134217729]; };
union whole_huge { int a; char rest[134217729]; };
#undef late_macro
#undef inner
int more_use(struct inner_aligned *, struct outer_aligned *, union pointed *, struct deep_pointer *,
             struct deep_union *, struct late_macro *, struct aligned_bits *, struct huge *, union whole_huge *);
int layouts_use(struct bits *, struct enum_bits *, struct packed_bits *, union value *, union mixed *, struct around *,
                struct anonymous *, struct nameless *, struct clash *, struct clash_a *, struct far *,
                struct only_padding *, struct nish_owned *, struct holds_owned *);
