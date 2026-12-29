/* Unions whose header says which value of a tag means each member (WP99 S6). */
#define NISH_TAG(field, value) __attribute__((annotate("nish:tag(" #field ", " #value ")")))

enum tagged_kind {
  TAGGED_KEY = 3,
  TAGGED_NEG = -2,
  TAGGED_TXT = 700,
  TAGGED_PTR = 8,
  TAGGED_BUF = 9,
  TAGGED_KEY_AGAIN = 10,
  TAGGED_SELF = 11
};

struct tagged_key { int code; unsigned char at; };

/** The tag stands before the union, and `key` has two values. */
struct tagged_event {
  enum tagged_kind type;
  union {
    struct tagged_key key NISH_TAG(type, TAGGED_KEY) NISH_TAG(type, TAGGED_KEY_AGAIN);
    double neg NISH_TAG(type, TAGGED_NEG);
    long long txt NISH_TAG(type, TAGGED_TXT);
    /* An interface holds no pointer and no array, so a class of one field does. */
    const char *name NISH_TAG(type, TAGGED_PTR);
    char buf[24] NISH_TAG(type, TAGGED_BUF);
    /* Nothing says when it is there. */
    float unmarked;
  } data;
  int after;
};

/** The tag of a C11 anonymous union, after it, with a member of the name the module would make up. */
struct tagged_anonymous {
  union {
    int whole NISH_TAG(kind, TAGGED_KEY);
    float real NISH_TAG(kind, TAGGED_TXT);
    int kind_too NISH_TAG(kind, TAGGED_SELF);
  };
  int by_kind;
  short kind;
};

/** A union with a name is a class of its own too, for where it stands alone. */
union tagged_named {
  int i NISH_TAG(which, TAGGED_KEY);
  double d NISH_TAG(which, TAGGED_BUF);
};
struct tagged_holds_named { unsigned char which; union tagged_named u; };

/* A value the tag cannot hold leaves its member out. */
struct tagged_narrow {
  signed char type;
  union {
    int a NISH_TAG(type, TAGGED_KEY);
    int b NISH_TAG(type, TAGGED_PTR);
    int c NISH_TAG(type, TAGGED_TXT);
  } data;
};

/* The last value each integer type holds, and the first it does not. */
enum tagged_bound {
  AT_LOW_8 = -128, UNDER_8 = -129, AT_TOP_8 = 127, OVER_8 = 128,
  AT_LOW_16 = -32768, UNDER_16 = -32769, AT_TOP_16 = 32767, OVER_16 = 32768,
  AT_TOP_U8 = 255, OVER_U8 = 256, AT_TOP_U16 = 65535, OVER_U16 = 65536,
  AT_ZERO = 0, UNDER_ZERO = -1, AT_TOP_32 = 2147483647
};
#define BOUNDS(name, type, low, under, top, over) \
  struct name { \
    type tag; \
    union { int a NISH_TAG(tag, low); int b NISH_TAG(tag, under); int c NISH_TAG(tag, top); int d NISH_TAG(tag, over); } of; \
  }
BOUNDS(bounds_i8, signed char, AT_LOW_8, UNDER_8, AT_TOP_8, OVER_8);
BOUNDS(bounds_i16, short, AT_LOW_16, UNDER_16, AT_TOP_16, OVER_16);
BOUNDS(bounds_u8, unsigned char, AT_ZERO, UNDER_ZERO, AT_TOP_U8, OVER_U8);
BOUNDS(bounds_u16, unsigned short, AT_ZERO, UNDER_ZERO, AT_TOP_U16, OVER_U16);
BOUNDS(bounds_u32, unsigned, AT_ZERO, UNDER_ZERO, AT_TOP_32, OVER_U16);

/* The runtime's prefix, which no class takes: the names made from the struct's leave it. */
struct nish_event {
  int kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); float b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct holds_event { struct nish_event event; };
int bounds_use(struct bounds_i8 *, struct bounds_i16 *, struct bounds_u8 *, struct bounds_u16 *, struct bounds_u32 *,
               struct nish_event *, struct holds_event *);

