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

/* The attribute of an anonymous struct or union is lost where its members join the class around it. */
struct anonymous_aligned { long long a; struct __attribute__((aligned(16))) { long long b; }; };
int anonymous_aligned_use(struct anonymous_aligned v);
struct aligned_after { struct { int b; } __attribute__((aligned(16))); };
int aligned_after_use(struct aligned_after v);
struct aligned_floats { float a; struct __attribute__((aligned(16))) { float b; }; };
int aligned_floats_use(struct aligned_floats v);
struct aligned_union { union __attribute__((aligned(16))) { int i; float f; }; };
int aligned_union_use(struct aligned_union v);
struct deeper_aligned { struct { struct __attribute__((aligned(16))) { int b; }; }; };
int deeper_aligned_use(struct deeper_aligned v);
struct holds_anonymous { struct anonymous_aligned a; };
int holds_anonymous_use(struct holds_anonymous v);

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
struct shape {
  int type;
  union { float f NISH_TAG(type, SHAPE_F); float g NISH_TAG(type, SHAPE_G); int : 32; } data;
};
int shape_use(struct shape s);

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
