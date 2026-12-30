/* WP99 S5: a struct a C function takes or returns by value is `ByValue` of its class. */
#include <stdint.h>
#include <stdlib.h>
typedef struct pair { int32_t a; double b; } pair;
typedef struct { float x, y; } anon_pt;
struct outer { pair p; uint8_t tail[3]; };
pair make_pair(int32_t a, double b);
double pair_sum(pair p, const pair *q);
anon_pt flip(anon_pt p);
struct outer wrap(const pair p);
static inline int32_t pair_a(pair p) { return p.a; }
/* The module takes the class name, so C's `ByValue` is not one. */
struct ByValue { int32_t v; };
int32_t use_reserved(struct ByValue v);
/* Nor is a C struct named as a type of Nish's, a type of TypeScript's that Nish
   refuses or a name the runtime keeps: the module that declared it would not
   compile. */
struct Result { int32_t v; };
struct Int32Array { int32_t v; };
struct HostHandle { int32_t v; };
struct Function { int32_t v; };
struct globalThis { int32_t v; };
struct nish_box { int32_t v; };
int32_t use_result(struct Result v);
struct Int32Array make_ints(void);
int32_t use_host(struct HostHandle v);
int32_t use_function(struct Function v);
int32_t use_global(struct globalThis v);
int32_t use_box(struct nish_box v);
int32_t named_words(int32_t Function, int32_t globalThis);
/* A union, a bitfield and a packed struct cross as their classes. What no class
   holds stays out, with the reason. */
union num { int32_t i; float f; };
struct flags { unsigned a : 3; };
struct __attribute__((packed)) tight { uint8_t t; uint32_t v; };
struct unseen;
typedef pair wide_pair __attribute__((aligned(32)));
union num num_make(int32_t i);
int32_t num_use(union num n);
int32_t flags_use(struct flags f);
struct tight tight_make(void);
struct unseen unseen_make(void);
void wide_use(wide_pair p);
div_t split(int32_t n);
void each(void (*cb)(pair p));