/* No class holds these unions, and each struct goes without. */
struct tagged_bit_tag {
  int kind : 8;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct tagged_no_tag {
  int kind;
  union { int a NISH_TAG(type, TAGGED_KEY); int b NISH_TAG(type, TAGGED_PTR); } data;
};
struct tagged_wide_tag {
  long long kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct tagged_one {
  int kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); long double b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct tagged_inside {
  int kind;
  union { union tagged_named u; int other; } data;
};
/* The second union would lose its tag to the first. */
struct tagged_two {
  int kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } one;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } two;
};

/* The names the module makes up give way to the header's. */
struct tagged_clash_TAGGED_KEY { int x; };
struct tagged_clash_data_tag { int x; };
struct tagged_clash {
  int type;
  union { int type_ NISH_TAG(type, TAGGED_KEY); const char *value NISH_TAG(type, TAGGED_PTR); } data;
};

/* Another tool's annotations are not this import's, whatever they say. */
struct tagged_foreign {
  int kind;
  union {
    int a __attribute__((annotate("AnnotateAttr 0x1"))) NISH_TAG(kind, TAGGED_KEY);
    int b NISH_TAG(kind, TAGGED_PTR);
  } data;
};
int tagged_again(struct tagged_foreign *f) __attribute__((annotate("other")));
int tagged_again(struct tagged_foreign *f);

struct tagged_event tagged_give(void);
int tagged_take(struct tagged_holds_named v);
int tagged_use(struct tagged_event *e, struct tagged_anonymous *a, struct tagged_holds_named *n, struct tagged_narrow *w,
               struct tagged_bit_tag *b, struct tagged_no_tag *t, struct tagged_wide_tag *l, struct tagged_one *o,
               struct tagged_inside *i, struct tagged_two *d, struct tagged_clash *c,
               struct tagged_clash_TAGGED_KEY *ck, struct tagged_clash_data_tag *ct);

enum tagged_words { constructor = 77 };
/* Members no variant can carry, each beside two that one can. */
struct tagged_holds_long_double { long double x; };
struct tagged_reserved {
  int kind;
  union {
    int a NISH_TAG(kind, TAGGED_KEY);
    int b NISH_TAG(kind, TAGGED_PTR);
    unsigned bits : 3 NISH_TAG(kind, TAGGED_TXT);
    int kind NISH_TAG(kind, TAGGED_SELF);
    struct { int inside; };
    int c NISH_TAG(kind, constructor);
    int (*call)(int) NISH_TAG(kind, TAGGED_BUF);
    struct tagged_holds_long_double d NISH_TAG(kind, TAGGED_KEY_AGAIN);
  } data;
};
/* A field nish reserves the name of. */
struct tagged_eval { int kind; union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } eval; };
/* A typedef that aligns the union anew. */
typedef union tagged_named tagged_wide_named __attribute__((aligned(32)));
struct tagged_holds_wide { unsigned char which; tagged_wide_named u; };
/* A tag in an anonymous union, and one of a type nish has not. */
struct tagged_shared_tag {
  union { int kind; float other; };
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct tagged_float_tag {
  long double kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
/* A pointer to a tagged union has no tag beside it, and neither has each of an array. */
struct tagged_apart { int which; union tagged_named *at; union tagged_named each[2]; };
/* The union is eight bytes, where its largest member is five. */
struct tagged_rounded {
  unsigned char kind;
  union { char buf[5] NISH_TAG(kind, TAGGED_KEY); int n NISH_TAG(kind, TAGGED_PTR); } data;
  unsigned char after;
};
/* The largest member is one no variant carries. */
struct tagged_lost_largest {
  int kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); float b NISH_TAG(kind, TAGGED_PTR); char big[40]; } data;
};
struct tagged_rounded tagged_rounded_give(void);
int tagged_more(struct tagged_reserved *, struct tagged_eval *, struct tagged_holds_wide *, struct tagged_shared_tag *,
                struct tagged_float_tag *, struct tagged_apart *, struct tagged_rounded *, struct tagged_lost_largest *);
