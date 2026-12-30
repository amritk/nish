/*
 * Facts of a C record that change how clang passes it and that its class does
 * not say: each function that takes one by value is left out, with its reason,
 * and the record is still bound for a call through a pointer.
 */

#define NISH_TAG(field, value) __attribute__((annotate("nish:tag(" #field ", " #value ")")))

/* An unnamed bitfield in a union is a member to clang: on AArch64 no float register takes the union. */
union padded_float { float f; int : 32; };
int padded_float_use(union padded_float u);
struct holds_padded { union padded_float u; };
int holds_padded_use(struct holds_padded v);
struct anonymous_padded { union { float f; int : 32; }; };
int anonymous_padded_use(struct anonymous_padded v);
/* In a struct it is padding, which changes nothing. */
struct float_then_bits { float a; int : 32; };
int float_then_bits_use(struct float_then_bits v);

/* It takes no register the integers and floats beside it would not. */
union reg { unsigned raw; struct { unsigned a : 3; unsigned : 5; unsigned b : 8; }; };
int reg_use(union reg v);
/* One of no width is no member anywhere. */
union no_width { float f[2]; struct { float a; int : 0; float b; }; };
int no_width_use(union no_width v);

/* The members of an anonymous struct or union join the class around it, so its alignment is lost unless one of them has it. */
struct __attribute__((packed)) off_its_place { int a; struct { int x __attribute__((aligned(8))); }; };
int off_its_place_use(struct off_its_place v);
struct __attribute__((packed)) deeper_off { short a; struct { union { int x; struct { short y; } __attribute__((aligned(8))); }; }; };
int deeper_off_use(struct deeper_off v);
/* One with nothing in it has an alignment too, and no member to say it. */
struct __attribute__((packed)) empty_off { int a; struct { } __attribute__((aligned(16))); };
int empty_off_use(struct empty_off v);
/* On its place, or in more bytes than two registers hold, it changes nothing. */
struct on_its_place { long long a; struct { int x __attribute__((aligned(8))); }; };
int on_its_place_use(struct on_its_place v);
struct __attribute__((packed)) off_in_memory { int a; struct { int x __attribute__((aligned(8))); }; long long b; };
int off_in_memory_use(struct off_in_memory v);
/* A member with the alignment says it. */
struct __attribute__((packed)) off_and_shown { int a; struct { long long x; }; };
int off_and_shown_use(struct off_and_shown v);
struct anonymous_aligned { long long a; struct __attribute__((aligned(16))) { long long b; }; };
int anonymous_aligned_use(struct anonymous_aligned v);
struct aligned_after { struct { int b; } __attribute__((aligned(16))); };
int aligned_after_use(struct aligned_after v);
struct holds_anonymous { struct anonymous_aligned a; };
int holds_anonymous_use(struct holds_anonymous v);

/* Its place can be right and the struct around it aligned to less, which another struct then puts off its place. */
struct __attribute__((packed)) order_only { struct { int x __attribute__((aligned(8))); }; int b; };
struct holds_order { int c; struct order_only o; };
int holds_order_use(struct holds_order v);
/* clang's layouts name an anonymous one by its place in the header, which is one place for all that a macro writes. */
#define TWO_AT_ONE_PLACE struct { int x; }; struct { long long y; };
struct from_macro { TWO_AT_ONE_PLACE };
int from_macro_use(struct from_macro v);

/* AArch64 passes up to four floats in float registers, unless a record among them has padding. */
union padded_by_field { float f[2]; struct { float a __attribute__((aligned(8))); }; };
int padded_by_field_use(union padded_by_field v);
struct aligned_pair { float x, y; } __attribute__((aligned(8)));
union padded_by_type { float f[4]; struct { float a; struct aligned_pair b; }; };
int padded_by_type_use(union padded_by_type v);
/* Four floats with none, and an integer that keeps them all out of float registers. */
union unpadded { float f[4]; struct { float a, b; struct aligned_pair c; }; };
int unpadded_use(union unpadded v);
union padded_integer { int i[2]; struct { float a __attribute__((aligned(8))); }; };
int padded_integer_use(union padded_integer v);

/* AArch64 asks how the fields are aligned once packed, and the class says what their types are aligned to. */
struct __attribute__((aligned(16))) four_floats { float m[4]; };
struct __attribute__((packed, aligned(16))) packs_aligned { struct four_floats v; };
int packs_aligned_use(struct packs_aligned v);
struct __attribute__((aligned(16))) keeps_aligned { struct four_floats v; };
int keeps_aligned_use(struct keeps_aligned v);
struct __attribute__((packed, aligned(16))) packs_natural { float m[4]; };
int packs_natural_use(struct packs_natural v);

/* An unnamed bitfield aligns the struct on some targets, and its class cannot say it is what did. */
struct __attribute__((aligned(16))) bits_align { int a; int : 3; };
int bits_align_use(struct bits_align v);
struct __attribute__((aligned(16))) anonymous_bits { struct { int a; int : 3; }; };
int anonymous_bits_use(struct anonymous_bits v);

/* C passes a transparent union as its first member. */
typedef union { int i; float f; } either_number __attribute__((transparent_union));
int either_number_use(either_number n);
int either_number_at(either_number *n);

/* A tagged union has no class of its own to say it either. */
enum shape_tag { SHAPE_F, SHAPE_G };
struct shape_bits {
  int type;
  union { int f NISH_TAG(type, SHAPE_F); float g NISH_TAG(type, SHAPE_G); int : 32; } data;
};
int shape_bits_use(struct shape_bits s);
struct __attribute__((packed)) shape_off {
  int type;
  union __attribute__((aligned(8))) { int f NISH_TAG(type, SHAPE_F); float g NISH_TAG(type, SHAPE_G); } data;
};
int shape_off_use(struct shape_off s);

/* Nish ends the union on the alignment of its members, which is past the end of a packed one. */
struct shape_wide { long long f; };
struct shape_narrow {
  int type;
  union __attribute__((packed)) {
    struct shape_wide f NISH_TAG(type, SHAPE_F);
    float g[3] NISH_TAG(type, SHAPE_G);
  } data;
  int after;
};
int shape_narrow_use(struct shape_narrow *s);

/* A pointer typedef and an enum can carry the attribute as any typedef can. */
typedef int *aligned_pointer __attribute__((aligned(16)));
struct holds_aligned_pointer { aligned_pointer p; };
typedef int (*aligned_call)(int) __attribute__((aligned(16)));
struct holds_aligned_call { aligned_call call; };
enum __attribute__((aligned(16))) aligned_enum { ALIGNED_ENUM_A };
struct holds_aligned_enum { enum aligned_enum e; };
/* A pointer to either is as wide and as aligned as any other. */
struct points_at_aligned { enum aligned_enum *e; aligned_pointer *p; };
int pointers_use(struct holds_aligned_pointer *, struct holds_aligned_call *, struct holds_aligned_enum *,
                 struct points_at_aligned *);