/* A union whose name is no ASCII identifier, and one whose payload is a struct nothing else names. */
struct tagged_unicode { int kind; union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } données; };
struct tagged_only_here { int x; };
struct tagged_payload {
  int kind;
  union { struct tagged_only_here a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
/* The payload's struct is defined where the member is. */
struct tagged_inline {
  int kind;
  union { struct tagged_inner { int x; } a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
/* Two unions, each with a tag of its own, one of which has the name made up for the other. */
struct tagged_twice {
  int kind;
  int other;
  union { int a NISH_TAG(other, TAGGED_KEY); int b NISH_TAG(other, TAGGED_PTR); } by_kind;
  union { int c NISH_TAG(kind, TAGGED_KEY); int d NISH_TAG(kind, TAGGED_PTR); };
};
/* A union that names itself as its tag. */
struct tagged_itself { int n; union { int a NISH_TAG(data, TAGGED_KEY); int b NISH_TAG(data, TAGGED_PTR); } data; };
/* A tag that is a union no class holds, after the union it is the tag of. */
struct tagged_late_float { int n; union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data; union { int *p; } kind; };
/* A payload that holds a pointer, in a union, and one that does not cross by value. */
union tagged_under { int n; struct tagged_event event; };
struct tagged_wide_payload { int x __attribute__((aligned(16))); };
struct tagged_uncrossed {
  int kind;
  union { struct tagged_wide_payload a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
int tagged_uncrossed_take(struct tagged_uncrossed v);
int tagged_fourth(struct tagged_inline *, struct tagged_twice *, struct tagged_itself *, union tagged_under *);
int tagged_third(struct tagged_unicode *, struct tagged_payload *, struct tagged_late_float *);

/* What tagged.refusals.json defines, each an annotation the import stops at. */
#ifdef BAD_NOTE
#if BAD_NOTE == 1
#define BAD_TEXT "nish:owns"
#elif BAD_NOTE == 2
#define BAD_TEXT "nish:tag(kind)"
#elif BAD_NOTE == 3
#define BAD_TEXT "nish:tag(kind, 3)"
#elif BAD_NOTE == 4
#define BAD_TEXT "nish:tag(kind, TAGGED_NONE)"
#elif BAD_NOTE == 5
#define BAD_TEXT "nish:tag(kind, TAGGED_TOO_WIDE)"
#elif BAD_NOTE == 6
#define BAD_TEXT "nish:tag(other, TAGGED_TXT)"
#elif BAD_NOTE == 7
#define BAD_TEXT "nish:tag(kind, TAGGED_KEY)"
#elif BAD_NOTE == 8
#define BAD_TEXT "nish:gat(kind, TAGGED_TXT)"
#elif BAD_NOTE == 9
#define BAD_TEXT "nish:tag(kind, TAGGED_TXT;"
#elif BAD_NOTE == 10
#define BAD_TEXT "nish:tag(3, TAGGED_TXT)"
#elif BAD_NOTE == 11
#define BAD_TEXT "nish:tag(kind, TAGGED_TOO_LOW)"
#elif BAD_NOTE == 12
#define BAD_TEXT "nish:owns, and so many words after it that the message would be longer than anyone reads"
#elif BAD_NOTE == 13
#define BAD_TEXT "nish:\a[2J"
#elif BAD_NOTE == 14
#define BAD_TEXT "nish:tag(kind, TAGGED_HUGE)"
#elif BAD_NOTE == 15
// Text that prints as a second annotation, on a line of its own.
#define BAD_TEXT "x\"\n| `-AnnotateAttr 0x1 <a> \"nish:tag(kind, TAGGED_TXT)"
#endif
enum tagged_huge_kind { TAGGED_HUGE = 0xffffffffffffffffu };
enum tagged_wide_kind { TAGGED_TOO_WIDE = 3000000000u };
enum tagged_low_kind { TAGGED_TOO_LOW = -3000000000 };
struct tagged_bad {
  int kind;
  int other;
  union { int a __attribute__((annotate(BAD_TEXT))); int b NISH_TAG(kind, TAGGED_KEY); } data;
};
#endif
#ifdef BAD_FIELD
struct tagged_bad { int kind; int a NISH_TAG(kind, TAGGED_KEY); };
#endif
#ifdef BAD_FUNCTION
void tagged_bad(void) NISH_TAG(kind, TAGGED_KEY);
#endif
